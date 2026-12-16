// Performans takibi: haftalık toplam hacim grafiği + egzersiz bazında hacim / kuvvet tablosu (önceki haftaya göre %).
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { Card, Chip, H2, Row, Sub } from '@/components/ui';
import { FitLog, FitPlan, logKey, loggedWeeks, volumeOf, weekVolume } from '@/data/fitness';
import { C, dec, F, fmt } from '@/theme';

const pctTxt = (a: number | null, b: number | null) => {
  if (a == null || b == null || b === 0) return null;
  const p = ((a - b) / b) * 100;
  return { t: `${p > 0 ? '+' : ''}${dec(p, 0)}%`, up: p > 0, zero: Math.round(p) === 0 };
};

export function FitTracker({ plan, logs }: { plan: FitPlan; logs: Map<string, FitLog> }) {
  const [mode, setMode] = useState<'hacim' | 'kuvvet'>('hacim');
  const [day, setDay] = useState(0);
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

  return (
    <Card>
      <H2>Performans takibi</H2>
      <Sub>Haftalık toplam hacim (kg × tekrar)</Sub>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 120 }} accessible accessibilityLabel="Haftalık toplam hacim grafiği">
        {weeks.map((w, i) => (
          <View key={w} style={{ flex: 1, maxWidth: 46, alignItems: 'center', gap: 4 }}>
            <Text style={{ fontFamily: F.b, fontSize: 9, color: C.text3 }} numberOfLines={1}>{vols[i] >= 1000 ? `${dec(vols[i] / 1000, 1)}t` : fmt(vols[i])}</Text>
            <View style={{ width: '100%', height: Math.max(4, (vols[i] / maxV) * 80), borderRadius: 4, backgroundColor: i === weeks.length - 1 ? C.green : C.emerald, opacity: i === weeks.length - 1 ? 1 : 0.55 }} />
            <Text style={{ fontFamily: F.r, fontSize: 10, color: C.text3 }}>H{w}</Text>
          </View>
        ))}
      </View>

      <Row style={{ flexWrap: 'wrap', marginTop: 6 }}>
        <Chip text="Hacim" on={mode === 'hacim'} onPress={() => setMode('hacim')} />
        <Chip text="Kuvvet (kg)" on={mode === 'kuvvet'} onPress={() => setMode('kuvvet')} />
      </Row>
      {plan.days.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {plan.days.map((x, i) => <Chip key={i} text={x.name || `${i + 1}. gün`} on={i === di} onPress={() => setDay(i)} />)}
        </View>
      )}
      <ScrollView horizontal>
        <View>
          <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: C.border2, paddingVertical: 6 }}>
            <Text style={{ width: 190, fontFamily: F.b, fontSize: 12, color: C.text3 }}>Egzersiz</Text>
            {shown.map((w) => <Text key={w} style={{ width: 84, fontFamily: F.b, fontSize: 12, color: C.text3, textAlign: 'right' }}>{w}. hafta</Text>)}
          </View>
          {d.items.map((it) => (
            <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: C.border3, paddingVertical: 7 }}>
              <Text style={{ width: 190, fontFamily: F.s, fontSize: 13, color: C.text, paddingRight: 8 }} numberOfLines={2}>{it.exercise}</Text>
              {shown.map((w) => {
                const l = logs.get(logKey(w, di, it.id));
                const pl = logs.get(logKey(weeks[weeks.indexOf(w) - 1] ?? -1, di, it.id));
                const v = mode === 'hacim' ? volumeOf(l) : l?.weight ?? null;
                const pv = mode === 'hacim' ? volumeOf(pl) : pl?.weight ?? null;
                const ch = pctTxt(v, pv);
                return (
                  <View key={w} style={{ width: 84, alignItems: 'flex-end' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 13, color: v == null ? C.border : C.text }}>{v == null ? '—' : mode === 'hacim' ? fmt(v) : dec(v, v % 1 ? 1 : 0)}</Text>
                    {ch && <Text style={{ fontFamily: F.b, fontSize: 11, color: ch.zero ? C.text3 : ch.up ? C.green : C.bad }}>{ch.t}</Text>}
                  </View>
                );
              })}
            </View>
          ))}
        </View>
      </ScrollView>
      <Sub>Yüzde: bir önceki kayıtlı haftaya göre değişim.</Sub>
    </Card>
  );
}
