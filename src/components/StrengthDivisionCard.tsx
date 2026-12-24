import React, { useMemo, useState } from 'react';
import { Award, TrendingUp } from 'lucide-react';
import { Exercise, ExercisePR, WeightUnit } from '../types/gym';
import {
  formatDivisionWeight,
  getExerciseStrengthStandards,
  REP_GOAL_PRESETS,
  RepGoalPreset,
  StrengthTierKey,
} from '../utils/strengthStandards';
import { displayToKg, formatWeight, kgToDisplay } from '../utils/calculations';

interface StrengthDivisionCardProps {
  exercise: Exercise;
  unit: WeightUnit;
  exercisePR?: ExercisePR;
  compact?: boolean;
}

const BW_STORAGE_KEY = 'gym_journal_ref_bodyweight_kg_v1';

function loadRefBodyweightKg(): number {
  try {
    const raw = localStorage.getItem(BW_STORAGE_KEY);
    if (!raw) return 75;
    const val = Number(raw);
    return Number.isFinite(val) && val >= 30 && val <= 250 ? val : 75;
  } catch {
    return 75;
  }
}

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
}) => {
  const [repPreset, setRepPreset] = useState<RepGoalPreset>('hypertrophy');
  const [bodyweightKg, setBodyweightKg] = useState<number>(() => loadRefBodyweightKg());
  const [editingBw, setEditingBw] = useState(false);

  const selectedPreset = REP_GOAL_PRESETS.find((p) => p.id === repPreset) ?? REP_GOAL_PRESETS[1];

  const standards = useMemo(
    () =>
      getExerciseStrengthStandards(
        exercise,
        bodyweightKg,
        selectedPreset.reps,
        exercisePR?.bestE1RM.value,
        exercisePR?.maxReps.value
      ),
    [exercise, bodyweightKg, selectedPreset.reps, exercisePR]
  );

  const handleBodyweightChange = (rawDisplay: string) => {
    const num = Number(rawDisplay);
    if (!Number.isFinite(num) || num <= 0) return;
    const kg = Math.max(30, Math.min(250, Math.round(displayToKg(num, unit) * 2) / 2));
    setBodyweightKg(kg);
    try {
      localStorage.setItem(BW_STORAGE_KEY, String(kg));
    } catch {
      // ignore storage errors
    }
  };

  const displayBw = Math.round(kgToDisplay(bodyweightKg, unit));
  const userTierRow = standards.userTier
    ? standards.rows.find((r) => r.tier === standards.userTier)
    : null;

  return (
    <div
      className={`rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] ${
        compact ? 'p-3.5' : 'p-4 sm:p-5'
      } space-y-4`}
    >
      {/* Header & Controls */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-[0.06em] text-[var(--accent-text)] inline-flex items-center gap-1.5">
            <Award className="w-4 h-4 shrink-0" />
            Strength Division Standards
          </h4>
          <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
            {standards.mode === 'isometric-hold'
              ? 'Hold duration targets per division'
              : standards.mode === 'bodyweight-reps'
              ? 'Unbroken bodyweight rep targets per division'
              : `Weight & reps reference for ${displayBw} ${unit.toUpperCase()} bodyweight`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {standards.mode === 'weighted' && (
            <>
              {/* Rep Range Toggle */}
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                {REP_GOAL_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setRepPreset(preset.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      repPreset === preset.id
                        ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Editable Bodyweight Reference */}
              {editingBw ? (
                <label className="inline-flex items-center gap-1 text-[11px] text-[var(--text-secondary)]">
                  <span>BW:</span>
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
                  className="px-2 py-1 rounded-md border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:border-[var(--accent)] text-[11px] font-mono-num text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                  title="Adjust reference bodyweight"
                >
                  BW: {displayBw} {unit.toUpperCase()}
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* User Current Division Banner (when user has logged this exercise) */}
      {userTierRow && exercisePR && (
        <div className="p-3 rounded-lg border border-[var(--accent)]/35 bg-[var(--accent-soft)]/50 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--accent-text)]">
              <TrendingUp className="w-3.5 h-3.5" />
              Your Division: {userTierRow.label}
            </span>
            <span className="font-mono-num text-[var(--text-primary)]">
              {standards.mode === 'weighted'
                ? `Best Est. 1RM: ${formatWeight(exercisePR.bestE1RM.value, unit)}`
                : standards.mode === 'isometric-hold'
                ? `Best Hold: ${exercisePR.maxReps.value}s`
                : `Best Set: ${exercisePR.maxReps.value} reps`}
            </span>
          </div>
          {standards.nextTierLabel && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[var(--accent)] progress-bar-animated"
                  style={{ width: `${standards.progressToNextPct}%` }}
                />
              </div>
              <p className="text-[11px] text-[var(--text-secondary)] font-mono-num">
                {standards.progressToNextPct}% toward {standards.nextTierLabel}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Strength Division Table */}
      <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 overflow-hidden">
        <div className="grid grid-cols-12 gap-2 px-3.5 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
          <span className="col-span-4">Division</span>
          <span className="col-span-3 text-right">
            {standards.mode === 'weighted' ? 'Weight' : 'Load'}
          </span>
          <span className="col-span-2 text-right">
            {standards.mode === 'isometric-hold' ? 'Time' : 'Reps'}
          </span>
          <span className="col-span-3 text-right hidden sm:block">
            {standards.mode === 'weighted' ? 'Est. 1RM' : 'Level'}
          </span>
        </div>

        <div className="divide-y divide-[var(--border-subtle)]">
          {standards.rows.map((row, idx) => {
            const isCurrent = standards.userTier === row.tier;
            const style = TIER_COLORS[row.tier];
            const barWidth = `${((idx + 1) / standards.rows.length) * 100}%`;

            return (
              <div
                key={row.tier}
                className={`px-3.5 py-2.5 grid grid-cols-12 gap-2 items-center transition-colors ${
                  isCurrent ? 'bg-[var(--accent-soft)]/55' : ''
                }`}
              >
                <div className="col-span-4 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-semibold truncate ${isCurrent ? 'text-[var(--accent-text)]' : style.badge}`}>
                      {row.label}
                    </span>
                    {isCurrent && (
                      <span className="text-[9px] font-bold uppercase tracking-wider text-[var(--accent-ink)] bg-[var(--accent)] px-1.5 py-0.5 rounded shrink-0">
                        You
                      </span>
                    )}
                  </div>
                  <div className="mt-1 h-1 w-full max-w-[100px] rounded-full bg-[var(--bg-elevated)] overflow-hidden">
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
              </div>
            );
          })}
        </div>
      </div>

      <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
        {standards.mode === 'weighted'
          ? 'Estimated adult strength reference standards scaled via the Epley formula for your selected rep range. Tap BW to adjust bodyweight.'
          : 'Estimated adult bodyweight rep/duration reference standards for clean, controlled form.'}
      </p>
    </div>
  );
};
