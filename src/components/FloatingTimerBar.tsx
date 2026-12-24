import React from 'react';
import { Pause, Play, Plus, Timer, CheckCircle2, X } from 'lucide-react';
import { useTimer } from './TimerProvider';
import { formatCountdown, formatStopwatch } from '../utils/calculations';

interface FloatingTimerBarProps {
  visible: boolean;
  onOpenTimer: () => void;
}

export const FloatingTimerBar: React.FC<FloatingTimerBarProps> = ({
  visible,
  onOpenTimer,
}) => {
  const {
    restStatus,
    restRemainingSeconds,
    restContextLabel,
    pauseRestTimer,
    resumeRestTimer,
    adjustRestTimer,
    dismissRestCompleted,
    stopwatchRunning,
    stopwatchSeconds,
  } = useTimer();

  const hasActive =
    restStatus === 'running' ||
    restStatus === 'paused' ||
    restStatus === 'completed' ||
    stopwatchRunning;

  if (!visible || !hasActive) return null;

  return (
    <div
      role="status"
      className="fixed bottom-17 lg:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[calc(100vw-1.5rem)] max-w-lg rounded-xl border border-[var(--accent)]/45 bg-[var(--bg-surface)]/95 backdrop-blur-md px-4 py-2.5 shadow-2xl flex items-center justify-between gap-3"
    >
      <button
        type="button"
        onClick={onOpenTimer}
        className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer group"
      >
        {restStatus === 'completed' ? (
          <CheckCircle2 className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
        ) : (
          <Timer className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
        )}

        <div className="min-w-0">
          {restStatus === 'completed' ? (
            <p className="text-xs font-bold text-[var(--accent-text)] truncate">
              REST COMPLETED{restContextLabel ? ` · ${restContextLabel}` : ''}
            </p>
          ) : restStatus === 'running' || restStatus === 'paused' ? (
            <p className="text-xs text-[var(--text-primary)] truncate">
              <span className="font-mono-num font-bold text-[var(--accent-text)] mr-1.5">
                {formatCountdown(restRemainingSeconds)}
              </span>
              <span className="text-[var(--text-muted)]">
                {restStatus === 'paused' ? 'Rest paused' : restContextLabel ?? 'Rest timer'}
              </span>
            </p>
          ) : (
            <p className="text-xs text-[var(--text-primary)] truncate">
              <span className="font-mono-num font-bold text-[var(--accent-text)] mr-1.5">
                {formatStopwatch(stopwatchSeconds)}
              </span>
              <span className="text-[var(--text-muted)]">Workout active</span>
            </p>
          )}
        </div>
      </button>

      <div className="flex items-center gap-1.5 shrink-0">
        {restStatus === 'running' && (
          <>
            <button
              type="button"
              onClick={() => adjustRestTimer(15)}
              className="inline-flex items-center gap-0.5 px-2 py-1 rounded-md border border-[var(--border-strong)] text-[11px] font-mono-num text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              aria-label="Add 15 seconds"
            >
              <Plus className="w-3 h-3" />
              15s
            </button>
            <button
              type="button"
              onClick={pauseRestTimer}
              className="p-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] cursor-pointer"
              aria-label="Pause rest timer"
            >
              <Pause className="w-3.5 h-3.5" />
            </button>
          </>
        )}
        {restStatus === 'paused' && (
          <button
            type="button"
            onClick={resumeRestTimer}
            className="p-1.5 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] cursor-pointer"
            aria-label="Resume rest timer"
          >
            <Play className="w-3.5 h-3.5" />
          </button>
        )}
        {restStatus === 'completed' && (
          <button
            type="button"
            onClick={dismissRestCompleted}
            className="p-1.5 rounded-md border border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Dismiss rest completed alert"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
