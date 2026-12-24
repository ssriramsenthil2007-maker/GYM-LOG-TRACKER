import React, { useMemo, useState } from 'react';
import { Plus, Search, Trash2, Dumbbell, Eye } from 'lucide-react';
import {
  EquipmentType,
  Exercise,
  MuscleGroup,
  WeightUnit,
  WorkoutLog,
} from '../../types/gym';
import { EQUIPMENT_OPTIONS, MUSCLE_GROUPS } from '../../data/exercises';
import { getExerciseGuide } from '../../data/exerciseGuides';
import {
  calculatePersonalRecords,
  formatShortDate,
  formatWeight,
} from '../../utils/calculations';
import { ExerciseAnimation } from '../ExerciseAnimation';

interface ExerciseLibraryViewProps {
  exercises: Exercise[];
  workouts: WorkoutLog[];
  unit: WeightUnit;
  onCreateCustomExercise: (ex: Omit<Exercise, 'id' | 'isCustom'>) => Exercise;
  onDeleteCustomExercise: (ex: Exercise) => void;
  onQuickLogExercise: (exercise: Exercise) => void;
  onViewExercise: (exercise: Exercise) => void;
}

export const ExerciseLibraryView: React.FC<ExerciseLibraryViewProps> = ({
  exercises,
  workouts,
  unit,
  onCreateCustomExercise,
  onDeleteCustomExercise,
  onQuickLogExercise,
  onViewExercise,
}) => {
  const [selectedGroup, setSelectedGroup] = useState<MuscleGroup | 'All'>('All');
  const [search, setSearch] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [name, setName] = useState('');
  const [group, setGroup] = useState<MuscleGroup>('Chest');
  const [equipment, setEquipment] = useState<EquipmentType>('Barbell');
  const [isCompound, setIsCompound] = useState(true);
  const [minReps, setMinReps] = useState('6');
  const [maxReps, setMaxReps] = useState('10');
  const [formError, setFormError] = useState<string | null>(null);

  const prMap = useMemo(() => {
    const prs = calculatePersonalRecords(workouts);
    return new Map(prs.map((p) => [p.exerciseId, p]));
  }, [workouts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return exercises
      .filter((ex) => {
        if (selectedGroup !== 'All' && ex.muscleGroup !== selectedGroup) return false;
        if (q && !`${ex.name} ${ex.equipment} ${ex.muscleGroup}`.toLowerCase().includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [exercises, selectedGroup, search]);

  const groupCounts = useMemo(() => {
    const counts: Record<string, number> = { All: exercises.length };
    for (const g of MUSCLE_GROUPS) counts[g] = 0;
    for (const ex of exercises) counts[ex.muscleGroup] = (counts[ex.muscleGroup] ?? 0) + 1;
    return counts;
  }, [exercises]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setFormError('Please enter an exercise name.');
      return;
    }
    const min = Math.max(1, parseInt(minReps, 10) || 6);
    const max = Math.max(min, parseInt(maxReps, 10) || 10);
    if (
      exercises.some(
        (ex) => ex.name.toLowerCase() === trimmed.toLowerCase() && ex.muscleGroup === group
      )
    ) {
      setFormError(`"${trimmed}" already exists under ${group}.`);
      return;
    }

    onCreateCustomExercise({
      name: trimmed,
      muscleGroup: group,
      equipment,
      isCompound,
      defaultRepRange: [min, max],
      difficulty: 'Intermediate',
    });
    setName('');
    setFormError(null);
    setShowCreateForm(false);
    setSelectedGroup(group);
  };

  return (
    <div className="space-y-5">
      {/* Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercises or equipment..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowCreateForm((v) => !v)}
          className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          {showCreateForm ? 'Close Form' : 'New Custom Exercise'}
        </button>
      </div>

      {/* Create Custom Exercise Form */}
      {showCreateForm && (
        <form
          onSubmit={handleSubmit}
          className="card-premium rounded-2xl p-5 space-y-4"
        >
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)]">
            Create Custom Exercise
          </h2>
          {formError && <p className="text-sm text-red-400">{formError}</p>}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block lg:col-span-2">
              <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Exercise Name
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setFormError(null);
                }}
                placeholder="e.g. Incline Smith Machine Press"
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)]"
                required
              />
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Muscle Group
              </span>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value as MuscleGroup)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)]"
              >
                {MUSCLE_GROUPS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
                Equipment
              </span>
              <select
                value={equipment}
                onChange={(e) => setEquipment(e.target.value as EquipmentType)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)]"
              >
                {EQUIPMENT_OPTIONS.map((eq) => (
                  <option key={eq} value={eq}>
                    {eq}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <div className="flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isCompound}
                  onChange={(e) => setIsCompound(e.target.checked)}
                  className="rounded accent-[#A3FF12]"
                />
                Compound exercise
              </label>
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <span>Target reps</span>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={minReps}
                  onChange={(e) => setMinReps(e.target.value)}
                  className="w-14 h-8 px-2 rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono-num text-[var(--text-primary)]"
                />
                <span>to</span>
                <input
                  type="number"
                  min={1}
                  max={60}
                  value={maxReps}
                  onChange={(e) => setMaxReps(e.target.value)}
                  className="w-14 h-8 px-2 rounded border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono-num text-[var(--text-primary)]"
                />
              </div>
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold cursor-pointer"
            >
              Save Exercise
            </button>
          </div>
        </form>
      )}

      {/* Muscle Group Filter Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(['All', ...MUSCLE_GROUPS] as const).map((g) => {
          const active = selectedGroup === g;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGroup(g)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              {g} <span className="opacity-70 font-mono-num ml-1">{groupCounts[g] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* Premium Exercise Grid with Live Animation Previews */}
      {filtered.length === 0 ? (
        <div className="card-premium rounded-2xl px-6 py-10 text-center">
          <Dumbbell className="w-6 h-6 text-[var(--text-muted)] mx-auto mb-2" />
          <p className="text-sm text-[var(--text-secondary)]">
            No exercises match your search. You can create a custom exercise above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((ex) => {
            const pr = prMap.get(ex.id);
            const guide = getExerciseGuide(ex);
            const difficulty = guide?.difficulty ?? ex.difficulty ?? 'Intermediate';

            return (
              <article
                key={ex.id}
                className="card-premium card-premium-interactive rounded-2xl p-4 flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-3">
                  {/* Clickable Live Animation Thumbnail */}
                  <button
                    type="button"
                    onClick={() => onViewExercise(ex)}
                    className="block w-full text-left cursor-pointer focus:outline-none group"
                    aria-label={`View ${ex.name} demonstration`}
                  >
                    <ExerciseAnimation
                      demoKey={guide?.demoKey ?? ex.demoKey}
                      exerciseName={ex.name}
                      muscleGroup={ex.muscleGroup}
                      variant="thumbnail"
                    />
                  </button>

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onViewExercise(ex)}
                        className="text-left text-base font-semibold text-[var(--text-primary)] hover:text-[var(--accent-text)] transition-colors leading-snug cursor-pointer"
                      >
                        {ex.name}
                      </button>
                      {ex.isCustom && (
                        <button
                          type="button"
                          onClick={() => onDeleteCustomExercise(ex)}
                          className="p-1.5 -mr-1.5 -mt-1 rounded-lg text-[var(--text-muted)] hover:text-red-400 hover:bg-[var(--bg-surface-hover)] cursor-pointer shrink-0"
                          aria-label={`Delete custom exercise ${ex.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {ex.muscleGroup} · {ex.equipment} · {difficulty}
                      {ex.isCustom ? ' · Custom' : ''}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] space-y-2.5">
                  <div className="text-xs text-[var(--text-secondary)]">
                    {pr ? (
                      <div className="flex items-center justify-between gap-2 font-mono-num">
                        <span className="text-[var(--text-primary)] font-medium">
                          Best {formatWeight(pr.maxWeight.value, unit)} × {pr.maxWeight.reps}
                        </span>
                        <span className="text-[var(--text-muted)]">
                          {formatShortDate(pr.maxWeight.date)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-[var(--text-muted)]">
                        Target {ex.defaultRepRange ? `${ex.defaultRepRange[0]}–${ex.defaultRepRange[1]} reps` : '8–12 reps'} · Not logged yet
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onViewExercise(ex)}
                      className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] hover:bg-[var(--bg-surface-hover)] text-xs font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">View Demonstration</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickLogExercise(ex)}
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg bg-[var(--accent-soft)] hover:bg-[var(--accent)] text-[var(--accent-text)] hover:text-[var(--accent-ink)] text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Log Lift
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
