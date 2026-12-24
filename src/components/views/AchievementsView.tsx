import React, { useMemo, useState } from 'react';
import { Award, Lock, CheckCircle2, Sparkles, Shield } from 'lucide-react';
import {
  AchievementCategory,
  EvaluatedRpgProgress,
  LegendRankId,
} from '../../utils/rpgSystem';

interface AchievementsViewProps {
  rpg: EvaluatedRpgProgress;
  onInspectRank: (rankId: LegendRankId) => void;
}

const CATEGORY_TABS: Array<{ id: 'all' | AchievementCategory; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'legendary', label: 'Legendary Ranks' },
  { id: 'strength', label: 'Strength' },
  { id: 'consistency', label: 'Consistency' },
  { id: 'records', label: 'Personal Records' },
  { id: 'bodyweight', label: 'Bodyweight' },
  { id: 'height', label: 'Height' },
];

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  rpg,
  onInspectRank,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | AchievementCategory>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'unlocked' | 'locked'>('all');

  const filtered = useMemo(() => {
    return rpg.achievements.filter((a) => {
      if (selectedCategory !== 'all' && a.category !== selectedCategory) return false;
      if (statusFilter === 'unlocked' && !a.unlocked) return false;
      if (statusFilter === 'locked' && a.unlocked) return false;
      return true;
    });
  }, [rpg.achievements, selectedCategory, statusFilter]);

  const unlockedCount = rpg.achievements.filter((a) => a.unlocked).length;
  const totalCount = rpg.achievements.length;
  const pct = totalCount > 0 ? Math.round((unlockedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Dark Fantasy Header Summary */}
      <div
        className="rounded-2xl border border-[var(--border-strong)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
        style={{
          background:
            'radial-gradient(ellipse at 10% 0%, rgba(163,255,18,0.12) 0%, var(--bg-surface) 58%)',
        }}
      >
        <div className="space-y-1">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--accent-text)]">
            <Award className="w-3.5 h-3.5" />
            Achievement Collection
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            {unlockedCount} / {totalCount} Unlocked
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            Every badge reflects real logged workouts, confirmed body profile divisions, or verified lift milestones.
          </p>
        </div>

        <div className="w-full sm:w-56 space-y-1.5">
          <div className="flex items-center justify-between text-xs font-mono-num">
            <span className="text-[var(--text-muted)]">Completion</span>
            <span className="font-bold text-[var(--accent-text)]">{pct}%</span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
            <div
              className="h-full rounded-full bg-[var(--accent)] progress-bar-animated"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Category & Status Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORY_TABS.map((tab) => {
            const active = selectedCategory === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedCategory(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
          {(['all', 'unlocked', 'locked'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-semibold capitalize cursor-pointer ${
                statusFilter === st
                  ? 'bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Achievement Grid */}
      {filtered.length === 0 ? (
        <div className="card-premium rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
          No achievements match the selected filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((a) => (
            <article
              key={a.id}
              className={`relative rounded-2xl border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all ${
                a.unlocked
                  ? 'bg-[var(--bg-surface)]'
                  : 'bg-[var(--bg-elevated)]/60 border-[var(--border-subtle)] opacity-75'
              }`}
              style={
                a.unlocked
                  ? {
                      borderColor: `${a.color}66`,
                      boxShadow: `0 0 0 1px ${a.color}25, 0 10px 28px -18px ${a.color}66`,
                    }
                  : undefined
              }
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border"
                    style={
                      a.unlocked
                        ? {
                            backgroundColor: `${a.color}20`,
                            borderColor: `${a.color}55`,
                            color: a.color,
                          }
                        : {
                            backgroundColor: 'var(--bg-surface)',
                            borderColor: 'var(--border-strong)',
                            color: 'var(--text-muted)',
                          }
                    }
                  >
                    {a.unlocked ? (
                      a.category === 'legendary' ? (
                        <Sparkles className="w-5 h-5" />
                      ) : (
                        <CheckCircle2 className="w-5 h-5" />
                      )
                    ) : (
                      <Lock className="w-4 h-4" />
                    )}
                  </div>

                  <span
                    className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded"
                    style={{
                      backgroundColor: a.unlocked ? `${a.color}22` : 'var(--bg-surface)',
                      color: a.unlocked ? a.color : 'var(--text-muted)',
                    }}
                  >
                    {a.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)] leading-snug">
                    {a.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                    {a.description}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-[var(--border-subtle)]">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono-num">
                  <span className="text-[var(--text-muted)]">
                    {a.unlocked
                      ? a.unlockedAt
                        ? `Unlocked ${a.unlockedAt}`
                        : 'Unlocked'
                      : `${a.progressCurrent} / ${a.progressTarget}`}
                  </span>
                  <span
                    className="font-bold"
                    style={{ color: a.unlocked ? a.color : 'var(--text-secondary)' }}
                  >
                    {a.progressPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                  <div
                    className="h-full rounded-full progress-bar-animated"
                    style={{
                      width: `${a.progressPct}%`,
                      backgroundColor: a.unlocked ? a.color : 'var(--text-muted)',
                    }}
                  />
                </div>

                {a.rankId && (
                  <button
                    type="button"
                    onClick={() => onInspectRank(a.rankId!)}
                    className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Inspect 3D Character
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
