import {
  Exercise,
  GymJournalBackup,
  UserSettings,
  WeightUnit,
  WorkoutLog,
} from '../types/gym';
import { formatWeightValue, kgToDisplay } from './calculations';

const KEYS = {
  workouts: 'gym_journal_workouts_v1',
  customExercises: 'gym_journal_custom_exercises_v1',
  settings: 'gym_journal_settings_v1',
};

export const DEFAULT_SETTINGS: UserSettings = {
  weightUnit: 'kg',
  weeklyWorkoutTarget: 4,
  theme: 'dark',
  goals: {
    primaryGoal: 'Build consistent strength across core compound lifts.',
    focusLift: 'Bench Press',
    targetWeightKg: null,
  },
  defaultRestSeconds: 90,
  timerSoundEnabled: true,
  exerciseRestOverrides: {},
};

export function loadWorkouts(): WorkoutLog[] {
  try {
    const raw = localStorage.getItem(KEYS.workouts);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is WorkoutLog =>
        item &&
        typeof item.id === 'string' &&
        typeof item.date === 'string' &&
        typeof item.exerciseId === 'string' &&
        typeof item.exerciseName === 'string' &&
        Array.isArray(item.sets)
    );
  } catch (err) {
    console.error('Failed to load workouts from localStorage:', err);
    return [];
  }
}

export function saveWorkouts(workouts: WorkoutLog[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(KEYS.workouts, JSON.stringify(workouts));
    return { ok: true };
  } catch (err) {
    console.error('Failed to save workouts to localStorage:', err);
    return {
      ok: false,
      error:
        'Could not save workout data to browser storage. Your storage may be full — try exporting a backup.',
    };
  }
}

export function loadCustomExercises(): Exercise[] {
  try {
    const raw = localStorage.getItem(KEYS.customExercises);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Exercise =>
        item &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.muscleGroup === 'string'
    );
  } catch (err) {
    console.error('Failed to load custom exercises from localStorage:', err);
    return [];
  }
}

export function saveCustomExercises(exercises: Exercise[]): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(KEYS.customExercises, JSON.stringify(exercises));
    return { ok: true };
  } catch (err) {
    console.error('Failed to save custom exercises:', err);
    return { ok: false, error: 'Could not save custom exercise to browser storage.' };
  }
}

export function loadSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      weightUnit: parsed.weightUnit === 'lbs' ? 'lbs' : 'kg',
      weeklyWorkoutTarget:
        typeof parsed.weeklyWorkoutTarget === 'number' &&
        parsed.weeklyWorkoutTarget >= 1 &&
        parsed.weeklyWorkoutTarget <= 7
          ? parsed.weeklyWorkoutTarget
          : 4,
      theme: parsed.theme === 'light' ? 'light' : 'dark',
      goals: {
        primaryGoal:
          typeof parsed.goals?.primaryGoal === 'string'
            ? parsed.goals.primaryGoal
            : DEFAULT_SETTINGS.goals.primaryGoal,
        focusLift:
          typeof parsed.goals?.focusLift === 'string'
            ? parsed.goals.focusLift
            : DEFAULT_SETTINGS.goals.focusLift,
        targetWeightKg:
          typeof parsed.goals?.targetWeightKg === 'number' &&
          parsed.goals.targetWeightKg > 0
            ? parsed.goals.targetWeightKg
            : null,
      },
      defaultRestSeconds:
        typeof parsed.defaultRestSeconds === 'number' &&
        parsed.defaultRestSeconds >= 10 &&
        parsed.defaultRestSeconds <= 600
          ? parsed.defaultRestSeconds
          : 90,
      timerSoundEnabled:
        typeof parsed.timerSoundEnabled === 'boolean'
          ? parsed.timerSoundEnabled
          : true,
      exerciseRestOverrides:
        parsed.exerciseRestOverrides &&
        typeof parsed.exerciseRestOverrides === 'object'
          ? parsed.exerciseRestOverrides
          : {},
    };
  } catch (err) {
    console.error('Failed to load settings from localStorage:', err);
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: UserSettings): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(KEYS.settings, JSON.stringify(settings));
    return { ok: true };
  } catch (err) {
    console.error('Failed to save settings:', err);
    return { ok: false, error: 'Could not save settings to browser storage.' };
  }
}

export function clearAllStoredData(): void {
  try {
    localStorage.removeItem(KEYS.workouts);
    localStorage.removeItem(KEYS.customExercises);
    localStorage.removeItem(KEYS.settings);
  } catch (err) {
    console.error('Failed to clear localStorage:', err);
  }
}

/**
 * Checks whether an incoming workout entry is an exact duplicate of an existing
 * saved log (same date, exercise, and identical set weight/rep sequence).
 */
export function isDuplicateWorkout(
  candidate: Omit<WorkoutLog, 'id' | 'createdAt' | 'updatedAt'>,
  existing: WorkoutLog[],
  ignoreId?: string
): boolean {
  const sig = (sets: { weightKg: number; reps: number }[]) =>
    sets.map((s) => `${Math.round(s.weightKg * 100)}x${s.reps}`).join('|');

  const candidateSig = sig(candidate.sets);

  return existing.some((log) => {
    if (ignoreId && log.id === ignoreId) return false;
    return (
      log.date === candidate.date &&
      log.exerciseId === candidate.exerciseId &&
      sig(log.sets) === candidateSig
    );
  });
}

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportWorkoutsToCSV(workouts: WorkoutLog[], unit: WeightUnit): void {
  const header = [
    'Date',
    'Muscle Group',
    'Exercise',
    'Set Number',
    `Weight (${unit.toUpperCase()})`,
    'Reps',
    `Set Volume (${unit.toUpperCase()})`,
    'Effort',
    'Duration (sec)',
    'Notes',
  ];

  const rows: string[][] = [header];

  const sorted = [...workouts].sort((a, b) =>
    a.date === b.date
      ? a.createdAt.localeCompare(b.createdAt)
      : a.date.localeCompare(b.date)
  );

  for (const w of sorted) {
    w.sets.forEach((s, idx) => {
      const displayWeight = kgToDisplay(s.weightKg, unit);
      const volume = displayWeight * s.reps;
      rows.push([
        escapeCsvCell(w.date),
        escapeCsvCell(w.muscleGroup),
        escapeCsvCell(w.exerciseName),
        escapeCsvCell(idx + 1),
        escapeCsvCell(formatWeightValue(displayWeight)),
        escapeCsvCell(s.reps),
        escapeCsvCell(formatWeightValue(volume)),
        escapeCsvCell(w.effort ?? ''),
        escapeCsvCell(w.durationSeconds ?? ''),
        escapeCsvCell(w.notes ?? ''),
      ]);
    });
  }

  const csvContent = rows.map((r) => r.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `gym-journal-workouts-${stamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportBackupJSON(
  workouts: WorkoutLog[],
  customExercises: Exercise[],
  settings: UserSettings
): void {
  const payload: GymJournalBackup = {
    version: 1,
    exportedAt: new Date().toISOString(),
    workouts,
    customExercises,
    settings,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `gym-journal-backup-${stamp}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseBackupJSON(
  rawText: string
): { data?: GymJournalBackup; error?: string } {
  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || !Array.isArray(parsed.workouts)) {
      return { error: 'Invalid backup file format. Missing workouts array.' };
    }
    const validWorkouts = parsed.workouts.filter(
      (item: unknown): item is WorkoutLog =>
        Boolean(
          item &&
            typeof (item as WorkoutLog).id === 'string' &&
            typeof (item as WorkoutLog).date === 'string' &&
            typeof (item as WorkoutLog).exerciseId === 'string' &&
            typeof (item as WorkoutLog).exerciseName === 'string' &&
            Array.isArray((item as WorkoutLog).sets)
        )
    );
    const validExercises = Array.isArray(parsed.customExercises)
      ? parsed.customExercises.filter(
          (item: unknown): item is Exercise =>
            Boolean(
              item &&
                typeof (item as Exercise).id === 'string' &&
                typeof (item as Exercise).name === 'string'
            )
        )
      : [];

    return {
      data: {
        version: 1,
        exportedAt:
          typeof parsed.exportedAt === 'string'
            ? parsed.exportedAt
            : new Date().toISOString(),
        workouts: validWorkouts,
        customExercises: validExercises,
        settings: parsed.settings ?? DEFAULT_SETTINGS,
      },
    };
  } catch {
    return { error: 'Could not read JSON file. Please select a valid GYM JOURNAL backup.' };
  }
}
