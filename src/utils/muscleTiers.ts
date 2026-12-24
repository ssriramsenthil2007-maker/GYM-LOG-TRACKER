import { MuscleGroup, WorkoutLog } from '../types/gym';
import { LEGEND_RANKS, LegendRankDefinition, LegendRankId } from './rpgSystem';

export interface MuscleTierConfig {
  muscleGroup: MuscleGroup;
  keystoneExerciseId: string;
  keystoneExerciseName: string;
  /** Weight limits (in kg) indexed 0..8 corresponding to ROOKIE..IMMORTAL */
  defaultLimitsKg: [number, number, number, number, number, number, number, number, number];
}

export const MUSCLE_TIER_CONFIGS: MuscleTierConfig[] = [
  {
    muscleGroup: 'Chest',
    keystoneExerciseId: 'chest-bench-press',
    keystoneExerciseName: 'Bench Press',
    defaultLimitsKg: [0, 30, 50, 65, 80, 95, 110, 130, 150],
  },
  {
    muscleGroup: 'Legs',
    keystoneExerciseId: 'leg-squat',
    keystoneExerciseName: 'Barbell Squat',
    defaultLimitsKg: [0, 40, 65, 85, 105, 125, 150, 175, 200],
  },
  {
    muscleGroup: 'Back',
    keystoneExerciseId: 'back-deadlift',
    keystoneExerciseName: 'Deadlift',
    defaultLimitsKg: [0, 50, 80, 105, 130, 155, 180, 210, 240],
  },
  {
    muscleGroup: 'Shoulders',
    keystoneExerciseId: 'sh-ohp',
    keystoneExerciseName: 'Overhead Press',
    defaultLimitsKg: [0, 20, 35, 45, 55, 67.5, 80, 95, 110],
  },
  {
    muscleGroup: 'Biceps',
    keystoneExerciseId: 'bi-bb-curl',
    keystoneExerciseName: 'Barbell Curl',
    defaultLimitsKg: [0, 15, 25, 32.5, 40, 50, 57.5, 65, 75],
  },
  {
    muscleGroup: 'Triceps',
    keystoneExerciseId: 'tri-pushdown',
    keystoneExerciseName: 'Tricep Pushdown',
    defaultLimitsKg: [0, 15, 25, 35, 45, 55, 65, 75, 87.5],
  },
  {
    muscleGroup: 'Forearms',
    keystoneExerciseId: 'fa-reverse-curl',
    keystoneExerciseName: 'Reverse Barbell Curl',
    defaultLimitsKg: [0, 10, 17.5, 25, 32.5, 40, 47.5, 55, 65],
  },
  {
    muscleGroup: 'Abs',
    keystoneExerciseId: 'abs-cable-crunch',
    keystoneExerciseName: 'Cable Crunch',
    defaultLimitsKg: [0, 15, 27.5, 40, 52.5, 65, 77.5, 90, 105],
  },
];

const CUSTOM_LIMITS_STORAGE_KEY = 'gym_journal_muscle_tier_limits_v1';

export type CustomMuscleLimitsMap = Partial<Record<MuscleGroup, number[]>>;

export function loadCustomMuscleLimits(): CustomMuscleLimitsMap {
  try {
    const raw = localStorage.getItem(CUSTOM_LIMITS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as CustomMuscleLimitsMap) : {};
  } catch {
    return {};
  }
}

export function saveCustomMuscleLimits(map: CustomMuscleLimitsMap): void {
  try {
    localStorage.setItem(CUSTOM_LIMITS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore quota errors
  }
}

export interface MuscleTierStep {
  rank: LegendRankDefinition;
  weightLimitKg: number;
  unlocked: boolean;
}

export interface MuscleTierProgress {
  config: MuscleTierConfig;
  bestWeightKg: number;
  currentRank: LegendRankDefinition;
  currentRankIndex: number;
  nextRank: LegendRankDefinition | null;
  nextWeightLimitKg: number | null;
  remainingKg: number | null;
  progressPct: number; // 0..100 toward next rank
  unlockedCount: number; // 1..9 (ROOKIE always unlocked)
  allTiers: MuscleTierStep[];
  matchedBy: 'keystone' | 'group' | 'none';
}

export interface EvaluatedAllMuscleTiers {
  muscles: MuscleTierProgress[];
  totalUnlockedTiers: number;
  totalPossibleTiers: number;
  highestMuscle: MuscleTierProgress | null;
  weakestMuscle: MuscleTierProgress | null;
}

export function getLimitsForMuscle(
  config: MuscleTierConfig,
  customMap: CustomMuscleLimitsMap
): number[] {
  const custom = customMap[config.muscleGroup];
  if (Array.isArray(custom) && custom.length === LEGEND_RANKS.length) {
    return custom.map((v, idx) =>
      idx === 0 ? 0 : Math.max(0, Number.isFinite(Number(v)) ? Number(v) : config.defaultLimitsKg[idx])
    );
  }
  return [...config.defaultLimitsKg];
}

/**
 * Evaluates all 8 muscle group tiers (ROOKIE -> IMMORTAL) strictly using explicit
 * weight limits (kg) on each muscle's signature lift (no strength score).
 */
export function evaluateAllMuscleTiers(
  workouts: WorkoutLog[],
  customLimits: CustomMuscleLimitsMap = {}
): EvaluatedAllMuscleTiers {
  // Build max working set weight maps
  const maxByExId = new Map<string, number>();
  const maxByName = new Map<string, number>();
  const maxByMuscle = new Map<MuscleGroup, number>();

  for (const w of workouts) {
    const normName = w.exerciseName.trim().toLowerCase();
    for (const s of w.sets) {
      if (!Number.isFinite(s.weightKg) || s.weightKg <= 0) continue;
      if (s.weightKg > (maxByExId.get(w.exerciseId) ?? 0)) {
        maxByExId.set(w.exerciseId, s.weightKg);
      }
      if (s.weightKg > (maxByName.get(normName) ?? 0)) {
        maxByName.set(normName, s.weightKg);
      }
      if (s.weightKg > (maxByMuscle.get(w.muscleGroup) ?? 0)) {
        maxByMuscle.set(w.muscleGroup, s.weightKg);
      }
    }
  }

  let totalUnlockedTiers = 0;
  const muscles: MuscleTierProgress[] = MUSCLE_TIER_CONFIGS.map((config) => {
    const limits = getLimitsForMuscle(config, customLimits);
    const keystoneBest = Math.max(
      maxByExId.get(config.keystoneExerciseId) ?? 0,
      maxByName.get(config.keystoneExerciseName.trim().toLowerCase()) ?? 0
    );

    const bestWeightKg = Math.round(keystoneBest * 10) / 10;
    const matchedBy: 'keystone' | 'group' | 'none' =
      keystoneBest > 0 ? 'keystone' : (maxByMuscle.get(config.muscleGroup) ?? 0) > 0 ? 'group' : 'none';

    const allTiers: MuscleTierStep[] = LEGEND_RANKS.map((rank, idx) => ({
      rank,
      weightLimitKg: limits[idx],
      unlocked: idx === 0 || (limits[idx] > 0 && bestWeightKg >= limits[idx]),
    }));

    let highestIdx = 0;
    for (let i = 0; i < allTiers.length; i++) {
      if (allTiers[i].unlocked) highestIdx = i;
    }

    const unlockedCount = allTiers.filter((t) => t.unlocked).length;
    totalUnlockedTiers += unlockedCount;

    const currentRank = LEGEND_RANKS[highestIdx];
    const nextTier = highestIdx < allTiers.length - 1 ? allTiers[highestIdx + 1] : null;
    const floor = allTiers[highestIdx].weightLimitKg;

    let progressPct = 100;
    if (nextTier) {
      if (bestWeightKg <= 0) {
        progressPct = 0;
      } else if (nextTier.weightLimitKg > floor) {
        progressPct = Math.min(
          99,
          Math.max(0, Math.round(((bestWeightKg - floor) / (nextTier.weightLimitKg - floor)) * 100))
        );
      } else {
        progressPct = 99;
      }
    }

    return {
      config,
      bestWeightKg,
      currentRank,
      currentRankIndex: highestIdx,
      nextRank: nextTier ? nextTier.rank : null,
      nextWeightLimitKg: nextTier ? nextTier.weightLimitKg : null,
      remainingKg: nextTier ? Math.max(0, Math.round((nextTier.weightLimitKg - bestWeightKg) * 10) / 10) : null,
      progressPct,
      unlockedCount,
      allTiers,
      matchedBy,
    };
  });

  const sortedDesc = [...muscles].sort((a, b) => {
    if (b.currentRankIndex !== a.currentRankIndex) return b.currentRankIndex - a.currentRankIndex;
    return b.progressPct - a.progressPct;
  });

  const withLogs = sortedDesc.filter((m) => m.bestWeightKg > 0);

  return {
    muscles,
    totalUnlockedTiers,
    totalPossibleTiers: muscles.length * LEGEND_RANKS.length,
    highestMuscle: withLogs[0] ?? null,
    weakestMuscle: withLogs.length > 1 ? withLogs[withLogs.length - 1] : null,
  };
}

export function getMuscleRankColor(rankId: LegendRankId): string {
  return LEGEND_RANKS.find((r) => r.id === rankId)?.primaryColor ?? '#94a3b8';
}
