import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Trash2,
  Copy,
  Check,
  X,
  RotateCcw,
  AlertCircle,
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
import {
  displayToKg,
  estimateE1RM,
  formatVolume,
  formatWeight,
  formatWeightValue,
  getTodayISO,
  getWorkoutVolumeKg,
  kgToDisplay,
} from '../../utils/calculations';

interface SetDraft {
  id: string;
  weight: string;
  reps: string;
}

interface WorkoutLoggerViewProps {
  exercises: Exercise[];
  workouts: WorkoutLog[];
  unit: WeightUnit;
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
  onNavigateHistory: () => void;
}

function makeSetDraft(weight = '', reps = ''): SetDraft {
  return {
    id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    weight,
    reps,
  };
}

export const WorkoutLoggerView: React.FC<WorkoutLoggerViewProps> = ({
  exercises,
  workouts,
  unit,
  editingWorkout,
  prefill,
  onSaveWorkout,
  onCancelEdit,
  onCreateCustomExercise,
  onNavigateHistory,
}) => {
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

  // Populate form when editing or prefilling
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
        }))
      );
      setEffort(editingWorkout.effort);
      setNotes(editingWorkout.notes ?? '');
      setErrorMsg(null);
      setSavedBanner(null);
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
      return;
    }
  }, [editingWorkout, prefill, unit]);

  // Keep exerciseId valid when switching muscle group
  useEffect(() => {
    if (exercisesForGroup.length === 0) return;
    if (!exercisesForGroup.some((e) => e.id === exerciseId)) {
      setExerciseId(exercisesForGroup[0].id);
    }
  }, [exercisesForGroup, exerciseId]);

  const selectedExercise = exercises.find((e) => e.id === exerciseId);

  // Last logged performance for the currently selected exercise (for fast reference)
  const lastLogForExercise = useMemo(() => {
    if (!exerciseId) return null;
    const matches = workouts
      .filter((w) => w.exerciseId === exerciseId && w.id !== editingWorkout?.id)
      .sort((a, b) =>
        a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)
      );
    return matches[0] ?? null;
  }, [workouts, exerciseId, editingWorkout]);

  // Live preview calculations
  const parsedSets = useMemo(() => {
    return sets.map((s) => {
      const w = parseFloat(s.weight);
      const r = parseInt(s.reps, 10);
      return {
        id: s.id,
        weightKg: Number.isFinite(w) && w >= 0 ? displayToKg(w, unit) : 0,
        reps: Number.isFinite(r) && r > 0 ? r : 0,
        valid: Number.isFinite(w) && w >= 0 && Number.isFinite(r) && r > 0,
      };
    });
  }, [sets, unit]);

  const validSets = parsedSets.filter((s) => s.valid);
  const previewVolumeKg = getWorkoutVolumeKg(validSets);
  const previewBestE1RM = validSets.reduce(
    (best, s) => Math.max(best, estimateE1RM(s.weightKg, s.reps)),
    0
  );

  const handleAddSet = () => {
    const last = sets[sets.length - 1];
    setSets((prev) => [...prev, makeSetDraft(last?.weight ?? '', last?.reps ?? '')]);
  };

  const handleRemoveSet = (id: string) => {
    if (sets.length <= 1) return;
    setSets((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateSet = (id: string, field: 'weight' | 'reps', value: string) => {
    setSets((prev) =>
      prev.map((s) => (s.id === id ? { ...s, [field]: value } : s))
    );
    setErrorMsg(null);
  };

  const handleCopyLastSession = () => {
    if (!lastLogForExercise) return;
    setSets(
      lastLogForExercise.sets.map((s) =>
        makeSetDraft(
          String(formatWeightValue(kgToDisplay(s.weightKg, unit))).replace(/,/g, ''),
          String(s.reps)
        )
      )
    );
    setErrorMsg(null);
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
      const w = Number(wRaw);
      const r = Number(s.reps.trim());
      return {
        id: s.id,
        weightVal: w,
        repsVal: r,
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

    const payload: Omit<WorkoutLog, 'id' | 'createdAt' | 'updatedAt'> = {
      date,
      muscleGroup: selectedExercise.muscleGroup,
      exerciseId: selectedExercise.id,
      exerciseName: selectedExercise.name,
      sets: finalSets.map((s) => ({
        id: s.id,
        weightKg: displayToKg(s.weightVal, unit),
        reps: s.repsVal,
      })),
      effort,
      notes: notes.trim() || undefined,
    };

    const result = onSaveWorkout(payload, editingWorkout?.id);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Unable to save workout.');
      return;
    }

    if (editingWorkout) {
      setSavedBanner(`Updated ${selectedExercise.name} (${date}).`);
    } else {
      setSavedBanner(`Saved ${selectedExercise.name} — ${finalSets.length} sets logged.`);
      // Clear notes & effort for the next fast entry, keep date & weights handy
      setNotes('');
      setEffort(undefined);
    }
  };

  const handleReset = () => {
    setSets([makeSetDraft('', '10'), makeSetDraft('', '10'), makeSetDraft('', '10')]);
    setNotes('');
    setEffort(undefined);
    setErrorMsg(null);
    setSavedBanner(null);
    if (editingWorkout) onCancelEdit();
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Main Form */}
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              {editingWorkout ? 'Edit Workout Entry' : 'Record Exercise'}
            </h2>
            <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
              Enter your exact weight and reps per set. Every saved workout updates your dashboard, weekly tracker, PRs, and next-week targets.
            </p>
          </div>
          {editingWorkout && (
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              Cancel Edit
            </button>
          )}
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 p-3.5 rounded-lg border border-red-500/40 bg-red-500/10 text-red-400 dark:text-red-300 text-sm"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {savedBanner && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] text-sm"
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

        {/* Date, Muscle Group, Exercise */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Workout Date
            </span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full h-11 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm font-mono-num"
              required
            />
          </label>

          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Muscle Group
            </span>
            <select
              value={muscleGroup}
              onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup)}
              className="w-full h-11 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm"
            >
              {MUSCLE_GROUPS.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <label htmlFor="logger-exercise-select" className="text-xs font-medium text-[var(--text-secondary)]">
              Exercise
            </label>
            <button
              type="button"
              onClick={() => setShowNewExercise((v) => !v)}
              className="text-xs font-medium text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              {showNewExercise ? 'Close custom form' : '+ Create custom exercise'}
            </button>
          </div>

          <select
            id="logger-exercise-select"
            value={exerciseId}
            onChange={(e) => setExerciseId(e.target.value)}
            className="w-full h-11 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm"
          >
            {exercisesForGroup.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name} ({ex.equipment})
              </option>
            ))}
          </select>

          {showNewExercise && (
            <div className="mt-3 p-4 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] space-y-3">
              <p className="text-xs font-semibold text-[var(--text-primary)]">
                New Custom Exercise in {muscleGroup}
              </p>
              {newExError && (
                <p className="text-xs text-red-400">{newExError}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
                  Compound lift (larger progression increments)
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
        </div>

        {/* Dynamic Set Rows */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Sets ({sets.length})
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Use 0 {unit.toUpperCase()} for bodyweight sets.
              </p>
            </div>
            {lastLogForExercise && (
              <button
                type="button"
                onClick={handleCopyLastSession}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy Last Session
              </button>
            )}
          </div>

          <div className="hidden sm:grid grid-cols-12 gap-3 px-1 text-xs font-medium text-[var(--text-muted)]">
            <span className="col-span-2">Set</span>
            <span className="col-span-4">Weight ({unit.toUpperCase()})</span>
            <span className="col-span-4">Repetitions</span>
            <span className="col-span-2 text-right">Volume</span>
          </div>

          <div className="space-y-2.5">
            {sets.map((s, idx) => {
              const parsed = parsedSets[idx];
              const setVolKg = parsed?.valid ? parsed.weightKg * parsed.reps : 0;
              return (
                <div
                  key={s.id}
                  className="grid grid-cols-12 gap-2.5 sm:gap-3 items-center"
                >
                  <div className="col-span-2 flex items-center text-sm font-mono-num text-[var(--text-secondary)]">
                    Set {idx + 1}
                  </div>
                  <div className="col-span-4">
                    <input
                      type="number"
                      step="0.5"
                      min="0"
                      inputMode="decimal"
                      aria-label={`Set ${idx + 1} weight in ${unit.toUpperCase()}`}
                      placeholder={unit.toUpperCase()}
                      value={s.weight}
                      onChange={(e) => handleUpdateSet(s.id, 'weight', e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm font-mono-num"
                    />
                  </div>
                  <div className="col-span-4">
                    <input
                      type="number"
                      step="1"
                      min="1"
                      inputMode="numeric"
                      aria-label={`Set ${idx + 1} reps`}
                      placeholder="Reps"
                      value={s.reps}
                      onChange={(e) => handleUpdateSet(s.id, 'reps', e.target.value)}
                      className="w-full h-11 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm font-mono-num"
                    />
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-1.5">
                    <span className="hidden sm:inline text-xs font-mono-num text-[var(--text-muted)]">
                      {setVolKg > 0 ? Math.round(kgToDisplay(setVolKg, unit)).toLocaleString() : '—'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSet(s.id)}
                      disabled={sets.length <= 1}
                      aria-label={`Remove set ${idx + 1}`}
                      className="p-2 rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--bg-surface-hover)] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleAddSet}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-dashed border-[var(--border-strong)] hover:border-[var(--accent)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Another Set
          </button>
        </div>

        {/* Optional Perceived Effort */}
        <div>
          <span className="block text-xs font-medium text-[var(--text-secondary)] mb-2">
            How did it feel? (optional — improves next-week predictions)
          </span>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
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
                  className={`px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notes */}
        <label className="block">
          <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            Workout Notes (optional)
          </span>
          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Form cues, rest duration, grip changes, fatigue, or milestones..."
            className="w-full p-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm resize-y"
          />
        </label>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {editingWorkout ? 'Discard Changes' : 'Reset Form'}
          </button>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            {editingWorkout ? 'Update Workout' : 'Save Workout'}
          </button>
        </div>
      </form>

      {/* Right Context Panel: Live Summary & Previous Session */}
      <aside className="xl:col-span-4 space-y-5">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Live Session Summary
          </h3>
          <dl className="mt-4 divide-y divide-[var(--border-subtle)] text-sm">
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[var(--text-secondary)]">Valid Sets</dt>
              <dd className="font-mono-num font-medium text-[var(--text-primary)]">
                {validSets.length}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[var(--text-secondary)]">Total Reps</dt>
              <dd className="font-mono-num font-medium text-[var(--text-primary)]">
                {validSets.reduce((sum, s) => sum + s.reps, 0)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[var(--text-secondary)]">Training Volume</dt>
              <dd className="font-mono-num font-semibold text-[var(--accent-text)]">
                {formatVolume(previewVolumeKg, unit)}
              </dd>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <dt className="text-[var(--text-secondary)]">Est. 1-Rep Max</dt>
              <dd className="font-mono-num font-medium text-[var(--text-primary)]">
                {previewBestE1RM > 0 ? formatWeight(previewBestE1RM, unit) : '—'}
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)]">
            Previous Performance
          </h3>
          {lastLogForExercise ? (
            <div className="mt-3 space-y-3">
              <div className="text-xs text-[var(--text-muted)]">
                <span>{lastLogForExercise.exerciseName}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="font-mono-num">{lastLogForExercise.date}</span>
              </div>
              <ul className="space-y-1.5 text-sm">
                {lastLogForExercise.sets.map((s, idx) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between py-1.5 border-b border-[var(--border-subtle)] last:border-b-0"
                  >
                    <span className="text-[var(--text-secondary)]">Set {idx + 1}</span>
                    <span className="font-mono-num text-[var(--text-primary)]">
                      {formatWeight(s.weightKg, unit)} × {s.reps} reps
                    </span>
                  </li>
                ))}
              </ul>
              <div className="pt-1 flex items-center justify-between text-xs text-[var(--text-secondary)]">
                <span>Volume</span>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {formatVolume(getWorkoutVolumeKg(lastLogForExercise.sets), unit)}
                </span>
              </div>
              {lastLogForExercise.notes && (
                <p className="text-xs text-[var(--text-muted)] italic pt-1">
                  “{lastLogForExercise.notes}”
                </p>
              )}
            </div>
          ) : (
            <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
              No previous record for {selectedExercise?.name ?? 'this exercise'} yet. Your first log will set your personal baseline.
            </p>
          )}
        </div>
      </aside>
    </div>
  );
};
