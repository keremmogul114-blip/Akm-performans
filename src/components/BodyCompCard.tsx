// Tanita vücut analizi kartı: son ölçüm, bir öncekine göre değişim, geçmiş. Antrenör silebilir.
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Card, H2, Row, Sub } from '@/components/ui';
import { BodyComp, deleteBody, useBodyComp } from '@/data/bodycomp';
import { trDate } from '@/lib/dates';
import { EXTRA_KEYS, FIELDS, showVal } from '@/lib/parseTanita';
import { C, dec, F } from '@/theme';

const SEG_L: Record<string, string> = {
  yag_sag_kol: 'Sağ kol', yag_sol_kol: 'Sol kol', yag_sag_bacak: 'Sağ bacak', yag_sol_bacak: 'Sol bacak', yag_govde: 'Gövde',
  kas_sag_kol: 'Sağ kol', kas_sol_kol: 'Sol kol', kas_sag_bacak: 'Sağ bacak', kas_sol_bacak: 'Sol bacak', kas_govde: 'Gövde',
};
// Değişimin yönü: yağ ve viseral düşerse iyi, kas ve yağsız kütle artarsa iyi; kilo nötr
const GOOD: Record<string, 1 | -1 | 0> = { fat_pct: -1, fat_mass: -1, visceral: -1, muscle_mass: 1, ffm: 1, water_pct: 1, metabolic_age: -1 };

export function BodyCompCard({ athleteId, coach, title = 'Vücut analizi (Tanita)' }: { athleteId: string; coach?: boolean; title?: string }) {
  const { list, reload } = useBodyComp(athleteId);
  const [all, setAll] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  if (list === null) return <Card><H2>{title}</H2><ActivityIndicator color={C.green} /></Card>;
  if (!list.length) return (
    <Card>
      <H2>{title}</H2>
      <Sub style={{ fontSize: 14 }}>{coach ? 'Henüz ölçüm yok. "Tanita" sayfasından dosya aktar ya da elle gir.' : 'Henüz vücut analizi ölçümün yok. Ölçüm yapıldığında burada görünür.'}</Sub>
    </Card>
  );
  const [last, prev] = list;
  const shown = FIELDS.filter((f) => last[f.k] != null);
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <H2 style={{ flex: 1 }}>{title}</H2>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text3 }}>{trDate(last.measured_on)}{last.measured_at ? ` · ${last.measured_at}` : ''}</Text>
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {shown.map((f) => {
          const v = last[f.k] as number;
          const p = prev?.[f.k] as number | undefined;
          const d = p != null ? v - p : null;
          const dir = GOOD[f.k] ?? 0;
          const col = d == null || Math.abs(d) < 0.05 || dir === 0 ? C.text3 : d * dir > 0 ? C.greenDark : C.bad;
          return (
            <View key={f.k} accessible accessibilityLabel={`${f.l} ${showVal(v, f.dp)} ${f.u}${d != null ? `, önceki ölçüme göre ${d > 0 ? 'artı' : 'eksi'} ${showVal(Math.round(Math.abs(d) * 100) / 100, f.dp)}` : ''}`}
              style={{ flexGrow: 1, flexBasis: 140, backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 2 }}>
              <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}>{f.l}{f.u ? ` (${f.u})` : ''}</Text>
              <Text style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>{showVal(v, f.dp)}</Text>
              {d != null ? <Text style={{ fontFamily: F.b, fontSize: 12, color: col }}>{d > 0 ? '+' : d < 0 ? '−' : '±'}{showVal(Math.round(Math.abs(d) * 100) / 100, f.dp)} önceki ölçüme göre</Text> : null}
            </View>
          );
        })}
      </View>
      {last.segments && Object.keys(last.segments).length ? <Segments s={last.segments} /> : null}
      {last.raw && EXTRA_KEYS.some((k) => last.raw?.[k]) ? (
        <View style={{ gap: 4 }}>
          <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.6, color: C.text3 }}>EK DEĞERLER</Text>
          {EXTRA_KEYS.filter((k) => last.raw?.[k]).map((k) => (
            <Row key={k} style={{ justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text2 }}>{k}</Text>
              <Text style={{ fontFamily: F.m, fontSize: 14, color: C.text }}>{String(last.raw![k]).replace('.', ',')}</Text>
            </Row>
          ))}
        </View>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => setAll(!all)} style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{all ? 'Geçmişi gizle' : `Tüm ölçümler (${list.length})`}</Text>
      </Pressable>
      {all && list.map((x) => <HistoryRow key={x.id} x={x} open={open === x.id} onToggle={() => setOpen(open === x.id ? null : x.id)} coach={coach} onDeleted={reload} />)}
    </Card>
  );
}

function Segments({ s }: { s: Record<string, number> }) {
  const parts = ['sag_kol', 'sol_kol', 'sag_bacak', 'sol_bacak', 'govde'];
  const hasKg = Object.keys(s).some((k) => k.startsWith('yagkg_'));
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.6, color: C.text3 }}>BÖLGESEL</Text>
      <Row style={{ gap: 6 }}>
        <Text style={{ flex: 1.3, fontFamily: F.s, fontSize: 12, color: C.text3 }}></Text>
        <Text style={{ flex: 1, fontFamily: F.s, fontSize: 12, color: C.text3, textAlign: 'right' }}>Yağ %</Text>
        {hasKg ? <Text style={{ flex: 1, fontFamily: F.s, fontSize: 12, color: C.text3, textAlign: 'right' }}>Yağ kg</Text> : null}
        <Text style={{ flex: 1, fontFamily: F.s, fontSize: 12, color: C.text3, textAlign: 'right' }}>Kas kg</Text>
      </Row>
      {parts.filter((p) => s[`yag_${p}`] != null || s[`kas_${p}`] != null).map((p) => (
        <Row key={p} style={{ gap: 6 }}>
          <Text style={{ flex: 1.3, fontFamily: F.s, fontSize: 14, color: C.text }}>{SEG_L[`yag_${p}`]}</Text>
          <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14, color: C.text, textAlign: 'right' }}>{s[`yag_${p}`] != null ? dec(s[`yag_${p}`], 1) : '—'}</Text>
          {hasKg ? <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14, color: C.text, textAlign: 'right' }}>{s[`yagkg_${p}`] != null ? dec(s[`yagkg_${p}`], 2) : '—'}</Text> : null}
          <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14, color: C.text, textAlign: 'right' }}>{s[`kas_${p}`] != null ? dec(s[`kas_${p}`], 1) : '—'}</Text>
        </Row>
      ))}
    </View>
  );
}

function HistoryRow({ x, open, onToggle, coach, onDeleted }: { x: BodyComp; open: boolean; onToggle: () => void; coach?: boolean; onDeleted: () => void }) {
  const [ask, setAsk] = useState(false);
  const short = [x.weight != null ? `${showVal(x.weight, 1)} kg` : null, x.fat_pct != null ? `yağ %${dec(x.fat_pct, 1)}` : null, x.muscle_mass != null ? `kas ${dec(x.muscle_mass, 1)} kg` : null].filter(Boolean).join(' · ');
  return (
    <View style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 6 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={onToggle} style={{ minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Text style={{ width: 96, fontFamily: F.b, fontSize: 14, color: C.text }}>{trDate(x.measured_on)}</Text>
        <Text style={{ flex: 1, fontFamily: F.r, fontSize: 14, color: C.text2 }}>{short || '—'}</Text>
      </Pressable>
      {open && (
        <View style={{ gap: 4, paddingLeft: 4 }}>
          {FIELDS.filter((f) => x[f.k] != null).map((f) => (
            <Row key={f.k} style={{ justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text2 }}>{f.l}</Text>
              <Text style={{ fontFamily: F.m, fontSize: 14, color: C.text }}>{showVal(x[f.k] as number, f.dp)} {f.u}</Text>
            </Row>
          ))}
          {x.device ? <Sub>Cihaz: {x.device}</Sub> : null}
          {coach && (ask ? (
            <Row>
              <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: C.bad }}>Bu ölçüm silinsin mi?</Text>
              <Pressable accessibilityRole="button" onPress={async () => { await deleteBody(x.id); onDeleted(); }} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Sil</Text>
              </Pressable>
              <Pressable accessibilityRole="button" onPress={() => setAsk(false)} style={{ minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text2 }}>Vazgeç</Text>
              </Pressable>
            </Row>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setAsk(true)} style={{ minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Ölçümü sil</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}
