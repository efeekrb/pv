export type MealKey = 'breakfast' | 'lunch' | 'dinner' | 'snack';

export const MEALS: { key: MealKey; label: string; emoji: string }[] = [
  { key: 'breakfast', label: 'Petit-déj', emoji: '🥐' },
  { key: 'lunch', label: 'Déjeuner', emoji: '🥗' },
  { key: 'dinner', label: 'Dîner', emoji: '🍝' },
  { key: 'snack', label: 'Snacks', emoji: '🍫' },
];

/** Valeurs pour 100 g */
export type Food = {
  name: string;
  brand?: string;
  code?: string;
  image?: string;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Entry = {
  id: string;
  date: string; // YYYY-MM-DD
  meal: MealKey;
  grams: number;
  food: Food;
  createdAt: number;
};

export type Sex = 'male' | 'female';
export type Goal = 'lose' | 'maintain' | 'gain';

export type Profile = {
  name: string;
  sex: Sex;
  age: number;
  height: number; // cm
  weight: number; // kg
  activity: number; // multiplicateur
  goal: Goal;
};

export type Targets = { kcal: number; protein: number; carbs: number; fat: number; water: number };

export type WeightLog = { date: string; kg: number };
