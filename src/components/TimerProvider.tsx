import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  playRestCompleteAlert,
  sendBrowserNotification,
  unlockTimerAudio,
} from '../utils/sound';

export type RestTimerStatus = 'idle' | 'running' | 'paused' | 'completed';

interface TimerContextValue {
  // Rest Timer
  restDurationSeconds: number;
  restRemainingSeconds: number;
  restStatus: RestTimerStatus;
  restContextLabel: string | null;
  setRestPreset: (seconds: number, label?: string | null) => void;
  startRestTimer: (seconds?: number, label?: string | null) => void;
  pauseRestTimer: () => void;
  resumeRestTimer: () => void;
  resetRestTimer: () => void;
  adjustRestTimer: (deltaSeconds: number) => void;
  dismissRestCompleted: () => void;

  // Workout Stopwatch
  stopwatchSeconds: number;
  stopwatchRunning: boolean;
  startStopwatch: () => void;
  pauseStopwatch: () => void;
  resumeStopwatch: () => void;
  resetStopwatch: () => void;

  // Sound toggle
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
}

const TimerContext = createContext<TimerContextValue | null>(null);

interface TimerProviderProps {
  defaultRestSeconds: number;
  soundEnabled: boolean;
  onSoundEnabledChange: (enabled: boolean) => void;
  children: React.ReactNode;
}

export const TimerProvider: React.FC<TimerProviderProps> = ({
  defaultRestSeconds,
  soundEnabled,
  onSoundEnabledChange,
  children,
}) => {
  // Rest Timer state backed by absolute timestamps (immune to tab throttling)
  const [restDurationSeconds, setRestDurationSeconds] = useState<number>(defaultRestSeconds);
  const [restRemainingMs, setRestRemainingMs] = useState<number>(defaultRestSeconds * 1000);
  const [restStatus, setRestStatus] = useState<RestTimerStatus>('idle');
  const [restContextLabel, setRestContextLabel] = useState<string | null>(null);
  const restEndTimeRef = useRef<number | null>(null);
  const completedAlertFiredRef = useRef<boolean>(false);

  // Workout Stopwatch state backed by absolute timestamps
  const [stopwatchMs, setStopwatchMs] = useState<number>(0);
  const [stopwatchRunning, setStopwatchRunning] = useState<boolean>(false);
  const swStartedAtRef = useRef<number | null>(null);
  const swAccumulatedRef = useRef<number>(0);

  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const contextLabelRef = useRef(restContextLabel);
  useEffect(() => {
    contextLabelRef.current = restContextLabel;
  }, [restContextLabel]);

  // Keep idle rest duration aligned when user updates global setting
  useEffect(() => {
    if (restStatus === 'idle') {
      setRestDurationSeconds(defaultRestSeconds);
      setRestRemainingMs(defaultRestSeconds * 1000);
    }
  }, [defaultRestSeconds, restStatus]);

  const triggerRestComplete = useCallback(() => {
    if (completedAlertFiredRef.current) return;
    completedAlertFiredRef.current = true;
    restEndTimeRef.current = null;
    setRestRemainingMs(0);
    setRestStatus('completed');

    if (soundEnabledRef.current) {
      playRestCompleteAlert();
    }
    const detail = contextLabelRef.current
      ? `Rest finished for ${contextLabelRef.current}. Time for your next set.`
      : 'Your rest period is over. Begin your next set.';
    sendBrowserNotification('REST COMPLETED — GYM JOURNAL', detail);
  }, []);

  // Unified high-accuracy tick driven by Date.now()
  const syncNow = useCallback(() => {
    const now = Date.now();
    if (restEndTimeRef.current !== null) {
      const rem = restEndTimeRef.current - now;
      if (rem <= 0) {
        triggerRestComplete();
      } else {
        setRestRemainingMs(rem);
      }
    }
    if (swStartedAtRef.current !== null) {
      setStopwatchMs(swAccumulatedRef.current + (now - swStartedAtRef.current));
    }
  }, [triggerRestComplete]);

  useEffect(() => {
    if (restStatus !== 'running' && !stopwatchRunning) return;
    const id = window.setInterval(syncNow, 150);
    return () => window.clearInterval(id);
  }, [restStatus, stopwatchRunning, syncNow]);

  // Immediately re-sync accurate timestamps when tab returns to foreground
  useEffect(() => {
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        syncNow();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [syncNow]);

  const setRestPreset = useCallback((seconds: number, label?: string | null) => {
    const safe = Math.max(5, Math.min(3600, Math.round(seconds)));
    restEndTimeRef.current = null;
    completedAlertFiredRef.current = false;
    setRestDurationSeconds(safe);
    setRestRemainingMs(safe * 1000);
    setRestStatus('idle');
    if (label !== undefined) setRestContextLabel(label);
  }, []);

  const startRestTimer = useCallback(
    (seconds?: number, label?: string | null) => {
      unlockTimerAudio();
      const targetSec = Math.max(
        5,
        Math.min(3600, Math.round(seconds ?? restDurationSeconds))
      );
      completedAlertFiredRef.current = false;
      setRestDurationSeconds(targetSec);
      setRestRemainingMs(targetSec * 1000);
      restEndTimeRef.current = Date.now() + targetSec * 1000;
      setRestStatus('running');
      if (label !== undefined) setRestContextLabel(label);
    },
    [restDurationSeconds]
  );

  const pauseRestTimer = useCallback(() => {
    if (restEndTimeRef.current === null) return;
    const rem = Math.max(0, restEndTimeRef.current - Date.now());
    restEndTimeRef.current = null;
    setRestRemainingMs(rem);
    setRestStatus('paused');
  }, []);

  const resumeRestTimer = useCallback(() => {
    if (restStatus !== 'paused' || restRemainingMs <= 0) return;
    unlockTimerAudio();
    completedAlertFiredRef.current = false;
    restEndTimeRef.current = Date.now() + restRemainingMs;
    setRestStatus('running');
  }, [restStatus, restRemainingMs]);

  const resetRestTimer = useCallback(() => {
    restEndTimeRef.current = null;
    completedAlertFiredRef.current = false;
    setRestRemainingMs(restDurationSeconds * 1000);
    setRestStatus('idle');
  }, [restDurationSeconds]);

  const adjustRestTimer = useCallback(
    (deltaSeconds: number) => {
      const deltaMs = deltaSeconds * 1000;
      if (restStatus === 'running' && restEndTimeRef.current !== null) {
        const nextEnd = Math.max(Date.now() + 1000, restEndTimeRef.current + deltaMs);
        restEndTimeRef.current = nextEnd;
        const nextRem = nextEnd - Date.now();
        setRestRemainingMs(nextRem);
        setRestDurationSeconds((prev) => Math.max(Math.ceil(nextRem / 1000), prev));
      } else {
        const nextRem = Math.max(5000, Math.min(3600000, restRemainingMs + deltaMs));
        setRestRemainingMs(nextRem);
        setRestDurationSeconds(Math.round(nextRem / 1000));
        if (restStatus === 'completed') {
          setRestStatus('paused');
        }
      }
    },
    [restStatus, restRemainingMs]
  );

  const dismissRestCompleted = useCallback(() => {
    completedAlertFiredRef.current = false;
    setRestRemainingMs(restDurationSeconds * 1000);
    setRestStatus('idle');
  }, [restDurationSeconds]);

  // Stopwatch controls
  const startStopwatch = useCallback(() => {
    unlockTimerAudio();
    if (swStartedAtRef.current !== null) return;
    swStartedAtRef.current = Date.now();
    setStopwatchRunning(true);
  }, []);

  const pauseStopwatch = useCallback(() => {
    if (swStartedAtRef.current === null) return;
    swAccumulatedRef.current += Date.now() - swStartedAtRef.current;
    swStartedAtRef.current = null;
    setStopwatchMs(swAccumulatedRef.current);
    setStopwatchRunning(false);
  }, []);

  const resumeStopwatch = useCallback(() => {
    startStopwatch();
  }, [startStopwatch]);

  const resetStopwatch = useCallback(() => {
    swStartedAtRef.current = null;
    swAccumulatedRef.current = 0;
    setStopwatchMs(0);
    setStopwatchRunning(false);
  }, []);

  return (
    <TimerContext.Provider
      value={{
        restDurationSeconds,
        restRemainingSeconds: restRemainingMs / 1000,
        restStatus,
        restContextLabel,
        setRestPreset,
        startRestTimer,
        pauseRestTimer,
        resumeRestTimer,
        resetRestTimer,
        adjustRestTimer,
        dismissRestCompleted,
        stopwatchSeconds: stopwatchMs / 1000,
        stopwatchRunning,
        startStopwatch,
        pauseStopwatch,
        resumeStopwatch,
        resetStopwatch,
        soundEnabled,
        setSoundEnabled: onSoundEnabledChange,
      }}
    >
      {children}
    </TimerContext.Provider>
  );
};

export function useTimer(): TimerContextValue {
  const ctx = useContext(TimerContext);
  if (!ctx) {
    throw new Error('useTimer must be used within a TimerProvider');
  }
  return ctx;
}
