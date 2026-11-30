import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { computeTargets, dayKey } from './nutrition';
import { Entry, Food, Profile, Targets, WeightLog } from './types';

type State = {
  profile: Profile | null;
  entries: Entry[];
  water: Record<string, number>; // date -> ml
  weights: WeightLog[];
  recents: Food[];
  customTargets: Partial<Targets> | null;
};

const EMPTY: State = { profile: null, entries: [], water: {}, weights: [], recents: [], customTargets: null };
const KEY = 'calo-state-v1';

type Ctx = State & {
  ready: boolean;
  targets: Targets;
  setProfile: (p: Profile) => void;
  addEntry: (e: Omit<Entry, 'id' | 'createdAt'>) => void;
  updateEntry: (id: string, grams: number) => void;
  removeEntry: (id: string) => void;
  addWater: (date: string, ml: number) => void;
  logWeight: (date: string, kg: number) => void;
  setCustomTargets: (t: Partial<Targets> | null) => void;
  reset: () => void;
};

const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => { if (raw) setS({ ...EMPTY, ...JSON.parse(raw) }); })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s, ready]);

  const value = useMemo<Ctx>(() => {
    const base = s.profile ? computeTargets(s.profile) : { kcal: 2000, protein: 120, carbs: 230, fat: 65, water: 2000 };
    const targets = { ...base, ...(s.customTargets ?? {}) } as Targets;
    return {
      ...s,
      ready,
      targets,
      setProfile: (profile) =>
        setS((p) => {
          const today = dayKey();
          const weights = p.weights.length ? p.weights : [{ date: today, kg: profile.weight }];
          return { ...p, profile, weights };
        }),
      addEntry: (e) =>
        setS((p) => ({
          ...p,
          entries: [...p.entries, { ...e, id: Math.random().toString(36).slice(2), createdAt: Date.now() }],
          recents: [e.food, ...p.recents.filter((r) => !(r.name === e.food.name && r.brand === e.food.brand))].slice(0, 20),
        })),
      updateEntry: (id, grams) => setS((p) => ({ ...p, entries: p.entries.map((e) => (e.id === id ? { ...e, grams } : e)) })),
      removeEntry: (id) => setS((p) => ({ ...p, entries: p.entries.filter((e) => e.id !== id) })),
      addWater: (date, ml) => setS((p) => ({ ...p, water: { ...p.water, [date]: Math.max(0, (p.water[date] ?? 0) + ml) } })),
      logWeight: (date, kg) =>
        setS((p) => {
          const weights = [...p.weights.filter((w) => w.date !== date), { date, kg }].sort((a, b) => a.date.localeCompare(b.date));
          return { ...p, weights, profile: p.profile ? { ...p.profile, weight: weights[weights.length - 1].kg } : p.profile };
        }),
      setCustomTargets: (t) => setS((p) => ({ ...p, customTargets: t })),
      reset: () => setS(EMPTY),
    };
  }, [s, ready]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('useStore outside provider');
  return c;
}
