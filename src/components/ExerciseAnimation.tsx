import React, { useEffect, useId, useState } from 'react';
import { Play, Pause, RotateCcw, Dumbbell } from 'lucide-react';
import { EXERCISE_DEMOS, ApparatusType, FigurePose, Pt } from '../data/exerciseDemos';
import { BODY_BUILD_INFO, BodyBuild } from '../utils/bodyProfile';

interface ExerciseAnimationProps {
  demoKey?: string;
  exerciseName: string;
  muscleGroup?: string;
  variant?: 'full' | 'thumbnail';
  className?: string;
  /** Optional external phase (0..1) controlled by a parent step-by-step guide */
  forcedPhase?: number | null;
  /** Callback invoked when user manually clicks a phase button or scrubs */
  onPhaseChange?: (phase: number) => void;
  /** Incrementing token to tell the animation to smoothly seek to forcedPhase */
  phaseTrigger?: number;
  /** Optional physique build adapting silhouette torso & limb thickness */
  bodyBuild?: BodyBuild;
  /** Render a dramatically larger human demonstration stage (for pop-ups & detail pages) */
  stageSize?: 'normal' | 'large';
}

const SPEED_OPTIONS = [0.5, 1, 1.5] as const;

const PHASE_PRESETS = [
  { label: 'Start', value: 0 },
  { label: 'Drive', value: 0.28 },
  { label: 'Peak', value: 0.5 },
  { label: 'Lower', value: 0.78 },
] as const;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpPt(a: Pt, b: Pt, t: number): Pt {
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) };
}

function interpolatePose(start: FigurePose, end: FigurePose, t: number): FigurePose {
  return {
    head: lerpPt(start.head, end.head, t),
    shoulder: lerpPt(start.shoulder, end.shoulder, t),
    elbow: lerpPt(start.elbow, end.elbow, t),
    hand: lerpPt(start.hand, end.hand, t),
    hip: lerpPt(start.hip, end.hip, t),
    knee: lerpPt(start.knee, end.knee, t),
    ankle: lerpPt(start.ankle, end.ankle, t),
    elbow2:
      start.elbow2 && end.elbow2 ? lerpPt(start.elbow2, end.elbow2, t) : start.elbow2,
    hand2:
      start.hand2 && end.hand2 ? lerpPt(start.hand2, end.hand2, t) : start.hand2,
    knee2:
      start.knee2 && end.knee2 ? lerpPt(start.knee2, end.knee2, t) : start.knee2,
    ankle2:
      start.ankle2 && end.ankle2 ? lerpPt(start.ankle2, end.ankle2, t) : start.ankle2,
    activeSegment: start.activeSegment,
  };
}

function dist(a: Pt, b: Pt): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function renderApparatus(apparatus: ApparatusType, hand: Pt) {
  const frameStroke = 'var(--text-secondary)';
  const padFill = 'var(--bg-surface)';
  const padBorder = 'var(--border-strong)';

  switch (apparatus) {
    case 'flat-bench-barbell':
    case 'flat-bench-db':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1={74} y1={91} x2={74} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={122} y1={91} x2={122} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={66} y1={119} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.68} strokeWidth={3} />
          <line x1={114} y1={119} x2={130} y2={119} stroke={frameStroke} strokeOpacity={0.68} strokeWidth={3} />
          <rect x={54} y={84} width={82} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          {apparatus === 'flat-bench-barbell' && (
            <>
              <line x1={96} y1={119} x2={96} y2={28} stroke={frameStroke} strokeOpacity={0.22} strokeWidth={2.5} />
              <line x1={91} y1={60} x2={101} y2={60} stroke={frameStroke} strokeOpacity={0.34} strokeWidth={2} />
            </>
          )}
        </g>
      );
    case 'incline-bench-barbell':
    case 'incline-bench-db':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1={82} y1={78} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={124} y1={94} x2={124} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={58} y1={58} x2={106} y2={92} stroke={padBorder} strokeWidth={8.5} />
          <line x1={58} y1={58} x2={106} y2={92} stroke={padFill} strokeWidth={4.5} />
          <line x1={106} y1={92} x2={134} y2={94} stroke={padBorder} strokeWidth={7.5} />
          <line x1={106} y1={92} x2={134} y2={94} stroke={padFill} strokeWidth={4} />
        </g>
      );
    case 'decline-bench-barbell':
    case 'decline-bench-abs':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1={76} y1={96} x2={76} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={134} y1={78} x2={134} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={54} y1={102} x2={128} y2={78} stroke={padBorder} strokeWidth={8.5} />
          <line x1={54} y1={102} x2={128} y2={78} stroke={padFill} strokeWidth={4.5} />
          <line x1={128} y1={78} x2={156} y2={70} stroke={frameStroke} strokeOpacity={0.6} strokeWidth={3.5} />
          <circle cx={154} cy={70} r={4} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
        </g>
      );
    case 'upright-bench-db':
      return (
        <g strokeLinecap="round">
          <line x1={96} y1={90} x2={96} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <rect x={80} y={40} width={8} height={50} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <rect x={80} y={85} width={38} height={7} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
        </g>
      );
    case 'chest-machine':
      return (
        <g strokeLinecap="round">
          <rect x={54} y={38} width={9} height={81} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <rect x={56} y={88} width={42} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={74} y1={96} x2={74} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <rect x={136} y={30} width={18} height={88} rx={3} fill="none" stroke={frameStroke} strokeOpacity={0.3} strokeWidth={2} />
          {[56, 66, 76, 86, 96].map((y) => (
            <rect key={y} x={139} y={y} width={12} height={5} rx={1} fill={frameStroke} fillOpacity={0.35} />
          ))}
        </g>
      );
    case 'dual-cable-chest':
      return (
        <g strokeLinecap="round">
          <rect x={18} y={16} width={10} height={103} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <rect x={172} y={16} width={10} height={103} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <circle cx={24} cy={52} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.6} />
          <circle cx={176} cy={52} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.6} />
        </g>
      );
    case 'pec-deck':
      return (
        <g strokeLinecap="round">
          <rect x={85} y={40} width={30} height={50} rx={5} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={100} y1={90} x2={100} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'dip-bars':
      return (
        <g strokeLinecap="round">
          <line x1={64} y1={72} x2={108} y2={72} stroke={frameStroke} strokeOpacity={0.7} strokeWidth={4.5} />
          <line x1={72} y1={72} x2={72} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={102} y1={72} x2={102} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'bench-dip':
      return (
        <g strokeLinecap="round">
          <rect x={38} y={78} width={42} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={48} y1={86} x2={48} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={70} y1={86} x2={70} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'pullup-bar':
      return (
        <g strokeLinecap="round">
          <line x1={48} y1={16} x2={152} y2={16} stroke={frameStroke} strokeOpacity={0.82} strokeWidth={5} />
          <line x1={52} y1={16} x2={52} y2={119} stroke={frameStroke} strokeOpacity={0.32} strokeWidth={3} />
          <line x1={148} y1={16} x2={148} y2={119} stroke={frameStroke} strokeOpacity={0.32} strokeWidth={3} />
        </g>
      );
    case 'lat-pulldown':
      return (
        <g strokeLinecap="round">
          <line x1={62} y1={12} x2={138} y2={12} stroke={frameStroke} strokeOpacity={0.68} strokeWidth={4} />
          <circle cx={100} cy={12} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.6} />
          <rect x={76} y={90} width={48} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={100} y1={98} x2={100} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'seated-cable-row':
      return (
        <g strokeLinecap="round">
          <rect x={54} y={94} width={44} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <rect x={166} y={28} width={14} height={91} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <circle cx={172} cy={68} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.6} />
          <line x1={152} y1={92} x2={152} y2={119} stroke={frameStroke} strokeOpacity={0.6} strokeWidth={4} />
        </g>
      );
    case 'bench-db-row':
      return (
        <g strokeLinecap="round">
          <rect x={64} y={80} width={76} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={78} y1={88} x2={78} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={130} y1={88} x2={130} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'tbar-row':
      return (
        <g strokeLinecap="round">
          <line x1={152} y1={115} x2={hand.x} y2={hand.y} stroke={frameStroke} strokeOpacity={0.72} strokeWidth={3.5} />
          <circle cx={152} cy={115} r={5} fill={padFill} stroke={padBorder} strokeWidth={2} />
        </g>
      );
    case 'high-cable-front':
    case 'cable-crunch':
    case 'cable-woodchop':
      return (
        <g strokeLinecap="round">
          <rect x={158} y={10} width={12} height={109} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          {[56, 66, 76, 86, 96].map((y) => (
            <rect key={y} x={160} y={y} width={8} height={4.5} rx={1} fill={frameStroke} fillOpacity={0.34} />
          ))}
        </g>
      );
    case 'low-cable-front':
      return (
        <g strokeLinecap="round">
          <rect x={158} y={32} width={12} height={87} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          {[68, 78, 88, 98].map((y) => (
            <rect key={y} x={160} y={y} width={8} height={4.5} rx={1} fill={frameStroke} fillOpacity={0.34} />
          ))}
        </g>
      );
    case 'machine-row':
      return (
        <g strokeLinecap="round">
          <line x1={106} y1={42} x2={100} y2={84} stroke={padBorder} strokeWidth={8.5} />
          <line x1={106} y1={42} x2={100} y2={84} stroke={padFill} strokeWidth={4.5} />
          <rect x={64} y={86} width={36} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={82} y1={94} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'preacher-bench':
      return (
        <g strokeLinecap="round">
          <line x1={96} y1={52} x2={124} y2={80} stroke={padBorder} strokeWidth={8.5} />
          <line x1={96} y1={52} x2={124} y2={80} stroke={padFill} strokeWidth={4.5} />
          <rect x={64} y={86} width={30} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={104} y1={68} x2={104} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'seated-conc-curl':
    case 'seated-wrist':
      return (
        <g strokeLinecap="round">
          <rect x={58} y={86} width={44} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={74} y1={94} x2={74} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'squat-rack':
      return (
        <g strokeLinecap="round">
          <line x1={66} y1={14} x2={66} y2={119} stroke={frameStroke} strokeOpacity={0.38} strokeWidth={3} />
          <line x1={126} y1={14} x2={126} y2={119} stroke={frameStroke} strokeOpacity={0.38} strokeWidth={3} />
          <line x1={62} y1={42} x2={70} y2={42} stroke={frameStroke} strokeOpacity={0.52} strokeWidth={3} />
        </g>
      );
    case 'leg-press-sled':
      return (
        <g strokeLinecap="round">
          <line x1={44} y1={58} x2={74} y2={98} stroke={padBorder} strokeWidth={8.5} />
          <line x1={44} y1={58} x2={74} y2={98} stroke={padFill} strokeWidth={4.5} />
          <line x1={74} y1={98} x2={104} y2={100} stroke={padBorder} strokeWidth={7.5} />
          <line x1={74} y1={98} x2={104} y2={100} stroke={padFill} strokeWidth={4} />
          <line x1={100} y1={98} x2={164} y2={34} stroke={frameStroke} strokeOpacity={0.34} strokeWidth={2.5} strokeDasharray="4 4" />
        </g>
      );
    case 'leg-extension-machine':
    case 'seated-leg-curl-machine':
      return (
        <g strokeLinecap="round">
          <rect x={57} y={40} width={9} height={50} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <rect x={60} y={84} width={56} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={82} y1={92} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'lying-leg-curl-machine':
      return (
        <g strokeLinecap="round">
          <rect x={50} y={82} width={84} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
          <line x1={70} y1={90} x2={70} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <line x1={116} y1={90} x2={116} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
        </g>
      );
    case 'calf-step':
      return (
        <rect x={78} y={113} width={38} height={8} rx={2.5} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
      );
    case 'hip-thrust-bench':
      return (
        <rect x={42} y={76} width={36} height={43} rx={4} fill={padFill} stroke={padBorder} strokeWidth={1.6} />
      );
    case 'floor-mat':
    case 'floor-pushup':
      return (
        <rect x={28} y={116} width={144} height={4} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.2} />
      );
    case 'ab-wheel':
      return (
        <g>
          <rect x={28} y={116} width={144} height={4} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.2} />
          <circle cx={hand.x} cy={112} r={7} fill={padFill} stroke="var(--chart-line)" strokeWidth={2.5} />
          <circle cx={hand.x} cy={112} r={2} fill="var(--chart-line)" />
        </g>
      );
    default:
      return null;
  }
}

export const ExerciseAnimation: React.FC<ExerciseAnimationProps> = ({
  demoKey,
  exerciseName,
  muscleGroup,
  variant = 'full',
  className = '',
  forcedPhase = null,
  onPhaseChange,
  phaseTrigger = 0,
  bodyBuild = 'normal',
  stageSize = 'normal',
}) => {
  const buildMeta = BODY_BUILD_INFO[bodyBuild];
  const limbScale = buildMeta.limbScale;
  const torsoScale = buildMeta.torsoScale;
  const uid = useId().replace(/:/g, '');
  const spec = demoKey ? EXERCISE_DEMOS[demoKey] : undefined;
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(0);

  // Sync external step clicks smoothly
  useEffect(() => {
    if (forcedPhase === null || phaseTrigger === 0) return;
    setPlaying(false);
    setProgress(Math.max(0, Math.min(1, forcedPhase)));
  }, [forcedPhase, phaseTrigger]);

  useEffect(() => {
    if (!spec || !playing) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    const baseMs = spec.isIsometric ? 3000 : 2800;
    const cycleMs = baseMs / speed;
    const startTime = performance.now() - progress * cycleMs;

    const tick = (now: number) => {
      const elapsed = (now - startTime) % cycleMs;
      setProgress(elapsed / cycleMs);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [spec, playing, speed]);

  if (!spec) {
    return (
      <div
        className={`relative rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] flex flex-col items-center justify-center text-center ${
          variant === 'thumbnail' ? 'h-24 w-full p-2' : 'h-64 sm:h-76 w-full p-6'
        } ${className}`}
      >
        <div className="w-10 h-10 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center mb-2">
          <Dumbbell className="w-5 h-5" />
        </div>
        <p className="text-xs font-medium text-[var(--text-primary)] truncate max-w-full px-2">
          {variant === 'thumbnail' ? 'Custom Move' : `${exerciseName} — Movement Diagram`}
        </p>
        {variant === 'full' && (
          <p className="mt-1 text-xs text-[var(--text-muted)] max-w-xs">
            Custom exercise in {muscleGroup ?? 'your library'}. Predefined animated demos are included for built-in library lifts.
          </p>
        )}
      </div>
    );
  }

  // Smooth ping-pong easing: 0 -> 1 -> 0
  const wave = Math.sin(progress * Math.PI);
  const eased = wave * wave * (3 - 2 * wave);
  const pose = interpolatePose(spec.start, spec.end, eased);
  const accent = 'var(--chart-line)';
  const bodyStroke = 'var(--text-primary)';
  const bodyShell = 'var(--border-strong)';

  const isStartPhase = progress < 0.1 || progress > 0.92;
  const isPeakPhase = progress >= 0.42 && progress <= 0.58;
  const isReturning = progress > 0.58 && progress <= 0.92;

  const phaseShort = spec.isIsometric
    ? 'HOLD'
    : isStartPhase
    ? 'START'
    : isPeakPhase
    ? 'PEAK'
    : isReturning
    ? 'LOWER'
    : 'DRIVE';

  const phaseLabel = spec.isIsometric
    ? `Hold Position · ${spec.endLabel}`
    : isStartPhase
    ? `Start · ${spec.startLabel}`
    : isPeakPhase
    ? `Peak · ${spec.endLabel}`
    : isReturning
    ? `Return → ${spec.startLabel}`
    : `Drive → ${spec.endLabel}`;

  // Dynamic contraction intensity glow
  const glowOpacity = spec.isIsometric ? 0.3 + 0.14 * eased : 0.16 + 0.34 * eased;

  const highlightTorso =
    pose.activeSegment === 'chest' ||
    pose.activeSegment === 'back' ||
    pose.activeSegment === 'core';
  const highlightUpperArm =
    pose.activeSegment === 'shoulders' ||
    pose.activeSegment === 'biceps' ||
    pose.activeSegment === 'triceps';
  const highlightForearm =
    pose.activeSegment === 'biceps' ||
    pose.activeSegment === 'triceps' ||
    pose.activeSegment === 'forearms';
  const highlightThigh =
    pose.activeSegment === 'quads' || pose.activeSegment === 'hamstrings';
  const highlightShin =
    pose.activeSegment === 'calves' || pose.activeSegment === 'hamstrings';

  const muscleFocal: Pt =
    pose.activeSegment === 'chest' || pose.activeSegment === 'back'
      ? lerpPt(pose.shoulder, pose.hip, 0.32)
      : pose.activeSegment === 'core'
      ? lerpPt(pose.shoulder, pose.hip, 0.65)
      : pose.activeSegment === 'shoulders'
      ? pose.shoulder
      : pose.activeSegment === 'biceps' || pose.activeSegment === 'triceps'
      ? lerpPt(pose.shoulder, pose.elbow, 0.55)
      : pose.activeSegment === 'forearms'
      ? lerpPt(pose.elbow, pose.hand, 0.5)
      : pose.activeSegment === 'quads' || pose.activeSegment === 'hamstrings'
      ? lerpPt(pose.hip, pose.knee, 0.5)
      : lerpPt(pose.knee, pose.ankle, 0.45);

  // Pick primary moving landmark for trajectory trail clarity
  const handDist = dist(spec.start.hand, spec.end.hand);
  const ankleDist = dist(spec.start.ankle, spec.end.ankle);
  const hipDist = dist(spec.start.hip, spec.end.hip);
  const trailStart =
    ankleDist > handDist && ankleDist > hipDist
      ? spec.start.ankle
      : hipDist > handDist && hipDist > 10
      ? spec.start.hip
      : spec.start.hand;
  const trailEnd =
    ankleDist > handDist && ankleDist > hipDist
      ? spec.end.ankle
      : hipDist > handDist && hipDist > 10
      ? spec.end.hip
      : spec.end.hand;
  const trailHasMovement = dist(trailStart, trailEnd) > 8 && !spec.isIsometric;

  const renderLimb = (
    a: Pt,
    b: Pt,
    width: number,
    active: boolean,
    opacity = 1,
    isFarSide = false
  ) => (
    <g opacity={opacity} strokeLinecap="round">
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={active && !isFarSide ? accent : bodyShell}
        strokeOpacity={active && !isFarSide ? 0.36 + eased * 0.28 : 0.72}
        strokeWidth={width + 4.5}
      />
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={active && !isFarSide ? accent : isFarSide ? 'var(--text-secondary)' : bodyStroke}
        strokeWidth={width}
      />
    </g>
  );

  const renderJoint = (pt: Pt, r: number, active = false) => (
    <g>
      <circle cx={pt.x} cy={pt.y} r={r} fill={active ? accent : bodyStroke} />
      <circle cx={pt.x} cy={pt.y} r={Math.max(1.2, r * 0.42)} fill="var(--bg-canvas)" />
    </g>
  );

  const drawWeightAt = (pt: Pt) => {
    if (spec.weightType === 'bodyweight' || spec.weightType === 'cable') return null;
    if (spec.weightType === 'barbell') {
      return spec.view === 'front' ? (
        <g>
          <line x1={52} y1={pt.y} x2={148} y2={pt.y} stroke="var(--text-secondary)" strokeWidth={3.2} strokeLinecap="round" />
          <rect x={46} y={pt.y - 12} width={6.5} height={24} rx={2} fill={accent} />
          <rect x={53.5} y={pt.y - 8.5} width={4} height={17} rx={1} fill="var(--text-primary)" fillOpacity={0.85} />
          <rect x={147.5} y={pt.y - 12} width={6.5} height={24} rx={2} fill={accent} />
          <rect x={142.5} y={pt.y - 8.5} width={4} height={17} rx={1} fill="var(--text-primary)" fillOpacity={0.85} />
        </g>
      ) : (
        <g>
          <circle cx={pt.x} cy={pt.y} r={11} fill="var(--bg-surface)" stroke={accent} strokeWidth={2.6} />
          <circle cx={pt.x} cy={pt.y} r={6.8} fill="none" stroke="var(--text-secondary)" strokeOpacity={0.5} strokeWidth={1.3} />
          <circle cx={pt.x} cy={pt.y} r={3} fill={accent} />
        </g>
      );
    }
    if (spec.weightType === 'dumbbell') {
      return (
        <g>
          <line x1={pt.x - 8} y1={pt.y} x2={pt.x + 8} y2={pt.y} stroke="var(--text-primary)" strokeWidth={2.6} strokeLinecap="round" />
          <rect x={pt.x - 12.5} y={pt.y - 6.5} width={5.5} height={13} rx={1.5} fill={accent} />
          <rect x={pt.x + 7} y={pt.y - 6.5} width={5.5} height={13} rx={1.5} fill={accent} />
        </g>
      );
    }
    if (spec.weightType === 'plate') {
      return (
        <g>
          <circle cx={pt.x} cy={pt.y} r={9} fill="var(--bg-surface)" stroke={accent} strokeWidth={2.6} />
          <circle cx={pt.x} cy={pt.y} r={2.6} fill={accent} />
        </g>
      );
    }
    if (spec.weightType === 'machine') {
      return <circle cx={pt.x} cy={pt.y} r={5.5} fill={accent} />;
    }
    return null;
  };

  const handleSetPhase = (pVal: number) => {
    setPlaying(false);
    setProgress(pVal);
    onPhaseChange?.(pVal);
  };

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden flex flex-col ${className}`}
    >
      {/* Clear Enhanced Animation Stage */}
      <div
        className={`relative w-full flex items-center justify-center overflow-hidden ${
          variant === 'thumbnail'
            ? 'h-24'
            : stageSize === 'large'
            ? 'h-[48vh] min-h-[320px] max-h-[560px]'
            : 'h-72 sm:h-84'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(163, 255, 18, 0.11), transparent 70%)',
        }}
      >
        <svg
          viewBox="0 0 200 136"
          className={`w-full h-full select-none ${
            variant === 'full'
              ? stageSize === 'large'
                ? 'max-w-[780px]'
                : 'max-w-[490px]'
              : ''
          }`}
          role="img"
          aria-label={`Animated demonstration of ${exerciseName}`}
        >
          <defs>
            <pattern id={`grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="0.65"
                strokeOpacity="0.65"
              />
            </pattern>
            <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--chart-line)" stopOpacity="0.9" />
              <stop offset="100%" stopColor="var(--chart-line)" stopOpacity="0" />
            </radialGradient>
            <marker
              id={`arrow-${uid}`}
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="5.5"
              markerHeight="5.5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={accent} fillOpacity={0.95} />
            </marker>
          </defs>

          {/* Architectural Grid Backdrop */}
          <rect x={0} y={0} width={200} height={136} fill={`url(#grid-${uid})`} />

          {/* Floor Line & Subtle Ground Contact Shadow */}
          <line
            x1={10}
            y1={120}
            x2={190}
            y2={120}
            stroke="var(--border-strong)"
            strokeWidth={1.3}
          />
          <ellipse
            cx={pose.hip.x}
            cy={121.5}
            rx={28}
            ry={2.8}
            fill="var(--text-primary)"
            fillOpacity={0.08}
          />

          {/* Ghost Start-Position Silhouette (clearer contrast on full view) */}
          {variant === 'full' && !spec.isIsometric && (
            <g stroke="var(--text-muted)" strokeOpacity={0.24} strokeLinecap="round" strokeDasharray="3 3" fill="none">
              <line x1={spec.start.shoulder.x} y1={spec.start.shoulder.y} x2={spec.start.hip.x} y2={spec.start.hip.y} strokeWidth={7} />
              <line x1={spec.start.shoulder.x} y1={spec.start.shoulder.y} x2={spec.start.elbow.x} y2={spec.start.elbow.y} strokeWidth={4} />
              <line x1={spec.start.elbow.x} y1={spec.start.elbow.y} x2={spec.start.hand.x} y2={spec.start.hand.y} strokeWidth={3.5} />
              <line x1={spec.start.hip.x} y1={spec.start.hip.y} x2={spec.start.knee.x} y2={spec.start.knee.y} strokeWidth={4.5} />
              <line x1={spec.start.knee.x} y1={spec.start.knee.y} x2={spec.start.ankle.x} y2={spec.start.ankle.y} strokeWidth={4} />
            </g>
          )}

          {/* Equipment / Apparatus */}
          {renderApparatus(spec.apparatus, pose.hand)}

          {/* Motion Trajectory Path & Keyframe Start/End Dots (full view) */}
          {variant === 'full' && trailHasMovement && (
            <g>
              <line
                x1={trailStart.x}
                y1={trailStart.y}
                x2={trailEnd.x}
                y2={trailEnd.y}
                stroke={accent}
                strokeWidth={1.6}
                strokeOpacity={0.42}
                strokeDasharray="2.5 3"
              />
              <circle cx={trailStart.x} cy={trailStart.y} r={2.6} fill="var(--bg-canvas)" stroke="var(--text-secondary)" strokeWidth={1.3} />
              <circle cx={trailEnd.x} cy={trailEnd.y} r={2.6} fill="var(--bg-canvas)" stroke={accent} strokeWidth={1.4} />
            </g>
          )}

          {/* Cable Lines */}
          {spec.cableAnchor && (
            <line
              x1={spec.cableAnchor.x}
              y1={spec.cableAnchor.y}
              x2={pose.hand.x}
              y2={pose.hand.y}
              stroke={accent}
              strokeWidth={1.9}
              strokeDasharray="3 2"
              strokeOpacity={0.9}
            />
          )}
          {spec.cableAnchor2 && pose.hand2 && (
            <line
              x1={spec.cableAnchor2.x}
              y1={spec.cableAnchor2.y}
              x2={pose.hand2.x}
              y2={pose.hand2.y}
              stroke={accent}
              strokeWidth={1.9}
              strokeDasharray="3 2"
              strokeOpacity={0.9}
            />
          )}

          {/* Dynamic Target Muscle Engagement Halo */}
          <circle
            cx={muscleFocal.x}
            cy={muscleFocal.y}
            r={variant === 'full' ? 24 : 16}
            fill={`url(#glow-${uid})`}
            opacity={glowOpacity}
          />

          {/* Animated Direction Arrow (reverses on eccentric return) */}
          {spec.motionArrow && !spec.isIsometric && (
            <line
              x1={isReturning ? spec.motionArrow.to.x : spec.motionArrow.from.x}
              y1={isReturning ? spec.motionArrow.to.y : spec.motionArrow.from.y}
              x2={isReturning ? spec.motionArrow.from.x : spec.motionArrow.to.x}
              y2={isReturning ? spec.motionArrow.from.y : spec.motionArrow.to.y}
              stroke={accent}
              strokeWidth={2}
              strokeOpacity={0.8}
              strokeDasharray="3 2.5"
              markerEnd={`url(#arrow-${uid})`}
            />
          )}

          {/* Secondary Back Leg (dimmed for clean depth) */}
          {pose.knee2 && pose.ankle2 && (
            <>
              {renderLimb(pose.hip, pose.knee2, 5.2 * limbScale, highlightThigh, 0.56, true)}
              {renderLimb(pose.knee2, pose.ankle2, 4.4 * limbScale, highlightShin, 0.52, true)}
            </>
          )}

          {/* Primary Leg */}
          {renderLimb(pose.hip, pose.knee, 6 * limbScale, highlightThigh)}
          {renderLimb(pose.knee, pose.ankle, 5 * limbScale, highlightShin)}

          {/* Contoured Athletic Torso */}
          {renderLimb(
            pose.shoulder,
            pose.hip,
            (spec.view === 'front' ? 14 : 9) * torsoScale,
            highlightTorso
          )}

          {/* Secondary Arm (dimmed slightly when overlapping side view) */}
          {pose.elbow2 && pose.hand2 && (
            <>
              {renderLimb(pose.shoulder, pose.elbow2, 4.7 * limbScale, highlightUpperArm, spec.view === 'side' ? 0.65 : 1, spec.view === 'side')}
              {renderLimb(pose.elbow2, pose.hand2, 4.1 * limbScale, highlightForearm, spec.view === 'side' ? 0.62 : 1, spec.view === 'side')}
              {renderJoint(pose.elbow2, 2.7, false)}
              {drawWeightAt(pose.hand2)}
            </>
          )}

          {/* Primary Arm */}
          {renderLimb(pose.shoulder, pose.elbow, 5.2 * limbScale, highlightUpperArm)}
          {renderLimb(pose.elbow, pose.hand, 4.4 * limbScale, highlightForearm)}

          {/* Head with subtle athletic silhouette */}
          <circle cx={pose.head.x} cy={pose.head.y} r={bodyBuild === 'heavy' ? 9.3 : bodyBuild === 'bulk' ? 8.9 : bodyBuild === 'lean' ? 7.8 : 8.3} fill={bodyStroke} />
          <circle cx={pose.head.x} cy={pose.head.y} r={5.8} fill="var(--bg-surface)" opacity={0.16} />

          {/* Anatomical Joint Caps */}
          {renderJoint(pose.shoulder, 3.8, pose.activeSegment === 'shoulders')}
          {renderJoint(pose.elbow, 3, false)}
          {renderJoint(pose.hip, 3.3, false)}
          {renderJoint(pose.knee, 3.2, false)}
          {renderJoint(pose.ankle, 2.6, false)}

          {/* Primary Weight Implement */}
          {drawWeightAt(pose.hand)}

          {/* Ankle Roller Pads for leg machines */}
          {(spec.apparatus === 'leg-extension-machine' ||
            spec.apparatus === 'seated-leg-curl-machine' ||
            spec.apparatus === 'lying-leg-curl-machine') && (
            <circle cx={pose.ankle.x} cy={pose.ankle.y} r={5.5} fill={accent} />
          )}

          {/* Keyframe Legend inside SVG corner (full view) */}
          {variant === 'full' && !spec.isIsometric && (
            <g className="pointer-events-none" opacity={0.8}>
              <circle cx={14} cy={130} r={2.2} fill="var(--bg-canvas)" stroke="var(--text-secondary)" strokeWidth={1.1} />
              <text x={20} y={132.2} fontSize="6" fill="var(--text-muted)" fontFamily="monospace">Start</text>
              <circle cx={42} cy={130} r={2.2} fill="var(--bg-canvas)" stroke={accent} strokeWidth={1.2} />
              <text x={48} y={132.2} fontSize="6" fill="var(--text-muted)" fontFamily="monospace">Peak</text>
            </g>
          )}
        </svg>

        {variant === 'full' && (
          <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--bg-canvas)]/85 border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-primary)] backdrop-blur-xs">
              <span className="font-mono-num font-bold text-[var(--accent-text)]">{phaseShort}</span>
              <span className="text-[var(--text-muted)]">·</span>
              <span className="truncate max-w-[175px]">{phaseLabel.split('·')[1]?.trim() ?? phaseLabel}</span>
            </span>
            <span className="px-2 py-1 rounded-md bg-[var(--bg-canvas)]/85 border border-[var(--border-subtle)] text-[11px] font-mono-num text-[var(--accent-text)] backdrop-blur-xs shrink-0">
              {Math.round(eased * 100)}% ROM
            </span>
          </div>
        )}
      </div>

      {/* Interactive Controls Bar (Full Variant) */}
      {variant === 'full' && (
        <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2.5">
          {/* Quick Phase Jump Buttons */}
          {!spec.isIsometric && (
            <div className="grid grid-cols-4 gap-1.5">
              {PHASE_PRESETS.map((preset) => {
                const active =
                  (preset.label === 'Start' && isStartPhase) ||
                  (preset.label === 'Drive' && !isStartPhase && !isPeakPhase && !isReturning) ||
                  (preset.label === 'Peak' && isPeakPhase) ||
                  (preset.label === 'Lower' && isReturning);
                return (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => handleSetPhase(preset.value)}
                    className={`py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Manual Phase Scrubber */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono-num text-[var(--text-muted)] w-11 shrink-0">
              Start
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => handleSetPhase(Number(e.target.value) / 100)}
              aria-label="Scrub animation phase"
              className="flex-1 h-1.5 rounded-full appearance-none bg-[var(--bg-elevated)] accent-[#a3ff12] cursor-pointer"
            />
            <span className="text-[10px] font-mono-num text-[var(--text-muted)] w-11 text-right shrink-0">
              Return
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)] hover:brightness-110 text-xs font-semibold transition-all cursor-pointer"
                aria-label={playing ? 'Pause animation' : 'Play animation'}
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{playing ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProgress(0);
                  setPlaying(true);
                  onPhaseChange?.(0);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                aria-label="Replay animation"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Replay</span>
              </button>
            </div>

            {/* Playback Speed Selector */}
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              {SPEED_OPTIONS.map((spd) => (
                <button
                  key={spd}
                  type="button"
                  onClick={() => setSpeed(spd)}
                  className={`px-2 py-1 rounded-md text-[11px] font-mono-num font-medium transition-colors cursor-pointer ${
                    speed === spd
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {spd}×
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
