import React, { useMemo, useState } from 'react';
import { Trophy, Search } from 'lucide-react';
import { ExercisePR, MuscleGroup, WeightUnit } from '../../types/gym';
import { MUSCLE_GROUPS } from '../../data/exercises';
import { formatShortDate, formatVolume, formatWeight } from '../../utils/calculations';
import { EmptyState } from '../EmptyState';

interface PersonalRecordsViewProps {
  records: ExercisePR[];
  unit: WeightUnit;
  onGoLog: () => void;
}

export const PersonalRecordsView: React.FC<PersonalRecordsViewProps> = ({
  records,
  unit,
  onGoLog,
}) => {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'All'>('All');

  const highlights = useMemo(() => {
    if (records.length === 0) return null;
    const heaviest = records.reduce((best, r) =>
      r.maxWeight.value > best.maxWeight.value ? r : best
    );
    const highestE1RM = records.reduce((best, r) =>
      r.bestE1RM.value > best.bestE1RM.value ? r : best
    );
    const highestVol = records.reduce((best, r) =>
      r.maxSessionVolume.value > best.maxSessionVolume.value ? r : best
    );
    const mostReps = records.reduce((best, r) =>
      r.maxReps.value > best.maxReps.value ? r : best
    );
    return { heaviest, highestE1RM, highestVol, mostReps };
  }, [records]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((r) => {
      if (muscleFilter !== 'All' && r.muscleGroup !== muscleFilter) return false;
      if (q && !`${r.exerciseName} ${r.muscleGroup}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [records, search, muscleFilter]);

  if (records.length === 0 || !highlights) {
    return (
      <EmptyState
        icon={Trophy}
        title="No Personal Records Yet"
        description="Log your first workouts to record baseline max weight, max reps, estimated 1RM, and session volume. Every future PR triggers a celebration alert."
        actionLabel="Log Your First Workout"
        onAction={onGoLog}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* All-Time Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Max Weight Lifted</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--accent-text)] tabular-nums leading-none">
            {formatWeight(highlights.heaviest.maxWeight.value, unit)}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] truncate">
            {highlights.heaviest.exerciseName} · {formatShortDate(highlights.heaviest.maxWeight.date)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Highest Est. 1RM</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {formatWeight(highlights.highestE1RM.bestE1RM.value, unit)}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] truncate">
            {highlights.highestE1RM.exerciseName} · {formatShortDate(highlights.highestE1RM.bestE1RM.date)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Maximum Repetitions</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {highlights.mostReps.maxReps.value} reps
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] truncate">
            {highlights.mostReps.exerciseName} · {formatShortDate(highlights.mostReps.maxReps.date)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Highest Session Volume</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {formatVolume(highlights.highestVol.maxSessionVolume.value, unit)}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] truncate">
            {highlights.highestVol.exerciseName} · {formatShortDate(highlights.highestVol.maxSessionVolume.date)}
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercise records..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
          />
        </div>
        <select
          value={muscleFilter}
          onChange={(e) => setMuscleFilter(e.target.value as MuscleGroup | 'All')}
          aria-label="Filter personal records by muscle group"
          className="h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
        >
          <option value="All">All Muscle Groups</option>
          {MUSCLE_GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </div>

      {/* Exercise-Specific PR Table */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Exercise-Specific Records
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Estimated 1RM calculated using the Epley formula: weight × (1 + reps / 30).
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)]">
                <th className="py-3 px-5">Exercise</th>
                <th className="py-3 px-4 text-right">Max Weight</th>
                <th className="py-3 px-4 text-right">Max Reps</th>
                <th className="py-3 px-4 text-right">Est. 1RM</th>
                <th className="py-3 px-5 text-right">Best Volume</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filtered.map((rec) => (
                <tr key={rec.exerciseId} className="hover:bg-[var(--bg-surface-hover)]/50 transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="font-medium text-[var(--text-primary)]">{rec.exerciseName}</div>
                    <div className="text-xs text-[var(--text-muted)]">
                      {rec.muscleGroup} · {rec.totalSessions} {rec.totalSessions === 1 ? 'session' : 'sessions'}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num">
                    <div className="text-[var(--text-primary)] font-medium">
                      {formatWeight(rec.maxWeight.value, unit)} × {rec.maxWeight.reps}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {formatShortDate(rec.maxWeight.date)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num">
                    <div className="text-[var(--text-primary)]">{rec.maxReps.value} reps</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      @ {formatWeight(rec.maxReps.weightKg ?? 0, unit)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono-num">
                    <div className="text-[var(--accent-text)] font-semibold">
                      {formatWeight(rec.bestE1RM.value, unit)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {formatShortDate(rec.bestE1RM.date)}
                    </div>
                  </td>
                  <td className="py-3.5 px-5 text-right font-mono-num">
                    <div className="text-[var(--text-primary)]">
                      {formatVolume(rec.maxSessionVolume.value, unit)}
                    </div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {formatShortDate(rec.maxSessionVolume.date)}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
