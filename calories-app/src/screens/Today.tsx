import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Bar, Card, Ring, T, tap } from '../components/ui';
import { dayKey, prettyDay, scale, shiftDay, sum } from '../nutrition';
import { useStore } from '../store';
import { C, R } from '../theme';
import { Entry, MealKey, MEALS } from '../types';

export default function Today({ date, setDate, onAdd, onEdit }: {
  date: string; setDate: (d: string) => void; onAdd: (meal: MealKey) => void; onEdit: (e: Entry) => void;
}) {
  const insets = useSafeAreaInsets();
  const { entries, targets, water, addWater, removeEntry, profile } = useStore();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const dayEntries = entries.filter((e) => e.date === date);
  const tot = sum(dayEntries);
  const left = Math.round(targets.kcal - tot.kcal);
  const w = water[date] ?? 0;
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Bonjour' : hour < 18 ? 'Salut' : 'Bonsoir';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: 120 }}>
      <Text style={T.sub}>{hello}{profile?.name ? ` ${profile.name}` : ''} 👋</Text>
      <View style={st.dateRow}>
        <Pressable hitSlop={12} onPress={() => { tap(); setDate(shiftDay(date, -1)); }}><Text style={st.arrow}>‹</Text></Pressable>
        <Pressable onPress={() => setDate(dayKey())}><Text style={[T.h1, { textTransform: 'capitalize', fontSize: 28 }]}>{prettyDay(date)}</Text></Pressable>
        <Pressable hitSlop={12} onPress={() => { tap(); setDate(shiftDay(date, 1)); }}><Text style={st.arrow}>›</Text></Pressable>
      </View>

      <Card style={{ alignItems: 'center', paddingVertical: 24 }}>
        <Ring size={210} stroke={18} progress={tot.kcal / targets.kcal}>
          <Text style={st.big}>{Math.abs(left)}</Text>
          <Text style={T.sub}>{left >= 0 ? 'kcal restantes' : 'kcal en trop'}</Text>
        </Ring>
        <View style={st.statsRow}>
          <Stat label="Objectif" value={targets.kcal} />
          <Stat label="Mangé" value={Math.round(tot.kcal)} />
        </View>
        <View style={{ alignSelf: 'stretch', gap: 12, marginTop: 8 }}>
          <Macro label="Protéines" v={tot.protein} max={targets.protein} color={C.protein} />
          <Macro label="Glucides" v={tot.carbs} max={targets.carbs} color={C.carbs} />
          <Macro label="Lipides" v={tot.fat} max={targets.fat} color={C.fat} />
        </View>
      </Card>

      <Card style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center' }}>
        <Ring size={58} stroke={7} progress={w / targets.water} colors={['#4FC3F7', '#7C5CFF']}>
          <Text style={{ fontSize: 20 }}>💧</Text>
        </Ring>
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={T.h2}>{(w / 1000).toFixed(2).replace('.', ',')} L</Text>
          <Text style={T.sub}>sur {(targets.water / 1000).toFixed(1).replace('.', ',')} L</Text>
        </View>
        <Pressable onPress={() => { tap(); addWater(date, -250); }} style={st.waterBtn}><Text style={st.waterTxt}>−</Text></Pressable>
        <Pressable onPress={() => { tap(); addWater(date, 250); }} style={[st.waterBtn, { backgroundColor: C.blue + '33', borderColor: C.blue }]}><Text style={st.waterTxt}>+</Text></Pressable>
      </Card>

      {MEALS.map((m) => {
        const list = dayEntries.filter((e) => e.meal === m.key);
        const kcal = Math.round(sum(list).kcal);
        const expanded = open[m.key] ?? true;
        return (
          <Card key={m.key} style={{ marginTop: 14, padding: 0 }}>
            <Pressable onPress={() => setOpen((o) => ({ ...o, [m.key]: !expanded }))} style={st.mealHead}>
              <Text style={{ fontSize: 26 }}>{m.emoji}</Text>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={T.h2}>{m.label}</Text>
                <Text style={T.sub}>{kcal} kcal · {list.length} aliment{list.length > 1 ? 's' : ''}</Text>
              </View>
              <Pressable hitSlop={10} onPress={() => { tap(); onAdd(m.key); }} style={st.add}><Text style={st.addTxt}>+</Text></Pressable>
            </Pressable>
            {expanded && list.map((e) => {
              const s = scale(e.food, e.grams);
              return (
                <Pressable
                  key={e.id}
                  onPress={() => onEdit(e)}
                  onLongPress={() => Alert.alert('Supprimer ?', e.food.name, [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => removeEntry(e.id) }])}
                  style={st.item}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={T.body} numberOfLines={1}>{e.food.name}</Text>
                    <Text style={T.sub} numberOfLines={1}>{e.grams} g{e.food.brand ? ` · ${e.food.brand}` : ''}</Text>
                  </View>
                  <Text style={[T.body, { fontWeight: '700' }]}>{Math.round(s.kcal)}</Text>
                </Pressable>
              );
            })}
          </Card>
        );
      })}
      <Text style={[T.sub, { textAlign: 'center', marginTop: 16, color: C.dim }]}>Touche un aliment pour le modifier · appui long pour supprimer</Text>
    </ScrollView>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={[T.h2, { fontSize: 22 }]}>{value}</Text>
      <Text style={T.sub}>{label}</Text>
    </View>
  );
}

function Macro({ label, v, max, color }: { label: string; v: number; max: number; color: string }) {
  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={[T.sub, { color: C.text, fontWeight: '600' }]}><Text style={{ color }}>● </Text>{label}</Text>
        <Text style={T.sub}>{Math.round(v)} / {max} g</Text>
      </View>
      <Bar value={v} max={max} color={color} />
    </View>
  );
}

const st = StyleSheet.create({
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4, marginBottom: 16 },
  arrow: { color: C.sub, fontSize: 36, paddingHorizontal: 8, lineHeight: 40 },
  big: { color: C.text, fontSize: 52, fontWeight: '800', letterSpacing: -2 },
  statsRow: { flexDirection: 'row', alignSelf: 'stretch', marginVertical: 18 },
  waterBtn: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  waterTxt: { color: C.text, fontSize: 22, fontWeight: '600' },
  mealHead: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  add: { width: 38, height: 38, borderRadius: 19, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  addTxt: { color: '#fff', fontSize: 24, fontWeight: '600', marginTop: -2 },
  item: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.border },
});
