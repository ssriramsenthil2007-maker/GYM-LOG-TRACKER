import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Dumbbell,
  Clock,
  Plus,
} from 'lucide-react';
import { Exercise, ExercisePR, WeightUnit } from '../types/gym';
import { getExerciseGuide } from '../data/exerciseGuides';
import { ExerciseAnimation } from './ExerciseAnimation';
import { MuscleHighlightMap } from './MuscleHighlightMap';
import { StrengthDivisionCard } from './StrengthDivisionCard';
import { StepByStepGuide } from './StepByStepGuide';

interface ExerciseDetailModalProps {
  exercise: Exercise | null;
  unit: WeightUnit;
  exercisePR?: ExercisePR;
  customRestSeconds?: number;
  onUpdateRestOverride: (exerciseId: string, seconds: number) => void;
  onClose: () => void;
  onLogExercise: (exercise: Exercise) => void;
}

const REST_CHOICES = [45, 60, 75, 90, 120, 150, 180];

export const ExerciseDetailModal: React.FC<ExerciseDetailModalProps> = ({
  exercise,
  unit,
  exercisePR,
  customRestSeconds,
  onUpdateRestOverride,
  onClose,
  onLogExercise,
}) => {
  const [activeStepIdx, setActiveStepIdx] = useState<number | null>(null);
  const [forcedPhase, setForcedPhase] = useState<number | null>(null);
  const [phaseTrigger, setPhaseTrigger] = useState(0);
  const stageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveStepIdx(null);
    setForcedPhase(null);
  }, [exercise?.id]);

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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-detail-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 px-5 sm:px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs text-[var(--text-muted)]">
              {exercise.muscleGroup} · {guide?.equipment ?? exercise.equipment} ·{' '}
              {guide?.difficulty ?? exercise.difficulty ?? 'Intermediate'}
            </p>
            <h2
              id="exercise-detail-title"
              className="mt-0.5 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none truncate"
            >
              {exercise.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer shrink-0"
            aria-label="Close exercise guide"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-6">
          {/* Interactive Animation */}
          <div ref={stageRef}>
            <ExerciseAnimation
              key={exercise.id}
              demoKey={guide?.demoKey ?? exercise.demoKey}
              exerciseName={exercise.name}
              muscleGroup={exercise.muscleGroup}
              variant="full"
              forcedPhase={forcedPhase}
              phaseTrigger={phaseTrigger}
              onPhaseChange={() => setActiveStepIdx(null)}
            />
          </div>

          {/* Targeted Muscle Map (Front & Back) */}
          <MuscleHighlightMap exercise={exercise} guide={guide} />

          {/* Strength Division Standards */}
          <StrengthDivisionCard
            exercise={exercise}
            unit={unit}
            exercisePR={exercisePR}
            compact
          />

          {guide ? (
            <>
              {/* Start → Direction → End Breakdown */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-3">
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
              </section>

              {/* Interactive Step-by-Step Guide */}
              <StepByStepGuide
                guide={guide}
                activeStepIdx={activeStepIdx}
                onSelectStep={handleSelectStep}
              />

              {/* Equipment */}
              <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-[var(--border-subtle)] text-xs sm:text-sm">
                <span className="font-medium text-[var(--text-muted)]">Equipment Required</span>
                <span className="text-[var(--text-primary)] font-medium inline-flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-[var(--accent-text)]" />
                  {guide.equipment}
                </span>
              </div>

              {/* Form Tips & Common Mistakes */}
              <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              </section>
            </>
          ) : (
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              This is a custom exercise in your library ({exercise.muscleGroup} · {exercise.equipment}). Target rep range:{' '}
              {exercise.defaultRepRange
                ? `${exercise.defaultRepRange[0]}–${exercise.defaultRepRange[1]} reps`
                : '8–12 reps'}.
            </p>
          )}

          {/* Per-exercise Rest Timer Preference */}
          <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
              <Clock className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
              <span>Default rest timer for this exercise:</span>
              <select
                value={restValue}
                onChange={(e) =>
                  onUpdateRestOverride(exercise.id, Number(e.target.value))
                }
                className="h-8 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num"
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
              onClick={() => {
                onClose();
                onLogExercise(exercise);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Log This Exercise
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
