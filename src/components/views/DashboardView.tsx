import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { ArrowRight, Dumbbell, Plus } from 'lucide-react';
import {
  Exercise,
  NavSection,
  PredictionResult,
  UserSettings,
  WorkoutLog,
} from '../../types/gym';
import {
  addWeeksISO,
  calculateStrengthLevel,
  countWorkoutSessions,
  formatShortDate,
  formatVolume,
  formatWeight,
  getTodayISO,
  getTopWeightSet,
  getWeekEndISO,
  getWeekStartISO,
  getWorkoutVolumeKg,
  kgToDisplay,
} from '../../utils/calculations';

interface DashboardViewProps {
  workouts: WorkoutLog[];
  exercises: Exercise[];
  predictions: PredictionResult[];
  settings: UserSettings;
  onNavigate: (section: NavSection) => void;
  onApplyPrediction: (pred: PredictionResult) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  workouts,
  predictions,
  settings,
  onNavigate,
  onApplyPrediction,
}) => {
  const unit = settings.weightUnit;
  const todayISO = getTodayISO();
  const currentWeekStart = getWeekStartISO(todayISO);
  const currentWeekEnd = getWeekEndISO(currentWeekStart);

  const stats = useMemo(() => {
    const totalSessions = countWorkoutSessions(workouts);
    const uniqueExercises = new Set(workouts.map((w) => w.exerciseId)).size;
    const totalVolumeKg = workouts.reduce(
      (sum, w) => sum + getWorkoutVolumeKg(w.sets),
      0
    );

    const thisWeekLogs = workouts.filter(
      (w) => w.date >= currentWeekStart && w.date <= currentWeekEnd
    );
    const thisWeekSessions = countWorkoutSessions(thisWeekLogs);
    const thisWeekVolumeKg = thisWeekLogs.reduce(
      (sum, w) => sum + getWorkoutVolumeKg(w.sets),
      0
    );

    const strengthLevel = calculateStrengthLevel(workouts);

    return {
      totalSessions,
      totalEntries: workouts.length,
      uniqueExercises,
      totalVolumeKg,
      thisWeekSessions,
      thisWeekVolumeKg,
      strengthLevel,
    };
  }, [workouts, currentWeekStart, currentWeekEnd]);

  // Last 8 weeks volume chart
  const weeklyChartData = useMemo(() => {
    const data = [];
    for (let i = -7; i <= 0; i++) {
      const start = addWeeksISO(currentWeekStart, i);
      const end = getWeekEndISO(start);
      const logs = workouts.filter((w) => w.date >= start && w.date <= end);
      const volKg = logs.reduce((s, w) => s + getWorkoutVolumeKg(w.sets), 0);
      data.push({
        label: i === 0 ? 'This wk' : formatShortDate(start),
        volume: Math.round(kgToDisplay(volKg, unit)),
        days: countWorkoutSessions(logs),
      });
    }
    return data;
  }, [workouts, currentWeekStart, unit]);

  const recentWorkouts = useMemo(() => {
    return [...workouts]
      .sort((a, b) =>
        a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)
      )
      .slice(0, 6);
  }, [workouts]);

  const upcomingTargets = useMemo(() => predictions.slice(0, 4), [predictions]);

  const weeklyTargetPct = Math.min(
    100,
    Math.round((stats.thisWeekSessions / Math.max(1, settings.weeklyWorkoutTarget)) * 100)
  );

  // Clean zero-data welcome hero when brand new (no fake sample data!)
  if (workouts.length === 0) {
    return (
      <div className="space-y-6">
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.06em] text-[var(--accent-text)]">
              TRACK YOUR LIFTS. OWN YOUR PROGRESS.
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              Your personal gym journal is ready for Set 1.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              No fake numbers or placeholder logs here. Record your real weights, sets, and reps to unlock automatic weekly comparisons, personal record tracking, analytics, and realistic next-week progression targets.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('logger')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Log First Workout
              </button>
              <button
                type="button"
                onClick={() => onNavigate('exercises')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Dumbbell className="w-4 h-4" />
                Browse Exercise Library
              </button>
            </div>
          </div>
        </section>

        {/* Clean empty stat row confirming live zeros */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Workouts Completed', value: '0', sub: '0 exercise entries' },
            { label: 'Exercises Tracked', value: '0', sub: '8 muscle groups available' },
            { label: 'This Week', value: `0 / ${settings.weeklyWorkoutTarget}`, sub: 'Weekly session target' },
            { label: 'Total Volume', value: `0 ${unit.toUpperCase()}`, sub: 'Builds from logged sets' },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5"
            >
              <p className="text-xs font-medium text-[var(--text-muted)]">{kpi.label}</p>
              <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                {kpi.value}
              </p>
              <p className="mt-2 text-xs text-[var(--text-muted)]">{kpi.sub}</p>
            </div>
          ))}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Hero KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Workouts Completed</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
            {stats.totalSessions}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] font-mono-num">
            {stats.totalEntries} {stats.totalEntries === 1 ? 'exercise entry' : 'exercise entries'}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Exercises Tracked</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
            {stats.uniqueExercises}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            Across logged sessions
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">This Week</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--accent-text)] tabular-nums leading-none">
            {stats.thisWeekSessions} / {settings.weeklyWorkoutTarget}
          </p>
          <div className="mt-3 h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${weeklyTargetPct}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs font-medium text-[var(--text-muted)]">Total Training Volume</p>
          <p className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
            {formatVolume(stats.totalVolumeKg, unit)}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] font-mono-num">
            {formatVolume(stats.thisWeekVolumeKg, unit)} this week
          </p>
        </div>
      </section>

      {/* Middle Row: Weekly Progress Chart + Strength Level & Goal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                Weekly Training Volume
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Last 8 weeks · total weight × reps ({unit.toUpperCase()})
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('weekly')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer whitespace-nowrap"
            >
              Open Weekly Tracker
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                <XAxis
                  dataKey="label"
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
                  width={54}
                  tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))}
                />
                <Tooltip
                  cursor={{ fill: 'var(--bg-surface-hover)', opacity: 0.6 }}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '10px',
                    color: 'var(--text-primary)',
                    fontSize: '12px',
                  }}
                  formatter={(value: unknown) => [
                    `${Number(value).toLocaleString()} ${unit.toUpperCase()}`,
                    'Volume',
                  ]}
                />
                <Bar
                  dataKey="volume"
                  fill="var(--chart-line)"
                  radius={[5, 5, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">Current Strength Level</p>
            <h2 className="mt-1.5 font-display text-4xl font-bold tracking-tight text-[var(--accent-text)] leading-none">
              {stats.strengthLevel.level}
            </h2>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              Based on {stats.strengthLevel.totalWorkouts} logged training{' '}
              {stats.strengthLevel.totalWorkouts === 1 ? 'day' : 'days'}.{' '}
              {stats.strengthLevel.summary}
            </p>
            <div className="mt-4 h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] transition-all duration-300"
                style={{ width: `${stats.strengthLevel.progressPercent}%` }}
              />
            </div>
          </div>

          <div className="pt-5 border-t border-[var(--border-subtle)] space-y-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Personal Focus</p>
            <p className="text-sm text-[var(--text-primary)] leading-relaxed">
              {settings.goals.primaryGoal || 'Set a personal training goal in Settings.'}
            </p>
            {settings.goals.focusLift && (
              <p className="text-xs text-[var(--text-secondary)] font-mono-num">
                Focus lift: {settings.goals.focusLift}
                {settings.goals.targetWeightKg
                  ? ` · Goal ${formatWeight(settings.goals.targetWeightKg, unit)}`
                  : ''}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Row: Recent Workout Activity + Upcoming Targets */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Recent Workout Activity
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {recentWorkouts.map((w) => {
              const top = getTopWeightSet(w.sets);
              return (
                <div
                  key={w.id}
                  className="py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                      {w.exerciseName}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5 font-mono-num">
                      {w.muscleGroup} · {formatShortDate(w.date)} · {w.sets.length} sets
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-mono-num font-medium text-[var(--text-primary)]">
                      {top ? `${formatWeight(top.weightKg, unit)} × ${top.reps}` : '—'}
                    </p>
                    <p className="text-xs font-mono-num text-[var(--text-muted)]">
                      {formatVolume(getWorkoutVolumeKg(w.sets), unit)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                Upcoming Workout Targets
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Recommendations based on your recent logs
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('predictions')}
              className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
            >
              All Targets
            </button>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {upcomingTargets.map((pred) => (
              <div
                key={pred.exerciseId}
                className="py-3 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {pred.exerciseName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {pred.actionLabel} · {pred.trendLabel}
                  </p>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs sm:text-sm font-mono-num font-semibold text-[var(--accent-text)]">
                    {formatWeight(pred.suggestedWeightKg, unit)} × {pred.suggestedReps} × {pred.suggestedSets}
                  </span>
                  <button
                    type="button"
                    onClick={() => onApplyPrediction(pred)}
                    className="px-2.5 py-1 rounded-md border border-[var(--border-strong)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                  >
                    Log
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
