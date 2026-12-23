import React, { useEffect } from 'react';
import { Trophy, X } from 'lucide-react';
import { PRBreakEvent, WeightUnit } from '../types/gym';
import { formatVolume, formatWeight } from '../utils/calculations';

interface PRToastProps {
  events: PRBreakEvent[];
  unit: WeightUnit;
  onDismiss: () => void;
  onViewRecords: () => void;
}

export const PRToast: React.FC<PRToastProps> = ({
  events,
  unit,
  onDismiss,
  onViewRecords,
}) => {
  useEffect(() => {
    if (events.length === 0) return;
    const timer = window.setTimeout(onDismiss, 7500);
    return () => window.clearTimeout(timer);
  }, [events, onDismiss]);

  if (events.length === 0) return null;

  const formatMetric = (ev: PRBreakEvent) => {
    if (ev.category === 'Max Reps') {
      return `${ev.newValue} reps${ev.previousValue != null ? ` (prev ${ev.previousValue})` : ''}`;
    }
    if (ev.category === 'Session Volume') {
      return `${formatVolume(ev.newValue, unit)}${
        ev.previousValue != null ? ` (prev ${formatVolume(ev.previousValue, unit)})` : ''
      }`;
    }
    return `${formatWeight(ev.newValue, unit)}${
      ev.previousValue != null ? ` (prev ${formatWeight(ev.previousValue, unit)})` : ''
    }`;
  };

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 w-[calc(100vw-2rem)] max-w-sm rounded-xl border border-[var(--accent)]/60 bg-[var(--bg-surface)] p-4 shadow-2xl animate-toast-in"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-[var(--accent)] text-[var(--accent-ink)] flex items-center justify-center shrink-0">
          <Trophy className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-xl font-bold tracking-tight text-[var(--accent-text)] leading-none">
              New Personal Record
            </p>
            <button
              type="button"
              onClick={onDismiss}
              className="p-1 -mr-1 -mt-1 rounded text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="mt-1 text-sm font-medium text-[var(--text-primary)] truncate">
            {events[0].exerciseName}
          </p>
          <ul className="mt-2 space-y-1 text-xs text-[var(--text-secondary)]">
            {events.map((ev) => (
              <li key={ev.id} className="flex items-center justify-between gap-2">
                <span>{ev.category}</span>
                <span className="font-mono-num text-[var(--text-primary)]">
                  {formatMetric(ev)}
                </span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => {
              onDismiss();
              onViewRecords();
            }}
            className="mt-3 text-xs font-semibold text-[var(--accent-text)] hover:underline cursor-pointer"
          >
            View all personal records
          </button>
        </div>
      </div>
    </div>
  );
};
