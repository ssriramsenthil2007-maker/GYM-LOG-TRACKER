import React, { useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Bell,
  Plus,
  Minus,
  CheckCircle2,
  Timer as TimerIcon,
} from 'lucide-react';
import { useTimer } from '../TimerProvider';
import { formatCountdown, formatStopwatch } from '../../utils/calculations';

const PRESETS = [30, 45, 60, 90, 120, 180];

export const TimerView: React.FC = () => {
  const {
    restDurationSeconds,
    restRemainingSeconds,
    restStatus,
    restContextLabel,
    setRestPreset,
    startRestTimer,
    pauseRestTimer,
    resumeRestTimer,
    resetRestTimer,
    adjustRestTimer,
    stopwatchSeconds,
    stopwatchRunning,
    startStopwatch,
    pauseStopwatch,
    resetStopwatch,
    soundEnabled,
    setSoundEnabled,
  } = useTimer();

  const [customMinutes, setCustomMinutes] = useState('1');
  const [customSeconds, setCustomSeconds] = useState('30');
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );

  const progress =
    restDurationSeconds > 0
      ? Math.max(0, Math.min(1, restRemainingSeconds / restDurationSeconds))
      : 0;

  const ringRadius = 112;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - progress);

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Math.max(0, parseInt(customMinutes, 10) || 0);
    const secs = Math.max(0, parseInt(customSeconds, 10) || 0);
    const total = mins * 60 + secs;
    if (total < 5) return;
    setRestPreset(total, null);
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const res = await Notification.requestPermission();
      setNotifPerm(res);
    } catch {
      // Ignore permission rejection
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Main Rest Timer Card */}
      <section className="xl:col-span-7 card-premium rounded-2xl p-6 sm:p-8 flex flex-col items-center">
        <div className="w-full flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
              Rest Timer
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              {restContextLabel
                ? `Active for ${restContextLabel} · timestamp-accurate`
                : 'Timestamp-accurate countdown works across tabs'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                soundEnabled
                  ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                  : 'border-[var(--border-strong)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              aria-label={soundEnabled ? 'Mute timer sound' : 'Enable timer sound'}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
            </button>

            {notifPerm === 'default' && (
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-strong)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] cursor-pointer"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Alerts</span>
              </button>
            )}
          </div>
        </div>

        {/* Circular Progress Ring */}
        <div
          className={`relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center ${
            restStatus === 'completed' ? 'card-glow-accent rounded-full' : ''
          }`}
        >
          <svg
            viewBox="0 0 260 260"
            className={`w-full h-full -rotate-90 ${
              restStatus === 'running' ? 'timer-ring-active' : ''
            }`}
          >
            <circle
              cx={130}
              cy={130}
              r={ringRadius}
              fill="none"
              stroke="var(--border-subtle)"
              strokeWidth={10}
            />
            <circle
              cx={130}
              cy={130}
              r={ringRadius}
              fill="none"
              stroke={restStatus === 'completed' ? 'var(--accent)' : 'var(--chart-line)'}
              strokeWidth={10}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              style={{ transition: 'stroke-dashoffset 150ms linear' }}
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6">
            {restStatus === 'completed' ? (
              <>
                <CheckCircle2 className="w-8 h-8 text-[var(--accent-text)] mb-1" />
                <span className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--accent-text)] leading-none">
                  REST COMPLETED
                </span>
                <span className="mt-2 text-xs text-[var(--text-secondary)]">
                  Ready for your next set
                </span>
              </>
            ) : (
              <>
                <span className="font-mono-num text-5xl sm:text-6xl font-semibold tracking-tight text-[var(--text-primary)] leading-none">
                  {formatCountdown(restRemainingSeconds)}
                </span>
                <span className="mt-2.5 text-xs font-medium text-[var(--text-muted)]">
                  {restStatus === 'running'
                    ? 'Resting...'
                    : restStatus === 'paused'
                    ? 'Paused'
                    : `Target ${formatCountdown(restDurationSeconds)}`}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Primary Controls */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => adjustRestTimer(-15)}
            className="inline-flex items-center gap-1 h-11 px-3.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-mono-num font-medium text-[var(--text-primary)] cursor-pointer"
            aria-label="Subtract 15 seconds"
          >
            <Minus className="w-4 h-4" />
            15s
          </button>

          {restStatus === 'running' ? (
            <button
              type="button"
              onClick={pauseRestTimer}
              className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
            >
              <Pause className="w-4 h-4" />
              Pause
            </button>
          ) : restStatus === 'paused' ? (
            <button
              type="button"
              onClick={resumeRestTimer}
              className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              Resume
            </button>
          ) : (
            <button
              type="button"
              onClick={() => startRestTimer(restDurationSeconds, restContextLabel)}
              className="inline-flex items-center gap-2 h-12 px-8 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold transition-colors cursor-pointer"
            >
              <Play className="w-4 h-4" />
              {restStatus === 'completed' ? 'Restart Rest' : 'Start Rest'}
            </button>
          )}

          <button
            type="button"
            onClick={() => adjustRestTimer(15)}
            className="inline-flex items-center gap-1 h-11 px-3.5 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-mono-num font-medium text-[var(--text-primary)] cursor-pointer"
            aria-label="Add 15 seconds"
          >
            <Plus className="w-4 h-4" />
            15s
          </button>

          <button
            type="button"
            onClick={resetRestTimer}
            className="inline-flex items-center gap-1.5 h-11 px-4 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Reset rest timer"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>

        {/* Quick Presets */}
        <div className="mt-7 w-full">
          <p className="text-xs font-medium text-[var(--text-muted)] mb-2.5 text-center">
            Quick Rest Presets
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {PRESETS.map((sec) => {
              const active = restDurationSeconds === sec && restStatus !== 'running';
              return (
                <button
                  key={sec}
                  type="button"
                  onClick={() => setRestPreset(sec, null)}
                  className={`py-2.5 px-2 rounded-lg text-xs font-mono-num font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                      : 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {sec}s
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Duration Form */}
        <form
          onSubmit={handleApplyCustom}
          className="mt-5 w-full pt-5 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-center gap-2.5 text-xs"
        >
          <span className="text-[var(--text-secondary)] font-medium">Custom duration:</span>
          <input
            type="number"
            min={0}
            max={59}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(e.target.value)}
            aria-label="Custom minutes"
            className="w-16 h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num text-center"
          />
          <span className="text-[var(--text-muted)]">min</span>
          <input
            type="number"
            min={0}
            max={59}
            value={customSeconds}
            onChange={(e) => setCustomSeconds(e.target.value)}
            aria-label="Custom seconds"
            className="w-16 h-9 px-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] font-mono-num text-center"
          />
          <span className="text-[var(--text-muted)]">sec</span>
          <button
            type="submit"
            className="h-9 px-4 rounded-lg border border-[var(--border-strong)] hover:border-[var(--accent)] hover:text-[var(--accent-text)] font-semibold text-[var(--text-primary)] cursor-pointer"
          >
            Set Timer
          </button>
        </form>
      </section>

      {/* Right Column: Workout Stopwatch + Tips */}
      <aside className="xl:col-span-5 space-y-5">
        <section className="card-premium rounded-2xl p-6 sm:p-7">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-lg bg-[var(--accent-soft)] text-[var(--accent-text)] flex items-center justify-center">
              <TimerIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
                Workout Stopwatch
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Auto-saved with your workout when logging
              </p>
            </div>
          </div>

          <div className="my-6 py-6 px-4 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-center">
            <p className="font-mono-num text-4xl sm:text-5xl font-semibold tracking-wider text-[var(--text-primary)] leading-none">
              {formatStopwatch(stopwatchSeconds)}
            </p>
            <p className="mt-2.5 text-xs text-[var(--text-muted)]">
              {stopwatchRunning
                ? 'Session timer running'
                : stopwatchSeconds > 0
                ? 'Paused — resume anytime'
                : 'Ready to track total session duration'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {stopwatchRunning ? (
              <button
                type="button"
                onClick={pauseStopwatch}
                className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold cursor-pointer"
              >
                <Pause className="w-4 h-4" />
                Pause
              </button>
            ) : (
              <button
                type="button"
                onClick={startStopwatch}
                className="flex-1 inline-flex items-center justify-center gap-2 h-11 px-5 rounded-xl bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-bold cursor-pointer"
              >
                <Play className="w-4 h-4" />
                {stopwatchSeconds > 0 ? 'Resume' : 'Start Session'}
              </button>
            )}
            <button
              type="button"
              onClick={resetStopwatch}
              className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>
        </section>

        <section className="card-premium rounded-2xl p-5 sm:p-6 space-y-3">
          <h3 className="font-display text-xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Recommended Rest Windows
          </h3>
          <dl className="divide-y divide-[var(--border-subtle)] text-xs sm:text-sm">
            {[
              { label: 'Heavy Compounds (Squat, Deadlift)', range: '120–180s' },
              { label: 'Main Presses & Rows', range: '90–120s' },
              { label: 'Hypertrophy Isolations', range: '60–75s' },
              { label: 'Calves, Forearms & Abs', range: '45–60s' },
            ].map((row) => (
              <div key={row.label} className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-[var(--text-secondary)]">{row.label}</dt>
                <dd className="font-mono-num font-semibold text-[var(--accent-text)] whitespace-nowrap">
                  {row.range}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </aside>
    </div>
  );
};
