import React, { useState } from 'react';
import { Award, Dumbbell, Scale, Ruler, Trophy, Shield, Lock } from 'lucide-react';
import { WeightUnit } from '../../types/gym';
import {
  EvaluatedRpgProgress,
  getHeightDivisionForCm,
  getWeightDivisionForKg,
  LEGEND_RANKS,
  LegendRankId,
  RpgPersistedState,
} from '../../utils/rpgSystem';
import { kgToDisplay } from '../../utils/calculations';
import { loadBodyProfile } from '../../utils/bodyProfile';
import { RpgCharacterStage3D } from '../RpgCharacterStage3D';

interface RpgProfileViewProps {
  rpg: EvaluatedRpgProgress;
  rpgState: RpgPersistedState;
  unit: WeightUnit;
  onNavigateLegends: () => void;
  onNavigateAchievements: () => void;
}

export const RpgProfileView: React.FC<RpgProfileViewProps> = ({
  rpg,
  rpgState,
  unit,
  onNavigateLegends,
  onNavigateAchievements,
}) => {
  const [selectedRankId, setSelectedRankId] = useState<LegendRankId>(rpg.currentRank.id);
  const athleteName = loadBodyProfile().name.trim();
  const activeRankMeta =
    LEGEND_RANKS.find((r) => r.id === selectedRankId) ?? rpg.currentRank;
  const isRankUnlocked = Boolean(rpgState.unlockedRanks[activeRankMeta.id]);

  const currentWeightDiv =
    rpgState.confirmedWeightKg != null
      ? getWeightDivisionForKg(rpgState.confirmedWeightKg, rpgState.weightDivisions)
      : null;
  const currentHeightDiv =
    rpgState.confirmedHeightCm != null
      ? getHeightDivisionForCm(rpgState.confirmedHeightCm, rpgState.heightDivisions)
      : null;

  const unlockedStrengthCount = rpg.achievements.filter(
    (a) => a.category === 'strength' && a.unlocked
  ).length;
  const totalUnlockedBadges = rpg.achievements.filter((a) => a.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Top Grid: 3D Character Spotlight + Character Stats */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 space-y-3">
          <RpgCharacterStage3D
            rankId={activeRankMeta.id}
            locked={!isRankUnlocked}
            heightClass="h-[380px] sm:h-[460px]"
            showDock
            autoSpin
          />

          {/* Switch between Unlocked / Previous Characters */}
          <div className="card-premium rounded-2xl p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                Character Wardrobe · Switch Tier Preview
              </p>
              <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
                {Object.keys(rpgState.unlockedRanks).length} / {LEGEND_RANKS.length} unlocked
              </span>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {LEGEND_RANKS.map((rank) => {
                const unlocked = Boolean(rpgState.unlockedRanks[rank.id]);
                const active = selectedRankId === rank.id;
                return (
                  <button
                    key={rank.id}
                    type="button"
                    onClick={() => setSelectedRankId(rank.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                      active
                        ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                        : unlocked
                        ? 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/50 text-[var(--text-muted)] opacity-70'
                    }`}
                    style={
                      active
                        ? {
                            borderColor: rank.primaryColor,
                            boxShadow: `0 0 0 1px ${rank.primaryColor}55`,
                          }
                        : undefined
                    }
                  >
                    {!unlocked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{rank.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RPG Profile Stats Column */}
        <div className="xl:col-span-5 space-y-4">
          <div
            className="rounded-2xl border p-5 space-y-4"
            style={{
              borderColor: `${rpg.currentRank.primaryColor}55`,
              background: `linear-gradient(155deg, ${rpg.currentRank.bgFrom} 0%, var(--bg-surface) 85%)`,
            }}
          >
            <div>
              <p
                className="text-[11px] font-bold uppercase tracking-[0.14em]"
                style={{ color: rpg.currentRank.primaryColor }}
              >
                {athleteName ? `${athleteName} · Current Character Tier` : 'Current Character Tier'}
              </p>
              <h2 className="mt-1 font-display text-4xl font-bold tracking-tight text-white leading-none">
                {rpg.currentRank.name}
              </h2>
              <p className="mt-1 text-xs text-zinc-300">
                {rpg.currentRank.title} · {rpg.currentRank.tagline}
              </p>
            </div>

            {rpg.nextRank && (
              <div className="space-y-1.5 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between text-xs font-mono-num">
                  <span className="text-zinc-300">
                    Next: <strong style={{ color: rpg.nextRank.primaryColor }}>{rpg.nextRank.name}</strong>
                  </span>
                  <span className="font-bold text-[#a3ff12]">
                    {rpg.progressToNextRankPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-black/50 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#a3ff12] progress-bar-animated"
                    style={{ width: `${rpg.progressToNextRankPct}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="card-premium rounded-2xl p-4">
              <p className="text-[11px] font-medium text-[var(--text-muted)] inline-flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                Total Weight Lifted
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] font-mono-num leading-none">
                {Math.round(kgToDisplay(rpg.stats.totalVolumeKg, unit)).toLocaleString()}{' '}
                <span className="text-sm font-sans text-[var(--text-muted)]">{unit.toUpperCase()}</span>
              </p>
            </div>
            <div className="card-premium rounded-2xl p-4">
              <p className="text-[11px] font-medium text-[var(--text-muted)] inline-flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                Total Reps
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] font-mono-num leading-none">
                {rpg.stats.totalReps.toLocaleString()}
              </p>
            </div>
            <div className="card-premium rounded-2xl p-4">
              <p className="text-[11px] font-medium text-[var(--text-muted)] inline-flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                Heaviest Lift
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--accent-text)] font-mono-num leading-none">
                {Math.round(kgToDisplay(rpg.stats.bestLiftKg, unit))}{' '}
                <span className="text-sm font-sans text-[var(--text-muted)]">{unit.toUpperCase()}</span>
              </p>
            </div>
            <div className="card-premium rounded-2xl p-4">
              <p className="text-[11px] font-medium text-[var(--text-muted)] inline-flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                Badges ({unlockedStrengthCount} lifts)
              </p>
              <p className="mt-1.5 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] font-mono-num leading-none">
                {totalUnlockedBadges}
              </p>
            </div>
          </div>

          {/* Division Badges */}
          <div className="card-premium rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <Scale className="w-4 h-4 text-[var(--accent-text)]" />
                Bodyweight Division
              </span>
              {currentWeightDiv && rpgState.confirmedWeightKg != null ? (
                <span
                  className="text-xs font-bold uppercase px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: `${currentWeightDiv.color}22`,
                    color: currentWeightDiv.color,
                  }}
                >
                  {currentWeightDiv.label} · {kgToDisplay(rpgState.confirmedWeightKg, unit).toFixed(1)} {unit.toUpperCase()}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onNavigateLegends}
                  className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                >
                  Confirm Weight
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-[var(--border-subtle)]">
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
                <Ruler className="w-4 h-4 text-[var(--accent-text)]" />
                Height Division
              </span>
              {currentHeightDiv && rpgState.confirmedHeightCm != null ? (
                <span
                  className="text-xs font-bold uppercase px-2 py-0.5 rounded"
                  style={{
                    backgroundColor: `${currentHeightDiv.color}22`,
                    color: currentHeightDiv.color,
                  }}
                >
                  {currentHeightDiv.label} · {rpgState.confirmedHeightCm} cm
                </span>
              ) : (
                <button
                  type="button"
                  onClick={onNavigateLegends}
                  className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                >
                  Confirm Height
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onNavigateLegends}
              className="px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
            >
              Open Lifting Legends
            </button>
            <button
              type="button"
              onClick={onNavigateAchievements}
              className="px-4 py-2.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              View All Badges
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
