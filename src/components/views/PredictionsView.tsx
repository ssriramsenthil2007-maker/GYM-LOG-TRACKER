import React, { useMemo, useState } from 'react';
import {
  TrendingUp,
  ArrowUpRight,
  Minus,
  AlertTriangle,
  Search,
  Info,
} from 'lucide-react';
import {
  MuscleGroup,
  PredictionAction,
  PredictionResult,
  WeightUnit,
} from '../../types/gym';
import { MUSCLE_GROUPS } from '../../data/exercises';
import { formatShortDate, formatWeight } from '../../utils/calculations';
import { EmptyState } from '../EmptyState';

interface PredictionsViewProps {
  predictions: PredictionResult[];
  unit: WeightUnit;
  onApplyPrediction: (pred: PredictionResult) => void;
  onGoLog: () => void;
}

export const PredictionsView: React.FC<PredictionsViewProps> = ({
  predictions,
  unit,
  onApplyPrediction,
  onGoLog,
}) => {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'All'>('All');
  const [actionFilter, setActionFilter] = useState<PredictionAction | 'all'>('all');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return predictions.filter((p) => {
      if (muscleFilter !== 'All' && p.muscleGroup !== muscleFilter) return false;
      if (actionFilter === 'add_reps') {
        if (p.action !== 'add_reps' && p.action !== 'build_baseline') return false;
      } else if (actionFilter !== 'all' && p.action !== actionFilter) {
        return false;
      }
      if (q && !`${p.exerciseName} ${p.muscleGroup} ${p.reason}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [predictions, search, muscleFilter, actionFilter]);

  const counts = useMemo(() => {
    return {
      increase: predictions.filter((p) => p.action === 'increase_weight').length,
      build: predictions.filter((p) => p.action === 'add_reps' || p.action === 'build_baseline').length,
      maintain: predictions.filter((p) => p.action === 'maintain').length,
      deload: predictions.filter((p) => p.action === 'deload').length,
    };
  }, [predictions]);

  if (predictions.length === 0) {
    return (
      <EmptyState
        icon={TrendingUp}
        title="No Predictions Available Yet"
        description="Log your real workouts first. Once an exercise has recorded sets, weights, and reps, this planner analyzes your recent sessions to suggest realistic next-week targets."
        actionLabel="Log Your First Workout"
        onAction={onGoLog}
      />
    );
  }

  const getActionMeta = (action: PredictionAction) => {
    switch (action) {
      case 'increase_weight':
        return { icon: ArrowUpRight, textClass: 'text-[var(--accent-text)]' };
      case 'deload':
        return { icon: AlertTriangle, textClass: 'text-amber-400' };
      case 'add_reps':
      case 'build_baseline':
        return { icon: TrendingUp, textClass: 'text-sky-400' };
      default:
        return { icon: Minus, textClass: 'text-[var(--text-secondary)]' };
    }
  };

  return (
    <div className="space-y-6">
      {/* Clear Disclaimer Notice */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 flex items-start gap-3">
        <Info className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          <strong className="font-semibold text-[var(--text-primary)]">
            Recommendations only, not guaranteed outcomes.
          </strong>{' '}
          Targets analyze your last 3–4 sessions, rep drop-off across sets, recent weight jumps, and optional effort ratings. Always prioritize clean form, sleep, and pain-free joints over hitting a number.
        </p>
      </div>

      {/* Summary Counts */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Ready to Increase', value: counts.increase, filter: 'increase_weight' as const },
          { label: 'Build Reps / Baseline', value: counts.build, filter: 'add_reps' as const },
          { label: 'Maintain Load', value: counts.maintain, filter: 'maintain' as const },
          { label: 'Review Recovery', value: counts.deload, filter: 'deload' as const },
        ].map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() =>
              setActionFilter((prev) => (prev === item.filter ? 'all' : item.filter))
            }
            className={`text-left rounded-xl border p-4 transition-colors cursor-pointer ${
              actionFilter === item.filter
                ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)]'
            }`}
          >
            <p className="text-xs font-medium text-[var(--text-muted)]">{item.label}</p>
            <p className="mt-1.5 font-display text-3xl font-bold tabular-nums text-[var(--text-primary)] leading-none">
              {item.value}
            </p>
          </button>
        ))}
      </section>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search exercise recommendations..."
            className="w-full h-10 pl-9 pr-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
          />
        </div>
        <select
          value={muscleFilter}
          onChange={(e) => setMuscleFilter(e.target.value as MuscleGroup | 'All')}
          aria-label="Filter predictions by muscle group"
          className="h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-sm text-[var(--text-primary)]"
        >
          <option value="All">All Muscle Groups</option>
          {MUSCLE_GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
        {actionFilter !== 'all' && (
          <button
            type="button"
            onClick={() => setActionFilter('all')}
            className="h-10 px-4 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
          >
            Show All Types
          </button>
        )}
      </div>

      {/* Prediction Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          No recommendations match your active filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((pred) => {
            const meta = getActionMeta(pred.action);
            const ActionIcon = meta.icon;
            const progSign = pred.progressPercent > 0 ? '+' : '';
            return (
              <article
                key={pred.exerciseId}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs text-[var(--text-muted)]">
                        {pred.muscleGroup} · Last logged {formatShortDate(pred.lastDate)} ·{' '}
                        {pred.sessionsAnalyzed} {pred.sessionsAnalyzed === 1 ? 'session' : 'sessions'} analyzed
                      </p>
                      <h3 className="mt-1 font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                        {pred.exerciseName}
                      </h3>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 ${meta.textClass}`}
                    >
                      <ActionIcon className="w-3.5 h-3.5" />
                      {pred.actionLabel}
                    </span>
                  </div>

                  {/* Current vs Suggested Comparison */}
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="p-3.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[11px] font-medium text-[var(--text-muted)]">
                        Current Performance
                      </p>
                      <p className="mt-1.5 font-mono-num text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                        {formatWeight(pred.currentWeightKg, unit)} × {pred.currentReps}
                      </p>
                      <p className="text-xs font-mono-num text-[var(--text-muted)] mt-0.5">
                        {pred.currentSets} sets · {pred.trendLabel}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-lg bg-[var(--accent-soft)] border border-[var(--accent)]/30">
                      <p className="text-[11px] font-medium text-[var(--accent-text)]">
                        Suggested Next Week
                      </p>
                      <p className="mt-1.5 font-mono-num text-sm sm:text-base font-semibold text-[var(--text-primary)]">
                        {formatWeight(pred.suggestedWeightKg, unit)} × {pred.suggestedReps}
                      </p>
                      <p className="text-xs font-mono-num text-[var(--text-secondary)] mt-0.5">
                        {pred.suggestedSets} sets · {progSign}
                        {pred.progressPercent}% est. shift
                      </p>
                    </div>
                  </div>

                  {/* Explanation */}
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {pred.reason}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
                  <span className="text-xs text-[var(--text-muted)]">
                    Confidence: {pred.confidence}
                  </span>
                  <button
                    type="button"
                    onClick={() => onApplyPrediction(pred)}
                    className="px-3.5 py-2 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] text-xs font-semibold text-[var(--text-primary)] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Use Target in Logger
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
