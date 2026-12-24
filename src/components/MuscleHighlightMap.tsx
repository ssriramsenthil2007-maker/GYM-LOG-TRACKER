import React from 'react';
import { Exercise, ExerciseGuide } from '../types/gym';

export type MuscleZone =
  | 'chest'
  | 'front-delts'
  | 'side-delts'
  | 'rear-delts'
  | 'biceps'
  | 'triceps'
  | 'forearms'
  | 'abs'
  | 'obliques'
  | 'quads'
  | 'traps'
  | 'lats'
  | 'mid-back'
  | 'lower-back'
  | 'glutes'
  | 'hamstrings'
  | 'calves';

interface MuscleHighlightMapProps {
  exercise: Exercise;
  guide?: ExerciseGuide | null;
  compact?: boolean;
}

function mapLabelToZones(label: string): MuscleZone[] {
  const s = label.toLowerCase();
  const zones: MuscleZone[] = [];

  if (s.includes('pectoral') || s.includes('chest')) zones.push('chest');
  if (s.includes('anterior delt') || s.includes('front delt')) zones.push('front-delts');
  if (s.includes('lateral delt') || s.includes('side delt')) zones.push('side-delts');
  if (s.includes('posterior delt') || s.includes('rear delt') || s.includes('external rotator')) {
    zones.push('rear-delts');
  }
  if (s.includes('bicep') || s.includes('brachialis')) zones.push('biceps');
  if (s.includes('tricep')) zones.push('triceps');
  if (
    s.includes('forearm') ||
    s.includes('wrist') ||
    s.includes('grip') ||
    s.includes('brachioradialis') ||
    s.includes('finger') ||
    s.includes('thumb')
  ) {
    zones.push('forearms');
  }
  if (s.includes('oblique')) zones.push('obliques');
  if (
    s.includes('abdomin') ||
    s.includes('core') ||
    s.includes('rectus') ||
    s.includes('transverse')
  ) {
    zones.push('abs');
  }
  if (s.includes('trap') || s.includes('levator')) zones.push('traps');
  if (s.includes('latissimus') || s.includes('lats') || s.includes('teres')) zones.push('lats');
  if (s.includes('rhomboid') || s.includes('mid back') || s.includes('upper back')) {
    zones.push('mid-back');
  }
  if (s.includes('erector') || s.includes('lower back')) zones.push('lower-back');
  if (s.includes('glute')) zones.push('glutes');
  if (s.includes('quadricep') || s.includes('quads') || s.includes('hip flexor') || s.includes('adductor')) {
    zones.push('quads');
  }
  if (s.includes('hamstring')) zones.push('hamstrings');
  if (s.includes('calves') || s.includes('gastrocnemius') || s.includes('soleus')) {
    zones.push('calves');
  }

  // Fallback for generic "shoulder"
  if (s.includes('shoulder') && !zones.some((z) => z.includes('delt'))) {
    zones.push('front-delts', 'side-delts');
  }

  return zones;
}

function getFallbackZones(muscleGroup: string): MuscleZone[] {
  switch (muscleGroup) {
    case 'Chest':
      return ['chest'];
    case 'Back':
      return ['lats', 'mid-back'];
    case 'Shoulders':
      return ['front-delts', 'side-delts'];
    case 'Biceps':
      return ['biceps'];
    case 'Triceps':
      return ['triceps'];
    case 'Forearms':
      return ['forearms'];
    case 'Legs':
      return ['quads', 'hamstrings', 'glutes'];
    case 'Abs':
      return ['abs'];
    default:
      return [];
  }
}

export const MuscleHighlightMap: React.FC<MuscleHighlightMapProps> = ({
  exercise,
  guide,
  compact = false,
}) => {
  const primaryLabels = guide?.primaryMuscles ?? exercise.primaryMuscles ?? [];
  const secondaryLabels = guide?.secondaryMuscles ?? exercise.secondaryMuscles ?? [];

  const primarySet = new Set<MuscleZone>();
  const secondarySet = new Set<MuscleZone>();

  primaryLabels.forEach((lbl) => mapLabelToZones(lbl).forEach((z) => primarySet.add(z)));
  if (primarySet.size === 0) {
    getFallbackZones(exercise.muscleGroup).forEach((z) => primarySet.add(z));
  }

  secondaryLabels.forEach((lbl) => {
    mapLabelToZones(lbl).forEach((z) => {
      if (!primarySet.has(z)) secondarySet.add(z);
    });
  });

  const fillFor = (zone: MuscleZone) => {
    if (primarySet.has(zone)) return '#a3ff12';
    if (secondarySet.has(zone)) return '#4d8b31';
    return 'var(--bg-surface)';
  };

  const opacityFor = (zone: MuscleZone) => {
    if (primarySet.has(zone)) return 0.92;
    if (secondarySet.has(zone)) return 0.65;
    return 0.72;
  };

  const strokeFor = (zone: MuscleZone) => {
    if (primarySet.has(zone)) return '#d6ff82';
    if (secondarySet.has(zone)) return '#75b852';
    return 'var(--border-strong)';
  };

  const frontZonesActive = [
    'chest',
    'front-delts',
    'side-delts',
    'biceps',
    'forearms',
    'abs',
    'obliques',
    'quads',
  ].some((z) => primarySet.has(z as MuscleZone) || secondarySet.has(z as MuscleZone));

  const backZonesActive = [
    'traps',
    'rear-delts',
    'lats',
    'mid-back',
    'lower-back',
    'triceps',
    'glutes',
    'hamstrings',
    'calves',
  ].some((z) => primarySet.has(z as MuscleZone) || secondarySet.has(z as MuscleZone));

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] ${
        compact ? 'p-3' : 'p-4 sm:p-5'
      } space-y-3.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-text)]">
            Targeted Muscle Map
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            Muscle Group: <span className="text-[var(--text-primary)] font-medium">{exercise.muscleGroup}</span>
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#a3ff12] shrink-0" />
            Primary
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#4d8b31] shrink-0" />
            Secondary
          </span>
        </div>
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-12' : 'md:grid-cols-12'} gap-4 items-center`}>
        {/* Front & Back SVG Silhouettes */}
        <div
          className={`${
            compact ? 'sm:col-span-6' : 'md:col-span-6'
          } grid grid-cols-2 gap-3 items-center justify-items-center`}
        >
          {/* FRONT VIEW */}
          <div className="w-full max-w-[138px] text-center">
            <svg viewBox="0 0 110 215" className="w-full h-auto" role="img" aria-label="Front targeted muscles">
              {/* Head & Neck */}
              <ellipse cx={55} cy={20} rx={12} ry={14} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.3} />
              <rect x={49} y={33} width={12} height={11} rx={3} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.1} />

              {/* Traps collar */}
              <path
                d="M 41 44 L 49 38 L 61 38 L 69 44 L 62 48 L 48 48 Z"
                fill={fillFor('traps')}
                fillOpacity={opacityFor('traps')}
                stroke={strokeFor('traps')}
                strokeWidth={0.9}
              />

              {/* Front/Side Deltoids */}
              <ellipse cx={30} cy={56} rx={9} ry={10} transform="rotate(-12 30 56)" fill={fillFor(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} fillOpacity={opacityFor(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} stroke={strokeFor(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} strokeWidth={1} />
              <ellipse cx={80} cy={56} rx={9} ry={10} transform="rotate(12 80 56)" fill={fillFor(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} fillOpacity={opacityFor(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} stroke={strokeFor(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} strokeWidth={1} />

              {/* Pectorals (Chest) */}
              <path d="M 38 49 Q 54 46 54 55 L 54 69 Q 42 70 36 62 Z" fill={fillFor('chest')} fillOpacity={opacityFor('chest')} stroke={strokeFor('chest')} strokeWidth={1} />
              <path d="M 72 49 Q 56 46 56 55 L 56 69 Q 68 70 74 62 Z" fill={fillFor('chest')} fillOpacity={opacityFor('chest')} stroke={strokeFor('chest')} strokeWidth={1} />

              {/* Biceps */}
              <ellipse cx={25} cy={78} rx={6} ry={12} transform="rotate(8 25 78)" fill={fillFor('biceps')} fillOpacity={opacityFor('biceps')} stroke={strokeFor('biceps')} strokeWidth={1} />
              <ellipse cx={85} cy={78} rx={6} ry={12} transform="rotate(-8 85 78)" fill={fillFor('biceps')} fillOpacity={opacityFor('biceps')} stroke={strokeFor('biceps')} strokeWidth={1} />

              {/* Forearms */}
              <path d="M 19 92 L 29 92 L 24 118 L 16 117 Z" fill={fillFor('forearms')} fillOpacity={opacityFor('forearms')} stroke={strokeFor('forearms')} strokeWidth={0.9} />
              <path d="M 81 92 L 91 92 L 94 117 L 86 118 Z" fill={fillFor('forearms')} fillOpacity={opacityFor('forearms')} stroke={strokeFor('forearms')} strokeWidth={0.9} />

              {/* Hands */}
              <ellipse cx={19} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={91} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />

              {/* Abs (Rectus Abdominis 6-pack blocks) */}
              <rect x={46} y={71} width={8.5} height={10} rx={2.5} fill={fillFor('abs')} fillOpacity={opacityFor('abs')} stroke={strokeFor('abs')} strokeWidth={0.8} />
              <rect x={55.5} y={71} width={8.5} height={10} rx={2.5} fill={fillFor('abs')} fillOpacity={opacityFor('abs')} stroke={strokeFor('abs')} strokeWidth={0.8} />
              <rect x={46.5} y={82.5} width={8} height={9.5} rx={2.5} fill={fillFor('abs')} fillOpacity={opacityFor('abs')} stroke={strokeFor('abs')} strokeWidth={0.8} />
              <rect x={55.5} y={82.5} width={8} height={9.5} rx={2.5} fill={fillFor('abs')} fillOpacity={opacityFor('abs')} stroke={strokeFor('abs')} strokeWidth={0.8} />
              <rect x={47.5} y={93.5} width={7} height={10} rx={2.5} fill={fillFor('abs')} fillOpacity={opacityFor('abs')} stroke={strokeFor('abs')} strokeWidth={0.8} />
              <rect x={55.5} y={93.5} width={7} height={10} rx={2.5} fill={fillFor('abs')} fillOpacity={opacityFor('abs')} stroke={strokeFor('abs')} strokeWidth={0.8} />

              {/* Obliques */}
              <path d="M 37 68 L 45 71 L 45 103 L 36 98 Z" fill={fillFor('obliques')} fillOpacity={opacityFor('obliques')} stroke={strokeFor('obliques')} strokeWidth={0.9} />
              <path d="M 73 68 L 65 71 L 65 103 L 74 98 Z" fill={fillFor('obliques')} fillOpacity={opacityFor('obliques')} stroke={strokeFor('obliques')} strokeWidth={0.9} />

              {/* Pelvis / Hip */}
              <path d="M 36 105 L 74 105 L 68 119 L 55 123 L 42 119 Z" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1} />

              {/* Quads */}
              <path d="M 35 117 L 53 122 L 51 159 L 38 159 Z" fill={fillFor('quads')} fillOpacity={opacityFor('quads')} stroke={strokeFor('quads')} strokeWidth={1} />
              <path d="M 75 117 L 57 122 L 59 159 L 72 159 Z" fill={fillFor('quads')} fillOpacity={opacityFor('quads')} stroke={strokeFor('quads')} strokeWidth={1} />

              {/* Knees */}
              <ellipse cx={44.5} cy={163} rx={6.5} ry={4.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={65.5} cy={163} rx={6.5} ry={4.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />

              {/* Shins / Calves (front outline) */}
              <path d="M 39 169 L 50 169 L 47 201 L 41 201 Z" fill={fillFor('calves')} fillOpacity={primarySet.has('calves') ? 0.55 : opacityFor('calves')} stroke={strokeFor('calves')} strokeWidth={0.9} />
              <path d="M 60 169 L 71 169 L 69 201 L 63 201 Z" fill={fillFor('calves')} fillOpacity={primarySet.has('calves') ? 0.55 : opacityFor('calves')} stroke={strokeFor('calves')} strokeWidth={0.9} />

              {/* Feet */}
              <ellipse cx={43} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={67} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
            </svg>
            <p className={`mt-1 text-[10px] font-semibold tracking-wider uppercase ${frontZonesActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}`}>
              Front
            </p>
          </div>

          {/* BACK VIEW */}
          <div className="w-full max-w-[138px] text-center">
            <svg viewBox="0 0 110 215" className="w-full h-auto" role="img" aria-label="Back targeted muscles">
              {/* Head & Neck */}
              <ellipse cx={55} cy={20} rx={12} ry={14} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.3} />
              <rect x={49} y={33} width={12} height={11} rx={3} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.1} />

              {/* Upper Trapezius */}
              <path d="M 38 45 L 55 37 L 72 45 L 63 63 L 47 63 Z" fill={fillFor('traps')} fillOpacity={opacityFor('traps')} stroke={strokeFor('traps')} strokeWidth={1} />

              {/* Rear Deltoids */}
              <ellipse cx={30} cy={56} rx={9} ry={10} transform="rotate(-12 30 56)" fill={fillFor('rear-delts')} fillOpacity={opacityFor('rear-delts')} stroke={strokeFor('rear-delts')} strokeWidth={1} />
              <ellipse cx={80} cy={56} rx={9} ry={10} transform="rotate(12 80 56)" fill={fillFor('rear-delts')} fillOpacity={opacityFor('rear-delts')} stroke={strokeFor('rear-delts')} strokeWidth={1} />

              {/* Mid-Back / Rhomboids */}
              <rect x={44} y={56} width={22} height={24} rx={4} fill={fillFor('mid-back')} fillOpacity={opacityFor('mid-back')} stroke={strokeFor('mid-back')} strokeWidth={0.9} />

              {/* Lats */}
              <path d="M 35 62 L 44 62 L 45 96 L 38 90 Z" fill={fillFor('lats')} fillOpacity={opacityFor('lats')} stroke={strokeFor('lats')} strokeWidth={1} />
              <path d="M 75 62 L 66 62 L 65 96 L 72 90 Z" fill={fillFor('lats')} fillOpacity={opacityFor('lats')} stroke={strokeFor('lats')} strokeWidth={1} />

              {/* Lower Back (Erector Spinae) */}
              <path d="M 45 81 L 65 81 L 66 104 L 44 104 Z" fill={fillFor('lower-back')} fillOpacity={opacityFor('lower-back')} stroke={strokeFor('lower-back')} strokeWidth={1} />

              {/* Triceps */}
              <ellipse cx={25} cy={78} rx={6.5} ry={13} transform="rotate(8 25 78)" fill={fillFor('triceps')} fillOpacity={opacityFor('triceps')} stroke={strokeFor('triceps')} strokeWidth={1} />
              <ellipse cx={85} cy={78} rx={6.5} ry={13} transform="rotate(-8 85 78)" fill={fillFor('triceps')} fillOpacity={opacityFor('triceps')} stroke={strokeFor('triceps')} strokeWidth={1} />

              {/* Forearms */}
              <path d="M 19 92 L 29 92 L 24 118 L 16 117 Z" fill={fillFor('forearms')} fillOpacity={opacityFor('forearms')} stroke={strokeFor('forearms')} strokeWidth={0.9} />
              <path d="M 81 92 L 91 92 L 94 117 L 86 118 Z" fill={fillFor('forearms')} fillOpacity={opacityFor('forearms')} stroke={strokeFor('forearms')} strokeWidth={0.9} />

              {/* Hands */}
              <ellipse cx={19} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={91} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />

              {/* Glutes */}
              <path d="M 35 104 L 54 106 L 54 126 Q 40 129 35 117 Z" fill={fillFor('glutes')} fillOpacity={opacityFor('glutes')} stroke={strokeFor('glutes')} strokeWidth={1} />
              <path d="M 75 104 L 56 106 L 56 126 Q 70 129 75 117 Z" fill={fillFor('glutes')} fillOpacity={opacityFor('glutes')} stroke={strokeFor('glutes')} strokeWidth={1} />

              {/* Hamstrings */}
              <path d="M 36 126 L 53 128 L 51 161 L 39 161 Z" fill={fillFor('hamstrings')} fillOpacity={opacityFor('hamstrings')} stroke={strokeFor('hamstrings')} strokeWidth={1} />
              <path d="M 74 126 L 57 128 L 59 161 L 71 161 Z" fill={fillFor('hamstrings')} fillOpacity={opacityFor('hamstrings')} stroke={strokeFor('hamstrings')} strokeWidth={1} />

              {/* Calves (Gastrocnemius) */}
              <path d="M 38 164 L 51 164 L 49 186 L 45 201 L 41 201 Z" fill={fillFor('calves')} fillOpacity={opacityFor('calves')} stroke={strokeFor('calves')} strokeWidth={1} />
              <path d="M 59 164 L 72 164 L 69 201 L 65 201 L 61 186 Z" fill={fillFor('calves')} fillOpacity={opacityFor('calves')} stroke={strokeFor('calves')} strokeWidth={1} />

              {/* Feet */}
              <ellipse cx={43} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={67} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
            </svg>
            <p className={`mt-1 text-[10px] font-semibold tracking-wider uppercase ${backZonesActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}`}>
              Back
            </p>
          </div>
        </div>

        {/* Muscle Breakdown Details */}
        <div className={`${compact ? 'sm:col-span-6' : 'md:col-span-6'} space-y-3`}>
          <div>
            <p className="text-[11px] font-semibold text-[var(--accent-text)] uppercase tracking-wider mb-1">
              Primary Muscles Targeted
            </p>
            <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
              {primaryLabels.length > 0 ? primaryLabels.join(' · ') : exercise.muscleGroup}
            </p>
          </div>

          {secondaryLabels.length > 0 && (
            <div className="pt-2.5 border-t border-[var(--border-subtle)]">
              <p className="text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-1">
                Secondary Stabilizers
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {secondaryLabels.join(' · ')}
              </p>
            </div>
          )}

          <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <span className="text-[var(--text-muted)]">Movement Type</span>
            <span className="font-medium text-[var(--text-primary)]">
              {exercise.isCompound ? 'Compound (Multi-Joint)' : 'Isolation (Single-Joint)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
