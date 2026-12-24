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
  Lock,
  Sparkles,
  Scale,
  Ruler,
  Dumbbell,
  SlidersHorizontal,
  CheckCircle2,
  Plus,
  Play,
  Shield,
  Volume2,
  VolumeX,
  Info,
  ListOrdered,
} from 'lucide-react';
import { Exercise, ExercisePR, WeightUnit } from '../../types/gym';
import {
  DEFAULT_WEIGHT_DIVISIONS,
  DEFAULT_HEIGHT_DIVISIONS,
  EvaluatedRpgProgress,
  ExerciseMilestoneConfig,
  getBenchTargetForBodyweightKg,
  getHeightDivisionForCm,
  getRankProgressPct,
  getRankRequirement,
  getWeightDivisionForKg,
  LEGEND_RANKS,
  LegendRankId,
  RankRequirement,
  RpgPersistedState,
} from '../../utils/rpgSystem';
import {
  addBodyWeightEntry,
  loadBodyProfile,
  loadWeightHistory,
  saveBodyProfile,
} from '../../utils/bodyProfile';
import { displayToKg, formatShortDate, getTodayISO, kgToDisplay } from '../../utils/calculations';
import { isRpgSoundMuted, setRpgSoundMuted } from '../../utils/rpgSound';
import { RpgCharacterStage3D } from '../RpgCharacterStage3D';
import { ExerciseTierListPanel } from '../ExerciseTierListPanel';

export type LegendsTab = 'ranks' | 'tiers' | 'bodyweight' | 'height' | 'milestones';

interface LiftingLegendsViewProps {
  rpg: EvaluatedRpgProgress;
  rpgState: RpgPersistedState;
  exercises: Exercise[];
  personalRecords: ExercisePR[];
  unit: WeightUnit;
  initialRankId?: LegendRankId;
  initialTab?: LegendsTab;
  onUpdateRpgState: (next: RpgPersistedState) => void;
  onConfirmWeight: (weightKg: number) => void;
  onConfirmHeight: (heightCm: number) => void;
  onReplayUnlock: (rankId: LegendRankId, isPreview?: boolean) => void;
  onQuickLogExercise?: (exercise: Exercise) => void;
  onProfileUpdated?: () => void;
}

export const LiftingLegendsView: React.FC<LiftingLegendsViewProps> = ({
  rpg,
  rpgState,
  exercises,
  personalRecords,
  unit,
  initialRankId,
  initialTab = 'ranks',
  onUpdateRpgState,
  onConfirmWeight,
  onConfirmHeight,
  onReplayUnlock,
  onQuickLogExercise,
  onProfileUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<LegendsTab>(initialTab);
  const [selectedRankId, setSelectedRankId] = useState<LegendRankId>(
    initialRankId ?? rpg.currentRank.id
  );
  const [showThresholds, setShowThresholds] = useState(false);
  const [soundMuted, setSoundMuted] = useState<boolean>(() => isRpgSoundMuted());

  // Bodyweight division form
  const bodyProfile = useMemo(() => loadBodyProfile(), []);
  const [weightInput, setWeightInput] = useState<string>(() =>
    String(
      Math.round(
        kgToDisplay(rpgState.confirmedWeightKg ?? bodyProfile.bodyweightKg, unit) * 10
      ) / 10
    )
  );
  const [weightHistory, setWeightHistory] = useState(() => loadWeightHistory());
  const [showWeightConfig, setShowWeightConfig] = useState(false);

  // Height division form
  const [heightInput, setHeightInput] = useState<string>(() =>
    String(rpgState.confirmedHeightCm ?? bodyProfile.heightCm)
  );
  const [showHeightConfig, setShowHeightConfig] = useState(false);

  // Custom milestone form
  const [msExerciseId, setMsExerciseId] = useState<string>('chest-bench-press');
  const [msTargetInput, setMsTargetInput] = useState<string>('70');
  const [msTitleInput, setMsTitleInput] = useState<string>('');
  const [msFeedback, setMsFeedback] = useState<string | null>(null);

  const selectedRank =
    LEGEND_RANKS.find((r) => r.id === selectedRankId) ?? rpg.currentRank;
  const selectedRankReq = getRankRequirement(selectedRank, rpgState);
  const selectedRankUnlocked = Boolean(rpgState.unlockedRanks[selectedRank.id]);
  const selectedRankProgressPct = getRankProgressPct(rpg.stats, selectedRankReq);

  const activeBwKg = rpg.stats.bodyweightKg;
  const selectedBenchTargetKg = getBenchTargetForBodyweightKg(
    activeBwKg,
    selectedRankReq.benchBwMultiplier
  );

  const handleToggleSound = () => {
    const next = !soundMuted;
    setSoundMuted(next);
    setRpgSoundMuted(next);
  };

  const handleUpdateRankThreshold = (
    rankId: LegendRankId,
    field: keyof RankRequirement,
    rawVal: string
  ) => {
    const parsed = Math.max(0, Number(rawVal) || 0);
    const num =
      field === 'benchBwMultiplier'
        ? Math.round(parsed * 100) / 100
        : Math.round(parsed);
    const current = getRankRequirement(
      LEGEND_RANKS.find((r) => r.id === rankId)!,
      rpgState
    );
    onUpdateRpgState({
      ...rpgState,
      customRankThresholds: {
        ...rpgState.customRankThresholds,
        [rankId]: { ...current, [field]: num },
      },
    });
  };

  const handleConfirmWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(weightInput);
    if (!Number.isFinite(num) || num <= 0) return;
    const kg = Math.max(30, Math.min(250, Math.round(displayToKg(num, unit) * 10) / 10));
    const updatedHistory = addBodyWeightEntry(getTodayISO(), kg);
    setWeightHistory(updatedHistory);
    saveBodyProfile({ ...loadBodyProfile(), bodyweightKg: kg, lastUpdatedAt: getTodayISO() });
    onConfirmWeight(kg);
    onProfileUpdated?.();
  };

  const handleConfirmHeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cm = Math.round(Number(heightInput));
    if (!Number.isFinite(cm) || cm < 120 || cm > 240) return;
    saveBodyProfile({ ...loadBodyProfile(), heightCm: cm, lastUpdatedAt: getTodayISO() });
    onConfirmHeight(cm);
    onProfileUpdated?.();
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    const ex = exercises.find((x) => x.id === msExerciseId);
    const targetDisplay = Number(msTargetInput);
    if (!ex || !Number.isFinite(targetDisplay) || targetDisplay <= 0) return;
    const targetKg = Math.round(displayToKg(targetDisplay, unit) * 2) / 2;
    const title = msTitleInput.trim() || `${Math.round(targetDisplay)} ${unit.toUpperCase()} Milestone`;
    const newMs: ExerciseMilestoneConfig = {
      id: `ms-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      exerciseId: ex.id,
      exerciseName: ex.name,
      targetKg,
      title,
      isCustom: true,
    };
    onUpdateRpgState({
      ...rpgState,
      customMilestones: [...rpgState.customMilestones, newMs],
    });
    setMsTitleInput('');
    setMsFeedback(`Added milestone "${title}" for ${ex.name}.`);
  };

  const groupedMilestones = useMemo(() => {
    const map = new Map<string, { name: string; items: ExerciseMilestoneConfig[] }>();
    for (const ms of rpg.allMilestones) {
      const existing = map.get(ms.exerciseId);
      if (existing) existing.items.push(ms);
      else map.set(ms.exerciseId, { name: ms.exerciseName, items: [ms] });
    }
    return Array.from(map.entries());
  }, [rpg.allMilestones]);

  const currentWeightDiv =
    rpgState.confirmedWeightKg != null
      ? getWeightDivisionForKg(rpgState.confirmedWeightKg, rpgState.weightDivisions)
      : null;
  const previousWeightEntry =
    weightHistory.length >= 2 ? weightHistory[weightHistory.length - 2] : null;
  const weightChartData = useMemo(
    () =>
      weightHistory.map((w) => ({
        date: formatShortDate(w.date),
        weight: Number(kgToDisplay(w.weightKg, unit).toFixed(1)),
      })),
    [weightHistory, unit]
  );

  const currentHeightDiv =
    rpgState.confirmedHeightCm != null
      ? getHeightDivisionForCm(rpgState.confirmedHeightCm, rpgState.heightDivisions)
      : null;

  return (
    <div className="space-y-6">
      {/* Dark Fantasy Header Strip */}
      <div
        className="rounded-2xl border border-[var(--border-strong)] p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4"
        style={{
          background: `radial-gradient(ellipse at 12% 0%, ${rpg.currentRank.primaryColor}22 0%, var(--bg-surface) 60%)`,
        }}
      >
        <div className="space-y-1">
          <p
            className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
            style={{ color: rpg.currentRank.primaryColor }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Lifting Legends · RPG Progression
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Rank: <span style={{ color: rpg.currentRank.primaryColor }}>{rpg.currentRank.name}</span>
          </h2>
          <p className="text-xs sm:text-sm text-[var(--text-secondary)]">
            {Math.round(kgToDisplay(rpg.stats.totalVolumeKg, unit)).toLocaleString()} {unit.toUpperCase()} total lifted ·{' '}
            {rpg.stats.totalReps.toLocaleString()} total reps ·{' '}
            Best bench {Math.round(kgToDisplay(rpg.stats.bestBenchKg, unit))} {unit.toUpperCase()} ({Math.round(kgToDisplay(activeBwKg, unit))} {unit.toUpperCase()} BW) ·{' '}
            {Object.keys(rpgState.unlockedRanks).length}/{LEGEND_RANKS.length} ranks unlocked
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggleSound}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            title={soundMuted ? 'Unmute RPG sound effects' : 'Mute RPG sound effects'}
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[var(--accent-text)]" />}
            {soundMuted ? 'Muted' : 'Sound On'}
          </button>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {([
          { id: 'ranks', label: 'Hall of Ranks', icon: Shield },
          { id: 'tiers', label: 'Exercise Tier List', icon: ListOrdered },
          { id: 'bodyweight', label: 'Bodyweight Divisions', icon: Scale },
          { id: 'height', label: 'Height Divisions', icon: Ruler },
          { id: 'milestones', label: 'Exercise Milestones', icon: Dumbbell },
        ] as const).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ======================================================= */}
      {/* TAB: EXERCISE TIER LIST — EVERY EXERCISE 9-RANK TIERS   */}
      {/* ======================================================= */}
      {activeTab === 'tiers' && (
        <ExerciseTierListPanel
          exercises={exercises}
          personalRecords={personalRecords}
          unit={unit}
          onPreviewRank={onReplayUnlock}
          onQuickLogExercise={onQuickLogExercise}
        />
      )}

      {/* ======================================================= */}
      {/* TAB 1: HALL OF RANKS — 3D CHARACTERS & REQUIREMENTS     */}
      {/* ======================================================= */}
      {activeTab === 'ranks' && (
        <div className="space-y-6">
          {/* Huge 3D Character Spotlight + All 9 Ranks Visible Beside It */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-7 space-y-4">
              <RpgCharacterStage3D
                rankId={selectedRank.id}
                locked={!selectedRankUnlocked}
                heightClass="h-[400px] sm:h-[500px]"
                showDock
                autoSpin
              />

              {/* Selected Rank Spotlight & Unlock Breakdown */}
              <div className="card-premium rounded-2xl p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p
                      className="text-[10px] font-bold uppercase tracking-[0.14em]"
                      style={{ color: selectedRank.primaryColor }}
                    >
                      Tier {selectedRank.order + 1} of {LEGEND_RANKS.length} · {selectedRank.actionLabel}
                    </p>
                    <h3 className="font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none mt-0.5">
                      {selectedRank.name}{' '}
                      <span className="text-base font-normal text-[var(--text-muted)]">
                        — {selectedRank.title}
                      </span>
                    </h3>
                    <p className="text-xs text-[var(--text-secondary)] mt-1.5 max-w-xl">
                      {selectedRank.characterSummary}
                    </p>
                  </div>

                  <span
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shrink-0"
                    style={{
                      backgroundColor: selectedRankUnlocked
                        ? `${selectedRank.primaryColor}22`
                        : 'var(--bg-elevated)',
                      color: selectedRankUnlocked
                        ? selectedRank.primaryColor
                        : 'var(--text-muted)',
                    }}
                  >
                    {selectedRankUnlocked ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Unlocked
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3" /> Locked
                      </>
                    )}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[var(--text-primary)]">
                      Unlock Progress (Weight, Reps & Bodyweight Bench Target)
                    </span>
                    <span
                      className="font-mono-num font-bold"
                      style={{ color: selectedRank.primaryColor }}
                    >
                      {selectedRankUnlocked ? '100%' : `${selectedRankProgressPct}%`}
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                    <div
                      className="h-full rounded-full progress-bar-animated"
                      style={{
                        width: `${selectedRankUnlocked ? 100 : selectedRankProgressPct}%`,
                        backgroundColor: selectedRank.primaryColor,
                      }}
                    />
                  </div>
                </div>

                {selectedRankReq.totalVolumeKg === 0 &&
                selectedRankReq.totalReps === 0 &&
                selectedRankReq.bestLiftKg === 0 &&
                selectedBenchTargetKg === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)]">
                    Starting rank awarded to every Lifting Legends member.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono-num">
                    <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)]">
                        Volume ({unit.toUpperCase()})
                      </p>
                      <p
                        className={`font-bold mt-0.5 ${
                          rpg.stats.totalVolumeKg >= selectedRankReq.totalVolumeKg
                            ? 'text-[var(--accent-text)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {Math.round(kgToDisplay(rpg.stats.totalVolumeKg, unit)).toLocaleString()} /{' '}
                        {Math.round(kgToDisplay(selectedRankReq.totalVolumeKg, unit)).toLocaleString()}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)]">
                        Total Reps
                      </p>
                      <p
                        className={`font-bold mt-0.5 ${
                          rpg.stats.totalReps >= selectedRankReq.totalReps
                            ? 'text-[var(--accent-text)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {rpg.stats.totalReps.toLocaleString()} /{' '}
                        {selectedRankReq.totalReps.toLocaleString()}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)]">
                        Best Lift ({unit.toUpperCase()})
                      </p>
                      <p
                        className={`font-bold mt-0.5 ${
                          rpg.stats.bestLiftKg >= selectedRankReq.bestLiftKg
                            ? 'text-[var(--accent-text)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {Math.round(kgToDisplay(rpg.stats.bestLiftKg, unit))} /{' '}
                        {Math.round(kgToDisplay(selectedRankReq.bestLiftKg, unit))}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)]">
                        Bench ({selectedRankReq.benchBwMultiplier}× BW)
                      </p>
                      <p
                        className={`font-bold mt-0.5 ${
                          rpg.stats.bestBenchKg >= selectedBenchTargetKg
                            ? 'text-[var(--accent-text)]'
                            : 'text-[var(--text-primary)]'
                        }`}
                      >
                        {Math.round(kgToDisplay(rpg.stats.bestBenchKg, unit))} /{' '}
                        {kgToDisplay(selectedBenchTargetKg, unit).toFixed(
                          selectedBenchTargetKg % 1 === 0 ? 0 : 1
                        )}{' '}
                        {unit.toUpperCase()}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onReplayUnlock(selectedRank.id, !selectedRankUnlocked)}
                    className="flex-1 min-w-[180px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {selectedRankUnlocked ? 'Watch Unlock Animation' : 'Preview Unlock Animation'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowThresholds((v) => !v)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    Customize Targets
                  </button>
                </div>
              </div>
            </div>

            {/* All 9 Ranks Ladder Directly Beside the 3D Stage */}
            <div className="xl:col-span-5 card-premium rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 px-1">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    All 9 Ranks &amp; Unlock Targets
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Bench targets scaled to{' '}
                    <span className="font-mono-num font-semibold text-[var(--text-secondary)]">
                      {Math.round(kgToDisplay(activeBwKg, unit))} {unit.toUpperCase()}
                    </span>{' '}
                    BW. Click any rank to preview in 3D.
                  </p>
                </div>
                <span className="text-[10px] font-mono-num font-bold text-[var(--accent-text)] shrink-0">
                  {Object.keys(rpgState.unlockedRanks).length}/{LEGEND_RANKS.length}
                </span>
              </div>

              <div className="space-y-2 max-h-[640px] overflow-y-auto pr-1">
                {LEGEND_RANKS.map((rank) => {
                  const unlocked = Boolean(rpgState.unlockedRanks[rank.id]);
                  const isSelected = selectedRankId === rank.id;
                  const req = getRankRequirement(rank, rpgState);
                  const benchTargetKg = getBenchTargetForBodyweightKg(
                    activeBwKg,
                    req.benchBwMultiplier
                  );
                  const pct = unlocked ? 100 : getRankProgressPct(rpg.stats, req);

                  return (
                    <div
                      key={rank.id}
                      onClick={() => setSelectedRankId(rank.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedRankId(rank.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      className={`rounded-xl border p-3 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--bg-surface)]'
                          : unlocked
                          ? 'bg-[var(--bg-elevated)]/70 hover:bg-[var(--bg-surface)]'
                          : 'bg-[var(--bg-elevated)]/40 hover:bg-[var(--bg-elevated)]/80 opacity-85 hover:opacity-100'
                      }`}
                      style={
                        isSelected || unlocked
                          ? {
                              borderColor: isSelected ? rank.primaryColor : `${rank.primaryColor}45`,
                              boxShadow: isSelected
                                ? `0 0 0 1px ${rank.primaryColor}55`
                                : undefined,
                            }
                          : { borderColor: 'var(--border-subtle)' }
                      }
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-7 h-7 rounded-lg flex items-center justify-center font-mono-num text-xs font-bold shrink-0"
                            style={{
                              backgroundColor: `${rank.primaryColor}22`,
                              color: rank.primaryColor,
                            }}
                          >
                            {rank.order + 1}
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p
                                className="font-display text-lg font-bold leading-none truncate"
                                style={{ color: unlocked || isSelected ? rank.primaryColor : 'var(--text-primary)' }}
                              >
                                {rank.name}
                              </p>
                              {unlocked ? (
                                <CheckCircle2
                                  className="w-3.5 h-3.5 shrink-0"
                                  style={{ color: rank.primaryColor }}
                                />
                              ) : (
                                <Lock className="w-3 h-3 text-[var(--text-muted)] shrink-0" />
                              )}
                            </div>
                            <p className="text-[10px] font-mono-num text-[var(--text-secondary)] mt-0.5 truncate">
                              {req.totalVolumeKg === 0 && benchTargetKg === 0
                                ? 'Starting rank — unlocked by default'
                                : `${Math.round(kgToDisplay(req.totalVolumeKg, unit)).toLocaleString()} ${unit.toUpperCase()} vol · ${req.totalReps.toLocaleString()} reps · ${Math.round(kgToDisplay(req.bestLiftKg, unit))} max · ${kgToDisplay(benchTargetKg, unit).toFixed(benchTargetKg % 1 === 0 ? 0 : 1)} ${unit.toUpperCase()} bench`}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span
                            className="text-[10px] font-mono-num font-bold"
                            style={{ color: unlocked ? rank.primaryColor : 'var(--text-muted)' }}
                          >
                            {pct}%
                          </span>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedRankId(rank.id);
                              onReplayUnlock(rank.id, !unlocked);
                            }}
                            className="p-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
                            title={unlocked ? `Replay ${rank.name} unlock animation` : `Preview ${rank.name} unlock animation`}
                            aria-label={unlocked ? `Replay ${rank.name} animation` : `Preview ${rank.name} animation`}
                          >
                            <Play className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="h-1 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden mt-2">
                        <div
                          className="h-full rounded-full progress-bar-animated"
                          style={{
                            width: `${pct}%`,
                            backgroundColor: unlocked ? rank.primaryColor : 'var(--text-muted)',
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Configurable Rank Thresholds Drawer */}
          {showThresholds && (
            <div className="card-premium rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)]">
                    Customize Rank Requirements
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Adjust weight volume, total reps, heaviest set, and Bench Press × BW multiplier. Previously earned ranks stay preserved.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRpgState({ ...rpgState, customRankThresholds: {} })
                  }
                  className="text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs font-mono-num">
                  <thead>
                    <tr className="text-left text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                      <th className="py-2 pr-3">Rank</th>
                      <th className="py-2 px-2">Total Volume (kg)</th>
                      <th className="py-2 px-2">Total Reps</th>
                      <th className="py-2 px-2">Heaviest Set (kg)</th>
                      <th className="py-2 px-2">Bench × BW</th>
                      <th className="py-2 px-2">Target @ {Math.round(activeBwKg)} kg</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {LEGEND_RANKS.filter((r) => r.id !== 'rookie').map((r) => {
                      const req = getRankRequirement(r, rpgState);
                      const benchTargetKg = getBenchTargetForBodyweightKg(
                        activeBwKg,
                        req.benchBwMultiplier
                      );
                      return (
                        <tr key={r.id}>
                          <td className="py-2 pr-3 font-bold" style={{ color: r.primaryColor }}>
                            {r.name}
                          </td>
                          {(['totalVolumeKg', 'totalReps', 'bestLiftKg'] as const).map(
                            (field) => (
                              <td key={field} className="py-1.5 px-2">
                                <input
                                  type="number"
                                  min={0}
                                  value={req[field]}
                                  onChange={(e) =>
                                    handleUpdateRankThreshold(r.id, field, e.target.value)
                                  }
                                  className="w-28 h-8 px-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                                />
                              </td>
                            )
                          )}
                          <td className="py-1.5 px-2">
                            <input
                              type="number"
                              min={0}
                              step="0.05"
                              value={req.benchBwMultiplier}
                              onChange={(e) =>
                                handleUpdateRankThreshold(
                                  r.id,
                                  'benchBwMultiplier',
                                  e.target.value
                                )
                              }
                              className="w-24 h-8 px-2 rounded-md border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                            />
                          </td>
                          <td className="py-1.5 px-2 font-bold text-[var(--text-primary)]">
                            {benchTargetKg} kg
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* All 9 Ranks Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {LEGEND_RANKS.map((rank) => {
              const unlocked = Boolean(rpgState.unlockedRanks[rank.id]);
              const isSelected = selectedRankId === rank.id;
              const req = getRankRequirement(rank, rpgState);
              const benchTargetKg = getBenchTargetForBodyweightKg(
                activeBwKg,
                req.benchBwMultiplier
              );
              const pct = unlocked ? 100 : getRankProgressPct(rpg.stats, req);

              return (
                <div
                  key={rank.id}
                  onClick={() => setSelectedRankId(rank.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedRankId(rank.id);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className={`text-left rounded-2xl border p-4 space-y-3 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--bg-surface)] scale-[1.01]'
                      : unlocked
                      ? 'bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]'
                      : 'bg-[var(--bg-elevated)]/55 border-[var(--border-subtle)] opacity-85 hover:opacity-100'
                  }`}
                  style={
                    unlocked || isSelected
                      ? {
                          borderColor: isSelected
                            ? rank.primaryColor
                            : `${rank.primaryColor}55`,
                          boxShadow: isSelected
                            ? `0 0 0 1.5px ${rank.primaryColor}65, 0 12px 30px -16px ${rank.glowColor}`
                            : undefined,
                        }
                      : undefined
                  }
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        className="text-[10px] font-bold uppercase tracking-[0.14em]"
                        style={{ color: unlocked ? rank.primaryColor : 'var(--text-muted)' }}
                      >
                        Tier {rank.order + 1} · {rank.title}
                      </p>
                      <h4 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none mt-0.5">
                        {rank.name}
                      </h4>
                    </div>
                    {unlocked ? (
                      <CheckCircle2
                        className="w-5 h-5 shrink-0"
                        style={{ color: rank.primaryColor }}
                      />
                    ) : (
                      <Lock className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                  </div>

                  <p className="text-[11px] text-[var(--text-secondary)] font-mono-num leading-relaxed">
                    {req.totalVolumeKg === 0 && req.totalReps === 0 && benchTargetKg === 0
                      ? 'Starting rank — unlocked automatically'
                      : `${Math.round(kgToDisplay(req.totalVolumeKg, unit)).toLocaleString()} ${unit.toUpperCase()} vol · ${req.totalReps.toLocaleString()} reps · ${Math.round(kgToDisplay(req.bestLiftKg, unit))} ${unit.toUpperCase()} max · ${kgToDisplay(benchTargetKg, unit).toFixed(benchTargetKg % 1 === 0 ? 0 : 1)} ${unit.toUpperCase()} bench (${req.benchBwMultiplier}× BW)`}
                  </p>

                  <div className="space-y-1">
                    <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                      <div
                        className="h-full rounded-full progress-bar-animated"
                        style={{
                          width: `${pct}%`,
                          backgroundColor: unlocked ? rank.primaryColor : 'var(--text-muted)',
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-mono-num text-[var(--text-muted)]">
                      <span>
                        {unlocked
                          ? `Unlocked ${rpgState.unlockedRanks[rank.id]?.unlockedAt ?? ''}`
                          : `${pct}% progress`}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedRankId(rank.id);
                          onReplayUnlock(rank.id, !unlocked);
                        }}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                      >
                        <Play className="w-2.5 h-2.5" />
                        Watch Animation
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 2: BODYWEIGHT DIVISIONS                             */}
      {/* ======================================================= */}
      {activeTab === 'bodyweight' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
            <span>
              Bodyweight divisions are neutral profile categories. Lower body weight is never treated as better. Switching divisions unlocks the new badge while preserving every division you previously earned.
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <form
              onSubmit={handleConfirmWeightSubmit}
              className="lg:col-span-5 card-premium rounded-2xl p-5 space-y-4"
            >
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Confirm Body Weight
              </h3>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Current Weight ({unit.toUpperCase()})
                </span>
                <input
                  type="number"
                  step="0.1"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  className="w-full h-12 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-display text-2xl font-bold text-[var(--text-primary)] font-mono-num"
                  required
                />
              </label>

              {previousWeightEntry && (
                <p className="text-xs text-[var(--text-muted)] font-mono-num">
                  Previous recorded: {kgToDisplay(previousWeightEntry.weightKg, unit).toFixed(1)}{' '}
                  {unit.toUpperCase()} ({formatShortDate(previousWeightEntry.date)})
                </p>
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
                >
                  Confirm & Unlock Division
                </button>
                <button
                  type="button"
                  onClick={() => setShowWeightConfig((v) => !v)}
                  className="px-3 py-2.5 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
                >
                  Thresholds
                </button>
              </div>

              {currentWeightDiv && (
                <div
                  className="p-4 rounded-xl border space-y-1"
                  style={{
                    borderColor: `${currentWeightDiv.color}66`,
                    backgroundColor: `${currentWeightDiv.color}14`,
                  }}
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    Current Division
                  </p>
                  <p
                    className="font-display text-3xl font-bold leading-none"
                    style={{ color: currentWeightDiv.color }}
                  >
                    {currentWeightDiv.label}
                  </p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {currentWeightDiv.badgeNote}
                  </p>
                </div>
              )}
            </form>

            <div className="lg:col-span-7 card-premium rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                Weight History
              </h3>
              {weightChartData.length < 2 ? (
                <p className="text-xs text-[var(--text-secondary)] py-8 text-center">
                  Confirm two or more dated weigh-ins to plot your progression line chart.
                </p>
              ) : (
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightChartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" />
                      <XAxis dataKey="date" stroke="var(--chart-axis)" fontSize={11} />
                      <YAxis stroke="var(--chart-axis)" fontSize={11} domain={['auto', 'auto']} />
                      <Tooltip
                        contentStyle={{
                          background: 'var(--bg-surface)',
                          border: '1px solid var(--border-strong)',
                          borderRadius: '10px',
                          fontSize: '12px',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="weight"
                        stroke="var(--chart-line)"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: 'var(--chart-line)' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>

          {showWeightConfig && (
            <div className="card-premium rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[var(--text-primary)]">
                  Customize Bodyweight Division Thresholds (kg)
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRpgState({ ...rpgState, weightDivisions: DEFAULT_WEIGHT_DIVISIONS })
                  }
                  className="text-xs text-[var(--accent-text)] font-semibold hover:underline cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {rpgState.weightDivisions.map((div, idx) => (
                  <label key={div.id} className="space-y-1 text-xs">
                    <span className="font-semibold" style={{ color: div.color }}>
                      {div.label} Max (kg)
                    </span>
                    <input
                      type="number"
                      disabled={div.maxKg === null}
                      value={div.maxKg ?? ''}
                      placeholder="No cap"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isFinite(val)) return;
                        const next = rpgState.weightDivisions.map((d, i) =>
                          i === idx ? { ...d, maxKg: val } : d
                        );
                        onUpdateRpgState({ ...rpgState, weightDivisions: next });
                      }}
                      className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono-num text-[var(--text-primary)] disabled:opacity-50"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Bodyweight Division Badges Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {rpgState.weightDivisions.map((div) => {
              const unlocked = Boolean(rpgState.unlockedWeightDivisions[div.id]);
              const isCurrent = currentWeightDiv?.id === div.id;
              return (
                <div
                  key={div.id}
                  className={`rounded-2xl border p-4 space-y-2 ${
                    unlocked ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-elevated)]/55 border-[var(--border-subtle)] opacity-70'
                  }`}
                  style={
                    unlocked
                      ? { borderColor: isCurrent ? div.color : `${div.color}55` }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {isCurrent ? 'Current' : unlocked ? 'Preserved' : 'Locked'}
                    </span>
                    {unlocked ? (
                      <CheckCircle2 className="w-4 h-4" style={{ color: div.color }} />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <p className="font-display text-2xl font-bold leading-none" style={{ color: unlocked ? div.color : 'var(--text-primary)' }}>
                    {div.label}
                  </p>
                  <p className="text-[11px] font-mono-num text-[var(--text-muted)]">
                    {div.maxKg !== null ? `Up to ${div.maxKg} kg` : 'Above top cap'}
                  </p>
                </div>
              );
            })}
          </div>

          {/* 9-Rank Bench Press Unlock Targets for Your Bodyweight */}
          <div className="card-premium rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                  Bodyweight-Scaled Strength Targets
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] leading-tight">
                  Bench Press Targets for{' '}
                  <span className="font-mono-num">
                    {kgToDisplay(activeBwKg, unit).toFixed(activeBwKg % 1 === 0 ? 0 : 1)}{' '}
                    {unit.toUpperCase()}
                  </span>{' '}
                  Bodyweight
                </h3>
                <p className="text-xs text-[var(--text-secondary)] mt-1">
                  For example, at 75 kg bodyweight, reaching <strong>MYTHIC</strong> (2.0× BW) requires a{' '}
                  <strong>150 kg Bench Press</strong> alongside the volume &amp; rep milestones.
                </p>
              </div>
              <div className="px-3.5 py-2 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-right font-mono-num">
                <p className="text-[10px] font-sans uppercase tracking-wider text-[var(--text-muted)]">
                  Your Best Bench
                </p>
                <p className="text-lg font-bold text-[var(--accent-text)]">
                  {kgToDisplay(rpg.stats.bestBenchKg, unit).toFixed(
                    rpg.stats.bestBenchKg % 1 === 0 ? 0 : 1
                  )}{' '}
                  {unit.toUpperCase()}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                    <th className="py-2.5 pr-3">Tier &amp; Rank</th>
                    <th className="py-2.5 px-2">Multiplier</th>
                    <th className="py-2.5 px-2">Required Bench</th>
                    <th className="py-2.5 px-2">Volume / Reps</th>
                    <th className="py-2.5 px-2 min-w-[140px]">Progress</th>
                    <th className="py-2.5 px-2">Status</th>
                    <th className="py-2.5 pl-2 text-right">3D Unlock</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {LEGEND_RANKS.map((rank) => {
                    const req = getRankRequirement(rank, rpgState);
                    const targetKg = getBenchTargetForBodyweightKg(
                      activeBwKg,
                      req.benchBwMultiplier
                    );
                    const targetDisp = kgToDisplay(targetKg, unit);
                    const benchMet = targetKg <= 0 || rpg.stats.bestBenchKg >= targetKg;
                    const rankUnlocked = Boolean(rpgState.unlockedRanks[rank.id]);
                    const benchPct =
                      targetKg <= 0
                        ? 100
                        : Math.min(100, Math.round((rpg.stats.bestBenchKg / targetKg) * 100));

                    return (
                      <tr
                        key={rank.id}
                        className={rank.id === 'mythic' ? 'bg-[var(--bg-elevated)]/45' : ''}
                      >
                        <td className="py-2.5 pr-3">
                          <span className="font-mono-num text-[10px] text-[var(--text-muted)] mr-1.5">
                            #{rank.order + 1}
                          </span>
                          <span className="font-display text-base font-bold" style={{ color: rank.primaryColor }}>
                            {rank.name}
                          </span>
                        </td>
                        <td className="py-2.5 px-2 font-mono-num text-[var(--text-secondary)]">
                          {req.benchBwMultiplier > 0 ? `${req.benchBwMultiplier}× BW` : 'Start'}
                        </td>
                        <td
                          className={`py-2.5 px-2 font-mono-num font-bold ${
                            benchMet ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                          }`}
                        >
                          {targetKg > 0
                            ? `${targetDisp.toFixed(targetKg % 1 === 0 ? 0 : 1)} ${unit.toUpperCase()}`
                            : '—'}
                        </td>
                        <td className="py-2.5 px-2 font-mono-num text-[var(--text-secondary)]">
                          {req.totalVolumeKg > 0
                            ? `${Math.round(kgToDisplay(req.totalVolumeKg, unit)).toLocaleString()} ${unit.toUpperCase()} / ${req.totalReps.toLocaleString()} reps`
                            : '—'}
                        </td>
                        <td className="py-2.5 px-2">
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 flex-1 rounded-full bg-[var(--bg-elevated)] overflow-hidden">
                              <div
                                className="h-full rounded-full"
                                style={{
                                  width: `${benchPct}%`,
                                  backgroundColor: benchMet ? rank.primaryColor : 'var(--text-muted)',
                                }}
                              />
                            </div>
                            <span className="font-mono-num text-[10px] text-[var(--text-muted)] w-8 text-right">
                              {benchPct}%
                            </span>
                          </div>
                        </td>
                        <td className="py-2.5 px-2">
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider"
                            style={{
                              backgroundColor: rankUnlocked
                                ? `${rank.primaryColor}22`
                                : 'var(--bg-elevated)',
                              color: rankUnlocked ? rank.primaryColor : 'var(--text-muted)',
                            }}
                          >
                            {rankUnlocked ? (
                              <>
                                <CheckCircle2 className="w-3 h-3" /> Unlocked
                              </>
                            ) : benchMet ? (
                              'Bench Met'
                            ) : (
                              <>
                                <Lock className="w-2.5 h-2.5" /> Locked
                              </>
                            )}
                          </span>
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <button
                            type="button"
                            onClick={() => onReplayUnlock(rank.id, !rankUnlocked)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] hover:text-[var(--accent-text)] text-[10px] font-semibold text-[var(--text-primary)] cursor-pointer"
                          >
                            <Play className="w-2.5 h-2.5" />
                            {rankUnlocked ? 'Replay' : 'Preview'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 3: HEIGHT DIVISIONS                                 */}
      {/* ======================================================= */}
      {activeTab === 'height' && (
        <div className="space-y-5">
          <div className="p-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
            <Info className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
            <span>
              Height divisions are strictly profile classifications — not strength rankings. Taller or shorter lifters are never classified as stronger based on height.
            </span>
          </div>

          <form
            onSubmit={handleConfirmHeightSubmit}
            className="card-premium rounded-2xl p-5 flex flex-wrap items-end gap-4"
          >
            <label className="space-y-1.5 flex-1 min-w-[200px]">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Your Height (cm)
              </span>
              <input
                type="number"
                min={120}
                max={240}
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                className="w-full h-12 px-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-display text-2xl font-bold text-[var(--text-primary)] font-mono-num"
                required
              />
            </label>

            <button
              type="submit"
              className="h-12 px-6 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs sm:text-sm font-bold cursor-pointer"
            >
              Confirm & Unlock Height Badge
            </button>

            <button
              type="button"
              onClick={() => setShowHeightConfig((v) => !v)}
              className="h-12 px-4 rounded-xl border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
            >
              Thresholds
            </button>
          </form>

          {showHeightConfig && (
            <div className="card-premium rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[var(--text-primary)]">
                  Customize Height Division Brackets (cm)
                </h4>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateRpgState({ ...rpgState, heightDivisions: DEFAULT_HEIGHT_DIVISIONS })
                  }
                  className="text-xs text-[var(--accent-text)] font-semibold hover:underline cursor-pointer"
                >
                  Reset Defaults
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {rpgState.heightDivisions.map((div, idx) => (
                  <label key={div.id} className="space-y-1 text-xs">
                    <span className="font-semibold" style={{ color: div.color }}>
                      {div.label} Max (cm)
                    </span>
                    <input
                      type="number"
                      disabled={div.maxCm === null}
                      value={div.maxCm ?? ''}
                      placeholder="No cap"
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        if (!Number.isFinite(val)) return;
                        const next = rpgState.heightDivisions.map((d, i) =>
                          i === idx ? { ...d, maxCm: val } : d
                        );
                        onUpdateRpgState({ ...rpgState, heightDivisions: next });
                      }}
                      className="w-full h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono-num text-[var(--text-primary)] disabled:opacity-50"
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {rpgState.heightDivisions.map((div) => {
              const unlocked = Boolean(rpgState.unlockedHeightDivisions[div.id]);
              const isCurrent = currentHeightDiv?.id === div.id;
              return (
                <div
                  key={div.id}
                  className={`rounded-2xl border p-5 space-y-2 ${
                    unlocked ? 'bg-[var(--bg-surface)]' : 'bg-[var(--bg-elevated)]/55 border-[var(--border-subtle)] opacity-70'
                  }`}
                  style={
                    unlocked
                      ? { borderColor: isCurrent ? div.color : `${div.color}55` }
                      : undefined
                  }
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      {isCurrent ? 'Current Profile' : unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                    {unlocked ? (
                      <CheckCircle2 className="w-4 h-4" style={{ color: div.color }} />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    )}
                  </div>
                  <p className="font-display text-3xl font-bold leading-none" style={{ color: unlocked ? div.color : 'var(--text-primary)' }}>
                    {div.label}
                  </p>
                  <p className="text-xs font-mono-num text-[var(--text-muted)]">
                    {div.maxCm !== null ? `Below ${div.maxCm} cm` : 'Above top bracket'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ======================================================= */}
      {/* TAB 4: STRENGTH-BASED EXERCISE MILESTONES               */}
      {/* ======================================================= */}
      {activeTab === 'milestones' && (
        <div className="space-y-5">
          {/* Add Custom Milestone Form */}
          <form
            onSubmit={handleAddMilestone}
            className="card-premium rounded-2xl p-5 space-y-3"
          >
            <h3 className="text-sm font-bold text-[var(--text-primary)] inline-flex items-center gap-1.5">
              <Plus className="w-4 h-4 text-[var(--accent-text)]" />
              Add Custom Exercise Milestone
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
              <label className="sm:col-span-5 space-y-1 text-xs">
                <span className="text-[var(--text-muted)]">Exercise</span>
                <select
                  value={msExerciseId}
                  onChange={(e) => setMsExerciseId(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                >
                  {exercises.map((ex) => (
                    <option key={ex.id} value={ex.id}>
                      {ex.name} ({ex.muscleGroup})
                    </option>
                  ))}
                </select>
              </label>

              <label className="sm:col-span-2 space-y-1 text-xs">
                <span className="text-[var(--text-muted)]">Target ({unit.toUpperCase()})</span>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={msTargetInput}
                  onChange={(e) => setMsTargetInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] font-mono-num text-[var(--text-primary)]"
                  required
                />
              </label>

              <label className="sm:col-span-3 space-y-1 text-xs">
                <span className="text-[var(--text-muted)]">Badge Title (optional)</span>
                <input
                  type="text"
                  value={msTitleInput}
                  onChange={(e) => setMsTitleInput(e.target.value)}
                  placeholder="e.g. Two-Plate Goal"
                  className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                />
              </label>

              <button
                type="submit"
                className="sm:col-span-2 h-10 px-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer"
              >
                Add Goal
              </button>
            </div>
            {msFeedback && (
              <p className="text-xs text-[var(--accent-text)] font-medium">{msFeedback}</p>
            )}
          </form>

          {/* Grouped Milestones */}
          <div className="space-y-4">
            {groupedMilestones.map(([exId, group]) => {
              const bestKg = Math.max(
                rpg.stats.maxLiftKgByExercise.get(exId) ?? 0,
                rpg.stats.maxLiftKgByName.get(group.name.trim().toLowerCase()) ?? 0
              );
              return (
                <div key={exId} className="card-premium rounded-2xl p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 className="font-display text-2xl font-bold text-[var(--text-primary)] leading-none">
                      {group.name}
                    </h4>
                    <span className="text-xs font-mono-num text-[var(--text-muted)]">
                      Best logged set:{' '}
                      <strong className="text-[var(--accent-text)]">
                        {bestKg > 0 ? `${Math.round(kgToDisplay(bestKg, unit))} ${unit.toUpperCase()}` : 'Not logged'}
                      </strong>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {group.items.map((ms) => {
                      const unlocked =
                        bestKg >= ms.targetKg || Boolean(rpgState.unlockedAchievements[ms.id]);
                      const pct = unlocked
                        ? 100
                        : Math.min(99, Math.round((bestKg / ms.targetKg) * 100));
                      return (
                        <div
                          key={ms.id}
                          className={`rounded-xl border p-3 space-y-1.5 ${
                            unlocked
                              ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]/35'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 opacity-75'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono-num text-xs font-bold text-[var(--text-primary)]">
                              {Math.round(kgToDisplay(ms.targetKg, unit))} {unit.toUpperCase()}
                            </span>
                            {unlocked ? (
                              <CheckCircle2 className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                            ) : (
                              <Lock className="w-3 h-3 text-[var(--text-muted)]" />
                            )}
                          </div>
                          <p className="text-[11px] text-[var(--text-secondary)] truncate">
                            {ms.title}
                          </p>
                          <div className="h-1 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--accent)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
