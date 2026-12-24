import { Exercise, WeightUnit } from '../types/gym';
import { estimateE1RM, kgToDisplay } from './calculations';
import { getAgeBracket, UserSex } from './bodyProfile';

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

export interface WeightClassRow {
  id: string;
  label: string;
  bwRangeLabel: string;
  referenceBwKg: number;
  targetWeightKg: number;
  reps: number;
  isBodyweight?: boolean;
  isIsometric?: boolean;
  repLabel: string;
}

export interface HeightBracketRow {
  id: string;
  label: string;
  heightRangeCm: string;
  heightRangeFt: string;
  minCm: number;
  maxCm: number;
  leverageFactor: number;
  leverageNote: string;
  targetWeightKg: number;
  reps: number;
  isBodyweight?: boolean;
  isIsometric?: boolean;
  repLabel: string;
}

export interface ExerciseStrengthStandards {
  mode: 'weighted' | 'bodyweight-reps' | 'isometric-hold';
  standardType: 'recognized' | 'provisional';
  standardNote: string;
  loadBasisLabel: string;
  rows: StrengthDivisionRow[];
  weightClasses: WeightClassRow[];
  heightBrackets: HeightBracketRow[];
  targetReps: number;
  bodyweightKg: number;
  heightCm: number;
  age: number;
  sex: UserSex;
  sexFactor: number;
  ageFactor: number;
  ageBracketLabel: string;
  heightFactor: number;
  userTier: StrengthTierKey | null;
  userBestE1RMKg: number | null;
  relativeStrengthRatio: number | null;
  progressToNextPct: number;
  nextTierLabel: string | null;
  nextTierTarget1RMKg: number | null;
  nextTierWeightDeltaKg: number | null;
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

export const WEIGHT_CLASSES: Array<{
  id: string;
  label: string;
  bwKg: number;
  rangeKg: string;
  rangeLbs: string;
}> = [
  { id: 'light', label: 'Lightweight', bwKg: 60, rangeKg: '≤ 65 kg', rangeLbs: '≤ 143 lbs' },
  { id: 'middle', label: 'Middleweight', bwKg: 75, rangeKg: '66–80 kg', rangeLbs: '144–176 lbs' },
  { id: 'light-heavy', label: 'Light Heavy', bwKg: 88, rangeKg: '81–94 kg', rangeLbs: '177–207 lbs' },
  { id: 'heavy', label: 'Heavyweight', bwKg: 102, rangeKg: '95–110 kg', rangeLbs: '208–242 lbs' },
  { id: 'super', label: 'Super Heavy', bwKg: 118, rangeKg: '111+ kg', rangeLbs: '243+ lbs' },
];

export const HEIGHT_BRACKETS: Array<{
  id: string;
  label: string;
  minCm: number;
  maxCm: number;
  rangeCm: string;
  rangeFt: string;
  factor: number;
  note: string;
}> = [
  {
    id: 'compact',
    label: 'Compact',
    minCm: 0,
    maxCm: 167,
    rangeCm: '< 168 cm',
    rangeFt: "< 5'6\"",
    factor: 1.05,
    note: 'Shorter range of motion; slight leverage edge on presses & squats',
  },
  {
    id: 'average',
    label: 'Average',
    minCm: 168,
    maxCm: 180,
    rangeCm: '168–180 cm',
    rangeFt: "5'6\"–5'11\"",
    factor: 1.0,
    note: 'Baseline reference proportions for standard gym strength charts',
  },
  {
    id: 'tall',
    label: 'Tall',
    minCm: 181,
    maxCm: 190,
    rangeCm: '181–190 cm',
    rangeFt: "5'11\"–6'3\"",
    factor: 0.95,
    note: 'Longer limbs increase bar travel & torque on pressing & squats',
  },
  {
    id: 'very-tall',
    label: 'Very Tall',
    minCm: 191,
    maxCm: 300,
    rangeCm: '> 190 cm',
    rangeFt: "> 6'3\"",
    factor: 0.9,
    note: 'Long lever arms create high ROM demand; strong pull/deadlift potential',
  },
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
  'chest-decline-db-press': [0.24, 0.36, 0.5, 0.66, 0.84],
  'chest-low-high-fly': [0.15, 0.24, 0.34, 0.46, 0.6],
  'chest-landmine-press': [0.36, 0.55, 0.74, 0.98, 1.25],
  'chest-svend-press': [0.08, 0.14, 0.22, 0.3, 0.4],
  'chest-incline-cable-fly': [0.16, 0.25, 0.36, 0.48, 0.62],

  // Back
  'back-lat-pulldown': [0.45, 0.68, 0.9, 1.18, 1.48],
  'back-seated-row': [0.42, 0.65, 0.9, 1.2, 1.5],
  'back-bb-row': [0.48, 0.72, 0.96, 1.28, 1.6],
  'back-db-row': [0.24, 0.36, 0.5, 0.66, 0.82],
  'back-tbar-row': [0.48, 0.72, 0.98, 1.3, 1.62],
  'back-deadlift': [0.75, 1.15, 1.55, 2.05, 2.55],
  'back-face-pull': [0.22, 0.34, 0.48, 0.64, 0.82],
  'back-chest-supported': [0.4, 0.62, 0.85, 1.12, 1.42],
  'back-shrugs': [0.65, 0.95, 1.3, 1.72, 2.15],
  'back-pendlay-row': [0.45, 0.68, 0.92, 1.22, 1.52],
  'back-single-lat': [0.22, 0.34, 0.46, 0.62, 0.78],
  'back-meadows-row': [0.26, 0.4, 0.56, 0.74, 0.94],
  'back-rack-pull': [0.85, 1.3, 1.75, 2.3, 2.85],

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
  'sh-machine-press': [0.36, 0.54, 0.75, 1.0, 1.28],
  'sh-reverse-pec': [0.24, 0.38, 0.54, 0.74, 0.96],
  'sh-landmine-press': [0.22, 0.34, 0.46, 0.62, 0.8],
  'sh-cable-upright': [0.26, 0.4, 0.56, 0.74, 0.94],
  'sh-plate-front': [0.1, 0.16, 0.22, 0.3, 0.38],

  // Biceps
  'bi-bb-curl': [0.24, 0.36, 0.5, 0.66, 0.84],
  'bi-db-curl': [0.12, 0.18, 0.25, 0.34, 0.44],
  'bi-hammer-curl': [0.13, 0.2, 0.27, 0.36, 0.46],
  'bi-preacher-curl': [0.2, 0.32, 0.44, 0.58, 0.74],
  'bi-concentration': [0.11, 0.17, 0.24, 0.32, 0.42],
  'bi-ez-curl': [0.24, 0.36, 0.5, 0.66, 0.84],
  'bi-incline-curl': [0.1, 0.16, 0.23, 0.3, 0.4],
  'bi-cable-curl': [0.24, 0.38, 0.52, 0.68, 0.86],
  'bi-spider-curl': [0.18, 0.28, 0.4, 0.54, 0.7],
  'bi-bayesian-curl': [0.12, 0.18, 0.26, 0.35, 0.45],
  'bi-zottman-curl': [0.1, 0.16, 0.22, 0.3, 0.38],
  'bi-drag-curl': [0.22, 0.34, 0.46, 0.62, 0.78],
  'bi-cross-hammer': [0.12, 0.18, 0.26, 0.34, 0.44],

  // Triceps
  'tri-pushdown': [0.26, 0.42, 0.58, 0.78, 0.98],
  'tri-overhead-ext': [0.22, 0.34, 0.48, 0.64, 0.82],
  'tri-skullcrusher': [0.22, 0.34, 0.48, 0.64, 0.82],
  'tri-close-grip': [0.45, 0.68, 0.92, 1.22, 1.54],
  'tri-rope-pushdown': [0.24, 0.38, 0.52, 0.7, 0.88],
  'tri-db-overhead': [0.16, 0.26, 0.36, 0.48, 0.62],
  'tri-kickback': [0.08, 0.13, 0.18, 0.25, 0.33],
  'tri-single-pushdown': [0.13, 0.2, 0.29, 0.39, 0.5],
  'tri-french-press': [0.22, 0.34, 0.48, 0.64, 0.82],
  'tri-tate-press': [0.12, 0.2, 0.28, 0.38, 0.5],

  // Forearms
  'fa-wrist-curl': [0.16, 0.25, 0.36, 0.48, 0.62],
  'fa-rev-wrist-curl': [0.07, 0.11, 0.16, 0.22, 0.29],
  'fa-reverse-curl': [0.16, 0.25, 0.36, 0.48, 0.62],
  'fa-farmers-walk': [0.28, 0.42, 0.58, 0.76, 0.96],
  'fa-cable-wrist': [0.16, 0.26, 0.38, 0.5, 0.64],
  'fa-plate-pinch': [0.12, 0.2, 0.28, 0.38, 0.5],
  'fa-behind-wrist': [0.2, 0.3, 0.42, 0.56, 0.72],
  'fa-wrist-roller': [0.06, 0.1, 0.15, 0.21, 0.28],
  'fa-reverse-cable-curl': [0.16, 0.26, 0.38, 0.5, 0.64],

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
  'leg-hack-squat': [0.85, 1.3, 1.8, 2.38, 3.0],
  'leg-sumo-deadlift': [0.78, 1.18, 1.6, 2.12, 2.65],
  'leg-goblet-squat': [0.22, 0.34, 0.48, 0.64, 0.82],
  'leg-good-morning': [0.45, 0.7, 0.96, 1.28, 1.6],
  'leg-seated-calf': [0.45, 0.72, 1.0, 1.35, 1.72],

  // Abs
  'abs-cable-crunch': [0.25, 0.4, 0.58, 0.8, 1.05],
  'abs-russian-twist': [0.08, 0.14, 0.2, 0.28, 0.38],
  'abs-woodchop': [0.16, 0.26, 0.38, 0.52, 0.68],
};

// Bodyweight repetition standards: [Beginner, Novice, Intermediate, Advanced, Elite]
const BODYWEIGHT_REP_STANDARDS: Record<string, [number, number, number, number, number]> = {
  'chest-pushups': [8, 18, 30, 45, 65],
  'chest-dips': [3, 8, 15, 24, 35],
  'back-pullup': [2, 6, 12, 18, 25],
  'back-chinup': [3, 8, 14, 21, 28],
  'tri-dips': [8, 15, 25, 35, 50],
  'tri-parallel-dips': [4, 10, 18, 28, 40],
  'tri-diamond-pushup': [6, 14, 24, 36, 50],
  'abs-weighted-crunch': [12, 22, 35, 50, 75],
  'abs-hanging-leg': [5, 10, 18, 26, 36],
  'abs-ab-wheel': [5, 10, 16, 24, 35],
  'abs-decline-situp': [8, 16, 26, 38, 52],
  'abs-bicycle-crunch': [14, 26, 42, 60, 85],
  'abs-dead-bug': [8, 14, 22, 32, 44],
  'abs-mountain-climber': [20, 36, 56, 80, 110],
  'abs-windshield-wiper': [4, 8, 14, 22, 30],
};

const ISOMETRIC_HOLD_STANDARDS: Record<string, [number, number, number, number, number]> = {
  'abs-plank': [30, 60, 120, 180, 240],
  'fa-dead-hang': [20, 45, 75, 120, 180],
  'fa-towel-hang': [12, 25, 45, 70, 100],
  'abs-hollow-hold': [20, 40, 65, 95, 130],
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

export function getHeightBracket(heightCm: number) {
  return (
    HEIGHT_BRACKETS.find((b) => heightCm >= b.minCm && heightCm <= b.maxCm) ??
    HEIGHT_BRACKETS[1]
  );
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

export function formatHeightDual(cm: number): string {
  const totalInches = Math.round(cm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;
  return `${cm} cm (${feet}'${inches}")`;
}

const RECOGNIZED_STANDARD_IDS = new Set<string>([
  'chest-bench-press',
  'chest-incline-bench',
  'chest-decline-bench',
  'chest-db-press',
  'chest-pushups',
  'chest-dips',
  'back-deadlift',
  'back-bb-row',
  'back-lat-pulldown',
  'back-pullup',
  'back-chinup',
  'back-seated-row',
  'back-pendlay-row',
  'sh-ohp',
  'sh-db-press',
  'bi-bb-curl',
  'bi-ez-curl',
  'tri-close-grip',
  'tri-parallel-dips',
  'leg-squat',
  'leg-front-squat',
  'leg-rdl',
  'leg-press',
  'leg-hip-thrust',
  'leg-sumo-deadlift',
]);

function getLoadBasisLabel(exercise: Exercise, mode: 'weighted' | 'bodyweight-reps' | 'isometric-hold'): string {
  if (mode === 'isometric-hold') return 'Bodyweight isometric hold (seconds)';
  if (mode === 'bodyweight-reps') return 'Bodyweight reps (external load adds bonus)';
  if (exercise.equipment === 'Dumbbell') return 'Per hand (one dumbbell weight)';
  if (exercise.equipment === 'Kettlebell') return 'Per hand / bell weight';
  return 'Total load lifted (bar + plates / stack)';
}

export function getExerciseStrengthStandards(
  exercise: Exercise,
  bodyweightKg = 75,
  targetReps = 10,
  userBestE1RMKg?: number,
  userBestReps?: number,
  heightCm = 175,
  unit: WeightUnit = 'kg',
  age = 25,
  sex: UserSex = 'prefer_not_to_say'
): ExerciseStrengthStandards {
  const ageBracket = getAgeBracket(age);
  const ageFactor = ageBracket.factor;

  // Height is strictly informational — NEVER used as a direct strength-ranking factor
  const heightFactor = 1.0;

  // Optional sex-adjusted reference ratio when voluntarily provided
  const isLowerBody = exercise.muscleGroup === 'Legs';
  const sexFactor =
    sex === 'female' ? (isLowerBody ? 0.78 : 0.68) : 1.0;

  const combinedFactor = ageFactor * sexFactor;
  const isRecognized = RECOGNIZED_STANDARD_IDS.has(exercise.id);
  const standardType: 'recognized' | 'provisional' = isRecognized
    ? 'recognized'
    : 'provisional';
  const standardNote = isRecognized
    ? 'Based on widely referenced strength standards normalized to body weight.'
    : 'Provisional estimate — no universal federation standard exists for this variation.';

  const isoStandards = ISOMETRIC_HOLD_STANDARDS[exercise.id];
  if (isoStandards) {
    const adjustedIso = isoStandards.map((s) =>
      Math.max(5, Math.round((s * ageFactor * (sex === 'female' ? 0.92 : 1)) / 5) * 5)
    );
    const rows: StrengthDivisionRow[] = TIER_META.map((meta, idx) => ({
      tier: meta.tier,
      label: meta.label,
      weightKg: 0,
      reps: adjustedIso[idx],
      repLabel: `${formatHoldDuration(adjustedIso[idx])} hold`,
      isBodyweight: true,
      isIsometric: true,
      estimated1RMKg: adjustedIso[idx],
      shortNote: meta.shortNote,
    }));

    const baseInter = adjustedIso[2];
    const weightClasses: WeightClassRow[] = WEIGHT_CLASSES.map((wc) => {
      const scale = wc.bwKg <= 65 ? 1.1 : wc.bwKg >= 100 ? 0.8 : wc.bwKg >= 88 ? 0.9 : 1;
      const secs = Math.max(5, Math.round((baseInter * scale) / 5) * 5);
      return {
        id: wc.id,
        label: wc.label,
        bwRangeLabel: unit === 'kg' ? wc.rangeKg : wc.rangeLbs,
        referenceBwKg: wc.bwKg,
        targetWeightKg: 0,
        reps: secs,
        isBodyweight: true,
        isIsometric: true,
        repLabel: `${formatHoldDuration(secs)} hold`,
      };
    });

    const heightBrackets: HeightBracketRow[] = HEIGHT_BRACKETS.map((hb) => ({
      id: hb.id,
      label: hb.label,
      heightRangeCm: hb.rangeCm,
      heightRangeFt: hb.rangeFt,
      minCm: hb.minCm,
      maxCm: hb.maxCm,
      leverageFactor: 1.0,
      leverageNote: hb.note,
      targetWeightKg: 0,
      reps: baseInter,
      isBodyweight: true,
      isIsometric: true,
      repLabel: `${formatHoldDuration(baseInter)} hold`,
    }));

    const bestVal = userBestReps && userBestReps > 0 ? userBestReps : null;
    const { userTier, progressToNextPct, nextTierLabel, nextThreshold } = resolveTier(
      bestVal,
      adjustedIso
    );

    return {
      mode: 'isometric-hold',
      standardType,
      standardNote,
      loadBasisLabel: getLoadBasisLabel(exercise, 'isometric-hold'),
      rows,
      weightClasses,
      heightBrackets,
      targetReps,
      bodyweightKg,
      heightCm,
      age,
      sex,
      sexFactor,
      ageFactor,
      ageBracketLabel: ageBracket.label,
      heightFactor,
      userTier,
      userBestE1RMKg: bestVal,
      relativeStrengthRatio: null,
      progressToNextPct,
      nextTierLabel,
      nextTierTarget1RMKg: nextThreshold,
      nextTierWeightDeltaKg:
        bestVal !== null && nextThreshold !== null
          ? Math.max(0, Math.round(nextThreshold - bestVal))
          : null,
    };
  }

  const bwRepStandards = BODYWEIGHT_REP_STANDARDS[exercise.id];
  if (bwRepStandards) {
    const adjustedReps = bwRepStandards.map((r) =>
      Math.max(1, Math.round(r * combinedFactor))
    );
    const rows: StrengthDivisionRow[] = TIER_META.map((meta, idx) => ({
      tier: meta.tier,
      label: meta.label,
      weightKg: 0,
      reps: adjustedReps[idx],
      repLabel: `${adjustedReps[idx]} reps`,
      isBodyweight: true,
      estimated1RMKg: adjustedReps[idx],
      shortNote: meta.shortNote,
    }));

    const baseInter = adjustedReps[2];
    const weightClasses: WeightClassRow[] = WEIGHT_CLASSES.map((wc) => {
      const scale = wc.bwKg <= 65 ? 1.12 : wc.bwKg >= 100 ? 0.82 : wc.bwKg >= 88 ? 0.92 : 1;
      const reps = Math.max(1, Math.round(baseInter * scale));
      return {
        id: wc.id,
        label: wc.label,
        bwRangeLabel: unit === 'kg' ? wc.rangeKg : wc.rangeLbs,
        referenceBwKg: wc.bwKg,
        targetWeightKg: 0,
        reps,
        isBodyweight: true,
        repLabel: `${reps} reps`,
      };
    });

    const heightBrackets: HeightBracketRow[] = HEIGHT_BRACKETS.map((hb) => ({
      id: hb.id,
      label: hb.label,
      heightRangeCm: hb.rangeCm,
      heightRangeFt: hb.rangeFt,
      minCm: hb.minCm,
      maxCm: hb.maxCm,
      leverageFactor: 1.0,
      leverageNote: hb.note,
      targetWeightKg: 0,
      reps: baseInter,
      isBodyweight: true,
      repLabel: `${baseInter} reps`,
    }));

    const bestVal = userBestReps && userBestReps > 0 ? userBestReps : null;
    const { userTier, progressToNextPct, nextTierLabel, nextThreshold } = resolveTier(
      bestVal,
      adjustedReps
    );

    return {
      mode: 'bodyweight-reps',
      standardType,
      standardNote,
      loadBasisLabel: getLoadBasisLabel(exercise, 'bodyweight-reps'),
      rows,
      weightClasses,
      heightBrackets,
      targetReps,
      bodyweightKg,
      heightCm,
      age,
      sex,
      sexFactor,
      ageFactor,
      ageBracketLabel: ageBracket.label,
      heightFactor,
      userTier,
      userBestE1RMKg: bestVal,
      relativeStrengthRatio: null,
      progressToNextPct,
      nextTierLabel,
      nextTierTarget1RMKg: nextThreshold,
      nextTierWeightDeltaKg:
        bestVal !== null && nextThreshold !== null
          ? Math.max(0, Math.round(nextThreshold - bestVal))
          : null,
    };
  }

  const ratios = EXERCISE_1RM_RATIOS[exercise.id] ?? defaultRatiosFor(exercise);
  const oneRMs = ratios.map((r) => bodyweightKg * r * combinedFactor);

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

  // Weight-class reference matrix (Intermediate target normalized to body weight, sex, age)
  const interRatio = ratios[2];
  const weightClasses: WeightClassRow[] = WEIGHT_CLASSES.map((wc) => {
    const oneRm = wc.bwKg * interRatio * combinedFactor;
    const workingKg = roundStandardWeightKg(weightFrom1RM(oneRm, targetReps));
    return {
      id: wc.id,
      label: wc.label,
      bwRangeLabel: unit === 'kg' ? wc.rangeKg : wc.rangeLbs,
      referenceBwKg: wc.bwKg,
      targetWeightKg: workingKg,
      reps: targetReps,
      repLabel: `${targetReps} reps`,
    };
  });

  // Height brackets are informational ONLY (no strength-ranking penalty)
  const interTargetWorking = rows[2].weightKg;
  const heightBrackets: HeightBracketRow[] = HEIGHT_BRACKETS.map((hb) => ({
    id: hb.id,
    label: hb.label,
    heightRangeCm: hb.rangeCm,
    heightRangeFt: hb.rangeFt,
    minCm: hb.minCm,
    maxCm: hb.maxCm,
    leverageFactor: 1.0,
    leverageNote: `${hb.note} (Informational — height is not used to rank your strength.)`,
    targetWeightKg: interTargetWorking,
    reps: targetReps,
    repLabel: `${targetReps} reps`,
  }));

  const userScore =
    userBestE1RMKg && userBestE1RMKg > 0
      ? userBestE1RMKg
      : userBestReps && userBestReps > 0
      ? estimateE1RM(0, userBestReps)
      : null;

  const { userTier, progressToNextPct, nextTierLabel, nextThreshold } = resolveTier(
    userScore && userScore > 0 ? userScore : null,
    oneRMs
  );

  const relativeStrengthRatio =
    userScore && userScore > 0 && bodyweightKg > 0
      ? Math.round((userScore / bodyweightKg) * 100) / 100
      : null;

  const nextTierWeightDeltaKg =
    userScore !== null && nextThreshold !== null
      ? Math.max(0, Math.round((nextThreshold - userScore) * 10) / 10)
      : null;

  return {
    mode: 'weighted',
    standardType,
    standardNote,
    loadBasisLabel: getLoadBasisLabel(exercise, 'weighted'),
    rows,
    weightClasses,
    heightBrackets,
    targetReps,
    bodyweightKg,
    heightCm,
    age,
    sex,
    sexFactor,
    ageFactor,
    ageBracketLabel: ageBracket.label,
    heightFactor,
    userTier,
    userBestE1RMKg: userScore,
    relativeStrengthRatio,
    progressToNextPct,
    nextTierLabel,
    nextTierTarget1RMKg: nextThreshold !== null ? Math.round(nextThreshold * 10) / 10 : null,
    nextTierWeightDeltaKg,
  };
}

function resolveTier(
  userVal: number | null,
  thresholds: number[]
): {
  userTier: StrengthTierKey | null;
  progressToNextPct: number;
  nextTierLabel: string | null;
  nextThreshold: number | null;
} {
  if (userVal === null || userVal <= 0) {
    return {
      userTier: null,
      progressToNextPct: 0,
      nextTierLabel: TIER_META[0].label,
      nextThreshold: thresholds[0],
    };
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
      nextThreshold: null,
    };
  }

  const floor = tierIdx === 0 && userVal < thresholds[0] ? 0 : thresholds[tierIdx];
  const ceil = thresholds[tierIdx + 1];
  const pct =
    ceil > floor
      ? Math.min(100, Math.max(0, Math.round(((userVal - floor) / (ceil - floor)) * 100)))
      : 0;

  return {
    userTier: TIER_META[tierIdx].tier,
    progressToNextPct: pct,
    nextTierLabel: TIER_META[tierIdx + 1].label,
    nextThreshold: ceil,
  };
}

export function formatDivisionWeight(weightKg: number, unit: WeightUnit): string {
  const val = kgToDisplay(weightKg, unit);
  const rounded = unit === 'lbs' ? Math.round(val / 2.5) * 2.5 : val;
  const formatted = Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace(/\.0$/, '');
  return `${formatted} ${unit.toUpperCase()}`;
}
