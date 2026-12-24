import React, { useMemo } from 'react';
import {
  CheckCircle2,
  Dumbbell,
  Edit3,
  LayoutDashboard,
  Lock,
  Trash2,
} from 'lucide-react';
import { NavSection, WeightUnit, WorkoutLog } from '../../types/gym';
import {
  BODY_BUILD_INFO,
  EXPERIENCE_OPTIONS,
  getAgeBracket,
  loadBodyProfile,
  resolveBodyBuild,
} from '../../utils/bodyProfile';
import { formatHeightDual, getHeightBracket } from '../../utils/strengthStandards';
import { kgToDisplay } from '../../utils/calculations';
import {
  evaluateAllMuscleTiers,
  loadCustomMuscleLimits,
} from '../../utils/muscleTiers';
import { BuildFigureSVG } from '../PhysiqueBuildAnimation';

const RPG_CLASS_LABEL: Record<string, string> = {
  lean: 'Swift Striker',
  normal: 'Iron Vanguard',
  bulk: 'Titan Brawler',
  heavy: 'Juggernaut',
};

interface StoredProfileViewProps {
  workouts: WorkoutLog[];
  unit: WeightUnit;
  onNavigate: (section: NavSection) => void;
  onEditProfile: () => void;
  onRequestRemoveProfile: () => void;
}

export const StoredProfileView: React.FC<StoredProfileViewProps> = ({
  workouts,
  unit,
  onNavigate,
  onEditProfile,
  onRequestRemoveProfile,
}) => {
  const profile = loadBodyProfile();
  const { bmi, activeBuild } = resolveBodyBuild(profile);
  const buildMeta = BODY_BUILD_INFO[activeBuild];
  const ageBracket = getAgeBracket(profile.age);
  const heightBracket = getHeightBracket(profile.heightCm);
  const expLabel =
    EXPERIENCE_OPTIONS.find((o) => o.value === profile.experience)?.label ??
    profile.experience;
  const customLimits = useMemo(() => loadCustomMuscleLimits(), []);
  const muscleSummary = useMemo(
    () => evaluateAllMuscleTiers(workouts, customLimits),
    [workouts, customLimits]
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Stored Profile Card */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Animated Body Type Column */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 sm:p-8 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] bg-[var(--bg-elevated)]/50">
          <BuildFigureSVG
            build={activeBuild}
            active
            sizeClass="w-36 h-44 sm:w-44 sm:h-52"
          />
          <p className="mt-3 text-xs font-medium text-[var(--text-secondary)]">
            <span style={{ color: buildMeta.color }} className="font-semibold">
              {buildMeta.label}
            </span>
            <span aria-hidden="true" className="mx-1.5 text-[var(--text-muted)]">·</span>
            <span>{RPG_CLASS_LABEL[activeBuild] ?? buildMeta.label}</span>
          </p>
        </div>

        {/* Fixed Profile Details Column */}
        <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[var(--text-muted)]">
                Athlete profile · Updated {profile.lastUpdatedAt}
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                {profile.name.trim() || 'Athlete'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onEditProfile}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Edit Profile
              </button>
              <button
                type="button"
                onClick={onRequestRemoveProfile}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-500/35 bg-transparent hover:bg-red-500/10 text-xs font-semibold text-red-500 dark:text-red-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove Profile
              </button>
            </div>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[var(--border-subtle)]">
            <div>
              <p className="text-xs text-[var(--text-muted)]">Age</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
                {profile.age} <span className="text-xs font-sans font-normal text-[var(--text-muted)]">yrs</span>
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">{ageBracket.label}</p>
            </div>

            <div>
              <p className="text-xs text-[var(--text-muted)]">Height</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
                {profile.heightCm} <span className="text-xs font-sans font-normal text-[var(--text-muted)]">cm</span>
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1 truncate">
                {formatHeightDual(profile.heightCm).split('(')[1]?.replace(')', '') ?? heightBracket.label}
              </p>
            </div>

            <div>
              <p className="text-xs text-[var(--text-muted)]">Weight</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] tabular-nums leading-none">
                {kgToDisplay(profile.bodyweightKg, unit).toFixed(
                  profile.bodyweightKg % 1 === 0 ? 0 : 1
                )}{' '}
                <span className="text-xs font-sans font-normal text-[var(--text-muted)]">{unit.toUpperCase()}</span>
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1 tabular-nums">BMI {bmi.toFixed(1)}</p>
            </div>

            <div>
              <p className="text-xs text-[var(--text-muted)]">Experience</p>
              <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] leading-none">
                {expLabel}
              </p>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                {profile.override === 'auto' ? 'Suggested build' : 'Selected build'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[var(--text-secondary)]">
              Muscle tiers unlocked:{' '}
              <span className="font-mono-num font-semibold text-[var(--accent-text)]">
                {muscleSummary.totalUnlockedTiers} / {muscleSummary.totalPossibleTiers}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                Muscle Tiers Dashboard
              </button>
              <button
                type="button"
                onClick={() => onNavigate('body')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] transition-colors cursor-pointer whitespace-nowrap"
              >
                Weight History &amp; Stats
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stored Muscle Group Tier Overview */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs text-[var(--text-muted)]">Personal tier record</p>
            <h3 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none mt-0.5">
              All 8 Muscle Tiers
            </h3>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('logger')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            <Dumbbell className="w-3.5 h-3.5 text-[var(--accent-text)]" />
            Log Workout
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {muscleSummary.muscles.map((m) => (
            <div
              key={m.config.muscleGroup}
              className="rounded-xl border border-[var(--border-subtle)] p-4 bg-[var(--bg-elevated)]/60 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[var(--text-primary)]">
                  {m.config.muscleGroup}
                </span>
                {m.currentRankIndex > 0 ? (
                  <CheckCircle2
                    className="w-3.5 h-3.5"
                    style={{ color: m.currentRank.primaryColor }}
                  />
                ) : (
                  <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                )}
              </div>
              <p
                className="font-display text-2xl font-bold leading-none"
                style={{ color: m.currentRank.primaryColor }}
              >
                {m.currentRank.name}
              </p>
              <p className="text-xs tabular-nums text-[var(--text-muted)]">
                {m.config.keystoneExerciseName}
                <span aria-hidden="true" className="mx-1">·</span>
                {m.bestWeightKg > 0
                  ? `${kgToDisplay(m.bestWeightKg, unit).toFixed(m.bestWeightKg % 1 === 0 ? 0 : 1)} ${unit.toUpperCase()}`
                  : 'Not logged'}
              </p>
              <p className="text-xs tabular-nums text-[var(--text-secondary)]">
                {m.unlockedCount} of 9 tiers unlocked
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
