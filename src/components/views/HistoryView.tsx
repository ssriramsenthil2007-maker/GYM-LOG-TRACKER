import React, { useMemo, useState } from 'react';
import {
  Search,
  Edit3,
  Trash2,
  Download,
  History as HistoryIcon,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { MuscleGroup, WeightUnit, WorkoutLog } from '../../types/gym';
import { MUSCLE_GROUPS } from '../../data/exercises';
import {
  estimateE1RM,
  formatFullDate,
  formatVolume,
  formatWeight,
  getBestSet,
  getTopWeightSet,
  getWorkoutTotalReps,
  getWorkoutVolumeKg,
} from '../../utils/calculations';
import { EmptyState } from '../EmptyState';

interface HistoryViewProps {
  workouts: WorkoutLog[];
  unit: WeightUnit;
  onEditWorkout: (workout: WorkoutLog) => void;
  onDeleteWorkout: (workout: WorkoutLog) => void;
  onExportCSV: () => void;
  onGoLog: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  workouts,
  unit,
  onEditWorkout,
  onDeleteWorkout,
  onExportCSV,
  onGoLog,
}) => {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'All'>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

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
        description="Every workout you save will be permanently recorded here with exact weights, reps, sets, notes, and dates."
        actionLabel="Log Your First Workout"
        onAction={onGoLog}
      />
    );
  }

  return (
    <div className="space-y-5">
      {/* Filter Toolbar */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 space-y-3">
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
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-6 py-10 text-center">
          <p className="text-sm text-[var(--text-secondary)]">
            No workouts match your current search or date filters.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="hidden md:grid grid-cols-12 gap-4 px-5 py-3 border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)]">
            <span className="col-span-2">Date</span>
            <span className="col-span-4">Exercise</span>
            <span className="col-span-2 text-right">Sets / Reps</span>
            <span className="col-span-2 text-right">Top / Volume</span>
            <span className="col-span-2 text-right">Actions</span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {filtered.map((w) => {
              const expanded = expandedId === w.id;
              const vol = getWorkoutVolumeKg(w.sets);
              const totalReps = getWorkoutTotalReps(w.sets);
              const topSet = getTopWeightSet(w.sets);
              const bestSet = getBestSet(w.sets);
              const e1rm = bestSet ? estimateE1RM(bestSet.weightKg, bestSet.reps) : 0;

              return (
                <div key={w.id} className="transition-colors hover:bg-[var(--bg-surface-hover)]/50">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 px-5 py-4 items-center">
                    <div className="md:col-span-2">
                      <span className="text-xs font-mono-num text-[var(--text-secondary)]">
                        {formatFullDate(w.date)}
                      </span>
                    </div>

                    <div className="md:col-span-4 min-w-0">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : w.id)}
                        className="text-left group cursor-pointer w-full"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)] truncate group-hover:text-[var(--accent-text)] transition-colors">
                            {w.exerciseName}
                          </span>
                          {expanded ? (
                            <ChevronUp className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                          )}
                        </div>
                        <div className="text-xs text-[var(--text-muted)] mt-0.5">
                          {w.muscleGroup}
                          {w.effort ? ` · ${w.effort[0].toUpperCase() + w.effort.slice(1)} effort` : ''}
                        </div>
                      </button>
                    </div>

                    <div className="md:col-span-2 flex md:justify-end items-center justify-between text-sm">
                      <span className="md:hidden text-xs text-[var(--text-muted)]">Sets / Reps</span>
                      <span className="font-mono-num text-[var(--text-primary)]">
                        {w.sets.length} sets · {totalReps} reps
                      </span>
                    </div>

                    <div className="md:col-span-2 flex md:flex-col md:items-end justify-between text-sm">
                      <span className="md:hidden text-xs text-[var(--text-muted)]">Top / Volume</span>
                      <div className="text-right">
                        <div className="font-mono-num font-medium text-[var(--text-primary)]">
                          {topSet ? formatWeight(topSet.weightKg, unit) : '—'}
                        </div>
                        <div className="font-mono-num text-xs text-[var(--text-muted)]">
                          {formatVolume(vol, unit)} vol
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 flex items-center md:justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onEditWorkout(w)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                        aria-label={`Edit ${w.exerciseName}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span className="md:hidden lg:inline">Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteWorkout(w)}
                        className="inline-flex items-center justify-center p-1.5 rounded-lg border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-red-400 hover:border-red-500/40 cursor-pointer"
                        aria-label={`Delete ${w.exerciseName}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="px-5 pb-4 pt-1 border-t border-[var(--border-subtle)]/60 bg-[var(--bg-elevated)]/60">
                      <div className="flex flex-wrap gap-x-8 gap-y-3 py-2 text-sm">
                        <div className="flex-1 min-w-[220px]">
                          <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
                            Set Breakdown
                          </p>
                          <div className="space-y-1">
                            {w.sets.map((s, idx) => (
                              <div
                                key={s.id}
                                className="flex items-center justify-between max-w-xs text-xs font-mono-num"
                              >
                                <span className="text-[var(--text-muted)]">Set {idx + 1}</span>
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
                        <div className="min-w-[180px] space-y-1.5 text-xs">
                          <p className="font-medium text-[var(--text-muted)]">Session Metrics</p>
                          <p className="font-mono-num text-[var(--text-primary)]">
                            Est. 1RM: {formatWeight(e1rm, unit)}
                          </p>
                          <p className="font-mono-num text-[var(--text-primary)]">
                            Total Volume: {formatVolume(vol, unit)}
                          </p>
                          {w.notes && (
                            <p className="pt-1 text-[var(--text-secondary)] max-w-md">
                              Notes: {w.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
