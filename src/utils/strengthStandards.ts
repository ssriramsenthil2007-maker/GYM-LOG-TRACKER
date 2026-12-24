import { Exercise, WeightUnit } from '../types/gym';
import { estimateE1RM, kgToDisplay } from './calculations';

export type StrengthTierKey = 'beginner' | 'novice' | 'intermediate' | 'advanced' | 'elite';

export interface StrengthDivisionRow {
  tier: StrengthTierKey;
  label: string;
  weightKg: number;
  reps: number;
  repLabel: string;
  isBodyweight?: boolean;
  isIsometric?: boolean;
  estimated1RMKg: number;
  shortNote: string;
}

export interface ExerciseStrengthStandards {
  mode: 'weighted' | 'bodyweight-reps' | 'isometric-hold';
  rows: StrengthDivisionRow[];
  targetReps: number;
  bodyweightKg: number;
  /** User's current tier if they have logged this exercise */
  userTier: StrengthTierKey | null;
  progressToNextPct: number;
  nextTierLabel: string | null;
}

export type RepGoalPreset = 'strength' | 'hypertrophy' | 'endurance';

export const REP_GOAL_PRESETS: Array<{
  id: RepGoalPreset;
  label: string;
  reps: number;
}> = [
  { id: 'strength', label: '5 Reps', reps: 5 },
  { id: 'hypertrophy', label: '10 Reps', reps: 10 },
  { id: 'endurance', label: '15 Reps', reps: 15 },
];

const TIER_META: Array<{
  tier: StrengthTierKey;
  label: string;
  shortNote: string;
}> = [
  { tier: 'beginner', label: 'Beginner', shortNote: 'Learning form & control' },
  { tier: 'novice', label: 'Novice', shortNote: 'Consistent 3–6 mo training' },
  { tier: 'intermediate', label: 'Intermediate', shortNote: '1–2 yrs progressive lifting' },
  { tier: 'advanced', label: 'Advanced', shortNote: 'Strong multi-year base' },
  { tier: 'elite', label: 'Elite', shortNote: 'Competitive strength level' },
];

// 1RM bodyweight multipliers: [Beginner, Novice, Intermediate, Advanced, Elite]
const EXERCISE_1RM_RATIOS: Record<string, [number, number, number, number, number]> = {
  // Chest
  'chest-bench-press': [0.5, 0.75, 1.0, 1.35, 1.7],
  'chest-incline-bench': [0.42, 0.65, 0.85, 1.15, 1.45],
  'chest-decline-bench': [0.55, 0.8, 1.08, 1.42, 1.78],
  'chest-db-fly': [0.16, 0.24, 0.34, 0.45, 0.58],
  'chest-cable-fly': [0.18, 0.28, 0.4, 0.54, 0.7],
  'chest-machine-press': [0.48, 0.75, 1.02, 1.35, 1.7],
  'chest-db-press': [0.22, 0.34, 0.46, 0.62, 0.78],
  'chest-incline-db-press': [0.2, 0.3, 0.42, 0.56, 0.72],
  'chest-pec-deck': [0.32, 0.5, 0.72, 0.98, 1.28],

  // Back
  'back-lat-pulldown': [0.45, 0.68, 0.9, 1.18, 1.48],
  'back-seated-row': [0.42, 0.65, 0.9, 1.2, 1.5],
  'back-bb-row': [0.48, 0.72, 0.96, 1.28, 1.6],
  'back-db-row': [0.24, 0.36, 0.5, 0.66, 0.82],
  'back-tbar-row': [0.48, 0.72, 0.98, 1.3, 1.62],
  'back-deadlift': [0.75, 1.15, 1.55, 2.05, 2.55],
  'back-face-pull': [0.22, 0.34, 0.48, 0.64, 0.82], // Straight-Arm Pulldown
  'back-chest-supported': [0.4, 0.62, 0.85, 1.12, 1.42],
  'back-shrugs': [0.65, 0.95, 1.3, 1.72, 2.15],

  // Shoulders
  'sh-ohp': [0.32, 0.48, 0.65, 0.88, 1.12],
  'sh-lateral-raise': [0.07, 0.11, 0.16, 0.22, 0.3],
  'sh-front-raise': [0.08, 0.13, 0.18, 0.24, 0.32],
  'sh-rear-delt-fly': [0.07, 0.11, 0.16, 0.22, 0.28],
  'sh-face-pull': [0.2, 0.3, 0.42, 0.58, 0.74],
  'sh-arnold-press': [0.16, 0.24, 0.33, 0.44, 0.56],
  'sh-db-press': [0.18, 0.27, 0.36, 0.48, 0.62],
  'sh-cable-lateral': [0.07, 0.11, 0.16, 0.22, 0.28],
  'sh-upright-row': [0.28, 0.42, 0.58, 0.78, 0.98],

  // Biceps
  'bi-bb-curl': [0.24, 0.36, 0.5, 0.66, 0.84],
  'bi-db-curl': [0.12, 0.18, 0.25, 0.34, 0.44],
  'bi-hammer-curl': [0.13, 0.2, 0.27, 0.36, 0.46],
  'bi-preacher-curl': [0.2, 0.32, 0.44, 0.58, 0.74],
  'bi-concentration': [0.11, 0.17, 0.24, 0.32, 0.42],
  'bi-ez-curl': [0.24, 0.36, 0.5, 0.66, 0.84],
  'bi-incline-curl': [0.1, 0.16, 0.23, 0.3, 0.4],
  'bi-cable-curl': [0.24, 0.38, 0.52, 0.68, 0.86],

  // Triceps
  'tri-pushdown': [0.26, 0.42, 0.58, 0.78, 0.98],
  'tri-overhead-ext': [0.22, 0.34, 0.48, 0.64, 0.82],
  'tri-skullcrusher': [0.22, 0.34, 0.48, 0.64, 0.82],
  'tri-close-grip': [0.45, 0.68, 0.92, 1.22, 1.54],
  'tri-rope-pushdown': [0.24, 0.38, 0.52, 0.7, 0.88],
  'tri-db-overhead': [0.16, 0.26, 0.36, 0.48, 0.62],
  'tri-kickback': [0.08, 0.13, 0.18, 0.25, 0.33],

  // Forearms
  'fa-wrist-curl': [0.16, 0.25, 0.36, 0.48, 0.62],
  'fa-rev-wrist-curl': [0.07, 0.11, 0.16, 0.22, 0.29],
  'fa-reverse-curl': [0.16, 0.25, 0.36, 0.48, 0.62],
  'fa-farmers-walk': [0.28, 0.42, 0.58, 0.76, 0.96],
  'fa-cable-wrist': [0.16, 0.26, 0.38, 0.5, 0.64],
  'fa-plate-pinch': [0.12, 0.2, 0.28, 0.38, 0.5],

  // Legs
  'leg-squat': [0.65, 1.0, 1.35, 1.8, 2.25],
  'leg-press': [1.2, 1.85, 2.55, 3.35, 4.2],
  'leg-extension': [0.45, 0.7, 0.98, 1.3, 1.65],
  'leg-curl': [0.35, 0.55, 0.78, 1.05, 1.32],
  'leg-rdl': [0.6, 0.92, 1.25, 1.65, 2.08],
  'leg-calf-raise': [0.6, 0.95, 1.35, 1.8, 2.3],
  'leg-lunge': [0.2, 0.32, 0.46, 0.62, 0.8],
  'leg-front-squat': [0.52, 0.8, 1.1, 1.45, 1.82],
  'leg-lying-curl': [0.34, 0.54, 0.76, 1.02, 1.3],
  'leg-bulgarian': [0.18, 0.28, 0.42, 0.56, 0.72],
  'leg-hip-thrust': [0.75, 1.15, 1.6, 2.15, 2.75],

  // Abs (weighted cable/equipment)
  'abs-cable-crunch': [0.25, 0.4, 0.58, 0.8, 1.05],
  'abs-russian-twist': [0.08, 0.14, 0.2, 0.28, 0.38],
  'abs-woodchop': [0.16, 0.26, 0.38, 0.52, 0.68],
};

// Bodyweight repetition standards: [Beginner, Novice, Intermediate, Advanced, Elite]
const BODYWEIGHT_REP_STANDARDS: Record<string, [number, number, number, number, number]> = {
  'chest-pushups': [8, 18, 30, 45, 65],
  'chest-dips': [3, 8, 15, 24, 35],
  'back-pullup': [2, 6, 12, 18, 25],
  'tri-dips': [8, 15, 25, 35, 50],
  'abs-weighted-crunch': [12, 22, 35, 50, 75],
  'abs-hanging-leg': [5, 10, 18, 26, 36],
  'abs-ab-wheel': [5, 10, 16, 24, 35],
  'abs-decline-situp': [8, 16, 26, 38, 52],
};

const ISOMETRIC_HOLD_STANDARDS: Record<string, [number, number, number, number, number]> = {
  'abs-plank': [30, 60, 120, 180, 240],
};

function defaultRatiosFor(exercise: Exercise): [number, number, number, number, number] {
  if (exercise.muscleGroup === 'Legs') {
    return exercise.isCompound ? [0.6, 0.9, 1.25, 1.65, 2.05] : [0.35, 0.55, 0.78, 1.02, 1.3];
  }
  if (exercise.muscleGroup === 'Chest' || exercise.muscleGroup === 'Back') {
    return exercise.isCompound ? [0.45, 0.7, 0.95, 1.25, 1.55] : [0.2, 0.3, 0.44, 0.58, 0.74];
  }
  if (exercise.muscleGroup === 'Shoulders') {
    return exercise.isCompound ? [0.25, 0.38, 0.52, 0.7, 0.88] : [0.09, 0.14, 0.2, 0.27, 0.35];
  }
  return exercise.isCompound ? [0.35, 0.55, 0.75, 1.0, 1.25] : [0.16, 0.24, 0.34, 0.46, 0.58];
}

/** Inverse Epley: calculate working weight for a given rep count from 1RM. */
export function weightFrom1RM(oneRmKg: number, reps: number): number {
  if (reps <= 1) return oneRmKg;
  return oneRmKg / (1 + reps / 30);
}

export function roundStandardWeightKg(kg: number): number {
  if (kg <= 0) return 0;
  if (kg < 10) return Math.max(1, Math.round(kg * 2) / 2);
  if (kg < 30) return Math.round(kg);
  return Math.round(kg / 2.5) * 2.5;
}

export function formatHoldDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return s === 0 ? `${m}m` : `${m}m ${s}s`;
}

export function getExerciseStrengthStandards(
  exercise: Exercise,
  bodyweightKg = 75,
  targetReps = 10,
  userBestE1RMKg?: number,
  userBestReps?: number
): ExerciseStrengthStandards {
  const isoStandards = ISOMETRIC_HOLD_STANDARDS[exercise.id];
  if (isoStandards) {
    const rows: StrengthDivisionRow[] = TIER_META.map((meta, idx) => ({
      tier: meta.tier,
      label: meta.label,
      weightKg: 0,
      reps: isoStandards[idx],
      repLabel: `${formatHoldDuration(isoStandards[idx])} hold`,
      isBodyweight: true,
      isIsometric: true,
      estimated1RMKg: isoStandards[idx],
      shortNote: meta.shortNote,
    }));

    const { userTier, progressToNextPct, nextTierLabel } = resolveTier(
      userBestReps && userBestReps > 0 ? userBestReps : null,
      isoStandards
    );

    return {
      mode: 'isometric-hold',
      rows,
      targetReps,
      bodyweightKg,
      userTier,
      progressToNextPct,
      nextTierLabel,
    };
  }

  const bwRepStandards = BODYWEIGHT_REP_STANDARDS[exercise.id];
  if (bwRepStandards) {
    const rows: StrengthDivisionRow[] = TIER_META.map((meta, idx) => ({
      tier: meta.tier,
      label: meta.label,
      weightKg: 0,
      reps: bwRepStandards[idx],
      repLabel: `${bwRepStandards[idx]} reps`,
      isBodyweight: true,
      estimated1RMKg: bwRepStandards[idx],
      shortNote: meta.shortNote,
    }));

    const { userTier, progressToNextPct, nextTierLabel } = resolveTier(
      userBestReps && userBestReps > 0 ? userBestReps : null,
      bwRepStandards
    );

    return {
      mode: 'bodyweight-reps',
      rows,
      targetReps,
      bodyweightKg,
      userTier,
      progressToNextPct,
      nextTierLabel,
    };
  }

  const ratios = EXERCISE_1RM_RATIOS[exercise.id] ?? defaultRatiosFor(exercise);
  const oneRMs = ratios.map((r) => bodyweightKg * r);

  const rows: StrengthDivisionRow[] = TIER_META.map((meta, idx) => {
    const workingKg = roundStandardWeightKg(weightFrom1RM(oneRMs[idx], targetReps));
    return {
      tier: meta.tier,
      label: meta.label,
      weightKg: workingKg,
      reps: targetReps,
      repLabel: `${targetReps} reps`,
      estimated1RMKg: Math.round(oneRMs[idx] * 10) / 10,
      shortNote: meta.shortNote,
    };
  });

  // Fallback check if user logged a set without precomputed e1RM
  const userScore =
    userBestE1RMKg && userBestE1RMKg > 0
      ? userBestE1RMKg
      : userBestReps && userBestReps > 0
      ? estimateE1RM(0, userBestReps)
      : null;

  const { userTier, progressToNextPct, nextTierLabel } = resolveTier(
    userScore && userScore > 0 ? userScore : null,
    oneRMs
  );

  return {
    mode: 'weighted',
    rows,
    targetReps,
    bodyweightKg,
    userTier,
    progressToNextPct,
    nextTierLabel,
  };
}

function resolveTier(
  userVal: number | null,
  thresholds: number[]
): {
  userTier: StrengthTierKey | null;
  progressToNextPct: number;
  nextTierLabel: string | null;
} {
  if (userVal === null || userVal <= 0) {
    return { userTier: null, progressToNextPct: 0, nextTierLabel: null };
  }

  let tierIdx = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (userVal >= thresholds[i]) {
      tierIdx = i;
    }
  }

  if (tierIdx >= thresholds.length - 1) {
    return {
      userTier: TIER_META[TIER_META.length - 1].tier,
      progressToNextPct: 100,
      nextTierLabel: null,
    };
  }

  const floor = tierIdx === 0 && userVal < thresholds[0] ? 0 : thresholds[tierIdx];
  const ceil = thresholds[tierIdx + 1];
  const pct = ceil > floor ? Math.min(100, Math.max(0, Math.round(((userVal - floor) / (ceil - floor)) * 100))) : 0;

  return {
    userTier: TIER_META[tierIdx].tier,
    progressToNextPct: pct,
    nextTierLabel: TIER_META[tierIdx + 1].label,
  };
}

export function formatDivisionWeight(weightKg: number, unit: WeightUnit): string {
  const val = kgToDisplay(weightKg, unit);
  const rounded = unit === 'lbs' ? Math.round(val / 2.5) * 2.5 : val;
  const formatted = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '');
  return `${formatted} ${unit.toUpperCase()}`;
}
