import React, { useState } from 'react';
import { Exercise, ExerciseGuide, MuscleGroup } from '../types/gym';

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
  | 'adductors'
  | 'traps'
  | 'lats'
  | 'mid-back'
  | 'lower-back'
  | 'glutes'
  | 'hamstrings'
  | 'calves';

interface MuscleGroupDetail {
  fullName: string;
  subRegions: string[];
  jointAction: string;
  weeklySets: string;
  recoveryHours: string;
  coachingNote: string;
}

const MUSCLE_GROUP_DETAILS: Record<MuscleGroup, MuscleGroupDetail> = {
  Chest: {
    fullName: 'Pectoralis Major & Minor',
    subRegions: ['Clavicular (Upper)', 'Sternal (Mid)', 'Costal (Lower)'],
    jointAction: 'Horizontal shoulder adduction & flexion',
    weeklySets: '10–18 sets/wk',
    recoveryHours: '48–72 hrs',
    coachingNote: 'Balance flat, incline, and fly patterns for complete chest thickness.',
  },
  Back: {
    fullName: 'Latissimus Dorsi, Rhomboids & Traps',
    subRegions: ['Upper/Mid Traps', 'Rhomboids', 'Lats', 'Erector Spinae'],
    jointAction: 'Shoulder extension, adduction & scapular retraction',
    weeklySets: '12–20 sets/wk',
    recoveryHours: '48–72 hrs',
    coachingNote: 'Pair vertical pulls (pulldowns/pull-ups) with horizontal rows for width and thickness.',
  },
  Shoulders: {
    fullName: 'Deltoid Complex (All 3 Heads)',
    subRegions: ['Anterior (Front)', 'Lateral (Side)', 'Posterior (Rear)'],
    jointAction: 'Shoulder flexion, abduction & horizontal extension',
    weeklySets: '10–16 sets/wk',
    recoveryHours: '48 hrs',
    coachingNote: 'Side and rear delts recover quickly and respond best to controlled higher reps.',
  },
  Biceps: {
    fullName: 'Biceps Brachii & Brachialis',
    subRegions: ['Long Head (Peak)', 'Short Head (Width)', 'Brachialis'],
    jointAction: 'Elbow flexion & forearm supination',
    weeklySets: '8–14 sets/wk',
    recoveryHours: '36–48 hrs',
    coachingNote: 'Combine stretched positions (incline/Bayesian) with stable peak curls (preacher/spider).',
  },
  Triceps: {
    fullName: 'Triceps Brachii (3 Heads)',
    subRegions: ['Long Head', 'Lateral Head', 'Medial Head'],
    jointAction: 'Elbow extension & shoulder extension',
    weeklySets: '8–14 sets/wk',
    recoveryHours: '48 hrs',
    coachingNote: 'Mix overhead extensions (long head stretch) with pushdowns and heavy close-grip presses.',
  },
  Forearms: {
    fullName: 'Wrist Flexors, Extensors & Brachioradialis',
    subRegions: ['Flexor Group (Inner)', 'Extensor Group (Outer)', 'Grip Stabilizers'],
    jointAction: 'Wrist flexion/extension & isometric grip strength',
    weeklySets: '6–12 sets/wk',
    recoveryHours: '24–48 hrs',
    coachingNote: 'Train both curling wrist work and timed heavy hangs/carries for balanced grip power.',
  },
  Legs: {
    fullName: 'Quadriceps, Hamstrings, Glutes & Calves',
    subRegions: ['Quads', 'Hamstrings', 'Glutes', 'Adductors', 'Calves'],
    jointAction: 'Knee extension/flexion, hip hinge & plantar flexion',
    weeklySets: '12–20 sets/wk',
    recoveryHours: '72–96 hrs',
    coachingNote: 'Pair a knee-dominant lift (squat/press) with a hip hinge (RDL/deadlift) every week.',
  },
  Abs: {
    fullName: 'Abdominal Wall & Deep Core',
    subRegions: ['Rectus Abdominis', 'Obliques', 'Transverse Abdominis'],
    jointAction: 'Spinal flexion, rotation & anti-extension bracing',
    weeklySets: '8–16 sets/wk',
    recoveryHours: '24–48 hrs',
    coachingNote: 'Train flexion (crunches/leg raises), rotation (twists/woodchops), and stability (plank/dead bug).',
  },
};

const ZONE_NAMES: Record<MuscleZone, string> = {
  chest: 'Pectoralis Major',
  'front-delts': 'Anterior Deltoids',
  'side-delts': 'Lateral Deltoids',
  'rear-delts': 'Posterior Deltoids',
  biceps: 'Biceps Brachii',
  triceps: 'Triceps Brachii',
  forearms: 'Forearms & Grip',
  abs: 'Rectus & Core Abs',
  obliques: 'Obliques',
  quads: 'Quadriceps',
  adductors: 'Hip Adductors',
  traps: 'Trapezius',
  lats: 'Latissimus Dorsi',
  'mid-back': 'Rhomboids / Mid Back',
  'lower-back': 'Erector Spinae',
  glutes: 'Gluteus Maximus',
  hamstrings: 'Hamstrings',
  calves: 'Calves (Gastrocnemius)',
};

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
  if (s.includes('adductor')) zones.push('adductors');
  if (s.includes('quadricep') || s.includes('quads') || s.includes('hip flexor')) {
    zones.push('quads');
  }
  if (s.includes('hamstring')) zones.push('hamstrings');
  if (s.includes('calves') || s.includes('gastrocnemius') || s.includes('soleus')) {
    zones.push('calves');
  }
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
  const [hoveredZone, setHoveredZone] = useState<MuscleZone | null>(null);
  const groupDetail = MUSCLE_GROUP_DETAILS[exercise.muscleGroup];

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

  const zoneProps = (zone: MuscleZone) => {
    const isPrimary = primarySet.has(zone);
    const isSecondary = secondarySet.has(zone);
    const isHovered = hoveredZone === zone;
    return {
      fill: isPrimary ? '#a3ff12' : isSecondary ? '#4d8b31' : 'var(--bg-surface)',
      fillOpacity: isHovered ? 1 : isPrimary ? 0.92 : isSecondary ? 0.68 : 0.72,
      stroke: isHovered ? '#ffffff' : isPrimary ? '#d6ff82' : isSecondary ? '#75b852' : 'var(--border-strong)',
      strokeWidth: isHovered ? 1.5 : 0.95,
      className: 'cursor-pointer transition-all duration-150',
      onMouseEnter: () => setHoveredZone(zone),
      onMouseLeave: () => setHoveredZone(null),
      onClick: () => setHoveredZone((z) => (z === zone ? null : zone)),
    };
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
    'adductors',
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

  const activeZoneRole = hoveredZone
    ? primarySet.has(hoveredZone)
      ? 'Primary Target'
      : secondarySet.has(hoveredZone)
      ? 'Secondary Support'
      : 'Passive'
    : null;

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } space-y-4`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-text)]">
            Detailed Muscle Group & Anatomy Map
          </p>
          <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
            {exercise.muscleGroup} · <span className="text-[var(--text-secondary)]">{groupDetail.fullName}</span>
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

      {/* Interactive Hovered Muscle Readout */}
      <div className="min-h-[28px] px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center justify-between text-[11px]">
        {hoveredZone ? (
          <>
            <span className="font-semibold text-[var(--text-primary)]">
              {ZONE_NAMES[hoveredZone]}
            </span>
            <span
              className={
                activeZoneRole === 'Primary Target'
                  ? 'font-semibold text-[var(--accent-text)]'
                  : activeZoneRole === 'Secondary Support'
                  ? 'text-emerald-400 font-medium'
                  : 'text-[var(--text-muted)]'
              }
            >
              {activeZoneRole}
            </span>
          </>
        ) : (
          <span className="text-[var(--text-muted)]">
            Hover or tap any muscle zone to inspect its exact name and role
          </span>
        )}
      </div>

      <div className={`grid grid-cols-1 ${compact ? 'sm:grid-cols-12' : 'md:grid-cols-12'} gap-5 items-start`}>
        {/* Front & Back Detailed SVG Silhouettes */}
        <div
          className={`${
            compact ? 'sm:col-span-6' : 'md:col-span-6'
          } grid grid-cols-2 gap-3 items-center justify-items-center`}
        >
          {/* FRONT VIEW */}
          <div className="w-full max-w-[144px] text-center">
            <svg viewBox="0 0 110 218" className="w-full h-auto" role="img" aria-label="Front targeted muscles">
              <ellipse cx={55} cy={20} rx={12} ry={14} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.3} />
              <rect x={49} y={33} width={12} height={11} rx={3} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.1} />

              {/* Traps */}
              <path d="M 41 44 L 49 38 L 61 38 L 69 44 L 62 48 L 48 48 Z" {...zoneProps('traps')} />

              {/* Delts */}
              <ellipse cx={30} cy={56} rx={9} ry={10.5} transform="rotate(-12 30 56)" {...zoneProps(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} />
              <ellipse cx={80} cy={56} rx={9} ry={10.5} transform="rotate(12 80 56)" {...zoneProps(primarySet.has('side-delts') ? 'side-delts' : 'front-delts')} />

              {/* Pecs */}
              <path d="M 38 49 Q 54 46 54 55 L 54 69 Q 42 70 36 62 Z" {...zoneProps('chest')} />
              <path d="M 72 49 Q 56 46 56 55 L 56 69 Q 68 70 74 62 Z" {...zoneProps('chest')} />

              {/* Biceps */}
              <ellipse cx={25} cy={78} rx={6} ry={12} transform="rotate(8 25 78)" {...zoneProps('biceps')} />
              <ellipse cx={85} cy={78} rx={6} ry={12} transform="rotate(-8 85 78)" {...zoneProps('biceps')} />

              {/* Forearms */}
              <path d="M 19 92 L 29 92 L 24 118 L 16 117 Z" {...zoneProps('forearms')} />
              <path d="M 81 92 L 91 92 L 94 117 L 86 118 Z" {...zoneProps('forearms')} />

              <ellipse cx={19} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={91} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />

              {/* Abs */}
              <rect x={46} y={71} width={8.5} height={10} rx={2.5} {...zoneProps('abs')} />
              <rect x={55.5} y={71} width={8.5} height={10} rx={2.5} {...zoneProps('abs')} />
              <rect x={46.5} y={82.5} width={8} height={9.5} rx={2.5} {...zoneProps('abs')} />
              <rect x={55.5} y={82.5} width={8} height={9.5} rx={2.5} {...zoneProps('abs')} />
              <rect x={47.5} y={93.5} width={7} height={10} rx={2.5} {...zoneProps('abs')} />
              <rect x={55.5} y={93.5} width={7} height={10} rx={2.5} {...zoneProps('abs')} />

              {/* Obliques */}
              <path d="M 37 68 L 45 71 L 45 103 L 36 98 Z" {...zoneProps('obliques')} />
              <path d="M 73 68 L 65 71 L 65 103 L 74 98 Z" {...zoneProps('obliques')} />

              {/* Hip */}
              <path d="M 36 105 L 74 105 L 68 119 L 55 123 L 42 119 Z" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1} />

              {/* Adductors (Inner Thigh) */}
              <path d="M 48 122 L 54 123 L 52 152 L 47 148 Z" {...zoneProps('adductors')} />
              <path d="M 62 122 L 56 123 L 58 152 L 63 148 Z" {...zoneProps('adductors')} />

              {/* Quads */}
              <path d="M 35 117 L 48 121 L 48 159 L 38 159 Z" {...zoneProps('quads')} />
              <path d="M 75 117 L 62 121 L 62 159 L 72 159 Z" {...zoneProps('quads')} />

              <ellipse cx={44.5} cy={163} rx={6.5} ry={4.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={65.5} cy={163} rx={6.5} ry={4.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />

              {/* Shins / Calves */}
              <path d="M 39 169 L 50 169 L 47 201 L 41 201 Z" {...zoneProps('calves')} />
              <path d="M 60 169 L 71 169 L 69 201 L 63 201 Z" {...zoneProps('calves')} />

              <ellipse cx={43} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={67} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
            </svg>
            <p className={`mt-1 text-[10px] font-semibold tracking-wider uppercase ${frontZonesActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}`}>
              Front
            </p>
          </div>

          {/* BACK VIEW */}
          <div className="w-full max-w-[144px] text-center">
            <svg viewBox="0 0 110 218" className="w-full h-auto" role="img" aria-label="Back targeted muscles">
              <ellipse cx={55} cy={20} rx={12} ry={14} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.3} />
              <rect x={49} y={33} width={12} height={11} rx={3} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={1.1} />

              <path d="M 38 45 L 55 37 L 72 45 L 63 63 L 47 63 Z" {...zoneProps('traps')} />
              <ellipse cx={30} cy={56} rx={9} ry={10.5} transform="rotate(-12 30 56)" {...zoneProps('rear-delts')} />
              <ellipse cx={80} cy={56} rx={9} ry={10.5} transform="rotate(12 80 56)" {...zoneProps('rear-delts')} />

              <rect x={44} y={56} width={22} height={24} rx={4} {...zoneProps('mid-back')} />
              <path d="M 35 62 L 44 62 L 45 96 L 38 90 Z" {...zoneProps('lats')} />
              <path d="M 75 62 L 66 62 L 65 96 L 72 90 Z" {...zoneProps('lats')} />
              <path d="M 45 81 L 65 81 L 66 104 L 44 104 Z" {...zoneProps('lower-back')} />

              <ellipse cx={25} cy={78} rx={6.5} ry={13} transform="rotate(8 25 78)" {...zoneProps('triceps')} />
              <ellipse cx={85} cy={78} rx={6.5} ry={13} transform="rotate(-8 85 78)" {...zoneProps('triceps')} />
              <path d="M 19 92 L 29 92 L 24 118 L 16 117 Z" {...zoneProps('forearms')} />
              <path d="M 81 92 L 91 92 L 94 117 L 86 118 Z" {...zoneProps('forearms')} />

              <ellipse cx={19} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={91} cy={123} rx={4} ry={5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />

              <path d="M 35 104 L 54 106 L 54 126 Q 40 129 35 117 Z" {...zoneProps('glutes')} />
              <path d="M 75 104 L 56 106 L 56 126 Q 70 129 75 117 Z" {...zoneProps('glutes')} />

              <path d="M 36 126 L 53 128 L 51 161 L 39 161 Z" {...zoneProps('hamstrings')} />
              <path d="M 74 126 L 57 128 L 59 161 L 71 161 Z" {...zoneProps('hamstrings')} />

              <path d="M 38 164 L 51 164 L 49 186 L 45 201 L 41 201 Z" {...zoneProps('calves')} />
              <path d="M 59 164 L 72 164 L 69 201 L 65 201 L 61 186 Z" {...zoneProps('calves')} />

              <ellipse cx={43} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
              <ellipse cx={67} cy={205} rx={6} ry={3.5} fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth={0.9} />
            </svg>
            <p className={`mt-1 text-[10px] font-semibold tracking-wider uppercase ${backZonesActive ? 'text-[var(--accent-text)]' : 'text-[var(--text-muted)]'}`}>
              Back
            </p>
          </div>
        </div>

        {/* Detailed Muscle Group Profile */}
        <div className={`${compact ? 'sm:col-span-6' : 'md:col-span-6'} space-y-3`}>
          <div>
            <p className="text-[11px] font-semibold text-[var(--accent-text)] uppercase tracking-wider mb-0.5">
              Primary Muscles Targeted
            </p>
            <p className="text-sm font-semibold text-[var(--text-primary)] leading-snug">
              {primaryLabels.length > 0 ? primaryLabels.join(' · ') : exercise.muscleGroup}
            </p>
          </div>

          {secondaryLabels.length > 0 && (
            <div>
              <p className="text-[11px] font-medium text-[var(--text-muted)] uppercase tracking-wider mb-0.5">
                Secondary Support
              </p>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                {secondaryLabels.join(' · ')}
              </p>
            </div>
          )}

          <div className="pt-2.5 border-t border-[var(--border-subtle)] space-y-2 text-xs">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Key Sub-Regions in {exercise.muscleGroup}
              </p>
              <p className="mt-0.5 text-[var(--text-primary)] font-medium">
                {groupDetail.subRegions.join(' · ')}
              </p>
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Biomechanical Action
              </p>
              <p className="mt-0.5 text-[var(--text-secondary)]">{groupDetail.jointAction}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <p className="text-[10px] text-[var(--text-muted)]">Weekly Target</p>
                <p className="mt-0.5 font-mono-num text-xs font-semibold text-[var(--accent-text)]">
                  {groupDetail.weeklySets}
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                <p className="text-[10px] text-[var(--text-muted)]">Recovery</p>
                <p className="mt-0.5 font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                  {groupDetail.recoveryHours}
                </p>
              </div>
            </div>

            <p className="text-[11px] text-[var(--text-secondary)] leading-relaxed pt-1">
              {groupDetail.coachingNote}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
