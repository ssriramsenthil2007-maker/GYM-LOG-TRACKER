import {
  Exercise,
  ExercisePR,
  PRBreakEvent,
  PredictionAction,
  PredictionResult,
  StrengthLevelInfo,
  TrendDirection,
  WeightUnit,
  WorkoutLog,
  WorkoutSet,
} from '../types/gym';

export const KG_TO_LBS = 2.2046226218;

export function kgToDisplay(kg: number, unit: WeightUnit): number {
  if (unit === 'kg') return Math.round(kg * 100) / 100;
  return Math.round(kg * KG_TO_LBS * 10) / 10;
}

export function displayToKg(val: number, unit: WeightUnit): number {
  if (unit === 'kg') return Math.round(val * 100) / 100;
  return Math.round((val / KG_TO_LBS) * 100) / 100;
}

export function formatWeightValue(val: number): string {
  if (!Number.isFinite(val)) return '0';
  const rounded = Math.round(val * 100) / 100;
  if (Number.isInteger(rounded)) return rounded.toLocaleString();
  return Number(rounded.toFixed(1)).toLocaleString(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });
}

export function formatWeight(kg: number, unit: WeightUnit): string {
  const val = kgToDisplay(kg, unit);
  return `${formatWeightValue(val)} ${unit.toUpperCase()}`;
}

export function formatVolume(volumeKg: number, unit: WeightUnit): string {
  const val = Math.round(kgToDisplay(volumeKg, unit));
  return `${val.toLocaleString()} ${unit.toUpperCase()}`;
}

export function roundToPlate(kg: number, unit: WeightUnit, stepKg: number): number {
  if (unit === 'kg') {
    const step = stepKg <= 1.25 ? 1.25 : 2.5;
    return Math.round(kg / step) * step;
  }
  const lbs = kg * KG_TO_LBS;
  const stepLbs = stepKg >= 5 ? 5 : 2.5;
  const roundedLbs = Math.round(lbs / stepLbs) * stepLbs;
  return Math.round((roundedLbs / KG_TO_LBS) * 100) / 100;
}

/** Epley formula for estimated 1-Rep Max. */
export function estimateE1RM(weightKg: number, reps: number): number {
  if (weightKg <= 0 || reps <= 0) return 0;
  if (reps === 1) return Math.round(weightKg * 100) / 100;
  return Math.round(weightKg * (1 + reps / 30) * 100) / 100;
}

export function getWorkoutVolumeKg(sets: WorkoutSet[]): number {
  return Math.round(
    sets.reduce((acc, s) => acc + Math.max(0, s.weightKg) * Math.max(0, s.reps), 0) * 100
  ) / 100;
}

export function getWorkoutTotalReps(sets: WorkoutSet[]): number {
  return sets.reduce((acc, s) => acc + Math.max(0, s.reps), 0);
}

export function getBestSet(sets: WorkoutSet[]): WorkoutSet | null {
  if (sets.length === 0) return null;
  return sets.reduce((best, cur) => {
    const bestScore = estimateE1RM(best.weightKg, best.reps);
    const curScore = estimateE1RM(cur.weightKg, cur.reps);
    if (curScore > bestScore) return cur;
    if (curScore === bestScore && cur.weightKg > best.weightKg) return cur;
    return best;
  }, sets[0]);
}

export function getTopWeightSet(sets: WorkoutSet[]): WorkoutSet | null {
  if (sets.length === 0) return null;
  return sets.reduce((best, cur) => {
    if (cur.weightKg > best.weightKg) return cur;
    if (cur.weightKg === best.weightKg && cur.reps > best.reps) return cur;
    return best;
  }, sets[0]);
}

// -----------------------------------------------------------------------------
// Date & ISO Week Helpers (Monday–Sunday)
// -----------------------------------------------------------------------------

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseLocalDate(isoDate: string): Date {
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toLocalISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Returns Monday YYYY-MM-DD of the week containing isoDate. */
export function getWeekStartISO(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  const day = dt.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  dt.setDate(dt.getDate() + diff);
  return toLocalISO(dt);
}

export function getWeekEndISO(weekStartISO: string): string {
  const dt = parseLocalDate(weekStartISO);
  dt.setDate(dt.getDate() + 6);
  return toLocalISO(dt);
}

export function addWeeksISO(weekStartISO: string, deltaWeeks: number): string {
  const dt = parseLocalDate(weekStartISO);
  dt.setDate(dt.getDate() + deltaWeeks * 7);
  return toLocalISO(dt);
}

export function formatShortDate(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  return dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatFullDate(isoDate: string): string {
  const dt = parseLocalDate(isoDate);
  return dt.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatWeekRange(weekStartISO: string): string {
  const start = parseLocalDate(weekStartISO);
  const end = parseLocalDate(getWeekEndISO(weekStartISO));
  const sameMonth = start.getMonth() === end.getMonth();
  const startLabel = start.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
  const endLabel = end.toLocaleDateString(undefined, {
    month: sameMonth ? undefined : 'short',
    day: 'numeric',
    year: 'numeric',
  });
  return `${startLabel} – ${endLabel}`;
}

export function getMonthKey(isoDate: string): string {
  return isoDate.slice(0, 7); // YYYY-MM
}

export function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, 1);
  return dt.toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
}

/** Count distinct workout days (sessions) across logs. */
export function countWorkoutSessions(workouts: WorkoutLog[]): number {
  const uniqueDates = new Set(workouts.map((w) => w.date));
  return uniqueDates.size;
}

/** Format seconds as HH:MM:SS for the workout stopwatch. */
export function formatStopwatch(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(
    secs
  ).padStart(2, '0')}`;
}

/** Format seconds as MM:SS (or H:MM:SS if >= 1 hour) for rest countdown. */
export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.ceil(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/** Human-readable saved workout duration string. */
export function formatDuration(totalSeconds: number | undefined): string {
  if (!totalSeconds || totalSeconds <= 0) return '';
  const safe = Math.floor(totalSeconds);
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

/** Calculates current consecutive-day workout streak (active if last log is today or yesterday). */
export function calculateWorkoutStreak(workouts: WorkoutLog[]): number {
  if (workouts.length === 0) return 0;
  const uniqueDates = Array.from(new Set(workouts.map((w) => w.date))).sort((a, b) =>
    b.localeCompare(a)
  );
  const today = getTodayISO();
  const yesterdayDt = parseLocalDate(today);
  yesterdayDt.setDate(yesterdayDt.getDate() - 1);
  const yesterday = toLocalISO(yesterdayDt);

  const latest = uniqueDates[0];
  if (latest !== today && latest !== yesterday) return 0;

  let streak = 1;
  let cursor = parseLocalDate(latest);
  for (let i = 1; i < uniqueDates.length; i++) {
    cursor.setDate(cursor.getDate() - 1);
    const expected = toLocalISO(cursor);
    if (uniqueDates[i] === expected) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

// -----------------------------------------------------------------------------
// Strength Level & Score (Transparently computed from actual logged history)
// -----------------------------------------------------------------------------

export function calculateStrengthLevel(workouts: WorkoutLog[]): StrengthLevelInfo {
  let totalVolKg = 0;
  let totalReps = 0;
  let bestLiftKg = 0;
  let validEntryCount = 0;

  for (const w of workouts) {
    let hasValid = false;
    for (const s of w.sets) {
      if (s.reps > 0 && s.completed !== false) {
        hasValid = true;
        totalReps += s.reps;
        if (s.weightKg > 0) {
          totalVolKg += s.weightKg * s.reps;
          if (s.weightKg > bestLiftKg) bestLiftKg = s.weightKg;
        }
      }
    }
    if (hasValid) validEntryCount += 1;
  }

  const roundedVol = Math.round(totalVolKg);
  const roundedBest = Math.round(bestLiftKg * 10) / 10;

  // Transparent composite score (0–100) reflecting real weight lifted, total reps, and heaviest lift
  const volumePts = Math.min(45, (roundedVol / 250000) * 45);
  const repsPts = Math.min(25, (totalReps / 5000) * 25);
  const peakLiftPts = Math.min(30, (roundedBest / 140) * 30);
  const score =
    totalReps === 0 && roundedVol === 0
      ? 0
      : Math.min(100, Math.round(volumePts + repsPts + peakLiftPts));

  if (totalReps === 0 && roundedVol === 0) {
    return {
      level: 'Unranked',
      tier: 0,
      totalWorkouts: 0,
      nextMilestoneWorkouts: null,
      progressPercent: 0,
      summary: 'Log your first weighted set and reps to establish your rank.',
      score: 0,
    };
  }

  const tiers = [
    { level: 'Novice', tier: 1, minVol: 0, nextVol: 5000, nextLabel: 'Foundation' },
    { level: 'Foundation', tier: 2, minVol: 5000, nextVol: 20000, nextLabel: 'Consistent' },
    { level: 'Consistent', tier: 3, minVol: 20000, nextVol: 50000, nextLabel: 'Intermediate' },
    { level: 'Intermediate', tier: 4, minVol: 50000, nextVol: 100000, nextLabel: 'Advanced' },
    { level: 'Advanced', tier: 5, minVol: 100000, nextVol: 200000, nextLabel: 'Dedicated' },
    { level: 'Dedicated', tier: 6, minVol: 200000, nextVol: null, nextLabel: null },
  ];

  let current = tiers[0];
  for (let i = tiers.length - 1; i >= 0; i--) {
    if (roundedVol >= tiers[i].minVol) {
      current = tiers[i];
      break;
    }
  }

  if (current.nextVol === null) {
    return {
      level: current.level,
      tier: current.tier,
      totalWorkouts: validEntryCount,
      nextMilestoneWorkouts: null,
      progressPercent: 100,
      summary: `${roundedVol.toLocaleString()} kg lifted · ${totalReps.toLocaleString()} reps · ${roundedBest} kg best lift.`,
      score,
    };
  }

  const span = current.nextVol - current.minVol;
  const pct = Math.min(99, Math.max(0, Math.round(((roundedVol - current.minVol) / span) * 100)));
  const remaining = Math.max(0, current.nextVol - roundedVol);

  return {
    level: current.level,
    tier: current.tier,
    totalWorkouts: validEntryCount,
    nextMilestoneWorkouts: null,
    progressPercent: pct,
    summary: `${remaining.toLocaleString()} kg more volume to reach ${current.nextLabel} (${totalReps.toLocaleString()} reps · ${roundedBest} kg best lift).`,
    score,
  };
}

// -----------------------------------------------------------------------------
// Personal Records Calculation & PR Break Detection
// -----------------------------------------------------------------------------

export function calculatePersonalRecords(workouts: WorkoutLog[]): ExercisePR[] {
  const byExercise = new Map<string, WorkoutLog[]>();
  for (const w of workouts) {
    const list = byExercise.get(w.exerciseId) ?? [];
    list.push(w);
    byExercise.set(w.exerciseId, list);
  }

  const results: ExercisePR[] = [];

  for (const [exerciseId, logs] of byExercise.entries()) {
    const sorted = [...logs].sort((a, b) =>
      a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date)
    );
    const latest = sorted[sorted.length - 1];

    let maxWeight: ExercisePR['maxWeight'] | null = null;
    let maxReps: ExercisePR['maxReps'] | null = null;
    let bestE1RM: ExercisePR['bestE1RM'] | null = null;
    let maxSessionVolume: ExercisePR['maxSessionVolume'] | null = null;

    for (const log of sorted) {
      const vol = getWorkoutVolumeKg(log.sets);
      if (!maxSessionVolume || vol > maxSessionVolume.value) {
        maxSessionVolume = { value: vol, date: log.date, workoutId: log.id };
      }

      for (const s of log.sets) {
        const e1rm = estimateE1RM(s.weightKg, s.reps);

        if (
          !maxWeight ||
          s.weightKg > maxWeight.value ||
          (s.weightKg === maxWeight.value && s.reps > (maxWeight.reps ?? 0))
        ) {
          maxWeight = {
            value: s.weightKg,
            reps: s.reps,
            weightKg: s.weightKg,
            date: log.date,
            workoutId: log.id,
          };
        }

        if (
          !maxReps ||
          s.reps > maxReps.value ||
          (s.reps === maxReps.value && s.weightKg > (maxReps.weightKg ?? 0))
        ) {
          maxReps = {
            value: s.reps,
            reps: s.reps,
            weightKg: s.weightKg,
            date: log.date,
            workoutId: log.id,
          };
        }

        if (!bestE1RM || e1rm > bestE1RM.value) {
          bestE1RM = {
            value: e1rm,
            reps: s.reps,
            weightKg: s.weightKg,
            date: log.date,
            workoutId: log.id,
          };
        }
      }
    }

    if (maxWeight && maxReps && bestE1RM && maxSessionVolume) {
      results.push({
        exerciseId,
        exerciseName: latest.exerciseName,
        muscleGroup: latest.muscleGroup,
        totalSessions: sorted.length,
        maxWeight,
        maxReps,
        bestE1RM,
        maxSessionVolume,
      });
    }
  }

  return results.sort((a, b) => a.exerciseName.localeCompare(b.exerciseName));
}

export function detectBrokenPRs(
  newLog: WorkoutLog,
  previousWorkouts: WorkoutLog[]
): PRBreakEvent[] {
  const existingForExercise = previousWorkouts.filter(
    (w) => w.exerciseId === newLog.exerciseId && w.id !== newLog.id
  );
  // Require at least 1 prior workout for the congratulatory "New PR" alert so
  // the very first log establishes a baseline instead of firing 4 alerts at once.
  if (existingForExercise.length === 0) return [];

  const prevPR = calculatePersonalRecords(existingForExercise)[0];
  if (!prevPR) return [];

  const events: PRBreakEvent[] = [];
  const topSet = getTopWeightSet(newLog.sets);
  const maxRepSet = newLog.sets.reduce<WorkoutSet | null>(
    (best, cur) =>
      !best || cur.reps > best.reps || (cur.reps === best.reps && cur.weightKg > best.weightKg)
        ? cur
        : best,
    null
  );
  const bestSet = getBestSet(newLog.sets);
  const newVolume = getWorkoutVolumeKg(newLog.sets);

  if (topSet && topSet.weightKg > prevPR.maxWeight.value) {
    events.push({
      id: `pr-w-${newLog.id}`,
      exerciseName: newLog.exerciseName,
      category: 'Max Weight',
      previousValue: prevPR.maxWeight.value,
      newValue: topSet.weightKg,
      reps: topSet.reps,
      weightKg: topSet.weightKg,
      date: newLog.date,
    });
  }

  if (bestSet) {
    const newE1rm = estimateE1RM(bestSet.weightKg, bestSet.reps);
    if (newE1rm > prevPR.bestE1RM.value + 0.05) {
      events.push({
        id: `pr-e1rm-${newLog.id}`,
        exerciseName: newLog.exerciseName,
        category: 'Est. 1RM',
        previousValue: prevPR.bestE1RM.value,
        newValue: newE1rm,
        reps: bestSet.reps,
        weightKg: bestSet.weightKg,
        date: newLog.date,
      });
    }
  }

  if (maxRepSet && maxRepSet.reps > prevPR.maxReps.value) {
    events.push({
      id: `pr-reps-${newLog.id}`,
      exerciseName: newLog.exerciseName,
      category: 'Max Reps',
      previousValue: prevPR.maxReps.value,
      newValue: maxRepSet.reps,
      reps: maxRepSet.reps,
      weightKg: maxRepSet.weightKg,
      date: newLog.date,
    });
  }

  if (newVolume > prevPR.maxSessionVolume.value + 0.5) {
    events.push({
      id: `pr-vol-${newLog.id}`,
      exerciseName: newLog.exerciseName,
      category: 'Session Volume',
      previousValue: prevPR.maxSessionVolume.value,
      newValue: newVolume,
      date: newLog.date,
    });
  }

  return events;
}

// -----------------------------------------------------------------------------
// Smart Next Week Aim Prediction Engine (Rule-Based Progressive Overload)
// -----------------------------------------------------------------------------

function getWeightIncrementKg(exercise: Exercise | undefined): number {
  if (!exercise) return 2.5;
  if (exercise.muscleGroup === 'Legs' && exercise.isCompound) return 5;
  if (exercise.muscleGroup === 'Back' && exercise.isCompound) return 2.5;
  if (exercise.isCompound) return 2.5;
  return 1.25;
}

export function generatePredictions(
  workouts: WorkoutLog[],
  exercises: Exercise[],
  unit: WeightUnit
): PredictionResult[] {
  const exerciseMap = new Map(exercises.map((e) => [e.id, e]));
  const byExercise = new Map<string, WorkoutLog[]>();

  for (const w of workouts) {
    const list = byExercise.get(w.exerciseId) ?? [];
    list.push(w);
    byExercise.set(w.exerciseId, list);
  }

  const results: PredictionResult[] = [];

  for (const [exerciseId, logs] of byExercise.entries()) {
    const sorted = [...logs].sort((a, b) =>
      a.date === b.date ? a.createdAt.localeCompare(b.createdAt) : a.date.localeCompare(b.date)
    );

    const exercise = exerciseMap.get(exerciseId);
    const latest = sorted[sorted.length - 1];
    const recentLogs = sorted.slice(-4); // Last 4 sessions (approx 3–4 weeks)
    const distinctWeeks = new Set(recentLogs.map((l) => getWeekStartISO(l.date))).size;

    const latestTop = getTopWeightSet(latest.sets);
    const latestBest = getBestSet(latest.sets);
    if (!latestTop || !latestBest) continue;

    const currentWeightKg = latestTop.weightKg;
    const currentSets = latest.sets.length;
    const currentAvgReps = Math.round(
      latest.sets.reduce((sum, s) => sum + s.reps, 0) / Math.max(1, latest.sets.length)
    );
    const currentFirstSetReps = latest.sets[0]?.reps ?? currentAvgReps;
    const currentLastSetReps = latest.sets[latest.sets.length - 1]?.reps ?? currentAvgReps;
    const repDropOff = Math.max(0, currentFirstSetReps - currentLastSetReps);
    const allSetsAtSameTopWeight = latest.sets.every(
      (s) => Math.abs(s.weightKg - currentWeightKg) < 0.05
    );
    const allSetsClean = repDropOff <= 1;
    const currentE1RM = estimateE1RM(latestBest.weightKg, latestBest.reps);
    const currentVolumeKg = getWorkoutVolumeKg(latest.sets);

    const repRange = exercise?.defaultRepRange ?? (exercise?.isCompound ? [6, 10] : [8, 12]);
    const [minReps, maxReps] = repRange;
    const incrementKg = getWeightIncrementKg(exercise);

    // Trend calculation over last 3-4 sessions using best e1RM
    const e1rms = recentLogs.map((log) => {
      const b = getBestSet(log.sets);
      return b ? estimateE1RM(b.weightKg, b.reps) : 0;
    });

    let trend: TrendDirection = 'new';
    let trendLabel = 'Building Baseline';
    let e1rmDeltaPct = 0;

    if (e1rms.length >= 2) {
      const first = e1rms[0];
      const last = e1rms[e1rms.length - 1];
      e1rmDeltaPct = first > 0 ? ((last - first) / first) * 100 : 0;
      const prev = e1rms[e1rms.length - 2];
      const lastStepPct = prev > 0 ? ((last - prev) / prev) * 100 : 0;

      if (lastStepPct < -3 || e1rmDeltaPct < -4) {
        trend = 'declining';
        trendLabel = 'Declining';
      } else if (e1rmDeltaPct >= 1.5 || lastStepPct >= 1.5) {
        trend = 'improving';
        trendLabel = 'Improving';
      } else {
        trend = 'steady';
        trendLabel = 'Steady / Plateau';
      }
    }

    // Check if weight was already increased in the very latest session
    const prevLog = sorted.length >= 2 ? sorted[sorted.length - 2] : null;
    const prevTop = prevLog ? getTopWeightSet(prevLog.sets) : null;
    const justIncreasedWeight = Boolean(
      prevTop && currentWeightKg > prevTop.weightKg + 0.25
    );

    const isBodyweight = currentWeightKg === 0;
    const effort = latest.effort;

    let action: PredictionAction = 'maintain';
    let actionLabel = 'Maintain Load';
    let suggestedWeightKg = currentWeightKg;
    let suggestedSets = currentSets;
    let suggestedReps = currentAvgReps;
    let reason = '';
    let confidence: 'High' | 'Moderate' | 'Low' =
      sorted.length >= 3 ? 'High' : sorted.length === 2 ? 'Moderate' : 'Low';

    // Rule 1: Declining performance -> Review recovery and maintain or slightly reduce load
    if (trend === 'declining') {
      action = 'deload';
      actionLabel = 'Recover & Reduce Load';
      if (isBodyweight) {
        suggestedWeightKg = 0;
        suggestedReps = Math.max(1, currentAvgReps - 1);
        reason = `Recent performance dipped by ${Math.abs(e1rmDeltaPct).toFixed(
          1
        )}% compared with earlier sessions. Focus on sleep, nutrition, and controlled technique before pushing reps again.`;
      } else {
        const dropPct = e1rmDeltaPct < -7 ? 0.9 : 0.95;
        suggestedWeightKg = Math.max(
          0,
          roundToPlate(currentWeightKg * dropPct, unit, incrementKg)
        );
        // Ensure we don't accidentally round back up to same weight when trying to deload
        if (suggestedWeightKg >= currentWeightKg && currentWeightKg > incrementKg) {
          suggestedWeightKg = Math.max(0, currentWeightKg - incrementKg);
        }
        suggestedReps = Math.max(minReps, Math.min(maxReps, currentAvgReps));
        reason = `Your estimated 1RM dropped ${Math.abs(e1rmDeltaPct).toFixed(
          1
        )}% over recent sessions (${formatWeight(
          e1rms[0],
          unit
        )} to ${formatWeight(currentE1RM, unit)}). Review recovery, sleep, and rest periods, then rebuild with a slightly lighter load.`;
      }
    }
    // Rule 2: Struggling across sets (big rep drop-off or marked Hard)
    else if (repDropOff >= 3 || effort === 'hard') {
      action = 'maintain';
      actionLabel = 'Maintain & Stabilize';
      suggestedWeightKg = currentWeightKg;
      suggestedReps = Math.min(maxReps, Math.max(currentAvgReps, minReps));
      reason =
        effort === 'hard'
          ? `Your last session at ${formatWeight(
              currentWeightKg,
              unit
            )} felt hard. Stay at this weight next week until every set feels controlled with clean form.`
          : `Reps dropped from ${currentFirstSetReps} on Set 1 to ${currentLastSetReps} on Set ${currentSets}. Keep ${formatWeight(
              currentWeightKg,
              unit
            )} and aim to match ${suggestedReps} reps evenly across all ${suggestedSets} sets before adding weight.`;
    }
    // Rule 3: Just increased weight last session — consolidate before jumping again!
    else if (justIncreasedWeight && currentAvgReps < maxReps) {
      action = 'add_reps';
      actionLabel = 'Consolidate & Add Reps';
      suggestedWeightKg = currentWeightKg;
      suggestedReps = Math.min(maxReps, currentAvgReps + 1);
      reason = `You increased load last session from ${formatWeight(
        prevTop!.weightKg,
        unit
      )} to ${formatWeight(
        currentWeightKg,
        unit
      )}. Avoid jumping weight every single week — stay here and add 1 rep per set to lock in the gain.`;
    }
    // Rule 4: Single session baseline
    else if (sorted.length === 1 && currentAvgReps < maxReps) {
      action = 'build_baseline';
      actionLabel = 'Build Baseline';
      suggestedWeightKg = currentWeightKg;
      suggestedReps = Math.min(maxReps, currentAvgReps + 1);
      reason = `Only 1 session logged so far (${formatWeight(
        currentWeightKg,
        unit
      )} × ${currentAvgReps} avg reps). Repeat this weight and add 1 clean rep to establish a reliable progression baseline.`;
    }
    // Rule 5: All sets completed cleanly at top of rep range -> Small realistic weight bump!
    else if (
      allSetsAtSameTopWeight &&
      allSetsClean &&
      currentAvgReps >= maxReps &&
      !isBodyweight &&
      sorted.length >= 2
    ) {
      action = 'increase_weight';
      actionLabel = 'Increase Weight';
      const bumped = roundToPlate(currentWeightKg + incrementKg, unit, incrementKg);
      suggestedWeightKg =
        bumped > currentWeightKg ? bumped : currentWeightKg + incrementKg;
      suggestedReps = Math.max(minReps, maxReps - 2);
      reason = `You completed ${currentSets} consistent sets averaging ${currentAvgReps} reps at ${formatWeight(
        currentWeightKg,
        unit
      )} with minimal drop-off. Step up by ${formatWeight(
        suggestedWeightKg - currentWeightKg,
        unit
      )} and reset target reps to ${suggestedReps}.`;
    }
    // Rule 6: Comfortably hitting top reps on a bodyweight movement -> Add reps or sets
    else if (allSetsClean && currentAvgReps >= maxReps && isBodyweight) {
      action = 'add_reps';
      actionLabel = 'Add Reps';
      suggestedWeightKg = 0;
      suggestedReps = currentAvgReps + 2;
      reason = `You handled ${currentSets} sets averaging ${currentAvgReps} reps cleanly. Aim for ${suggestedReps} reps per set next week or introduce light added resistance.`;
    }
    // Rule 7: Good consistency but not yet at top of rep range -> Add 1 rep
    else if (allSetsClean && currentAvgReps < maxReps) {
      action = 'add_reps';
      actionLabel = 'Build Reps';
      suggestedWeightKg = currentWeightKg;
      suggestedReps = currentAvgReps + 1;
      reason = `Sets were evenly paced at ${formatWeight(
        currentWeightKg,
        unit
      )} (${currentAvgReps} reps avg). Build toward ${maxReps} reps per set before increasing weight — aim for ${suggestedReps} reps next week.`;
    }
    // Default fallback: maintain and match best set across all sets
    else {
      action = 'maintain';
      actionLabel = 'Maintain Load';
      suggestedWeightKg = currentWeightKg;
      suggestedReps = currentAvgReps;
      reason = `Focus on matching ${formatWeight(
        currentWeightKg,
        unit
      )} × ${currentAvgReps} cleanly across all ${currentSets} sets before progressing to the next weight jump.`;
    }

    const projectedE1RM = estimateE1RM(suggestedWeightKg, suggestedReps);
    const progressPercent =
      currentE1RM > 0
        ? Math.round(((projectedE1RM - currentE1RM) / currentE1RM) * 1000) / 10
        : suggestedReps > currentAvgReps && currentAvgReps > 0
        ? Math.round(((suggestedReps - currentAvgReps) / currentAvgReps) * 1000) / 10
        : 0;

    results.push({
      exerciseId,
      exerciseName: latest.exerciseName,
      muscleGroup: latest.muscleGroup,
      lastDate: latest.date,
      sessionsAnalyzed: recentLogs.length,
      weeksAnalyzed: distinctWeeks,
      currentWeightKg,
      currentSets,
      currentReps: currentAvgReps,
      currentE1RM,
      currentVolumeKg,
      suggestedWeightKg,
      suggestedSets,
      suggestedReps,
      progressPercent,
      action,
      actionLabel,
      trend,
      trendLabel,
      reason,
      confidence,
    });
  }

  // Prioritize actionable weight increases & recoveries, then recency
  const priority: Record<PredictionAction, number> = {
    increase_weight: 0,
    deload: 1,
    add_reps: 2,
    maintain: 3,
    build_baseline: 4,
  };

  return results.sort((a, b) => {
    if (priority[a.action] !== priority[b.action]) {
      return priority[a.action] - priority[b.action];
    }
    return b.lastDate.localeCompare(a.lastDate);
  });
}

// -----------------------------------------------------------------------------
// Weekly Summary & Comparison Helpers
// -----------------------------------------------------------------------------

export interface WeeklyExerciseSummary {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  topWeightKg: number;
  sets: number;
  totalReps: number;
  avgReps: number;
  volumeKg: number;
  e1rmKg: number;
  prevTopWeightKg: number | null;
  prevVolumeKg: number | null;
  prevAvgReps: number | null;
  weightDeltaKg: number | null;
  volumeDeltaKg: number | null;
  volumeDeltaPct: number | null;
  sessionsCount: number;
}

export interface WeekComparisonSummary {
  weekStart: string;
  weekEnd: string;
  prevWeekStart: string;
  workoutDays: number;
  prevWorkoutDays: number;
  totalEntries: number;
  totalSets: number;
  prevTotalSets: number;
  totalReps: number;
  prevTotalReps: number;
  totalVolumeKg: number;
  prevTotalVolumeKg: number;
  volumeDeltaPct: number | null;
  exercises: WeeklyExerciseSummary[];
}

export function computeWeekComparison(
  workouts: WorkoutLog[],
  weekStartISO: string
): WeekComparisonSummary {
  const weekEndISO = getWeekEndISO(weekStartISO);
  const prevWeekStartISO = addWeeksISO(weekStartISO, -1);
  const prevWeekEndISO = getWeekEndISO(prevWeekStartISO);

  const curLogs = workouts.filter(
    (w) => w.date >= weekStartISO && w.date <= weekEndISO
  );
  const prevLogs = workouts.filter(
    (w) => w.date >= prevWeekStartISO && w.date <= prevWeekEndISO
  );

  const aggregate = (logs: WorkoutLog[]) => {
    const map = new Map<
      string,
      {
        exerciseId: string;
        exerciseName: string;
        muscleGroup: string;
        topWeightKg: number;
        sets: number;
        totalReps: number;
        volumeKg: number;
        e1rmKg: number;
        sessionsCount: number;
      }
    >();

    for (const log of logs) {
      const existing = map.get(log.exerciseId);
      const top = getTopWeightSet(log.sets);
      const best = getBestSet(log.sets);
      const vol = getWorkoutVolumeKg(log.sets);
      const reps = getWorkoutTotalReps(log.sets);
      const e1rm = best ? estimateE1RM(best.weightKg, best.reps) : 0;

      if (!existing) {
        map.set(log.exerciseId, {
          exerciseId: log.exerciseId,
          exerciseName: log.exerciseName,
          muscleGroup: log.muscleGroup,
          topWeightKg: top?.weightKg ?? 0,
          sets: log.sets.length,
          totalReps: reps,
          volumeKg: vol,
          e1rmKg: e1rm,
          sessionsCount: 1,
        });
      } else {
        existing.topWeightKg = Math.max(existing.topWeightKg, top?.weightKg ?? 0);
        existing.sets += log.sets.length;
        existing.totalReps += reps;
        existing.volumeKg += vol;
        existing.e1rmKg = Math.max(existing.e1rmKg, e1rm);
        existing.sessionsCount += 1;
      }
    }
    return map;
  };

  const curMap = aggregate(curLogs);
  const prevMap = aggregate(prevLogs);

  const exercises: WeeklyExerciseSummary[] = Array.from(curMap.values())
    .map((cur) => {
      const prev = prevMap.get(cur.exerciseId);
      const avgReps = cur.sets > 0 ? Math.round((cur.totalReps / cur.sets) * 10) / 10 : 0;
      const prevAvgReps =
        prev && prev.sets > 0
          ? Math.round((prev.totalReps / prev.sets) * 10) / 10
          : null;
      return {
        ...cur,
        avgReps,
        prevTopWeightKg: prev ? prev.topWeightKg : null,
        prevVolumeKg: prev ? prev.volumeKg : null,
        prevAvgReps,
        weightDeltaKg: prev ? Math.round((cur.topWeightKg - prev.topWeightKg) * 100) / 100 : null,
        volumeDeltaKg: prev ? Math.round((cur.volumeKg - prev.volumeKg) * 100) / 100 : null,
        volumeDeltaPct:
          prev && prev.volumeKg > 0
            ? Math.round(((cur.volumeKg - prev.volumeKg) / prev.volumeKg) * 1000) / 10
            : null,
      };
    })
    .sort((a, b) => b.volumeKg - a.volumeKg);

  const totalVolumeKg = curLogs.reduce((s, w) => s + getWorkoutVolumeKg(w.sets), 0);
  const prevTotalVolumeKg = prevLogs.reduce((s, w) => s + getWorkoutVolumeKg(w.sets), 0);

  return {
    weekStart: weekStartISO,
    weekEnd: weekEndISO,
    prevWeekStart: prevWeekStartISO,
    workoutDays: countWorkoutSessions(curLogs),
    prevWorkoutDays: countWorkoutSessions(prevLogs),
    totalEntries: curLogs.length,
    totalSets: curLogs.reduce((s, w) => s + w.sets.length, 0),
    prevTotalSets: prevLogs.reduce((s, w) => s + w.sets.length, 0),
    totalReps: curLogs.reduce((s, w) => s + getWorkoutTotalReps(w.sets), 0),
    prevTotalReps: prevLogs.reduce((s, w) => s + getWorkoutTotalReps(w.sets), 0),
    totalVolumeKg,
    prevTotalVolumeKg,
    volumeDeltaPct:
      prevTotalVolumeKg > 0
        ? Math.round(((totalVolumeKg - prevTotalVolumeKg) / prevTotalVolumeKg) * 1000) / 10
        : null,
    exercises,
  };
}
