import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Dumbbell,
  Clock,
  Plus,
  PlayCircle,
  BookOpen,
  History,
  Trophy,
  Target,
} from 'lucide-react';
import { Exercise, ExercisePR, WeightUnit, WorkoutLog } from '../types/gym';
import { getExerciseGuide } from '../data/exerciseGuides';
import {
  estimateE1RM,
  formatShortDate,
  formatVolume,
  formatWeight,
  getWorkoutVolumeKg,
} from '../utils/calculations';
import { BodyBuild, loadBodyProfile } from '../utils/bodyProfile';
import { getExerciseStrengthStandards } from '../utils/strengthStandards';
import { ExerciseAnimation } from './ExerciseAnimation';
import { MuscleHighlightMap } from './MuscleHighlightMap';
import { StrengthDivisionCard } from './StrengthDivisionCard';
import { StepByStepGuide } from './StepByStepGuide';

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  unit: WeightUnit;
  workouts?: WorkoutLog[];
  exercisePR?: ExercisePR;
  customRestSeconds?: number;
  bodyBuild?: BodyBuild;
  initialMode?: 'popup' | 'details';
  autoShowDemo?: boolean;
  onToggleAutoShowDemo?: (enabled: boolean) => void;
  onUpdateRestOverride: (exerciseId: string, seconds: number) => void;
  onClose: () => void;
  onLogExercise: (exercise: Exercise) => void;
}

const REST_CHOICES = [45, 60, 75, 90, 120, 150, 180];

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  unit,
  workouts = [],
  exercisePR,
  customRestSeconds,
  bodyBuild,
  initialMode = 'details',
  autoShowDemo = true,
  onToggleAutoShowDemo,
  onUpdateRestOverride,
  onClose,
  onLogExercise,
}) => {
  const [mode, setMode] = useState<'popup' | 'details'>(initialMode);
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [forcedPhase, setForcedPhase] = useState<number | null>(null);
  const [phaseTrigger, setPhaseTrigger] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMode(initialMode);
    setActiveStepIdx(null);
    setForcedPhase(null);
    if (bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [exercise?.id, initialMode]);

  // Previous sessions strictly for this exercise (Section F)
  const exerciseHistory = useMemo(() => {
    if (!exercise) return [];
    return workouts
      .filter((w) => w.exerciseId === exercise.id)
      .sort((a, b) =>
        a.date === b.date
          ? b.createdAt.localeCompare(a.createdAt)
          : b.date.localeCompare(a.date)
      );
  }, [exercise, workouts]);

  // Strength standards snapshot for Section H (Next Strength Milestone)
  const milestoneSummary = useMemo(() => {
    if (!exercise) return null;
    const profile = loadBodyProfile();
    return getExerciseStrengthStandards(
      exercise,
      profile.bodyweightKg,
      10,
      exercisePR?.bestE1RM.value,
      exercisePR?.maxReps.value,
      profile.heightCm,
      unit,
      profile.age,
      profile.sex
    );
  }, [exercise, exercisePR, unit]);

  if (!exercise) return null;

  const guide = getExerciseGuide(exercise);
  const restValue =
    customRestSeconds ??
    guide?.recommendedRestSeconds ??
    exercise.defaultRestSeconds ??
    90;

  const handleSelectStep = (idx: number, phase: number) => {
    setActiveStepIdx(idx);
    setForcedPhase(phase);
    setPhaseTrigger((n) => n + 1);
    stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const targetMusclesText = guide
    ? [...guide.primaryMuscles, ...guide.secondaryMuscles].slice(0, 4).join(', ')
    : exercise.muscleGroup;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center sm:p-4 bg-black/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full h-full sm:h-auto sm:max-h-[93vh] max-w-5xl flex flex-col sm:rounded-2xl border-0 sm:border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Top Header */}
        <div className="shrink-0 px-4 sm:px-6 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-medium text-[var(--text-muted)] truncate">
              {exercise.muscleGroup} · {guide?.equipment ?? exercise.equipment} ·{' '}
              {guide?.difficulty ?? exercise.difficulty ?? 'Intermediate'}
            </p>
            <h2
              id="exercise-detail-title"
              className="mt-0.5 font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none truncate"
            >
              {exercise.name}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex items-center p-0.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => setMode('popup')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'popup'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <PlayCircle className="w-3.5 h-3.5" />
                Demo
              </button>
              <button
                type="button"
                onClick={() => setMode('details')}
                className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  mode === 'details'
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Full Details
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer shrink-0"
              aria-label="Close exercise demonstration"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div ref={bodyScrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* ===================================================== */}
          {/* MODE 1: LARGE DEMONSTRATION POP-UP                     */}
          {/* ===================================================== */}
          {mode === 'popup' && (
            <div className="space-y-4">
              {/* Hero Large Human Animation Stage */}
              <div ref={stageRef}>
                <ExerciseAnimation
                  key={`popup-${exercise.id}`}
                  demoKey={guide?.demoKey ?? exercise.demoKey}
                  exerciseName={exercise.name}
                  muscleGroup={exercise.muscleGroup}
                  variant="full"
                  stageSize="large"
                  bodyBuild={bodyBuild}
                  forcedPhase={forcedPhase}
                  phaseTrigger={phaseTrigger}
                  onPhaseChange={() => setActiveStepIdx(null)}
                />
              </div>

              {/* Quick Info Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-text)] mb-1">
                    Targeted Muscles
                  </p>
                  <p className="text-xs text-[var(--text-primary)] leading-snug">
                    {targetMusclesText}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-text)] mb-1">
                    Equipment
                  </p>
                  <p className="text-xs text-[var(--text-primary)] leading-snug inline-flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                    {guide?.equipment ?? exercise.equipment}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-text)] mb-1">
                    Starting Position
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-3">
                    {guide?.startPosition ??
                      'Set up with a stable base, neutral spine, and controlled grip before initiating the rep.'}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-text)] mb-1">
                    Movement Path
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] leading-snug line-clamp-3">
                    {guide?.movementDirection ??
                      'Move through a full, controlled range of motion without using momentum.'}
                  </p>
                </div>
              </div>

              {/* Key Tips & Mistakes Summary */}
              {guide && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                    <p className="text-[11px] font-semibold text-[var(--accent-text)] inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Key Form Cues
                    </p>
                    <ul className="text-xs text-[var(--text-secondary)] space-y-1">
                      {guide.formTips.slice(0, 2).map((tip, i) => (
                        <li key={i}>• {tip}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] space-y-1.5">
                    <p className="text-[11px] font-semibold text-amber-400 inline-flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Common Mistakes
                    </p>
                    <ul className="text-xs text-[var(--text-secondary)] space-y-1">
                      {guide.commonMistakes.slice(0, 2).map((mistake, i) => (
                        <li key={i}>• {mistake}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ===================================================== */}
          {/* MODE 2: FULL DETAILS PAGE (SECTIONS A – I)            */}
          {/* ===================================================== */}
          {mode === 'details' && (
            <div className="space-y-6">
              {/* SECTION A: Large Exercise Demonstration */}
              <section ref={stageRef} className="space-y-2.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                  A · Exercise Demonstration
                </h3>
                <ExerciseAnimation
                  key={`details-${exercise.id}`}
                  demoKey={guide?.demoKey ?? exercise.demoKey}
                  exerciseName={exercise.name}
                  muscleGroup={exercise.muscleGroup}
                  variant="full"
                  stageSize="large"
                  bodyBuild={bodyBuild}
                  forcedPhase={forcedPhase}
                  phaseTrigger={phaseTrigger}
                  onPhaseChange={() => setActiveStepIdx(null)}
                />
              </section>

              {/* SECTION B: Targeted Muscles */}
              <section className="space-y-2.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                  B · Targeted Muscles
                </h3>
                <MuscleHighlightMap exercise={exercise} guide={guide} />
              </section>

              {/* SECTION C: Equipment Required */}
              <section className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs sm:text-sm">
                <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                  C · Equipment Required
                </span>
                <span className="text-[var(--text-primary)] font-semibold inline-flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-[var(--accent-text)]" />
                  {guide?.equipment ?? exercise.equipment}
                </span>
              </section>

              {/* SECTION D: Execution Instructions */}
              <section className="space-y-3">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                  D · Execution Instructions
                </h3>
                {guide ? (
                  <>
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

                    <StepByStepGuide
                      guide={guide}
                      activeStepIdx={activeStepIdx}
                      onSelectStep={handleSelectStep}
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  <p className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-sm text-[var(--text-secondary)] leading-relaxed">
                    Custom exercise ({exercise.muscleGroup} · {exercise.equipment}). Target rep range:{' '}
                    {exercise.defaultRepRange
                      ? `${exercise.defaultRepRange[0]}–${exercise.defaultRepRange[1]} reps`
                      : '8–12 reps'}.
                  </p>
                )}
              </section>

              {/* SECTION E: Current Workout Logging */}
              <section className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                    E · Current Workout Logging
                  </h3>
                  <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                    <Clock className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                    <span>Default rest timer:</span>
                    <select
                      value={restValue}
                      onChange={(e) =>
                        onUpdateRestOverride(exercise.id, Number(e.target.value))
                      }
                      className="h-8 px-2 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-mono-num"
                    >
                      {REST_CHOICES.map((sec) => (
                        <option key={sec} value={sec}>
                          {sec}s
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onLogExercise(exercise);
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  Log This Exercise
                </button>
              </section>

              {/* SECTION F: Previous Performance History */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)] inline-flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5" />
                    F · Previous Performance History
                  </h3>
                  <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
                    {exerciseHistory.length}{' '}
                    {exerciseHistory.length === 1 ? 'session' : 'sessions'}
                  </span>
                </div>

                {exerciseHistory.length === 0 ? (
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                    No previous sessions logged for {exercise.name}. Click &ldquo;Log This Exercise&rdquo; to record your baseline.
                  </div>
                ) : (
                  <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60 overflow-hidden divide-y divide-[var(--border-subtle)]">
                    {exerciseHistory.slice(0, 6).map((w) => {
                      const volKg = getWorkoutVolumeKg(w.sets);
                      const best1RM = w.sets.reduce(
                        (best, s) => Math.max(best, estimateE1RM(s.weightKg, s.reps)),
                        0
                      );
                      return (
                        <div
                          key={w.id}
                          className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-mono-num font-semibold text-[var(--text-primary)]">
                              {formatShortDate(w.date)}{' '}
                              <span className="text-[var(--text-muted)] font-normal">
                                · {w.sets.length} sets
                              </span>
                            </p>
                            <p className="mt-0.5 text-[11px] font-mono-num text-[var(--text-secondary)] truncate">
                              {w.sets
                                .map((s) => `${formatWeight(s.weightKg, unit)}×${s.reps}`)
                                .join('  ')}
                            </p>
                          </div>
                          <div className="text-right font-mono-num shrink-0">
                            <p className="font-semibold text-[var(--text-primary)]">
                              {formatVolume(volKg, unit)}
                            </p>
                            <p className="text-[11px] text-[var(--accent-text)]">
                              Est. 1RM {formatWeight(best1RM, unit)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* SECTION G: Strength Classification */}
              <section className="space-y-2.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                  G · Strength Classification
                </h3>
                <StrengthDivisionCard
                  exercise={exercise}
                  unit={unit}
                  exercisePR={exercisePR}
                  compact
                />
              </section>

              {/* SECTION H: Next Strength Milestone */}
              {milestoneSummary && (
                <section className="p-4 rounded-xl border border-[var(--accent)]/35 bg-[var(--accent-soft)]/35 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)] inline-flex items-center gap-1.5">
                      <Target className="w-3.5 h-3.5" />
                      H · Next Strength Milestone
                    </h3>
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      {milestoneSummary.standardType === 'recognized'
                        ? 'Recognized Standard'
                        : 'Provisional Estimate'}
                    </span>
                  </div>

                  {milestoneSummary.nextTierLabel ? (
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          Next level:{' '}
                          <span className="text-[var(--accent-text)] uppercase">
                            {milestoneSummary.nextTierLabel}
                          </span>
                        </p>
                        <p className="text-xs font-mono-num font-bold text-[var(--accent-text)]">
                          {milestoneSummary.nextTierWeightDeltaKg !== null &&
                          milestoneSummary.nextTierWeightDeltaKg > 0
                            ? `+${
                                milestoneSummary.mode === 'weighted'
                                  ? formatWeight(milestoneSummary.nextTierWeightDeltaKg, unit)
                                  : milestoneSummary.mode === 'isometric-hold'
                                  ? `${milestoneSummary.nextTierWeightDeltaKg}s`
                                  : `${milestoneSummary.nextTierWeightDeltaKg} reps`
                              } needed`
                            : `${milestoneSummary.progressToNextPct}% complete`}
                        </p>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-[var(--bg-surface)] overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[var(--accent)] progress-bar-animated"
                          style={{ width: `${milestoneSummary.progressToNextPct}%` }}
                        />
                      </div>
                      <p className="text-[11px] font-mono-num text-[var(--text-secondary)]">
                        {milestoneSummary.progressToNextPct}% toward{' '}
                        {milestoneSummary.nextTierLabel.toUpperCase()} ·{' '}
                        {milestoneSummary.nextTierTarget1RMKg !== null &&
                        milestoneSummary.mode === 'weighted'
                          ? `Target Est. 1RM: ${formatWeight(milestoneSummary.nextTierTarget1RMKg, unit)}`
                          : milestoneSummary.loadBasisLabel}
                      </p>
                    </div>
                  ) : (
                    <p className="text-xs text-[var(--text-primary)] font-medium">
                      You have reached the top ELITE strength tier for {exercise.name}. Maintain consistency and chase new personal records.
                    </p>
                  )}
                </section>
              )}

              {/* SECTION I: Personal Records */}
              <section className="space-y-2.5">
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)] inline-flex items-center gap-1.5">
                  <Trophy className="w-3.5 h-3.5" />
                  I · Personal Records
                </h3>
                {exercisePR ? (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                    <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Max Weight
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] font-mono-num leading-none">
                        {formatWeight(exercisePR.maxWeight.value, unit)}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)] font-mono-num">
                        {exercisePR.maxWeight.reps} reps · {formatShortDate(exercisePR.maxWeight.date)}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Best Est. 1RM
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold text-[var(--accent-text)] font-mono-num leading-none">
                        {formatWeight(exercisePR.bestE1RM.value, unit)}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)] font-mono-num">
                        {formatShortDate(exercisePR.bestE1RM.date)}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Max Reps
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] font-mono-num leading-none">
                        {exercisePR.maxReps.value}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)] font-mono-num">
                        {exercisePR.maxReps.weightKg != null
                          ? `@ ${formatWeight(exercisePR.maxReps.weightKg, unit)} · `
                          : ''}
                        {formatShortDate(exercisePR.maxReps.date)}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Best Session Vol.
                      </p>
                      <p className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)] font-mono-num leading-none">
                        {formatVolume(exercisePR.maxSessionVolume.value, unit)}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--text-muted)] font-mono-num">
                        {formatShortDate(exercisePR.maxSessionVolume.date)}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--text-secondary)]">
                    No personal records recorded yet for {exercise.name}.
                  </div>
                )}
              </section>
            </div>
          )}
        </div>

        {/* Sticky Action Footer */}
        <div className="shrink-0 px-4 sm:px-6 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm flex flex-wrap items-center justify-between gap-3">
          {onToggleAutoShowDemo ? (
            <label className="inline-flex items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={!autoShowDemo}
                onChange={(e) => onToggleAutoShowDemo(!e.target.checked)}
                className="rounded accent-[#A3FF12]"
              />
              <span>Don&apos;t show automatically again</span>
            </label>
          ) : (
            <span className="text-[11px] text-[var(--text-muted)]">
              {exercise.muscleGroup} · {guide?.equipment ?? exercise.equipment}
            </span>
          )}

          <div className="flex items-center gap-2">
            {mode === 'popup' && (
              <button
                type="button"
                onClick={() => setMode('details')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Full Details & History
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer whitespace-nowrap"
            >
              Close
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onLogExercise(exercise);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-bold cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Log Lift
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
