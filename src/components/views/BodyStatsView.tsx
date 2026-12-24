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
import {
  Scale,
  Ruler,
  Calendar,
  Plus,
  Trash2,
  Check,
  TrendingUp,
  Info,
  Award,
  UserCheck,
} from 'lucide-react';
import { Exercise, WeightUnit, WorkoutLog } from '../../types/gym';
import {
  addBodyWeightEntry,
  BodyBuildMode,
  BodyProfile,
  BodyWeightEntry,
  deleteBodyWeightEntry,
  EXPERIENCE_OPTIONS,
  getAgeBracket,
  loadBodyProfile,
  loadWeightHistory,
  resolveBodyBuild,
  saveBodyProfile,
  SEX_OPTIONS,
  TrainingExperience,
  UserSex,
} from '../../utils/bodyProfile';
import {
  calculatePersonalRecords,
  displayToKg,
  formatShortDate,
  formatWeight,
  getTodayISO,
  kgToDisplay,
} from '../../utils/calculations';
import {
  formatHeightDual,
  getExerciseStrengthStandards,
  getHeightBracket,
} from '../../utils/strengthStandards';
import { PhysiqueBuildAnimation } from '../PhysiqueBuildAnimation';
import { RankCharacterSVG } from '../StrengthRankShowcase';
import { getRankForDivisionTier } from '../../utils/strengthRanks';

interface BodyStatsViewProps {
  exercises: Exercise[];
  workouts: WorkoutLog[];
  unit: WeightUnit;
  onProfileUpdated?: () => void;
  onViewExercise?: (exercise: Exercise) => void;
}

const KEY_COMPOUND_IDS = [
  'chest-bench-press',
  'leg-squat',
  'back-deadlift',
  'sh-ohp',
];

export const BodyStatsView: React.FC<BodyStatsViewProps> = ({
  exercises,
  workouts,
  unit,
  onProfileUpdated,
  onViewExercise,
}) => {
  const [profile, setProfile] = useState<BodyProfile>(() => loadBodyProfile());
  const [weightHistory, setWeightHistory] = useState<BodyWeightEntry[]>(() =>
    loadWeightHistory()
  );

  // Editable form drafts
  const [weightInput, setWeightInput] = useState(() =>
    String(Math.round(kgToDisplay(profile.bodyweightKg, unit) * 10) / 10)
  );
  const [heightInput, setHeightInput] = useState(() => String(profile.heightCm));
  const [ageInput, setAgeInput] = useState(() => String(profile.age));
  const [sex, setSex] = useState<UserSex>(profile.sex);
  const [experience, setExperience] = useState<TrainingExperience>(profile.experience);
  const [fitnessGoal, setFitnessGoal] = useState<string>(profile.fitnessGoal);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Quick weigh-in logger
  const [logDate, setLogDate] = useState<string>(getTodayISO());
  const [logWeight, setLogWeight] = useState<string>(() =>
    String(Math.round(kgToDisplay(profile.bodyweightKg, unit) * 10) / 10)
  );
  const [logNote, setLogNote] = useState<string>('');

  const { bmi, autoBuild, activeBuild } = resolveBodyBuild(profile);
  const ageBracket = getAgeBracket(profile.age);
  const heightBracket = getHeightBracket(profile.heightCm);

  const prMap = useMemo(() => {
    const prs = calculatePersonalRecords(workouts);
    return new Map(prs.map((p) => [p.exerciseId, p]));
  }, [workouts]);

  const relativeStrengthCards = useMemo(() => {
    return KEY_COMPOUND_IDS.map((id) => {
      const exercise = exercises.find((e) => e.id === id);
      if (!exercise) return null;
      const pr = prMap.get(id);
      const standards = getExerciseStrengthStandards(
        exercise,
        profile.bodyweightKg,
        5,
        pr?.bestE1RM.value,
        pr?.maxReps.value,
        profile.heightCm,
        unit,
        profile.age,
        profile.sex
      );
      return { exercise, pr, standards };
    }).filter((item): item is NonNullable<typeof item> => item !== null);
  }, [exercises, prMap, profile, unit]);

  const chartData = useMemo(() => {
    return weightHistory.map((e) => ({
      date: formatShortDate(e.date),
      rawDate: e.date,
      weight: Math.round(kgToDisplay(e.weightKg, unit) * 10) / 10,
      note: e.note ?? '',
    }));
  }, [weightHistory, unit]);

  const weightChangeKg = useMemo(() => {
    if (weightHistory.length < 2) return null;
    const first = weightHistory[0].weightKg;
    const last = weightHistory[weightHistory.length - 1].weightKg;
    return Math.round((last - first) * 10) / 10;
  }, [weightHistory]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const wNum = Number(weightInput);
    const hNum = Number(heightInput);
    const aNum = Number(ageInput);
    const bwKg =
      Number.isFinite(wNum) && wNum > 0
        ? Math.max(30, Math.min(250, Math.round(displayToKg(wNum, unit) * 10) / 10))
        : profile.bodyweightKg;
    const htCm =
      Number.isFinite(hNum) && hNum > 0
        ? Math.max(130, Math.min(230, Math.round(hNum)))
        : profile.heightCm;
    const ag =
      Number.isFinite(aNum) && aNum > 0
        ? Math.max(13, Math.min(99, Math.round(aNum)))
        : profile.age;

    const weightChanged = Math.abs(bwKg - profile.bodyweightKg) >= 0.1;
    const next: BodyProfile = {
      ...profile,
      bodyweightKg: bwKg,
      heightCm: htCm,
      age: ag,
      sex,
      experience,
      fitnessGoal: fitnessGoal.trim() || 'Build lean strength & consistency',
      lastUpdatedAt: getTodayISO(),
    };
    setProfile(next);
    saveBodyProfile(next, weightChanged || weightHistory.length === 0);
    setWeightHistory(loadWeightHistory());
    setLogWeight(String(Math.round(kgToDisplay(bwKg, unit) * 10) / 10));
    onProfileUpdated?.();
    setSavedNotice('Body profile updated and strength classifications recalculated.');
    window.setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleAddWeightEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const wNum = Number(logWeight);
    if (!Number.isFinite(wNum) || wNum <= 0 || !logDate) return;
    const kg = Math.max(30, Math.min(250, Math.round(displayToKg(wNum, unit) * 10) / 10));
    const updated = addBodyWeightEntry(logDate, kg, logNote);
    setWeightHistory(updated);

    // Update current body weight if this is the latest entry
    const latest = updated[updated.length - 1];
    if (latest) {
      const next: BodyProfile = {
        ...profile,
        bodyweightKg: latest.weightKg,
        lastUpdatedAt: latest.date,
      };
      setProfile(next);
      setWeightInput(String(Math.round(kgToDisplay(latest.weightKg, unit) * 10) / 10));
      saveBodyProfile(next, false);
      onProfileUpdated?.();
    }
    setLogNote('');
  };

  const handleDeleteEntry = (id: string) => {
    const updated = deleteBodyWeightEntry(id);
    setWeightHistory(updated);
  };

  const handleSelectBuildMode = (mode: BodyBuildMode) => {
    const next: BodyProfile = { ...profile, override: mode, lastUpdatedAt: getTodayISO() };
    setProfile(next);
    saveBodyProfile(next, false);
    onProfileUpdated?.();
  };

  const bmiCategory =
    bmi < 18.5
      ? 'Underweight range'
      : bmi < 25
      ? 'Reference healthy range'
      : bmi < 30
      ? 'Elevated weight-to-height range'
      : 'High weight-to-height range';

  return (
    <div className="space-y-6">
      {/* Top KPI Summary Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card-premium rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[var(--text-muted)] text-xs font-medium">
            <span>Current Body Weight</span>
            <Scale className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {formatWeight(profile.bodyweightKg, unit)}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] font-mono-num">
            {weightChangeKg !== null
              ? `${weightChangeKg > 0 ? '+' : ''}${Math.round(kgToDisplay(weightChangeKg, unit) * 10) / 10} ${unit.toUpperCase()} recorded change`
              : 'Log entries below to track trend'}
          </p>
        </div>

        <div className="card-premium rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[var(--text-muted)] text-xs font-medium">
            <span>Height</span>
            <Ruler className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {profile.heightCm} cm
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] font-mono-num">
            {formatHeightDual(profile.heightCm)} · {heightBracket.label}
          </p>
        </div>

        <div className="card-premium rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[var(--text-muted)] text-xs font-medium">
            <span>BMI (Informational)</span>
            <Info className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold text-[var(--accent-text)] tabular-nums leading-none">
            {bmi.toFixed(1)}
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)]">
            {bmiCategory}
          </p>
        </div>

        <div className="card-premium rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2 text-[var(--text-muted)] text-xs font-medium">
            <span>Age & Last Updated</span>
            <Calendar className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="mt-2.5 font-display text-3xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
            {profile.age} yrs
          </p>
          <p className="mt-2 text-xs text-[var(--text-secondary)] font-mono-num">
            {ageBracket.label} · {formatShortDate(profile.lastUpdatedAt)}
          </p>
        </div>
      </section>

      {/* Honest Disclaimer about BMI & Height */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 flex items-start gap-2.5 text-xs text-[var(--text-secondary)] leading-relaxed">
        <Info className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
        <p>
          <strong className="text-[var(--text-primary)]">Measurement Integrity:</strong>{' '}
          BMI is displayed only as a general weight-to-height ratio—it does not measure muscle mass, body fat percentage, or athletic performance. Your <strong>height is never used to rank your strength</strong>; strength divisions use exercise type, current body weight, age reference, and sex (when provided).
        </p>
      </div>

      {/* Editable Profile Form + Weight Chart Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-5 card-premium rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-[var(--accent-text)]" />
            <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Body Profile Details
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                Height (cm)
              </span>
              <input
                type="number"
                min={130}
                max={230}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                Body Weight ({unit.toUpperCase()})
              </span>
              <input
                type="number"
                step="0.1"
                min={unit === 'kg' ? 30 : 65}
                max={unit === 'kg' ? 250 : 550}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                Age (years)
              </span>
              <input
                type="number"
                min={13}
                max={99}
                value={ageInput}
                onChange={(e) => setAgeInput(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num text-sm focus:outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                Sex (optional)
              </span>
              <select
                value={sex}
                onChange={(e) => setSex(e.target.value as UserSex)}
                className="w-full h-10 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs focus:outline-none focus:border-[var(--accent)]"
              >
                {SEX_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
              Training Experience
            </span>
            <select
              value={experience}
              onChange={(e) => setExperience(e.target.value as TrainingExperience)}
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent)]"
            >
              {EXPERIENCE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} — {opt.sub}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
              Fitness Goal
            </span>
            <input
              type="text"
              value={fitnessGoal}
              onChange={(e) => setFitnessGoal(e.target.value)}
              placeholder="e.g. Build strength on bench & squat, lean bulk..."
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm focus:outline-none focus:border-[var(--accent)]"
            />
          </label>

          {savedNotice && (
            <p className="text-xs font-medium text-[var(--accent-text)] flex items-center gap-1.5">
              <Check className="w-4 h-4 shrink-0" />
              {savedNotice}
            </p>
          )}

          <button
            type="submit"
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Save Body Profile
          </button>
        </form>

        {/* Body Weight Progression Chart & Weigh-In Logger */}
        <div className="lg:col-span-7 card-premium rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[var(--accent-text)]" />
                Body Weight Progression
              </h2>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Log weigh-ins over time to keep relative strength calculations accurate.
              </p>
            </div>
            <span className="text-xs font-mono-num text-[var(--text-secondary)]">
              {weightHistory.length} {weightHistory.length === 1 ? 'entry' : 'entries'}
            </span>
          </div>

          {chartData.length >= 2 ? (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--chart-axis)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis
                    stroke="var(--chart-axis)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    width={46}
                    domain={['dataMin - 2', 'dataMax + 2']}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--bg-surface)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: '10px',
                      color: 'var(--text-primary)',
                      fontSize: '12px',
                    }}
                    formatter={(val: unknown) => [`${val} ${unit.toUpperCase()}`, 'Body Weight']}
                  />
                  <Line
                    type="monotone"
                    dataKey="weight"
                    stroke="var(--chart-line)"
                    strokeWidth={2.5}
                    dot={{ r: 4, fill: 'var(--chart-line)' }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-44 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)]/50 flex flex-col items-center justify-center text-center px-4">
              <Scale className="w-6 h-6 text-[var(--text-muted)] mb-2" />
              <p className="text-sm font-medium text-[var(--text-primary)]">
                Log at least 2 weigh-ins to view your progression chart
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Every new entry automatically updates your active body weight and strength ratios.
              </p>
            </div>
          )}

          {/* Add Weigh-In Entry */}
          <form onSubmit={handleAddWeightEntry} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end pt-3 border-t border-[var(--border-subtle)]">
            <label className="sm:col-span-4 block">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                Date
              </span>
              <input
                type="date"
                value={logDate}
                onChange={(e) => setLogDate(e.target.value)}
                required
                className="w-full h-10 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num text-xs"
              />
            </label>
            <label className="sm:col-span-3 block">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                Weight ({unit.toUpperCase()})
              </span>
              <input
                type="number"
                step="0.1"
                value={logWeight}
                onChange={(e) => setLogWeight(e.target.value)}
                required
                className="w-full h-10 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num text-xs"
              />
            </label>
            <label className="sm:col-span-3 block">
              <span className="block text-[11px] font-medium text-[var(--text-muted)] mb-1">
                Note (optional)
              </span>
              <input
                type="text"
                value={logNote}
                onChange={(e) => setLogNote(e.target.value)}
                placeholder="Morning fasted"
                className="w-full h-10 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-xs"
              />
            </label>
            <button
              type="submit"
              className="sm:col-span-2 h-10 inline-flex items-center justify-center gap-1 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Log
            </button>
          </form>

          {/* Weight History List */}
          {weightHistory.length > 0 && (
            <div className="max-h-48 overflow-y-auto rounded-lg border border-[var(--border-subtle)] divide-y divide-[var(--border-subtle)]">
              {[...weightHistory].reverse().map((entry) => (
                <div
                  key={entry.id}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs bg-[var(--bg-surface)]/50"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono-num text-[var(--text-muted)] shrink-0">
                      {formatShortDate(entry.date)}
                    </span>
                    <span className="font-mono-num font-bold text-[var(--text-primary)]">
                      {formatWeight(entry.weightKg, unit)}
                    </span>
                    {entry.note && (
                      <span className="text-[var(--text-muted)] truncate">
                        {entry.note}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteEntry(entry.id)}
                    className="p-1 text-[var(--text-muted)] hover:text-red-400 cursor-pointer shrink-0"
                    aria-label="Delete weight entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Relative Strength Comparison (Core Compound Lifts) */}
      <section className="card-premium rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none flex items-center gap-2">
              <Award className="w-5 h-5 text-[var(--accent-text)]" />
              Relative Strength vs. Body Weight
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Calculated from your real logged workouts divided by your current body weight ({formatWeight(profile.bodyweightKg, unit)}).
            </p>
          </div>
          <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
            {profile.sex === 'female' ? 'Female-adjusted standards' : 'Baseline standards'} · Height excluded
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {relativeStrengthCards.map(({ exercise, pr, standards }) => {
            const tierKey = standards.userTier ?? 'beginner';
            const rankMeta = getRankForDivisionTier(tierKey);
            const hasLogs = Boolean(pr);

            return (
              <button
                key={exercise.id}
                type="button"
                onClick={() => onViewExercise?.(exercise)}
                className="text-left rounded-xl border border-[var(--border-subtle)] hover:border-[var(--accent)]/60 bg-[var(--bg-elevated)] p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {exercise.muscleGroup}
                    </p>
                    <h3 className="text-base font-bold text-[var(--text-primary)] truncate mt-0.5">
                      {exercise.name}
                    </h3>
                  </div>
                  <RankCharacterSVG rank={rankMeta} unlocked={hasLogs} sizeClass="w-12 h-13" />
                </div>

                {hasLogs && pr && standards.relativeStrengthRatio !== null ? (
                  <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-3xl font-bold text-[var(--accent-text)] leading-none tabular-nums">
                        {standards.relativeStrengthRatio.toFixed(2)}×
                      </span>
                      <span className="text-[11px] font-mono-num text-[var(--text-secondary)]">
                        BW · Est. 1RM {formatWeight(pr.bestE1RM.value, unit)}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-bold uppercase" style={{ color: rankMeta.primaryColor }}>
                          {standards.userTier?.toUpperCase()}
                        </span>
                        <span className="font-mono-num text-[var(--text-muted)]">
                          {standards.nextTierLabel
                            ? `${standards.progressToNextPct}% → ${standards.nextTierLabel}`
                            : 'Max tier'}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)]"
                          style={{ width: `${standards.progressToNextPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-2">
                    <p className="text-xs font-medium text-[var(--text-secondary)]">
                      No sets logged yet
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      Beginner Est. 1RM target: {formatWeight(standards.rows[0].estimated1RMKg, unit)}
                    </p>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Animated Physique Build Categories (Lean / Normal / Bulk / Heavy) */}
      <PhysiqueBuildAnimation
        activeBuild={activeBuild}
        mode={profile.override}
        autoBuild={autoBuild}
        bmi={bmi}
        heightCm={profile.heightCm}
        variant="showcase"
        onSelectMode={handleSelectBuildMode}
      />
    </div>
  );
};
