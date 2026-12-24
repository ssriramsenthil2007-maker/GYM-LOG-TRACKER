export type BodyBuild = 'lean' | 'normal' | 'bulk' | 'heavy';
export type BodyBuildMode = 'auto' | BodyBuild;
export type UserSex = 'male' | 'female' | 'prefer_not_to_say';
export type TrainingExperience =
  | 'beginner'
  | 'novice'
  | 'intermediate'
  | 'advanced'
  | 'elite';

export interface BodyWeightEntry {
  id: string;
  date: string; // YYYY-MM-DD
  weightKg: number;
  note?: string;
}

export const BODYWEIGHT_STORAGE_KEY = 'gym_journal_ref_bodyweight_kg_v1';
export const HEIGHT_STORAGE_KEY = 'gym_journal_ref_height_cm_v1';
export const AGE_STORAGE_KEY = 'gym_journal_ref_age_v1';
export const BODY_BUILD_OVERRIDE_KEY = 'gym_journal_body_build_override_v1';
export const PROFILE_COMPLETED_KEY = 'gym_journal_profile_completed_v1';
export const PROFILE_EXTENDED_KEY = 'gym_journal_body_profile_ext_v1';
export const WEIGHT_HISTORY_KEY = 'gym_journal_weight_history_v1';
export const AUTO_SHOW_DEMO_KEY = 'gym_journal_auto_show_demo_v1';

export interface BodyProfile {
  name: string;
  bodyweightKg: number;
  heightCm: number;
  age: number;
  override: BodyBuildMode;
  sex: UserSex;
  experience: TrainingExperience;
  fitnessGoal: string;
  lastUpdatedAt: string; // ISO string or YYYY-MM-DD
}

export interface AgeBracket {
  id: string;
  label: string;
  rangeLabel: string;
  minAge: number;
  maxAge: number;
  factor: number;
  note: string;
}

export const AGE_BRACKETS: AgeBracket[] = [
  {
    id: 'junior',
    label: 'Youth',
    rangeLabel: '13–17 yrs',
    minAge: 13,
    maxAge: 17,
    factor: 0.9,
    note: 'Focus on technique, full ROM, and steady progression while developing.',
  },
  {
    id: 'open',
    label: 'Prime',
    rangeLabel: '18–39 yrs',
    minAge: 18,
    maxAge: 39,
    factor: 1.0,
    note: 'Baseline reference recovery and standard lifting benchmarks.',
  },
  {
    id: 'masters1',
    label: 'Masters 40+',
    rangeLabel: '40–49 yrs',
    minAge: 40,
    maxAge: 49,
    factor: 0.94,
    note: 'Slight reference adjustment prioritizing recovery and joint health.',
  },
  {
    id: 'masters2',
    label: 'Masters 50+',
    rangeLabel: '50–59 yrs',
    minAge: 50,
    maxAge: 59,
    factor: 0.87,
    note: 'Controlled tempo, consistency, and longevity-focused targets.',
  },
  {
    id: 'masters3',
    label: 'Masters 60+',
    rangeLabel: '60–69 yrs',
    minAge: 60,
    maxAge: 69,
    factor: 0.78,
    note: 'Strong functional standards prioritizing stability and form.',
  },
  {
    id: 'legends',
    label: 'Legends 70+',
    rangeLabel: '70+ yrs',
    minAge: 70,
    maxAge: 120,
    factor: 0.68,
    note: 'Tailored longevity benchmarks supporting lifelong strength.',
  },
];

export const EXPERIENCE_OPTIONS: Array<{ value: TrainingExperience; label: string; sub: string }> = [
  { value: 'beginner', label: 'Beginner', sub: '< 6 months lifting' },
  { value: 'novice', label: 'Novice', sub: '6–12 months consistent' },
  { value: 'intermediate', label: 'Intermediate', sub: '1–3 years progressive' },
  { value: 'advanced', label: 'Advanced', sub: '3–5+ years structured' },
  { value: 'elite', label: 'Elite', sub: 'Competitive / multi-year' },
];

export const SEX_OPTIONS: Array<{ value: UserSex; label: string }> = [
  { value: 'prefer_not_to_say', label: 'Prefer not to say (Standard)' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
];

export function getAgeBracket(age: number): AgeBracket {
  const safeAge = Math.max(13, Math.min(120, Math.round(Number.isFinite(age) ? age : 25)));
  return AGE_BRACKETS.find((b) => safeAge >= b.minAge && safeAge <= b.maxAge) ?? AGE_BRACKETS[1];
}

export interface BodyBuildMeta {
  id: BodyBuild;
  label: string;
  shortLabel: string;
  bmiRange: string;
  tagline: string;
  description: string;
  strengthNote: string;
  trainingFocus: string;
  color: string;
  accentBg: string;
  limbScale: number;
  torsoScale: number;
  shoulderWidth: number;
  waistWidth: number;
  armWidth: number;
  legWidth: number;
}

export const BODY_BUILD_ORDER: BodyBuild[] = ['lean', 'normal', 'bulk', 'heavy'];

export const BODY_BUILD_INFO: Record<BodyBuild, BodyBuildMeta> = {
  lean: {
    id: 'lean',
    label: 'Lean',
    shortLabel: 'LEAN',
    bmiRange: 'BMI < 21.5',
    tagline: 'Defined & Agile',
    description:
      'Lighter frame relative to height. Often favorable for bodyweight ratios like pull-ups, dips, and calisthenics.',
    strengthNote: 'Excels at bodyweight ratios & muscular endurance.',
    trainingFocus: 'Progressive surplus + compound overload',
    color: '#38bdf8',
    accentBg: 'rgba(56, 189, 248, 0.14)',
    limbScale: 0.84,
    torsoScale: 0.82,
    shoulderWidth: 44,
    waistWidth: 25,
    armWidth: 8,
    legWidth: 11,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    shortLabel: 'NORMAL',
    bmiRange: 'BMI 21.5 – 25.9',
    tagline: 'Balanced & Athletic',
    description:
      'Balanced weight-to-height proportion. Ideal foundation for steady hypertrophy, compound strength, and conditioning.',
    strengthNote: 'Balanced power across free weights, machines & bodyweight.',
    trainingFocus: 'Dual progression (reps then +2.5 kg)',
    color: '#a3ff12',
    accentBg: 'rgba(163, 255, 18, 0.14)',
    limbScale: 1.0,
    torsoScale: 1.0,
    shoulderWidth: 52,
    waistWidth: 31,
    armWidth: 10.5,
    legWidth: 14,
  },
  bulk: {
    id: 'bulk',
    label: 'Bulk',
    shortLabel: 'BULK',
    bmiRange: 'BMI 26.0 – 29.9',
    tagline: 'Broad & Muscular',
    description:
      'Heavier build with higher absolute load potential. Note that BMI alone does not distinguish muscle from body fat.',
    strengthNote: 'Strong absolute force & stability under heavy barbells.',
    trainingFocus: 'Heavy top sets + controlled volume',
    color: '#f59e0b',
    accentBg: 'rgba(245, 158, 11, 0.14)',
    limbScale: 1.2,
    torsoScale: 1.2,
    shoulderWidth: 61,
    waistWidth: 40,
    armWidth: 13.5,
    legWidth: 17,
  },
  heavy: {
    id: 'heavy',
    label: 'Heavy',
    shortLabel: 'HEAVY',
    bmiRange: 'BMI ≥ 30.0',
    tagline: 'Heavyweight Frame',
    description:
      'Higher body mass category. Focus on strength relative to body weight and joint-friendly conditioning. BMI is not a measure of athleticism.',
    strengthNote: 'High ground stability for top-end raw pressing & pulling.',
    trainingFocus: 'Low-impact strength + metabolic conditioning',
    color: '#f97316',
    accentBg: 'rgba(249, 115, 16, 0.16)',
    limbScale: 1.38,
    torsoScale: 1.38,
    shoulderWidth: 70,
    waistWidth: 50,
    armWidth: 16.5,
    legWidth: 20,
  },
};

export function computeBMI(weightKg: number, heightCm: number): number {
  const safeWeight = Math.max(20, Math.min(300, Number.isFinite(weightKg) ? weightKg : 75));
  const safeHeightM = Math.max(1.2, Math.min(2.4, (Number.isFinite(heightCm) ? heightCm : 175) / 100));
  return Math.round((safeWeight / (safeHeightM * safeHeightM)) * 10) / 10;
}

export function classifyBodyBuild(bmi: number): BodyBuild {
  if (bmi < 21.5) return 'lean';
  if (bmi < 26.0) return 'normal';
  if (bmi < 30.0) return 'bulk';
  return 'heavy';
}

export function resolveBodyBuild(profile: BodyProfile): {
  bmi: number;
  autoBuild: BodyBuild;
  activeBuild: BodyBuild;
  isManual: boolean;
} {
  const bmi = computeBMI(profile.bodyweightKg, profile.heightCm);
  const autoBuild = classifyBodyBuild(bmi);
  const isManual = profile.override !== 'auto';
  const activeBuild: BodyBuild = isManual ? (profile.override as BodyBuild) : autoBuild;
  return { bmi, autoBuild, activeBuild, isManual };
}

function todayISO(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadBodyProfile(): BodyProfile {
  try {
    const rawW = Number(localStorage.getItem(BODYWEIGHT_STORAGE_KEY));
    const rawH = Number(localStorage.getItem(HEIGHT_STORAGE_KEY));
    const rawA = Number(localStorage.getItem(AGE_STORAGE_KEY));
    const rawO = localStorage.getItem(BODY_BUILD_OVERRIDE_KEY);
    const rawExt = localStorage.getItem(PROFILE_EXTENDED_KEY);
    const ext = rawExt ? (JSON.parse(rawExt) as Partial<BodyProfile>) : {};

    const bodyweightKg = Number.isFinite(rawW) && rawW >= 30 && rawW <= 250 ? rawW : 75;
    const heightCm = Number.isFinite(rawH) && rawH >= 130 && rawH <= 230 ? rawH : 175;
    const age = Number.isFinite(rawA) && rawA >= 13 && rawA <= 99 ? Math.round(rawA) : 25;
    const override: BodyBuildMode =
      rawO === 'lean' ||
      rawO === 'normal' ||
      rawO === 'bulk' ||
      rawO === 'heavy' ||
      rawO === 'auto'
        ? rawO
        : 'auto';

    const sex: UserSex =
      ext.sex === 'male' || ext.sex === 'female' || ext.sex === 'prefer_not_to_say'
        ? ext.sex
        : 'prefer_not_to_say';
    const experience: TrainingExperience =
      ext.experience === 'beginner' ||
      ext.experience === 'novice' ||
      ext.experience === 'intermediate' ||
      ext.experience === 'advanced' ||
      ext.experience === 'elite'
        ? ext.experience
        : 'novice';

    return {
      name: typeof ext.name === 'string' ? ext.name : '',
      bodyweightKg,
      heightCm,
      age,
      override,
      sex,
      experience,
      fitnessGoal: typeof ext.fitnessGoal === 'string' ? ext.fitnessGoal : 'Build lean strength & consistency',
      lastUpdatedAt: typeof ext.lastUpdatedAt === 'string' ? ext.lastUpdatedAt : todayISO(),
    };
  } catch {
    return {
      name: '',
      bodyweightKg: 75,
      heightCm: 175,
      age: 25,
      override: 'auto',
      sex: 'prefer_not_to_say',
      experience: 'novice',
      fitnessGoal: 'Build lean strength & consistency',
      lastUpdatedAt: todayISO(),
    };
  }
}

export function saveBodyProfile(profile: BodyProfile, recordWeightEntry = false): void {
  try {
    const updatedDate = profile.lastUpdatedAt || todayISO();
    localStorage.setItem(BODYWEIGHT_STORAGE_KEY, String(profile.bodyweightKg));
    localStorage.setItem(HEIGHT_STORAGE_KEY, String(profile.heightCm));
    localStorage.setItem(AGE_STORAGE_KEY, String(profile.age));
    localStorage.setItem(BODY_BUILD_OVERRIDE_KEY, profile.override);
    localStorage.setItem(
      PROFILE_EXTENDED_KEY,
      JSON.stringify({
        name: typeof profile.name === 'string' ? profile.name.trim() : '',
        sex: profile.sex,
        experience: profile.experience,
        fitnessGoal: profile.fitnessGoal,
        lastUpdatedAt: updatedDate,
      })
    );

    if (recordWeightEntry) {
      addBodyWeightEntry(todayISO(), profile.bodyweightKg);
    }
  } catch {
    // ignore storage quota errors
  }
}

export function loadWeightHistory(): BodyWeightEntry[] {
  try {
    const raw = localStorage.getItem(WEIGHT_HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e) => e && typeof e.date === 'string' && Number.isFinite(e.weightKg))
      .sort((a, b) => a.date.localeCompare(b.date));
  } catch {
    return [];
  }
}

export function saveWeightHistory(entries: BodyWeightEntry[]): void {
  try {
    const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date));
    localStorage.setItem(WEIGHT_HISTORY_KEY, JSON.stringify(sorted));
  } catch {
    // ignore storage errors
  }
}

export function addBodyWeightEntry(date: string, weightKg: number, note?: string): BodyWeightEntry[] {
  const existing = loadWeightHistory();
  const safeKg = Math.max(30, Math.min(250, Math.round(weightKg * 10) / 10));
  const sameDateIdx = existing.findIndex((e) => e.date === date);
  let next: BodyWeightEntry[];
  if (sameDateIdx >= 0) {
    next = existing.map((e, i) =>
      i === sameDateIdx ? { ...e, weightKg: safeKg, note: note?.trim() || e.note } : e
    );
  } else {
    next = [
      ...existing,
      {
        id: `bw-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        date,
        weightKg: safeKg,
        note: note?.trim() || undefined,
      },
    ];
  }
  saveWeightHistory(next);
  return next.sort((a, b) => a.date.localeCompare(b.date));
}

export function deleteBodyWeightEntry(id: string): BodyWeightEntry[] {
  const next = loadWeightHistory().filter((e) => e.id !== id);
  saveWeightHistory(next);
  return next;
}

export function isBodyProfileCompleted(): boolean {
  try {
    return localStorage.getItem(PROFILE_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function markBodyProfileCompleted(): void {
  try {
    localStorage.setItem(PROFILE_COMPLETED_KEY, 'true');
  } catch {
    // ignore storage quota errors
  }
}

export function resetBodyProfile(): void {
  try {
    localStorage.removeItem(BODYWEIGHT_STORAGE_KEY);
    localStorage.removeItem(HEIGHT_STORAGE_KEY);
    localStorage.removeItem(AGE_STORAGE_KEY);
    localStorage.removeItem(BODY_BUILD_OVERRIDE_KEY);
    localStorage.removeItem(PROFILE_COMPLETED_KEY);
    localStorage.removeItem(PROFILE_EXTENDED_KEY);
  } catch {
    // ignore storage errors
  }
}

export function loadAutoShowDemo(): boolean {
  try {
    const raw = localStorage.getItem(AUTO_SHOW_DEMO_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveAutoShowDemo(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_SHOW_DEMO_KEY, enabled ? 'true' : 'false');
  } catch {
    // ignore
  }
}

/** Suggests reference weight ranges (kg) for Lean, Normal, Bulk, and Heavy at a given height (informational only). */
export function getBuildWeightRanges(heightCm: number): Record<BodyBuild, { min?: number; max?: number; label: string }> {
  const hM = Math.max(1.2, Math.min(2.4, heightCm / 100));
  const leanMax = Math.round(21.4 * hM * hM);
  const normalMin = leanMax + 1;
  const normalMax = Math.round(25.9 * hM * hM);
  const bulkMin = normalMax + 1;
  const bulkMax = Math.round(29.9 * hM * hM);
  const heavyMin = bulkMax + 1;
  return {
    lean: { max: leanMax, label: `≤ ${leanMax} kg` },
    normal: { min: normalMin, max: normalMax, label: `${normalMin}–${normalMax} kg` },
    bulk: { min: bulkMin, max: bulkMax, label: `${bulkMin}–${bulkMax} kg` },
    heavy: { min: heavyMin, label: `≥ ${heavyMin} kg` },
  };
}
