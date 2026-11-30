import { Entry, Food, Profile, Targets } from './types';

export const ACTIVITY = [
  { v: 1.2, label: 'Sédentaire', sub: 'Bureau, peu de sport' },
  { v: 1.375, label: 'Léger', sub: '1–3 séances / semaine' },
  { v: 1.55, label: 'Modéré', sub: '3–5 séances / semaine' },
  { v: 1.725, label: 'Intense', sub: '6–7 séances / semaine' },
];

/** Mifflin-St Jeor */
export function computeTargets(p: Profile): Targets {
  const bmr = 10 * p.weight + 6.25 * p.height - 5 * p.age + (p.sex === 'male' ? 5 : -161);
  const tdee = bmr * p.activity;
  const delta = p.goal === 'lose' ? -450 : p.goal === 'gain' ? 300 : 0;
  const kcal = Math.max(1200, Math.round((tdee + delta) / 10) * 10);
  const protein = Math.round(p.weight * (p.goal === 'maintain' ? 1.6 : 2));
  const fat = Math.round((kcal * 0.27) / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  const water = Math.round(p.weight * 35 / 250) * 250; // ml
  return { kcal, protein, carbs, fat, water };
}

export function scale(food: Food, grams: number) {
  const f = grams / 100;
  return {
    kcal: food.kcal * f,
    protein: food.protein * f,
    carbs: food.carbs * f,
    fat: food.fat * f,
  };
}

export function sum(entries: Entry[]) {
  return entries.reduce(
    (a, e) => {
      const s = scale(e.food, e.grams);
      a.kcal += s.kcal; a.protein += s.protein; a.carbs += s.carbs; a.fat += s.fat;
      return a;
    },
    { kcal: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

export function dayKey(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function shiftDay(key: string, n: number) {
  const [y, m, d] = key.split('-').map(Number);
  return dayKey(new Date(y, m - 1, d + n));
}

export function prettyDay(key: string) {
  const today = dayKey();
  if (key === today) return "Aujourd'hui";
  if (key === shiftDay(today, -1)) return 'Hier';
  if (key === shiftDay(today, 1)) return 'Demain';
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'short' });
}
