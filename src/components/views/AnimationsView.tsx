import React, { useMemo, useRef, useState } from 'react';
import {
  Search,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Dumbbell,
  Clock,
  Plus,
  Trophy,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import { Exercise, MuscleGroup, WeightUnit, WorkoutLog } from '../../types/gym';
import { MUSCLE_GROUPS } from '../../data/exercises';
import { getExerciseGuide } from '../../data/exerciseGuides';
import {
  calculatePersonalRecords,
  calculateStrengthLevel,
  formatWeight,
} from '../../utils/calculations';
import {
  BODY_BUILD_INFO,
  BODY_BUILD_ORDER,
  BodyBuildMode,
  loadBodyProfile,
  resolveBodyBuild,
  saveBodyProfile,
} from '../../utils/bodyProfile';
import { ExerciseAnimation } from '../ExerciseAnimation';
import { MuscleHighlightMap } from '../MuscleHighlightMap';
import { StrengthDivisionCard } from '../StrengthDivisionCard';
import { StepByStepGuide } from '../StepByStepGuide';
import { PhysiqueBuildAnimation } from '../PhysiqueBuildAnimation';
import { StrengthRankShowcase } from '../StrengthRankShowcase';

interface AnimationsViewProps {
  exercises: Exercise[];
  workouts: WorkoutLog[];
  unit: WeightUnit;
  exerciseRestOverrides: Record<string, number>;
  onUpdateRestOverride: (exerciseId: string, seconds: number) => void;
  onQuickLogExercise: (exercise: Exercise) => void;
  onEditBodyProfile?: () => void;
}

const REST_CHOICES = [30, 45, 60, 75, 90, 120, 150, 180];

export const AnimationsView: React.FC<AnimationsViewProps> = ({
  exercises,
  workouts,
  unit,
  exerciseRestOverrides,
  onUpdateRestOverride,
  onQuickLogExercise,
  onEditBodyProfile,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeGroup, setActiveGroup] = useState<'All' | MuscleGroup>('All');
  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstWithDemo = exercises.find((e) => e.demoKey);
    return firstWithDemo?.id ?? exercises[0]?.id ?? '';
  });

  // Sync between Step-by-Step Guide and ExerciseAnimation pose
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [forcedPhase, setForcedPhase] = useState<number | null>(null);
  const [phaseTrigger, setPhaseTrigger] = useState(0);

  const [bodyProfile, setBodyProfile] = useState(() => loadBodyProfile());
  const { bmi, autoBuild, activeBuild } = resolveBodyBuild(bodyProfile);

  const detailRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const strengthLevel = useMemo(() => calculateStrengthLevel(workouts), [workouts]);

  const handleSelectBuildMode = (mode: BodyBuildMode) => {
    const latest = loadBodyProfile();
    const next = { ...latest, override: mode };
    setBodyProfile(next);
    saveBodyProfile(next);
  };

  const prByExerciseId = useMemo(() => {
    const prs = calculatePersonalRecords(workouts);
    return new Map(prs.map((p) => [p.exerciseId, p]));
  }, [workouts]);

  const filteredExercises = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exercises.filter((ex) => {
      if (activeGroup !== 'All' && ex.muscleGroup !== activeGroup) return false;
      if (!q) return true;
      return (
        ex.name.toLowerCase().includes(q) ||
        ex.muscleGroup.toLowerCase().includes(q) ||
        ex.equipment.toLowerCase().includes(q)
      );
    });
  }, [exercises, activeGroup, searchQuery]);

  const activeExercise = useMemo(() => {
    const inFiltered = filteredExercises.find((e) => e.id === selectedId);
    if (inFiltered) return inFiltered;
    return filteredExercises[0] ?? exercises.find((e) => e.id === selectedId) ?? exercises[0] ?? null;
  }, [filteredExercises, exercises, selectedId]);

  const activeIndex = activeExercise
    ? filteredExercises.findIndex((e) => e.id === activeExercise.id)
    : -1;

  const guide = activeExercise ? getExerciseGuide(activeExercise) : null;
  const activePR = activeExercise ? prByExerciseId.get(activeExercise.id) : undefined;
  const restValue = activeExercise
    ? exerciseRestOverrides[activeExercise.id] ??
      guide?.recommendedRestSeconds ??
      activeExercise.defaultRestSeconds ??
      90
    : 90;

  const handleSelectExercise = (ex: Exercise) => {
    setSelectedId(ex.id);
    setActiveStepIdx(null);
    setForcedPhase(null);
    if (window.innerWidth < 1024 && detailRef.current) {
      detailRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStep = (delta: number) => {
    if (filteredExercises.length === 0 || activeIndex === -1) return;
    const nextIdx = (activeIndex + delta + filteredExercises.length) % filteredExercises.length;
    setSelectedId(filteredExercises[nextIdx].id);
    setActiveStepIdx(null);
    setForcedPhase(null);
  };

  const handleSelectGuideStep = (idx: number, phase: number) => {
    setActiveStepIdx(idx);
    setForcedPhase(phase);
    setPhaseTrigger((n) => n + 1);
    if (stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  };

  return (
    <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Search, Muscle Filter Tabs & Exercise Browser */}
      <aside className="lg:col-span-5 xl:col-span-4 card-premium rounded-2xl overflow-hidden flex flex-col">
        <div className="p-4 border-b border-[var(--border-subtle)] space-y-3">
          <div>
            <h2 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Explore Animations
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)] tabular-nums">
              {filteredExercises.length} of {exercises.length} exercises
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search exercise, muscle, equipment..."
              aria-label="Search exercise animations"
              className="w-full h-10 pl-9 pr-9 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] text-sm placeholder:text-[var(--text-muted)] focus:outline-none focus:border-[var(--accent)]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div
            className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
            role="tablist"
            aria-label="Filter by muscle group"
          >
            {(['All', ...MUSCLE_GROUPS] as const).map((group) => {
              const isSelected = activeGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveGroup(group)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)]'
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-2.5 space-y-1.5 max-h-[58vh] lg:max-h-[calc(100vh-17rem)] overflow-y-auto">
          {filteredExercises.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2">
              <p className="text-sm font-medium text-[var(--text-primary)]">
                No matching exercises
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Try another keyword or reset the muscle group filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveGroup('All');
                }}
                className="mt-2 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)] cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredExercises.map((ex) => {
              const isCurrent = activeExercise?.id === ex.id;
              const exGuide = getExerciseGuide(ex);
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleSelectExercise(ex)}
                  className={`w-full text-left p-2.5 rounded-xl border flex items-center gap-3 transition-all duration-150 cursor-pointer ${
                    isCurrent
                      ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)]/70'
                      : 'border-transparent hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]'
                  }`}
                >
                  <div className="w-20 shrink-0 pointer-events-none">
                    <ExerciseAnimation
                      demoKey={exGuide?.demoKey ?? ex.demoKey}
                      exerciseName={ex.name}
                      muscleGroup={ex.muscleGroup}
                      variant="thumbnail"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-sm font-semibold truncate ${
                        isCurrent ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {ex.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--text-muted)] truncate">
                      {ex.muscleGroup} · {ex.equipment} ·{' '}
                      {exGuide?.difficulty ?? ex.difficulty ?? 'Intermediate'}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Column: Enhanced Animation + Step-by-Step Guide + Targeted Muscle Map + Strength Division */}
      <section
        ref={detailRef}
        className="lg:col-span-7 xl:col-span-8 space-y-5 scroll-mt-20"
      >
        {activeExercise ? (
          <div className="card-premium rounded-2xl p-5 sm:p-6 space-y-6">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {activeExercise.muscleGroup} · {guide?.equipment ?? activeExercise.equipment} ·{' '}
                  {guide?.difficulty ?? activeExercise.difficulty ?? 'Intermediate'}
                </p>
                <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                  {activeExercise.name}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {filteredExercises.length > 1 && (
                  <div className="inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleStep(-1)}
                      className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                      aria-label="Previous exercise"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="px-2 text-[11px] font-mono-num text-[var(--text-muted)] border-x border-[var(--border-subtle)]">
                      {activeIndex + 1}/{filteredExercises.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleStep(1)}
                      className="p-2 text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
                      aria-label="Next exercise"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onQuickLogExercise(activeExercise)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  Log Lift
                </button>
              </div>
            </div>

            {/* Enhanced Clear Animation Stage + Live Body Build Switcher */}
            <div ref={stageRef} className="scroll-mt-20 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  <span className="font-medium text-[var(--text-muted)]">
                    Preview Body Build:{' '}
                    <strong style={{ color: BODY_BUILD_INFO[activeBuild].color }}>
                      {BODY_BUILD_INFO[activeBuild].label}
                    </strong>
                    {bodyProfile.override === 'auto' ? ` (Auto · BMI ${bmi.toFixed(1)})` : ''}
                  </span>
                  {onEditBodyProfile && (
                    <button
                      type="button"
                      onClick={onEditBodyProfile}
                      className="text-[11px] font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
                    >
                      Edit Weight / Height / Age
                    </button>
                  )}
                </div>
                <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  {BODY_BUILD_ORDER.map((b) => {
                    const selected = activeBuild === b;
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => handleSelectBuildMode(b)}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                          selected
                            ? 'text-[var(--bg-canvas)]'
                            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                        style={
                          selected
                            ? { backgroundColor: BODY_BUILD_INFO[b].color }
                            : undefined
                        }
                      >
                        {BODY_BUILD_INFO[b].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <ExerciseAnimation
                key={activeExercise.id}
                demoKey={guide?.demoKey ?? activeExercise.demoKey}
                exerciseName={activeExercise.name}
                muscleGroup={activeExercise.muscleGroup}
                variant="full"
                bodyBuild={activeBuild}
                forcedPhase={forcedPhase}
                phaseTrigger={phaseTrigger}
                onPhaseChange={() => setActiveStepIdx(null)}
              />
            </div>

            {/* Personal Best Ribbon */}
            {activePR && (
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-xl bg-[var(--accent-soft)]/50 border border-[var(--accent)]/30 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-[var(--accent-text)]">
                  <Trophy className="w-4 h-4 shrink-0" />
                  Your Personal Best
                </span>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono-num text-[var(--text-primary)]">
                  <span>
                    Max: <strong>{formatWeight(activePR.maxWeight.value, unit)}</strong>
                  </span>
                  <span>
                    Est. 1RM: <strong>{formatWeight(activePR.bestE1RM.value, unit)}</strong>
                  </span>
                  <span className="text-[var(--text-secondary)]">
                    {activePR.totalSessions} {activePR.totalSessions === 1 ? 'session' : 'sessions'}
                  </span>
                </div>
              </div>
            )}

            {/* Visual Targeted Muscle Group Diagram (Front & Back) */}
            <MuscleHighlightMap exercise={activeExercise} guide={guide} />

            {/* Strength Division Standards (Weight & Reps) */}
            <StrengthDivisionCard
              exercise={activeExercise}
              unit={unit}
              exercisePR={activePR}
              externalBuildMode={bodyProfile.override}
              onBodyBuildModeChange={handleSelectBuildMode}
            />

            {guide ? (
              <>
                {/* Start -> Movement Path -> End Summary */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <p className="text-[11px] font-semibold text-[var(--accent-text)] mb-1">
                      01. Starting Position
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {guide.startPosition}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <p className="text-[11px] font-semibold text-[var(--accent-text)] mb-1 inline-flex items-center gap-1">
                      02. Movement Path <ArrowRight className="w-3 h-3" />
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {guide.movementDirection}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                    <p className="text-[11px] font-semibold text-[var(--accent-text)] mb-1">
                      03. Ending Position
                    </p>
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                      {guide.endPosition}
                    </p>
                  </div>
                </div>

                {/* Interactive Step-by-Step Guide synced to Animation */}
                <StepByStepGuide
                  guide={guide}
                  activeStepIdx={activeStepIdx}
                  onSelectStep={handleSelectGuideStep}
                />

                {/* Equipment Summary */}
                <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-[var(--border-subtle)] text-sm">
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    Equipment Required
                  </span>
                  <span className="text-[var(--text-primary)] font-medium inline-flex items-center gap-2 text-xs sm:text-sm">
                    <Dumbbell className="w-4 h-4 text-[var(--accent-text)]" />
                    {guide.equipment}
                  </span>
                </div>

                {/* Form Tips & Common Mistakes */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                    <h4 className="text-xs font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      Important Form Tips
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {guide.formTips.map((tip, i) => (
                        <li key={i}>• {tip}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-2">
                    <h4 className="text-xs font-semibold text-amber-400 inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      Common Mistakes to Avoid
                    </h4>
                    <ul className="space-y-1.5 text-xs text-[var(--text-secondary)] leading-relaxed">
                      {guide.commonMistakes.map((mistake, i) => (
                        <li key={i}>• {mistake}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                Custom exercise in your library ({activeExercise.muscleGroup} · {activeExercise.equipment}). Target rep range:{' '}
                {activeExercise.defaultRepRange
                  ? `${activeExercise.defaultRepRange[0]}–${activeExercise.defaultRepRange[1]} reps`
                  : '8–12 reps'}
                .
              </p>
            )}

            {/* Footer: Per-Exercise Rest Selector + CTA */}
            <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
              <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
                <Clock className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                <span>Default rest timer:</span>
                <select
                  value={restValue}
                  onChange={(e) =>
                    onUpdateRestOverride(activeExercise.id, Number(e.target.value))
                  }
                  aria-label="Default rest duration for this exercise"
                  className="h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num"
                >
                  {REST_CHOICES.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec}s
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={() => onQuickLogExercise(activeExercise)}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Log This Exercise
              </button>
            </div>
          </div>
        ) : (
          <div className="card-premium rounded-2xl p-10 text-center text-sm text-[var(--text-muted)]">
            Select an exercise from the list to explore its movement animation.
          </div>
        )}
      </section>
    </div>

      {/* Dedicated Animated Physique Build Categories (Lean / Normal / Bulk) */}
      <PhysiqueBuildAnimation
        activeBuild={activeBuild}
        mode={bodyProfile.override}
        autoBuild={autoBuild}
        bmi={bmi}
        heightCm={bodyProfile.heightCm}
        variant="showcase"
        onSelectMode={handleSelectBuildMode}
      />

      {/* Dedicated Animated Strength Ranks Gallery (Rookie -> Titan) */}
      <StrengthRankShowcase score={strengthLevel.score} variant="showcase" />
    </div>
  );
};
