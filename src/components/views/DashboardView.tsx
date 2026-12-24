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
import {
  ArrowRight,
  Dumbbell,
  Plus,
  Flame,
  Trophy,
  Activity,
  BarChart2,
  CalendarCheck,
  TrendingUp,
  Edit3,
  Timer,
} from 'lucide-react';
import {
  Exercise,
  ExercisePR,
  NavSection,
  PredictionResult,
  UserSettings,
  WorkoutLog,
} from '../../types/gym';
import {
  addWeeksISO,
  calculateStrengthLevel,
  calculateWorkoutStreak,
  countWorkoutSessions,
  formatDuration,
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
import { ExerciseAnimation } from '../ExerciseAnimation';

interface DashboardViewProps {
  workouts: WorkoutLog[];
  exercises: Exercise[];
  personalRecords: ExercisePR[];
  predictions: PredictionResult[];
  settings: UserSettings;
  onNavigate: (section: NavSection) => void;
  onApplyPrediction: (pred: PredictionResult) => void;
  onEditWorkout: (workout: WorkoutLog) => void;
  onViewExercise: (exercise: Exercise) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  workouts,
  exercises,
  personalRecords,
  predictions,
  settings,
  onNavigate,
  onApplyPrediction,
  onEditWorkout,
  onViewExercise,
}) => {
  const unit = settings.weightUnit;
  const todayISO = getTodayISO();
  const currentWeekStart = getWeekStartISO(todayISO);
  const currentWeekEnd = getWeekEndISO(currentWeekStart);

  const exerciseMap = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  );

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

    const streakDays = calculateWorkoutStreak(workouts);
    const strengthLevel = calculateStrengthLevel(workouts);

    return {
      totalSessions,
      totalEntries: workouts.length,
      uniqueExercises,
      totalVolumeKg,
      thisWeekSessions,
      thisWeekVolumeKg,
      streakDays,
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
    const sorted = [...workouts].sort((a, b) =>
      a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)
    );
    return sorted.slice(0, 6).map((w) => {
      // Find previous session of the same exercise for a real progress delta
      const prev = sorted.find(
        (other) =>
          other.id !== w.id &&
          other.exerciseId === w.exerciseId &&
          (other.date < w.date || (other.date === w.date && other.createdAt < w.createdAt))
      );
      const curTop = getTopWeightSet(w.sets)?.weightKg ?? 0;
      const prevTop = prev ? getTopWeightSet(prev.sets)?.weightKg ?? 0 : null;
      const curVol = getWorkoutVolumeKg(w.sets);
      const prevVol = prev ? getWorkoutVolumeKg(prev.sets) : null;
      let deltaLabel = 'Baseline';
      let deltaClass = 'text-[var(--text-muted)]';
      if (prevTop !== null && prevVol !== null) {
        if (curTop > prevTop) {
          deltaLabel = `+${formatWeight(curTop - prevTop, unit)}`;
          deltaClass = 'text-[var(--accent-text)]';
        } else if (curVol > prevVol) {
          deltaLabel = 'Higher vol';
          deltaClass = 'text-[var(--accent-text)]';
        } else if (curVol < prevVol) {
          deltaLabel = 'Lower vol';
          deltaClass = 'text-amber-400';
        } else {
          deltaLabel = 'Matched';
          deltaClass = 'text-[var(--text-secondary)]';
        }
      }
      return { log: w, deltaLabel, deltaClass };
    });
  }, [workouts, unit]);

  const upcomingTargets = useMemo(() => predictions.slice(0, 4), [predictions]);

  const weeklyTargetPct = Math.min(
    100,
    Math.round((stats.thisWeekSessions / Math.max(1, settings.weeklyWorkoutTarget)) * 100)
  );

  // Clean zero-data welcome state (zero fake records!)
  if (workouts.length === 0) {
    return (
      <div className="space-y-6">
        <section className="card-premium card-glow-accent rounded-2xl p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.06em] text-[var(--accent-text)]">
              TRACK YOUR LIFTS. OWN YOUR PROGRESS.
            </p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl font-bold tracking-tight text-[var(--text-primary)] leading-[1.05]">
              Your personal gym journal is ready for Set 1.
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
              Every exercise includes an animated movement guide, form tips, and integrated rest timer. Record your real workouts to unlock streaks, weekly comparisons, personal records, and smart next-week targets.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('logger')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Log First Workout
              </button>
              <button
                type="button"
                onClick={() => onNavigate('animations')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Dumbbell className="w-4 h-4" />
                Explore Exercise Animations
              </button>
              <button
                type="button"
                onClick={() => onNavigate('timer')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <Timer className="w-4 h-4" />
                Open Timer
              </button>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[
            { label: 'Total Workouts', value: '0', sub: '0 entries', icon: Activity },
            { label: 'Volume Lifted', value: `0 ${unit.toUpperCase()}`, sub: 'Builds from sets', icon: BarChart2 },
            { label: 'Current Streak', value: '0 days', sub: 'Consecutive days', icon: Flame },
            { label: 'Weekly Progress', value: `0 / ${settings.weeklyWorkoutTarget}`, sub: '0% target', icon: CalendarCheck },
            { label: 'Personal Records', value: '0', sub: 'Exercises tracked', icon: Trophy },
            { label: 'Strength Score', value: '0 / 100', sub: 'Unranked', icon: TrendingUp },
          ].map((kpi) => {
            const Icon = kpi.icon;
            return (
              <div key={kpi.label} className="card-premium rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[var(--text-muted)]">{kpi.label}</p>
                  <Icon className="w-4 h-4 text-[var(--accent-text)] opacity-80 shrink-0" />
                </div>
                <p className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
                  {kpi.value}
                </p>
                <p className="mt-2 text-xs text-[var(--text-muted)]">{kpi.sub}</p>
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 6 Premium Dashboard KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="card-premium card-premium-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Total Workouts</p>
            <Activity className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
            {stats.totalSessions}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] font-mono-num">
            {stats.totalEntries} {stats.totalEntries === 1 ? 'entry' : 'entries'}
          </p>
        </div>

        <div className="card-premium card-premium-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Volume Lifted</p>
            <BarChart2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none truncate">
            {formatVolume(stats.totalVolumeKg, unit)}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] font-mono-num truncate">
            {formatVolume(stats.thisWeekVolumeKg, unit)} wk
          </p>
        </div>

        <div className="card-premium card-premium-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Workout Streak</p>
            <Flame className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
            {stats.streakDays} {stats.streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {stats.streakDays > 0 ? 'Active streak' : 'Log today to start'}
          </p>
        </div>

        <div className="card-premium card-premium-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Weekly Progress</p>
            <CalendarCheck className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[var(--accent-text)] tabular-nums leading-none">
            {stats.thisWeekSessions} / {settings.weeklyWorkoutTarget}
          </p>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] progress-bar-animated"
              style={{ width: `${weeklyTargetPct}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('records')}
          className="text-left card-premium card-premium-interactive rounded-2xl p-4 sm:p-5 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Personal Records</p>
            <Trophy className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] tabular-nums leading-none">
            {personalRecords.length}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {stats.uniqueExercises} lifts tracked
          </p>
        </button>

        <div className="card-premium card-premium-interactive rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Strength Score</p>
            <TrendingUp className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold tracking-tight text-[var(--accent-text)] tabular-nums leading-none">
            {stats.strengthLevel.score}
            <span className="text-lg text-[var(--text-muted)] font-normal"> / 100</span>
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {stats.strengthLevel.level}
          </p>
        </div>
      </section>

      {/* Weekly Progress Chart + Level Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-8 card-premium rounded-2xl p-5 sm:p-6 flex flex-col">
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

        <div className="lg:col-span-4 card-premium rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-medium text-[var(--text-muted)]">Strength Level Progress</p>
            <h2 className="mt-1.5 font-display text-4xl font-bold tracking-tight text-[var(--accent-text)] leading-none">
              {stats.strengthLevel.level}
            </h2>
            <p className="mt-2 text-xs text-[var(--text-secondary)] leading-relaxed">
              Computed from {stats.strengthLevel.totalWorkouts} workout{' '}
              {stats.strengthLevel.totalWorkouts === 1 ? 'day' : 'days'},{' '}
              {stats.uniqueExercises} lifts, and total volume. {stats.strengthLevel.summary}
            </p>
            <div className="mt-4 h-2 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
              <div
                className="h-full rounded-full bg-[var(--accent)] progress-bar-animated"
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

      {/* Enhanced Recent Workout Cards with Animation Thumbnails */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Recent Workouts
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('history')}
            className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            View All History
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {recentWorkouts.map(({ log: w, deltaLabel, deltaClass }) => {
            const top = getTopWeightSet(w.sets);
            const exObj = exerciseMap.get(w.exerciseId);
            const dur = formatDuration(w.durationSeconds);

            return (
              <article
                key={w.id}
                className="card-premium card-premium-interactive rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="flex gap-3 items-center">
                  <button
                    type="button"
                    onClick={() => exObj && onViewExercise(exObj)}
                    className="w-24 shrink-0 cursor-pointer focus:outline-none"
                    aria-label={`View ${w.exerciseName} guide`}
                  >
                    <ExerciseAnimation
                      demoKey={exObj?.demoKey}
                      exerciseName={w.exerciseName}
                      muscleGroup={w.muscleGroup}
                      variant="thumbnail"
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-medium text-[var(--text-muted)]">
                      {w.muscleGroup} · {formatShortDate(w.date)}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] truncate">
                      {w.exerciseName}
                    </h3>
                    <p className="mt-1.5 font-mono-num text-sm font-semibold text-[var(--accent-text)]">
                      {top ? `${formatWeight(top.weightKg, unit)} × ${top.reps}` : '—'}
                    </p>
                    <p className="text-xs font-mono-num text-[var(--text-secondary)]">
                      {w.sets.length} sets · {formatVolume(getWorkoutVolumeKg(w.sets), unit)}
                      {dur ? ` · ${dur}` : ''}
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                  <span className={`font-mono-num font-medium ${deltaClass}`}>
                    {deltaLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => onEditWorkout(w)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] text-xs font-medium text-[var(--text-primary)] transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3" />
                    Quick Edit
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Upcoming Targets */}
      {upcomingTargets.length > 0 && (
        <section className="card-premium rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                Upcoming Workout Targets
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Realistic recommendations based on your recent logs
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {upcomingTargets.map((pred) => (
              <div
                key={pred.exerciseId}
                className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                    {pred.exerciseName}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    {pred.actionLabel} · {pred.trendLabel}
                  </p>
                </div>
                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="text-xs sm:text-sm font-mono-num font-semibold text-[var(--accent-text)]">
                    {formatWeight(pred.suggestedWeightKg, unit)} × {pred.suggestedReps} × {pred.suggestedSets}
                  </span>
                  <button
                    type="button"
                    onClick={() => onApplyPrediction(pred)}
                    className="px-2.5 py-1.5 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] text-xs font-medium text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
                  >
                    Log
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
