import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Circle, Defs, Line, LinearGradient as SG, Path, Stop } from 'react-native-svg';
import { Card, Field, GradButton, T } from '../components/ui';
import { dayKey, shiftDay, sum } from '../nutrition';
import { useStore } from '../store';
import { C, GRAD } from '../theme';

const DAYS = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];

export default function Progress() {
  const insets = useSafeAreaInsets();
  const { entries, targets, weights, logWeight, profile } = useStore();
  const [kg, setKg] = useState('');
  const [w, setW] = useState(0);

  const today = dayKey();
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = shiftDay(today, i - 6);
    const [y, m, dd] = d.split('-').map(Number);
    return { d, kcal: sum(entries.filter((e) => e.date === d)).kcal, label: DAYS[new Date(y, m - 1, dd).getDay()] };
  });
  const logged = week.filter((x) => x.kcal > 0);
  const avg = logged.length ? Math.round(logged.reduce((a, x) => a + x.kcal, 0) / logged.length) : 0;
  const maxK = Math.max(targets.kcal * 1.3, ...week.map((x) => x.kcal));

  // streak
  let streak = 0;
  for (let d = today; entries.some((e) => e.date === d); d = shiftDay(d, -1)) streak++;

  const last = weights[weights.length - 1];
  const first = weights[0];
  const diff = last && first ? last.kg - first.kg : 0;
  const bmi = profile && last ? last.kg / Math.pow(profile.height / 100, 2) : 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingTop: insets.top + 12, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
        <Text style={[T.h1, { marginBottom: 16 }]}>Progrès</Text>

        <View style={{ flexDirection: 'row', gap: 10, marginBottom: 14 }}>
          <LinearGradient colors={['#FF8A3D', '#FF5CA8']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.tile}>
            <Text style={st.tileBig}>🔥 {streak}</Text>
            <Text style={st.tileSub}>jour{streak > 1 ? 's' : ''} d'affilée</Text>
          </LinearGradient>
          <LinearGradient colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.tile}>
            <Text style={st.tileBig}>{avg}</Text>
            <Text style={st.tileSub}>kcal / jour (moy. 7j)</Text>
          </LinearGradient>
        </View>

        <Card>
          <Text style={T.h2}>Cette semaine</Text>
          <Text style={[T.sub, { marginBottom: 16 }]}>Objectif : {targets.kcal} kcal</Text>
          <View style={{ height: 160, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <View style={[st.goalLine, { bottom: (targets.kcal / maxK) * 140 + 20 }]} />
            {week.map((x) => {
              const h = Math.max(4, (x.kcal / maxK) * 140);
              const over = x.kcal > targets.kcal * 1.05;
              return (
                <View key={x.d} style={{ alignItems: 'center', flex: 1 }}>
                  <LinearGradient colors={over ? ['#FF5C5C', '#FF8A3D'] : GRAD} style={{ width: 22, height: h, borderRadius: 8, opacity: x.kcal ? 1 : 0.25 }} />
                  <Text style={[T.sub, { marginTop: 6, fontWeight: x.d === today ? '800' : '500', color: x.d === today ? C.text : C.sub }]}>{x.label}</Text>
                </View>
              );
            })}
          </View>
        </Card>

        <Card style={{ marginTop: 14 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={T.h2}>Poids</Text>
              <Text style={T.sub}>{weights.length} pesée{weights.length > 1 ? 's' : ''}{bmi ? ` · IMC ${bmi.toFixed(1)}` : ''}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[T.h1, { fontSize: 28 }]}>{last ? last.kg.toFixed(1).replace('.', ',') : '–'} <Text style={{ fontSize: 15, color: C.sub }}>kg</Text></Text>
              {weights.length > 1 && <Text style={{ color: diff <= 0 ? C.green : C.orange, fontWeight: '700' }}>{diff > 0 ? '+' : ''}{diff.toFixed(1).replace('.', ',')} kg</Text>}
            </View>
          </View>
          <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: 150, marginTop: 14 }}>
            {w > 0 && <WeightChart data={weights.slice(-30)} width={w} height={150} />}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end', marginTop: 14 }}>
            <View style={{ flex: 1 }}><Field value={kg} onChangeText={setKg} keyboardType="decimal-pad" placeholder="Poids du jour (kg)" /></View>
            <GradButton label="OK" style={{ width: 80, marginBottom: 14 }} disabled={!(Number(kg.replace(',', '.')) > 20)} onPress={() => { logWeight(today, Number(kg.replace(',', '.'))); setKg(''); }} />
          </View>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function WeightChart({ data, width, height }: { data: { date: string; kg: number }[]; width: number; height: number }) {
  if (data.length < 2) {
    return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><Text style={T.sub}>Ajoute au moins 2 pesées pour voir la courbe 📈</Text></View>;
  }
  const pad = 10;
  const vals = data.map((d) => d.kg);
  const min = Math.min(...vals) - 0.5, max = Math.max(...vals) + 0.5;
  const pts = data.map((d, i) => [pad + (i / (data.length - 1)) * (width - pad * 2), pad + (1 - (d.kg - min) / (max - min)) * (height - pad * 2)]);
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join(' ');
  const area = `${line} L${pts[pts.length - 1][0]},${height} L${pts[0][0]},${height} Z`;
  const lastP = pts[pts.length - 1];
  return (
    <Svg width={width} height={height}>
      <Defs>
        <SG id="wl" x1="0" y1="0" x2="1" y2="0"><Stop offset="0" stopColor={GRAD[0]} /><Stop offset="1" stopColor={GRAD[1]} /></SG>
        <SG id="wa" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={GRAD[0]} stopOpacity="0.35" /><Stop offset="1" stopColor={GRAD[0]} stopOpacity="0" /></SG>
      </Defs>
      {[0.25, 0.5, 0.75].map((f) => <Line key={f} x1={0} x2={width} y1={height * f} y2={height * f} stroke={C.border} strokeDasharray="4 6" />)}
      <Path d={area} fill="url(#wa)" />
      <Path d={line} stroke="url(#wl)" strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      <Circle cx={lastP[0]} cy={lastP[1]} r={6} fill={GRAD[1]} stroke={C.card} strokeWidth={3} />
    </Svg>
  );
}

const st = StyleSheet.create({
  tile: { flex: 1, borderRadius: 22, padding: 16 },
  tileBig: { color: '#fff', fontSize: 28, fontWeight: '800' },
  tileSub: { color: '#ffffffcc', fontSize: 13, fontWeight: '600', marginTop: 2 },
  goalLine: { position: 'absolute', left: 0, right: 0, height: 0, borderTopWidth: 1, borderStyle: 'dashed', borderColor: C.sub },
});
