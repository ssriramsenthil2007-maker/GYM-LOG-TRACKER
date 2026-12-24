import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Check,
  X,
  RotateCcw,
  AlertCircle,
  Play,
  Pause,
  Timer,
  Eye,
  Clock,
  CheckCircle2,
  ArrowUpRight,
  CopyPlus,
  Sparkles,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  EffortLevel,
  EquipmentType,
  Exercise,
  LoggerPrefill,
  MuscleGroup,
  WeightUnit,
  WorkoutLog,
} from '../../types/gym';
import { EQUIPMENT_OPTIONS, MUSCLE_GROUPS } from '../../data/exercises';
import { getExerciseGuide } from '../../data/exerciseGuides';
import {
  calculatePersonalRecords,
  displayToKg,
  estimateE1RM,
  formatCountdown,
  formatStopwatch,
  formatVolume,
  formatWeight,
  formatWeightValue,
  getTodayISO,
  getWorkoutVolumeKg,
  kgToDisplay,
} from '../../utils/calculations';
import { ExerciseAnimation } from '../ExerciseAnimation';
import { StrengthDivisionCard } from '../StrengthDivisionCard';
import { useTimer } from '../TimerProvider';

interface SetDraft {
  id: string;
  weight: string;
  reps: string;
  completed: boolean;
}

interface WorkoutLoggerViewProps {
  exercises: Exercise[];
  workouts: WorkoutLog[];
  unit: WeightUnit;
  exerciseRestOverrides: Record<string, number>;
  defaultGlobalRest: number;
  onUpdateRestOverride: (exerciseId: string, seconds: number) => void;
  editingWorkout: WorkoutLog | null;
  prefill: LoggerPrefill | null;
  onSaveWorkout: (
    payload: Omit<WorkoutLog, 'id' | 'createdAt' | 'updatedAt'>,
    editingId?: string
  ) => { ok: boolean; error?: string };
  onCancelEdit: () => void;
  onCreateCustomExercise: (
    exercise: Omit<Exercise, 'id' | 'isCustom'>
  ) => Exercise;
  onViewExercise: (exercise: Exercise) => void;
  onAutoOpenDemo?: (exercise: Exercise) => void;
  autoShowDemoPopup?: boolean;
  onToggleAutoShowDemo?: (enabled: boolean) => void;
  onNavigateHistory: () => void;
  onNavigateTimer: () => void;
}

const REST_OPTIONS = [30, 45, 60, 75, 90, 120, 150, 180];

function makeSetDraft(weight = '', reps = '', completed = false): SetDraft {
  return {
    id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    weight,
    reps,
    completed,
  };
}

export const WorkoutLoggerView: React.FC<WorkoutLoggerViewProps> = ({
  exercises,
  workouts,
  unit,
  exerciseRestOverrides,
  defaultGlobalRest,
  onUpdateRestOverride,
  editingWorkout,
  prefill,
  onSaveWorkout,
  onCancelEdit,
  onCreateCustomExercise,
  onViewExercise,
  onAutoOpenDemo,
  autoShowDemoPopup = true,
  onToggleAutoShowDemo,
  onNavigateHistory,
  onNavigateTimer,
}) => {
  const {
    restStatus,
    restRemainingSeconds,
    restDurationSeconds,
    startRestTimer,
    pauseRestTimer,
    resumeRestTimer,
    adjustRestTimer,
    dismissRestCompleted,
    stopwatchSeconds,
    stopwatchRunning,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
  } = useTimer();

  const [date, setDate] = useState<string>(getTodayISO());
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>('Chest');
  const [exerciseId, setExerciseId] = useState<string>('');
  const [sets, setSets] = useState<SetDraft[]>([
    makeSetDraft('', '10'),
    makeSetDraft('', '10'),
    makeSetDraft('', '10'),
  ]);
  const [effort, setEffort] = useState<EffortLevel | undefined>(undefined);
  const [notes, setNotes] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);
  const [lastCompletedSetId, setLastCompletedSetId] = useState<string | null>(null);
  const [sidebarTab, setSidebarTab] = useState<'preview' | 'divisions'>('preview');
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);
  const [showRestPicker, setShowRestPicker] = useState(false);

  // Inline custom exercise creator
  const [showNewExercise, setShowNewExercise] = useState(false);
  const [newExName, setNewExName] = useState('');
  const [newExEquipment, setNewExEquipment] = useState<EquipmentType>('Barbell');
  const [newExCompound, setNewExCompound] = useState(true);
  const [newExError, setNewExError] = useState<string | null>(null);

  const exercisesForGroup = useMemo(
    () =>
      exercises
        .filter((e) => e.muscleGroup === muscleGroup)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [exercises, muscleGroup]
  );

  // Recent distinct exercises for 1-tap selection
  const recentExercises = useMemo(() => {
    const seen = new Set<string>();
    const out: Exercise[] = [];
    const sorted = [...workouts].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    for (const w of sorted) {
      if (seen.has(w.exerciseId)) continue;
      const ex = exercises.find((e) => e.id === w.exerciseId);
      if (ex) {
        seen.add(ex.id);
        out.push(ex);
      }
      if (out.length >= 4) break;
    }
    return out;
  }, [workouts, exercises]);

  useEffect(() => {
    if (editingWorkout) {
      setDate(editingWorkout.date);
      setMuscleGroup(editingWorkout.muscleGroup);
      setExerciseId(editingWorkout.exerciseId);
      setSets(
        editingWorkout.sets.map((s) => ({
          id: s.id,
          weight: String(formatWeightValue(kgToDisplay(s.weightKg, unit))).replace(/,/g, ''),
          reps: String(s.reps),
          completed: Boolean(s.completed),
        }))
      );
      setEffort(editingWorkout.effort);
      setNotes(editingWorkout.notes ?? '');
      setShowOptionalDetails(Boolean(editingWorkout.effort || editingWorkout.notes));
      setErrorMsg(null);
      setSavedBanner(null);
      setLastCompletedSetId(null);
      return;
    }

    if (prefill) {
      setDate(prefill.date ?? getTodayISO());
      setMuscleGroup(prefill.muscleGroup);
      setExerciseId(prefill.exerciseId);
      const count = prefill.sets ?? 3;
      const wStr =
        prefill.weightKg != null
          ? String(formatWeightValue(kgToDisplay(prefill.weightKg, unit))).replace(/,/g, '')
          : '';
      const rStr = prefill.reps != null ? String(prefill.reps) : '10';
      setSets(Array.from({ length: count }, () => makeSetDraft(wStr, rStr)));
      setNotes(prefill.notes ?? '');
      setEffort(undefined);
      setErrorMsg(null);
      setSavedBanner(null);
      setLastCompletedSetId(null);
    }
  }, [editingWorkout, prefill, unit]);

  useEffect(() => {
    if (exercisesForGroup.length === 0) return;
    if (!exercisesForGroup.some((e) => e.id === exerciseId)) {
      setExerciseId(exercisesForGroup[0].id);
    }
  }, [exercisesForGroup, exerciseId]);

  const selectedExercise = exercises.find((e) => e.id === exerciseId);
  const guide = selectedExercise ? getExerciseGuide(selectedExercise) : null;

  const triggerAutoDemoFor = (ex: Exercise | undefined) => {
    if (!ex) return;
    if (autoShowDemoPopup && onAutoOpenDemo) {
      onAutoOpenDemo(ex);
    }
  };

  const activeRestSeconds =
    (selectedExercise && exerciseRestOverrides[selectedExercise.id]) ??
    guide?.recommendedRestSeconds ??
    selectedExercise?.defaultRestSeconds ??
    defaultGlobalRest;

  const lastLogForExercise = useMemo(() => {
    if (!exerciseId) return null;
    const matches = workouts
      .filter((w) => w.exerciseId === exerciseId && w.id !== editingWorkout?.id)
      .sort((a, b) =>
        a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)
      );
    return matches[0] ?? null;
  }, [workouts, exerciseId, editingWorkout]);

  const exercisePR = useMemo(() => {
    if (!exerciseId) return undefined;
    return calculatePersonalRecords(workouts).find((p) => p.exerciseId === exerciseId);
  }, [workouts, exerciseId]);

  const parsedSets = useMemo(() => {
    return sets.map((s) => {
      const w = parseFloat(s.weight);
      const r = parseInt(s.reps, 10);
      const weightKg = Number.isFinite(w) && w >= 0 ? displayToKg(w, unit) : 0;
      const reps = Number.isFinite(r) && r > 0 ? r : 0;
      const valid = Number.isFinite(w) && w >= 0 && Number.isFinite(r) && r > 0;
      return {
        id: s.id,
        weightKg,
        reps,
        volDisplay: valid ? Math.round(w * r) : 0,
        completed: s.completed,
        valid,
      };
    });
  }, [sets, unit]);

  const validSets = parsedSets.filter((s) => s.valid);
  const completedCount = sets.filter((s) => s.completed).length;
  const totalReps = validSets.reduce((sum, s) => sum + s.reps, 0);
  const previewVolumeKg = getWorkoutVolumeKg(validSets);
  const previewBestE1RM = validSets.reduce(
    (best, s) => Math.max(best, estimateE1RM(s.weightKg, s.reps)),
    0
  );

  const handleAddSet = () => {
    const last = sets[sets.length - 1];
    setSets((prev) => [...prev, makeSetDraft(last?.weight ?? '', last?.reps ?? '')]);
  };

  const handleDuplicateSet = (idx: number) => {
    const src = sets[idx];
    if (!src) return;
    setSets((prev) => {
      const next = [...prev];
      next.splice(idx + 1, 0, makeSetDraft(src.weight, src.reps, false));
      return next;
    });
  };

  const handleFillAllFromFirst = () => {
    if (sets.length <= 1) return;
    const first = sets[0];
    setSets((prev) =>
      prev.map((s, i) =>
        i === 0 ? s : { ...s, weight: first.weight, reps: first.reps }
      )
    );
  };

  const handleRemoveSet = (id: string) => {
    if (sets.length <= 1) return;
    setSets((prev) => prev.filter((s) => s.id !== id));
    if (lastCompletedSetId === id) setLastCompletedSetId(null);
  };

  const handleUpdateSet = (id: string, field: 'weight' | 'reps', value: string) => {
    setSets((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
    setErrorMsg(null);
  };

  const handleToggleCompleted = (id: string) => {
    setSets((prev) =>
      prev.map((s) => {
        if (s.id !== id) return s;
        const nextCompleted = !s.completed;
        if (nextCompleted) {
          setLastCompletedSetId(id);
        } else if (lastCompletedSetId === id) {
          setLastCompletedSetId(null);
        }
        return { ...s, completed: nextCompleted };
      })
    );
  };

  const handleCopyLastSession = () => {
    if (!lastLogForExercise) return;
    setSets(
      lastLogForExercise.sets.map((s) =>
        makeSetDraft(
          String(formatWeightValue(kgToDisplay(s.weightKg, unit))).replace(/,/g, ''),
          String(s.reps),
          false
        )
      )
    );
    setErrorMsg(null);
    setLastCompletedSetId(null);
  };

  const handleCreateExercise = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newExName.trim();
    if (!trimmed) {
      setNewExError('Enter an exercise name.');
      return;
    }
    const exists = exercises.some(
      (ex) =>
        ex.name.toLowerCase() === trimmed.toLowerCase() &&
        ex.muscleGroup === muscleGroup
    );
    if (exists) {
      setNewExError('An exercise with that name already exists in this category.');
      return;
    }
    const created = onCreateCustomExercise({
      name: trimmed,
      muscleGroup,
      equipment: newExEquipment,
      isCompound: newExCompound,
      defaultRepRange: newExCompound ? [6, 10] : [10, 15],
      difficulty: 'Intermediate',
    });
    setExerciseId(created.id);
    setNewExName('');
    setNewExError(null);
    setShowNewExercise(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSavedBanner(null);

    if (!date) {
      setErrorMsg('Please select a workout date.');
      return;
    }
    if (!selectedExercise) {
      setErrorMsg('Please select an exercise.');
      return;
    }
    if (sets.length === 0) {
      setErrorMsg('Add at least one set before saving.');
      return;
    }

    const finalSets = sets.map((s) => {
      const wRaw = s.weight.trim() === '' ? '0' : s.weight.trim();
      return {
        id: s.id,
        weightVal: Number(wRaw),
        repsVal: Number(s.reps.trim()),
        completed: s.completed,
      };
    });

    for (let i = 0; i < finalSets.length; i++) {
      const row = finalSets[i];
      if (!Number.isFinite(row.weightVal) || row.weightVal < 0) {
        setErrorMsg(`Set ${i + 1}: enter a valid weight (0 or greater).`);
        return;
      }
      if (!Number.isInteger(row.repsVal) || row.repsVal < 1 || row.repsVal > 300) {
        setErrorMsg(`Set ${i + 1}: enter whole-number reps between 1 and 300.`);
        return;
      }
    }

    const elapsedSec = Math.floor(stopwatchSeconds);
    const durationToSave = editingWorkout
      ? editingWorkout.durationSeconds ?? (elapsedSec > 0 ? elapsedSec : undefined)
      : elapsedSec > 0
      ? elapsedSec
      : undefined;

    const payload: Omit<WorkoutLog, 'id' | 'createdAt' | 'updatedAt'> = {
      date,
      muscleGroup: selectedExercise.muscleGroup,
      exerciseId: selectedExercise.id,
      exerciseName: selectedExercise.name,
      sets: finalSets.map((s) => ({
        id: s.id,
        weightKg: displayToKg(s.weightVal, unit),
        reps: s.repsVal,
        completed: s.completed,
      })),
      effort,
      notes: notes.trim() || undefined,
      durationSeconds: durationToSave,
    };

    const result = onSaveWorkout(payload, editingWorkout?.id);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Unable to save workout.');
      return;
    }

    if (editingWorkout) {
      setSavedBanner(`Updated ${selectedExercise.name} (${date}).`);
    } else {
      setSavedBanner(
        `Saved ${selectedExercise.name} — ${finalSets.length} sets${
          durationToSave ? ` (${Math.floor(durationToSave / 60)}m ${durationToSave % 60}s)` : ''
        }.`
      );
      setNotes('');
      setEffort(undefined);
      setLastCompletedSetId(null);
      setSets((prev) => prev.map((s) => ({ ...s, completed: false })));
    }
  };

  const handleReset = () => {
    setSets([makeSetDraft('', '10'), makeSetDraft('', '10'), makeSetDraft('', '10')]);
    setNotes('');
    setEffort(undefined);
    setErrorMsg(null);
    setSavedBanner(null);
    setLastCompletedSetId(null);
    if (editingWorkout) onCancelEdit();
  };

  const restRingPct =
    restDurationSeconds > 0
      ? Math.max(0, Math.min(1, restRemainingSeconds / restDurationSeconds))
      : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Column: Clean, Fast, Effortless 3-Step Logger */}
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-8 card-premium rounded-2xl overflow-hidden"
      >
        {/* Clean Single-Row Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              {editingWorkout ? 'Edit Workout' : 'Log Workout'}
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              aria-label="Workout date"
              className="h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs font-mono-num focus:outline-none focus:border-[var(--accent)]"
              required
            />
            <button
              type="button"
              onClick={() => setShowRestPicker((v) => !v)}
              className={`h-9 px-2.5 rounded-lg border inline-flex items-center gap-1.5 text-xs font-mono-num font-semibold cursor-pointer transition-colors ${
                showRestPicker
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Rest timer settings"
            >
              <Clock className="w-3.5 h-3.5" />
              {activeRestSeconds}s
            </button>
            {editingWorkout && (
              <button
                type="button"
                onClick={onCancelEdit}
                className="h-9 inline-flex items-center gap-1 px-2.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Cancel
              </button>
            )}
          </div>
        </div>

        {/* Expandable Quick Rest Picker */}
        {showRestPicker && (
          <div className="px-5 sm:px-6 py-3 bg-[var(--bg-elevated)]/60 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-[var(--text-muted)] mr-1">
                Rest:
              </span>
              {REST_OPTIONS.map((sec) => (
                <button
                  key={sec}
                  type="button"
                  onClick={() =>
                    selectedExercise && onUpdateRestOverride(selectedExercise.id, sec)
                  }
                  className={`px-2 py-1 rounded-md text-[11px] font-mono-num font-semibold cursor-pointer ${
                    activeRestSeconds === sec
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sec}s
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                if (selectedExercise) {
                  startRestTimer(activeRestSeconds, selectedExercise.name);
                  setShowRestPicker(false);
                }
              }}
              disabled={!selectedExercise}
              className="px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer disabled:opacity-40"
            >
              Start Rest Timer
            </button>
          </div>
        )}

        {/* Feedback Banners */}
        {(errorMsg || savedBanner) && (
          <div className="px-5 sm:px-6 pt-4 space-y-2">
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3 rounded-xl border border-red-500/40 bg-red-500/10 text-red-400 dark:text-red-300 text-xs sm:text-sm"
              >
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}
            {savedBanner && (
              <div
                role="status"
                className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-xs sm:text-sm"
              >
                <span className="inline-flex items-center gap-2 font-medium text-[var(--accent-text)]">
                  <Check className="w-4 h-4 shrink-0" />
                  {savedBanner}
                </span>
                <button
                  type="button"
                  onClick={onNavigateHistory}
                  className="text-xs font-semibold text-[var(--text-primary)] underline underline-offset-2 cursor-pointer"
                >
                  View in History
                </button>
              </div>
            )}
          </div>
        )}

        {/* Step 01: Quick Muscle Group & Exercise Selection */}
        <section className="px-5 sm:px-6 py-5 border-b border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[var(--accent-text)]">
              01 · Pick Muscle & Exercise
            </h3>
            <button
              type="button"
              onClick={() => setShowNewExercise((v) => !v)}
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
            >
              {showNewExercise ? 'Close custom form' : '+ New custom exercise'}
            </button>
          </div>

          {/* 1-Tap Recent Exercises */}
          {recentExercises.length > 0 && !editingWorkout && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-muted)] mr-1">Recent:</span>
              {recentExercises.map((ex) => {
                const isSel = ex.id === exerciseId;
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => {
                      const changing = ex.id !== exerciseId;
                      setMuscleGroup(ex.muscleGroup);
                      setExerciseId(ex.id);
                      if (changing) triggerAutoDemoFor(ex);
                    }}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer ${
                      isSel
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent-text)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    {ex.name}
                  </button>
                );
              })}
            </div>
          )}

          {/* 1-Tap Muscle Group Chip Strip */}
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5" role="tablist" aria-label="Select muscle group">
            {MUSCLE_GROUPS.map((group) => {
              const active = muscleGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    if (group === muscleGroup) return;
                    setMuscleGroup(group);
                    const firstInGroup = exercises
                      .filter((e) => e.muscleGroup === group)
                      .sort((a, b) => a.name.localeCompare(b.name))[0];
                    if (firstInGroup) {
                      setExerciseId(firstInGroup.id);
                      triggerAutoDemoFor(firstInGroup);
                    }
                  }}
                  className={`py-2 px-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer truncate ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end gap-2.5">
            <label className="flex-1 min-w-0 block">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[11px] font-medium text-[var(--text-muted)]">
                  Exercise ({exercisesForGroup.length})
                </span>
                {selectedExercise && (
                  <button
                    type="button"
                    onClick={() =>
                      onAutoOpenDemo
                        ? onAutoOpenDemo(selectedExercise)
                        : onViewExercise(selectedExercise)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <Eye className="w-3 h-3" />
                    Form Demo
                  </button>
                )}
              </div>
              <select
                id="logger-exercise-select"
                value={exerciseId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setExerciseId(nextId);
                  const nextEx = exercises.find((ex) => ex.id === nextId);
                  if (nextId !== exerciseId) {
                    triggerAutoDemoFor(nextEx);
                  }
                }}
                className="w-full h-11 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm font-semibold focus:outline-none focus:border-[var(--accent)]"
              >
                {exercisesForGroup.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name} · {ex.equipment}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {showNewExercise && (
            <div className="p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] space-y-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                New Custom Exercise in {muscleGroup}
              </p>
              {newExError && <p className="text-xs text-red-400">{newExError}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <input
                  type="text"
                  placeholder="Exercise name"
                  value={newExName}
                  onChange={(e) => {
                    setNewExName(e.target.value);
                    setNewExError(null);
                  }}
                  className="sm:col-span-2 h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
                />
                <select
                  value={newExEquipment}
                  onChange={(e) => setNewExEquipment(e.target.value as EquipmentType)}
                  className="h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
                >
                  {EQUIPMENT_OPTIONS.map((eq) => (
                    <option key={eq} value={eq}>
                      {eq}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={newExCompound}
                    onChange={(e) => setNewExCompound(e.target.checked)}
                    className="rounded accent-[#A3FF12]"
                  />
                  Compound lift
                </label>
                <button
                  type="button"
                  onClick={handleCreateExercise}
                  className="px-3.5 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold cursor-pointer"
                >
                  Add Exercise
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Step 02: Easy, Neat Sets & Reps */}
        <section className="px-5 sm:px-6 py-5 border-b border-[var(--border-subtle)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-semibold tracking-[0.06em] uppercase text-[var(--accent-text)]">
                02 · Enter Sets & Reps
              </h3>
              <p className="mt-0.5 text-xs text-[var(--text-muted)] font-mono-num">
                {sets.length} sets · {totalReps} reps · {formatVolume(previewVolumeKg, unit)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {sets.length > 1 && (
                <button
                  type="button"
                  onClick={handleFillAllFromFirst}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                  title="Copy Set 1 weight and reps to every set"
                >
                  <Sparkles className="w-3 h-3 text-[var(--accent-text)]" />
                  Fill All
                </button>
              )}
              {lastLogForExercise && (
                <button
                  type="button"
                  onClick={handleCopyLastSession}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  Copy Last
                </button>
              )}
            </div>
          </div>

          {/* Active Rest Timer Strip */}
          {(restStatus === 'running' || restStatus === 'paused' || restStatus === 'completed') && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 border flex flex-wrap items-center justify-between gap-3 ${
                restStatus === 'completed'
                  ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]'
                  : 'border-[var(--border-strong)] bg-[var(--bg-elevated)]'
              }`}
            >
              <div className="flex items-center gap-3">
                {restStatus === 'completed' ? (
                  <div className="w-9 h-9 rounded-full bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                ) : (
                  <svg viewBox="0 0 40 40" className="w-9 h-9 -rotate-90 shrink-0">
                    <circle cx={20} cy={20} r={16} fill="none" stroke="var(--border-strong)" strokeWidth={3.5} />
                    <circle
                      cx={20}
                      cy={20}
                      r={16}
                      fill="none"
                      stroke="var(--chart-line)"
                      strokeWidth={3.5}
                      strokeLinecap="round"
                      strokeDasharray={2 * Math.PI * 16}
                      strokeDashoffset={2 * Math.PI * 16 * (1 - restRingPct)}
                    />
                  </svg>
                )}
                <div>
                  <p className="font-mono-num text-lg font-bold text-[var(--accent-text)] leading-none">
                    {restStatus === 'completed'
                      ? 'REST DONE'
                      : formatCountdown(restRemainingSeconds)}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-0.5">
                    {restStatus === 'completed'
                      ? 'Ready for your next set'
                      : restStatus === 'paused'
                      ? 'Rest paused'
                      : 'Resting between sets'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {restStatus === 'completed' ? (
                  <>
                    <button
                      type="button"
                      onClick={() => startRestTimer(activeRestSeconds, selectedExercise?.name)}
                      className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
                    >
                      Restart
                    </button>
                    <button
                      type="button"
                      onClick={dismissRestCompleted}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Dismiss
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => adjustRestTimer(15)}
                      className="px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-mono-num text-[var(--text-primary)] cursor-pointer"
                    >
                      +15s
                    </button>
                    <button
                      type="button"
                      onClick={restStatus === 'running' ? pauseRestTimer : resumeRestTimer}
                      className="px-3 py-1.5 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
                    >
                      {restStatus === 'running' ? 'Pause' : 'Resume'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Neat Table-Aligned Set Rows */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40 overflow-hidden">
            <div className="hidden sm:grid grid-cols-12 gap-2.5 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span className="col-span-1">Set</span>
              <span className="col-span-3">Weight ({unit.toUpperCase()})</span>
              <span className="col-span-3">Reps</span>
              <span className="col-span-2 text-right">Volume</span>
              <span className="col-span-3 text-right">Actions</span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {sets.map((s, idx) => {
                const parsed = parsedSets[idx];
                return (
                  <div
                    key={s.id}
                    className={`transition-colors ${
                      s.completed ? 'bg-[var(--accent-soft)]/50' : ''
                    }`}
                  >
                    <div className="grid grid-cols-12 gap-2 sm:gap-2.5 items-center px-3 sm:px-4 py-2.5">
                      <div className="col-span-1 text-xs font-mono-num font-bold text-[var(--text-muted)]">
                        {idx + 1}
                      </div>

                      <div className="col-span-4 sm:col-span-3">
                        <input
                          type="number"
                          step="0.5"
                          min="0"
                          inputMode="decimal"
                          aria-label={`Set ${idx + 1} weight in ${unit.toUpperCase()}`}
                          placeholder={`0 ${unit}`}
                          value={s.weight}
                          onChange={(e) => handleUpdateSet(s.id, 'weight', e.target.value)}
                          className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-mono-num focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div className="col-span-3">
                        <input
                          type="number"
                          step="1"
                          min="1"
                          inputMode="numeric"
                          aria-label={`Set ${idx + 1} reps`}
                          placeholder="reps"
                          value={s.reps}
                          onChange={(e) => handleUpdateSet(s.id, 'reps', e.target.value)}
                          className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] text-sm font-mono-num focus:outline-none focus:border-[var(--accent)]"
                        />
                      </div>

                      <div className="hidden sm:block col-span-2 text-right font-mono-num text-xs text-[var(--text-secondary)]">
                        {parsed?.volDisplay > 0
                          ? `${parsed.volDisplay.toLocaleString()} ${unit}`
                          : '—'}
                      </div>

                      <div className="col-span-4 sm:col-span-3 flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleCompleted(s.id)}
                          aria-label={`Mark set ${idx + 1} as ${s.completed ? 'incomplete' : 'completed'}`}
                          className={`h-9 px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                            s.completed
                              ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)]'
                              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent-text)]'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDuplicateSet(idx)}
                          aria-label={`Duplicate set ${idx + 1}`}
                          title="Duplicate set"
                          className="hidden sm:inline-flex w-8 h-9 rounded-lg items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent-text)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                        >
                          <CopyPlus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSet(s.id)}
                          disabled={sets.length <= 1}
                          aria-label={`Remove set ${idx + 1}`}
                          className="w-8 h-9 rounded-lg inline-flex items-center justify-center text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--bg-surface-hover)] disabled:opacity-25 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {s.completed && lastCompletedSetId === s.id && restStatus !== 'running' && (
                      <div className="px-4 pb-2.5 flex items-center justify-between gap-2 text-xs">
                        <span className="text-[var(--accent-text)] font-medium">
                          Set {idx + 1} completed
                        </span>
                        <button
                          type="button"
                          onClick={() => startRestTimer(activeRestSeconds, selectedExercise?.name)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] font-bold cursor-pointer"
                        >
                          <Timer className="w-3 h-3" />
                          Start {activeRestSeconds}s Rest
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddSet}
            className="w-full h-10 rounded-xl border border-dashed border-[var(--border-strong)] hover:border-[var(--accent)] bg-transparent hover:bg-[var(--accent-soft)]/30 inline-flex items-center justify-center gap-1.5 text-xs sm:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Another Set
          </button>
        </section>

        {/* Step 03: Collapsible Optional Effort & Notes */}
        <section className="px-5 sm:px-6 py-3.5">
          <button
            type="button"
            onClick={() => setShowOptionalDetails((v) => !v)}
            className="w-full flex items-center justify-between text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <span>
              Add effort or notes
              {effort || notes.trim() ? ' (added)' : ' (optional)'}
            </span>
            {showOptionalDetails ? (
              <ChevronUp className="w-4 h-4 text-[var(--text-muted)]" />
            ) : (
              <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
            )}
          </button>

          {showOptionalDetails && (
            <div className="pt-3.5 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-5">
                <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1.5">
                  Effort
                </span>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  {([
                    { id: 'easy', label: 'Easy' },
                    { id: 'moderate', label: 'Moderate' },
                    { id: 'hard', label: 'Hard' },
                  ] as const).map((opt) => {
                    const active = effort === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setEffort(active ? undefined : opt.id)}
                        className={`py-2 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <label className="md:col-span-7 block">
                <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1.5">
                  Notes
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Grip, tempo, or form cue..."
                  className="w-full h-[42px] px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent)]"
                />
              </label>
            </div>
          )}
        </section>

        {/* Clean Action Footer with Live Summary */}
        <div className="px-5 sm:px-6 py-4 bg-[var(--bg-elevated)]/60 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {editingWorkout ? 'Discard' : 'Reset'}
          </button>

          <div className="hidden sm:flex items-center gap-4 text-xs font-mono-num text-[var(--text-secondary)]">
            <span>
              Volume:{' '}
              <strong className="text-[var(--accent-text)]">
                {formatVolume(previewVolumeKg, unit)}
              </strong>
            </span>
            <span>
              Est. 1RM:{' '}
              <strong className="text-[var(--text-primary)]">
                {previewBestE1RM > 0 ? formatWeight(previewBestE1RM, unit) : '—'}
              </strong>
            </span>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {editingWorkout ? 'Update Workout' : 'Save Workout'}
          </button>
        </div>
      </form>

      {/* Right Column: Neat Compact Sticky Reference */}
      <aside className="xl:col-span-4 xl:sticky xl:top-20 space-y-4">
        {/* Session Stopwatch */}
        <div className="card-premium rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <Timer className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              Session Stopwatch
            </span>
            <button
              type="button"
              onClick={onNavigateTimer}
              className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
            >
              Full Timer
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono-num text-2xl font-bold text-[var(--text-primary)] leading-none">
              {formatStopwatch(stopwatchSeconds)}
            </p>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={stopwatchRunning ? pauseStopwatch : startStopwatch}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
              >
                {stopwatchRunning ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                {stopwatchRunning ? 'Pause' : stopwatchSeconds > 0 ? 'Resume' : 'Start'}
              </button>
              <button
                type="button"
                onClick={resetStopwatch}
                aria-label="Reset workout stopwatch"
                className="p-1.5 rounded-lg border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Neat Tabbed Preview / Divisions Card */}
        {selectedExercise && (
          <div className="card-premium rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setSidebarTab('preview')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    sidebarTab === 'preview'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => setSidebarTab('divisions')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                    sidebarTab === 'divisions'
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  Divisions
                </button>
              </div>
              <button
                type="button"
                onClick={() => onViewExercise(selectedExercise)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] text-[11px] font-medium text-[var(--text-primary)] cursor-pointer shrink-0"
              >
                <Eye className="w-3 h-3" />
                Full Guide
              </button>
            </div>

            {sidebarTab === 'preview' ? (
              <div className="space-y-3">
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {selectedExercise.muscleGroup} · {selectedExercise.equipment}
                  </p>
                  <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] leading-tight truncate">
                    {selectedExercise.name}
                  </h3>
                </div>
                <ExerciseAnimation
                  key={selectedExercise.id}
                  demoKey={guide?.demoKey ?? selectedExercise.demoKey}
                  exerciseName={selectedExercise.name}
                  muscleGroup={selectedExercise.muscleGroup}
                  variant="full"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    onClick={() =>
                      onAutoOpenDemo
                        ? onAutoOpenDemo(selectedExercise)
                        : onViewExercise(selectedExercise)
                    }
                    className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    View Large Demo
                  </button>
                  {onToggleAutoShowDemo && (
                    <button
                      type="button"
                      onClick={() => onToggleAutoShowDemo(!autoShowDemoPopup)}
                      className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Auto Demo: {autoShowDemoPopup ? 'On' : 'Off'}
                    </button>
                  )}
                </div>
                {guide && (
                  <div className="text-xs text-[var(--text-secondary)] space-y-1 pt-1 border-t border-[var(--border-subtle)]">
                    <p>
                      <span className="font-semibold text-[var(--text-primary)]">Target:</span>{' '}
                      {guide.primaryMuscles.join(', ')}
                    </p>
                    <p className="line-clamp-2">
                      <span className="font-semibold text-[var(--text-primary)]">Cue:</span>{' '}
                      {guide.formTips[0]}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <StrengthDivisionCard
                exercise={selectedExercise}
                unit={unit}
                exercisePR={exercisePR}
                compact
              />
            )}
          </div>
        )}

        {/* Live Totals 2x2 */}
        <div className="card-premium rounded-2xl p-4 space-y-2.5">
          <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
            Session Totals
          </h3>
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <p className="text-[10px] text-[var(--text-muted)]">Volume</p>
              <p className="mt-0.5 font-mono-num text-sm font-bold text-[var(--accent-text)] truncate">
                {formatVolume(previewVolumeKg, unit)}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <p className="text-[10px] text-[var(--text-muted)]">Est. 1RM</p>
              <p className="mt-0.5 font-mono-num text-sm font-bold text-[var(--text-primary)] truncate">
                {previewBestE1RM > 0 ? formatWeight(previewBestE1RM, unit) : '—'}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <p className="text-[10px] text-[var(--text-muted)]">Total Reps</p>
              <p className="mt-0.5 font-mono-num text-sm font-bold text-[var(--text-primary)]">
                {totalReps}
              </p>
            </div>
            <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <p className="text-[10px] text-[var(--text-muted)]">Completed</p>
              <p className="mt-0.5 font-mono-num text-sm font-bold text-[var(--text-primary)]">
                {completedCount} / {sets.length}
              </p>
            </div>
          </div>
        </div>

        {/* Last Time Reference */}
        <div className="card-premium rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
              Last Time
            </h3>
            {lastLogForExercise && (
              <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
                {lastLogForExercise.date}
              </span>
            )}
          </div>
          {lastLogForExercise ? (
            <ul className="divide-y divide-[var(--border-subtle)] text-xs">
              {lastLogForExercise.sets.map((s, idx) => (
                <li key={s.id} className="py-1.5 flex items-center justify-between">
                  <span className="text-[var(--text-muted)] font-mono-num">Set {idx + 1}</span>
                  <span className="font-mono-num font-medium text-[var(--text-primary)]">
                    {formatWeight(s.weightKg, unit)} × {s.reps} reps
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              No prior log for {selectedExercise?.name ?? 'this exercise'}. Save today to set your baseline.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
};
