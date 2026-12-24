import { Exercise, MuscleGroup } from '../types/gym';

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'Chest',
  'Back',
  'Shoulders',
  'Biceps',
  'Triceps',
  'Forearms',
  'Legs',
  'Abs',
];

export const PREDEFINED_EXERCISES: Exercise[] = [
  // CHEST
  { id: 'chest-bench-press', name: 'Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'chest-bench-press' },
  { id: 'chest-incline-bench', name: 'Incline Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'chest-incline-bench' },
  { id: 'chest-decline-bench', name: 'Decline Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'chest-decline-bench' },
  { id: 'chest-db-fly', name: 'Dumbbell Fly', muscleGroup: 'Chest', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 75, demoKey: 'chest-db-fly' },
  { id: 'chest-cable-fly', name: 'Cable Fly', muscleGroup: 'Chest', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'chest-cable-fly' },
  { id: 'chest-pushups', name: 'Push-ups', muscleGroup: 'Chest', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [10, 20], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'chest-pushups' },
  { id: 'chest-machine-press', name: 'Chest Press Machine', muscleGroup: 'Chest', equipment: 'Machine', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 90, demoKey: 'chest-machine-press' },
  { id: 'chest-db-press', name: 'Dumbbell Bench Press', muscleGroup: 'Chest', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 90, demoKey: 'chest-db-press' },
  { id: 'chest-incline-db-press', name: 'Incline Dumbbell Press', muscleGroup: 'Chest', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 90, demoKey: 'chest-incline-db-press' },
  { id: 'chest-pec-deck', name: 'Pec Deck Machine', muscleGroup: 'Chest', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'chest-pec-deck' },
  { id: 'chest-dips', name: 'Chest Dips', muscleGroup: 'Chest', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 90, demoKey: 'chest-dips' },

  // BACK
  { id: 'back-lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'Back', equipment: 'Cable', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 90, demoKey: 'back-lat-pulldown' },
  { id: 'back-pullup', name: 'Pull-ups', muscleGroup: 'Back', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [6, 12], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'back-pullup' },
  { id: 'back-seated-row', name: 'Seated Cable Row', muscleGroup: 'Back', equipment: 'Cable', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 90, demoKey: 'back-seated-row' },
  { id: 'back-bb-row', name: 'Barbell Row', muscleGroup: 'Back', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'back-bb-row' },
  { id: 'back-db-row', name: 'Dumbbell Row', muscleGroup: 'Back', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 75, demoKey: 'back-db-row' },
  { id: 'back-tbar-row', name: 'T-Bar Row', muscleGroup: 'Back', equipment: 'Machine', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 90, demoKey: 'back-tbar-row' },
  { id: 'back-deadlift', name: 'Barbell Deadlift', muscleGroup: 'Back', equipment: 'Barbell', isCompound: true, defaultRepRange: [5, 8], difficulty: 'Advanced', defaultRestSeconds: 180, demoKey: 'back-deadlift' },
  { id: 'back-face-pull', name: 'Straight-Arm Pulldown', muscleGroup: 'Back', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'back-straight-arm' },
  { id: 'back-chest-supported', name: 'Chest-Supported Row', muscleGroup: 'Back', equipment: 'Machine', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 90, demoKey: 'back-chest-supported' },
  { id: 'back-shrugs', name: 'Barbell Shrugs', muscleGroup: 'Back', equipment: 'Barbell', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'back-shrugs' },

  // SHOULDERS
  { id: 'sh-ohp', name: 'Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'sh-ohp' },
  { id: 'sh-lateral-raise', name: 'Dumbbell Lateral Raise', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'sh-lateral-raise' },
  { id: 'sh-front-raise', name: 'Front Raise', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'sh-front-raise' },
  { id: 'sh-rear-delt-fly', name: 'Rear Delt Fly', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'sh-rear-delt-fly' },
  { id: 'sh-face-pull', name: 'Face Pull', muscleGroup: 'Shoulders', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'sh-face-pull' },
  { id: 'sh-arnold-press', name: 'Arnold Press', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 90, demoKey: 'sh-arnold-press' },
  { id: 'sh-db-press', name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 90, demoKey: 'sh-db-press' },
  { id: 'sh-cable-lateral', name: 'Cable Lateral Raise', muscleGroup: 'Shoulders', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15], difficulty: 'Intermediate', defaultRestSeconds: 60, demoKey: 'sh-cable-lateral' },
  { id: 'sh-upright-row', name: 'Upright Row', muscleGroup: 'Shoulders', equipment: 'Barbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 75, demoKey: 'sh-upright-row' },

  // BICEPS
  { id: 'bi-bb-curl', name: 'Barbell Curl', muscleGroup: 'Biceps', equipment: 'Barbell', isCompound: false, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 75, demoKey: 'bi-bb-curl' },
  { id: 'bi-db-curl', name: 'Dumbbell Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'bi-db-curl' },
  { id: 'bi-hammer-curl', name: 'Hammer Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'bi-hammer-curl' },
  { id: 'bi-preacher-curl', name: 'Preacher Curl', muscleGroup: 'Biceps', equipment: 'EZ Bar', isCompound: false, defaultRepRange: [10, 12], difficulty: 'Intermediate', defaultRestSeconds: 75, demoKey: 'bi-preacher-curl' },
  { id: 'bi-concentration', name: 'Concentration Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'bi-concentration' },
  { id: 'bi-ez-curl', name: 'EZ-Bar Curl', muscleGroup: 'Biceps', equipment: 'EZ Bar', isCompound: false, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'bi-ez-curl' },
  { id: 'bi-incline-curl', name: 'Incline Dumbbell Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12], difficulty: 'Intermediate', defaultRestSeconds: 60, demoKey: 'bi-incline-curl' },
  { id: 'bi-cable-curl', name: 'Cable Bicep Curl', muscleGroup: 'Biceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'bi-cable-curl' },

  // TRICEPS
  { id: 'tri-pushdown', name: 'Tricep Pushdown', muscleGroup: 'Triceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'tri-pushdown' },
  { id: 'tri-overhead-ext', name: 'Overhead Tricep Extension', muscleGroup: 'Triceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Intermediate', defaultRestSeconds: 60, demoKey: 'tri-overhead-ext' },
  { id: 'tri-skullcrusher', name: 'Skull Crushers', muscleGroup: 'Triceps', equipment: 'EZ Bar', isCompound: false, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 75, demoKey: 'tri-skullcrusher' },
  { id: 'tri-close-grip', name: 'Close-Grip Bench Press', muscleGroup: 'Triceps', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'tri-close-grip' },
  { id: 'tri-dips', name: 'Bench Dips', muscleGroup: 'Triceps', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [8, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'tri-dips' },
  { id: 'tri-rope-pushdown', name: 'Rope Tricep Pushdown', muscleGroup: 'Triceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'tri-rope-pushdown' },
  { id: 'tri-db-overhead', name: 'Dumbbell Overhead Extension', muscleGroup: 'Triceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'tri-db-overhead' },
  { id: 'tri-kickback', name: 'Dumbbell Tricep Kickback', muscleGroup: 'Triceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 15], difficulty: 'Beginner', defaultRestSeconds: 45, demoKey: 'tri-kickback' },

  // FOREARMS
  { id: 'fa-wrist-curl', name: 'Wrist Curls', muscleGroup: 'Forearms', equipment: 'Barbell', isCompound: false, defaultRepRange: [12, 20], difficulty: 'Beginner', defaultRestSeconds: 45, demoKey: 'fa-wrist-curl' },
  { id: 'fa-rev-wrist-curl', name: 'Reverse Wrist Curls', muscleGroup: 'Forearms', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 20], difficulty: 'Beginner', defaultRestSeconds: 45, demoKey: 'fa-rev-wrist-curl' },
  { id: 'fa-reverse-curl', name: 'Reverse Barbell Curl', muscleGroup: 'Forearms', equipment: 'Barbell', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Intermediate', defaultRestSeconds: 60, demoKey: 'fa-reverse-curl' },
  { id: 'fa-farmers-walk', name: "Farmer's Walk", muscleGroup: 'Forearms', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [1, 4], difficulty: 'Beginner', defaultRestSeconds: 90, demoKey: 'fa-farmers-walk' },
  { id: 'fa-cable-wrist', name: 'Cable Wrist Curl', muscleGroup: 'Forearms', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 20], difficulty: 'Beginner', defaultRestSeconds: 45, demoKey: 'fa-cable-wrist' },
  { id: 'fa-plate-pinch', name: 'Plate Pinch Hold', muscleGroup: 'Forearms', equipment: 'Other', isCompound: false, defaultRepRange: [1, 5], difficulty: 'Intermediate', defaultRestSeconds: 60, demoKey: 'fa-plate-pinch' },

  // LEGS
  { id: 'leg-squat', name: 'Squats', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Intermediate', defaultRestSeconds: 180, demoKey: 'leg-squat' },
  { id: 'leg-press', name: 'Leg Press', muscleGroup: 'Legs', equipment: 'Machine', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Beginner', defaultRestSeconds: 120, demoKey: 'leg-press' },
  { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 75, demoKey: 'leg-extension' },
  { id: 'leg-curl', name: 'Leg Curl', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 75, demoKey: 'leg-curl' },
  { id: 'leg-rdl', name: 'Romanian Deadlift', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'leg-rdl' },
  { id: 'leg-calf-raise', name: 'Calf Raises', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [12, 20], difficulty: 'Beginner', defaultRestSeconds: 45, demoKey: 'leg-calf-raise' },
  { id: 'leg-lunge', name: 'Lunges', muscleGroup: 'Legs', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [10, 14], difficulty: 'Intermediate', defaultRestSeconds: 90, demoKey: 'leg-lunge' },
  { id: 'leg-front-squat', name: 'Front Squat', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10], difficulty: 'Advanced', defaultRestSeconds: 150, demoKey: 'leg-front-squat' },
  { id: 'leg-lying-curl', name: 'Lying Leg Curl', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'leg-lying-curl' },
  { id: 'leg-bulgarian', name: 'Bulgarian Split Squat', muscleGroup: 'Legs', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Advanced', defaultRestSeconds: 90, demoKey: 'leg-bulgarian' },
  { id: 'leg-hip-thrust', name: 'Barbell Hip Thrust', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [8, 12], difficulty: 'Intermediate', defaultRestSeconds: 120, demoKey: 'leg-hip-thrust' },

  // ABS
  { id: 'abs-weighted-crunch', name: 'Crunches', muscleGroup: 'Abs', equipment: 'Bodyweight', isCompound: false, defaultRepRange: [12, 20], difficulty: 'Beginner', defaultRestSeconds: 45, demoKey: 'abs-crunch' },
  { id: 'abs-hanging-leg', name: 'Leg Raises', muscleGroup: 'Abs', equipment: 'Bodyweight', isCompound: false, defaultRepRange: [10, 15], difficulty: 'Intermediate', defaultRestSeconds: 60, demoKey: 'abs-leg-raise' },
  { id: 'abs-plank', name: 'Plank', muscleGroup: 'Abs', equipment: 'Bodyweight', isCompound: false, defaultRepRange: [1, 3], difficulty: 'Beginner', defaultRestSeconds: 60, demoKey: 'abs-plank' },
  { id: 'abs-russian-twist', name: 'Russian Twists', muscleGroup: 'Abs', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [15, 25], difficulty: 'Beginner', defaultRestSeconds: 45, demoKey: 'abs-russian-twist' },
  { id: 'abs-cable-crunch', name: 'Cable Crunches', muscleGroup: 'Abs', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 20], difficulty: 'Intermediate', defaultRestSeconds: 60, demoKey: 'abs-cable-crunch' },
  { id: 'abs-ab-wheel', name: 'Ab Wheel Rollout', muscleGroup: 'Abs', equipment: 'Other', isCompound: false, defaultRepRange: [8, 15], difficulty: 'Advanced', defaultRestSeconds: 60, demoKey: 'abs-ab-wheel' },
  { id: 'abs-woodchop', name: 'Cable Woodchop', muscleGroup: 'Abs', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 16], difficulty: 'Intermediate', defaultRestSeconds: 45, demoKey: 'abs-woodchop' },
  { id: 'abs-decline-situp', name: 'Decline Sit-Up', muscleGroup: 'Abs', equipment: 'Bodyweight', isCompound: false, defaultRepRange: [12, 20], difficulty: 'Intermediate', defaultRestSeconds: 45, demoKey: 'abs-decline-situp' },
];

export const EQUIPMENT_OPTIONS = [
  'Barbell',
  'Dumbbell',
  'Machine',
  'Cable',
  'Bodyweight',
  'EZ Bar',
  'Kettlebell',
  'Other',
] as const;
