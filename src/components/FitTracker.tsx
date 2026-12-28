// Performans takibi: haftalık toplam hacim grafiği + egzersiz bazında hacim / kuvvet / tahmini 1RM tablosu (önceki haftaya göre %).
// Bir egzersize dokununca o egzersizin haftalık grafiği açılır.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { HScroll, stick } from '@/components/kit';
import { Card, Chip, H2, Row, Sub } from '@/components/ui';
import { e1rm, FitItem, FitLog, FitPlan, logKey, loggedWeeks, volumeOf, weekVolume } from '@/data/fitness';
import { C, dec, F, fmt } from '@/theme';

type Mode = 'hacim' | 'kuvvet' | 'e1rm';
const MODE_L: Record<Mode, string> = { hacim: 'Hacim', kuvvet: 'Kuvvet (kg)', e1rm: 'Tahmini 1RM' };
const valOf = (mode: Mode, it: FitItem, l?: FitLog) => (mode === 'hacim' ? volumeOf(l) : mode === 'kuvvet' ? l?.weight ?? null : e1rm(it, l));
const show = (mode: Mode, v: number) => (mode === 'hacim' ? fmt(v) : dec(v, v % 1 ? 1 : 0));

const pctTxt = (a: number | null, b: number | null) => {
  if (a == null || b == null || b === 0) return null;
  const p = ((a - b) / b) * 100;
  return { t: `${p > 0 ? '+' : ''}${dec(p, 0)}%`, up: p > 0, zero: Math.round(p) === 0 };
};

export function FitTracker({ plan, logs }: { plan: FitPlan; logs: Map<string, FitLog> }) {
  const [mode, setMode] = useState<Mode>('hacim');
  const [day, setDay] = useState(0);
  const [pick, setPick] = useState<string | null>(null);
  const weeks = loggedWeeks(plan, logs);
  if (!weeks.length) {
    return (
      <Card>
        <H2>Performans takibi</H2>
        <Sub style={{ fontSize: 14 }}>Ağırlık ve tekrar girildikçe haftalık hacim ve kuvvet gelişimi burada görünür.</Sub>
      </Card>
    );
  }
  const vols = weeks.map((w) => weekVolume(plan, logs, w));
  const maxV = Math.max(...vols, 1);
  const d = plan.days[Math.min(day, plan.days.length - 1)];
  const di = plan.days.indexOf(d);
  const shown = weeks.slice(-8);
  const sel = d.items.find((it) => it.id === pick) ?? d.items.find((it) => weeks.some((w) => valOf(mode, it, logs.get(logKey(w, di, it.id))) != null));
  const series = sel ? weeks.map((w) => ({ w, v: valOf(mode, sel, logs.get(logKey(w, di, sel.id))) })).filter((x) => x.v != null).slice(-12) as { w: number; v: number }[] : [];
  const sMax = Math.max(...series.map((x) => x.v), 1), sMin = Math.min(...series.map((x) => x.v), sMax);

  return (
    <Card>
      <H2>Performans takibi</H2>
      <Sub>Haftalık toplam hacim (kg × tekrar)</Sub>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 120 }} accessible accessibilityLabel="Haftalık toplam hacim grafiği">
        {weeks.map((w, i) => (
          <View key={w} style={{ flex: 1, maxWidth: 46, alignItems: 'center', gap: 4 }}>
            <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }} numberOfLines={1}>{vols[i] >= 1000 ? `${dec(vols[i] / 1000, 1)}t` : fmt(vols[i])}</Text>
            <View style={{ width: '100%', height: Math.max(4, (vols[i] / maxV) * 80), borderRadius: 4, backgroundColor: i === weeks.length - 1 ? C.green : C.emerald, opacity: i === weeks.length - 1 ? 1 : 0.55 }} />
            <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>H{w}</Text>
          </View>
        ))}
      </View>

      <Row style={{ flexWrap: 'wrap', marginTop: 6 }}>
        {(Object.keys(MODE_L) as Mode[]).map((m) => <Chip key={m} text={MODE_L[m]} on={mode === m} onPress={() => setMode(m)} />)}
      </Row>
      {plan.days.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {plan.days.map((x, i) => <Chip key={i} text={x.name || `${i + 1}. gün`} on={i === di} onPress={() => setDay(i)} />)}
        </View>
      )}
      <HScroll table>
        <View>
          <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: C.border2, paddingVertical: 6 }}>
            <Text style={[{ width: 140, fontFamily: F.b, fontSize: 12, color: C.text3 }, stick(C.white)]}>Egzersiz</Text>
            {shown.map((w) => <Text key={w} style={{ width: 84, fontFamily: F.b, fontSize: 12, color: C.text3, textAlign: 'right' }}>{w}. hafta</Text>)}
          </View>
          {d.items.map((it) => (
            <Pressable key={it.id} onPress={() => setPick(it.id)} accessibilityRole="button" accessibilityLabel={`${it.exercise} grafiği`}
              style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: C.border3, paddingVertical: 7, backgroundColor: sel?.id === it.id ? C.greenLight : undefined }}>
              <Text style={[{ width: 140, fontFamily: sel?.id === it.id ? F.b : F.s, fontSize: 13, color: C.text, paddingRight: 8, paddingLeft: 4 }, stick(sel?.id === it.id ? C.greenLight : C.white)]} numberOfLines={2}>{it.exercise}</Text>
              {shown.map((w) => {
                const l = logs.get(logKey(w, di, it.id));
                const pl = logs.get(logKey(weeks[weeks.indexOf(w) - 1] ?? -1, di, it.id));
                const v = valOf(mode, it, l);
                const pv = valOf(mode, it, pl);
                const ch = pctTxt(v, pv);
                return (
                  <View key={w} style={{ width: 84, alignItems: 'flex-end' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 13, color: v == null ? C.border : C.text }}>{v == null ? '—' : show(mode, v)}</Text>
                    {ch && <Text style={{ fontFamily: F.b, fontSize: 12, color: ch.zero ? C.text3 : ch.up ? C.green : C.bad }}>{ch.t}</Text>}
                  </View>
                );
              })}
            </Pressable>
          ))}
        </View>
      </HScroll>
      <Sub>Yüzde: bir önceki kayıtlı haftaya göre değişim. Grafik için bir egzersize dokun.</Sub>
      {mode === 'e1rm' && <Sub>Tahmini 1RM (Epley): ağırlık × (1 + set başına tekrar ÷ 30). Set başına 12 tekrarın üstünde hesaplanmaz; gerçek maksimum testinin yerini tutmaz.</Sub>}

      {sel && (
        <View style={{ gap: 6, marginTop: 4 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{sel.exercise} · {MODE_L[mode]}</Text>
          {series.length < 2 ? (
            <Sub>{series.length ? 'Grafik için en az iki hafta kaydı gerekir.' : mode === 'e1rm' ? 'Bu egzersiz için 1RM hesaplanamıyor (ağırlık yok ya da set başına 12+ tekrar).' : 'Bu egzersizin kaydı yok.'}</Sub>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 110 }} accessible accessibilityLabel={`${sel.exercise} haftalık ${MODE_L[mode]}`}>
              {series.map((x, i) => (
                <View key={x.w} style={{ flex: 1, maxWidth: 46, alignItems: 'center', gap: 4 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text2 }} numberOfLines={1}>{show(mode, x.v)}</Text>
                  <View style={{ width: '100%', height: 8 + ((x.v - sMin * 0.9) / (sMax - sMin * 0.9 || 1)) * 64, borderRadius: 4, backgroundColor: i === series.length - 1 ? C.green : C.emerald, opacity: i === series.length - 1 ? 1 : 0.55 }} />
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>H{x.w}</Text>
                </View>
              ))}
            </View>
          )}
          {series.length >= 2 && (() => { const c = pctTxt(series[series.length - 1].v, series[0].v); return c ? <Text style={{ fontFamily: F.b, fontSize: 13, color: c.zero ? C.text3 : c.up ? C.green : C.bad }}>H{series[0].w} → H{series[series.length - 1].w}: {c.t}</Text> : null; })()}
        </View>
      )}
    </Card>
  );
}
