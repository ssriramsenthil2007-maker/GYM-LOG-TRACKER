import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Dumbbell, Ruler, Scale, Calendar, X } from 'lucide-react';
import { WeightUnit } from '../types/gym';
import {
  BODY_BUILD_INFO,
  BODY_BUILD_ORDER,
  BodyBuild,
  computeBMI,
  classifyBodyBuild,
  getAgeBracket,
  getBuildWeightRanges,
  loadBodyProfile,
  markBodyProfileCompleted,
  saveBodyProfile,
} from '../utils/bodyProfile';
import { displayToKg, kgToDisplay } from '../utils/calculations';
import { formatHeightDual, getHeightBracket } from '../utils/strengthStandards';
import { BuildFigureSVG } from './PhysiqueBuildAnimation';

interface BodyProfileOnboardingProps {
  open: boolean;
  unit: WeightUnit;
  canClose?: boolean;
  onComplete: () => void;
  onClose?: () => void;
}

export const BodyProfileOnboarding: React.FC<BodyProfileOnboardingProps> = ({
  open,
  unit,
  canClose = false,
  onComplete,
  onClose,
}) => {
  const initial = useMemo(() => loadBodyProfile(), []);
  const [step, setStep] = useState<1 | 2>(1);
  const [weightInput, setWeightInput] = useState<string>(() =>
    String(Math.round(kgToDisplay(initial.bodyweightKg, unit)))
  );
  const [heightInput, setHeightInput] = useState<string>(() => String(initial.heightCm));
  const [ageInput, setAgeInput] = useState<string>(() => String(initial.age));
  const [selectedBuild, setSelectedBuild] = useState<BodyBuild | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!open) return null;

  const parsedWeightDisplay = Number(weightInput);
  const safeWeightKg =
    Number.isFinite(parsedWeightDisplay) && parsedWeightDisplay > 0
      ? Math.max(30, Math.min(250, Math.round(displayToKg(parsedWeightDisplay, unit) * 2) / 2))
      : 75;
  const parsedHeightCm = Number(heightInput);
  const safeHeightCm =
    Number.isFinite(parsedHeightCm) && parsedHeightCm > 0
      ? Math.max(130, Math.min(230, Math.round(parsedHeightCm)))
      : 175;
  const parsedAge = Number(ageInput);
  const safeAge =
    Number.isFinite(parsedAge) && parsedAge > 0
      ? Math.max(13, Math.min(99, Math.round(parsedAge)))
      : 25;

  const bmi = computeBMI(safeWeightKg, safeHeightCm);
  const autoBuild = classifyBodyBuild(bmi);
  const activeBuild: BodyBuild = selectedBuild ?? autoBuild;
  const ageBracket = getAgeBracket(safeAge);
  const heightBracket = getHeightBracket(safeHeightCm);
  const ranges = getBuildWeightRanges(safeHeightCm);

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    const minW = unit === 'kg' ? 30 : 65;
    const maxW = unit === 'kg' ? 250 : 550;
    if (!Number.isFinite(parsedWeightDisplay) || parsedWeightDisplay < minW || parsedWeightDisplay > maxW) {
      setErrorMsg(`Please enter a valid weight between ${minW} and ${maxW} ${unit.toUpperCase()}.`);
      return;
    }
    if (!Number.isFinite(parsedHeightCm) || parsedHeightCm < 130 || parsedHeightCm > 230) {
      setErrorMsg('Please enter a valid height between 130 and 230 cm.');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 13 || parsedAge > 99) {
      setErrorMsg('Please enter a valid age between 13 and 99 years.');
      return;
    }
    setErrorMsg(null);
    setSelectedBuild(autoBuild);
    setStep(2);
  };

  const handleConfirm = () => {
    const isManual = selectedBuild !== null && selectedBuild !== autoBuild;
    saveBodyProfile(
      {
        ...initial,
        bodyweightKg: safeWeightKg,
        heightCm: safeHeightCm,
        age: safeAge,
        override: isManual ? activeBuild : 'auto',
        lastUpdatedAt: new Date().toISOString().slice(0, 10),
      },
      true
    );
    markBodyProfileCompleted();
    onComplete();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Set up your body profile"
    >
      <div className="relative w-full max-w-3xl card-premium rounded-2xl border border-[var(--border-strong)] p-5 sm:p-7 space-y-6 my-auto shadow-2xl">
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--accent-text)]">
                GYM JOURNAL · Step {step} of 2
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none mt-0.5">
                {step === 1
                  ? 'Enter Your Body Stats'
                  : 'Choose Your Animated Build'}
              </h2>
            </div>
          </div>

          {canClose && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
              aria-label="Close setup"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Step Progress Strip */}
        <div className="grid grid-cols-2 gap-2">
          <div className="h-1.5 rounded-full bg-[var(--accent)]" />
          <div
            className={`h-1.5 rounded-full transition-colors duration-300 ${
              step === 2 ? 'bg-[var(--accent)]' : 'bg-[var(--bg-elevated)]'
            }`}
          />
        </div>

        {/* STEP 1: WEIGHT, HEIGHT & AGE */}
        {step === 1 && (
          <form onSubmit={handleNextStep} className="space-y-5">
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              We use your weight, height, and age to match your animated body build (Lean, Normal, Bulk, or Heavy) and calculate realistic strength standards for every exercise.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Weight */}
              <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2 focus-within:border-[var(--accent)] transition-colors">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <Scale className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  Weight ({unit.toUpperCase()})
                </span>
                <input
                  type="number"
                  step="0.5"
                  value={weightInput}
                  onChange={(e) => setWeightInput(e.target.value)}
                  required
                  className="w-full h-12 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-2xl font-bold tabular-nums focus:outline-none focus:border-[var(--accent)]"
                  placeholder={unit === 'kg' ? '75' : '165'}
                />
              </label>

              {/* Height */}
              <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2 focus-within:border-[var(--accent)] transition-colors">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <Ruler className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  Height (cm)
                </span>
                <input
                  type="number"
                  step="1"
                  value={heightInput}
                  onChange={(e) => setHeightInput(e.target.value)}
                  required
                  className="w-full h-12 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-2xl font-bold tabular-nums focus:outline-none focus:border-[var(--accent)]"
                  placeholder="175"
                />
              </label>

              {/* Age */}
              <label className="block rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4 space-y-2 focus-within:border-[var(--accent)] transition-colors">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)]">
                  <Calendar className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  Age (years)
                </span>
                <input
                  type="number"
                  step="1"
                  value={ageInput}
                  onChange={(e) => setAgeInput(e.target.value)}
                  required
                  className="w-full h-12 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-2xl font-bold tabular-nums focus:outline-none focus:border-[var(--accent)]"
                  placeholder="25"
                />
              </label>
            </div>

            {/* Live Stats Preview */}
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <BuildFigureSVG build={autoBuild} active compact />
                <div>
                  <p className="text-[11px] font-medium text-[var(--text-muted)]">
                    Suggested Build Match
                  </p>
                  <p
                    className="font-display text-2xl font-bold leading-none mt-0.5 uppercase"
                    style={{ color: BODY_BUILD_INFO[autoBuild].color }}
                  >
                    {BODY_BUILD_INFO[autoBuild].label}
                  </p>
                  <p className="text-[11px] text-[var(--text-secondary)] mt-1 font-mono-num">
                    BMI {bmi.toFixed(1)} · {formatHeightDual(safeHeightCm)}
                  </p>
                </div>
              </div>

              <div className="text-right text-xs space-y-1 font-mono-num">
                <p className="text-[var(--text-primary)] font-semibold">
                  {heightBracket.label} Frame · {ageBracket.label}
                </p>
                <p className="text-[var(--text-muted)]">
                  {ageBracket.rangeLabel} · Age Factor {Math.round(ageBracket.factor * 100)}%
                </p>
              </div>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs text-red-400 font-medium">
                {errorMsg}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
              >
                See My Animated Build
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}

        {/* STEP 2: ANIMATED MAN SELECTION (Lean / Normal / Bulk / Heavy) */}
        {step === 2 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <p className="text-[var(--text-secondary)]">
                Based on <strong className="font-mono-num text-[var(--text-primary)]">{weightInput} {unit.toUpperCase()}</strong>,{' '}
                <strong className="font-mono-num text-[var(--text-primary)]">{safeHeightCm} cm</strong>, and age{' '}
                <strong className="font-mono-num text-[var(--text-primary)]">{safeAge}</strong> (BMI{' '}
                <strong className="font-mono-num text-[var(--accent-text)]">{bmi.toFixed(1)}</strong>), you match{' '}
                <strong style={{ color: BODY_BUILD_INFO[autoBuild].color }}>
                  {BODY_BUILD_INFO[autoBuild].label}
                </strong>
                . Tap any animated man below to choose your frame.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {BODY_BUILD_ORDER.map((build) => {
                const meta = BODY_BUILD_INFO[build];
                const isSelected = activeBuild === build;
                const isSuggested = autoBuild === build;

                return (
                  <button
                    key={build}
                    type="button"
                    onClick={() => setSelectedBuild(build)}
                    className={`relative rounded-xl border p-3 flex flex-col items-center text-center gap-2 transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--bg-elevated)] shadow-lg'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]'
                    }`}
                    style={
                      isSelected
                        ? {
                            borderColor: meta.color,
                            boxShadow: `0 0 0 1.5px ${meta.color}65, 0 10px 26px -12px ${meta.color}70`,
                          }
                        : undefined
                    }
                  >
                    {isSelected && (
                      <span
                        className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center text-[var(--bg-canvas)]"
                        style={{ backgroundColor: meta.color }}
                      >
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}

                    <BuildFigureSVG
                      build={build}
                      active={isSelected}
                      sizeClass="w-full h-32 sm:h-36"
                    />

                    <div className="space-y-0.5 w-full">
                      <p
                        className="font-display text-lg font-bold tracking-wide uppercase leading-none"
                        style={{ color: meta.color }}
                      >
                        {meta.label}
                      </p>
                      <p className="text-[10px] font-mono-num text-[var(--text-muted)]">
                        {isSuggested ? 'Suggested Match' : meta.bmiRange}
                      </p>
                      <p className="text-[10px] font-mono-num text-[var(--text-secondary)]">
                        {ranges[build].label}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-xs text-[var(--text-secondary)] leading-relaxed">
              <strong style={{ color: BODY_BUILD_INFO[activeBuild].color }}>
                {BODY_BUILD_INFO[activeBuild].label} — {BODY_BUILD_INFO[activeBuild].tagline}:
              </strong>{' '}
              {BODY_BUILD_INFO[activeBuild].description}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-[var(--border-strong)] text-xs sm:text-sm font-medium text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Edit Stats
              </button>

              <button
                type="button"
                onClick={handleConfirm}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
              >
                <Check className="w-4 h-4" />
                Save & Enter Gym Journal
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
