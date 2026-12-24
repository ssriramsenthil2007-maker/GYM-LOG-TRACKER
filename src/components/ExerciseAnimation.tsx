import React, { useEffect, useId, useState } from 'react';
import { Play, Pause, RotateCcw, Dumbbell } from 'lucide-react';
import { EXERCISE_DEMOS, ApparatusType, FigurePose, Pt } from '../data/exerciseDemos';

interface ExerciseAnimationProps {
  demoKey?: string;
  exerciseName: string;
  muscleGroup?: string;
  variant?: 'full' | 'thumbnail';
  className?: string;
}

const SPEED_OPTIONS = [0.5, 1, 1.5] as const;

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

function renderApparatus(apparatus: ApparatusType, hand: Pt) {
  const frameStroke = 'var(--text-secondary)';
  const padFill = 'var(--bg-surface)';
  const padBorder = 'var(--border-strong)';

  switch (apparatus) {
    case 'flat-bench-barbell':
    case 'flat-bench-db':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1={74} y1={91} x2={74} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={122} y1={91} x2={122} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={66} y1={119} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.6} strokeWidth={3} />
          <line x1={114} y1={119} x2={130} y2={119} stroke={frameStroke} strokeOpacity={0.6} strokeWidth={3} />
          <rect x={54} y={84} width={82} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          {apparatus === 'flat-bench-barbell' && (
            <>
              <line x1={96} y1={119} x2={96} y2={30} stroke={frameStroke} strokeOpacity={0.18} strokeWidth={2.5} />
              <line x1={92} y1={60} x2={100} y2={60} stroke={frameStroke} strokeOpacity={0.28} strokeWidth={2} />
            </>
          )}
        </g>
      );
    case 'incline-bench-barbell':
    case 'incline-bench-db':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1={82} y1={78} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={124} y1={94} x2={124} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={58} y1={58} x2={106} y2={92} stroke={padBorder} strokeWidth={8} />
          <line x1={58} y1={58} x2={106} y2={92} stroke={padFill} strokeWidth={4.5} />
          <line x1={106} y1={92} x2={134} y2={94} stroke={padBorder} strokeWidth={7} />
          <line x1={106} y1={92} x2={134} y2={94} stroke={padFill} strokeWidth={4} />
        </g>
      );
    case 'decline-bench-barbell':
    case 'decline-bench-abs':
      return (
        <g strokeLinecap="round" strokeLinejoin="round">
          <line x1={76} y1={96} x2={76} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={134} y1={78} x2={134} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={54} y1={102} x2={128} y2={78} stroke={padBorder} strokeWidth={8} />
          <line x1={54} y1={102} x2={128} y2={78} stroke={padFill} strokeWidth={4.5} />
          <line x1={128} y1={78} x2={156} y2={70} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={3.5} />
          <circle cx={154} cy={70} r={4} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
        </g>
      );
    case 'upright-bench-db':
      return (
        <g strokeLinecap="round">
          <line x1={96} y1={90} x2={96} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <rect x={80} y={40} width={8} height={50} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <rect x={80} y={85} width={38} height={7} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
        </g>
      );
    case 'chest-machine':
      return (
        <g strokeLinecap="round">
          <rect x={54} y={38} width={9} height={81} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <rect x={56} y={88} width={42} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={74} y1={96} x2={74} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <rect x={136} y={30} width={18} height={88} rx={3} fill="none" stroke={frameStroke} strokeOpacity={0.25} strokeWidth={2} />
          {[56, 66, 76, 86, 96].map((y) => (
            <rect key={y} x={139} y={y} width={12} height={5} rx={1} fill={frameStroke} fillOpacity={0.28} />
          ))}
        </g>
      );
    case 'dual-cable-chest':
      return (
        <g strokeLinecap="round">
          <rect x={18} y={16} width={10} height={103} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <rect x={172} y={16} width={10} height={103} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <circle cx={24} cy={52} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.5} />
          <circle cx={176} cy={52} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.5} />
        </g>
      );
    case 'pec-deck':
      return (
        <g strokeLinecap="round">
          <rect x={85} y={40} width={30} height={50} rx={5} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={100} y1={90} x2={100} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'dip-bars':
      return (
        <g strokeLinecap="round">
          <line x1={64} y1={72} x2={108} y2={72} stroke={frameStroke} strokeOpacity={0.65} strokeWidth={4.5} />
          <line x1={72} y1={72} x2={72} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={102} y1={72} x2={102} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'bench-dip':
      return (
        <g strokeLinecap="round">
          <rect x={38} y={78} width={42} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={48} y1={86} x2={48} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={70} y1={86} x2={70} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'pullup-bar':
      return (
        <g strokeLinecap="round">
          <line x1={48} y1={16} x2={152} y2={16} stroke={frameStroke} strokeOpacity={0.75} strokeWidth={5} />
          <line x1={52} y1={16} x2={52} y2={119} stroke={frameStroke} strokeOpacity={0.28} strokeWidth={3} />
          <line x1={148} y1={16} x2={148} y2={119} stroke={frameStroke} strokeOpacity={0.28} strokeWidth={3} />
        </g>
      );
    case 'lat-pulldown':
      return (
        <g strokeLinecap="round">
          <line x1={62} y1={12} x2={138} y2={12} stroke={frameStroke} strokeOpacity={0.6} strokeWidth={4} />
          <circle cx={100} cy={12} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.5} />
          <rect x={76} y={90} width={48} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={100} y1={98} x2={100} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'seated-cable-row':
      return (
        <g strokeLinecap="round">
          <rect x={54} y={94} width={44} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <rect x={166} y={28} width={14} height={91} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <circle cx={172} cy={68} r={4.5} fill={padFill} stroke="var(--chart-line)" strokeWidth={1.5} />
          <line x1={152} y1={92} x2={152} y2={119} stroke={frameStroke} strokeOpacity={0.55} strokeWidth={4} />
        </g>
      );
    case 'bench-db-row':
      return (
        <g strokeLinecap="round">
          <rect x={64} y={80} width={76} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={78} y1={88} x2={78} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={130} y1={88} x2={130} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'tbar-row':
      return (
        <g strokeLinecap="round">
          <line x1={152} y1={115} x2={hand.x} y2={hand.y} stroke={frameStroke} strokeOpacity={0.65} strokeWidth={3.5} />
          <circle cx={152} cy={115} r={5} fill={padFill} stroke={padBorder} strokeWidth={2} />
        </g>
      );
    case 'high-cable-front':
    case 'cable-crunch':
    case 'cable-woodchop':
      return (
        <g strokeLinecap="round">
          <rect x={158} y={10} width={12} height={109} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          {[56, 66, 76, 86, 96].map((y) => (
            <rect key={y} x={160} y={y} width={8} height={4.5} rx={1} fill={frameStroke} fillOpacity={0.28} />
          ))}
        </g>
      );
    case 'low-cable-front':
      return (
        <g strokeLinecap="round">
          <rect x={158} y={32} width={12} height={87} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          {[68, 78, 88, 98].map((y) => (
            <rect key={y} x={160} y={y} width={8} height={4.5} rx={1} fill={frameStroke} fillOpacity={0.28} />
          ))}
        </g>
      );
    case 'machine-row':
      return (
        <g strokeLinecap="round">
          <line x1={106} y1={42} x2={100} y2={84} stroke={padBorder} strokeWidth={8} />
          <line x1={106} y1={42} x2={100} y2={84} stroke={padFill} strokeWidth={4.5} />
          <rect x={64} y={86} width={36} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={82} y1={94} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'preacher-bench':
      return (
        <g strokeLinecap="round">
          <line x1={96} y1={52} x2={124} y2={80} stroke={padBorder} strokeWidth={8} />
          <line x1={96} y1={52} x2={124} y2={80} stroke={padFill} strokeWidth={4.5} />
          <rect x={64} y={86} width={30} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={104} y1={68} x2={104} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'seated-conc-curl':
    case 'seated-wrist':
      return (
        <g strokeLinecap="round">
          <rect x={58} y={86} width={44} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={74} y1={94} x2={74} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'squat-rack':
      return (
        <g strokeLinecap="round">
          <line x1={66} y1={14} x2={66} y2={119} stroke={frameStroke} strokeOpacity={0.35} strokeWidth={3} />
          <line x1={126} y1={14} x2={126} y2={119} stroke={frameStroke} strokeOpacity={0.35} strokeWidth={3} />
          <line x1={62} y1={42} x2={70} y2={42} stroke={frameStroke} strokeOpacity={0.45} strokeWidth={3} />
        </g>
      );
    case 'leg-press-sled':
      return (
        <g strokeLinecap="round">
          <line x1={44} y1={58} x2={74} y2={98} stroke={padBorder} strokeWidth={8} />
          <line x1={44} y1={58} x2={74} y2={98} stroke={padFill} strokeWidth={4.5} />
          <line x1={74} y1={98} x2={104} y2={100} stroke={padBorder} strokeWidth={7} />
          <line x1={74} y1={98} x2={104} y2={100} stroke={padFill} strokeWidth={4} />
          <line x1={100} y1={98} x2={164} y2={34} stroke={frameStroke} strokeOpacity={0.28} strokeWidth={2.5} strokeDasharray="4 4" />
        </g>
      );
    case 'leg-extension-machine':
    case 'seated-leg-curl-machine':
      return (
        <g strokeLinecap="round">
          <rect x={57} y={40} width={9} height={50} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <rect x={60} y={84} width={56} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={82} y1={92} x2={82} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'lying-leg-curl-machine':
      return (
        <g strokeLinecap="round">
          <rect x={50} y={82} width={84} height={8} rx={3} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
          <line x1={70} y1={90} x2={70} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
          <line x1={116} y1={90} x2={116} y2={119} stroke={frameStroke} strokeOpacity={0.5} strokeWidth={3.5} />
        </g>
      );
    case 'calf-step':
      return (
        <rect x={78} y={113} width={38} height={8} rx={2.5} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
      );
    case 'hip-thrust-bench':
      return (
        <rect x={42} y={76} width={36} height={43} rx={4} fill={padFill} stroke={padBorder} strokeWidth={1.5} />
      );
    case 'floor-mat':
    case 'floor-pushup':
      return (
        <rect x={28} y={116} width={144} height={4} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1} />
      );
    case 'ab-wheel':
      return (
        <g>
          <rect x={28} y={116} width={144} height={4} rx={2} fill={padFill} stroke={padBorder} strokeWidth={1} />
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
}) => {
  const uid = useId().replace(/:/g, '');
  const spec = demoKey ? EXERCISE_DEMOS[demoKey] : undefined;
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<number>(1);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!spec || !playing) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    let rafId = 0;
    const baseMs = spec.isIsometric ? 2800 : 2400;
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
          variant === 'thumbnail' ? 'h-24 w-full p-2' : 'h-64 sm:h-72 w-full p-6'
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
  const isReturning = progress > 0.5;
  const phaseLabel = spec.isIsometric
    ? 'Isometric Hold'
    : isReturning
    ? `Lower → ${spec.startLabel}`
    : `Drive → ${spec.endLabel}`;

  // Dynamic contraction intensity glow
  const glowOpacity = spec.isIsometric ? 0.25 + 0.12 * eased : 0.14 + 0.28 * eased;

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

  // Choose focal coordinate for the target muscle engagement halo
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

  const renderLimb = (a: Pt, b: Pt, width: number, active: boolean, opacity = 1) => (
    <g opacity={opacity} strokeLinecap="round">
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={active ? accent : bodyShell}
        strokeOpacity={active ? 0.32 + eased * 0.25 : 0.75}
        strokeWidth={width + 4}
      />
      <line
        x1={a.x}
        y1={a.y}
        x2={b.x}
        y2={b.y}
        stroke={active ? accent : bodyStroke}
        strokeWidth={width}
      />
    </g>
  );

  const renderJoint = (pt: Pt, r: number, active = false) => (
    <g>
      <circle cx={pt.x} cy={pt.y} r={r} fill={active ? accent : bodyStroke} />
      <circle cx={pt.x} cy={pt.y} r={Math.max(1.2, r * 0.45)} fill="var(--bg-canvas)" />
    </g>
  );

  const drawWeightAt = (pt: Pt) => {
    if (spec.weightType === 'bodyweight' || spec.weightType === 'cable') return null;
    if (spec.weightType === 'barbell') {
      return spec.view === 'front' ? (
        <g>
          <line x1={54} y1={pt.y} x2={146} y2={pt.y} stroke="var(--text-secondary)" strokeWidth={3} strokeLinecap="round" />
          <rect x={48} y={pt.y - 11} width={6} height={22} rx={2} fill={accent} />
          <rect x={55} y={pt.y - 8} width={4} height={16} rx={1} fill="var(--text-primary)" fillOpacity={0.8} />
          <rect x={146} y={pt.y - 11} width={6} height={22} rx={2} fill={accent} />
          <rect x={141} y={pt.y - 8} width={4} height={16} rx={1} fill="var(--text-primary)" fillOpacity={0.8} />
        </g>
      ) : (
        <g>
          <circle cx={pt.x} cy={pt.y} r={10.5} fill="var(--bg-surface)" stroke={accent} strokeWidth={2.5} />
          <circle cx={pt.x} cy={pt.y} r={6.5} fill="none" stroke="var(--text-secondary)" strokeOpacity={0.45} strokeWidth={1.2} />
          <circle cx={pt.x} cy={pt.y} r={2.8} fill={accent} />
        </g>
      );
    }
    if (spec.weightType === 'dumbbell') {
      return (
        <g>
          <line x1={pt.x - 8} y1={pt.y} x2={pt.x + 8} y2={pt.y} stroke="var(--text-primary)" strokeWidth={2.5} strokeLinecap="round" />
          <rect x={pt.x - 12} y={pt.y - 6} width={5} height={12} rx={1.5} fill={accent} />
          <rect x={pt.x + 7} y={pt.y - 6} width={5} height={12} rx={1.5} fill={accent} />
        </g>
      );
    }
    if (spec.weightType === 'plate') {
      return (
        <g>
          <circle cx={pt.x} cy={pt.y} r={8.5} fill="var(--bg-surface)" stroke={accent} strokeWidth={2.5} />
          <circle cx={pt.x} cy={pt.y} r={2.5} fill={accent} />
        </g>
      );
    }
    if (spec.weightType === 'machine') {
      return <circle cx={pt.x} cy={pt.y} r={5} fill={accent} />;
    }
    return null;
  };

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] overflow-hidden flex flex-col ${className}`}
    >
      {/* Enhanced Animation Stage */}
      <div
        className={`relative w-full flex items-center justify-center overflow-hidden ${
          variant === 'thumbnail' ? 'h-24' : 'h-64 sm:h-76'
        }`}
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(163, 255, 18, 0.08), transparent 68%)',
        }}
      >
        <svg
          viewBox="0 0 200 132"
          className={`w-full h-full select-none ${variant === 'full' ? 'max-w-[460px]' : ''}`}
          role="img"
          aria-label={`Animated demonstration of ${exerciseName}`}
        >
          <defs>
            <pattern id={`grid-${uid}`} width="20" height="20" patternUnits="userSpaceOnUse">
              <path
                d="M 20 0 L 0 0 0 20"
                fill="none"
                stroke="var(--border-subtle)"
                strokeWidth="0.6"
                strokeOpacity="0.65"
              />
            </pattern>
            <radialGradient id={`glow-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--chart-line)" stopOpacity="0.85" />
              <stop offset="100%" stopColor="var(--chart-line)" stopOpacity="0" />
            </radialGradient>
            <marker
              id={`arrow-${uid}`}
              viewBox="0 0 10 10"
              refX="7"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={accent} fillOpacity={0.85} />
            </marker>
          </defs>

          {/* Architectural Grid Backdrop */}
          <rect x={0} y={0} width={200} height={132} fill={`url(#grid-${uid})`} />

          {/* Floor Line */}
          <line
            x1={12}
            y1={120}
            x2={188}
            y2={120}
            stroke="var(--border-strong)"
            strokeWidth={1.2}
          />

          {/* Faint Ghost Start-Position Silhouette (only on full stage for movement clarity) */}
          {variant === 'full' && !spec.isIsometric && (
            <g stroke="var(--text-muted)" strokeOpacity={0.18} strokeLinecap="round" fill="none">
              <line x1={spec.start.shoulder.x} y1={spec.start.shoulder.y} x2={spec.start.hip.x} y2={spec.start.hip.y} strokeWidth={7} />
              <line x1={spec.start.shoulder.x} y1={spec.start.shoulder.y} x2={spec.start.elbow.x} y2={spec.start.elbow.y} strokeWidth={4} />
              <line x1={spec.start.elbow.x} y1={spec.start.elbow.y} x2={spec.start.hand.x} y2={spec.start.hand.y} strokeWidth={3.5} />
              <line x1={spec.start.hip.x} y1={spec.start.hip.y} x2={spec.start.knee.x} y2={spec.start.knee.y} strokeWidth={4.5} />
              <line x1={spec.start.knee.x} y1={spec.start.knee.y} x2={spec.start.ankle.x} y2={spec.start.ankle.y} strokeWidth={4} />
            </g>
          )}

          {/* Equipment / Apparatus */}
          {renderApparatus(spec.apparatus, pose.hand)}

          {/* Cable Lines */}
          {spec.cableAnchor && (
            <line
              x1={spec.cableAnchor.x}
              y1={spec.cableAnchor.y}
              x2={pose.hand.x}
              y2={pose.hand.y}
              stroke={accent}
              strokeWidth={1.8}
              strokeDasharray="3 2"
              strokeOpacity={0.85}
            />
          )}
          {spec.cableAnchor2 && pose.hand2 && (
            <line
              x1={spec.cableAnchor2.x}
              y1={spec.cableAnchor2.y}
              x2={pose.hand2.x}
              y2={pose.hand2.y}
              stroke={accent}
              strokeWidth={1.8}
              strokeDasharray="3 2"
              strokeOpacity={0.85}
            />
          )}

          {/* Dynamic Target Muscle Engagement Halo */}
          <circle
            cx={muscleFocal.x}
            cy={muscleFocal.y}
            r={variant === 'full' ? 22 : 16}
            fill={`url(#glow-${uid})`}
            opacity={glowOpacity}
          />

          {/* Motion Direction Arrow */}
          {spec.motionArrow && !spec.isIsometric && (
            <line
              x1={spec.motionArrow.from.x}
              y1={spec.motionArrow.from.y}
              x2={spec.motionArrow.to.x}
              y2={spec.motionArrow.to.y}
              stroke={accent}
              strokeWidth={1.8}
              strokeOpacity={0.65}
              strokeDasharray="3 2.5"
              markerEnd={`url(#arrow-${uid})`}
            />
          )}

          {/* Secondary Back Leg */}
          {pose.knee2 && pose.ankle2 && (
            <>
              {renderLimb(pose.hip, pose.knee2, 5.2, highlightThigh, 0.72)}
              {renderLimb(pose.knee2, pose.ankle2, 4.4, highlightShin, 0.68)}
            </>
          )}

          {/* Primary Leg */}
          {renderLimb(pose.hip, pose.knee, 5.8, highlightThigh)}
          {renderLimb(pose.knee, pose.ankle, 4.8, highlightShin)}

          {/* Contoured Athletic Torso */}
          {renderLimb(
            pose.shoulder,
            pose.hip,
            spec.view === 'front' ? 13 : 8.5,
            highlightTorso
          )}

          {/* Secondary Arm */}
          {pose.elbow2 && pose.hand2 && (
            <>
              {renderLimb(pose.shoulder, pose.elbow2, 4.6, highlightUpperArm)}
              {renderLimb(pose.elbow2, pose.hand2, 4, highlightForearm)}
              {renderJoint(pose.elbow2, 2.8, false)}
              {drawWeightAt(pose.hand2)}
            </>
          )}

          {/* Primary Arm */}
          {renderLimb(pose.shoulder, pose.elbow, 5, highlightUpperArm)}
          {renderLimb(pose.elbow, pose.hand, 4.2, highlightForearm)}

          {/* Head with subtle athletic silhouette */}
          <circle cx={pose.head.x} cy={pose.head.y} r={8} fill={bodyStroke} />
          <circle cx={pose.head.x} cy={pose.head.y} r={5.8} fill="var(--bg-surface)" opacity={0.14} />

          {/* Anatomical Joint Caps */}
          {renderJoint(pose.shoulder, 3.6, pose.activeSegment === 'shoulders')}
          {renderJoint(pose.elbow, 2.9, false)}
          {renderJoint(pose.hip, 3.2, false)}
          {renderJoint(pose.knee, 3.1, false)}
          {renderJoint(pose.ankle, 2.5, false)}

          {/* Primary Weight Implement */}
          {drawWeightAt(pose.hand)}

          {/* Ankle Roller Pads for leg machines */}
          {(spec.apparatus === 'leg-extension-machine' ||
            spec.apparatus === 'seated-leg-curl-machine' ||
            spec.apparatus === 'lying-leg-curl-machine') && (
            <circle cx={pose.ankle.x} cy={pose.ankle.y} r={5.5} fill={accent} />
          )}
        </svg>

        {variant === 'full' && (
          <div className="pointer-events-none absolute top-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-mono-num text-[var(--text-muted)]">
            <span>{phaseLabel}</span>
            <span>{Math.round(eased * 100)}% ROM</span>
          </div>
        )}
      </div>

      {/* Interactive Controls Bar (Full Variant) */}
      {variant === 'full' && (
        <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-2.5">
          {/* Manual Phase Scrubber */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-mono-num text-[var(--text-muted)] w-12 shrink-0">
              Start
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(progress * 100)}
              onChange={(e) => {
                setPlaying(false);
                setProgress(Number(e.target.value) / 100);
              }}
              aria-label="Scrub animation phase"
              className="flex-1 h-1.5 rounded-full appearance-none bg-[var(--bg-elevated)] accent-[#a3ff12] cursor-pointer"
            />
            <span className="text-[10px] font-mono-num text-[var(--text-muted)] w-12 text-right shrink-0">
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
