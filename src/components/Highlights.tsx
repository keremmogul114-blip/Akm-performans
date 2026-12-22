// Veli: öne çıkan gelişim. Son 30 gündeki test rekorları ve Tanita kas / yağ değişimi; yalnız kayıtlı ölçümlerden.
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { Card, H2, Sub } from '@/components/ui';
import { PR, personalRecords } from '@/data/badges';
import { useBodyComp } from '@/data/bodycomp';
import { addDays, today, trDate } from '@/lib/dates';
import { diffOf } from '@/lib/parseTanita';
import { supabase } from '@/lib/supabase';
import { C, F, num2 } from '@/theme';

export function Highlights({ athleteId }: { athleteId: string }) {
  const [prs, setPrs] = useState<PR[] | null>(null);
  const { list } = useBodyComp(athleteId);
  const from = addDays(today(), -30);
  useEffect(() => {
    supabase.from('test_results').select('test_key, value, tested_on').eq('athlete_id', athleteId)
      .then(({ data }) => setPrs(personalRecords((data ?? []) as { test_key: string; value: number; tested_on: string }[]).filter((p) => p.prev != null && p.on >= addDays(today(), -30))));
  }, [athleteId]);
  if (!prs || !list) return null;
  // Son ölçüm 30 gün içindeyse: dönemdeki ilk ölçümle, dönemde tek ölçüm varsa bir öncekiyle karşılaştır
  const last = list[0]?.measured_on >= from ? list[0] : undefined;
  const base = last ? list.filter((x) => x !== last && x.measured_on >= from && x.measured_on < last.measured_on).at(-1) ?? list.find((x) => x.measured_on < last.measured_on) : undefined;
  const body = last && base ? ([['Kas kütlesi', 'muscle_mass', 'kg'], ['Yağ oranı', 'fat_pct', '%']] as const).flatMap(([l, k, u]) => {
    const a = last[k], b = base[k];
    if (a == null || b == null) return [];
    const d = diffOf(Number(a), Number(b));
    return [{ l, t: d === 0 ? 'değişmedi' : `${d > 0 ? '+' : ''}${num2(d)} ${u === '%' ? 'puan' : u}`, s: `${trDate(base.measured_on)} → ${trDate(last.measured_on)}` }];
  }) : [];
  return (
    <Card style={{ backgroundColor: C.greenLight }}>
      <H2>Öne çıkan gelişim</H2>
      {!prs.length && !body.length ? <Sub style={{ fontSize: 14, color: C.text2 }}>Son 30 günde yeni rekor ya da karşılaştırılacak Tanita ölçümü yok.</Sub> : null}
      {prs.slice(0, 3).map((p) => <Line key={p.key} l={p.name} t={`${num2(p.best, p.dp)} ${p.unit}`} s={`Yeni rekor · ${trDate(p.on)} · önceki en iyi ${num2(p.prev!, p.dp)} ${p.unit}`} />)}
      {body.map((x) => <Line key={x.l} l={x.l} t={x.t} s={x.s} />)}
    </Card>
  );
}

const Line = ({ l, t, s }: { l: string; t: string; s: string }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderColor: C.greenLine, paddingTop: 8 }}>
    <View style={{ flex: 1 }}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{l}</Text>
      <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>{s}</Text>
    </View>
    <Text style={{ fontFamily: F.h, fontSize: 18, color: C.greenDark }}>{t}</Text>
  </View>
);
