import React, { useMemo, useState } from 'react';
import {
  Search,
  Edit3,
  Trash2,
  Download,
  History as HistoryIcon,
  ChevronDown,
  ChevronUp,
  Clock,
  Check,
} from 'lucide-react';
import { Exercise, MuscleGroup, WeightUnit, WorkoutLog } from '../../types/gym';
import { MUSCLE_GROUPS } from '../../data/exercises';
import {
  estimateE1RM,
  formatDuration,
  formatFullDate,
  formatVolume,
  formatWeight,
  getBestSet,
  getTopWeightSet,
  getWorkoutTotalReps,
  getWorkoutVolumeKg,
} from '../../utils/calculations';
import { EmptyState } from '../EmptyState';
import { ExerciseAnimation } from '../ExerciseAnimation';

interface HistoryViewProps {
  workouts: WorkoutLog[];
  exercises: Exercise[];
  unit: WeightUnit;
  onEditWorkout: (workout: WorkoutLog) => void;
  onDeleteWorkout: (workout: WorkoutLog) => void;
  onViewExercise: (exercise: Exercise) => void;
  onExportCSV: () => void;
  onGoLog: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  workouts,
  exercises,
  unit,
  onEditWorkout,
  onDeleteWorkout,
  onViewExercise,
  onExportCSV,
  onGoLog,
}) => {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'All'>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const exerciseMap = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...workouts]
      .filter((w) => {
        if (muscleFilter !== 'All' && w.muscleGroup !== muscleFilter) return false;
        if (dateFrom && w.date < dateFrom) return false;
        if (dateTo && w.date > dateTo) return false;
        if (q) {
          const hay = `${w.exerciseName} ${w.muscleGroup} ${w.notes ?? ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) =>
        a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)
      );
  }, [workouts, search, muscleFilter, dateFrom, dateTo]);

  const totalFilteredVolume = useMemo(
    () => filtered.reduce((acc, w) => acc + getWorkoutVolumeKg(w.sets), 0),
    [filtered]
  );

  const hasFilters = Boolean(search || muscleFilter !== 'All' || dateFrom || dateTo);

  if (workouts.length === 0) {
    return (
      <EmptyState
        icon={HistoryIcon}
        title="No Workouts Logged Yet"
        description="Every workout you save will be permanently recorded here with exact weights, reps, sets, duration, notes, and dates."
        actionLabel="Log Your First Workout"
        onAction={onGoLog}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="card-premium rounded-2xl p-4 space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search exercises or notes..."
              className="w-full h-10 pl-9 pr-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)]"
            />
          </div>

          <select
            value={muscleFilter}
            onChange={(e) => setMuscleFilter(e.target.value as MuscleGroup | 'All')}
            aria-label="Filter by muscle group"
            className="h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)]"
          >
            <option value="All">All Muscle Groups</option>
            {MUSCLE_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
            <label className="inline-flex items-center gap-1.5">
              <span>From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="h-8 px-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num"
              />
            </label>
            <label className="inline-flex items-center gap-1.5">
              <span>To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="h-8 px-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num"
              />
            </label>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setMuscleFilter('All');
                  setDateFrom('');
                  setDateTo('');
                }}
                className="text-xs font-medium text-[var(--accent-text)] hover:underline ml-1 cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>

          <div className="text-xs text-[var(--text-muted)] font-mono-num">
            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
            <span className="mx-1.5" aria-hidden="true">·</span>
            {formatVolume(totalFilteredVolume, unit)} volume
          </div>
        </div>
      </div>

      {/* Results List */}
      {filtered.length === 0 ? (
        <div className="card-premium rounded-2xl px-6 py-10 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No workouts match your current search or date filters.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((w) => {
            const expanded = expandedId === w.id;
            const vol = getWorkoutVolumeKg(w.sets);
            const totalReps = getWorkoutTotalReps(w.sets);
            const topSet = getTopWeightSet(w.sets);
            const bestSet = getBestSet(w.sets);
            const e1rm = bestSet ? estimateE1RM(bestSet.weightKg, bestSet.reps) : 0;
            const exObj = exerciseMap.get(w.exerciseId);
            const durationText = formatDuration(w.durationSeconds);

            return (
              <article
                key={w.id}
                className="card-premium card-premium-interactive rounded-2xl overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-4">
                  {/* Animation Thumbnail */}
                  <button
                    type="button"
                    onClick={() => exObj && onViewExercise(exObj)}
                    className="w-full md:w-28 shrink-0 cursor-pointer focus:outline-none"
                    aria-label={`View ${w.exerciseName} demonstration`}
                  >
                    <ExerciseAnimation
                      demoKey={exObj?.demoKey}
                      exerciseName={w.exerciseName}
                      muscleGroup={w.muscleGroup}
                      variant="thumbnail"
                    />
                  </button>

                  {/* Primary Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--text-muted)]">
                      <span className="font-mono-num">{formatFullDate(w.date)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{w.muscleGroup}</span>
                      {durationText && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-mono-num text-[var(--accent-text)]">
                            <Clock className="w-3 h-3" />
                            {durationText}
                          </span>
                        </>
                      )}
                      {w.effort && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{w.effort[0].toUpperCase() + w.effort.slice(1)} effort</span>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : w.id)}
                      className="mt-1 inline-flex items-center gap-1.5 text-left group cursor-pointer"
                    >
                      <h3 className="text-base sm:text-lg font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                        {w.exerciseName}
                      </h3>
                      {expanded ? (
                        <ChevronUp className="w-4 h-4 text-[var(--text-muted)]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-[var(--text-muted)]" />
                      )}
                    </button>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-mono-num">
                      <span className="text-[var(--accent-text)] font-semibold">
                        Top {topSet ? formatWeight(topSet.weightKg, unit) : '—'}
                      </span>
                      <span className="text-[var(--text-primary)]">
                        {w.sets.length} sets · {totalReps} reps
                      </span>
                      <span className="text-[var(--text-secondary)]">
                        {formatVolume(vol, unit)} volume
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditWorkout(w)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteWorkout(w)}
                      className="inline-flex items-center justify-center p-2 rounded-lg border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/40 cursor-pointer"
                      aria-label={`Delete ${w.exerciseName}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {expanded && (
                  <div className="px-5 pb-4 pt-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40">
                    <div className="flex flex-wrap gap-x-10 gap-y-3 text-sm">
                      <div className="flex-1 min-w-[240px]">
                        <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
                          Set Breakdown
                        </p>
                        <div className="space-y-1.5">
                          {w.sets.map((s, idx) => (
                            <div
                              key={s.id}
                              className="flex items-center justify-between max-w-sm text-xs font-mono-num"
                            >
                              <span className="text-[var(--text-muted)] inline-flex items-center gap-1.5">
                                {s.completed && <Check className="w-3 h-3 text-[var(--accent-text)]" />}
                                Set {idx + 1}
                              </span>
                              <span className="text-[var(--text-primary)]">
                                {formatWeight(s.weightKg, unit)} × {s.reps} reps
                              </span>
                              <span className="text-[var(--text-muted)]">
                                {formatVolume(s.weightKg * s.reps, unit)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="min-w-[200px] space-y-1.5 text-xs">
                        <p className="font-medium text-[var(--text-muted)]">Session Summary</p>
                        <p className="font-mono-num text-[var(--text-primary)]">
                          Est. 1RM: {formatWeight(e1rm, unit)}
                        </p>
                        <p className="font-mono-num text-[var(--text-primary)]">
                          Total Volume: {formatVolume(vol, unit)}
                        </p>
                        {durationText && (
                          <p className="font-mono-num text-[var(--text-primary)]">
                            Workout Duration: {durationText}
                          </p>
                        )}
                        {w.notes && (
                          <p className="pt-1 text-[var(--text-secondary)] max-w-md">
                            Notes: {w.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
