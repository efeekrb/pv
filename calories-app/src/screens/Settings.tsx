import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Card, Field, GradButton, T } from '../components/ui';
import { ACTIVITY } from '../nutrition';
import { useStore } from '../store';
import { C } from '../theme';
import Onboarding from './Onboarding';

const GOAL_LABEL = { lose: 'Perdre du gras 🔥', maintain: 'Maintenir ⚖️', gain: 'Prendre du muscle 💪' };

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { profile, targets, customTargets, setCustomTargets, reset, entries } = useStore();
  const [editProfile, setEditProfile] = useState(false);
  const [editTargets, setEditTargets] = useState(false);
  const [t, setT] = useState({ kcal: '', protein: '', carbs: '', fat: '' });

  const openTargets = () => {
    setT({ kcal: String(targets.kcal), protein: String(targets.protein), carbs: String(targets.carbs), fat: String(targets.fat) });
    setEditTargets(true);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: 120 }}>
      <Text style={[T.h1, { marginBottom: 16 }]}>Profil</Text>

      {profile && (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={st.avatar}><Text style={{ fontSize: 28, color: '#fff', fontWeight: '800' }}>{(profile.name || '🙂').slice(0, 1).toUpperCase()}</Text></View>
            <View style={{ marginLeft: 14, flex: 1 }}>
              <Text style={T.h2}>{profile.name || 'Moi'}</Text>
              <Text style={T.sub}>{profile.age} ans · {profile.height} cm · {profile.weight} kg</Text>
              <Text style={T.sub}>{GOAL_LABEL[profile.goal]} · {ACTIVITY.find((a) => a.v === profile.activity)?.label}</Text>
            </View>
          </View>
          <Row label="Modifier mon profil" onPress={() => setEditProfile(true)} />
        </Card>
      )}

      <Card style={{ marginTop: 14 }}>
        <Text style={T.h2}>Objectifs quotidiens</Text>
        <Text style={[T.sub, { marginBottom: 8 }]}>{customTargets ? 'Personnalisés' : 'Calculés automatiquement'}</Text>
        <Line k="Calories" v={`${targets.kcal} kcal`} />
        <Line k="Protéines" v={`${targets.protein} g`} color={C.protein} />
        <Line k="Glucides" v={`${targets.carbs} g`} color={C.carbs} />
        <Line k="Lipides" v={`${targets.fat} g`} color={C.fat} />
        <Line k="Eau" v={`${(targets.water / 1000).toFixed(1).replace('.', ',')} L`} color={C.blue} />
        <Row label="Personnaliser" onPress={openTargets} />
        {customTargets && <Row label="Revenir au calcul auto" onPress={() => setCustomTargets(null)} />}
      </Card>

      <Card style={{ marginTop: 14 }}>
        <Text style={T.h2}>Données</Text>
        <Text style={T.sub}>{entries.length} aliments enregistrés · stockés uniquement sur ton téléphone</Text>
        <Row label="Tout effacer" danger onPress={() => Alert.alert('Tout effacer ?', 'Ton profil et tout ton historique seront supprimés.', [{ text: 'Annuler', style: 'cancel' }, { text: 'Effacer', style: 'destructive', onPress: reset }])} />
      </Card>

      <Text style={[T.sub, { textAlign: 'center', marginTop: 20, color: C.dim }]}>Données nutritionnelles : Open Food Facts (ODbL)</Text>

      <Modal visible={editProfile} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditProfile(false)}>
        <Onboarding initial={profile} onDone={() => setEditProfile(false)} />
      </Modal>

      <Modal visible={editTargets} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setEditTargets(false)}>
        <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={{ padding: 20, paddingTop: 30 }} keyboardShouldPersistTaps="handled">
            <Text style={[T.h1, { marginBottom: 20 }]}>Mes objectifs</Text>
            <Field label="Calories" value={t.kcal} onChangeText={(v) => setT({ ...t, kcal: v })} keyboardType="number-pad" suffix="kcal" />
            <Field label="Protéines" value={t.protein} onChangeText={(v) => setT({ ...t, protein: v })} keyboardType="number-pad" suffix="g" />
            <Field label="Glucides" value={t.carbs} onChangeText={(v) => setT({ ...t, carbs: v })} keyboardType="number-pad" suffix="g" />
            <Field label="Lipides" value={t.fat} onChangeText={(v) => setT({ ...t, fat: v })} keyboardType="number-pad" suffix="g" />
            <GradButton label="Enregistrer" disabled={!(Number(t.kcal) > 0)} onPress={() => {
              setCustomTargets({ kcal: Number(t.kcal) || targets.kcal, protein: Number(t.protein) || 0, carbs: Number(t.carbs) || 0, fat: Number(t.fat) || 0 });
              setEditTargets(false);
            }} />
            <Pressable onPress={() => setEditTargets(false)} style={{ padding: 18, alignItems: 'center' }}><Text style={{ color: C.sub, fontWeight: '600' }}>Annuler</Text></Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </ScrollView>
  );
}

function Line({ k, v, color = C.accent }: { k: string; v: string; color?: string }) {
  return (
    <View style={st.line}>
      <Text style={T.body}><Text style={{ color }}>● </Text>{k}</Text>
      <Text style={[T.body, { fontWeight: '700' }]}>{v}</Text>
    </View>
  );
}

function Row({ label, onPress, danger }: { label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [st.row, pressed && { opacity: 0.6 }]}>
      <Text style={{ color: danger ? C.red : C.accent, fontWeight: '700', fontSize: 15 }}>{label}</Text>
      <Text style={{ color: C.dim, fontSize: 20 }}>›</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center' },
  line: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 14, marginTop: 10, borderTopWidth: 1, borderTopColor: C.border },
});
