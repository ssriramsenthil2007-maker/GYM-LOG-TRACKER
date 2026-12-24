// Distinct biomechanical keyframe poses for every individual exercise in GYM JOURNAL.
// Coordinate system: 200 x 140 viewBox. Y increases downward. Floor line is typically y=120.

export interface Pt {
  x: number;
  y: number;
}

export interface FigurePose {
  head: Pt;
  shoulder: Pt;
  elbow: Pt;
  hand: Pt;
  hip: Pt;
  knee: Pt;
  ankle: Pt;
  /** Optional secondary limb (for alternating, fly, bilateral symmetry, or split stance). */
  elbow2?: Pt;
  hand2?: Pt;
  knee2?: Pt;
  ankle2?: Pt;
  /** Optional highlight muscle zone on the body. */
  activeSegment:
    | 'chest'
    | 'back'
    | 'shoulders'
    | 'biceps'
    | 'triceps'
    | 'forearms'
    | 'quads'
    | 'hamstrings'
    | 'calves'
    | 'core';
}

export type ApparatusType =
  | 'flat-bench-barbell'
  | 'incline-bench-barbell'
  | 'decline-bench-barbell'
  | 'flat-bench-db'
  | 'incline-bench-db'
  | 'floor-pushup'
  | 'chest-machine'
  | 'dual-cable-chest'
  | 'pec-deck'
  | 'dip-bars'
  | 'lat-pulldown'
  | 'pullup-bar'
  | 'seated-cable-row'
  | 'standing-barbell'
  | 'bench-db-row'
  | 'tbar-row'
  | 'high-cable-front'
  | 'low-cable-front'
  | 'machine-row'
  | 'upright-bench-db'
  | 'standing-db'
  | 'preacher-bench'
  | 'seated-conc-curl'
  | 'bench-dip'
  | 'seated-wrist'
  | 'squat-rack'
  | 'leg-press-sled'
  | 'leg-extension-machine'
  | 'seated-leg-curl-machine'
  | 'lying-leg-curl-machine'
  | 'calf-step'
  | 'hip-thrust-bench'
  | 'floor-mat'
  | 'ab-wheel'
  | 'cable-crunch'
  | 'cable-woodchop'
  | 'decline-bench-abs';

export interface ExerciseDemoSpec {
  apparatus: ApparatusType;
  view: 'side' | 'front';
  start: FigurePose;
  end: FigurePose;
  weightType: 'barbell' | 'dumbbell' | 'cable' | 'plate' | 'bodyweight' | 'machine';
  /** Start → End motion indicator arrow drawn subtly in neon green. */
  motionArrow?: { from: Pt; to: Pt };
  /** Isometric holds pulse tension gently instead of large joint swing. */
  isIsometric?: boolean;
  /** Phase label at t=0 and t=1. */
  startLabel: string;
  endLabel: string;
  /** Optional cable anchor coordinate. */
  cableAnchor?: Pt;
  cableAnchor2?: Pt;
}

const p = (x: number, y: number): Pt => ({ x, y });

export const EXERCISE_DEMOS: Record<string, ExerciseDemoSpec> = {
  // ── CHEST ──────────────────────────────────────────────────────────────
  'chest-bench-press': {
    apparatus: 'flat-bench-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Bottom (Chest)',
    endLabel: 'Press Up',
    motionArrow: { from: p(100, 74), to: p(100, 38) },
    start: { head: p(58, 76), shoulder: p(76, 80), elbow: p(88, 94), hand: p(96, 70), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'chest' },
    end:   { head: p(58, 76), shoulder: p(76, 80), elbow: p(86, 60), hand: p(92, 38), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'chest' },
  },
  'chest-incline-bench': {
    apparatus: 'incline-bench-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Upper Chest',
    endLabel: 'Press Overhead',
    motionArrow: { from: p(88, 60), to: p(88, 24) },
    start: { head: p(62, 52), shoulder: p(78, 66), elbow: p(94, 78), hand: p(90, 56), hip: p(116, 86), knee: p(146, 90), ankle: p(154, 118), activeSegment: 'chest' },
    end:   { head: p(62, 52), shoulder: p(78, 66), elbow: p(85, 45), hand: p(88, 26), hip: p(116, 86), knee: p(146, 90), ankle: p(154, 118), activeSegment: 'chest' },
  },
  'chest-decline-bench': {
    apparatus: 'decline-bench-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Lower Chest',
    endLabel: 'Press Up',
    motionArrow: { from: p(96, 76), to: p(96, 38) },
    start: { head: p(58, 92), shoulder: p(78, 86), elbow: p(90, 100), hand: p(96, 74), hip: p(118, 74), knee: p(146, 66), ankle: p(160, 88), activeSegment: 'chest' },
    end:   { head: p(58, 92), shoulder: p(78, 86), elbow: p(89, 60), hand: p(96, 38), hip: p(118, 74), knee: p(146, 66), ankle: p(160, 88), activeSegment: 'chest' },
  },
  'chest-db-fly': {
    apparatus: 'flat-bench-db',
    view: 'front',
    weightType: 'dumbbell',
    startLabel: 'Wide Stretch',
    endLabel: 'Squeeze Top',
    motionArrow: { from: p(48, 78), to: p(84, 34) },
    start: { head: p(100, 74), shoulder: p(100, 82), elbow: p(64, 86), hand: p(46, 76), elbow2: p(136, 86), hand2: p(154, 76), hip: p(100, 96), knee: p(80, 118), ankle: p(80, 118), knee2: p(120, 118), ankle2: p(120, 118), activeSegment: 'chest' },
    end:   { head: p(100, 74), shoulder: p(100, 82), elbow: p(82, 56), hand: p(90, 34), elbow2: p(118, 56), hand2: p(110, 34), hip: p(100, 96), knee: p(80, 118), ankle: p(80, 118), knee2: p(120, 118), ankle2: p(120, 118), activeSegment: 'chest' },
  },
  'chest-cable-fly': {
    apparatus: 'dual-cable-chest',
    view: 'front',
    weightType: 'cable',
    startLabel: 'Open Arms',
    endLabel: 'Center Squeeze',
    cableAnchor: p(24, 52),
    cableAnchor2: p(176, 52),
    motionArrow: { from: p(52, 58), to: p(90, 62) },
    start: { head: p(100, 30), shoulder: p(100, 46), elbow: p(68, 54), hand: p(48, 56), elbow2: p(132, 54), hand2: p(152, 56), hip: p(100, 78), knee: p(90, 98), ankle: p(88, 118), knee2: p(110, 98), ankle2: p(112, 118), activeSegment: 'chest' },
    end:   { head: p(100, 30), shoulder: p(100, 46), elbow: p(82, 62), hand: p(94, 62), elbow2: p(118, 62), hand2: p(106, 62), hip: p(100, 78), knee: p(90, 98), ankle: p(88, 118), knee2: p(110, 98), ankle2: p(112, 118), activeSegment: 'chest' },
  },
  'chest-pushups': {
    apparatus: 'floor-pushup',
    view: 'side',
    weightType: 'bodyweight',
    startLabel: 'High Plank',
    endLabel: 'Chest Low',
    motionArrow: { from: p(72, 68), to: p(72, 98) },
    start: { head: p(50, 64), shoulder: p(64, 72), elbow: p(62, 96), hand: p(62, 118), hip: p(108, 86), knee: p(136, 98), ankle: p(160, 114), activeSegment: 'chest' },
    end:   { head: p(48, 92), shoulder: p(64, 98), elbow: p(78, 94), hand: p(62, 118), hip: p(108, 102), knee: p(136, 108), ankle: p(160, 116), activeSegment: 'chest' },
  },
  'chest-machine-press': {
    apparatus: 'chest-machine',
    view: 'side',
    weightType: 'machine',
    startLabel: 'Handles Back',
    endLabel: 'Press Forward',
    motionArrow: { from: p(98, 56), to: p(134, 56) },
    start: { head: p(68, 38), shoulder: p(70, 54), elbow: p(58, 66), hand: p(84, 58), hip: p(76, 86), knee: p(106, 88), ankle: p(108, 118), activeSegment: 'chest' },
    end:   { head: p(68, 38), shoulder: p(70, 54), elbow: p(98, 56), hand: p(126, 56), hip: p(76, 86), knee: p(106, 88), ankle: p(108, 118), activeSegment: 'chest' },
  },
  'chest-db-press': {
    apparatus: 'flat-bench-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Chest Level',
    endLabel: 'Press Up',
    motionArrow: { from: p(92, 74), to: p(92, 38) },
    start: { head: p(58, 76), shoulder: p(76, 80), elbow: p(88, 94), hand: p(94, 70), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'chest' },
    end:   { head: p(58, 76), shoulder: p(76, 80), elbow: p(84, 58), hand: p(88, 38), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'chest' },
  },
  'chest-incline-db-press': {
    apparatus: 'incline-bench-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Upper Chest',
    endLabel: 'Drive Up',
    motionArrow: { from: p(90, 58), to: p(90, 26) },
    start: { head: p(62, 52), shoulder: p(78, 66), elbow: p(94, 78), hand: p(92, 56), hip: p(116, 86), knee: p(146, 90), ankle: p(154, 118), activeSegment: 'chest' },
    end:   { head: p(62, 52), shoulder: p(78, 66), elbow: p(86, 44), hand: p(88, 26), hip: p(116, 86), knee: p(146, 90), ankle: p(154, 118), activeSegment: 'chest' },
  },
  'chest-pec-deck': {
    apparatus: 'pec-deck',
    view: 'front',
    weightType: 'machine',
    startLabel: 'Arms Wide',
    endLabel: 'Squeeze Center',
    motionArrow: { from: p(56, 56), to: p(90, 58) },
    start: { head: p(100, 32), shoulder: p(100, 48), elbow: p(62, 56), hand: p(58, 40), elbow2: p(138, 56), hand2: p(142, 40), hip: p(100, 82), knee: p(84, 98), ankle: p(84, 118), knee2: p(116, 98), ankle2: p(116, 118), activeSegment: 'chest' },
    end:   { head: p(100, 32), shoulder: p(100, 48), elbow: p(84, 58), hand: p(92, 42), elbow2: p(116, 58), hand2: p(108, 42), hip: p(100, 82), knee: p(84, 98), ankle: p(84, 118), knee2: p(116, 98), ankle2: p(116, 118), activeSegment: 'chest' },
  },
  'chest-dips': {
    apparatus: 'dip-bars',
    view: 'side',
    weightType: 'bodyweight',
    startLabel: 'Top Lockout',
    endLabel: 'Lowered Dip',
    motionArrow: { from: p(108, 38), to: p(108, 66) },
    start: { head: p(108, 28), shoulder: p(100, 40), elbow: p(90, 58), hand: p(86, 72), hip: p(92, 74), knee: p(104, 96), ankle: p(94, 112), activeSegment: 'chest' },
    end:   { head: p(116, 46), shoulder: p(104, 58), elbow: p(84, 52), hand: p(86, 72), hip: p(88, 86), knee: p(102, 104), ankle: p(92, 116), activeSegment: 'chest' },
  },

  // ── BACK ───────────────────────────────────────────────────────────────
  'back-lat-pulldown': {
    apparatus: 'lat-pulldown',
    view: 'front',
    weightType: 'cable',
    cableAnchor: p(100, 12),
    startLabel: 'Overhead Stretch',
    endLabel: 'Pull to Chest',
    motionArrow: { from: p(142, 26), to: p(142, 58) },
    start: { head: p(100, 42), shoulder: p(100, 54), elbow: p(72, 38), hand: p(66, 20), elbow2: p(128, 38), hand2: p(134, 20), hip: p(100, 88), knee: p(84, 98), ankle: p(84, 118), knee2: p(116, 98), ankle2: p(116, 118), activeSegment: 'back' },
    end:   { head: p(100, 42), shoulder: p(100, 54), elbow: p(68, 72), hand: p(72, 52), elbow2: p(132, 72), hand2: p(128, 52), hip: p(100, 88), knee: p(84, 98), ankle: p(84, 118), knee2: p(116, 98), ankle2: p(116, 118), activeSegment: 'back' },
  },
  'back-pullup': {
    apparatus: 'pullup-bar',
    view: 'front',
    weightType: 'bodyweight',
    startLabel: 'Dead Hang',
    endLabel: 'Chin Over Bar',
    motionArrow: { from: p(134, 72), to: p(134, 34) },
    start: { head: p(100, 46), shoulder: p(100, 58), elbow: p(78, 36), hand: p(72, 18), elbow2: p(122, 36), hand2: p(128, 18), hip: p(100, 84), knee: p(94, 102), ankle: p(94, 116), knee2: p(106, 102), ankle2: p(106, 116), activeSegment: 'back' },
    end:   { head: p(100, 18), shoulder: p(100, 32), elbow: p(64, 42), hand: p(72, 18), elbow2: p(136, 42), hand2: p(128, 18), hip: p(100, 62), knee: p(94, 80), ankle: p(94, 96), knee2: p(106, 80), ankle2: p(106, 96), activeSegment: 'back' },
  },
  'back-seated-row': {
    apparatus: 'seated-cable-row',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(172, 68),
    startLabel: 'Arms Extended',
    endLabel: 'Squeeze Back',
    motionArrow: { from: p(124, 68), to: p(82, 68) },
    start: { head: p(78, 38), shoulder: p(76, 54), elbow: p(102, 60), hand: p(126, 66), hip: p(72, 92), knee: p(114, 94), ankle: p(148, 100), activeSegment: 'back' },
    end:   { head: p(70, 38), shoulder: p(68, 54), elbow: p(48, 66), hand: p(80, 68), hip: p(72, 92), knee: p(114, 94), ankle: p(148, 100), activeSegment: 'back' },
  },
  'back-bb-row': {
    apparatus: 'standing-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Hang Below',
    endLabel: 'Row to Ribs',
    motionArrow: { from: p(126, 92), to: p(106, 68) },
    start: { head: p(128, 42), shoulder: p(116, 50), elbow: p(118, 74), hand: p(122, 94), hip: p(76, 68), knee: p(88, 94), ankle: p(84, 118), activeSegment: 'back' },
    end:   { head: p(128, 42), shoulder: p(116, 50), elbow: p(86, 46), hand: p(102, 68), hip: p(76, 68), knee: p(88, 94), ankle: p(84, 118), activeSegment: 'back' },
  },
  'back-db-row': {
    apparatus: 'bench-db-row',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Full Stretch',
    endLabel: 'Elbow Past Back',
    motionArrow: { from: p(118, 98), to: p(96, 64) },
    start: { head: p(134, 52), shoulder: p(118, 58), elbow: p(118, 80), hand: p(118, 100), hip: p(76, 62), knee: p(80, 88), ankle: p(66, 118), activeSegment: 'back' },
    end:   { head: p(134, 52), shoulder: p(118, 58), elbow: p(88, 46), hand: p(96, 66), hip: p(76, 62), knee: p(80, 88), ankle: p(66, 118), activeSegment: 'back' },
  },
  'back-tbar-row': {
    apparatus: 'tbar-row',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Arms Long',
    endLabel: 'Pull to Torso',
    motionArrow: { from: p(120, 84), to: p(96, 58) },
    start: { head: p(124, 38), shoulder: p(112, 48), elbow: p(116, 68), hand: p(122, 84), hip: p(76, 68), knee: p(88, 94), ankle: p(84, 118), activeSegment: 'back' },
    end:   { head: p(124, 38), shoulder: p(112, 48), elbow: p(84, 46), hand: p(98, 62), hip: p(76, 68), knee: p(88, 94), ankle: p(84, 118), activeSegment: 'back' },
  },
  'back-deadlift': {
    apparatus: 'standing-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Floor Pull',
    endLabel: 'Standing Lockout',
    motionArrow: { from: p(120, 102), to: p(112, 68) },
    start: { head: p(124, 52), shoulder: p(110, 62), elbow: p(112, 84), hand: p(114, 104), hip: p(72, 74), knee: p(98, 94), ankle: p(92, 118), activeSegment: 'back' },
    end:   { head: p(96, 22), shoulder: p(94, 38), elbow: p(98, 60), hand: p(104, 78), hip: p(92, 72), knee: p(94, 96), ankle: p(92, 118), activeSegment: 'back' },
  },
  'back-straight-arm': {
    apparatus: 'high-cable-front',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(158, 22),
    startLabel: 'Overhead',
    endLabel: 'Press to Thighs',
    motionArrow: { from: p(132, 36), to: p(112, 76) },
    start: { head: p(76, 30), shoulder: p(72, 44), elbow: p(102, 40), hand: p(130, 34), hip: p(66, 76), knee: p(76, 98), ankle: p(72, 118), activeSegment: 'back' },
    end:   { head: p(76, 30), shoulder: p(72, 44), elbow: p(86, 62), hand: p(96, 78), hip: p(66, 76), knee: p(76, 98), ankle: p(72, 118), activeSegment: 'back' },
  },
  'back-chest-supported': {
    apparatus: 'machine-row',
    view: 'side',
    weightType: 'machine',
    startLabel: 'Reach Forward',
    endLabel: 'Row Back',
    motionArrow: { from: p(124, 54), to: p(82, 54) },
    start: { head: p(96, 36), shoulder: p(90, 50), elbow: p(112, 52), hand: p(132, 52), hip: p(76, 86), knee: p(98, 96), ankle: p(88, 118), activeSegment: 'back' },
    end:   { head: p(96, 36), shoulder: p(90, 50), elbow: p(62, 56), hand: p(86, 58), hip: p(76, 86), knee: p(98, 96), ankle: p(88, 118), activeSegment: 'back' },
  },
  'back-shrugs': {
    apparatus: 'standing-barbell',
    view: 'front',
    weightType: 'barbell',
    startLabel: 'Relaxed Low',
    endLabel: 'Shrug Up',
    motionArrow: { from: p(142, 48), to: p(142, 34) },
    start: { head: p(100, 26), shoulder: p(100, 44), elbow: p(74, 66), hand: p(76, 82), elbow2: p(126, 66), hand2: p(124, 82), hip: p(100, 78), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'back' },
    end:   { head: p(100, 26), shoulder: p(100, 36), elbow: p(74, 58), hand: p(76, 74), elbow2: p(126, 58), hand2: p(124, 74), hip: p(100, 78), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'back' },
  },

  // ── SHOULDERS ──────────────────────────────────────────────────────────
  'sh-ohp': {
    apparatus: 'standing-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Collarbone',
    endLabel: 'Overhead Lockout',
    motionArrow: { from: p(116, 44), to: p(116, 14) },
    start: { head: p(96, 26), shoulder: p(96, 42), elbow: p(108, 56), hand: p(102, 38), hip: p(96, 76), knee: p(98, 98), ankle: p(96, 118), activeSegment: 'shoulders' },
    end:   { head: p(96, 26), shoulder: p(96, 42), elbow: p(96, 26), hand: p(96, 12), hip: p(96, 76), knee: p(98, 98), ankle: p(96, 118), activeSegment: 'shoulders' },
  },
  'sh-lateral-raise': {
    apparatus: 'standing-db',
    view: 'front',
    weightType: 'dumbbell',
    startLabel: 'Sides',
    endLabel: 'Shoulder Height',
    motionArrow: { from: p(66, 74), to: p(48, 44) },
    start: { head: p(100, 24), shoulder: p(100, 42), elbow: p(76, 62), hand: p(74, 82), elbow2: p(124, 62), hand2: p(126, 82), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'shoulders' },
    end:   { head: p(100, 24), shoulder: p(100, 42), elbow: p(64, 42), hand: p(44, 40), elbow2: p(136, 42), hand2: p(156, 40), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'shoulders' },
  },
  'sh-front-raise': {
    apparatus: 'standing-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Thighs',
    endLabel: 'Straight Forward',
    motionArrow: { from: p(112, 74), to: p(132, 42) },
    start: { head: p(90, 24), shoulder: p(90, 42), elbow: p(96, 62), hand: p(102, 80), hip: p(90, 76), knee: p(92, 98), ankle: p(90, 118), activeSegment: 'shoulders' },
    end:   { head: p(90, 24), shoulder: p(90, 42), elbow: p(114, 42), hand: p(136, 40), hip: p(90, 76), knee: p(92, 98), ankle: p(90, 118), activeSegment: 'shoulders' },
  },
  'sh-rear-delt-fly': {
    apparatus: 'standing-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Hang Below',
    endLabel: 'Sweep Out High',
    motionArrow: { from: p(122, 88), to: p(102, 50) },
    start: { head: p(130, 48), shoulder: p(116, 54), elbow: p(118, 76), hand: p(118, 96), hip: p(76, 68), knee: p(88, 94), ankle: p(84, 118), activeSegment: 'shoulders' },
    end:   { head: p(130, 48), shoulder: p(116, 54), elbow: p(96, 38), hand: p(84, 30), hip: p(76, 68), knee: p(88, 94), ankle: p(84, 118), activeSegment: 'shoulders' },
  },
  'sh-face-pull': {
    apparatus: 'high-cable-front',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(164, 30),
    startLabel: 'Reach Forward',
    endLabel: 'Pull to Face',
    motionArrow: { from: p(136, 38), to: p(98, 28) },
    start: { head: p(82, 28), shoulder: p(82, 44), elbow: p(110, 40), hand: p(136, 36), hip: p(78, 78), knee: p(86, 98), ankle: p(78, 118), activeSegment: 'shoulders' },
    end:   { head: p(80, 28), shoulder: p(78, 44), elbow: p(66, 36), hand: p(88, 24), hip: p(78, 78), knee: p(86, 98), ankle: p(78, 118), activeSegment: 'shoulders' },
  },
  'sh-arnold-press': {
    apparatus: 'upright-bench-db',
    view: 'front',
    weightType: 'dumbbell',
    startLabel: 'Palms In (Chin)',
    endLabel: 'Rotate & Press',
    motionArrow: { from: p(136, 44), to: p(136, 16) },
    start: { head: p(100, 32), shoulder: p(100, 48), elbow: p(84, 62), hand: p(90, 38), elbow2: p(116, 62), hand2: p(110, 38), hip: p(100, 82), knee: p(82, 98), ankle: p(82, 118), knee2: p(118, 98), ankle2: p(118, 118), activeSegment: 'shoulders' },
    end:   { head: p(100, 32), shoulder: p(100, 48), elbow: p(72, 34), hand: p(80, 14), elbow2: p(128, 34), hand2: p(120, 14), hip: p(100, 82), knee: p(82, 98), ankle: p(82, 118), knee2: p(118, 98), ankle2: p(118, 118), activeSegment: 'shoulders' },
  },
  'sh-db-press': {
    apparatus: 'upright-bench-db',
    view: 'front',
    weightType: 'dumbbell',
    startLabel: 'Ear Level',
    endLabel: 'Press Overhead',
    motionArrow: { from: p(142, 42), to: p(142, 14) },
    start: { head: p(100, 32), shoulder: p(100, 48), elbow: p(68, 52), hand: p(70, 34), elbow2: p(132, 52), hand2: p(130, 34), hip: p(100, 82), knee: p(82, 98), ankle: p(82, 118), knee2: p(118, 98), ankle2: p(118, 118), activeSegment: 'shoulders' },
    end:   { head: p(100, 32), shoulder: p(100, 48), elbow: p(76, 30), hand: p(84, 12), elbow2: p(124, 30), hand2: p(116, 12), hip: p(100, 82), knee: p(82, 98), ankle: p(82, 118), knee2: p(118, 98), ankle2: p(118, 118), activeSegment: 'shoulders' },
  },
  'sh-cable-lateral': {
    apparatus: 'low-cable-front',
    view: 'front',
    weightType: 'cable',
    cableAnchor: p(40, 114),
    startLabel: 'Across Hip',
    endLabel: 'Side Raise',
    motionArrow: { from: p(112, 78), to: p(148, 42) },
    start: { head: p(100, 24), shoulder: p(100, 42), elbow: p(80, 62), hand: p(78, 82), elbow2: p(104, 62), hand2: p(88, 78), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'shoulders' },
    end:   { head: p(100, 24), shoulder: p(100, 42), elbow: p(80, 62), hand: p(78, 82), elbow2: p(134, 42), hand2: p(154, 40), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'shoulders' },
  },
  'sh-upright-row': {
    apparatus: 'standing-barbell',
    view: 'front',
    weightType: 'barbell',
    startLabel: 'Thighs',
    endLabel: 'Elbows High',
    motionArrow: { from: p(136, 76), to: p(136, 42) },
    start: { head: p(100, 24), shoulder: p(100, 42), elbow: p(80, 62), hand: p(88, 78), elbow2: p(120, 62), hand2: p(112, 78), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'shoulders' },
    end:   { head: p(100, 24), shoulder: p(100, 42), elbow: p(68, 36), hand: p(88, 44), elbow2: p(132, 36), hand2: p(112, 44), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'shoulders' },
  },

  // ── BICEPS ─────────────────────────────────────────────────────────────
  'bi-bb-curl': {
    apparatus: 'standing-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Full Extension',
    endLabel: 'Top Curl',
    motionArrow: { from: p(122, 74), to: p(118, 42) },
    start: { head: p(92, 24), shoulder: p(92, 42), elbow: p(94, 62), hand: p(98, 82), hip: p(92, 76), knee: p(94, 98), ankle: p(92, 118), activeSegment: 'biceps' },
    end:   { head: p(92, 24), shoulder: p(92, 42), elbow: p(96, 62), hand: p(112, 40), hip: p(92, 76), knee: p(94, 98), ankle: p(92, 118), activeSegment: 'biceps' },
  },
  'bi-db-curl': {
    apparatus: 'standing-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Arms Down',
    endLabel: 'Supinated Curl',
    motionArrow: { from: p(118, 76), to: p(114, 42) },
    start: { head: p(92, 24), shoulder: p(92, 42), elbow: p(94, 62), hand: p(96, 84), hip: p(92, 76), knee: p(94, 98), ankle: p(92, 118), activeSegment: 'biceps' },
    end:   { head: p(92, 24), shoulder: p(92, 42), elbow: p(98, 62), hand: p(110, 40), hip: p(92, 76), knee: p(94, 98), ankle: p(92, 118), activeSegment: 'biceps' },
  },
  'bi-hammer-curl': {
    apparatus: 'standing-db',
    view: 'front',
    weightType: 'dumbbell',
    startLabel: 'Neutral Hang',
    endLabel: 'Thumbs Up Curl',
    motionArrow: { from: p(140, 78), to: p(140, 44) },
    start: { head: p(100, 24), shoulder: p(100, 42), elbow: p(78, 62), hand: p(76, 82), elbow2: p(122, 62), hand2: p(124, 82), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'biceps' },
    end:   { head: p(100, 24), shoulder: p(100, 42), elbow: p(78, 62), hand: p(80, 42), elbow2: p(122, 62), hand2: p(120, 42), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'biceps' },
  },
  'bi-preacher-curl': {
    apparatus: 'preacher-bench',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Extended Pad',
    endLabel: 'Vertical Squeeze',
    motionArrow: { from: p(132, 72), to: p(116, 42) },
    start: { head: p(88, 36), shoulder: p(90, 50), elbow: p(112, 66), hand: p(134, 78), hip: p(76, 86), knee: p(96, 98), ankle: p(92, 118), activeSegment: 'biceps' },
    end:   { head: p(88, 36), shoulder: p(90, 50), elbow: p(112, 66), hand: p(112, 38), hip: p(76, 86), knee: p(96, 98), ankle: p(92, 118), activeSegment: 'biceps' },
  },
  'bi-concentration': {
    apparatus: 'seated-conc-curl',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Braced Down',
    endLabel: 'Curl to Shoulder',
    motionArrow: { from: p(124, 92), to: p(114, 56) },
    start: { head: p(106, 36), shoulder: p(98, 52), elbow: p(114, 76), hand: p(120, 100), hip: p(74, 86), knee: p(114, 82), ankle: p(118, 118), activeSegment: 'biceps' },
    end:   { head: p(106, 36), shoulder: p(98, 52), elbow: p(114, 76), hand: p(108, 50), hip: p(74, 86), knee: p(114, 82), ankle: p(118, 118), activeSegment: 'biceps' },
  },
  'bi-ez-curl': {
    apparatus: 'standing-barbell',
    view: 'front',
    weightType: 'barbell',
    startLabel: 'Angled Grip Low',
    endLabel: 'Top Squeeze',
    motionArrow: { from: p(136, 78), to: p(136, 44) },
    start: { head: p(100, 24), shoulder: p(100, 42), elbow: p(78, 62), hand: p(82, 82), elbow2: p(122, 62), hand2: p(118, 82), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'biceps' },
    end:   { head: p(100, 24), shoulder: p(100, 42), elbow: p(78, 62), hand: p(86, 42), elbow2: p(122, 62), hand2: p(114, 42), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'biceps' },
  },
  'bi-incline-curl': {
    apparatus: 'incline-bench-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Stretch Behind',
    endLabel: 'Curl Up',
    motionArrow: { from: p(70, 88), to: p(88, 64) },
    start: { head: p(66, 44), shoulder: p(76, 58), elbow: p(70, 78), hand: p(72, 96), hip: p(98, 88), knee: p(134, 92), ankle: p(142, 118), activeSegment: 'biceps' },
    end:   { head: p(66, 44), shoulder: p(76, 58), elbow: p(70, 78), hand: p(92, 60), hip: p(98, 88), knee: p(134, 92), ankle: p(142, 118), activeSegment: 'biceps' },
  },
  'bi-cable-curl': {
    apparatus: 'low-cable-front',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(158, 112),
    startLabel: 'Cable Stretch',
    endLabel: 'Peak Curl',
    motionArrow: { from: p(122, 78), to: p(116, 42) },
    start: { head: p(86, 24), shoulder: p(86, 42), elbow: p(88, 62), hand: p(108, 78), hip: p(84, 76), knee: p(88, 98), ankle: p(86, 118), activeSegment: 'biceps' },
    end:   { head: p(86, 24), shoulder: p(86, 42), elbow: p(90, 62), hand: p(108, 42), hip: p(84, 76), knee: p(88, 98), ankle: p(86, 118), activeSegment: 'biceps' },
  },

  // ── TRICEPS ────────────────────────────────────────────────────────────
  'tri-pushdown': {
    apparatus: 'high-cable-front',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(136, 14),
    startLabel: 'Elbows Bent 90°',
    endLabel: 'Full Extension',
    motionArrow: { from: p(128, 52), to: p(128, 84) },
    start: { head: p(84, 24), shoulder: p(84, 42), elbow: p(92, 60), hand: p(114, 54), hip: p(80, 76), knee: p(84, 98), ankle: p(82, 118), activeSegment: 'triceps' },
    end:   { head: p(84, 24), shoulder: p(84, 42), elbow: p(92, 60), hand: p(104, 84), hip: p(80, 76), knee: p(84, 98), ankle: p(82, 118), activeSegment: 'triceps' },
  },
  'tri-overhead-ext': {
    apparatus: 'high-cable-front',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(42, 34),
    startLabel: 'Behind Head',
    endLabel: 'Extend Forward',
    motionArrow: { from: p(96, 22), to: p(132, 22) },
    start: { head: p(98, 30), shoulder: p(94, 46), elbow: p(108, 30), hand: p(86, 26), hip: p(84, 78), knee: p(96, 98), ankle: p(84, 118), activeSegment: 'triceps' },
    end:   { head: p(98, 30), shoulder: p(94, 46), elbow: p(114, 30), hand: p(138, 22), hip: p(84, 78), knee: p(96, 98), ankle: p(84, 118), activeSegment: 'triceps' },
  },
  'tri-skullcrusher': {
    apparatus: 'flat-bench-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Arms Vertical',
    endLabel: 'Lower to Forehead',
    motionArrow: { from: p(82, 38), to: p(58, 62) },
    start: { head: p(58, 76), shoulder: p(76, 80), elbow: p(76, 56), hand: p(76, 36), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'triceps' },
    end:   { head: p(58, 76), shoulder: p(76, 80), elbow: p(74, 56), hand: p(54, 62), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'triceps' },
  },
  'tri-close-grip': {
    apparatus: 'flat-bench-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Elbows Tucked Low',
    endLabel: 'Lockout Up',
    motionArrow: { from: p(102, 72), to: p(102, 38) },
    start: { head: p(58, 76), shoulder: p(76, 80), elbow: p(98, 92), hand: p(98, 68), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'triceps' },
    end:   { head: p(58, 76), shoulder: p(76, 80), elbow: p(86, 58), hand: p(92, 38), hip: p(118, 82), knee: p(148, 84), ankle: p(154, 118), activeSegment: 'triceps' },
  },
  'tri-dips': {
    apparatus: 'bench-dip',
    view: 'side',
    weightType: 'bodyweight',
    startLabel: 'Top Lockout',
    endLabel: '90° Dip',
    motionArrow: { from: p(108, 62), to: p(108, 88) },
    start: { head: p(82, 38), shoulder: p(82, 54), elbow: p(72, 68), hand: p(68, 80), hip: p(94, 78), knee: p(124, 96), ankle: p(148, 116), activeSegment: 'triceps' },
    end:   { head: p(84, 58), shoulder: p(84, 74), elbow: p(64, 68), hand: p(68, 80), hip: p(94, 98), knee: p(124, 102), ankle: p(148, 116), activeSegment: 'triceps' },
  },
  'tri-rope-pushdown': {
    apparatus: 'high-cable-front',
    view: 'front',
    weightType: 'cable',
    cableAnchor: p(100, 12),
    startLabel: 'Rope High',
    endLabel: 'Flare Apart Low',
    motionArrow: { from: p(138, 52), to: p(138, 82) },
    start: { head: p(100, 24), shoulder: p(100, 42), elbow: p(80, 62), hand: p(92, 52), elbow2: p(120, 62), hand2: p(108, 52), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'triceps' },
    end:   { head: p(100, 24), shoulder: p(100, 42), elbow: p(80, 62), hand: p(72, 82), elbow2: p(120, 62), hand2: p(128, 82), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'triceps' },
  },
  'tri-db-overhead': {
    apparatus: 'upright-bench-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Behind Neck',
    endLabel: 'Overhead Lockout',
    motionArrow: { from: p(98, 42), to: p(98, 14) },
    start: { head: p(96, 36), shoulder: p(92, 52), elbow: p(96, 30), hand: p(78, 38), hip: p(92, 86), knee: p(126, 90), ankle: p(130, 118), activeSegment: 'triceps' },
    end:   { head: p(96, 36), shoulder: p(92, 52), elbow: p(94, 30), hand: p(96, 12), hip: p(92, 86), knee: p(126, 90), ankle: p(130, 118), activeSegment: 'triceps' },
  },
  'tri-kickback': {
    apparatus: 'standing-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: '90° Bend',
    endLabel: 'Straight Back',
    motionArrow: { from: p(108, 76), to: p(76, 60) },
    start: { head: p(128, 44), shoulder: p(114, 52), elbow: p(96, 56), hand: p(98, 78), hip: p(78, 68), knee: p(90, 94), ankle: p(84, 118), activeSegment: 'triceps' },
    end:   { head: p(128, 44), shoulder: p(114, 52), elbow: p(96, 56), hand: p(72, 58), hip: p(78, 68), knee: p(90, 94), ankle: p(84, 118), activeSegment: 'triceps' },
  },

  // ── FOREARMS ───────────────────────────────────────────────────────────
  'fa-wrist-curl': {
    apparatus: 'seated-wrist',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Wrist Dropped',
    endLabel: 'Wrist Curled Up',
    motionArrow: { from: p(136, 90), to: p(136, 68) },
    start: { head: p(76, 36), shoulder: p(76, 52), elbow: p(96, 76), hand: p(132, 88), hip: p(76, 86), knee: p(116, 82), ankle: p(116, 118), activeSegment: 'forearms' },
    end:   { head: p(76, 36), shoulder: p(76, 52), elbow: p(96, 76), hand: p(130, 68), hip: p(76, 86), knee: p(116, 82), ankle: p(116, 118), activeSegment: 'forearms' },
  },
  'fa-rev-wrist-curl': {
    apparatus: 'seated-wrist',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Knuckles Down',
    endLabel: 'Extend Up',
    motionArrow: { from: p(138, 88), to: p(138, 68) },
    start: { head: p(76, 36), shoulder: p(76, 52), elbow: p(96, 76), hand: p(132, 86), hip: p(76, 86), knee: p(116, 82), ankle: p(116, 118), activeSegment: 'forearms' },
    end:   { head: p(76, 36), shoulder: p(76, 52), elbow: p(96, 76), hand: p(130, 70), hip: p(76, 86), knee: p(116, 82), ankle: p(116, 118), activeSegment: 'forearms' },
  },
  'fa-reverse-curl': {
    apparatus: 'standing-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Overhand Low',
    endLabel: 'Flat Wrist Curl',
    motionArrow: { from: p(120, 78), to: p(116, 42) },
    start: { head: p(92, 24), shoulder: p(92, 42), elbow: p(94, 62), hand: p(98, 82), hip: p(92, 76), knee: p(94, 98), ankle: p(92, 118), activeSegment: 'forearms' },
    end:   { head: p(92, 24), shoulder: p(92, 42), elbow: p(96, 62), hand: p(112, 42), hip: p(92, 76), knee: p(94, 98), ankle: p(92, 118), activeSegment: 'forearms' },
  },
  'fa-farmers-walk': {
    apparatus: 'standing-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Stride A',
    endLabel: 'Stride B',
    motionArrow: { from: p(74, 28), to: p(122, 28) },
    start: { head: p(98, 24), shoulder: p(96, 42), elbow: p(96, 62), hand: p(98, 82), hip: p(96, 74), knee: p(108, 96), ankle: p(116, 118), knee2: p(84, 96), ankle2: p(74, 118), activeSegment: 'forearms' },
    end:   { head: p(98, 24), shoulder: p(96, 42), elbow: p(96, 62), hand: p(98, 82), hip: p(96, 74), knee: p(84, 96), ankle: p(74, 118), knee2: p(108, 96), ankle2: p(116, 118), activeSegment: 'forearms' },
  },
  'fa-cable-wrist': {
    apparatus: 'low-cable-front',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(164, 112),
    startLabel: 'Cable Stretch',
    endLabel: 'Flex Up',
    motionArrow: { from: p(136, 92), to: p(132, 68) },
    start: { head: p(76, 36), shoulder: p(76, 52), elbow: p(96, 76), hand: p(132, 88), hip: p(76, 86), knee: p(116, 82), ankle: p(116, 118), activeSegment: 'forearms' },
    end:   { head: p(76, 36), shoulder: p(76, 52), elbow: p(96, 76), hand: p(128, 70), hip: p(76, 86), knee: p(116, 82), ankle: p(116, 118), activeSegment: 'forearms' },
  },
  'fa-plate-pinch': {
    apparatus: 'standing-db',
    view: 'front',
    weightType: 'plate',
    isIsometric: true,
    startLabel: 'Hold Tall',
    endLabel: 'Maintain Pinch',
    start: { head: p(100, 24), shoulder: p(100, 42), elbow: p(78, 62), hand: p(76, 82), elbow2: p(122, 62), hand2: p(124, 82), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'forearms' },
    end:   { head: p(100, 23), shoulder: p(100, 41), elbow: p(78, 61), hand: p(76, 81), elbow2: p(122, 61), hand2: p(124, 81), hip: p(100, 76), knee: p(90, 98), ankle: p(90, 118), knee2: p(110, 98), ankle2: p(110, 118), activeSegment: 'forearms' },
  },

  // ── LEGS ───────────────────────────────────────────────────────────────
  'leg-squat': {
    apparatus: 'squat-rack',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Standing Tall',
    endLabel: 'Parallel Squat',
    motionArrow: { from: p(136, 44), to: p(136, 82) },
    start: { head: p(96, 22), shoulder: p(94, 38), elbow: p(88, 52), hand: p(92, 36), hip: p(92, 72), knee: p(96, 96), ankle: p(94, 118), activeSegment: 'quads' },
    end:   { head: p(112, 46), shoulder: p(100, 62), elbow: p(90, 74), hand: p(96, 58), hip: p(74, 88), knee: p(114, 86), ankle: p(94, 118), activeSegment: 'quads' },
  },
  'leg-press': {
    apparatus: 'leg-press-sled',
    view: 'side',
    weightType: 'machine',
    startLabel: 'Sled Extended',
    endLabel: 'Lower to 90°',
    motionArrow: { from: p(138, 42), to: p(108, 68) },
    start: { head: p(52, 66), shoulder: p(64, 78), elbow: p(76, 84), hand: p(84, 88), hip: p(86, 94), knee: p(112, 68), ankle: p(140, 44), activeSegment: 'quads' },
    end:   { head: p(52, 66), shoulder: p(64, 78), elbow: p(76, 84), hand: p(84, 88), hip: p(86, 94), knee: p(88, 58), ankle: p(118, 62), activeSegment: 'quads' },
  },
  'leg-extension': {
    apparatus: 'leg-extension-machine',
    view: 'side',
    weightType: 'machine',
    startLabel: 'Knees Bent',
    endLabel: 'Full Quad Lockout',
    motionArrow: { from: p(122, 108), to: p(148, 80) },
    start: { head: p(72, 34), shoulder: p(72, 50), elbow: p(82, 68), hand: p(86, 84), hip: p(78, 82), knee: p(112, 82), ankle: p(112, 114), activeSegment: 'quads' },
    end:   { head: p(72, 34), shoulder: p(72, 50), elbow: p(82, 68), hand: p(86, 84), hip: p(78, 82), knee: p(112, 82), ankle: p(150, 82), activeSegment: 'quads' },
  },
  'leg-curl': {
    apparatus: 'seated-leg-curl-machine',
    view: 'side',
    weightType: 'machine',
    startLabel: 'Legs Forward',
    endLabel: 'Curl Underneath',
    motionArrow: { from: p(148, 88), to: p(112, 114) },
    start: { head: p(72, 34), shoulder: p(72, 50), elbow: p(82, 68), hand: p(86, 84), hip: p(78, 82), knee: p(112, 82), ankle: p(148, 84), activeSegment: 'hamstrings' },
    end:   { head: p(72, 34), shoulder: p(72, 50), elbow: p(82, 68), hand: p(86, 84), hip: p(78, 82), knee: p(112, 82), ankle: p(100, 112), activeSegment: 'hamstrings' },
  },
  'leg-rdl': {
    apparatus: 'standing-barbell',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Standing Tall',
    endLabel: 'Hip Hinge Stretch',
    motionArrow: { from: p(134, 62), to: p(134, 96) },
    start: { head: p(96, 22), shoulder: p(96, 38), elbow: p(98, 58), hand: p(100, 76), hip: p(94, 72), knee: p(96, 96), ankle: p(94, 118), activeSegment: 'hamstrings' },
    end:   { head: p(134, 48), shoulder: p(118, 54), elbow: p(116, 76), hand: p(114, 96), hip: p(74, 66), knee: p(88, 94), ankle: p(88, 118), activeSegment: 'hamstrings' },
  },
  'leg-calf-raise': {
    apparatus: 'calf-step',
    view: 'side',
    weightType: 'bodyweight',
    startLabel: 'Heel Drop Stretch',
    endLabel: 'Rise on Toes',
    motionArrow: { from: p(132, 86), to: p(132, 56) },
    start: { head: p(96, 26), shoulder: p(96, 42), elbow: p(98, 62), hand: p(98, 76), hip: p(96, 74), knee: p(98, 96), ankle: p(94, 114), activeSegment: 'calves' },
    end:   { head: p(96, 16), shoulder: p(96, 32), elbow: p(98, 52), hand: p(98, 66), hip: p(96, 64), knee: p(98, 86), ankle: p(96, 102), activeSegment: 'calves' },
  },
  'leg-lunge': {
    apparatus: 'standing-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Split Stance Tall',
    endLabel: '90° Lunge Drop',
    motionArrow: { from: p(140, 44), to: p(140, 76) },
    start: { head: p(98, 22), shoulder: p(98, 40), elbow: p(98, 58), hand: p(98, 76), hip: p(98, 72), knee: p(112, 94), ankle: p(122, 118), knee2: p(84, 94), ankle2: p(72, 118), activeSegment: 'quads' },
    end:   { head: p(100, 40), shoulder: p(100, 56), elbow: p(100, 72), hand: p(100, 88), hip: p(98, 86), knee: p(124, 92), ankle: p(126, 118), knee2: p(78, 110), ankle2: p(60, 114), activeSegment: 'quads' },
  },
  'leg-front-squat': {
    apparatus: 'squat-rack',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Upright Rack',
    endLabel: 'Deep Front Squat',
    motionArrow: { from: p(136, 44), to: p(136, 82) },
    start: { head: p(94, 22), shoulder: p(94, 38), elbow: p(116, 40), hand: p(102, 36), hip: p(94, 72), knee: p(98, 96), ankle: p(96, 118), activeSegment: 'quads' },
    end:   { head: p(102, 46), shoulder: p(98, 62), elbow: p(120, 62), hand: p(106, 58), hip: p(78, 92), knee: p(116, 88), ankle: p(96, 118), activeSegment: 'quads' },
  },
  'leg-lying-curl': {
    apparatus: 'lying-leg-curl-machine',
    view: 'side',
    weightType: 'machine',
    startLabel: 'Legs Flat',
    endLabel: 'Heels to Glutes',
    motionArrow: { from: p(150, 76), to: p(120, 48) },
    start: { head: p(52, 74), shoulder: p(68, 78), elbow: p(58, 90), hand: p(46, 90), hip: p(104, 80), knee: p(130, 82), ankle: p(158, 82), activeSegment: 'hamstrings' },
    end:   { head: p(52, 74), shoulder: p(68, 78), elbow: p(58, 90), hand: p(46, 90), hip: p(104, 80), knee: p(130, 82), ankle: p(114, 52), activeSegment: 'hamstrings' },
  },
  'leg-bulgarian': {
    apparatus: 'standing-db',
    view: 'side',
    weightType: 'dumbbell',
    startLabel: 'Rear Foot Elevated',
    endLabel: 'Split Drop',
    motionArrow: { from: p(142, 44), to: p(142, 76) },
    start: { head: p(104, 24), shoulder: p(102, 40), elbow: p(102, 58), hand: p(102, 76), hip: p(100, 72), knee: p(118, 94), ankle: p(122, 118), knee2: p(76, 92), ankle2: p(56, 86), activeSegment: 'quads' },
    end:   { head: p(108, 42), shoulder: p(104, 58), elbow: p(104, 74), hand: p(104, 90), hip: p(98, 88), knee: p(124, 90), ankle: p(122, 118), knee2: p(74, 106), ankle2: p(56, 86), activeSegment: 'quads' },
  },
  'leg-hip-thrust': {
    apparatus: 'hip-thrust-bench',
    view: 'side',
    weightType: 'barbell',
    startLabel: 'Hips Lowered',
    endLabel: 'Full Glute Lockout',
    motionArrow: { from: p(112, 102), to: p(112, 70) },
    start: { head: p(64, 62), shoulder: p(76, 74), elbow: p(88, 90), hand: p(104, 102), hip: p(108, 104), knee: p(134, 88), ankle: p(142, 118), activeSegment: 'hamstrings' },
    end:   { head: p(66, 58), shoulder: p(78, 72), elbow: p(92, 72), hand: p(108, 72), hip: p(110, 72), knee: p(142, 74), ankle: p(142, 118), activeSegment: 'hamstrings' },
  },

  // ── ABS ────────────────────────────────────────────────────────────────
  'abs-crunch': {
    apparatus: 'floor-mat',
    view: 'side',
    weightType: 'bodyweight',
    startLabel: 'Flat Back',
    endLabel: 'Curl Ribs Up',
    motionArrow: { from: p(56, 102), to: p(72, 76) },
    start: { head: p(48, 108), shoulder: p(64, 110), elbow: p(60, 100), hand: p(52, 104), hip: p(106, 112), knee: p(128, 90), ankle: p(148, 116), activeSegment: 'core' },
    end:   { head: p(76, 78), shoulder: p(78, 92), elbow: p(92, 82), hand: p(80, 76), hip: p(106, 112), knee: p(128, 90), ankle: p(148, 116), activeSegment: 'core' },
  },
  'abs-leg-raise': {
    apparatus: 'floor-mat',
    view: 'side',
    weightType: 'bodyweight',
    startLabel: 'Legs Extended Low',
    endLabel: 'Raise to 90°',
    motionArrow: { from: p(150, 100), to: p(114, 62) },
    start: { head: p(48, 108), shoulder: p(64, 110), elbow: p(56, 114), hand: p(42, 112), hip: p(102, 112), knee: p(128, 110), ankle: p(154, 108), activeSegment: 'core' },
    end:   { head: p(48, 108), shoulder: p(64, 110), elbow: p(56, 114), hand: p(42, 112), hip: p(102, 110), knee: p(104, 84), ankle: p(104, 56), activeSegment: 'core' },
  },
  'abs-plank': {
    apparatus: 'floor-mat',
    view: 'side',
    weightType: 'bodyweight',
    isIsometric: true,
    startLabel: 'Brace Core',
    endLabel: 'Hold Straight Line',
    start: { head: p(46, 84), shoulder: p(60, 88), elbow: p(60, 114), hand: p(42, 116), hip: p(104, 94), knee: p(134, 104), ankle: p(158, 114), activeSegment: 'core' },
    end:   { head: p(46, 82), shoulder: p(60, 86), elbow: p(60, 114), hand: p(42, 116), hip: p(104, 92), knee: p(134, 103), ankle: p(158, 114), activeSegment: 'core' },
  },
  'abs-russian-twist': {
    apparatus: 'floor-mat',
    view: 'front',
    weightType: 'plate',
    startLabel: 'Rotate Left',
    endLabel: 'Rotate Right',
    motionArrow: { from: p(72, 74), to: p(128, 74) },
    start: { head: p(96, 46), shoulder: p(94, 62), elbow: p(74, 72), hand: p(68, 76), elbow2: p(98, 74), hand2: p(78, 78), hip: p(100, 96), knee: p(84, 108), ankle: p(92, 116), knee2: p(116, 108), ankle2: p(108, 116), activeSegment: 'core' },
    end:   { head: p(104, 46), shoulder: p(106, 62), elbow: p(102, 74), hand: p(122, 78), elbow2: p(126, 72), hand2: p(132, 76), hip: p(100, 96), knee: p(84, 108), ankle: p(92, 116), knee2: p(116, 108), ankle2: p(108, 116), activeSegment: 'core' },
  },
  'abs-cable-crunch': {
    apparatus: 'cable-crunch',
    view: 'side',
    weightType: 'cable',
    cableAnchor: p(152, 14),
    startLabel: 'Tall Kneeling',
    endLabel: 'Crunch Down',
    motionArrow: { from: p(118, 48), to: p(118, 92) },
    start: { head: p(104, 34), shoulder: p(98, 48), elbow: p(112, 46), hand: p(112, 34), hip: p(84, 82), knee: p(98, 114), ankle: p(66, 116), activeSegment: 'core' },
    end:   { head: p(118, 70), shoulder: p(104, 74), elbow: p(114, 92), hand: p(120, 74), hip: p(82, 82), knee: p(98, 114), ankle: p(66, 116), activeSegment: 'core' },
  },
  'abs-ab-wheel': {
    apparatus: 'ab-wheel',
    view: 'side',
    weightType: 'machine',
    startLabel: 'Kneeling Tight',
    endLabel: 'Extended Roll',
    motionArrow: { from: p(102, 108), to: p(148, 108) },
    start: { head: p(92, 44), shoulder: p(90, 58), elbow: p(98, 84), hand: p(106, 110), hip: p(78, 84), knee: p(78, 114), ankle: p(52, 116), activeSegment: 'core' },
    end:   { head: p(134, 78), shoulder: p(124, 88), elbow: p(138, 100), hand: p(150, 110), hip: p(94, 98), knee: p(78, 114), ankle: p(52, 116), activeSegment: 'core' },
  },
  'abs-woodchop': {
    apparatus: 'cable-woodchop',
    view: 'front',
    weightType: 'cable',
    cableAnchor: p(164, 22),
    startLabel: 'High Side Reach',
    endLabel: 'Chop Across Low',
    motionArrow: { from: p(134, 34), to: p(66, 78) },
    start: { head: p(102, 26), shoulder: p(102, 42), elbow: p(120, 36), hand: p(138, 30), elbow2: p(124, 40), hand2: p(138, 30), hip: p(100, 76), knee: p(90, 98), ankle: p(88, 118), knee2: p(110, 98), ankle2: p(112, 118), activeSegment: 'core' },
    end:   { head: p(98, 26), shoulder: p(96, 42), elbow: p(78, 62), hand: p(64, 76), elbow2: p(76, 60), hand2: p(64, 76), hip: p(100, 76), knee: p(90, 98), ankle: p(88, 118), knee2: p(110, 98), ankle2: p(112, 118), activeSegment: 'core' },
  },
  'abs-decline-situp': {
    apparatus: 'decline-bench-abs',
    view: 'side',
    weightType: 'bodyweight',
    startLabel: 'Lowered Back',
    endLabel: 'Sit Up Tight',
    motionArrow: { from: p(70, 78), to: p(104, 42) },
    start: { head: p(56, 90), shoulder: p(74, 86), elbow: p(82, 76), hand: p(76, 82), hip: p(112, 76), knee: p(142, 66), ankle: p(156, 86), activeSegment: 'core' },
    end:   { head: p(108, 36), shoulder: p(108, 52), elbow: p(120, 56), hand: p(114, 48), hip: p(112, 76), knee: p(142, 66), ankle: p(156, 86), activeSegment: 'core' },
  },
};
