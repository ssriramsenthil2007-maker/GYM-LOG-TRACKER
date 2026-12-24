import React, { useMemo, useState } from 'react';
import { Search, Play, Trophy, AlertTriangle, ChevronDown, ChevronUp } from 'lucide-react';
import { Exercise, ExercisePR, MuscleGroup, WeightUnit } from '../types/gym';
import { MUSCLE_GROUPS } from '../data/exercises';
import { loadBodyProfile } from '../utils/bodyProfile';
import { formatHoldDuration } from '../utils/strengthStandards';
import { kgToDisplay } from '../utils/calculations';
import { LegendRankId } from '../utils/rpgSystem';
import {
  evaluateAllExercisesRpgTiers,
  ExerciseRpgTierResult,
} from '../utils/exerciseRpgTiers';

type SortMode = 'highest' | 'weakest' | 'logged' | 'name';

interface ExerciseTierListPanelProps {
  exercises: Exercise[];
  personalRecords: ExercisePR[];
  unit: WeightUnit;
  onPreviewRank: (rankId: LegendRankId, isPreview?: boolean) => void;
  onQuickLogExercise?: (exercise: Exercise) => void;
}

function formatMetric(value: number, mode: ExerciseRpgTierResult['mode'], unit: WeightUnit): string {
  if (mode === 'isometric-hold') return formatHoldDuration(Math.round(value));
  if (mode === 'bodyweight-reps') return `${Math.round(value)} reps`;
  const disp = kgToDisplay(value, unit);
  const rounded = unit === 'lbs' ? Math.round(disp / 2.5) * 2.5 : Math.round(disp * 10) / 10;
  return `${Number.isInteger(rounded) ? rounded : rounded.toFixed(1)} ${unit.toUpperCase()}`;
}

export const ExerciseTierListPanel: React.FC<ExerciseTierListPanelProps> = ({
  exercises,
  personalRecords,
  unit,
  onPreviewRank,
  onQuickLogExercise,
}) => {
  const profile = useMemo(() => loadBodyProfile(), []);
  const [selectedMuscle, setSelectedMuscle] = useState<'All' | MuscleGroup>('All');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('highest');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const tierBoard = useMemo(
    () =>
      evaluateAllExercisesRpgTiers(
        exercises,
        personalRecords,
        profile.bodyweightKg,
        profile.heightCm,
        profile.age,
        profile.sex,
        unit
      ),
    [exercises, personalRecords, profile, unit]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = tierBoard.results.filter((item) => {
      if (selectedMuscle !== 'All' && item.exercise.muscleGroup !== selectedMuscle) {
        return false;
      }
      if (q) {
        return (
          item.exercise.name.toLowerCase().includes(q) ||
          item.exercise.muscleGroup.toLowerCase().includes(q) ||
          item.rank.name.toLowerCase().includes(q)
        );
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === 'name') {
        return a.exercise.name.localeCompare(b.exercise.name);
      }
      if (sortMode === 'logged') {
        if (a.isLogged !== b.isLogged) return a.isLogged ? -1 : 1;
        if (b.rank.order !== a.rank.order) return b.rank.order - a.rank.order;
        return a.exercise.name.localeCompare(b.exercise.name);
      }
      if (sortMode === 'weakest') {
        if (a.isLogged !== b.isLogged) return a.isLogged ? -1 : 1;
        if (a.rank.order !== b.rank.order) return a.rank.order - b.rank.order;
        return a.progressPct - b.progressPct;
      }
      // highest
      if (b.rank.order !== a.rank.order) return b.rank.order - a.rank.order;
      if (a.isLogged !== b.isLogged) return a.isLogged ? -1 : 1;
      return b.progressPct - a.progressPct;
    });
  }, [tierBoard.results, selectedMuscle, query, sortMode]);

  return (
    <div className="space-y-5">
      {/* Header Summary */}
      <div className="card-premium rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
            Every Exercise · Individual 9-Rank RPG Tier List
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Strength Tiers Across All Exercises
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Calculated per exercise using{' '}
            <strong className="font-mono-num text-[var(--text-primary)]">
              {kgToDisplay(profile.bodyweightKg, unit).toFixed(profile.bodyweightKg % 1 === 0 ? 0 : 1)}{' '}
              {unit.toUpperCase()}
            </strong>{' '}
            body weight — so you can be <strong>CHAMPION</strong> on Shoulders while working up from{' '}
            <strong>ROOKIE</strong> on Triceps.
          </p>
        </div>

        {(tierBoard.strongest || tierBoard.weakest) && (
          <div className="flex flex-wrap gap-2.5">
            {tierBoard.strongest && (
              <div className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs">
                <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <Trophy className="w-3 h-3 text-[var(--accent-text)]" />
                  Strongest Lift
                </p>
                <p className="font-bold text-[var(--text-primary)] mt-0.5">
                  {tierBoard.strongest.exercise.name}{' '}
                  <span style={{ color: tierBoard.strongest.rank.primaryColor }}>
                    ({tierBoard.strongest.rank.name})
                  </span>
                </p>
              </div>
            )}
            {tierBoard.weakest && (
              <div className="px-3 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs">
                <p className="inline-flex items-center gap-1 text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                  Focus Area
                </p>
                <p className="font-bold text-[var(--text-primary)] mt-0.5">
                  {tierBoard.weakest.exercise.name}{' '}
                  <span style={{ color: tierBoard.weakest.rank.primaryColor }}>
                    ({tierBoard.weakest.rank.name})
                  </span>
                </p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 8 Muscle Group RPG Tier Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
        {tierBoard.byMuscleGroup.map((mg) => {
          const active = selectedMuscle === mg.muscleGroup;
          return (
            <button
              key={mg.muscleGroup}
              type="button"
              onClick={() =>
                setSelectedMuscle(active ? 'All' : mg.muscleGroup)
              }
              className={`rounded-xl border p-3 text-left transition-all cursor-pointer space-y-1 ${
                active
                  ? 'bg-[var(--bg-surface)]'
                  : 'bg-[var(--bg-elevated)]/60 hover:bg-[var(--bg-surface)]'
              }`}
              style={{
                borderColor: active
                  ? mg.rank.primaryColor
                  : mg.loggedCount > 0
                  ? `${mg.rank.primaryColor}55`
                  : 'var(--border-subtle)',
                boxShadow: active ? `0 0 0 1px ${mg.rank.primaryColor}55` : undefined,
              }}
            >
              <p className="text-[11px] font-semibold text-[var(--text-secondary)] truncate">
                {mg.muscleGroup}
              </p>
              <p
                className="font-display text-lg font-bold leading-none truncate"
                style={{ color: mg.rank.primaryColor }}
              >
                {mg.rank.name}
              </p>
              <p className="text-[10px] font-mono-num text-[var(--text-muted)]">
                {mg.loggedCount}/{mg.totalCount} logged
              </p>
            </button>
          );
        })}
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search exercise, muscle, or tier (e.g. Shoulder, Champion)..."
            className="w-full h-10 pl-9 pr-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs sm:text-sm text-[var(--text-primary)] focus:outline-none focus:border-[var(--accent)]"
          />
        </div>

        <select
          value={selectedMuscle}
          onChange={(e) => setSelectedMuscle(e.target.value as 'All' | MuscleGroup)}
          aria-label="Filter by muscle group"
          className="h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
        >
          <option value="All">All Muscles ({exercises.length})</option>
          {MUSCLE_GROUPS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as SortMode)}
          aria-label="Sort exercises"
          className="h-10 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs font-semibold text-[var(--text-primary)]"
        >
          <option value="highest">Highest Tier First</option>
          <option value="weakest">Weakest First (Needs Work)</option>
          <option value="logged">Logged Exercises First</option>
          <option value="name">Alphabetical</option>
        </select>
      </div>

      {/* All Exercises Tier Rows */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="card-premium rounded-2xl p-8 text-center text-sm text-[var(--text-secondary)]">
            No exercises match your search.
          </div>
        ) : (
          filtered.map((item) => {
            const expanded = expandedId === item.exercise.id;
            return (
              <div
                key={item.exercise.id}
                className="card-premium rounded-xl overflow-hidden transition-colors"
                style={
                  item.isLogged
                    ? { borderColor: `${item.rank.primaryColor}45` }
                    : undefined
                }
              >
                <div className="p-3.5 sm:px-4 flex flex-wrap items-center gap-3 justify-between">
                  <div className="min-w-[190px] flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-sm font-bold text-[var(--text-primary)]">
                        {item.exercise.name}
                      </h4>
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
                        style={{
                          backgroundColor: `${item.rank.primaryColor}22`,
                          color: item.rank.primaryColor,
                        }}
                      >
                        {item.rank.name}
                      </span>
                      {item.standardType === 'provisional' && (
                        <span className="text-[10px] text-[var(--text-muted)]">
                          Provisional
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {item.exercise.muscleGroup} · {item.exercise.equipment}
                      {item.isLogged ? (
                        <>
                          {' '}
                          · Best:{' '}
                          <span className="font-mono-num text-[var(--text-primary)] font-semibold">
                            {formatMetric(item.currentValue, item.mode, unit)}
                          </span>
                          {item.bwRatio !== null ? ` (${item.bwRatio}× BW)` : ''}
                        </>
                      ) : (
                        ' · Not logged yet'
                      )}
                    </p>
                  </div>

                  {/* Next Tier & Progress */}
                  <div className="w-full sm:w-52 space-y-1">
                    <div className="flex items-center justify-between text-[10px] font-mono-num">
                      <span className="text-[var(--text-secondary)] truncate">
                        {item.nextRank && item.nextTargetValue !== null
                          ? `Next: ${item.nextRank.name} (${formatMetric(item.nextTargetValue, item.mode, unit)})`
                          : 'Max Rank Reached'}
                      </span>
                      <span
                        className="font-bold ml-1.5"
                        style={{ color: item.rank.primaryColor }}
                      >
                        {item.progressPct}%
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                      <div
                        className="h-full rounded-full progress-bar-animated"
                        style={{
                          width: `${item.progressPct}%`,
                          backgroundColor: item.rank.primaryColor,
                        }}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreviewRank(item.rank.id, !item.isLogged)}
                      className="h-8 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:text-[var(--accent-text)] inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--text-primary)] cursor-pointer"
                      title={`Watch ${item.rank.name} 3D animation`}
                    >
                      <Play className="w-3 h-3" />
                      3D
                    </button>
                    {onQuickLogExercise && (
                      <button
                        type="button"
                        onClick={() => onQuickLogExercise(item.exercise)}
                        className="h-8 px-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-[11px] font-bold cursor-pointer"
                      >
                        Log
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(expanded ? null : item.exercise.id)
                      }
                      className="h-8 w-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                      aria-label={expanded ? 'Hide all 9 tier targets' : 'Show all 9 tier targets'}
                    >
                      {expanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Expanded 9-Rank Targets Strip */}
                {expanded && (
                  <div className="px-4 pb-4 pt-2 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/40">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-2">
                      All 9 RPG Tier Targets for {item.exercise.name} ({item.mode === 'weighted' ? 'Est. 1RM' : item.mode === 'isometric-hold' ? 'Hold Time' : 'Reps'})
                    </p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-1.5">
                      {item.thresholds.map((t) => {
                        const met =
                          t.rank.order === 0 ||
                          (item.isLogged && item.currentValue >= t.value && t.value > 0);
                        return (
                          <button
                            key={t.rank.id}
                            type="button"
                            onClick={() => onPreviewRank(t.rank.id, !met)}
                            className="rounded-lg border p-2 text-center transition-colors cursor-pointer"
                            style={{
                              borderColor: met
                                ? `${t.rank.primaryColor}88`
                                : 'var(--border-subtle)',
                              backgroundColor: met
                                ? `${t.rank.primaryColor}1a`
                                : 'var(--bg-surface)',
                            }}
                          >
                            <p
                              className="text-[9px] font-bold uppercase tracking-wider truncate"
                              style={{ color: t.rank.primaryColor }}
                            >
                              {t.rank.name}
                            </p>
                            <p className="font-mono-num text-[11px] font-bold text-[var(--text-primary)] mt-0.5">
                              {t.rank.order === 0
                                ? 'Start'
                                : formatMetric(t.value, item.mode, unit)}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
