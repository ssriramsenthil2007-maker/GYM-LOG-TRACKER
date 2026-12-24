import React, { useRef, useState } from 'react';
import {
  Download,
  Upload,
  Trash2,
  Sun,
  Moon,
  Check,
  AlertCircle,
} from 'lucide-react';
import { GymJournalBackup, UserSettings, WeightUnit } from '../../types/gym';
import {
  displayToKg,
  formatWeightValue,
  kgToDisplay,
} from '../../utils/calculations';
import { parseBackupJSON } from '../../utils/storage';

interface SettingsViewProps {
  settings: UserSettings;
  workoutsCount: number;
  customExercisesCount: number;
  onUpdateSettings: (next: UserSettings) => void;
  onExportCSV: () => void;
  onExportJSON: () => void;
  onImportBackup: (backup: GymJournalBackup) => void;
  onRequestClearAll: () => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  workoutsCount,
  customExercisesCount,
  onUpdateSettings,
  onExportCSV,
  onExportJSON,
  onImportBackup,
  onRequestClearAll,
}) => {
  const [primaryGoal, setPrimaryGoal] = useState(settings.goals.primaryGoal);
  const [focusLift, setFocusLift] = useState(settings.goals.focusLift);
  const [targetWeight, setTargetWeight] = useState(
    settings.goals.targetWeightKg
      ? String(
          formatWeightValue(kgToDisplay(settings.goals.targetWeightKg, settings.weightUnit))
        ).replace(/,/g, '')
      : ''
  );
  const [goalSaved, setGoalSaved] = useState(false);
  const [importStatus, setImportStatus] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleUnitChange = (unit: WeightUnit) => {
    if (unit === settings.weightUnit) return;
    // Update input field preview cleanly
    if (targetWeight.trim() !== '') {
      const num = parseFloat(targetWeight);
      if (Number.isFinite(num) && num > 0) {
        const kg = displayToKg(num, settings.weightUnit);
        setTargetWeight(
          String(formatWeightValue(kgToDisplay(kg, unit))).replace(/,/g, '')
        );
      }
    }
    onUpdateSettings({ ...settings, weightUnit: unit });
  };

  const handleSaveGoals = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedTarget = parseFloat(targetWeight);
    const targetWeightKg =
      Number.isFinite(parsedTarget) && parsedTarget > 0
        ? displayToKg(parsedTarget, settings.weightUnit)
        : null;

    onUpdateSettings({
      ...settings,
      goals: {
        primaryGoal: primaryGoal.trim(),
        focusLift: focusLift.trim(),
        targetWeightKg,
      },
    });
    setGoalSaved(true);
    window.setTimeout(() => setGoalSaved(false), 3000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseBackupJSON(text);
      if (parsed.error || !parsed.data) {
        setImportStatus({
          type: 'error',
          text: parsed.error ?? 'Unable to import backup file.',
        });
      } else {
        onImportBackup(parsed.data);
        setImportStatus({
          type: 'success',
          text: `Imported ${parsed.data.workouts.length} workouts and ${parsed.data.customExercises.length} custom exercises.`,
        });
      }
    };
    reader.onerror = () => {
      setImportStatus({ type: 'error', text: 'Failed to read the selected file.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="max-w-3xl space-y-6">
      {/* Preferences: Unit, Theme, Weekly Target */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-6">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Preferences
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Changes apply immediately across the entire journal.
          </p>
        </div>

        {/* Weight Unit */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Weight Unit</p>
            <p className="text-xs text-[var(--text-muted)]">
              All historical records are converted accurately when switching units.
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            {(['kg', 'lbs'] as const).map((u) => (
              <button
                key={u}
                type="button"
                onClick={() => handleUnitChange(u)}
                className={`px-4 py-1.5 rounded-md text-xs font-semibold uppercase transition-colors cursor-pointer ${
                  settings.weightUnit === u
                    ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {u}
              </button>
            ))}
          </div>
        </div>

        {/* Weekly Target */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Weekly Workout Target
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Number of training days you aim to complete each week.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  weeklyWorkoutTarget: Math.max(1, settings.weeklyWorkoutTarget - 1),
                })
              }
              className="w-9 h-9 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-semibold cursor-pointer"
              aria-label="Decrease weekly workout target"
            >
              −
            </button>
            <span className="w-16 text-center font-mono-num text-sm font-semibold text-[var(--text-primary)]">
              {settings.weeklyWorkoutTarget} / wk
            </span>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({
                  ...settings,
                  weeklyWorkoutTarget: Math.min(7, settings.weeklyWorkoutTarget + 1),
                })
              }
              className="w-9 h-9 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-semibold cursor-pointer"
              aria-label="Increase weekly workout target"
            >
              +
            </button>
          </div>
        </div>

        {/* Default Rest Timer */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">
              Default Rest Timer
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              Fallback countdown duration used when no exercise-specific rest is set.
            </p>
          </div>
          <select
            value={settings.defaultRestSeconds ?? 90}
            onChange={(e) =>
              onUpdateSettings({
                ...settings,
                defaultRestSeconds: Number(e.target.value),
              })
            }
            aria-label="Default rest timer duration"
            className="h-9 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm font-mono-num text-[var(--text-primary)]"
          >
            {[30, 45, 60, 75, 90, 120, 150, 180].map((sec) => (
              <option key={sec} value={sec}>
                {sec}s
              </option>
            ))}
          </select>
        </div>

        {/* Theme */}
        <div className="flex flex-wrap items-center justify-between gap-4 py-2">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)]">Appearance</p>
            <p className="text-xs text-[var(--text-muted)]">
              Switch between matte black dark mode and light mode.
            </p>
          </div>
          <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'dark' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                settings.theme === 'dark'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              Dark
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ ...settings, theme: 'light' })}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                settings.theme === 'light'
                  ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              Light
            </button>
          </div>
        </div>
      </section>

      {/* Personal Workout Goals */}
      <form
        onSubmit={handleSaveGoals}
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4"
      >
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Personal Workout Goals
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Shown on your dashboard to keep every training week purposeful.
          </p>
        </div>

        <label className="block">
          <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
            Primary Training Goal
          </span>
          <textarea
            rows={2}
            value={primaryGoal}
            onChange={(e) => setPrimaryGoal(e.target.value)}
            placeholder="e.g. Build steady upper-body strength and train 4 days per week."
            className="w-full p-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)] resize-y"
          />
        </label>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Focus Lift
            </span>
            <input
              type="text"
              value={focusLift}
              onChange={(e) => setFocusLift(e.target.value)}
              placeholder="e.g. Bench Press"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm text-[var(--text-primary)]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
              Target Weight ({settings.weightUnit.toUpperCase()})
            </span>
            <input
              type="number"
              step="0.5"
              min="0"
              value={targetWeight}
              onChange={(e) => setTargetWeight(e.target.value)}
              placeholder="Optional"
              className="w-full h-10 px-3 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-sm font-mono-num text-[var(--text-primary)]"
            />
          </label>
        </div>

        <div className="flex items-center gap-3 pt-1">
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-sm font-semibold cursor-pointer"
          >
            Save Goals
          </button>
          {goalSaved && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-text)]">
              <Check className="w-4 h-4" />
              Goals saved
            </span>
          )}
        </div>
      </form>

      {/* Data Storage, Export & Backup */}
      <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-[var(--text-primary)] leading-none">
            Data & Storage
          </h2>
          <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
            Your records are stored locally in this browser ({workoutsCount} workout{' '}
            {workoutsCount === 1 ? 'entry' : 'entries'}, {customExercisesCount} custom{' '}
            {customExercisesCount === 1 ? 'exercise' : 'exercises'}). Export regular backups so you never lose your journal if you clear browser data.
          </p>
        </div>

        {importStatus && (
          <div
            role="status"
            className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs ${
              importStatus.type === 'success'
                ? 'border-[var(--accent)]/40 bg-[var(--accent-soft)] text-[var(--accent-text)]'
                : 'border-red-500/40 bg-red-500/10 text-red-400'
            }`}
          >
            {importStatus.type === 'success' ? (
              <Check className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{importStatus.text}</span>
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onExportCSV}
            disabled={workoutsCount === 0}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-primary)] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export Workouts CSV
          </button>

          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Download Full Backup (JSON)
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[var(--border-strong)] hover:bg-[var(--bg-surface-hover)] text-sm font-medium text-[var(--text-primary)] cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Restore Backup (JSON)
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
          />
        </div>

        <div className="pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-red-400">Clear All Workout Data</p>
            <p className="text-xs text-[var(--text-muted)]">
              Permanently removes all saved workouts and custom exercises from this browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onRequestClearAll}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-red-500/50 text-red-400 hover:bg-red-500/10 text-sm font-semibold transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear All Data
          </button>
        </div>
      </section>
    </div>
  );
};
