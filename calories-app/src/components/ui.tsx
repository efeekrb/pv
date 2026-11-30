import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, LinearGradient as SvgGrad, Stop } from 'react-native-svg';
import { C, GRAD, R } from '../theme';

export const tap = () => Haptics.selectionAsync().catch(() => {});

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle | ViewStyle[] }) {
  return <View style={[s.card, style as any]}>{children}</View>;
}

export function GradButton({ label, onPress, disabled, style }: { label: string; onPress: () => void; disabled?: boolean; style?: ViewStyle }) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => { tap(); onPress(); }}
      style={({ pressed }) => [{ opacity: disabled ? 0.4 : pressed ? 0.85 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }, style]}
    >
      <LinearGradient colors={GRAD} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={s.gradBtn}>
        <Text style={s.gradBtnText}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

export function Chip({ label, active, onPress, color = C.accent }: { label: string; active?: boolean; onPress: () => void; color?: string }) {
  return (
    <Pressable
      onPress={() => { tap(); onPress(); }}
      style={[s.chip, active && { backgroundColor: color + '33', borderColor: color }]}
    >
      <Text style={[s.chipText, active && { color: C.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label?: string; suffix?: string }) {
  const { label, suffix, style, ...rest } = props;
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={s.field}>
        <TextInput placeholderTextColor={C.dim} style={[s.input, style]} {...rest} />
        {suffix ? <Text style={s.suffix}>{suffix}</Text> : null}
      </View>
    </View>
  );
}

export function Ring({ size, stroke, progress, children, colors = GRAD, track = C.border }: {
  size: number; stroke: number; progress: number; children?: React.ReactNode; colors?: readonly [string, string]; track?: string;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress));
  const id = React.useId().replace(/:/g, '');
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <SvgGrad id={id} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={colors[0]} />
            <Stop offset="1" stopColor={colors[1]} />
          </SvgGrad>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={track} strokeWidth={stroke} fill="none" />
        <Circle
          cx={size / 2} cy={size / 2} r={r}
          stroke={`url(#${id})`} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={`${circ} ${circ}`} strokeDashoffset={circ * (1 - p)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

export function Bar({ value, max, color }: { value: number; max: number; color: string }) {
  const p = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <View style={s.barTrack}>
      <View style={[s.barFill, { width: `${p * 100}%`, backgroundColor: value > max * 1.05 ? C.red : color }]} />
    </View>
  );
}

export const T = StyleSheet.create({
  h1: { color: C.text, fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  h2: { color: C.text, fontSize: 20, fontWeight: '700', letterSpacing: -0.3 },
  body: { color: C.text, fontSize: 15 },
  sub: { color: C.sub, fontSize: 13 },
});

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: R.lg, padding: 18, borderWidth: 1, borderColor: C.border },
  gradBtn: { height: 56, borderRadius: R.md, alignItems: 'center', justifyContent: 'center' },
  gradBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  chip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: C.border, backgroundColor: C.card, marginRight: 8, marginBottom: 8 },
  chipText: { color: C.sub, fontWeight: '600', fontSize: 14 },
  label: { color: C.sub, fontSize: 13, fontWeight: '600', marginBottom: 6, marginLeft: 4 },
  field: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: R.md, borderWidth: 1, borderColor: C.border, paddingHorizontal: 16 },
  input: { flex: 1, color: C.text, fontSize: 17, height: 52, outlineStyle: 'none' } as any,
  suffix: { color: C.sub, fontSize: 15, marginLeft: 8 },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: C.border, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
});

/** Alert.alert ne fait rien sur le web → on utilise window.confirm là-bas */
export function confirmAction(title: string, msg: string, okLabel: string, onOk: () => void) {
  const { Alert, Platform } = require('react-native');
  if (Platform.OS === 'web') {
    if ((globalThis as any).confirm?.(`${title}\n${msg}`)) onOk();
    return;
  }
  Alert.alert(title, msg, [{ text: 'Annuler', style: 'cancel' }, { text: okLabel, style: 'destructive', onPress: onOk }]);
}
