import React from 'react';
import { Play } from 'lucide-react';
import { ExerciseGuide } from '../types/gym';

interface StepByStepGuideProps {
  guide: ExerciseGuide;
  activeStepIdx: number | null;
  onSelectStep: (idx: number, targetPhase: number) => void;
}

function phaseForStep(idx: number, total: number): {
  phase: number;
  label: string;
  breath: string;
} {
  if (total <= 1) return { phase: 0.5, label: 'Peak Hold', breath: 'Steady breath' };
  const ratio = idx / (total - 1);
  if (idx === 0) return { phase: 0, label: 'Start Pose', breath: 'Brace & inhale' };
  if (idx === total - 1) return { phase: 0.78, label: 'Controlled Return', breath: 'Exhale / Reset' };
  if (ratio <= 0.5) return { phase: 0.28, label: 'Drive Phase', breath: 'Steady tension' };
  return { phase: 0.5, label: 'Peak Squeeze', breath: 'Exhale strongly' };
}

export const StepByStepGuide: React.FC<StepByStepGuideProps> = ({
  guide,
  activeStepIdx,
  onSelectStep,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
          Step-by-Step Guide
        </h3>
        <span className="text-[11px] text-[var(--text-muted)]">
          Tap any step to preview its pose above
        </span>
      </div>

      <div className="space-y-2">
        {guide.instructions.map((text, idx) => {
          const meta = phaseForStep(idx, guide.instructions.length);
          const isActive = activeStepIdx === idx;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectStep(idx, meta.phase)}
              className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${
                isActive
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)]/55'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-elevated)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)]'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-lg font-mono-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                  isActive
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'bg-[var(--bg-surface)] border border-[var(--border-strong)] text-[var(--accent-text)]'
                }`}
              >
                {String(idx + 1).padStart(2, '0')}
              </span>

              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-[var(--accent-text)]">
                    {meta.label}
                  </span>
                  <span className="text-[10px] font-medium text-[var(--text-muted)]">
                    {meta.breath}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                  {text}
                </p>
              </div>

              <Play
                className={`w-3.5 h-3.5 shrink-0 mt-2 transition-opacity ${
                  isActive
                    ? 'text-[var(--accent-text)] opacity-100'
                    : 'text-[var(--text-muted)] opacity-45'
                }`}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
};
