// Tek serilik çizgi grafiği (SVG). Noktaya dokununca tarih ve değer üstte yazar. Değerler yuvarlanmaz.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline, Rect } from 'react-native-svg';

import { diffDays, trDate } from '@/lib/dates';
import { C, F, num2 } from '@/theme';

export type Pt = { on: string; v: number };
export function LineChart({ pts, unit, title, band }: { pts: Pt[]; unit?: string; title: string; band?: [number, number] }) {
  const [w, setW] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  if (!pts.length) return null;
  const s = [...pts].sort((a, b) => a.on.localeCompare(b.on));
  const i = pick != null && pick < s.length ? pick : s.length - 1;
  const vs = [...s.map((p) => p.v), ...(band ?? [])];
  const lo = Math.min(...vs), hi = Math.max(...vs), H = 150, P = 14;
  const span = Math.max(1, diffDays(s[0].on, s[s.length - 1].on));
  const x = (p: Pt) => (s.length === 1 ? w / 2 : P + (diffDays(s[0].on, p.on) / span) * (w - 2 * P));
  const y = (v: number) => (hi === lo ? H / 2 : P + (1 - (v - lo) / (hi - lo)) * (H - 2 * P));
  const u = unit ? ` ${unit}` : '';
  return (
    <View style={{ gap: 6 }}>
      <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>{num2(s[i].v)}{u} <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text3 }}>{trDate(s[i].on)}</Text></Text>
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: H }} accessible={false}>
        {w > 0 && (
          <Svg width={w} height={H} accessibilityLabel={`${title}: ${s.map((p) => `${trDate(p.on)} ${num2(p.v)}${u}`).join(', ')}`}>
            {band ? <Rect x={0} width={w} y={y(band[1])} height={Math.max(1, y(band[0]) - y(band[1]))} fill={C.greenLight} /> : null}
            {[P, H - P].map((g) => <Line key={g} x1={0} x2={w} y1={g} y2={g} stroke={C.border2} strokeWidth={1} />)}
            <Polyline points={s.map((p) => `${x(p)},${y(p.v)}`).join(' ')} fill="none" stroke={C.green} strokeWidth={2} strokeLinejoin="round" />
            {s.map((p, k) => <Circle key={k} cx={x(p)} cy={y(p.v)} r={k === i ? 6 : 4} fill={k === i ? C.text : C.green} stroke={C.white} strokeWidth={2} />)}
          </Svg>
        )}
        {w > 0 && s.map((p, k) => (
          // Dokunma alanı: komşu noktaların ortasına kadar uzanır
          <Pressable key={k} accessibilityRole="button" accessibilityLabel={`${trDate(p.on)}: ${num2(p.v)}${u}`} onPress={() => setPick(k)}
            style={{ position: 'absolute', top: 0, height: H, left: k ? (x(s[k - 1]) + x(p)) / 2 : 0, width: (k < s.length - 1 ? (x(p) + x(s[k + 1])) / 2 : w) - (k ? (x(s[k - 1]) + x(p)) / 2 : 0) }} />
        ))}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{trDate(s[0].on)}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{s.length > 1 ? trDate(s[s.length - 1].on) : ''}</Text>
      </View>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>En düşük {num2(Math.min(...s.map((p) => p.v)))} · en yüksek {num2(Math.max(...s.map((p) => p.v)))}{u}</Text>
      {s.length === 1 ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>Tek ölçüm var; çizgi ikinci ölçümle oluşur.</Text> : null}
    </View>
  );
}
