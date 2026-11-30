import { Food } from './types';

// Open Food Facts — base de données libre et gratuite
const FIELDS = 'code,product_name,product_name_fr,brands,nutriments,image_front_small_url';
const HEADERS = { 'User-Agent': 'CaloApp/1.0 (personal)' };

function toFood(p: any): Food | null {
  const n = p?.nutriments ?? {};
  let kcal = n['energy-kcal_100g'];
  if (kcal == null && n['energy_100g'] != null) kcal = n['energy_100g'] / 4.184;
  const name = p?.product_name_fr || p?.product_name;
  if (!name || kcal == null) return null;
  return {
    name: String(name).trim(),
    brand: p.brands ? String(p.brands).split(',')[0].trim() : undefined,
    code: p.code,
    image: p.image_front_small_url,
    kcal: Number(kcal) || 0,
    protein: Number(n.proteins_100g) || 0,
    carbs: Number(n.carbohydrates_100g) || 0,
    fat: Number(n.fat_100g) || 0,
  };
}

export async function searchFoods(q: string, signal?: AbortSignal): Promise<Food[]> {
  const url = `https://fr.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=25&sort_by=unique_scans_n&fields=${FIELDS}`;
  const res = await fetch(url, { headers: HEADERS, signal });
  if (!res.ok) throw new Error('Recherche impossible');
  const json = await res.json();
  return (json.products ?? []).map(toFood).filter(Boolean) as Food[];
}

export async function getByBarcode(code: string): Promise<Food | null> {
  const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${FIELDS}`, { headers: HEADERS });
  if (!res.ok) return null;
  const json = await res.json();
  if (json.status !== 1) return null;
  return toFood({ ...json.product, code });
}

/** Aliments de base, dispo hors-ligne */
export const BASICS: Food[] = [
  { name: 'Riz blanc cuit', kcal: 130, protein: 2.7, carbs: 28, fat: 0.3 },
  { name: 'Pâtes cuites', kcal: 157, protein: 5.8, carbs: 30.6, fat: 0.9 },
  { name: 'Blanc de poulet cuit', kcal: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: 'Œuf entier', kcal: 143, protein: 12.6, carbs: 0.7, fat: 9.5 },
  { name: 'Steak haché 5%', kcal: 125, protein: 21, carbs: 0, fat: 5 },
  { name: 'Saumon', kcal: 208, protein: 20, carbs: 0, fat: 13 },
  { name: 'Thon en boîte (naturel)', kcal: 116, protein: 26, carbs: 0, fat: 1 },
  { name: 'Pain baguette', kcal: 270, protein: 9, carbs: 56, fat: 1.2 },
  { name: 'Flocons d\'avoine', kcal: 372, protein: 13.5, carbs: 58.7, fat: 7 },
  { name: 'Banane', kcal: 89, protein: 1.1, carbs: 22.8, fat: 0.3 },
  { name: 'Pomme', kcal: 52, protein: 0.3, carbs: 13.8, fat: 0.2 },
  { name: 'Avocat', kcal: 160, protein: 2, carbs: 8.5, fat: 14.7 },
  { name: 'Brocoli', kcal: 34, protein: 2.8, carbs: 6.6, fat: 0.4 },
  { name: 'Pomme de terre cuite', kcal: 87, protein: 1.9, carbs: 20, fat: 0.1 },
  { name: 'Yaourt grec 0%', kcal: 59, protein: 10, carbs: 3.6, fat: 0.4 },
  { name: 'Skyr', kcal: 63, protein: 11, carbs: 4, fat: 0.2 },
  { name: 'Lait demi-écrémé', kcal: 46, protein: 3.2, carbs: 4.8, fat: 1.6 },
  { name: 'Fromage emmental', kcal: 380, protein: 28, carbs: 0, fat: 29 },
  { name: 'Amandes', kcal: 579, protein: 21, carbs: 22, fat: 50 },
  { name: 'Beurre de cacahuète', kcal: 588, protein: 25, carbs: 20, fat: 50 },
  { name: 'Huile d\'olive', kcal: 884, protein: 0, carbs: 0, fat: 100 },
  { name: 'Whey protéine', kcal: 380, protein: 78, carbs: 7, fat: 5 },
];
