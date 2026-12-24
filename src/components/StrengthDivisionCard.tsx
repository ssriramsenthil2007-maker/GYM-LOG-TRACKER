import React, { useMemo, useState } from 'react';
import { Award, Ruler, Scale, Calendar } from 'lucide-react';
import { Exercise, ExercisePR, WeightUnit } from '../types/gym';
import {
  formatDivisionWeight,
  formatHeightDual,
  getExerciseStrengthStandards,
  getHeightBracket,
  REP_GOAL_PRESETS,
  RepGoalPreset,
  StrengthTierKey,
} from '../utils/strengthStandards';
import { displayToKg, formatWeight, kgToDisplay } from '../utils/calculations';
import {
  BodyBuildMode,
  getAgeBracket,
  loadBodyProfile,
  resolveBodyBuild,
  saveBodyProfile,
} from '../utils/bodyProfile';
import { getRankForDivisionTier } from '../utils/strengthRanks';
import { evaluateExerciseRpgTier } from '../utils/exerciseRpgTiers';
import { PhysiqueBuildAnimation } from './PhysiqueBuildAnimation';
import { StrengthRankShowcase } from './StrengthRankShowcase';
import {
  HeightDivisionAnimation,
  TierAnimation,
  WeightClassAnimation,
} from './DivisionAnimations';

interface StrengthDivisionCardProps {
  exercise: Exercise;
  unit: WeightUnit;
  exercisePR?: ExercisePR;
  compact?: boolean;
  onBodyBuildModeChange?: (mode: BodyBuildMode) => void;
  externalBuildMode?: BodyBuildMode;
}

type DivisionTab = 'tiers' | 'body';

const TIER_COLORS: Record<StrengthTierKey, { bar: string; badge: string }> = {
  beginner: { bar: 'bg-zinc-500', badge: 'text-zinc-300' },
  novice: { bar: 'bg-sky-400', badge: 'text-sky-400' },
  intermediate: { bar: 'bg-emerald-400', badge: 'text-emerald-400' },
  advanced: { bar: 'bg-amber-400', badge: 'text-amber-400' },
  elite: { bar: 'bg-[#a3ff12]', badge: 'text-[var(--accent-text)]' },
};

export const StrengthDivisionCard: React.FC<StrengthDivisionCardProps> = ({
  exercise,
  unit,
  exercisePR,
  compact = false,
  onBodyBuildModeChange,
  externalBuildMode,
}) => {
  const [activeTab, setActiveTab] = useState<DivisionTab>('tiers');
  const [repPreset, setRepPreset] = useState<RepGoalPreset>('hypertrophy');
  const [profile, setProfile] = useState(() => loadBodyProfile());
  const [editingBw, setEditingBw] = useState(false);
  const [editingHt, setEditingHt] = useState(false);
  const [editingAge, setEditingAge] = useState(false);
  const [previewTier, setPreviewTier] = useState<StrengthTierKey | null>(null);
  const [previewWeightClassId, setPreviewWeightClassId] = useState<string | null>(null);
  const [previewHeightId, setPreviewHeightId] = useState<string | null>(null);

  const effectiveOverride = externalBuildMode ?? profile.override;
  const effectiveProfile = useMemo(
    () => ({ ...profile, override: effectiveOverride }),
    [profile, effectiveOverride]
  );
  const { bmi, autoBuild, activeBuild } = resolveBodyBuild(effectiveProfile);
  const bodyweightKg = profile.bodyweightKg;
  const heightCm = profile.heightCm;
  const age = profile.age;
  const ageBracket = getAgeBracket(age);

  const selectedPreset = REP_GOAL_PRESETS.find((p) => p.id === repPreset) ?? REP_GOAL_PRESETS[1];

  const standards = useMemo(
    () =>
      getExerciseStrengthStandards(
        exercise,
        bodyweightKg,
        selectedPreset.reps,
        exercisePR?.bestE1RM.value,
        exercisePR?.maxReps.value,
        heightCm,
        unit,
        age,
        profile.sex
      ),
    [exercise, bodyweightKg, selectedPreset.reps, exercisePR, heightCm, unit, age, profile.sex]
  );

  const currentHeightBracket = getHeightBracket(heightCm);

  const exerciseRpgTier = useMemo(
    () =>
      evaluateExerciseRpgTier(
        exercise,
        bodyweightKg,
        heightCm,
        age,
        profile.sex,
        unit,
        exercisePR
      ),
    [exercise, bodyweightKg, heightCm, age, profile.sex, unit, exercisePR]
  );

  const handleBodyweightChange = (rawDisplay: string) => {
    const num = Number(rawDisplay);
    if (!Number.isFinite(num) || num <= 0) return;
    const kg = Math.max(30, Math.min(250, Math.round(displayToKg(num, unit) * 2) / 2));
    const next = {
      ...effectiveProfile,
      bodyweightKg: kg,
      lastUpdatedAt: new Date().toISOString().slice(0, 10),
    };
    setProfile(next);
    saveBodyProfile(next, true);
  };

  const handleHeightChange = (rawCm: string) => {
    const num = Number(rawCm);
    if (!Number.isFinite(num) || num <= 0) return;
    const cm = Math.max(130, Math.min(230, Math.round(num)));
    const next = { ...effectiveProfile, heightCm: cm };
    setProfile(next);
    saveBodyProfile(next);
  };

  const handleAgeChange = (rawAge: string) => {
    const num = Number(rawAge);
    if (!Number.isFinite(num) || num <= 0) return;
    const clampedAge = Math.max(13, Math.min(99, Math.round(num)));
    const next = { ...effectiveProfile, age: clampedAge };
    setProfile(next);
    saveBodyProfile(next);
  };

  const handleBuildModeChange = (mode: BodyBuildMode) => {
    const next = { ...effectiveProfile, override: mode };
    setProfile(next);
    saveBodyProfile(next);
    onBodyBuildModeChange?.(mode);
  };

  const displayBw = Math.round(kgToDisplay(bodyweightKg, unit));
  const userTierRow = standards.userTier
    ? standards.rows.find((r) => r.tier === standards.userTier)
    : null;
  const userTierRank = userTierRow ? getRankForDivisionTier(userTierRow.tier) : null;

  const activeTierForAnim: StrengthTierKey =
    previewTier ?? standards.userTier ?? 'intermediate';
  const activeTierRow =
    standards.rows.find((r) => r.tier === activeTierForAnim) ?? standards.rows[2];

  const userWeightClass = standards.weightClasses.reduce((prev, curr) =>
    Math.abs(curr.referenceBwKg - bodyweightKg) < Math.abs(prev.referenceBwKg - bodyweightKg)
      ? curr
      : prev
  );
  const activeWeightClass =
    standards.weightClasses.find((w) => w.id === previewWeightClassId) ?? userWeightClass;

  const activeHeightBracketRow =
    standards.heightBrackets.find((h) => h.id === previewHeightId) ??
    standards.heightBrackets.find((h) => h.id === currentHeightBracket.id) ??
    standards.heightBrackets[1];

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } space-y-4`}
    >
      {/* Header & Body Profile Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-text)] inline-flex items-center gap-1.5">
              <Award className="w-4 h-4 shrink-0" />
              Strength Tiers, Age & Height/Weight Division
            </h4>
            <span
              className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
              style={{
                backgroundColor: `${exerciseRpgTier.rank.primaryColor}22`,
                color: exerciseRpgTier.rank.primaryColor,
              }}
            >
              RPG: {exerciseRpgTier.rank.name}
            </span>
          </div>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            {exercise.muscleGroup} · Age {age} ({ageBracket.label}) · {displayBw} {unit.toUpperCase()} · {formatHeightDual(heightCm)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Editable Age */}
          {editingAge ? (
            <label className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
              <Calendar className="w-3 h-3" />
              <input
                type="number"
                min={13}
                max={99}
                defaultValue={age}
                onBlur={(e) => {
                  handleAgeChange(e.target.value);
                  setEditingAge(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAgeChange((e.target as HTMLInputElement).value);
                    setEditingAge(false);
                  }
                }}
                autoFocus
                className="w-14 h-7 px-2 rounded-md border border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono-num text-xs"
              />
              <span>yrs</span>
            </label>
          ) : (
            <button
              type="button"
              onClick={() => setEditingAge(true)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[11px] font-mono-num text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Set your age"
            >
              <Calendar className="w-3 h-3 text-[var(--accent-text)]" />
              {age} yrs
            </button>
          )}

          {/* Editable Bodyweight */}
          {editingBw ? (
            <label className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
              <Scale className="w-3 h-3" />
              <input
                type="number"
                min={unit === 'kg' ? 30 : 65}
                max={unit === 'kg' ? 250 : 550}
                defaultValue={displayBw}
                onBlur={(e) => {
                  handleBodyweightChange(e.target.value);
                  setEditingBw(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleBodyweightChange((e.target as HTMLInputElement).value);
                    setEditingBw(false);
                  }
                }}
                autoFocus
                className="w-16 h-7 px-2 rounded-md border border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono-num text-xs"
              />
              <span>{unit}</span>
            </label>
          ) : (
            <button
              type="button"
              onClick={() => setEditingBw(true)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[11px] font-mono-num text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Set your bodyweight"
            >
              <Scale className="w-3 h-3 text-[var(--accent-text)]" />
              {displayBw} {unit.toUpperCase()}
            </button>
          )}

          {/* Editable Height */}
          {editingHt ? (
            <label className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
              <Ruler className="w-3 h-3" />
              <input
                type="number"
                min={130}
                max={230}
                defaultValue={heightCm}
                onBlur={(e) => {
                  handleHeightChange(e.target.value);
                  setEditingHt(false);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleHeightChange((e.target as HTMLInputElement).value);
                    setEditingHt(false);
                  }
                }}
                autoFocus
                className="w-16 h-7 px-2 rounded-md border border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono-num text-xs"
              />
              <span>cm</span>
            </label>
          ) : (
            <button
              type="button"
              onClick={() => setEditingHt(true)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[11px] font-mono-num text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              title="Set your height in centimeters"
            >
              <Ruler className="w-3 h-3 text-[var(--accent-text)]" />
              {heightCm} cm
            </button>
          )}
        </div>
      </div>

      {/* Compact Lean / Normal / Bulk Build Category Animation */}
      <PhysiqueBuildAnimation
        activeBuild={activeBuild}
        mode={effectiveOverride}
        autoBuild={autoBuild}
        bmi={bmi}
        heightCm={heightCm}
        variant="compact"
        onSelectMode={handleBuildModeChange}
      />

      {/* Unified Tabs: Tiers & Joined Height/Weight Class */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          {([
            { id: 'tiers', label: 'Tiers' },
            { id: 'body', label: 'Height & Weight Class' },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {standards.mode === 'weighted' && (
          <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            {REP_GOAL_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setRepPreset(preset.id)}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  repPreset === preset.id
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-text)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* User Current Strength Classification & Next Milestone Card */}
      {activeTab === 'tiers' && (
        <div className="p-3.5 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/45 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10px]">
            <span
              className={`px-2 py-0.5 rounded font-semibold uppercase tracking-wider ${
                standards.standardType === 'recognized'
                  ? 'bg-[var(--accent)]/20 text-[var(--accent-text)]'
                  : 'bg-amber-500/20 text-amber-300'
              }`}
            >
              {standards.standardType === 'recognized'
                ? 'Recognized Standard'
                : 'Provisional Estimate'}
            </span>
            <span className="text-[var(--text-muted)] font-medium">
              {standards.loadBasisLabel}
            </span>
          </div>

          {userTierRow && userTierRank && exercisePR ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-[var(--accent-text)]">
                  <StrengthRankShowcase
                    score={userTierRank.minScore}
                    rankOverride={userTierRank}
                    variant="emblem"
                    size="sm"
                  />
                  <span>
                    <strong className="uppercase">{userTierRow.label}</strong> ·{' '}
                    <strong style={{ color: userTierRank.primaryColor }}>{userTierRank.title}</strong>
                  </span>
                </span>
                <div className="text-right font-mono-num text-[var(--text-primary)] space-y-0.5">
                  <div>
                    {standards.mode === 'weighted'
                      ? `Est. 1RM: ${formatWeight(exercisePR.bestE1RM.value, unit)}`
                      : standards.mode === 'isometric-hold'
                      ? `Best Hold: ${exercisePR.maxReps.value}s`
                      : `Best Set: ${exercisePR.maxReps.value} reps`}
                  </div>
                  {standards.relativeStrengthRatio !== null && (
                    <div className="text-[11px] text-[var(--accent-text)]">
                      Relative: {standards.relativeStrengthRatio.toFixed(2)}× BW
                    </div>
                  )}
                </div>
              </div>
              {standards.nextTierLabel && (
                <div className="space-y-1">
                  <div className="h-2 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[var(--accent)] progress-bar-animated"
                      style={{ width: `${standards.progressToNextPct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-secondary)] font-mono-num">
                    <span>
                      {standards.progressToNextPct}% toward <strong>{standards.nextTierLabel.toUpperCase()}</strong>
                    </span>
                    {standards.nextTierWeightDeltaKg !== null && standards.nextTierWeightDeltaKg > 0 && (
                      <span className="text-[var(--accent-text)] font-semibold">
                        +{standards.mode === 'weighted'
                          ? formatWeight(standards.nextTierWeightDeltaKg, unit)
                          : standards.mode === 'isometric-hold'
                          ? `${standards.nextTierWeightDeltaKg}s`
                          : `${standards.nextTierWeightDeltaKg} reps`} needed
                      </span>
                    )}
                  </div>
                </div>
              )}
            </>
          ) : (
            <p className="text-xs text-[var(--text-secondary)]">
              Log your first set of <strong>{exercise.name}</strong> to unlock your live strength classification, relative strength ratio, and next milestone target.
            </p>
          )}
        </div>
      )}

      {/* TAB 1: ANIMATED STRENGTH TIERS (Beginner → Elite) */}
      {activeTab === 'tiers' && (
        <div className="space-y-3">
          <TierAnimation
            activeTier={activeTierRow.tier}
            label={activeTierRow.label}
            targetText={
              activeTierRow.isBodyweight
                ? 'Bodyweight'
                : formatDivisionWeight(activeTierRow.weightKg, unit)
            }
            repText={
              activeTierRow.isIsometric
                ? activeTierRow.repLabel
                : `${activeTierRow.reps} reps`
            }
            isUserTier={standards.userTier === activeTierRow.tier}
          />

          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 overflow-hidden">
            <div className="grid grid-cols-12 gap-2 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              <span className="col-span-4">Division</span>
              <span className="col-span-3 text-right">
                {standards.mode === 'weighted' ? 'Weight' : 'Load'}
              </span>
              <span className="col-span-5 sm:col-span-2 text-right">
                {standards.mode === 'isometric-hold' ? 'Time' : 'Reps'}
              </span>
              <span className="col-span-3 text-right hidden sm:block">
                {standards.mode === 'weighted' ? 'Est. 1RM' : 'Level'}
              </span>
            </div>

            <div className="divide-y divide-[var(--border-subtle)]">
              {standards.rows.map((row, idx) => {
                const isCurrent = standards.userTier === row.tier;
                const isPreviewed = activeTierRow.tier === row.tier;
                const style = TIER_COLORS[row.tier];
                const rankMeta = getRankForDivisionTier(row.tier);
                const barWidth = `${((idx + 1) / standards.rows.length) * 100}%`;

                return (
                  <button
                    key={row.tier}
                    type="button"
                    onMouseEnter={() => setPreviewTier(row.tier)}
                    onClick={() => setPreviewTier(row.tier)}
                    className={`w-full text-left px-3.5 py-2.5 grid grid-cols-12 gap-2 items-center transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[var(--accent-soft)]/55'
                        : isPreviewed
                        ? 'bg-[var(--bg-elevated)]/90'
                        : 'hover:bg-[var(--bg-elevated)]/60'
                    }`}
                  >
                    <div className="col-span-4 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <StrengthRankShowcase
                          score={rankMeta.minScore}
                          rankOverride={rankMeta}
                          variant="emblem"
                          size="sm"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-xs font-semibold truncate ${isCurrent ? 'text-[var(--accent-text)]' : style.badge}`}>
                              {row.label}
                            </span>
                            {isCurrent && (
                              <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--accent-ink)] bg-[var(--accent)] px-1.5 py-0.5 rounded shrink-0">
                                You
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] font-semibold leading-tight" style={{ color: rankMeta.primaryColor }}>
                            {rankMeta.title}
                          </p>
                        </div>
                      </div>
                      <div className="mt-1 h-1 w-full max-w-[110px] rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                        <div className={`h-full rounded-full ${style.bar}`} style={{ width: barWidth }} />
                      </div>
                    </div>

                    <div className="col-span-3 text-right font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                      {row.isBodyweight ? 'Bodyweight' : formatDivisionWeight(row.weightKg, unit)}
                    </div>

                    <div className="col-span-5 sm:col-span-2 text-right font-mono-num text-xs text-[var(--text-secondary)]">
                      {row.isIsometric ? row.repLabel : `${row.reps} reps`}
                    </div>

                    <div className="col-span-3 text-right font-mono-num text-[11px] text-[var(--text-muted)] hidden sm:block truncate">
                      {standards.mode === 'weighted'
                        ? formatDivisionWeight(row.estimated1RMKg, unit)
                        : row.shortNote}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: JOINED HEIGHT & WEIGHT CLASS WITH LIVE ANIMATIONS + AGE */}
      {activeTab === 'body' && (
        <div className="space-y-4">
          {/* Joined Animated Stage: Weight Class + Height Division Side-by-Side */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <span className="font-semibold text-[var(--text-primary)]">
                Joined Division Profile ·{' '}
                <strong className="text-[var(--accent-text)]">
                  {userWeightClass.label}
                </strong>{' '}
                ×{' '}
                <strong className="text-[var(--accent-text)]">
                  {currentHeightBracket.label}
                </strong>
              </span>
              <span className="font-mono-num text-[var(--text-muted)]">
                Age {age} ({ageBracket.label} · {Math.round(ageBracket.factor * 100)}%)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <WeightClassAnimation
                classId={activeWeightClass.id}
                label={activeWeightClass.label}
                rangeLabel={activeWeightClass.bwRangeLabel}
                bodyweightLabel={`${displayBw} ${unit.toUpperCase()} active`}
                targetLabel={
                  activeWeightClass.isBodyweight
                    ? activeWeightClass.repLabel
                    : `${formatDivisionWeight(activeWeightClass.targetWeightKg, unit)} × ${activeWeightClass.reps}`
                }
              />

              <HeightDivisionAnimation
                bracketId={activeHeightBracketRow.id}
                label={activeHeightBracketRow.label}
                heightLabel={`${activeHeightBracketRow.heightRangeCm} (${activeHeightBracketRow.heightRangeFt})`}
                leverageText={(() => {
                  const pct = Math.round((activeHeightBracketRow.leverageFactor - 1) * 100);
                  return pct === 0 ? 'Baseline' : pct > 0 ? `+${pct}%` : `${pct}%`;
                })()}
                leverageNote={activeHeightBracketRow.leverageNote}
              />
            </div>

            <p className="text-[11px] text-[var(--text-muted)] leading-snug">
              Age Division Note: {ageBracket.note} Tap any row below to animate it above.
            </p>
          </div>

          {/* Joined Side-by-Side Tables inside One Unified Card */}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 overflow-hidden grid grid-cols-1 xl:grid-cols-2 divide-y xl:divide-y-0 xl:divide-x divide-[var(--border-subtle)]">
            {/* Weight Class Column */}
            <div>
              <div className="grid grid-cols-12 gap-2 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <span className="col-span-5">Weight Class</span>
                <span className="col-span-3">Range</span>
                <span className="col-span-4 text-right">
                  {standards.mode === 'weighted' ? 'Inter. Target' : 'Reps / Time'}
                </span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {standards.weightClasses.map((wc) => {
                  const isMine = userWeightClass.id === wc.id;
                  const isPreviewed = activeWeightClass.id === wc.id;
                  return (
                    <button
                      key={wc.id}
                      type="button"
                      onMouseEnter={() => setPreviewWeightClassId(wc.id)}
                      onClick={() => setPreviewWeightClassId(wc.id)}
                      className={`w-full text-left px-3.5 py-2.5 grid grid-cols-12 gap-2 items-center text-xs transition-colors cursor-pointer ${
                        isMine
                          ? 'bg-[var(--accent-soft)]/50'
                          : isPreviewed
                          ? 'bg-[var(--bg-elevated)]'
                          : 'hover:bg-[var(--bg-elevated)]/60'
                      }`}
                    >
                      <div className="col-span-5 flex items-center gap-1.5 min-w-0">
                        <span className={`font-semibold truncate ${isMine ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'}`}>
                          {wc.label}
                        </span>
                        {isMine && (
                          <span className="text-[9px] font-bold uppercase text-[var(--accent-ink)] bg-[var(--accent)] px-1.5 py-0.5 rounded shrink-0">
                            You
                          </span>
                        )}
                      </div>
                      <span className="col-span-3 font-mono-num text-[10px] text-[var(--text-muted)] truncate">
                        {wc.bwRangeLabel}
                      </span>
                      <span className="col-span-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                        {wc.isBodyweight
                          ? wc.repLabel
                          : `${formatDivisionWeight(wc.targetWeightKg, unit)} × ${wc.reps}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Height Division Column */}
            <div>
              <div className="grid grid-cols-12 gap-2 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <span className="col-span-5">Height Div.</span>
                <span className="col-span-3 text-right">Leverage</span>
                <span className="col-span-4 text-right">
                  {standards.mode === 'weighted' ? 'Inter. Target' : 'Reps / Time'}
                </span>
              </div>
              <div className="divide-y divide-[var(--border-subtle)]">
                {standards.heightBrackets.map((hb) => {
                  const isMine = hb.id === currentHeightBracket.id;
                  const isPreviewed = activeHeightBracketRow.id === hb.id;
                  const pctDiff = Math.round((hb.leverageFactor - 1) * 100);
                  const leverageText =
                    pctDiff === 0 ? 'Base' : pctDiff > 0 ? `+${pctDiff}%` : `${pctDiff}%`;

                  return (
                    <button
                      key={hb.id}
                      type="button"
                      onMouseEnter={() => setPreviewHeightId(hb.id)}
                      onClick={() => setPreviewHeightId(hb.id)}
                      className={`w-full text-left px-3.5 py-2.5 grid grid-cols-12 gap-2 items-center text-xs transition-colors cursor-pointer ${
                        isMine
                          ? 'bg-[var(--accent-soft)]/50'
                          : isPreviewed
                          ? 'bg-[var(--bg-elevated)]'
                          : 'hover:bg-[var(--bg-elevated)]/60'
                      }`}
                    >
                      <div className="col-span-5 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`font-semibold truncate ${isMine ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'}`}>
                            {hb.label}
                          </span>
                          {isMine && (
                            <span className="text-[9px] font-bold uppercase text-[var(--accent-ink)] bg-[var(--accent)] px-1.5 py-0.5 rounded shrink-0">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] font-mono-num text-[var(--text-muted)]">
                          {hb.heightRangeCm}
                        </p>
                      </div>

                      <span
                        className={`col-span-3 text-right font-mono-num text-[11px] font-semibold ${
                          pctDiff > 0
                            ? 'text-[var(--accent-text)]'
                            : pctDiff < 0
                            ? 'text-amber-400'
                            : 'text-[var(--text-secondary)]'
                        }`}
                      >
                        {leverageText}
                      </span>

                      <span className="col-span-4 text-right font-mono-num font-semibold text-[var(--text-primary)]">
                        {hb.isBodyweight
                          ? hb.repLabel
                          : `${formatDivisionWeight(hb.targetWeightKg, unit)} × ${hb.reps}`}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
        {standards.standardNote}{' '}
        {activeTab === 'tiers'
          ? `Targets adjusted for ${displayBw} ${unit.toUpperCase()} body weight, Age ${age} (${ageBracket.label})${profile.sex === 'female' ? ', female standards' : ''}. Height is not used to rank strength.`
          : `Height is displayed for reference only and is not used to rank strength. Tap Age, Weight, or Height above to update.`}
      </p>
    </div>
  );
};
