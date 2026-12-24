import { Exercise, ExercisePR, MuscleGroup, WeightUnit } from '../types/gym';
import { MUSCLE_GROUPS } from '../data/exercises';
import { UserSex } from './bodyProfile';
import { getExerciseStrengthStandards, roundStandardWeightKg } from './strengthStandards';
import { LEGEND_RANKS, LegendRankDefinition, LegendRankId } from './rpgSystem';

export interface ExerciseRpgThreshold {
  rank: LegendRankDefinition;
  value: number; // 1RM kg for weighted, reps for bodyweight, seconds for isometric
}

export interface ExerciseRpgTierResult {
  exercise: Exercise;
  mode: 'weighted' | 'bodyweight-reps' | 'isometric-hold';
  standardType: 'recognized' | 'provisional';
  rank: LegendRankDefinition;
  nextRank: LegendRankDefinition | null;
  currentValue: number; // bestE1RM kg, best reps, or best hold secs
  nextTargetValue: number | null;
  neededDelta: number | null;
  bwRatio: number | null; // currentValue / bodyweightKg for weighted
  progressPct: number; // 0..100
  isLogged: boolean;
  thresholds: ExerciseRpgThreshold[];
}

export interface MuscleGroupRpgSummary {
  muscleGroup: MuscleGroup;
  rank: LegendRankDefinition;
  avgOrder: number; // 0..8
  loggedCount: number;
  totalCount: number;
  bestExercise: ExerciseRpgTierResult | null;
  weakestExercise: ExerciseRpgTierResult | null;
}

/**
 * Maps 5 exercise strength standard anchors [Beginner, Novice, Intermediate, Advanced, Elite]
 * onto the 9 Lifting Legends RPG ranks (ROOKIE -> IMMORTAL).
 */
export function build9RankThresholds(anchors: [number, number, number, number, number], mode: 'weighted' | 'bodyweight-reps' | 'isometric-hold'): ExerciseRpgThreshold[] {
  const [b, n, i, a, e] = anchors;
  const rawValues = [
    0,                 // 0 ROOKIE (starting tier)
    b,                 // 1 FIGHTER
    n,                 // 2 WARRIOR
    (n + i) / 2,       // 3 VETERAN
    i,                 // 4 CHAMPION
    (i + a) / 2,       // 5 ELITE
    a,                 // 6 LEGEND
    e,                 // 7 MYTHIC
    e * 1.18,          // 8 IMMORTAL
  ];

  const roundedValues = rawValues.map((val, idx) => {
    if (idx === 0) return 0;
    if (mode === 'weighted') return roundStandardWeightKg(val);
    if (mode === 'isometric-hold') return Math.max(5, Math.round(val / 5) * 5);
    return Math.max(1, Math.round(val));
  });

  // Ensure strictly non-decreasing thresholds for clean progress math
  for (let idx = 1; idx < roundedValues.length; idx++) {
    if (roundedValues[idx] < roundedValues[idx - 1]) {
      roundedValues[idx] = roundedValues[idx - 1];
    }
  }

  return LEGEND_RANKS.map((rank, idx) => ({
    rank,
    value: roundedValues[idx],
  }));
}

export function evaluateExerciseRpgTier(
  exercise: Exercise,
  bodyweightKg: number,
  heightCm: number,
  age: number,
  sex: UserSex,
  unit: WeightUnit,
  pr?: ExercisePR
): ExerciseRpgTierResult {
  const standards = getExerciseStrengthStandards(
    exercise,
    bodyweightKg,
    1,
    pr?.bestE1RM.value,
    pr?.maxReps.value,
    heightCm,
    unit,
    age,
    sex
  );

  const anchors = standards.rows.map((r) =>
    standards.mode === 'weighted' ? r.estimated1RMKg : r.reps
  ) as [number, number, number, number, number];

  const thresholds = build9RankThresholds(anchors, standards.mode);

  const currentValue =
    standards.mode === 'weighted'
      ? Math.max(0, pr?.bestE1RM.value ?? 0)
      : Math.max(0, pr?.maxReps.value ?? 0);

  const isLogged = currentValue > 0;

  let rankIdx = 0;
  if (isLogged) {
    for (let idx = 1; idx < thresholds.length; idx++) {
      if (currentValue >= thresholds[idx].value && thresholds[idx].value > 0) {
        rankIdx = idx;
      }
    }
  }

  const rank = LEGEND_RANKS[rankIdx];
  const nextThreshold =
    rankIdx < thresholds.length - 1 ? thresholds[rankIdx + 1] : null;
  const currentFloor = thresholds[rankIdx].value;

  let progressPct = 100;
  if (nextThreshold) {
    if (!isLogged) {
      progressPct = 0;
    } else if (nextThreshold.value > currentFloor) {
      const ratio =
        (currentValue - currentFloor) / (nextThreshold.value - currentFloor);
      progressPct = Math.min(99, Math.max(0, Math.round(ratio * 100)));
    } else {
      progressPct = 99;
    }
  }

  const bwRatio =
    standards.mode === 'weighted' && isLogged && bodyweightKg > 0
      ? Math.round((currentValue / bodyweightKg) * 100) / 100
      : null;

  const neededDelta =
    nextThreshold !== null
      ? Math.max(0, Math.round((nextThreshold.value - currentValue) * 10) / 10)
      : null;

  return {
    exercise,
    mode: standards.mode,
    standardType: standards.standardType,
    rank,
    nextRank: nextThreshold ? nextThreshold.rank : null,
    currentValue: Math.round(currentValue * 10) / 10,
    nextTargetValue: nextThreshold ? nextThreshold.value : null,
    neededDelta,
    bwRatio,
    progressPct,
    isLogged,
    thresholds,
  };
}

export function evaluateAllExercisesRpgTiers(
  exercises: Exercise[],
  personalRecords: ExercisePR[],
  bodyweightKg: number,
  heightCm: number,
  age: number,
  sex: UserSex,
  unit: WeightUnit
): {
  results: ExerciseRpgTierResult[];
  byMuscleGroup: MuscleGroupRpgSummary[];
  strongest: ExerciseRpgTierResult | null;
  weakest: ExerciseRpgTierResult | null;
  loggedCount: number;
} {
  const prMap = new Map(personalRecords.map((p) => [p.exerciseId, p]));

  const results = exercises.map((ex) =>
    evaluateExerciseRpgTier(
      ex,
      bodyweightKg,
      heightCm,
      age,
      sex,
      unit,
      prMap.get(ex.id)
    )
  );

  const byMuscleGroup: MuscleGroupRpgSummary[] = MUSCLE_GROUPS.map((group) => {
    const items = results.filter((r) => r.exercise.muscleGroup === group);
    const logged = items.filter((r) => r.isLogged);
    const pool = logged.length > 0 ? logged : items;

    const sortedDesc = [...pool].sort((a, b) => {
      if (b.rank.order !== a.rank.order) return b.rank.order - a.rank.order;
      return b.progressPct - a.progressPct;
    });

    const avgOrder =
      logged.length > 0
        ? Math.round(
            (logged.reduce((s, r) => s + r.rank.order, 0) / logged.length) * 10
          ) / 10
        : 0;

    // Best logged exercise sets the muscle's highlight rank; if none logged, Rookie
    const rankOrder = logged.length > 0 ? sortedDesc[0].rank.order : 0;
    const rank = LEGEND_RANKS[rankOrder] ?? LEGEND_RANKS[0];

    return {
      muscleGroup: group,
      rank,
      avgOrder,
      loggedCount: logged.length,
      totalCount: items.length,
      bestExercise: logged.length > 0 ? sortedDesc[0] : null,
      weakestExercise:
        logged.length > 1 ? sortedDesc[sortedDesc.length - 1] : null,
    };
  });

  const loggedAll = results.filter((r) => r.isLogged);
  const sortedLogged = [...loggedAll].sort((a, b) => {
    if (b.rank.order !== a.rank.order) return b.rank.order - a.rank.order;
    return b.progressPct - a.progressPct;
  });

  return {
    results,
    byMuscleGroup,
    strongest: sortedLogged[0] ?? null,
    weakest: sortedLogged.length > 1 ? sortedLogged[sortedLogged.length - 1] : null,
    loggedCount: loggedAll.length,
  };
}

export function getRpgRankById(id: LegendRankId): LegendRankDefinition {
  return LEGEND_RANKS.find((r) => r.id === id) ?? LEGEND_RANKS[0];
}
