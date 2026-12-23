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
  { id: 'chest-bench-press', name: 'Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },
  { id: 'chest-incline-bench', name: 'Incline Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },
  { id: 'chest-db-press', name: 'Dumbbell Bench Press', muscleGroup: 'Chest', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'chest-incline-db-press', name: 'Incline Dumbbell Press', muscleGroup: 'Chest', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'chest-db-fly', name: 'Dumbbell Chest Fly', muscleGroup: 'Chest', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'chest-cable-fly', name: 'Cable Crossover', muscleGroup: 'Chest', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15] },
  { id: 'chest-pec-deck', name: 'Pec Deck Machine', muscleGroup: 'Chest', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'chest-dips', name: 'Chest Dips', muscleGroup: 'Chest', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'chest-pushups', name: 'Push-Ups', muscleGroup: 'Chest', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [10, 20] },
  { id: 'chest-decline-bench', name: 'Decline Bench Press', muscleGroup: 'Chest', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },

  // BACK
  { id: 'back-deadlift', name: 'Barbell Deadlift', muscleGroup: 'Back', equipment: 'Barbell', isCompound: true, defaultRepRange: [5, 8] },
  { id: 'back-bb-row', name: 'Bent-Over Barbell Row', muscleGroup: 'Back', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },
  { id: 'back-lat-pulldown', name: 'Lat Pulldown', muscleGroup: 'Back', equipment: 'Cable', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'back-seated-row', name: 'Seated Cable Row', muscleGroup: 'Back', equipment: 'Cable', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'back-pullup', name: 'Pull-Ups', muscleGroup: 'Back', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [6, 12] },
  { id: 'back-db-row', name: 'Single-Arm Dumbbell Row', muscleGroup: 'Back', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'back-tbar-row', name: 'T-Bar Row', muscleGroup: 'Back', equipment: 'Machine', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'back-face-pull', name: 'Straight-Arm Pulldown', muscleGroup: 'Back', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15] },
  { id: 'back-chest-supported', name: 'Chest-Supported Row', muscleGroup: 'Back', equipment: 'Machine', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'back-shrugs', name: 'Barbell Shrugs', muscleGroup: 'Back', equipment: 'Barbell', isCompound: false, defaultRepRange: [10, 15] },

  // SHOULDERS
  { id: 'sh-ohp', name: 'Overhead Press', muscleGroup: 'Shoulders', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },
  { id: 'sh-db-press', name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'sh-lateral-raise', name: 'Lateral Raise', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 15] },
  { id: 'sh-cable-lateral', name: 'Cable Lateral Raise', muscleGroup: 'Shoulders', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15] },
  { id: 'sh-front-raise', name: 'Front Raise', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'sh-rear-delt-fly', name: 'Rear Delt Fly', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 15] },
  { id: 'sh-face-pull', name: 'Cable Face Pull', muscleGroup: 'Shoulders', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 15] },
  { id: 'sh-arnold-press', name: 'Arnold Press', muscleGroup: 'Shoulders', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'sh-upright-row', name: 'Upright Row', muscleGroup: 'Shoulders', equipment: 'Barbell', isCompound: true, defaultRepRange: [8, 12] },

  // BICEPS
  { id: 'bi-bb-curl', name: 'Barbell Bicep Curl', muscleGroup: 'Biceps', equipment: 'Barbell', isCompound: false, defaultRepRange: [8, 12] },
  { id: 'bi-ez-curl', name: 'EZ-Bar Curl', muscleGroup: 'Biceps', equipment: 'EZ Bar', isCompound: false, defaultRepRange: [8, 12] },
  { id: 'bi-db-curl', name: 'Dumbbell Alternate Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12] },
  { id: 'bi-hammer-curl', name: 'Hammer Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12] },
  { id: 'bi-incline-curl', name: 'Incline Dumbbell Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12] },
  { id: 'bi-preacher-curl', name: 'Preacher Curl', muscleGroup: 'Biceps', equipment: 'EZ Bar', isCompound: false, defaultRepRange: [10, 12] },
  { id: 'bi-cable-curl', name: 'Cable Bicep Curl', muscleGroup: 'Biceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'bi-concentration', name: 'Concentration Curl', muscleGroup: 'Biceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 15] },

  // TRICEPS
  { id: 'tri-pushdown', name: 'Cable Tricep Pushdown', muscleGroup: 'Triceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'tri-rope-pushdown', name: 'Rope Tricep Pushdown', muscleGroup: 'Triceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'tri-skullcrusher', name: 'Skull Crushers', muscleGroup: 'Triceps', equipment: 'EZ Bar', isCompound: false, defaultRepRange: [8, 12] },
  { id: 'tri-overhead-ext', name: 'Overhead Cable Extension', muscleGroup: 'Triceps', equipment: 'Cable', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'tri-db-overhead', name: 'Dumbbell Overhead Extension', muscleGroup: 'Triceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [10, 12] },
  { id: 'tri-close-grip', name: 'Close-Grip Bench Press', muscleGroup: 'Triceps', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },
  { id: 'tri-dips', name: 'Tricep Dips', muscleGroup: 'Triceps', equipment: 'Bodyweight', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'tri-kickback', name: 'Dumbbell Tricep Kickback', muscleGroup: 'Triceps', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 15] },

  // FOREARMS
  { id: 'fa-wrist-curl', name: 'Barbell Wrist Curl', muscleGroup: 'Forearms', equipment: 'Barbell', isCompound: false, defaultRepRange: [12, 20] },
  { id: 'fa-rev-wrist-curl', name: 'Reverse Wrist Curl', muscleGroup: 'Forearms', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [12, 20] },
  { id: 'fa-reverse-curl', name: 'Reverse Barbell Curl', muscleGroup: 'Forearms', equipment: 'Barbell', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'fa-farmers-walk', name: "Farmer's Carry", muscleGroup: 'Forearms', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [1, 4] },
  { id: 'fa-cable-wrist', name: 'Cable Wrist Curl', muscleGroup: 'Forearms', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 20] },
  { id: 'fa-plate-pinch', name: 'Plate Pinch Hold', muscleGroup: 'Forearms', equipment: 'Other', isCompound: false, defaultRepRange: [1, 5] },

  // LEGS
  { id: 'leg-squat', name: 'Barbell Back Squat', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },
  { id: 'leg-front-squat', name: 'Front Squat', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [6, 10] },
  { id: 'leg-press', name: 'Leg Press', muscleGroup: 'Legs', equipment: 'Machine', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'leg-rdl', name: 'Romanian Deadlift', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'leg-extension', name: 'Leg Extension', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'leg-curl', name: 'Seated Leg Curl', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'leg-lying-curl', name: 'Lying Leg Curl', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'leg-bulgarian', name: 'Bulgarian Split Squat', muscleGroup: 'Legs', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [8, 12] },
  { id: 'leg-lunge', name: 'Walking Lunges', muscleGroup: 'Legs', equipment: 'Dumbbell', isCompound: true, defaultRepRange: [10, 14] },
  { id: 'leg-calf-raise', name: 'Standing Calf Raise', muscleGroup: 'Legs', equipment: 'Machine', isCompound: false, defaultRepRange: [12, 20] },
  { id: 'leg-hip-thrust', name: 'Barbell Hip Thrust', muscleGroup: 'Legs', equipment: 'Barbell', isCompound: true, defaultRepRange: [8, 12] },

  // ABS
  { id: 'abs-cable-crunch', name: 'Cable Crunch', muscleGroup: 'Abs', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 20] },
  { id: 'abs-hanging-leg', name: 'Hanging Leg Raise', muscleGroup: 'Abs', equipment: 'Bodyweight', isCompound: false, defaultRepRange: [10, 15] },
  { id: 'abs-ab-wheel', name: 'Ab Wheel Rollout', muscleGroup: 'Abs', equipment: 'Other', isCompound: false, defaultRepRange: [8, 15] },
  { id: 'abs-weighted-crunch', name: 'Weighted Crunch', muscleGroup: 'Abs', equipment: 'Machine', isCompound: false, defaultRepRange: [12, 20] },
  { id: 'abs-russian-twist', name: 'Weighted Russian Twist', muscleGroup: 'Abs', equipment: 'Dumbbell', isCompound: false, defaultRepRange: [15, 25] },
  { id: 'abs-woodchop', name: 'Cable Woodchop', muscleGroup: 'Abs', equipment: 'Cable', isCompound: false, defaultRepRange: [12, 16] },
  { id: 'abs-plank', name: 'Weighted Plank', muscleGroup: 'Abs', equipment: 'Bodyweight', isCompound: false, defaultRepRange: [1, 3] },
  { id: 'abs-decline-situp', name: 'Decline Sit-Up', muscleGroup: 'Abs', equipment: 'Bodyweight', isCompound: false, defaultRepRange: [12, 20] },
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
