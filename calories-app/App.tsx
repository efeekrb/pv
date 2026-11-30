import { BlurView } from 'expo-blur';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { tap } from './src/components/ui';
import { dayKey } from './src/nutrition';
import AddFood from './src/screens/AddFood';
import Onboarding from './src/screens/Onboarding';
import Progress from './src/screens/Progress';
import Settings from './src/screens/Settings';
import Today from './src/screens/Today';
import { StoreProvider, useStore } from './src/store';
import { C } from './src/theme';
import { Entry, MealKey } from './src/types';

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <StatusBar style="light" />
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

type TabKey = 'today' | 'progress' | 'profile';
const TABS: { k: TabKey; icon: string; label: string }[] = [
  { k: 'today', icon: '🏠', label: 'Journal' },
  { k: 'progress', icon: '📈', label: 'Progrès' },
  { k: 'profile', icon: '👤', label: 'Profil' },
];

function defaultMeal(): MealKey {
  const h = new Date().getHours();
  return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snack' : 'dinner';
}

function Root() {
  const { ready, profile } = useStore();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabKey>('today');
  const [date, setDate] = useState(dayKey());
  const [adding, setAdding] = useState<{ meal: MealKey; editing: Entry | null } | null>(null);

  if (!ready) return <View style={[st.fill, { alignItems: 'center', justifyContent: 'center' }]}><ActivityIndicator color={C.accent} /></View>;
  if (!profile) return <Onboarding />;

  return (
    <View style={st.fill}>
      {tab === 'today' && <Today date={date} setDate={setDate} onAdd={(meal) => setAdding({ meal, editing: null })} onEdit={(e) => setAdding({ meal: e.meal, editing: e })} />}
      {tab === 'progress' && <Progress />}
      {tab === 'profile' && <Settings />}

      <View style={[st.tabbarWrap, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <BlurView intensity={40} tint="dark" style={st.tabbar}>
          {TABS.map((t) => <TabBtn key={t.k} t={t} on={tab === t.k} onPress={() => setTab(t.k)} />)}
        </BlurView>
        <Pressable onPress={() => { tap(); setAdding({ meal: defaultMeal(), editing: null }); }} style={({ pressed }) => [st.fab, pressed && { transform: [{ scale: 0.94 }] }]}>
          <Text style={st.fabTxt}>+</Text>
        </Pressable>
      </View>

      <AddFood visible={!!adding} meal={adding?.meal ?? 'lunch'} editing={adding?.editing ?? null} date={date} onClose={() => setAdding(null)} />
    </View>
  );
}

function TabBtn({ t, on, onPress }: { t: (typeof TABS)[number]; on: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={st.tabBtn}>
      <Text style={{ fontSize: 22, opacity: on ? 1 : 0.45 }}>{t.icon}</Text>
      <Text style={{ color: on ? C.text : C.dim, fontSize: 11, fontWeight: '700', marginTop: 2 }}>{t.label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  fill: { flex: 1, backgroundColor: C.bg },
  tabbarWrap: { position: 'absolute', left: 16, right: 16, bottom: 0, flexDirection: 'row', alignItems: 'center', gap: 12 },
  tabbar: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', borderRadius: 30, overflow: 'hidden', paddingVertical: 10, backgroundColor: '#161622cc', borderWidth: 1, borderColor: C.border },
  tabBtn: { alignItems: 'center', flex: 1 },
  fab: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', shadowColor: C.accent, shadowOpacity: 0.6, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  fabTxt: { color: '#fff', fontSize: 32, fontWeight: '500', marginTop: -3 },
});
