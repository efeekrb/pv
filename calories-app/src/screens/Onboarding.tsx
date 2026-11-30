import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, Field, GradButton, T, tap } from '../components/ui';
import { ACTIVITY, computeTargets } from '../nutrition';
import { useStore } from '../store';
import { C, R } from '../theme';
import { Goal, Profile, Sex } from '../types';

const GOALS: { v: Goal; label: string; emoji: string }[] = [
  { v: 'lose', label: 'Perdre du gras', emoji: '🔥' },
  { v: 'maintain', label: 'Maintenir', emoji: '⚖️' },
  { v: 'gain', label: 'Prendre du muscle', emoji: '💪' },
];

export default function Onboarding({ initial, onDone }: { initial?: Profile | null; onDone?: () => void }) {
  const { setProfile } = useStore();
  const insets = useSafeAreaInsets();
  const [name, setName] = useState(initial?.name ?? '');
  const [sex, setSex] = useState<Sex>(initial?.sex ?? 'male');
  const [age, setAge] = useState(initial ? String(initial.age) : '');
  const [height, setHeight] = useState(initial ? String(initial.height) : '');
  const [weight, setWeight] = useState(initial ? String(initial.weight) : '');
  const [activity, setActivity] = useState(initial?.activity ?? 1.375);
  const [goal, setGoal] = useState<Goal>(initial?.goal ?? 'maintain');

  const num = (v: string) => Number(v.replace(',', '.'));
  const valid = num(age) > 10 && num(height) > 100 && num(weight) > 30;
  const profile: Profile = { name: name.trim(), sex, age: num(age), height: num(height), weight: num(weight), activity, goal };
  const preview = valid ? computeTargets(profile) : null;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 20, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
        {!initial && (
          <LinearGradient colors={['#7C5CFF33', '#FF5CA800']} style={st.hero}>
            <Text style={{ fontSize: 44 }}>🍏</Text>
            <Text style={[T.h1, { marginTop: 8 }]}>Bienvenue sur Calo</Text>
            <Text style={[T.sub, { fontSize: 15, marginTop: 6 }]}>Quelques infos pour calculer ton objectif perso.</Text>
          </LinearGradient>
        )}
        {initial && <Text style={[T.h1, { marginBottom: 20 }]}>Mon profil</Text>}

        <Field label="Prénom" value={name} onChangeText={setName} placeholder="Ton prénom" />

        <Text style={st.label}>Sexe</Text>
        <View style={st.row}>
          <Chip label="Homme" active={sex === 'male'} onPress={() => setSex('male')} />
          <Chip label="Femme" active={sex === 'female'} onPress={() => setSex('female')} />
        </View>

        <View style={{ flexDirection: 'row', gap: 10 }}>
          <View style={{ flex: 1 }}><Field label="Âge" value={age} onChangeText={setAge} keyboardType="number-pad" placeholder="20" suffix="ans" /></View>
          <View style={{ flex: 1 }}><Field label="Taille" value={height} onChangeText={setHeight} keyboardType="number-pad" placeholder="175" suffix="cm" /></View>
        </View>
        <Field label="Poids" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="70" suffix="kg" />

        <Text style={st.label}>Activité</Text>
        {ACTIVITY.map((a) => (
          <Pressable key={a.v} onPress={() => { tap(); setActivity(a.v); }} style={[st.option, activity === a.v && st.optionOn]}>
            <Text style={T.body}>{a.label}</Text>
            <Text style={T.sub}>{a.sub}</Text>
          </Pressable>
        ))}

        <Text style={[st.label, { marginTop: 10 }]}>Objectif</Text>
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
          {GOALS.map((g) => (
            <Pressable key={g.v} onPress={() => { tap(); setGoal(g.v); }} style={[st.goal, goal === g.v && st.optionOn]}>
              <Text style={{ fontSize: 26 }}>{g.emoji}</Text>
              <Text style={[T.sub, { color: goal === g.v ? C.text : C.sub, textAlign: 'center', marginTop: 6, fontWeight: '600' }]}>{g.label}</Text>
            </Pressable>
          ))}
        </View>

        {preview && (
          <View style={st.preview}>
            <Text style={T.sub}>Ton objectif quotidien</Text>
            <Text style={[T.h1, { fontSize: 40 }]}>{preview.kcal} <Text style={{ fontSize: 18, color: C.sub }}>kcal</Text></Text>
            <Text style={T.sub}>P {preview.protein} g · G {preview.carbs} g · L {preview.fat} g</Text>
          </View>
        )}

        <GradButton label={initial ? 'Enregistrer' : "C'est parti →"} disabled={!valid} onPress={() => { setProfile(profile); onDone?.(); }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const st = StyleSheet.create({
  hero: { borderRadius: R.lg, padding: 22, marginBottom: 24 },
  label: { color: C.sub, fontSize: 13, fontWeight: '600', marginBottom: 8, marginLeft: 4 },
  row: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 },
  option: { backgroundColor: C.card, borderRadius: R.md, padding: 14, borderWidth: 1, borderColor: C.border, marginBottom: 8 },
  optionOn: { borderColor: C.accent, backgroundColor: C.accent + '22' },
  goal: { flex: 1, alignItems: 'center', backgroundColor: C.card, borderRadius: R.md, paddingVertical: 16, paddingHorizontal: 6, borderWidth: 1, borderColor: C.border },
  preview: { backgroundColor: C.card, borderRadius: R.lg, padding: 18, marginBottom: 18, alignItems: 'center', borderWidth: 1, borderColor: C.border },
});
