import React, { useMemo, useState } from 'react';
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
  Activity,
  BarChart2,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  Flame,
  Lock,
  Play,
  Plus,
  Shield,
  SlidersHorizontal,
  Trophy,
  UserCheck,
} from 'lucide-react';
import {
  Exercise,
  ExercisePR,
  MuscleGroup,
  NavSection,
  PredictionResult,
  UserSettings,
  WorkoutLog,
} from '../../types/gym';
import {
  addWeeksISO,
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
import { BODY_BUILD_INFO, loadBodyProfile, resolveBodyBuild } from '../../utils/bodyProfile';
import { LEGEND_RANKS, LegendRankId } from '../../utils/rpgSystem';
import {
  CustomMuscleLimitsMap,
  evaluateAllMuscleTiers,
  getLimitsForMuscle,
  loadCustomMuscleLimits,
  MUSCLE_TIER_CONFIGS,
  saveCustomMuscleLimits,
} from '../../utils/muscleTiers';
import { BuildFigureSVG } from '../PhysiqueBuildAnimation';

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
  onQuickLogExercise?: (exercise: Exercise) => void;
  onPreviewRank?: (rankId: LegendRankId, isPreview?: boolean) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  workouts,
  exercises,
  personalRecords,
  settings,
  onNavigate,
  onEditWorkout,
  onQuickLogExercise,
  onPreviewRank,
}) => {
  const unit = settings.weightUnit;
  const todayISO = getTodayISO();
  const currentWeekStart = getWeekStartISO(todayISO);
  const currentWeekEnd = getWeekEndISO(currentWeekStart);

  const profile = useMemo(() => loadBodyProfile(), []);
  const { activeBuild } = resolveBodyBuild(profile);
  const buildMeta = BODY_BUILD_INFO[activeBuild];

  const [customLimits, setCustomLimits] = useState<CustomMuscleLimitsMap>(() =>
    loadCustomMuscleLimits()
  );
  const [expandedMuscle, setExpandedMuscle] = useState<MuscleGroup | null>('Chest');
  const [showLimitsEditor, setShowLimitsEditor] = useState(false);

  const muscleTierBoard = useMemo(
    () => evaluateAllMuscleTiers(workouts, customLimits),
    [workouts, customLimits]
  );

  const exerciseMap = useMemo(
    () => new Map(exercises.map((e) => [e.id, e])),
    [exercises]
  );

  const stats = useMemo(() => {
    const totalSessions = countWorkoutSessions(workouts);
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

    return {
      totalSessions,
      totalEntries: workouts.length,
      totalVolumeKg,
      thisWeekSessions,
      thisWeekVolumeKg,
      streakDays,
    };
  }, [workouts, currentWeekStart, currentWeekEnd]);

  // Last 8 weeks volume chart
  const weeklyChartData = useMemo(() => {
    const data: Array<{ week: string; volume: number }> = [];
    for (let i = -7; i <= 0; i++) {
      const start = addWeeksISO(currentWeekStart, i);
      const end = getWeekEndISO(start);
      const volKg = workouts
        .filter((w) => w.date >= start && w.date <= end)
        .reduce((sum, w) => sum + getWorkoutVolumeKg(w.sets), 0);
      data.push({
        week: i === 0 ? 'Now' : formatShortDate(start),
        volume: Math.round(kgToDisplay(volKg, unit)),
      });
    }
    return data;
  }, [workouts, currentWeekStart, unit]);

  const recentWorkouts = useMemo(
    () =>
      [...workouts]
        .sort((a, b) =>
          a.date === b.date ? b.createdAt.localeCompare(a.createdAt) : b.date.localeCompare(a.date)
        )
        .slice(0, 6),
    [workouts]
  );

  const handleUpdateLimit = (muscleGroup: MuscleGroup, tierIdx: number, rawVal: string) => {
    const val = Math.max(0, Math.round((Number(rawVal) || 0) * 2) / 2);
    const config = MUSCLE_TIER_CONFIGS.find((c) => c.muscleGroup === muscleGroup);
    if (!config) return;
    const current = getLimitsForMuscle(config, customLimits);
    current[tierIdx] = val;
    const next: CustomMuscleLimitsMap = { ...customLimits, [muscleGroup]: current };
    setCustomLimits(next);
    saveCustomMuscleLimits(next);
  };

  const handleResetLimits = () => {
    setCustomLimits({});
    saveCustomMuscleLimits({});
  };

  const formatTargetKg = (kg: number) => {
    const disp = kgToDisplay(kg, unit);
    const rounded = unit === 'lbs' ? Math.round(disp / 2.5) * 2.5 : disp;
    return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} ${unit.toUpperCase()}`;
  };

  const handleQuickLogMuscle = (exerciseId: string, exerciseName: string, muscleGroup: MuscleGroup) => {
    if (!onQuickLogExercise) {
      onNavigate('logger');
      return;
    }
    const found =
      exerciseMap.get(exerciseId) ??
      exercises.find(
        (e) =>
          e.name.trim().toLowerCase() === exerciseName.trim().toLowerCase() &&
          e.muscleGroup === muscleGroup
      ) ??
      exercises.find((e) => e.muscleGroup === muscleGroup);
    if (found) onQuickLogExercise(found);
    else onNavigate('logger');
  };

  const weeklyTargetPct = Math.min(
    100,
    Math.round((stats.thisWeekSessions / Math.max(1, settings.weeklyWorkoutTarget)) * 100)
  );

  return (
    <div className="space-y-6">
      {/* Athlete Header Strip with Stored Body Type */}
      <section
        className="rounded-3xl border p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
        style={{
          borderColor: `${buildMeta.color}55`,
          background: `radial-gradient(ellipse at 12% 35%, ${buildMeta.color}1e 0%, var(--bg-surface) 60%)`,
        }}
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="w-16 h-20 rounded-2xl bg-[var(--bg-canvas)]/60 border border-[var(--border-subtle)] flex items-center justify-center shrink-0">
            <BuildFigureSVG build={activeBuild} active compact sizeClass="w-14 h-16" />
          </div>
          <div className="min-w-0 space-y-1">
            <p
              className="text-[11px] font-bold uppercase tracking-[0.14em]"
              style={{ color: buildMeta.color }}
            >
              {buildMeta.label} Build · Muscle Tiers Dashboard
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-none truncate">
              {profile.name.trim() ? `${profile.name.trim()}` : 'Your Muscle Tiers'}
            </h2>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
              <strong className="font-mono-num text-[var(--accent-text)]">
                {muscleTierBoard.totalUnlockedTiers} / {muscleTierBoard.totalPossibleTiers}
              </strong>{' '}
              muscle tiers unlocked · {profile.age} yrs · {profile.heightCm} cm ·{' '}
              {formatTargetKg(profile.bodyweightKg)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            <UserCheck className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            Profile
          </button>
          <button
            type="button"
            onClick={() => onNavigate('logger')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs sm:text-sm font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Log Workout
          </button>
        </div>
      </section>

      {/* Compact KPI Row (NO Strength Score — Replaced with Muscle Tiers Unlocked!) */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="card-premium rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Tiers Unlocked</p>
            <Shield className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[var(--accent-text)] tabular-nums leading-none">
            {muscleTierBoard.totalUnlockedTiers}
            <span className="text-base text-[var(--text-muted)] font-normal">
              {' '}/ {muscleTierBoard.totalPossibleTiers}
            </span>
          </p>
          <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
            Across all 8 muscles
          </p>
        </div>

        <div className="card-premium rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Workouts</p>
            <Activity className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {stats.totalSessions}
          </p>
          <p className="mt-1.5 text-[11px] text-[var(--text-secondary)] font-mono-num">
            {stats.thisWeekSessions}/{settings.weeklyWorkoutTarget} this wk
          </p>
        </div>

        <div className="card-premium rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Volume Lifted</p>
            <BarChart2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tabular-nums leading-none truncate">
            {formatVolume(stats.totalVolumeKg, unit)}
          </p>
          <p className="mt-1.5 text-[11px] text-[var(--text-secondary)] font-mono-num truncate">
            {formatVolume(stats.thisWeekVolumeKg, unit)} wk
          </p>
        </div>

        <div className="card-premium rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Streak</p>
            <Flame className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {stats.streakDays} <span className="text-base text-[var(--text-muted)] font-normal">d</span>
          </p>
          <p className="mt-1.5 text-[11px] text-[var(--text-secondary)]">
            {stats.streakDays > 0 ? 'Active streak' : 'Log today'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('records')}
          className="col-span-2 lg:col-span-1 text-left card-premium card-premium-interactive rounded-2xl p-4 cursor-pointer"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">Records</p>
            <Trophy className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
          </div>
          <p className="mt-2 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {personalRecords.length}
          </p>
          <div className="mt-1.5 h-1.5 w-full rounded-full bg-[var(--bg-canvas)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)]"
              style={{ width: `${weeklyTargetPct}%` }}
            />
          </div>
        </button>
      </section>

      {/* ================================================================= */}
      {/* ALL 8 MUSCLE TIERS — UNLOCKED & UNLOCKING WITH WEIGHT LIMITS      */}
      {/* ================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
              Unlocked &amp; Unlocking Tiers
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none mt-0.5">
              All Muscle Tier Ranks &amp; Weight Limits
            </h3>
            <p className="text-xs sm:text-sm text-[var(--text-secondary)] mt-1">
              Hit each muscle&apos;s lift weight limit to unlock its next rank — e.g.{' '}
              <strong>50 kg Bench Press → WARRIOR (Chest)</strong> or{' '}
              <strong>65 kg Barbell Squat → WARRIOR (Legs)</strong>.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowLimitsEditor((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Customize Limits
          </button>
        </div>

        {/* Optional Editable Weight Limits Drawer */}
        {showLimitsEditor && (
          <div className="card-premium rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-[var(--text-primary)]">
                  Customize Muscle Tier Weight Limits (kg)
                </h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Set the exact working weight (in kg) required to unlock each rank per muscle.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetLimits}
                className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                Reset Defaults
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-[11px] font-mono-num">
                <thead>
                  <tr className="text-left text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                    <th className="py-2 pr-3 font-sans">Muscle (Lift)</th>
                    {LEGEND_RANKS.slice(1).map((r) => (
                      <th key={r.id} className="py-2 px-1.5 font-sans" style={{ color: r.primaryColor }}>
                        {r.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {MUSCLE_TIER_CONFIGS.map((cfg) => {
                    const limits = getLimitsForMuscle(cfg, customLimits);
                    return (
                      <tr key={cfg.muscleGroup}>
                        <td className="py-2 pr-3 whitespace-nowrap font-sans">
                          <span className="font-bold text-[var(--text-primary)]">{cfg.muscleGroup}</span>
                          <span className="block text-[10px] text-[var(--text-muted)]">
                            {cfg.keystoneExerciseName}
                          </span>
                        </td>
                        {LEGEND_RANKS.slice(1).map((r, i) => {
                          const idx = i + 1;
                          return (
                            <td key={r.id} className="py-1.5 px-1">
                              <input
                                type="number"
                                min={0}
                                step="2.5"
                                value={limits[idx]}
                                onChange={(e) =>
                                  handleUpdateLimit(cfg.muscleGroup, idx, e.target.value)
                                }
                                className="w-16 h-8 px-1.5 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                              />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 8 Muscle Tier Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {muscleTierBoard.muscles.map((m) => {
            const isExpanded = expandedMuscle === m.config.muscleGroup;
            return (
              <div
                key={m.config.muscleGroup}
                className="card-premium rounded-2xl overflow-hidden flex flex-col transition-all"
                style={{
                  borderColor: isExpanded
                    ? m.currentRank.primaryColor
                    : m.currentRankIndex > 0
                    ? `${m.currentRank.primaryColor}60`
                    : 'var(--border-subtle)',
                  boxShadow: isExpanded
                    ? `0 0 0 1px ${m.currentRank.primaryColor}55`
                    : undefined,
                }}
              >
                <div className="p-4 space-y-3 flex-1">
                  {/* Card Top */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                        {m.config.muscleGroup}
                      </h4>
                      <p className="text-[11px] text-[var(--text-muted)] mt-1 truncate">
                        {m.config.keystoneExerciseName}
                      </p>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shrink-0"
                      style={{
                        backgroundColor: `${m.currentRank.primaryColor}22`,
                        color: m.currentRank.primaryColor,
                      }}
                    >
                      {m.currentRank.name}
                    </span>
                  </div>

                  {/* Current Best vs Next Weight Limit */}
                  <div className="rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-2.5 space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono-num">
                      <span className="text-[var(--text-muted)] font-sans">Best Lift</span>
                      <span className="font-bold text-[var(--text-primary)]">
                        {m.bestWeightKg > 0 ? formatTargetKg(m.bestWeightKg) : 'Not logged'}
                      </span>
                    </div>
                    {m.nextRank && m.nextWeightLimitKg !== null ? (
                      <div className="flex items-center justify-between text-[11px] font-mono-num">
                        <span className="text-[var(--text-secondary)] font-sans">
                          Unlock <strong style={{ color: m.nextRank.primaryColor }}>{m.nextRank.name}</strong>
                        </span>
                        <span className="font-bold" style={{ color: m.nextRank.primaryColor }}>
                          {formatTargetKg(m.nextWeightLimitKg)}
                        </span>
                      </div>
                    ) : (
                      <p className="text-[11px] font-semibold text-[var(--accent-text)]">
                        All 9 tiers unlocked!
                      </p>
                    )}
                  </div>

                  {/* 9-Rank Unlocked vs Locked Mini Strip */}
                  <div className="space-y-1.5">
                    <div className="grid grid-cols-9 gap-1">
                      {m.allTiers.map((t) => (
                        <div
                          key={t.rank.id}
                          title={`${t.rank.name}: ${t.weightLimitKg > 0 ? formatTargetKg(t.weightLimitKg) : 'Start'} (${t.unlocked ? 'Unlocked' : 'Locked'})`}
                          className="h-2 rounded-full transition-colors"
                          style={{
                            backgroundColor: t.unlocked
                              ? t.rank.primaryColor
                              : 'var(--bg-elevated)',
                            opacity: t.unlocked ? 1 : 0.6,
                          }}
                        />
                      ))}
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono-num text-[var(--text-muted)]">
                      <span>{m.unlockedCount}/9 unlocked</span>
                      <span style={{ color: m.currentRank.primaryColor }} className="font-bold">
                        {m.nextRank ? `${m.progressPct}% to ${m.nextRank.name}` : 'MAX'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-4 py-2.5 bg-[var(--bg-elevated)]/55 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleQuickLogMuscle(
                        m.config.keystoneExerciseId,
                        m.config.keystoneExerciseName,
                        m.config.muscleGroup
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <Dumbbell className="w-3 h-3" />
                    Log {m.config.keystoneExerciseName.split(' ').slice(-1)[0]}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedMuscle(isExpanded ? null : m.config.muscleGroup)
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    {isExpanded ? 'Hide Tiers' : 'All 9 Tiers'}
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Expanded All 9 Unlocked / Unlocking Ranks List */}
                {isExpanded && (
                  <div className="p-3 bg-[var(--bg-canvas)]/45 border-t border-[var(--border-subtle)] space-y-1.5">
                    {m.allTiers.map((t) => (
                      <div
                        key={t.rank.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-[11px]"
                        style={{
                          borderColor: t.unlocked
                            ? `${t.rank.primaryColor}55`
                            : 'var(--border-subtle)',
                          backgroundColor: t.unlocked
                            ? `${t.rank.primaryColor}14`
                            : 'var(--bg-elevated)',
                        }}
                      >
                        <div className="flex items-center gap-1.5 min-w-0">
                          {t.unlocked ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5 shrink-0"
                              style={{ color: t.rank.primaryColor }}
                            />
                          ) : (
                            <Lock className="w-3 h-3 text-[var(--text-muted)] shrink-0" />
                          )}
                          <span
                            className="font-bold truncate"
                            style={{
                              color: t.unlocked ? t.rank.primaryColor : 'var(--text-secondary)',
                            }}
                          >
                            {t.rank.name}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 font-mono-num">
                          <span className="font-semibold text-[var(--text-primary)]">
                            {t.weightLimitKg > 0 ? formatTargetKg(t.weightLimitKg) : 'Start'}
                          </span>
                          {onPreviewRank && (
                            <button
                              type="button"
                              onClick={() => onPreviewRank(t.rank.id, !t.unlocked)}
                              className="p-1 rounded border border-[var(--border-strong)] text-[var(--text-muted)] hover:text-[var(--accent-text)] cursor-pointer"
                              title={`Preview ${t.rank.name} 3D animation`}
                              aria-label={`Preview ${t.rank.name} animation`}
                            >
                              <Play className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Weekly Volume Chart & Recent Workouts (shown once user logs workouts) */}
      {workouts.length > 0 && (
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className="xl:col-span-7 card-premium rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] leading-none">
                8-Week Volume
              </h3>
              <span className="text-xs font-mono-num text-[var(--text-muted)]">
                {unit.toUpperCase()}
              </span>
            </div>
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="week" stroke="var(--chart-axis)" fontSize={11} />
                  <YAxis stroke="var(--chart-axis)" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: '10px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="volume" fill="var(--chart-line)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 card-premium rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] leading-none">
                Recent Logs
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>
            <ul className="divide-y divide-[var(--border-subtle)]">
              {recentWorkouts.map((w) => {
                const topSet = getTopWeightSet(w.sets);
                return (
                  <li key={w.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                        {w.exerciseName}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)] font-mono-num">
                        {w.muscleGroup} · {formatShortDate(w.date)}
                        {w.durationSeconds ? ` · ${formatDuration(w.durationSeconds)}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-mono-num font-bold text-[var(--accent-text)]">
                        {topSet ? `${formatWeight(topSet.weightKg, unit)} × ${topSet.reps}` : `${w.sets.length} sets`}
                      </span>
                      <button
                        type="button"
                        onClick={() => onEditWorkout(w)}
                        className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] underline cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
};
