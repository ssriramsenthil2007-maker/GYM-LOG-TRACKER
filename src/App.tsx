/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import {
  Exercise,
  GymJournalBackup,
  LoggerPrefill,
  NavSection,
  PRBreakEvent,
  PredictionResult,
  UserSettings,
  WorkoutLog,
} from './types/gym';
import { PREDEFINED_EXERCISES } from './data/exercises';
import {
  clearAllStoredData,
  DEFAULT_SETTINGS,
  exportBackupJSON,
  exportWorkoutsToCSV,
  isDuplicateWorkout,
  loadCustomExercises,
  loadSettings,
  loadWorkouts,
  saveCustomExercises,
  saveSettings,
  saveWorkouts,
} from './utils/storage';
import {
  calculatePersonalRecords,
  detectBrokenPRs,
  generatePredictions,
} from './utils/calculations';
import { Layout } from './components/Layout';
import { ConfirmModal } from './components/ConfirmModal';
import { PRToast } from './components/PRToast';
import { TimerProvider } from './components/TimerProvider';
import { FloatingTimerBar } from './components/FloatingTimerBar';
import { ExerciseDetailModal } from './components/ExerciseDetailModal';
import { DashboardView } from './components/views/DashboardView';
import { WorkoutLoggerView } from './components/views/WorkoutLoggerView';
import { TimerView } from './components/views/TimerView';
import { AnimationsView } from './components/views/AnimationsView';
import { HistoryView } from './components/views/HistoryView';
import { WeeklyProgressView } from './components/views/WeeklyProgressView';
import { ExerciseLibraryView } from './components/views/ExerciseLibraryView';
import { PredictionsView } from './components/views/PredictionsView';
import { PersonalRecordsView } from './components/views/PersonalRecordsView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { SettingsView } from './components/views/SettingsView';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [workouts, setWorkouts] = useState<WorkoutLog[]>(() => loadWorkouts());
  const [customExercises, setCustomExercises] = useState<Exercise[]>(() =>
    loadCustomExercises()
  );
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());

  const [editingWorkout, setEditingWorkout] = useState<WorkoutLog | null>(null);
  const [loggerPrefill, setLoggerPrefill] = useState<LoggerPrefill | null>(null);
  const [prToastEvents, setPrToastEvents] = useState<PRBreakEvent[]>([]);
  const [viewingExercise, setViewingExercise] = useState<Exercise | null>(null);

  // In-app confirmation dialogs
  const [pendingDeleteWorkout, setPendingDeleteWorkout] =
    useState<WorkoutLog | null>(null);
  const [pendingDeleteExercise, setPendingDeleteExercise] =
    useState<Exercise | null>(null);
  const [confirmClearAllOpen, setConfirmClearAllOpen] = useState(false);

  const [storageError, setStorageError] = useState<string | null>(null);

  // Apply Dark / Light theme on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist changes to localStorage
  useEffect(() => {
    const res = saveWorkouts(workouts);
    if (!res.ok) setStorageError(res.error ?? 'Storage error.');
  }, [workouts]);

  useEffect(() => {
    const res = saveCustomExercises(customExercises);
    if (!res.ok) setStorageError(res.error ?? 'Storage error.');
  }, [customExercises]);

  useEffect(() => {
    const res = saveSettings(settings);
    if (!res.ok) setStorageError(res.error ?? 'Storage error.');
  }, [settings]);

  const allExercises = useMemo(
    () => [...PREDEFINED_EXERCISES, ...customExercises],
    [customExercises]
  );

  const personalRecords = useMemo(
    () => calculatePersonalRecords(workouts),
    [workouts]
  );

  const predictions = useMemo(
    () => generatePredictions(workouts, allExercises, settings.weightUnit),
    [workouts, allExercises, settings.weightUnit]
  );

  const handleSaveWorkout = (
    payload: Omit<WorkoutLog, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ): { ok: boolean; error?: string } => {
    if (isDuplicateWorkout(payload, workouts, editingId)) {
      return {
        ok: false,
        error:
          'An identical workout entry for this exercise and date already exists. Adjust a set or edit the existing entry in Workout History.',
      };
    }

    const now = new Date().toISOString();

    if (editingId) {
      const existing = workouts.find((w) => w.id === editingId);
      if (!existing) {
        return { ok: false, error: 'The workout you tried to edit no longer exists.' };
      }
      const updatedLog: WorkoutLog = {
        ...payload,
        id: editingId,
        createdAt: existing.createdAt,
        updatedAt: now,
      };
      const brokenPRs = detectBrokenPRs(updatedLog, workouts);
      setWorkouts((prev) =>
        prev.map((w) => (w.id === editingId ? updatedLog : w))
      );
      setEditingWorkout(null);
      setLoggerPrefill(null);
      if (brokenPRs.length > 0) {
        setPrToastEvents(brokenPRs);
      }
      return { ok: true };
    }

    const newLog: WorkoutLog = {
      ...payload,
      id: `wk-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: now,
      updatedAt: now,
    };

    const brokenPRs = detectBrokenPRs(newLog, workouts);
    setWorkouts((prev) => [newLog, ...prev]);
    setLoggerPrefill(null);

    if (brokenPRs.length > 0) {
      setPrToastEvents(brokenPRs);
    }

    return { ok: true };
  };

  const handleCreateCustomExercise = (
    exercise: Omit<Exercise, 'id' | 'isCustom'>
  ): Exercise => {
    const created: Exercise = {
      ...exercise,
      id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      isCustom: true,
    };
    setCustomExercises((prev) => [...prev, created]);
    return created;
  };

  const handleUpdateRestOverride = (exerciseId: string, seconds: number) => {
    setSettings((prev) => ({
      ...prev,
      exerciseRestOverrides: {
        ...(prev.exerciseRestOverrides ?? {}),
        [exerciseId]: seconds,
      },
    }));
  };

  const handleEditWorkout = (workout: WorkoutLog) => {
    setLoggerPrefill(null);
    setEditingWorkout(workout);
    setActiveSection('logger');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApplyPrediction = (pred: PredictionResult) => {
    setEditingWorkout(null);
    setLoggerPrefill({
      muscleGroup: pred.muscleGroup,
      exerciseId: pred.exerciseId,
      weightKg: pred.suggestedWeightKg,
      sets: pred.suggestedSets,
      reps: pred.suggestedReps,
    });
    setActiveSection('logger');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickLogExercise = (exercise: Exercise) => {
    setEditingWorkout(null);
    setLoggerPrefill({
      muscleGroup: exercise.muscleGroup,
      exerciseId: exercise.id,
    });
    setActiveSection('logger');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectSection = (section: NavSection) => {
    if (section !== 'logger') {
      setEditingWorkout(null);
      setLoggerPrefill(null);
    }
    setActiveSection(section);
  };

  const handleImportBackup = (backup: GymJournalBackup) => {
    const existingIds = new Set(workouts.map((w) => w.id));
    const mergedWorkouts = [
      ...workouts,
      ...backup.workouts.filter((w) => !existingIds.has(w.id)),
    ];
    const existingExIds = new Set(customExercises.map((e) => e.id));
    const mergedExercises = [
      ...customExercises,
      ...backup.customExercises.filter((e) => !existingExIds.has(e.id)),
    ];
    setWorkouts(mergedWorkouts);
    setCustomExercises(mergedExercises);
    if (backup.settings) {
      setSettings((prev) => ({
        ...prev,
        ...backup.settings,
        goals: { ...prev.goals, ...(backup.settings.goals ?? {}) },
      }));
    }
  };

  const handleConfirmClearAll = () => {
    clearAllStoredData();
    setWorkouts([]);
    setCustomExercises([]);
    setSettings(DEFAULT_SETTINGS);
    setEditingWorkout(null);
    setLoggerPrefill(null);
    setPrToastEvents([]);
    setViewingExercise(null);
    setConfirmClearAllOpen(false);
    setActiveSection('dashboard');
  };

  return (
    <TimerProvider
      defaultRestSeconds={settings.defaultRestSeconds ?? 90}
      soundEnabled={settings.timerSoundEnabled ?? true}
      onSoundEnabledChange={(enabled) =>
        setSettings((prev) => ({ ...prev, timerSoundEnabled: enabled }))
      }
    >
      <Layout
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        totalWorkouts={workouts.length}
      >
        {storageError && (
          <div
            role="alert"
            className="mb-5 p-3.5 rounded-lg border border-red-500/40 bg-red-500/10 text-sm text-red-400 flex items-center justify-between gap-3"
          >
            <span>{storageError}</span>
            <button
              type="button"
              onClick={() => setStorageError(null)}
              className="text-xs underline cursor-pointer shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeSection === 'dashboard' && (
          <DashboardView
            workouts={workouts}
            exercises={allExercises}
            personalRecords={personalRecords}
            predictions={predictions}
            settings={settings}
            onNavigate={handleSelectSection}
            onApplyPrediction={handleApplyPrediction}
            onEditWorkout={handleEditWorkout}
            onViewExercise={(ex) => setViewingExercise(ex)}
          />
        )}

        {activeSection === 'logger' && (
          <WorkoutLoggerView
            exercises={allExercises}
            workouts={workouts}
            unit={settings.weightUnit}
            exerciseRestOverrides={settings.exerciseRestOverrides ?? {}}
            defaultGlobalRest={settings.defaultRestSeconds ?? 90}
            onUpdateRestOverride={handleUpdateRestOverride}
            editingWorkout={editingWorkout}
            prefill={loggerPrefill}
            onSaveWorkout={handleSaveWorkout}
            onCancelEdit={() => {
              setEditingWorkout(null);
              setLoggerPrefill(null);
            }}
            onCreateCustomExercise={handleCreateCustomExercise}
            onViewExercise={(ex) => setViewingExercise(ex)}
            onNavigateHistory={() => handleSelectSection('history')}
            onNavigateTimer={() => handleSelectSection('timer')}
          />
        )}

        {activeSection === 'timer' && <TimerView />}

        {activeSection === 'animations' && (
          <AnimationsView
            exercises={allExercises}
            workouts={workouts}
            unit={settings.weightUnit}
            exerciseRestOverrides={settings.exerciseRestOverrides ?? {}}
            onUpdateRestOverride={handleUpdateRestOverride}
            onQuickLogExercise={handleQuickLogExercise}
          />
        )}

        {activeSection === 'history' && (
          <HistoryView
            workouts={workouts}
            exercises={allExercises}
            unit={settings.weightUnit}
            onEditWorkout={handleEditWorkout}
            onDeleteWorkout={(w) => setPendingDeleteWorkout(w)}
            onViewExercise={(ex) => setViewingExercise(ex)}
            onExportCSV={() => exportWorkoutsToCSV(workouts, settings.weightUnit)}
            onGoLog={() => handleSelectSection('logger')}
          />
        )}

        {activeSection === 'weekly' && (
          <WeeklyProgressView
            workouts={workouts}
            unit={settings.weightUnit}
            onGoLog={() => handleSelectSection('logger')}
          />
        )}

        {activeSection === 'exercises' && (
          <ExerciseLibraryView
            exercises={allExercises}
            workouts={workouts}
            unit={settings.weightUnit}
            onCreateCustomExercise={handleCreateCustomExercise}
            onDeleteCustomExercise={(ex) => setPendingDeleteExercise(ex)}
            onQuickLogExercise={handleQuickLogExercise}
            onViewExercise={(ex) => setViewingExercise(ex)}
          />
        )}

        {activeSection === 'predictions' && (
          <PredictionsView
            predictions={predictions}
            unit={settings.weightUnit}
            onApplyPrediction={handleApplyPrediction}
            onGoLog={() => handleSelectSection('logger')}
          />
        )}

        {activeSection === 'records' && (
          <PersonalRecordsView
            records={personalRecords}
            unit={settings.weightUnit}
            onGoLog={() => handleSelectSection('logger')}
          />
        )}

        {activeSection === 'analytics' && (
          <AnalyticsView
            workouts={workouts}
            unit={settings.weightUnit}
            onGoLog={() => handleSelectSection('logger')}
          />
        )}

        {activeSection === 'settings' && (
          <SettingsView
            settings={settings}
            workoutsCount={workouts.length}
            customExercisesCount={customExercises.length}
            onUpdateSettings={setSettings}
            onExportCSV={() => exportWorkoutsToCSV(workouts, settings.weightUnit)}
            onExportJSON={() =>
              exportBackupJSON(workouts, customExercises, settings)
            }
            onImportBackup={handleImportBackup}
            onRequestClearAll={() => setConfirmClearAllOpen(true)}
          />
        )}

        {/* Active Timer Floating Bar (hidden on Timer & Logger pages) */}
        <FloatingTimerBar
          visible={activeSection !== 'timer' && activeSection !== 'logger'}
          onOpenTimer={() => handleSelectSection('timer')}
        />

        {/* Individual Exercise Animation & Form Guide Modal */}
        <ExerciseDetailModal
          exercise={viewingExercise}
          unit={settings.weightUnit}
          exercisePR={
            viewingExercise
              ? personalRecords.find((p) => p.exerciseId === viewingExercise.id)
              : undefined
          }
          customRestSeconds={
            viewingExercise
              ? settings.exerciseRestOverrides?.[viewingExercise.id]
              : undefined
          }
          onUpdateRestOverride={handleUpdateRestOverride}
          onClose={() => setViewingExercise(null)}
          onLogExercise={handleQuickLogExercise}
        />

        {/* PR Celebration Toast */}
        <PRToast
          events={prToastEvents}
          unit={settings.weightUnit}
          onDismiss={() => setPrToastEvents([])}
          onViewRecords={() => handleSelectSection('records')}
        />

        {/* Delete Workout Confirmation */}
        <ConfirmModal
          open={Boolean(pendingDeleteWorkout)}
          title="Delete Workout Entry?"
          message={
            pendingDeleteWorkout
              ? `Remove ${pendingDeleteWorkout.exerciseName} from ${pendingDeleteWorkout.date}? This updates your statistics, PRs, and weekly history.`
              : ''
          }
          confirmLabel="Delete Entry"
          destructive
          onCancel={() => setPendingDeleteWorkout(null)}
          onConfirm={() => {
            if (pendingDeleteWorkout) {
              setWorkouts((prev) =>
                prev.filter((w) => w.id !== pendingDeleteWorkout.id)
              );
              if (editingWorkout?.id === pendingDeleteWorkout.id) {
                setEditingWorkout(null);
              }
            }
            setPendingDeleteWorkout(null);
          }}
        />

        {/* Delete Custom Exercise Confirmation */}
        <ConfirmModal
          open={Boolean(pendingDeleteExercise)}
          title="Delete Custom Exercise?"
          message={
            pendingDeleteExercise
              ? `Remove "${pendingDeleteExercise.name}" from your exercise library? Any previously logged workouts using this exercise remain in your history.`
              : ''
          }
          confirmLabel="Delete Exercise"
          destructive
          onCancel={() => setPendingDeleteExercise(null)}
          onConfirm={() => {
            if (pendingDeleteExercise) {
              setCustomExercises((prev) =>
                prev.filter((e) => e.id !== pendingDeleteExercise.id)
              );
            }
            setPendingDeleteExercise(null);
          }}
        />

        {/* Clear All Data Confirmation */}
        <ConfirmModal
          open={confirmClearAllOpen}
          title="Clear All Journal Data?"
          message="This will permanently delete all saved workouts, custom exercises, and preferences stored in this browser. Consider downloading a backup first."
          confirmLabel="Yes, Clear Everything"
          destructive
          onCancel={() => setConfirmClearAllOpen(false)}
          onConfirm={handleConfirmClearAll}
        />
      </Layout>
    </TimerProvider>
  );
}
