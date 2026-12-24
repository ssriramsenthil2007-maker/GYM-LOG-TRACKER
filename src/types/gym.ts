export type MuscleGroup =
  | 'Chest'
  | 'Back'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Forearms'
  | 'Legs'
  | 'Abs';

export type NavSection =
  | 'home'
  | 'dashboard'
  | 'profile'
  | 'logger'
  | 'timer'
  | 'animations'
  | 'body'
  | 'legends'
  | 'achievements'
  | 'rpg-profile'
  | 'history'
  | 'weekly'
  | 'exercises'
  | 'predictions'
  | 'records'
  | 'analytics'
  | 'settings';

export type WeightUnit = 'kg' | 'lbs';
export type ThemeMode = 'dark' | 'light';
export type EffortLevel = 'easy' | 'moderate' | 'hard';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type EquipmentType =
  | 'Barbell'
  | 'Dumbbell'
  | 'Machine'
  | 'Cable'
  | 'Bodyweight'
  | 'EZ Bar'
  | 'Kettlebell'
  | 'Other';

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  equipment: EquipmentType;
  isCompound: boolean;
  isCustom?: boolean;
  defaultRepRange?: [number, number];
  difficulty?: DifficultyLevel;
  primaryMuscles?: string[];
  secondaryMuscles?: string[];
  defaultRestSeconds?: number;
  demoKey?: string;
}

export interface ExerciseGuide {
  demoKey: string;
  startPosition: string;
  movementDirection: string;
  endPosition: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  equipment: string;
  instructions: string[];
  formTips: string[];
  commonMistakes: string[];
  difficulty: DifficultyLevel;
  recommendedRestSeconds: number;
}

export interface WorkoutSet {
  id: string;
  /** Stored canonically in KG to prevent drift when switching display units. */
  weightKg: number;
  reps: number;
  completed?: boolean;
}

export interface WorkoutLog {
  id: string;
  /** ISO calendar date YYYY-MM-DD */
  date: string;
  muscleGroup: MuscleGroup;
  exerciseId: string;
  exerciseName: string;
  sets: WorkoutSet[];
  effort?: EffortLevel;
  notes?: string;
  /** Elapsed workout stopwatch duration saved with the session, in seconds. */
  durationSeconds?: number;
  createdAt: string;
  updatedAt: string;
}

export interface UserGoals {
  primaryGoal: string;
  focusLift: string;
  targetWeightKg: number | null;
}

export interface UserSettings {
  weightUnit: WeightUnit;
  weeklyWorkoutTarget: number;
  theme: ThemeMode;
  goals: UserGoals;
  defaultRestSeconds?: number;
  timerSoundEnabled?: boolean;
  exerciseRestOverrides?: Record<string, number>;
  autoShowDemoPopup?: boolean;
}

export interface PRRecordEntry {
  value: number;
  reps?: number;
  weightKg?: number;
  date: string;
  workoutId: string;
}

export interface ExercisePR {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  totalSessions: number;
  maxWeight: PRRecordEntry;
  maxReps: PRRecordEntry;
  bestE1RM: PRRecordEntry;
  maxSessionVolume: PRRecordEntry;
}

export type PRCategory = 'Max Weight' | 'Max Reps' | 'Est. 1RM' | 'Session Volume';

export interface PRBreakEvent {
  id: string;
  exerciseName: string;
  category: PRCategory;
  previousValue: number | null;
  newValue: number;
  reps?: number;
  weightKg?: number;
  date: string;
}

export type PredictionAction =
  | 'increase_weight'
  | 'add_reps'
  | 'maintain'
  | 'deload'
  | 'build_baseline';

export type TrendDirection = 'improving' | 'steady' | 'declining' | 'new';

export interface PredictionResult {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  lastDate: string;
  sessionsAnalyzed: number;
  weeksAnalyzed: number;
  currentWeightKg: number;
  currentSets: number;
  currentReps: number;
  currentE1RM: number;
  currentVolumeKg: number;
  suggestedWeightKg: number;
  suggestedSets: number;
  suggestedReps: number;
  progressPercent: number;
  action: PredictionAction;
  actionLabel: string;
  trend: TrendDirection;
  trendLabel: string;
  reason: string;
  confidence: 'High' | 'Moderate' | 'Low';
}

export interface StrengthLevelInfo {
  level: string;
  tier: number;
  totalWorkouts: number;
  nextMilestoneWorkouts: number | null;
  progressPercent: number;
  summary: string;
  score: number;
}

export interface LoggerPrefill {
  muscleGroup: MuscleGroup;
  exerciseId: string;
  weightKg?: number;
  sets?: number;
  reps?: number;
  date?: string;
  notes?: string;
}

export interface GymJournalBackup {
  version: number;
  exportedAt: string;
  workouts: WorkoutLog[];
  customExercises: Exercise[];
  settings: UserSettings;
}
