import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { MuscleGroup, WeightUnit, WorkoutLog } from '../../types/gym';
import { MUSCLE_GROUPS } from '../../data/exercises';
import {
  estimateE1RM,
  formatMonthLabel,
  formatShortDate,
  getBestSet,
  getMonthKey,
  getTopWeightSet,
  getWeekStartISO,
  getWorkoutTotalReps,
  getWorkoutVolumeKg,
  kgToDisplay,
} from '../../utils/calculations';
import { EmptyState } from '../EmptyState';

interface AnalyticsViewProps {
  workouts: WorkoutLog[];
  unit: WeightUnit;
  onGoLog: () => void;
}

type Granularity = 'weekly' | 'monthly' | 'custom';

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({
  workouts,
  unit,
  onGoLog,
}) => {
  const [granularity, setGranularity] = useState<Granularity>('weekly');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'All'>('All');
  const [exerciseFilter, setExerciseFilter] = useState<string>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const availableExercises = useMemo(() => {
    const map = new Map<string, { id: string; name: string; muscleGroup: MuscleGroup }>();
    for (const w of workouts) {
      if (muscleFilter !== 'All' && w.muscleGroup !== muscleFilter) continue;
      map.set(w.exerciseId, {
        id: w.exerciseId,
        name: w.exerciseName,
        muscleGroup: w.muscleGroup,
      });
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [workouts, muscleFilter]);

  const activeExerciseFilter =
    exerciseFilter !== 'All' && availableExercises.some((e) => e.id === exerciseFilter)
      ? exerciseFilter
      : 'All';

  const filteredLogs = useMemo(() => {
    return workouts
      .filter((w) => {
        if (muscleFilter !== 'All' && w.muscleGroup !== muscleFilter) return false;
        if (activeExerciseFilter !== 'All' && w.exerciseId !== activeExerciseFilter) return false;
        if (granularity === 'custom') {
          if (dateFrom && w.date < dateFrom) return false;
          if (dateTo && w.date > dateTo) return false;
        }
        return true;
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [workouts, muscleFilter, activeExerciseFilter, granularity, dateFrom, dateTo]);

  // Time-series buckets (weekly / monthly / daily for custom)
  const timeSeriesData = useMemo(() => {
    const buckets = new Map<
      string,
      {
        label: string;
        volumeKg: number;
        totalReps: number;
        maxWeightKg: number;
        maxE1RMKg: number;
        sets: number;
      }
    >();

    for (const log of filteredLogs) {
      const key =
        granularity === 'monthly'
          ? getMonthKey(log.date)
          : granularity === 'weekly'
          ? getWeekStartISO(log.date)
          : log.date;

      const label =
        granularity === 'monthly' ? formatMonthLabel(key) : formatShortDate(key);

      const top = getTopWeightSet(log.sets);
      const best = getBestSet(log.sets);
      const vol = getWorkoutVolumeKg(log.sets);
      const reps = getWorkoutTotalReps(log.sets);
      const e1rm = best ? estimateE1RM(best.weightKg, best.reps) : 0;

      const cur = buckets.get(key);
      if (!cur) {
        buckets.set(key, {
          label,
          volumeKg: vol,
          totalReps: reps,
          maxWeightKg: top?.weightKg ?? 0,
          maxE1RMKg: e1rm,
          sets: log.sets.length,
        });
      } else {
        cur.volumeKg += vol;
        cur.totalReps += reps;
        cur.maxWeightKg = Math.max(cur.maxWeightKg, top?.weightKg ?? 0);
        cur.maxE1RMKg = Math.max(cur.maxE1RMKg, e1rm);
        cur.sets += log.sets.length;
      }
    }

    return Array.from(buckets.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => ({
        label: v.label,
        volume: Math.round(kgToDisplay(v.volumeKg, unit)),
        reps: v.totalReps,
        weight: Math.round(kgToDisplay(v.maxWeightKg, unit) * 10) / 10,
        e1rm: Math.round(kgToDisplay(v.maxE1RMKg, unit) * 10) / 10,
        sets: v.sets,
      }));
  }, [filteredLogs, granularity, unit]);

  // Muscle group frequency (respects custom date range when active)
  const muscleFrequencyData = useMemo(() => {
    const counts = new Map<MuscleGroup, { sessions: number; sets: number }>();
    for (const g of MUSCLE_GROUPS) counts.set(g, { sessions: 0, sets: 0 });

    const source = workouts.filter((w) => {
      if (granularity === 'custom') {
        if (dateFrom && w.date < dateFrom) return false;
        if (dateTo && w.date > dateTo) return false;
      }
      return true;
    });

    for (const log of source) {
      const entry = counts.get(log.muscleGroup);
      if (entry) {
        entry.sessions += 1;
        entry.sets += log.sets.length;
      }
    }

    return MUSCLE_GROUPS.map((g) => ({
      muscle: g,
      entries: counts.get(g)?.sessions ?? 0,
      sets: counts.get(g)?.sets ?? 0,
    })).sort((a, b) => b.sets - a.sets);
  }, [workouts, granularity, dateFrom, dateTo]);

  if (workouts.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title="No Analytics Data Yet"
        description="Once you log workouts, this dashboard plots strength progression, training volume, repetitions, and muscle-group training frequency directly from your real logs."
        actionLabel="Log Your First Workout"
        onAction={onGoLog}
      />
    );
  }

  const tooltipStyle = {
    backgroundColor: 'var(--bg-surface)',
    border: '1px solid var(--border-strong)',
    borderRadius: '10px',
    color: 'var(--text-primary)',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            {([
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
              { id: 'custom', label: 'Custom Range' },
            ] as const).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGranularity(opt.id)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  granularity === opt.id
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {granularity === 'custom' && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="Start date"
                className="h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num"
              />
              <span>to</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="End date"
                className="h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={muscleFilter}
            onChange={(e) => {
              setMuscleFilter(e.target.value as MuscleGroup | 'All');
              setExerciseFilter('All');
            }}
            aria-label="Filter analytics by muscle group"
            className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs sm:text-sm text-[var(--text-primary)]"
          >
            <option value="All">All Muscle Groups</option>
            {MUSCLE_GROUPS.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>

          <select
            value={activeExerciseFilter}
            onChange={(e) => setExerciseFilter(e.target.value)}
            aria-label="Filter analytics by exercise"
            className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs sm:text-sm text-[var(--text-primary)]"
          >
            <option value="All">All Exercises</option>
            {availableExercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Charts Grid */}
      {timeSeriesData.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No workout data falls within the selected filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Strength Progression (Est. 1RM & Top Weight) */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Strength & Weight Over Time
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)] mb-4">
              {granularity === 'monthly' ? 'Monthly' : granularity === 'weekly' ? 'Weekly' : 'Session'} peak weight vs estimated 1RM ({unit.toUpperCase()})
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={timeSeriesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} width={48} domain={['auto', 'auto']} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line
                    type="monotone"
                    dataKey="e1rm"
                    name={`Est. 1RM (${unit.toUpperCase()})`}
                    stroke="var(--chart-line)"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: 'var(--chart-line)', strokeWidth: 0 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    name={`Max Weight (${unit.toUpperCase()})`}
                    stroke="#38bdf8"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ r: 3, fill: '#38bdf8', strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Training Volume Over Time */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Training Volume Over Time
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)] mb-4">
              Cumulative weight × reps ({unit.toUpperCase()})
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeSeriesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} width={52} tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="volume"
                    name={`Volume (${unit.toUpperCase()})`}
                    fill="var(--chart-line)"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Repetitions Over Time */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Repetitions Over Time
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)] mb-4">
              Total repetitions logged per period
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timeSeriesData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="label" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} width={44} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="reps"
                    name="Total Reps"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* Muscle-Group Training Frequency */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Muscle-Group Frequency
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)] mb-4">
              Total logged sets per category
            </p>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={muscleFrequencyData}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" horizontal={false} />
                  <XAxis type="number" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    type="category"
                    dataKey="muscle"
                    stroke="var(--chart-axis)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                    width={72}
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar
                    dataKey="sets"
                    name="Total Sets"
                    fill="var(--chart-line)"
                    radius={[0, 4, 4, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
