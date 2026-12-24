export type StrengthRankId =
  | 'rookie'
  | 'fighter'
  | 'warrior'
  | 'gladiator'
  | 'champion'
  | 'titan';

export interface StrengthRankMeta {
  id: StrengthRankId;
  title: string;
  tierLabel: string;
  minScore: number;
  maxScore: number;
  tagline: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
}

export const STRENGTH_RANKS: StrengthRankMeta[] = [
  {
    id: 'rookie',
    title: 'Rookie',
    tierLabel: 'Foundation',
    minScore: 0,
    maxScore: 19,
    tagline: 'First Steps Under Iron',
    description: 'Building movement quality, neural coordination, and consistent weekly gym habits.',
    primaryColor: '#94a3b8',
    secondaryColor: '#cbd5e1',
    glowColor: 'rgba(148, 163, 184, 0.35)',
  },
  {
    id: 'fighter',
    title: 'Fighter',
    tierLabel: 'Novice',
    minScore: 20,
    maxScore: 39,
    tagline: 'Forging Real Strength',
    description: 'Consistent progressive overload across compound lifts with growing work capacity.',
    primaryColor: '#38bdf8',
    secondaryColor: '#7dd3fc',
    glowColor: 'rgba(56, 189, 248, 0.42)',
  },
  {
    id: 'warrior',
    title: 'Warrior',
    tierLabel: 'Intermediate',
    minScore: 40,
    maxScore: 59,
    tagline: 'Battle-Tested Lifter',
    description: 'Solid working weights, disciplined rep execution, and measurable strength across all groups.',
    primaryColor: '#a3ff12',
    secondaryColor: '#d9ff70',
    glowColor: 'rgba(163, 255, 18, 0.48)',
  },
  {
    id: 'gladiator',
    title: 'Gladiator',
    tierLabel: 'Advanced',
    minScore: 60,
    maxScore: 74,
    tagline: 'Arena Contender',
    description: 'Commanding barbell ratios, dense muscular control, and high recovery efficiency.',
    primaryColor: '#f59e0b',
    secondaryColor: '#fcd34d',
    glowColor: 'rgba(245, 158, 11, 0.48)',
  },
  {
    id: 'champion',
    title: 'Champion',
    tierLabel: 'Master',
    minScore: 75,
    maxScore: 89,
    tagline: 'Apex Conditioning',
    description: 'Dominant relative and absolute strength that sets the standard on every lift.',
    primaryColor: '#f43f5e',
    secondaryColor: '#fda4af',
    glowColor: 'rgba(244, 63, 94, 0.50)',
  },
  {
    id: 'titan',
    title: 'Titan',
    tierLabel: 'Elite',
    minScore: 90,
    maxScore: 100,
    tagline: 'Mythic Iron Power',
    description: 'Peak lifetime strength output. Unmatched discipline, leverage mastery, and consistency.',
    primaryColor: '#c084fc',
    secondaryColor: '#a3ff12',
    glowColor: 'rgba(192, 132, 252, 0.56)',
  },
];

export function getRankForScore(score: number): StrengthRankMeta {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(score) ? score : 0));
  for (let i = STRENGTH_RANKS.length - 1; i >= 0; i--) {
    if (clamped >= STRENGTH_RANKS[i].minScore) {
      return STRENGTH_RANKS[i];
    }
  }
  return STRENGTH_RANKS[0];
}

export function getNextRank(current: StrengthRankMeta): StrengthRankMeta | null {
  const idx = STRENGTH_RANKS.findIndex((r) => r.id === current.id);
  if (idx < 0 || idx === STRENGTH_RANKS.length - 1) return null;
  return STRENGTH_RANKS[idx + 1];
}

export function getRankForDivisionTier(tierKey: string): StrengthRankMeta {
  switch (tierKey) {
    case 'beginner':
      return STRENGTH_RANKS[0]; // Rookie
    case 'novice':
      return STRENGTH_RANKS[1]; // Fighter
    case 'intermediate':
      return STRENGTH_RANKS[2]; // Warrior
    case 'advanced':
      return STRENGTH_RANKS[3]; // Gladiator
    case 'elite':
      return STRENGTH_RANKS[5]; // Titan
    default:
      return STRENGTH_RANKS[0];
  }
}
