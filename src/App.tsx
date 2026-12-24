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
import { BodyProfileOnboarding } from './components/BodyProfileOnboarding';
import {
  BODY_BUILD_INFO,
  isBodyProfileCompleted,
  loadAutoShowDemo,
  loadBodyProfile,
  resetBodyProfile,
  resolveBodyBuild,
  saveAutoShowDemo,
} from './utils/bodyProfile';
import { HomeView } from './components/views/HomeView';
import { DashboardView } from './components/views/DashboardView';
import { StoredProfileView } from './components/views/StoredProfileView';
import { WorkoutLoggerView } from './components/views/WorkoutLoggerView';
import { TimerView } from './components/views/TimerView';
import { AnimationsView } from './components/views/AnimationsView';
import { BodyStatsView } from './components/views/BodyStatsView';
import { LiftingLegendsView, LegendsTab } from './components/views/LiftingLegendsView';
import { AchievementsView } from './components/views/AchievementsView';
import { RpgProfileView } from './components/views/RpgProfileView';
import { RpgUnlockModal } from './components/RpgUnlockModal';
import {
  confirmHeightDivision,
  confirmWeightDivision,
  evaluateRpgProgression,
  getBenchTargetForBodyweightKg,
  getRankRequirement,
  LEGEND_RANKS,
  LegendRankId,
  loadRpgState,
  RpgPersistedState,
  RpgUnlockNotification,
  saveRpgState,
} from './utils/rpgSystem';
import { HistoryView } from './components/views/HistoryView';
import { WeeklyProgressView } from './components/views/WeeklyProgressView';
import { ExerciseLibraryView } from './components/views/ExerciseLibraryView';
import { PredictionsView } from './components/views/PredictionsView';
import { PersonalRecordsView } from './components/views/PersonalRecordsView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { SettingsView } from './components/views/SettingsView';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>(() =>
    isBodyProfileCompleted() ? 'dashboard' : 'home'
  );
  const [workouts, setWorkouts] = useState<WorkoutLog[]>(() => loadWorkouts());
  const [customExercises, setCustomExercises] = useState<Exercise[]>(() =>
    loadCustomExercises()
  );
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());

  const [editingWorkout, setEditingWorkout] = useState<WorkoutLog | null>(null);
  const [loggerPrefill, setLoggerPrefill] = useState<LoggerPrefill | null>(null);
  const [prToastEvents, setPrToastEvents] = useState<PRBreakEvent[]>([]);
  const [viewingExercise, setViewingExercise] = useState<Exercise | null>(null);
  const [detailModalMode, setDetailModalMode] = useState<'popup' | 'details'>('popup');
  const [autoShowDemo, setAutoShowDemo] = useState<boolean>(() => loadAutoShowDemo());

  // Lifting Legends RPG State & Unlock Queue
  const [rpgState, setRpgState] = useState<RpgPersistedState>(() => loadRpgState());
  const [unlockQueue, setUnlockQueue] = useState<RpgUnlockNotification[]>([]);
  const [inspectRankId, setInspectRankId] = useState<LegendRankId | undefined>(undefined);
  const [legendsTab, setLegendsTab] = useState<LegendsTab>('ranks');

  // In-app confirmation dialogs
  const [pendingDeleteWorkout, setPendingDeleteWorkout] =
    useState<WorkoutLog | null>(null);
  const [pendingDeleteExercise, setPendingDeleteExercise] =
    useState<Exercise | null>(null);
  const [confirmClearAllOpen, setConfirmClearAllOpen] = useState(false);
  const [confirmRemoveProfileOpen, setConfirmRemoveProfileOpen] = useState(false);
  const [editProfileSignal, setEditProfileSignal] = useState(0);

  const [storageError, setStorageError] = useState<string | null>(null);
  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(false);
  const [profileVersion, setProfileVersion] = useState<number>(0);

  const profileSnapshot = useMemo(() => {
    void profileVersion;
    const p = loadBodyProfile();
    const resolved = resolveBodyBuild(p);
    const meta = BODY_BUILD_INFO[resolved.activeBuild];
    const completed = isBodyProfileCompleted() && Boolean(p.name.trim());
    return {
      profile: p,
      activeBuild: resolved.activeBuild,
      buildLabel: meta.label,
      buildColor: meta.color,
      hasProfile: completed,
    };
  }, [profileVersion]);

  const activeBodyBuild = profileSnapshot.activeBuild;

  const handleOpenEditProfile = () => {
    setEditProfileSignal((n) => n + 1);
    handleSelectSection('home');
  };

  const handleConfirmRemoveProfile = () => {
    resetBodyProfile();
    setProfileVersion((v) => v + 1);
    setConfirmRemoveProfileOpen(false);
    setEditProfileSignal((n) => n + 1);
    handleSelectSection('home');
  };

  const handleToggleAutoShowDemo = (enabled: boolean) => {
    setAutoShowDemo(enabled);
    saveAutoShowDemo(enabled);
  };

  const openExerciseDemo = (exercise: Exercise, mode: 'popup' | 'details' = 'popup') => {
    setDetailModalMode(mode);
    setViewingExercise(exercise);
  };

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

  const currentBodyweightKg = useMemo(() => {
    void profileVersion;
    return loadBodyProfile().bodyweightKg;
  }, [profileVersion]);

  const rpgProgress = useMemo(
    () =>
      evaluateRpgProgression(
        rpgState,
        workouts,
        personalRecords,
        allExercises,
        currentBodyweightKg
      ),
    [rpgState, workouts, personalRecords, allExercises, currentBodyweightKg]
  );

  // Persist RPG state changes
  useEffect(() => {
    saveRpgState(rpgState);
  }, [rpgState]);

  // Trigger persistent unlocks & cinematic pop-up queue whenever real workouts earn new ranks/achievements
  useEffect(() => {
    if (rpgProgress.newlyUnlockedNotifications.length > 0) {
      setRpgState(rpgProgress.updatedState);
      setUnlockQueue((prev) => {
        const seen = new Set(prev.map((n) => n.id));
        const fresh = rpgProgress.newlyUnlockedNotifications.filter((n) => !seen.has(n.id));
        return fresh.length > 0 ? [...prev, ...fresh] : prev;
      });
    }
  }, [rpgProgress.newlyUnlockedNotifications, rpgProgress.updatedState]);

  const handleConfirmWeight = (weightKg: number) => {
    const res = confirmWeightDivision(rpgState, weightKg, rpgProgress.currentRank.id);
    setRpgState(res.state);
    if (res.notification) {
      setUnlockQueue((prev) =>
        prev.some((n) => n.id === res.notification!.id) ? prev : [...prev, res.notification!]
      );
    }
  };

  const handleConfirmHeight = (heightCm: number) => {
    const res = confirmHeightDivision(rpgState, heightCm, rpgProgress.currentRank.id);
    setRpgState(res.state);
    if (res.notification) {
      setUnlockQueue((prev) =>
        prev.some((n) => n.id === res.notification!.id) ? prev : [...prev, res.notification!]
      );
    }
  };

  const handleReplayUnlock = (rankId: LegendRankId, isPreview = false) => {
    const rank = LEGEND_RANKS.find((r) => r.id === rankId);
    if (!rank) return;
    const prevRank = rank.order > 0 ? LEGEND_RANKS[rank.order - 1] : undefined;
    const req = getRankRequirement(rank, rpgState);
    const benchTargetKg = getBenchTargetForBodyweightKg(
      rpgProgress.stats.bodyweightKg,
      req.benchBwMultiplier
    );
    const statsHighlight =
      req.totalVolumeKg === 0 && req.totalReps === 0 && benchTargetKg === 0
        ? 'Starting rank — awarded to every Lifting Legends member'
        : `${req.totalVolumeKg.toLocaleString()} kg volume · ${req.totalReps.toLocaleString()} reps · ${req.bestLiftKg} kg max · ${benchTargetKg} kg bench (${req.benchBwMultiplier}× BW @ ${Math.round(rpgProgress.stats.bodyweightKg)} kg BW)`;
    setUnlockQueue((prev) => [
      {
        id: `replay-${rank.id}-${Date.now()}`,
        kind: 'rank',
        title: rank.name,
        subtitle: rank.title,
        description: rank.unlockQuote,
        unlockedAt:
          rpgState.unlockedRanks[rank.id]?.unlockedAt ??
          new Date().toISOString().slice(0, 10),
        previousRankId: prevRank?.id,
        rankId: rank.id,
        badgeColor: rank.primaryColor,
        isPreview,
        statsHighlight,
      },
      ...prev,
    ]);
  };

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
        hasProfile={profileSnapshot.hasProfile}
        profileName={profileSnapshot.profile.name}
        profileSubtitle={`${profileSnapshot.buildLabel} · ${profileSnapshot.profile.heightCm} cm · ${
          settings.weightUnit === 'kg'
            ? `${Math.round(profileSnapshot.profile.bodyweightKg * 10) / 10} kg`
            : `${Math.round(profileSnapshot.profile.bodyweightKg * 2.20462 * 10) / 10} lb`
        }`}
        profileColor={profileSnapshot.buildColor}
        onOpenEditProfile={handleOpenEditProfile}
        onRequestRemoveProfile={() => setConfirmRemoveProfileOpen(true)}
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

        {activeSection === 'home' && (
          <HomeView
            unit={settings.weightUnit}
            totalWorkouts={workouts.length}
            editRequestCounter={editProfileSignal}
            profileVersion={profileVersion}
            onProfileSaved={(weightKg, heightCm) => {
              setProfileVersion((v) => v + 1);
              let nextState = rpgState;
              const freshNotifications: RpgUnlockNotification[] = [];
              if (
                rpgState.confirmedWeightKg === null ||
                Math.abs(rpgState.confirmedWeightKg - weightKg) >= 0.1
              ) {
                const wRes = confirmWeightDivision(
                  nextState,
                  weightKg,
                  rpgProgress.currentRank.id
                );
                nextState = wRes.state;
                if (wRes.notification) freshNotifications.push(wRes.notification);
              }
              if (
                rpgState.confirmedHeightCm === null ||
                rpgState.confirmedHeightCm !== heightCm
              ) {
                const hRes = confirmHeightDivision(
                  nextState,
                  heightCm,
                  rpgProgress.currentRank.id
                );
                nextState = hRes.state;
                if (hRes.notification) freshNotifications.push(hRes.notification);
              }
              if (nextState !== rpgState) {
                setRpgState(nextState);
              }
              if (freshNotifications.length > 0) {
                setUnlockQueue((prev) => {
                  const seen = new Set(prev.map((n) => n.id));
                  const add = freshNotifications.filter((n) => !seen.has(n.id));
                  return add.length > 0 ? [...prev, ...add] : prev;
                });
              }
            }}
            onNavigate={handleSelectSection}
            onRequestRemoveProfile={() => setConfirmRemoveProfileOpen(true)}
          />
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
            onViewExercise={(ex) => openExerciseDemo(ex, 'details')}
            onQuickLogExercise={handleQuickLogExercise}
            onPreviewRank={handleReplayUnlock}
          />
        )}

        {activeSection === 'profile' && (
          <StoredProfileView
            workouts={workouts}
            unit={settings.weightUnit}
            onNavigate={handleSelectSection}
            onEditProfile={handleOpenEditProfile}
            onRequestRemoveProfile={() => setConfirmRemoveProfileOpen(true)}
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
            onViewExercise={(ex) => openExerciseDemo(ex, 'details')}
            onAutoOpenDemo={(ex) => openExerciseDemo(ex, 'popup')}
            autoShowDemoPopup={autoShowDemo}
            onToggleAutoShowDemo={handleToggleAutoShowDemo}
            onNavigateHistory={() => handleSelectSection('history')}
            onNavigateTimer={() => handleSelectSection('timer')}
          />
        )}

        {activeSection === 'timer' && <TimerView />}

        {activeSection === 'animations' && (
          <AnimationsView
            key={`animations-${profileVersion}`}
            exercises={allExercises}
            workouts={workouts}
            unit={settings.weightUnit}
            exerciseRestOverrides={settings.exerciseRestOverrides ?? {}}
            onUpdateRestOverride={handleUpdateRestOverride}
            onQuickLogExercise={handleQuickLogExercise}
            onEditBodyProfile={() => handleSelectSection('home')}
          />
        )}

        {activeSection === 'body' && (
          <BodyStatsView
            exercises={allExercises}
            workouts={workouts}
            unit={settings.weightUnit}
            onProfileUpdated={() => setProfileVersion((v) => v + 1)}
            onViewExercise={(ex) => openExerciseDemo(ex, 'details')}
          />
        )}

        {activeSection === 'legends' && (
          <LiftingLegendsView
            key={`legends-${inspectRankId ?? 'default'}-${legendsTab}`}
            rpg={rpgProgress}
            rpgState={rpgState}
            exercises={allExercises}
            personalRecords={personalRecords}
            unit={settings.weightUnit}
            initialRankId={inspectRankId}
            initialTab={legendsTab}
            onUpdateRpgState={setRpgState}
            onConfirmWeight={handleConfirmWeight}
            onConfirmHeight={handleConfirmHeight}
            onReplayUnlock={handleReplayUnlock}
            onQuickLogExercise={handleQuickLogExercise}
            onProfileUpdated={() => setProfileVersion((v) => v + 1)}
          />
        )}

        {activeSection === 'achievements' && (
          <AchievementsView
            rpg={rpgProgress}
            onInspectRank={(rankId) => {
              setInspectRankId(rankId);
              handleSelectSection('legends');
            }}
          />
        )}

        {activeSection === 'rpg-profile' && (
          <RpgProfileView
            rpg={rpgProgress}
            rpgState={rpgState}
            unit={settings.weightUnit}
            onNavigateLegends={() => handleSelectSection('legends')}
            onNavigateAchievements={() => handleSelectSection('achievements')}
          />
        )}

        {activeSection === 'history' && (
          <HistoryView
            workouts={workouts}
            exercises={allExercises}
            unit={settings.weightUnit}
            onEditWorkout={handleEditWorkout}
            onDeleteWorkout={(w) => setPendingDeleteWorkout(w)}
            onViewExercise={(ex) => openExerciseDemo(ex, 'details')}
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
            onViewExercise={(ex) => openExerciseDemo(ex, 'popup')}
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

        {/* Individual Exercise Large Demo Pop-Up & Full Details Modal (A–I) */}
        <ExerciseDetailModal
          exercise={viewingExercise}
          unit={settings.weightUnit}
          workouts={workouts}
          bodyBuild={activeBodyBuild}
          initialMode={detailModalMode}
          autoShowDemo={autoShowDemo}
          onToggleAutoShowDemo={handleToggleAutoShowDemo}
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

        {/* First-time Weight / Height / Age & Animated Build Onboarding */}
        <BodyProfileOnboarding
          open={onboardingOpen}
          unit={settings.weightUnit}
          canClose={isBodyProfileCompleted()}
          onClose={() => setOnboardingOpen(false)}
          onComplete={() => {
            setOnboardingOpen(false);
            setProfileVersion((v) => v + 1);
          }}
        />

        {/* Cinematic Full-Screen RPG Unlock Modal */}
        <RpgUnlockModal
          notification={unlockQueue[0] ?? null}
          remainingCount={Math.max(0, unlockQueue.length - 1)}
          onContinue={() => setUnlockQueue((prev) => prev.slice(1))}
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

        {/* Remove Profile Confirmation */}
        <ConfirmModal
          open={confirmRemoveProfileOpen}
          title="Remove Profile?"
          message="This clears your saved name, age, height, weight, and chosen body type so you can set up a fresh profile. Your logged workouts, personal records, and muscle tiers stay safe."
          confirmLabel="Remove Profile"
          destructive
          onCancel={() => setConfirmRemoveProfileOpen(false)}
          onConfirm={handleConfirmRemoveProfile}
        />
      </Layout>
    </TimerProvider>
  );
}
