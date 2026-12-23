import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { CalendarRange, ChevronLeft, ChevronRight } from 'lucide-react';
import { WeightUnit, WorkoutLog } from '../../types/gym';
import {
  addWeeksISO,
  computeWeekComparison,
  estimateE1RM,
  formatVolume,
  formatWeekRange,
  formatWeight,
  getBestSet,
  getTodayISO,
  getTopWeightSet,
  getWeekEndISO,
  getWeekStartISO,
  getWorkoutVolumeKg,
  kgToDisplay,
} from '../../utils/calculations';
import { EmptyState } from '../EmptyState';

interface WeeklyProgressViewProps {
  workouts: WorkoutLog[];
  unit: WeightUnit;
  onGoLog: () => void;
}

type ChartMetric = 'topWeight' | 'e1rm' | 'volume';

export const WeeklyProgressView: React.FC<WeeklyProgressViewProps> = ({
  workouts,
  unit,
  onGoLog,
}) => {
  const currentWeekStart = getWeekStartISO(getTodayISO());
  const [selectedWeekStart, setSelectedWeekStart] = useState<string>(currentWeekStart);
  const [chartMetric, setChartMetric] = useState<ChartMetric>('topWeight');

  // All distinct weeks with logged data + current week
  const availableWeeks = useMemo(() => {
    const set = new Set<string>([currentWeekStart]);
    for (const w of workouts) {
      set.add(getWeekStartISO(w.date));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [workouts, currentWeekStart]);

  const trackedExercises = useMemo(() => {
    const map = new Map<string, string>();
    for (const w of workouts) {
      map.set(w.exerciseId, w.exerciseName);
    }
    return Array.from(map.entries())
      .map(([id, name]) => ({ id, name }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [workouts]);

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>('');
  const activeExerciseId =
    selectedExerciseId && trackedExercises.some((e) => e.id === selectedExerciseId)
      ? selectedExerciseId
      : trackedExercises[0]?.id ?? '';

  const comparison = useMemo(
    () => computeWeekComparison(workouts, selectedWeekStart),
    [workouts, selectedWeekStart]
  );

  // Build week-by-week progression series for the chosen exercise
  const exerciseProgressionData = useMemo(() => {
    if (!activeExerciseId) return [];
    const logs = workouts.filter((w) => w.exerciseId === activeExerciseId);
    if (logs.length === 0) return [];

    const byWeek = new Map<
      string,
      { topWeightKg: number; e1rmKg: number; volumeKg: number; avgReps: number; sets: number }
    >();

    for (const log of logs) {
      const wk = getWeekStartISO(log.date);
      const top = getTopWeightSet(log.sets);
      const best = getBestSet(log.sets);
      const vol = getWorkoutVolumeKg(log.sets);
      const e1rm = best ? estimateE1RM(best.weightKg, best.reps) : 0;
      const totalReps = log.sets.reduce((s, r) => s + r.reps, 0);

      const cur = byWeek.get(wk);
      if (!cur) {
        byWeek.set(wk, {
          topWeightKg: top?.weightKg ?? 0,
          e1rmKg: e1rm,
          volumeKg: vol,
          avgReps: log.sets.length ? totalReps / log.sets.length : 0,
          sets: log.sets.length,
        });
      } else {
        cur.topWeightKg = Math.max(cur.topWeightKg, top?.weightKg ?? 0);
        cur.e1rmKg = Math.max(cur.e1rmKg, e1rm);
        cur.volumeKg += vol;
        cur.sets += log.sets.length;
      }
    }

    return Array.from(byWeek.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([wk, stats], idx) => ({
        weekLabel: `Wk ${idx + 1}`,
        rangeLabel: formatWeekRange(wk),
        topWeight: Math.round(kgToDisplay(stats.topWeightKg, unit) * 10) / 10,
        e1rm: Math.round(kgToDisplay(stats.e1rmKg, unit) * 10) / 10,
        volume: Math.round(kgToDisplay(stats.volumeKg, unit)),
        reps: Math.round(stats.avgReps * 10) / 10,
      }));
  }, [workouts, activeExerciseId, unit]);

  const activeExerciseName =
    trackedExercises.find((e) => e.id === activeExerciseId)?.name ?? '';

  if (workouts.length === 0) {
    return (
      <EmptyState
        icon={CalendarRange}
        title="No Weekly Data Yet"
        description="Once you log workouts across weeks, you can browse any previous week, compare volume and top weights side by side, and track lift-by-lift progression."
        actionLabel="Log Your First Workout"
        onAction={onGoLog}
      />
    );
  }

  const formatDelta = (delta: number | null, suffix = '') => {
    if (delta === null) return 'No prev wk';
    if (Math.abs(delta) < 0.05) return 'Unchanged';
    const sign = delta > 0 ? '+' : '';
    return `${sign}${delta.toLocaleString()}${suffix}`;
  };

  return (
    <div className="space-y-6">
      {/* Week Selector */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedWeekStart(addWeeksISO(selectedWeekStart, -1))}
            className="p-2 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] cursor-pointer"
            aria-label="Previous week"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="px-2">
            <p className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              {selectedWeekStart === currentWeekStart ? 'Current Week' : 'Selected Week'}
            </p>
            <p className="text-xs font-mono-num text-[var(--text-muted)] mt-1">
              {formatWeekRange(selectedWeekStart)}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSelectedWeekStart(addWeeksISO(selectedWeekStart, 1))}
            disabled={selectedWeekStart >= currentWeekStart}
            className="p-2 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            aria-label="Next week"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedWeekStart}
            onChange={(e) => setSelectedWeekStart(e.target.value)}
            aria-label="Jump to week"
            className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-mono-num text-[var(--text-primary)]"
          >
            {availableWeeks.map((wk) => (
              <option key={wk} value={wk}>
                {wk === currentWeekStart ? 'This week — ' : ''}
                {formatWeekRange(wk)}
              </option>
            ))}
          </select>
          {selectedWeekStart !== currentWeekStart && (
            <button
              type="button"
              onClick={() => setSelectedWeekStart(currentWeekStart)}
              className="h-9 px-3 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
            >
              Today
            </button>
          )}
        </div>
      </div>

      {/* Week vs Previous Week KPIs */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Workout Days</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[var(--text-primary)] leading-none">
            {comparison.workoutDays}
          </p>
          <p className="mt-2 text-xs font-mono-num text-[var(--text-secondary)]">
            Prev week: {comparison.prevWorkoutDays}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Sets</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[var(--text-primary)] leading-none">
            {comparison.totalSets}
          </p>
          <p className="mt-2 text-xs font-mono-num text-[var(--text-secondary)]">
            Prev week: {comparison.prevTotalSets}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Reps</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[var(--text-primary)] leading-none">
            {comparison.totalReps.toLocaleString()}
          </p>
          <p className="mt-2 text-xs font-mono-num text-[var(--text-secondary)]">
            Prev week: {comparison.prevTotalReps.toLocaleString()}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Volume</p>
          <p className="mt-2 font-display text-3xl font-bold tabular-nums text-[var(--accent-text)] leading-none">
            {formatVolume(comparison.totalVolumeKg, unit)}
          </p>
          <p className="mt-2 text-xs font-mono-num text-[var(--text-secondary)]">
            vs prev: {formatDelta(comparison.volumeDeltaPct, '%')}
          </p>
        </div>
      </section>

      {/* Weekly Exercise Comparison Table */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Week Breakdown & Comparison
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Comparing {formatWeekRange(selectedWeekStart)} against {formatWeekRange(comparison.prevWeekStart)}
            </p>
          </div>
        </div>

        {comparison.exercises.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-[var(--text-secondary)]">
            No workouts recorded between {selectedWeekStart} and {getWeekEndISO(selectedWeekStart)}.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-xs font-medium text-[var(--text-muted)]">
                  <th className="py-3 px-5">Exercise</th>
                  <th className="py-3 px-4 text-right">Top Weight</th>
                  <th className="py-3 px-4 text-right">Sets × Avg Reps</th>
                  <th className="py-3 px-4 text-right">Volume</th>
                  <th className="py-3 px-5 text-right">vs Previous Week</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {comparison.exercises.map((row) => {
                  const weightDeltaDisplay =
                    row.weightDeltaKg !== null
                      ? Math.round(kgToDisplay(row.weightDeltaKg, unit) * 10) / 10
                      : null;
                  const volColor =
                    row.volumeDeltaPct === null
                      ? 'text-[var(--text-muted)]'
                      : row.volumeDeltaPct > 0
                      ? 'text-[var(--accent-text)]'
                      : row.volumeDeltaPct < 0
                      ? 'text-amber-400'
                      : 'text-[var(--text-secondary)]';

                  return (
                    <tr
                      key={row.exerciseId}
                      className="hover:bg-[var(--bg-surface-hover)]/50 transition-colors"
                    >
                      <td className="py-3.5 px-5">
                        <button
                          type="button"
                          onClick={() => setSelectedExerciseId(row.exerciseId)}
                          className="text-left cursor-pointer group"
                        >
                          <div className="font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors">
                            {row.exerciseName}
                          </div>
                          <div className="text-xs text-[var(--text-muted)]">{row.muscleGroup}</div>
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-[var(--text-primary)]">
                        {formatWeight(row.topWeightKg, unit)}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-[var(--text-primary)]">
                        {row.sets} × {row.avgReps}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-num text-[var(--text-primary)]">
                        {formatVolume(row.volumeKg, unit)}
                      </td>
                      <td className="py-3.5 px-5 text-right font-mono-num text-xs">
                        {row.prevTopWeightKg !== null ? (
                          <div>
                            <span className={volColor}>
                              {formatDelta(row.volumeDeltaPct, '% vol')}
                            </span>
                            <div className="text-[var(--text-muted)] mt-0.5">
                              {weightDeltaDisplay !== null && Math.abs(weightDeltaDisplay) > 0
                                ? `${weightDeltaDisplay > 0 ? '+' : ''}${weightDeltaDisplay} ${unit.toUpperCase()} top`
                                : 'Same top weight'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[var(--text-muted)]">Not logged prev wk</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Exercise Progression Line Chart */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              {activeExerciseName ? `${activeExerciseName} Progression` : 'Exercise Progression'}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Weekly progression across every logged week
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={activeExerciseId}
              onChange={(e) => setSelectedExerciseId(e.target.value)}
              aria-label="Select exercise for progression chart"
              className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs sm:text-sm text-[var(--text-primary)]"
            >
              {trackedExercises.map((ex) => (
                <option key={ex.id} value={ex.id}>
                  {ex.name}
                </option>
              ))}
            </select>

            <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              {([
                { id: 'topWeight', label: 'Weight' },
                { id: 'e1rm', label: 'Est. 1RM' },
                { id: 'volume', label: 'Volume' },
              ] as const).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setChartMetric(m.id)}
                  className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    chartMetric === m.id
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={exerciseProgressionData}
              margin={{ top: 10, right: 16, left: 0, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="weekLabel"
                stroke="var(--chart-axis)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="var(--chart-axis)"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                width={52}
                domain={['auto', 'auto']}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-surface)',
                  border: '1px solid var(--border-strong)',
                  borderRadius: '10px',
                  color: 'var(--text-primary)',
                  fontSize: '12px',
                }}
                labelFormatter={(_, payload) => {
                  const p = payload?.[0]?.payload;
                  return p ? `${p.weekLabel} (${p.rangeLabel})` : '';
                }}
                formatter={(value: unknown) => [
                  `${Number(value).toLocaleString()} ${unit.toUpperCase()}`,
                  chartMetric === 'topWeight'
                    ? 'Top Weight'
                    : chartMetric === 'e1rm'
                    ? 'Est. 1RM'
                    : 'Weekly Volume',
                ]}
              />
              <Line
                type="monotone"
                dataKey={chartMetric}
                stroke="var(--chart-line)"
                strokeWidth={2.5}
                dot={{ r: 4, fill: 'var(--chart-line)', strokeWidth: 0 }}
                activeDot={{ r: 6, fill: 'var(--chart-line)' }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Week-by-Week text progression summary */}
        {exerciseProgressionData.length > 0 && (
          <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {exerciseProgressionData.slice(-5).map((pt) => (
              <div
                key={pt.weekLabel}
                className="p-3 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]"
              >
                <p className="text-[11px] font-medium text-[var(--text-muted)]">
                  {pt.weekLabel}
                </p>
                <p className="mt-1 font-mono-num text-sm font-semibold text-[var(--text-primary)]">
                  {pt.topWeight} {unit.toUpperCase()} × {pt.reps}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
