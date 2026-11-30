import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Chip, Field, GradButton, Ring, T, tap } from '../components/ui';
import { scale } from '../nutrition';
import { BASICS, getByBarcode, searchFoods } from '../off';
import { useStore } from '../store';
import { C, R } from '../theme';
import { Entry, Food, MealKey, MEALS } from '../types';

type Tab = 'search' | 'scan' | 'manual';

export default function AddFood({ visible, meal, date, editing, onClose }: {
  visible: boolean; meal: MealKey; date: string; editing: Entry | null; onClose: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('search');
  const [picked, setPicked] = useState<Food | null>(null);

  useEffect(() => { if (visible) { setTab('search'); setPicked(null); } }, [visible]);

  const food = editing?.food ?? picked;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: 12 }}>
        <View style={st.handle} />
        <View style={st.header}>
          <Pressable hitSlop={12} onPress={() => (picked && !editing ? setPicked(null) : onClose())}>
            <Text style={st.headerBtn}>{picked && !editing ? '‹ Retour' : 'Fermer'}</Text>
          </Pressable>
          <Text style={T.h2}>{editing ? 'Modifier' : 'Ajouter'}</Text>
          <View style={{ width: 60 }} />
        </View>

        {food ? (
          <Portion food={food} initialMeal={editing?.meal ?? meal} date={date} editing={editing} onDone={onClose} />
        ) : (
          <>
            <View style={st.tabs}>
              {([['search', '🔎 Recherche'], ['scan', '📷 Scanner'], ['manual', '✏️ Manuel']] as [Tab, string][]).map(([k, l]) => (
                <Pressable key={k} onPress={() => { tap(); setTab(k); }} style={[st.tab, tab === k && st.tabOn]}>
                  <Text style={[st.tabTxt, tab === k && { color: C.text }]}>{l}</Text>
                </Pressable>
              ))}
            </View>
            <View style={{ flex: 1, paddingBottom: insets.bottom }}>
              {tab === 'search' && <Search onPick={setPicked} />}
              {tab === 'scan' && <Scanner onPick={setPicked} />}
              {tab === 'manual' && <Manual onPick={setPicked} />}
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

function FoodRow({ f, onPress }: { f: Food; onPress: () => void }) {
  return (
    <Pressable onPress={() => { tap(); onPress(); }} style={({ pressed }) => [st.row, pressed && { backgroundColor: C.cardHi }]}>
      {f.image ? <Image source={{ uri: f.image }} style={st.thumb} /> : <View style={[st.thumb, { alignItems: 'center', justifyContent: 'center' }]}><Text style={{ fontSize: 20 }}>🍽️</Text></View>}
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={T.body} numberOfLines={1}>{f.name}</Text>
        <Text style={T.sub} numberOfLines={1}>{f.brand ? `${f.brand} · ` : ''}P {f.protein.toFixed(0)} · G {f.carbs.toFixed(0)} · L {f.fat.toFixed(0)}</Text>
      </View>
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={[T.body, { fontWeight: '700' }]}>{Math.round(f.kcal)}</Text>
        <Text style={[T.sub, { fontSize: 11 }]}>kcal/100g</Text>
      </View>
    </Pressable>
  );
}

function Search({ onPick }: { onPick: (f: Food) => void }) {
  const { recents } = useStore();
  const [q, setQ] = useState('');
  const [res, setRes] = useState<Food[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) { setRes([]); setErr(''); return; }
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true); setErr('');
      searchFoods(term, ctrl.signal)
        .then(setRes)
        .catch((e) => { if (e.name !== 'AbortError') setErr('Pas de connexion ? Essaie les aliments de base.'); })
        .finally(() => setLoading(false));
    }, 450);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q]);

  const term = q.trim().toLowerCase();
  const local = [...recents, ...BASICS.filter((b) => !recents.some((r) => r.name === b.name))]
    .filter((f) => !term || f.name.toLowerCase().includes(term));

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: 16 }}>
        <Field value={q} onChangeText={setQ} placeholder="Nutella, poulet, skyr…" autoFocus returnKeyType="search" autoCorrect={false} />
      </View>
      <FlatList
        keyboardShouldPersistTaps="handled"
        data={[...local.slice(0, term ? 6 : 30), ...res]}
        keyExtractor={(f, i) => (f.code ?? f.name) + i}
        renderItem={({ item }) => <FoodRow f={item} onPress={() => onPick(item)} />}
        ListHeaderComponent={
          <Text style={st.section}>{term ? 'Résultats' : recents.length ? 'Récents & aliments de base' : 'Aliments de base'}</Text>
        }
        ListFooterComponent={
          loading ? <ActivityIndicator color={C.accent} style={{ margin: 20 }} /> :
          err ? <Text style={[T.sub, { textAlign: 'center', margin: 20 }]}>{err}</Text> :
          term && !res.length ? <Text style={[T.sub, { textAlign: 'center', margin: 20 }]}>Rien trouvé en ligne. Essaie le scanner ou l'ajout manuel.</Text> : undefined
        }
      />
    </View>
  );
}

function Scanner({ onPick }: { onPick: (f: Food) => void }) {
  const [perm, request] = useCameraPermissions();
  const [status, setStatus] = useState<'idle' | 'loading' | 'notfound'>('idle');
  const lock = useRef(false);

  if (!perm) return <ActivityIndicator color={C.accent} style={{ marginTop: 40 }} />;
  if (!perm.granted) {
    return (
      <View style={{ padding: 24, alignItems: 'center' }}>
        <Text style={{ fontSize: 50 }}>📷</Text>
        <Text style={[T.h2, { textAlign: 'center', marginVertical: 12 }]}>Autorise la caméra pour scanner les codes-barres</Text>
        <GradButton label="Autoriser" onPress={request} style={{ alignSelf: 'stretch' }} />
      </View>
    );
  }

  const onScan = async ({ data }: { data: string }) => {
    if (lock.current) return;
    lock.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setStatus('loading');
    try {
      const f = await getByBarcode(data);
      if (f) { onPick(f); return; }
      setStatus('notfound');
    } catch { setStatus('notfound'); }
    setTimeout(() => { lock.current = false; setStatus('idle'); }, 2000);
  };

  return (
    <View style={{ flex: 1, padding: 16 }}>
      <View style={st.camWrap}>
        <CameraView style={StyleSheet.absoluteFill} facing="back" barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }} onBarcodeScanned={onScan} />
        <View style={st.frame} />
      </View>
      <Text style={[T.sub, { textAlign: 'center', marginTop: 16, fontSize: 15 }]}>
        {status === 'loading' ? 'Recherche du produit…' : status === 'notfound' ? '😕 Produit introuvable, ajoute-le en manuel' : 'Vise le code-barres du produit'}
      </Text>
    </View>
  );
}

function Manual({ onPick }: { onPick: (f: Food) => void }) {
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [p, setP] = useState('');
  const [c, setC] = useState('');
  const [f, setF] = useState('');
  const n = (v: string) => Number(v.replace(',', '.')) || 0;
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={[T.sub, { marginBottom: 12 }]}>Valeurs pour 100 g (regarde l'étiquette)</Text>
        <Field label="Nom" value={name} onChangeText={setName} placeholder="Ex : Gâteau de mamie" />
        <Field label="Calories" value={kcal} onChangeText={setKcal} keyboardType="decimal-pad" placeholder="0" suffix="kcal" />
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}><Field label="Protéines" value={p} onChangeText={setP} keyboardType="decimal-pad" placeholder="0" suffix="g" /></View>
          <View style={{ flex: 1 }}><Field label="Glucides" value={c} onChangeText={setC} keyboardType="decimal-pad" placeholder="0" suffix="g" /></View>
          <View style={{ flex: 1 }}><Field label="Lipides" value={f} onChangeText={setF} keyboardType="decimal-pad" placeholder="0" suffix="g" /></View>
        </View>
        <GradButton label="Continuer" disabled={!name.trim() || !kcal} onPress={() => onPick({ name: name.trim(), kcal: n(kcal), protein: n(p), carbs: n(c), fat: n(f) })} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Portion({ food, initialMeal, date, editing, onDone }: { food: Food; initialMeal: MealKey; date: string; editing: Entry | null; onDone: () => void }) {
  const { addEntry, updateEntry, removeEntry, targets } = useStore();
  const insets = useSafeAreaInsets();
  const [g, setG] = useState(String(editing?.grams ?? 100));
  const [meal, setMeal] = useState<MealKey>(initialMeal);
  const grams = Number(g.replace(',', '.')) || 0;
  const s = scale(food, grams);

  const save = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (editing) updateEntry(editing.id, grams);
    else addEntry({ date, meal, grams, food });
    onDone();
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 30 }} keyboardShouldPersistTaps="handled">
        <View style={{ alignItems: 'center' }}>
          {food.image ? <Image source={{ uri: food.image }} style={st.bigImg} /> : null}
          <Text style={[T.h2, { textAlign: 'center', fontSize: 24 }]}>{food.name}</Text>
          {food.brand ? <Text style={T.sub}>{food.brand}</Text> : null}
          <View style={{ marginVertical: 22 }}>
            <Ring size={150} stroke={14} progress={s.kcal / targets.kcal}>
              <Text style={{ color: C.text, fontSize: 38, fontWeight: '800' }}>{Math.round(s.kcal)}</Text>
              <Text style={T.sub}>kcal</Text>
            </Ring>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 22, alignSelf: 'stretch' }}>
            <MacroPill label="Protéines" v={s.protein} color={C.protein} />
            <MacroPill label="Glucides" v={s.carbs} color={C.carbs} />
            <MacroPill label="Lipides" v={s.fat} color={C.fat} />
          </View>
        </View>

        <Field label="Quantité" value={g} onChangeText={setG} keyboardType="decimal-pad" suffix="g" />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {[30, 50, 100, 150, 200, 250].map((v) => <Chip key={v} label={`${v} g`} active={grams === v} onPress={() => setG(String(v))} />)}
        </View>

        {!editing && (
          <>
            <Text style={[T.sub, { marginTop: 10, marginBottom: 8, marginLeft: 4, fontWeight: '600' }]}>Repas</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {MEALS.map((m) => <Chip key={m.key} label={`${m.emoji} ${m.label}`} active={meal === m.key} onPress={() => setMeal(m.key)} />)}
            </View>
          </>
        )}

        <GradButton label={editing ? 'Enregistrer' : 'Ajouter au journal'} disabled={grams <= 0} onPress={save} style={{ marginTop: 18 }} />
        {editing && (
          <Pressable onPress={() => { removeEntry(editing.id); onDone(); }} style={{ padding: 18, alignItems: 'center' }}>
            <Text style={{ color: C.red, fontWeight: '700', fontSize: 16 }}>Supprimer</Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function MacroPill({ label, v, color }: { label: string; v: number; color: string }) {
  return (
    <View style={[st.pill, { borderColor: color + '66', backgroundColor: color + '18' }]}>
      <Text style={{ color, fontWeight: '800', fontSize: 16 }} numberOfLines={1}>{v.toFixed(1).replace('.', ',')} g</Text>
      <Text style={T.sub}>{label}</Text>
    </View>
  );
}

const st = StyleSheet.create({
  handle: { width: 40, height: 5, borderRadius: 3, backgroundColor: C.border, alignSelf: 'center', marginBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  headerBtn: { color: C.accent, fontSize: 16, fontWeight: '600', width: 80 },
  tabs: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 14, backgroundColor: C.card, borderRadius: R.md, padding: 4, borderWidth: 1, borderColor: C.border },
  tab: { flex: 1, paddingVertical: 10, borderRadius: R.sm, alignItems: 'center' },
  tabOn: { backgroundColor: C.cardHi },
  tabTxt: { color: C.sub, fontWeight: '600', fontSize: 14 },
  section: { color: C.dim, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1, marginHorizontal: 16, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  thumb: { width: 46, height: 46, borderRadius: 12, backgroundColor: C.card },
  camWrap: { flex: 1, maxHeight: 420, borderRadius: R.lg, overflow: 'hidden', backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  frame: { width: '75%', height: 140, borderWidth: 3, borderColor: '#fff', borderRadius: 18, opacity: 0.85 },
  bigImg: { width: 90, height: 90, borderRadius: 20, marginBottom: 12, backgroundColor: C.card },
  pill: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: R.md, borderWidth: 1 },
});
