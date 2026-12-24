import { Exercise, ExercisePR, WorkoutLog } from '../types/gym';
import { getWeekStartISO } from './calculations';

export type LegendRankId =
  | 'rookie'
  | 'fighter'
  | 'warrior'
  | 'veteran'
  | 'champion'
  | 'elite'
  | 'legend'
  | 'mythic'
  | 'immortal';

export type AchievementCategory =
  | 'strength'
  | 'consistency'
  | 'bodyweight'
  | 'height'
  | 'records'
  | 'legendary';

export interface RankRequirement {
  /** Total cumulative weight × reps lifted (in kg) */
  totalVolumeKg: number;
  /** Total cumulative repetitions completed */
  totalReps: number;
  /** Heaviest single working set weight lifted (in kg) */
  bestLiftKg: number;
  /** Bench press multiplier relative to user body weight (e.g. 2.0 = 150 kg for 75 kg BW) */
  benchBwMultiplier: number;
}

/** Calculates the Bench Press target (in kg, rounded to 0.5 kg) for a given bodyweight and rank multiplier. */
export function getBenchTargetForBodyweightKg(
  bodyweightKg: number,
  multiplier: number
): number {
  if (!Number.isFinite(multiplier) || multiplier <= 0) return 0;
  const safeBw = Math.max(30, Math.min(250, Number.isFinite(bodyweightKg) ? bodyweightKg : 75));
  return Math.round(safeBw * multiplier * 2) / 2;
}

export interface LegendRankDefinition {
  id: LegendRankId;
  order: number;
  name: string;
  title: string;
  tagline: string;
  unlockQuote: string;
  characterSummary: string;
  actionLabel: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  bgFrom: string;
  bgTo: string;
  fogColor: string;
  defaultRequirement: RankRequirement;
}

export const LEGEND_RANKS: LegendRankDefinition[] = [
  {
    id: 'rookie',
    order: 0,
    name: 'ROOKIE',
    title: 'Iron Initiate',
    tagline: 'Every Legend Starts With Rep One',
    unlockQuote: 'Your journey under the iron begins today.',
    characterSummary: 'Training tee, headband & twin dumbbells practising crisp fundamentals.',
    actionLabel: 'Alternating Dumbbell Curls',
    primaryColor: '#94a3b8',
    secondaryColor: '#cbd5e1',
    glowColor: 'rgba(148, 163, 184, 0.42)',
    bgFrom: '#171c22',
    bgTo: '#090b0d',
    fogColor: '#12161b',
    defaultRequirement: { totalVolumeKg: 0, totalReps: 0, bestLiftKg: 0, benchBwMultiplier: 0 },
  },
  {
    id: 'fighter',
    order: 1,
    name: 'FIGHTER',
    title: 'Ring Forged',
    tagline: 'Consistent Effort Builds Power',
    unlockQuote: 'Your weight and rep output is forging real strength.',
    characterSummary: 'Athletic striker with wraps, lifting belt, barbell & explosive punches.',
    actionLabel: 'Barbell Stance & Power Punches',
    primaryColor: '#38bdf8',
    secondaryColor: '#a3ff12',
    glowColor: 'rgba(56, 189, 248, 0.48)',
    bgFrom: '#0c2030',
    bgTo: '#070b10',
    fogColor: '#0b1824',
    defaultRequirement: { totalVolumeKg: 5000, totalReps: 200, bestLiftKg: 30, benchBwMultiplier: 0.5 },
  },
  {
    id: 'warrior',
    order: 2,
    name: 'WARRIOR',
    title: 'Twin-Blade Lifter',
    tagline: 'Relentless Iron Discipline',
    unlockQuote: 'Your dedication has made you stronger.',
    characterSummary: 'Muscular fantasy warrior in crimson cloak wielding dual forged swords.',
    actionLabel: 'Twin-Sword Battle Slash',
    primaryColor: '#a3ff12',
    secondaryColor: '#ef4444',
    glowColor: 'rgba(163, 255, 18, 0.52)',
    bgFrom: '#142412',
    bgTo: '#080b08',
    fogColor: '#111d10',
    defaultRequirement: { totalVolumeKg: 20000, totalReps: 600, bestLiftKg: 50, benchBwMultiplier: 0.75 },
  },
  {
    id: 'veteran',
    order: 3,
    name: 'VETERAN',
    title: 'Steel Vanguard',
    tagline: 'Hardened Through Heavy Sets',
    unlockQuote: 'Forged by tons of iron moved with crisp reps.',
    characterSummary: 'Armoured knight with plumed helm, kite shield & sweeping greatsword.',
    actionLabel: 'Shield Guard & Cleave Combo',
    primaryColor: '#22d3ee',
    secondaryColor: '#e2e8f0',
    glowColor: 'rgba(34, 211, 238, 0.48)',
    bgFrom: '#0f232c',
    bgTo: '#070b0e',
    fogColor: '#0c1c24',
    defaultRequirement: { totalVolumeKg: 50000, totalReps: 1200, bestLiftKg: 70, benchBwMultiplier: 1.0 },
  },
  {
    id: 'champion',
    order: 4,
    name: 'CHAMPION',
    title: 'Colossus Bearer',
    tagline: 'Commanding Unstoppable Force',
    unlockQuote: 'One hundred thousand kilograms conquered under the bar.',
    characterSummary: 'Towering gilded champion hoisting a massive radiant energy warhammer.',
    actionLabel: 'Energy Warhammer Overhead Lift',
    primaryColor: '#f59e0b',
    secondaryColor: '#a3ff12',
    glowColor: 'rgba(245, 158, 11, 0.55)',
    bgFrom: '#291c08',
    bgTo: '#0a0806',
    fogColor: '#1f1507',
    defaultRequirement: { totalVolumeKg: 100000, totalReps: 2500, bestLiftKg: 90, benchBwMultiplier: 1.25 },
  },
  {
    id: 'elite',
    order: 5,
    name: 'ELITE',
    title: 'Obsidian Sovereign',
    tagline: 'Mastery In Weight & Reps',
    unlockQuote: 'Glowing armour forged from relentless volume and heavy reps.',
    characterSummary: 'Obsidian warrior in glowing neon-green plate wielding a twin-edged glaive.',
    actionLabel: 'Glowing Armour Glaive Kata',
    primaryColor: '#10b981',
    secondaryColor: '#a3ff12',
    glowColor: 'rgba(16, 185, 129, 0.58)',
    bgFrom: '#08261c',
    bgTo: '#060a08',
    fogColor: '#071d16',
    defaultRequirement: { totalVolumeKg: 200000, totalReps: 4500, bestLiftKg: 110, benchBwMultiplier: 1.5 },
  },
  {
    id: 'legend',
    order: 6,
    name: 'LEGEND',
    title: 'Sunblade Paragon',
    tagline: 'A Name Carved In Gold',
    unlockQuote: 'Golden energy erupts around a true master of iron volume.',
    characterSummary: 'Heroic golden knight with winged helm, sunburst halo & radiant blade.',
    actionLabel: 'Golden Sunblade Strike',
    primaryColor: '#facc15',
    secondaryColor: '#fb923c',
    glowColor: 'rgba(250, 204, 21, 0.62)',
    bgFrom: '#2b2207',
    bgTo: '#0b0905',
    fogColor: '#211906',
    defaultRequirement: { totalVolumeKg: 350000, totalReps: 7500, bestLiftKg: 130, benchBwMultiplier: 1.75 },
  },
  {
    id: 'mythic',
    order: 7,
    name: 'MYTHIC',
    title: 'Astral Warlord',
    tagline: 'Beyond Mortal Limits',
    unlockQuote: 'Double-bodyweight bench strength and colossal volume achieved.',
    characterSummary: 'Mythical warrior wreathed in violet plasma, orbiting shards & rune staff.',
    actionLabel: 'Arcane Vortex Invocation',
    primaryColor: '#c084fc',
    secondaryColor: '#38bdf8',
    glowColor: 'rgba(192, 132, 252, 0.64)',
    bgFrom: '#200f33',
    bgTo: '#08050d',
    fogColor: '#190b28',
    defaultRequirement: { totalVolumeKg: 600000, totalReps: 12000, bestLiftKg: 150, benchBwMultiplier: 2.0 },
  },
  {
    id: 'immortal',
    order: 8,
    name: 'IMMORTAL',
    title: 'Apex Ascendant',
    tagline: 'The Ultimate Iron Deity',
    unlockQuote: 'One million kilograms lifted — you have ascended to immortality.',
    characterSummary: 'Ultimate winged ascendant crowned in crystal light with blazing cosmic rings.',
    actionLabel: 'Ascendant Finishing Transformation',
    primaryColor: '#f43f5e',
    secondaryColor: '#facc15',
    glowColor: 'rgba(244, 63, 94, 0.66)',
    bgFrom: '#2b0b18',
    bgTo: '#090407',
    fogColor: '#210812',
    defaultRequirement: { totalVolumeKg: 1000000, totalReps: 20000, bestLiftKg: 180, benchBwMultiplier: 2.25 },
  },
];

export interface WeightDivisionConfig {
  id: string;
  label: string;
  maxKg: number | null; // null means unlimited upper bound
  color: string;
  badgeNote: string;
}

export interface HeightDivisionConfig {
  id: string;
  label: string;
  maxCm: number | null; // null means unlimited upper bound
  color: string;
  badgeNote: string;
}

export interface ExerciseMilestoneConfig {
  id: string;
  exerciseId: string;
  exerciseName: string;
  targetKg: number;
  title: string;
  isCustom?: boolean;
}

export const DEFAULT_WEIGHT_DIVISIONS: WeightDivisionConfig[] = [
  { id: 'featherweight', label: 'Featherweight', maxKg: 60, color: '#38bdf8', badgeNote: 'Bodyweight profile under 60 kg' },
  { id: 'lightweight', label: 'Lightweight', maxKg: 70, color: '#22d3ee', badgeNote: 'Bodyweight profile 60–70 kg' },
  { id: 'middleweight', label: 'Middleweight', maxKg: 80, color: '#a3ff12', badgeNote: 'Bodyweight profile 70–80 kg' },
  { id: 'heavyweight', label: 'Heavyweight', maxKg: 90, color: '#f59e0b', badgeNote: 'Bodyweight profile 80–90 kg' },
  { id: 'super-heavyweight', label: 'Super Heavyweight', maxKg: null, color: '#f43f5e', badgeNote: 'Bodyweight profile above 90 kg' },
];

export const DEFAULT_HEIGHT_DIVISIONS: HeightDivisionConfig[] = [
  { id: 'compact', label: 'Compact', maxCm: 165, color: '#38bdf8', badgeNote: 'Profile classification below 165 cm' },
  { id: 'standard', label: 'Standard', maxCm: 175, color: '#a3ff12', badgeNote: 'Profile classification 165–175 cm' },
  { id: 'tall', label: 'Tall', maxCm: 185, color: '#f59e0b', badgeNote: 'Profile classification 175–185 cm' },
  { id: 'towering', label: 'Towering', maxCm: null, color: '#c084fc', badgeNote: 'Profile classification above 185 cm' },
];

export const DEFAULT_EXERCISE_MILESTONES: ExerciseMilestoneConfig[] = [
  // Bench Press
  { id: 'ms-bench-20', exerciseId: 'chest-bench-press', exerciseName: 'Bench Press', targetKg: 20, title: 'First 20 kg Bar' },
  { id: 'ms-bench-40', exerciseId: 'chest-bench-press', exerciseName: 'Bench Press', targetKg: 40, title: '40 kg Press' },
  { id: 'ms-bench-50', exerciseId: 'chest-bench-press', exerciseName: 'Bench Press', targetKg: 50, title: '50 kg Half-Century' },
  { id: 'ms-bench-60', exerciseId: 'chest-bench-press', exerciseName: 'Bench Press', targetKg: 60, title: '60 kg One-Plate' },
  { id: 'ms-bench-80', exerciseId: 'chest-bench-press', exerciseName: 'Bench Press', targetKg: 80, title: '80 kg Iron Chest' },
  { id: 'ms-bench-100', exerciseId: 'chest-bench-press', exerciseName: 'Bench Press', targetKg: 100, title: '100 kg Century Club' },
  // Squat
  { id: 'ms-squat-40', exerciseId: 'leg-squat', exerciseName: 'Squat', targetKg: 40, title: 'First 40 kg Squat' },
  { id: 'ms-squat-60', exerciseId: 'leg-squat', exerciseName: 'Squat', targetKg: 60, title: '60 kg One-Plate' },
  { id: 'ms-squat-80', exerciseId: 'leg-squat', exerciseName: 'Squat', targetKg: 80, title: '80 kg Power Legs' },
  { id: 'ms-squat-100', exerciseId: 'leg-squat', exerciseName: 'Squat', targetKg: 100, title: '100 kg Two-Plate' },
  { id: 'ms-squat-120', exerciseId: 'leg-squat', exerciseName: 'Squat', targetKg: 120, title: '120 kg Pillar' },
  // Deadlift
  { id: 'ms-dl-40', exerciseId: 'back-deadlift', exerciseName: 'Deadlift', targetKg: 40, title: 'First 40 kg Pull' },
  { id: 'ms-dl-60', exerciseId: 'back-deadlift', exerciseName: 'Deadlift', targetKg: 60, title: '60 kg One-Plate' },
  { id: 'ms-dl-100', exerciseId: 'back-deadlift', exerciseName: 'Deadlift', targetKg: 100, title: '100 kg Iron Pull' },
  { id: 'ms-dl-120', exerciseId: 'back-deadlift', exerciseName: 'Deadlift', targetKg: 120, title: '120 kg Titan Grip' },
  { id: 'ms-dl-150', exerciseId: 'back-deadlift', exerciseName: 'Deadlift', targetKg: 150, title: '150 kg Earthshaker' },
  // Overhead Press
  { id: 'ms-ohp-20', exerciseId: 'sh-ohp', exerciseName: 'Overhead Press', targetKg: 20, title: 'First 20 kg OHP' },
  { id: 'ms-ohp-40', exerciseId: 'sh-ohp', exerciseName: 'Overhead Press', targetKg: 40, title: '40 kg Press' },
  { id: 'ms-ohp-60', exerciseId: 'sh-ohp', exerciseName: 'Overhead Press', targetKg: 60, title: '60 kg One-Plate OHP' },
  // Barbell Row
  { id: 'ms-row-40', exerciseId: 'back-barbell-row', exerciseName: 'Barbell Row', targetKg: 40, title: '40 kg Row' },
  { id: 'ms-row-60', exerciseId: 'back-barbell-row', exerciseName: 'Barbell Row', targetKg: 60, title: '60 kg Back Builder' },
  { id: 'ms-row-80', exerciseId: 'back-barbell-row', exerciseName: 'Barbell Row', targetKg: 80, title: '80 kg Heavy Row' },
];

export interface UnlockRecord {
  unlockedAt: string; // ISO date YYYY-MM-DD
  seen: boolean;
}

export interface RpgUnlockNotification {
  id: string;
  kind: 'rank' | 'weight_division' | 'height_division' | 'achievement';
  title: string;
  subtitle: string;
  description: string;
  unlockedAt: string;
  previousRankId?: LegendRankId;
  rankId: LegendRankId;
  badgeColor: string;
  isPreview?: boolean;
  statsHighlight?: string;
}

export interface RpgPersistedState {
  unlockedRanks: Partial<Record<LegendRankId, UnlockRecord>>;
  unlockedAchievements: Record<string, UnlockRecord>;
  unlockedWeightDivisions: Record<string, UnlockRecord>;
  unlockedHeightDivisions: Record<string, UnlockRecord>;
  confirmedWeightKg: number | null;
  confirmedHeightCm: number | null;
  customRankThresholds: Partial<Record<LegendRankId, RankRequirement>>;
  weightDivisions: WeightDivisionConfig[];
  heightDivisions: HeightDivisionConfig[];
  customMilestones: ExerciseMilestoneConfig[];
  lastSeenRankId: LegendRankId;
  rankFormulaVersion?: number;
}

const RPG_STORAGE_KEY = 'gym_journal_rpg_state_v1';

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultRpgState(): RpgPersistedState {
  return {
    unlockedRanks: {
      rookie: { unlockedAt: todayISO(), seen: true },
    },
    unlockedAchievements: {
      'rank-rookie': { unlockedAt: todayISO(), seen: true },
    },
    unlockedWeightDivisions: {},
    unlockedHeightDivisions: {},
    confirmedWeightKg: null,
    confirmedHeightCm: null,
    customRankThresholds: {},
    weightDivisions: DEFAULT_WEIGHT_DIVISIONS,
    heightDivisions: DEFAULT_HEIGHT_DIVISIONS,
    customMilestones: [],
    lastSeenRankId: 'rookie',
    rankFormulaVersion: 3,
  };
}

export function loadRpgState(): RpgPersistedState {
  try {
    const raw = localStorage.getItem(RPG_STORAGE_KEY);
    if (!raw) return createDefaultRpgState();
    const parsed = JSON.parse(raw) as Partial<RpgPersistedState>;
    const defaults = createDefaultRpgState();
    const isOldFormula = (parsed.rankFormulaVersion ?? 0) < 3;

    // Cleanly migrate ranks unlocked under older formulas
    const migratedAchievements: Record<string, UnlockRecord> = {};
    if (parsed.unlockedAchievements && typeof parsed.unlockedAchievements === 'object') {
      for (const [k, v] of Object.entries(parsed.unlockedAchievements)) {
        if (isOldFormula && k.startsWith('rank-') && k !== 'rank-rookie') continue;
        migratedAchievements[k] = v;
      }
    }

    return {
      ...defaults,
      ...parsed,
      rankFormulaVersion: 3,
      unlockedRanks: isOldFormula
        ? { rookie: { unlockedAt: todayISO(), seen: true } }
        : {
            rookie: { unlockedAt: todayISO(), seen: true },
            ...(parsed.unlockedRanks ?? {}),
          },
      unlockedAchievements: {
        'rank-rookie': { unlockedAt: todayISO(), seen: true },
        ...migratedAchievements,
      },
      lastSeenRankId: isOldFormula ? 'rookie' : (parsed.lastSeenRankId ?? 'rookie'),
      unlockedWeightDivisions: parsed.unlockedWeightDivisions ?? {},
      unlockedHeightDivisions: parsed.unlockedHeightDivisions ?? {},
      customRankThresholds: (() => {
        const cleaned: Partial<Record<LegendRankId, RankRequirement>> = {};
        if (parsed.customRankThresholds && typeof parsed.customRankThresholds === 'object') {
          for (const [k, v] of Object.entries(parsed.customRankThresholds)) {
            const candidate = v as Partial<RankRequirement> | undefined;
            const rankDef = LEGEND_RANKS.find((r) => r.id === k);
            if (
              candidate &&
              rankDef &&
              Number.isFinite(candidate.totalVolumeKg) &&
              Number.isFinite(candidate.totalReps) &&
              Number.isFinite(candidate.bestLiftKg)
            ) {
              cleaned[k as LegendRankId] = {
                totalVolumeKg: Math.max(0, candidate.totalVolumeKg!),
                totalReps: Math.max(0, candidate.totalReps!),
                bestLiftKg: Math.max(0, candidate.bestLiftKg!),
                benchBwMultiplier: Number.isFinite(candidate.benchBwMultiplier)
                  ? Math.max(0, candidate.benchBwMultiplier!)
                  : rankDef.defaultRequirement.benchBwMultiplier,
              };
            }
          }
        }
        return cleaned;
      })(),
      weightDivisions:
        Array.isArray(parsed.weightDivisions) && parsed.weightDivisions.length >= 2
          ? parsed.weightDivisions
          : DEFAULT_WEIGHT_DIVISIONS,
      heightDivisions:
        Array.isArray(parsed.heightDivisions) && parsed.heightDivisions.length >= 2
          ? parsed.heightDivisions
          : DEFAULT_HEIGHT_DIVISIONS,
      customMilestones: Array.isArray(parsed.customMilestones)
        ? parsed.customMilestones
        : [],
    };
  } catch {
    return createDefaultRpgState();
  }
}

export function saveRpgState(state: RpgPersistedState): void {
  try {
    localStorage.setItem(RPG_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
}

export function getRankRequirement(
  rank: LegendRankDefinition,
  state: RpgPersistedState
): RankRequirement {
  return state.customRankThresholds[rank.id] ?? rank.defaultRequirement;
}

export function getWeightDivisionForKg(
  weightKg: number,
  divisions: WeightDivisionConfig[]
): WeightDivisionConfig {
  const sorted = [...divisions].sort((a, b) => {
    if (a.maxKg === null) return 1;
    if (b.maxKg === null) return -1;
    return a.maxKg - b.maxKg;
  });
  for (const div of sorted) {
    if (div.maxKg === null || weightKg < div.maxKg) {
      return div;
    }
  }
  return sorted[sorted.length - 1];
}

export function getHeightDivisionForCm(
  heightCm: number,
  divisions: HeightDivisionConfig[]
): HeightDivisionConfig {
  const sorted = [...divisions].sort((a, b) => {
    if (a.maxCm === null) return 1;
    if (b.maxCm === null) return -1;
    return a.maxCm - b.maxCm;
  });
  for (const div of sorted) {
    if (div.maxCm === null || heightCm < div.maxCm) {
      return div;
    }
  }
  return sorted[sorted.length - 1];
}

export interface RpgStatsSummary {
  totalWorkouts: number;
  totalPRs: number;
  uniqueExercises: number;
  activeWeeks: number;
  totalVolumeKg: number;
  totalReps: number;
  bestLiftKg: number;
  bestBenchKg: number;
  bodyweightKg: number;
  maxLiftKgByExercise: Map<string, number>;
  maxLiftKgByName: Map<string, number>;
}

/** Computes real eligibility strictly from completed/valid logged workout sets. */
export function computeRpgStats(
  workouts: WorkoutLog[],
  personalRecords: ExercisePR[],
  bodyweightKg = 75
): RpgStatsSummary {
  const validWorkouts = workouts.filter((w) =>
    w.sets.some((s) => s.reps > 0 && s.completed !== false)
  );
  const weekSet = new Set<string>();
  const exSet = new Set<string>();
  const maxLiftKgByExercise = new Map<string, number>();
  const maxLiftKgByName = new Map<string, number>();
  let totalVolumeKg = 0;
  let totalReps = 0;
  let bestLiftKg = 0;
  let bestBenchKg = 0;

  for (const w of validWorkouts) {
    weekSet.add(getWeekStartISO(w.date));
    exSet.add(w.exerciseId);
    const nameKey = w.exerciseName.trim().toLowerCase();
    const isBenchPress =
      w.exerciseId === 'chest-bench-press' ||
      nameKey === 'bench press' ||
      nameKey.includes('flat bench') ||
      nameKey.includes('barbell bench');

    for (const s of w.sets) {
      if (s.reps > 0 && s.completed !== false) {
        totalReps += s.reps;
        if (s.weightKg > 0) {
          totalVolumeKg += s.weightKg * s.reps;
          if (s.weightKg > bestLiftKg) bestLiftKg = s.weightKg;
          if (isBenchPress && s.weightKg > bestBenchKg) bestBenchKg = s.weightKg;
          const prevId = maxLiftKgByExercise.get(w.exerciseId) ?? 0;
          if (s.weightKg > prevId) maxLiftKgByExercise.set(w.exerciseId, s.weightKg);
          const prevName = maxLiftKgByName.get(nameKey) ?? 0;
          if (s.weightKg > prevName) maxLiftKgByName.set(nameKey, s.weightKg);
        }
      }
    }
  }

  return {
    totalWorkouts: validWorkouts.length,
    totalPRs: personalRecords.length,
    uniqueExercises: exSet.size,
    activeWeeks: weekSet.size,
    totalVolumeKg: Math.round(totalVolumeKg),
    totalReps,
    bestLiftKg: Math.round(bestLiftKg * 10) / 10,
    bestBenchKg: Math.round(bestBenchKg * 10) / 10,
    bodyweightKg: Math.max(30, Math.min(250, Number.isFinite(bodyweightKg) ? bodyweightKg : 75)),
    maxLiftKgByExercise,
    maxLiftKgByName,
  };
}

export function getRankProgressPct(
  stats: RpgStatsSummary,
  req: RankRequirement
): number {
  const parts: number[] = [];
  if (req.totalVolumeKg > 0) {
    parts.push(Math.min(1, stats.totalVolumeKg / req.totalVolumeKg));
  }
  if (req.totalReps > 0) {
    parts.push(Math.min(1, stats.totalReps / req.totalReps));
  }
  if (req.bestLiftKg > 0) {
    parts.push(Math.min(1, stats.bestLiftKg / req.bestLiftKg));
  }
  const benchTarget = getBenchTargetForBodyweightKg(stats.bodyweightKg, req.benchBwMultiplier);
  if (benchTarget > 0) {
    parts.push(Math.min(1, stats.bestBenchKg / benchTarget));
  }
  if (parts.length === 0) return 100;
  const avg = parts.reduce((sum, p) => sum + p, 0) / parts.length;
  const pct = Math.round(avg * 100);
  return meetsRankRequirement(stats, req) ? 100 : Math.min(99, pct);
}

export function meetsRankRequirement(
  stats: RpgStatsSummary,
  req: RankRequirement
): boolean {
  const benchTarget = getBenchTargetForBodyweightKg(stats.bodyweightKg, req.benchBwMultiplier);
  return (
    stats.totalVolumeKg >= req.totalVolumeKg &&
    stats.totalReps >= req.totalReps &&
    stats.bestLiftKg >= req.bestLiftKg &&
    (benchTarget <= 0 || stats.bestBenchKg >= benchTarget)
  );
}

export interface ResolvedAchievement {
  id: string;
  category: AchievementCategory;
  title: string;
  description: string;
  color: string;
  progressCurrent: number;
  progressTarget: number;
  progressPct: number;
  unlocked: boolean;
  unlockedAt?: string;
  rankId?: LegendRankId;
}

export interface EvaluatedRpgProgress {
  stats: RpgStatsSummary;
  currentRank: LegendRankDefinition;
  nextRank: LegendRankDefinition | null;
  progressToNextRankPct: number;
  allMilestones: ExerciseMilestoneConfig[];
  achievements: ResolvedAchievement[];
  newlyUnlockedNotifications: RpgUnlockNotification[];
  updatedState: RpgPersistedState;
}

/**
 * Evaluates all RPG ranks, exercise milestones, bodyweight/height divisions, and
 * achievements against real saved workouts. Preserves previously unlocked items
 * even if an old workout is later deleted, and never duplicates unlock alerts.
 */
export function evaluateRpgProgression(
  state: RpgPersistedState,
  workouts: WorkoutLog[],
  personalRecords: ExercisePR[],
  _exercises?: Exercise[],
  bodyweightKg = 75
): EvaluatedRpgProgress {
  const effectiveBw = state.confirmedWeightKg ?? bodyweightKg;
  const stats = computeRpgStats(workouts, personalRecords, effectiveBw);
  const now = todayISO();

  const nextUnlockedRanks = { ...state.unlockedRanks };
  const nextUnlockedAchievements = { ...state.unlockedAchievements };
  const nextUnlockedWeightDivs = { ...state.unlockedWeightDivisions };
  const nextUnlockedHeightDivs = { ...state.unlockedHeightDivisions };
  const notifications: RpgUnlockNotification[] = [];

  // 1. Evaluate all 9 Ranks (never silently remove already-unlocked ranks!)
  let highestCurrentRank = LEGEND_RANKS[0];
  let prevRankId: LegendRankId = 'rookie';

  for (const rank of LEGEND_RANKS) {
    const req = getRankRequirement(rank, state);
    const eligible = rank.id === 'rookie' || meetsRankRequirement(stats, req);
    const alreadyUnlocked = Boolean(nextUnlockedRanks[rank.id]);

    if (eligible && !alreadyUnlocked) {
      const benchTarget = getBenchTargetForBodyweightKg(stats.bodyweightKg, req.benchBwMultiplier);
      nextUnlockedRanks[rank.id] = { unlockedAt: now, seen: false };
      nextUnlockedAchievements[`rank-${rank.id}`] = { unlockedAt: now, seen: false };
      notifications.push({
        id: `rank-${rank.id}`,
        kind: 'rank',
        title: rank.name,
        subtitle: rank.title,
        description: rank.unlockQuote,
        unlockedAt: now,
        previousRankId: prevRankId,
        rankId: rank.id,
        badgeColor: rank.primaryColor,
        statsHighlight: `${req.totalVolumeKg.toLocaleString()} kg volume · ${req.totalReps.toLocaleString()} reps · ${benchTarget} kg bench (${req.benchBwMultiplier}× BW)`,
      });
    }

    if (nextUnlockedRanks[rank.id]) {
      highestCurrentRank = rank;
      prevRankId = rank.id;
    }
  }

  const nextRankIndex = highestCurrentRank.order + 1;
  const nextRank =
    nextRankIndex < LEGEND_RANKS.length ? LEGEND_RANKS[nextRankIndex] : null;
  const progressToNextRankPct = nextRank
    ? getRankProgressPct(stats, getRankRequirement(nextRank, state))
    : 100;

  // 2. Build all Achievements across the 6 categories
  const achievements: ResolvedAchievement[] = [];

  const registerAchievement = (
    id: string,
    category: AchievementCategory,
    title: string,
    description: string,
    color: string,
    current: number,
    target: number,
    rankId?: LegendRankId,
    forceUnlocked?: boolean
  ) => {
    const eligible = forceUnlocked ?? (target <= 0 ? true : current >= target);
    const record = nextUnlockedAchievements[id];
    const unlocked = eligible || Boolean(record);

    if (eligible && !record) {
      nextUnlockedAchievements[id] = { unlockedAt: now, seen: false };
      if (!id.startsWith('rank-')) {
        notifications.push({
          id,
          kind: 'achievement',
          title,
          subtitle: category.toUpperCase(),
          description,
          unlockedAt: now,
          rankId: highestCurrentRank.id,
          badgeColor: color,
        });
      }
    }

    const safePct =
      unlocked
        ? 100
        : target > 0
        ? Math.min(99, Math.round((current / target) * 100))
        : 0;

    achievements.push({
      id,
      category,
      title,
      description,
      color,
      progressCurrent: Math.min(current, target || current),
      progressTarget: target,
      progressPct: safePct,
      unlocked,
      unlockedAt: nextUnlockedAchievements[id]?.unlockedAt,
      rankId,
    });
  };

  // Legendary / Rank Achievements
  for (const rank of LEGEND_RANKS) {
    const req = getRankRequirement(rank, state);
    const benchTarget = getBenchTargetForBodyweightKg(stats.bodyweightKg, req.benchBwMultiplier);
    const pct = getRankProgressPct(stats, req);
    registerAchievement(
      `rank-${rank.id}`,
      'legendary',
      `${rank.name} — ${rank.title}`,
      req.totalVolumeKg === 0 && req.totalReps === 0 && req.bestLiftKg === 0 && benchTarget === 0
        ? 'Starting rank for every Lifting Legends adventurer.'
        : `Lift ${req.totalVolumeKg.toLocaleString()} kg total volume, ${req.totalReps.toLocaleString()} reps, ${req.bestLiftKg} kg heaviest set, and ${benchTarget} kg bench (${req.benchBwMultiplier}× BW).`,
      rank.primaryColor,
      pct,
      100,
      rank.id,
      Boolean(nextUnlockedRanks[rank.id])
    );
  }

  // Consistency Achievements
  [
    { id: 'cons-1', title: 'First Step', target: 1, desc: 'Log your first completed workout.', color: '#a3ff12' },
    { id: 'cons-5', title: 'Habit Builder', target: 5, desc: 'Complete 5 workouts.', color: '#38bdf8' },
    { id: 'cons-25', title: 'Dedicated Lifter', target: 25, desc: 'Complete 25 workouts.', color: '#a3ff12' },
    { id: 'cons-50', title: 'Half-Century Club', target: 50, desc: 'Complete 50 workouts.', color: '#f59e0b' },
    { id: 'cons-100', title: 'Centurion', target: 100, desc: 'Complete 100 workouts.', color: '#f43f5e' },
    { id: 'cons-weeks-4', title: '4-Week Streak', target: 4, desc: 'Log workouts in 4 distinct weeks.', color: '#22d3ee', useWeeks: true },
    { id: 'cons-weeks-12', title: 'Quarter-Year Iron', target: 12, desc: 'Log workouts in 12 distinct weeks.', color: '#c084fc', useWeeks: true },
  ].forEach((a) => {
    registerAchievement(
      a.id,
      'consistency',
      a.title,
      a.desc,
      a.color,
      a.useWeeks ? stats.activeWeeks : stats.totalWorkouts,
      a.target
    );
  });

  // Personal Records Achievements
  [
    { id: 'pr-1', title: 'First Record', target: 1, desc: 'Set a personal record on any exercise.', color: '#38bdf8' },
    { id: 'pr-5', title: 'Record Breaker', target: 5, desc: 'Track personal records on 5 exercises.', color: '#a3ff12' },
    { id: 'pr-10', title: 'PR Collector', target: 10, desc: 'Track personal records on 10 exercises.', color: '#f59e0b' },
    { id: 'pr-20', title: 'Unstoppable PRs', target: 20, desc: 'Track personal records on 20 exercises.', color: '#c084fc' },
  ].forEach((a) => {
    registerAchievement(a.id, 'records', a.title, a.desc, a.color, stats.totalPRs, a.target);
  });

  // Strength Exercise Milestones
  const allMilestones = [...DEFAULT_EXERCISE_MILESTONES, ...state.customMilestones];
  for (const ms of allMilestones) {
    const bestById = stats.maxLiftKgByExercise.get(ms.exerciseId) ?? 0;
    const bestByName = stats.maxLiftKgByName.get(ms.exerciseName.trim().toLowerCase()) ?? 0;
    const best = Math.max(bestById, bestByName);
    registerAchievement(
      ms.id,
      'strength',
      `${ms.exerciseName}: ${ms.title}`,
      `Lift ${ms.targetKg} kg on ${ms.exerciseName} in a completed working set.`,
      best >= ms.targetKg ? '#a3ff12' : '#94a3b8',
      Math.round(best),
      ms.targetKg
    );
  }

  // Bodyweight Divisions
  for (const div of state.weightDivisions) {
    const unlocked = Boolean(nextUnlockedWeightDivs[div.id]);
    achievements.push({
      id: `bw-div-${div.id}`,
      category: 'bodyweight',
      title: `${div.label} Division`,
      description: `${div.badgeNote}. Profile classification — lower weight is never treated as better.`,
      color: div.color,
      progressCurrent: unlocked ? 1 : 0,
      progressTarget: 1,
      progressPct: unlocked ? 100 : 0,
      unlocked,
      unlockedAt: nextUnlockedWeightDivs[div.id]?.unlockedAt,
    });
  }

  // Height Divisions
  for (const div of state.heightDivisions) {
    const unlocked = Boolean(nextUnlockedHeightDivs[div.id]);
    achievements.push({
      id: `ht-div-${div.id}`,
      category: 'height',
      title: `${div.label} Height`,
      description: `${div.badgeNote}. Profile classification only — not a strength ranking.`,
      color: div.color,
      progressCurrent: unlocked ? 1 : 0,
      progressTarget: 1,
      progressPct: unlocked ? 100 : 0,
      unlocked,
      unlockedAt: nextUnlockedHeightDivs[div.id]?.unlockedAt,
    });
  }

  const updatedState: RpgPersistedState = {
    ...state,
    unlockedRanks: nextUnlockedRanks,
    unlockedAchievements: nextUnlockedAchievements,
    unlockedWeightDivisions: nextUnlockedWeightDivs,
    unlockedHeightDivisions: nextUnlockedHeightDivs,
    lastSeenRankId: highestCurrentRank.id,
  };

  return {
    stats,
    currentRank: highestCurrentRank,
    nextRank,
    progressToNextRankPct,
    allMilestones,
    achievements,
    newlyUnlockedNotifications: notifications,
    updatedState,
  };
}

export function confirmWeightDivision(
  state: RpgPersistedState,
  weightKg: number,
  currentRankId: LegendRankId
): { state: RpgPersistedState; notification: RpgUnlockNotification | null; division: WeightDivisionConfig } {
  const division = getWeightDivisionForKg(weightKg, state.weightDivisions);
  const already = Boolean(state.unlockedWeightDivisions[division.id]);
  const now = todayISO();

  const nextState: RpgPersistedState = {
    ...state,
    confirmedWeightKg: Math.round(weightKg * 10) / 10,
    unlockedWeightDivisions: already
      ? state.unlockedWeightDivisions
      : {
          ...state.unlockedWeightDivisions,
          [division.id]: { unlockedAt: now, seen: true },
        },
  };

  const notification: RpgUnlockNotification | null = already
    ? null
    : {
        id: `bw-div-${division.id}`,
        kind: 'weight_division',
        title: `${division.label.toUpperCase()}`,
        subtitle: 'Bodyweight Division Unlocked',
        description: `${division.badgeNote}. Your previous division badges remain preserved.`,
        unlockedAt: now,
        rankId: currentRankId,
        badgeColor: division.color,
      };

  return { state: nextState, notification, division };
}

export function confirmHeightDivision(
  state: RpgPersistedState,
  heightCm: number,
  currentRankId: LegendRankId
): { state: RpgPersistedState; notification: RpgUnlockNotification | null; division: HeightDivisionConfig } {
  const division = getHeightDivisionForCm(heightCm, state.heightDivisions);
  const already = Boolean(state.unlockedHeightDivisions[division.id]);
  const now = todayISO();

  const nextState: RpgPersistedState = {
    ...state,
    confirmedHeightCm: Math.round(heightCm),
    unlockedHeightDivisions: already
      ? state.unlockedHeightDivisions
      : {
          ...state.unlockedHeightDivisions,
          [division.id]: { unlockedAt: now, seen: true },
        },
  };

  const notification: RpgUnlockNotification | null = already
    ? null
    : {
        id: `ht-div-${division.id}`,
        kind: 'height_division',
        title: `${division.label.toUpperCase()}`,
        subtitle: 'Height Division Unlocked',
        description: `${division.badgeNote}. Height is a profile classification, not a strength ranking.`,
        unlockedAt: now,
        rankId: currentRankId,
        badgeColor: division.color,
      };

  return { state: nextState, notification, division };
}
