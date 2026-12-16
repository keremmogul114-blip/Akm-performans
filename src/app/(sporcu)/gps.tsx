import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { BackBtn } from '@/components/Shell';
import { Card, Grid, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { GPS_SESSIONS, GPS_WEEK, PERSONAL_VMAX } from '@/data/mock';
import { useStore } from '@/data/store';
import { supabase } from '@/lib/supabase';
import { C, dec, F, fmt } from '@/theme';

const ZC = ['#E6F6EF', '#BFE7D5', '#5CCB9F', '#00805A', '#0B3D2C'];
const ZN = (v: number) => [
  ['Yürüme / hafif', `0–${dec(v * 0.5)} km/sa · %50 altı`],
  ['Orta tempo', `${dec(v * 0.5)}–${dec(v * 0.7)} · %50–70`],
  ['Yüksek hız', `${dec(v * 0.7)}–${dec(v * 0.85)} · %70–85`],
  ['Çok yüksek', `${dec(v * 0.85)}–${dec(v * 0.95)} · %85–95`],
  ['Maksimal', `${dec(v * 0.95)} üstü · %95 üstü`],
];

function Kpi({ l, v, u }: { l: string; v: string; u?: string }) {
  return (
    <View style={{ flexBasis: '31%', flexGrow: 1, padding: 10, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.06)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', gap: 2 }}>
      <Text style={{ fontFamily: F.s, fontSize: 11, color: C.onDark }}>{l}</Text>
      <Text style={{ fontFamily: F.h, fontSize: 17, color: C.white }}>{v}{u ? <Text style={{ fontFamily: F.s, fontSize: 11, color: C.onDark }}> {u}</Text> : null}</Text>
    </View>
  );
}

type Row = {
  session_date: string; duration_min: number | null; total_distance: number | null; hsr: number | null; sprint_distance: number | null;
  max_velocity: number | null; accelerations: number | null; decelerations: number | null; player_load: number | null; high_metabolic_load: number | null;
  gps_documents: { session_kind: string; md_label: string | null } | null;
};
const v = (n: number | null, d = 0, u = '') => (n == null ? 'Belgede yok' : `${d ? dec(n, d) : fmt(Math.round(n))}${u ? ' ' + u : ''}`);

// Gerçek mod: yalnızca antrenörün onayladığı GPS verileri
function RealGps() {
  const { profile } = useStore();
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    if (!profile) return;
    supabase.from('gps_data')
      .select('session_date, duration_min, total_distance, hsr, sprint_distance, max_velocity, accelerations, decelerations, player_load, high_metabolic_load, gps_documents(session_kind, md_label)')
      .eq('athlete_id', profile.id).order('session_date', { ascending: false }).limit(20)
      .then(({ data }) => setRows((data as unknown as Row[]) ?? []));
  }, [profile]);
  return (
    <Screen title="GPS verilerim" sub="Yalnızca antrenörünün onayladığı veriler" back={<BackBtn to="/ana" />}>
      {!rows ? <ActivityIndicator color={C.green} /> : rows.length === 0 ? (
        <Card>
          <H2>Henüz onaylı GPS verin yok</H2>
          <Sub style={{ fontSize: 14, lineHeight: 20 }}>Antrenörün GPS raporunu yükleyip onayladığında mesafe, yüksek hızda koşu, sprint ve hız verilerin burada görünecek.</Sub>
        </Card>
      ) : rows.map((r, k) => (
        <Card key={k}>
          <Row style={{ justifyContent: 'space-between' }}>
            <H2>{new Date(r.session_date).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' })}</H2>
            <Pill text={[r.gps_documents?.session_kind, r.gps_documents?.md_label].filter(Boolean).join(' · ')} tone={r.gps_documents?.session_kind === 'Maç' ? 'solid' : 'ok'} />
          </Row>
          {[
            ['Süre', v(r.duration_min, 0, 'dk')], ['Toplam mesafe', v(r.total_distance, 0, 'm')], ['HSR', v(r.hsr, 0, 'm')],
            ['Sprint', v(r.sprint_distance, 0, 'm')], ['Maks. hız', v(r.max_velocity, 1, 'km/sa')],
            ['İvme / Yavaşlama', r.accelerations == null && r.decelerations == null ? 'Belgede yok' : `${r.accelerations ?? '—'} / ${r.decelerations ?? '—'}`],
            ['Player Load', v(r.player_load, 0, 'AU')], ['High Metabolic Load', v(r.high_metabolic_load, 0, 'm')],
          ].map(([l, val]) => (
            <Row key={l} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
              <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text2 }}>{l}</Text>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: val === 'Belgede yok' ? C.text4 : C.text }}>{val}</Text>
            </Row>
          ))}
        </Card>
      ))}
    </Screen>
  );
}

export default function Gps() {
  const { demo } = useStore();
  if (!demo) return <RealGps />;
  return <DemoGps />;
}

function DemoGps() {
  const [i, setI] = useState(0);
  const s = GPS_SESSIONS[i];
  const match = GPS_SESSIONS.find((x) => x.match)!;
  const pct = Math.round((s.vmax / PERSONAL_VMAX) * 100);
  const zn = ZN(PERSONAL_VMAX);

  return (
    <Screen title="GPS verilerim" sub="Yalnızca antrenörünün onayladığı veriler" back={<BackBtn to="/ana" />} maxWidth={1000}>
      <Row style={{ gap: 8 }}>
        {GPS_SESSIONS.map((x, k) => {
          const on = k === i;
          return (
            <Pressable key={x.id} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setI(k)}
              style={{ flex: 1, maxWidth: 140, minHeight: 52, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? C.text : C.border, backgroundColor: on ? C.text : C.white }}>
              <Text style={{ fontFamily: F.b, fontSize: 13, color: on ? C.white : C.text2 }}>{x.day}</Text>
              <Text style={{ fontFamily: F.m, fontSize: 11, color: on ? C.white : C.text3 }}>{x.md}</Text>
            </Pressable>
          );
        })}
      </Row>

      <Grid min={380}>
        <View style={{ backgroundColor: C.black, borderRadius: 20, padding: 16, gap: 12, overflow: 'hidden' }}>
          <View style={{ position: 'absolute', right: 18, top: 0, width: 14, height: 48, borderBottomLeftRadius: 7, borderBottomRightRadius: 7, backgroundColor: C.emerald }} />
          <View style={{ position: 'absolute', right: 40, top: 0, width: 14, height: 30, borderBottomLeftRadius: 7, borderBottomRightRadius: 7, backgroundColor: C.emerald }} />
          <View>
            <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.8, color: C.emerald }}>{s.kind}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 13, color: C.onDark }}>{s.long}</Text>
          </View>
          <Row style={{ alignItems: 'baseline', gap: 6 }}>
            <Text style={{ fontFamily: F.hBlack, fontSize: 42, color: C.white }}>{fmt(s.dist)}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 15, color: C.onDark }}>m</Text>
          </Row>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.white }}>
            Toplam mesafe · <Text style={{ fontFamily: F.b, color: C.emerald }}>{s.match ? 'son maç' : `son maçının %${Math.round((s.dist / match.dist) * 100)}'i`}</Text>
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Kpi l="Süre" v={String(s.dur)} u="dk" />
            <Kpi l="HSR" v={fmt(s.hsr)} u="m" />
            <Kpi l="Sprint" v={String(s.spr)} u="m" />
            <Kpi l="Maks. hız km/sa" v={dec(s.vmax)} />
            <Kpi l="İvme / Yav." v={`${s.acc} / ${s.dec}`} />
            <Kpi l="Player Load" v={fmt(s.pl)} u="AU" />
          </View>
          <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Text style={{ fontFamily: F.r, fontSize: 11, color: C.onDark }}>
              High Metabolic Load: {s.hml === null ? 'bu raporda yok' : fmt(s.hml) + ' m'}
            </Text>
            <Row style={{ gap: 4 }}>
              <Icon name="check" size={13} color={C.emerald} stroke={2.6} />
              <Text style={{ fontFamily: F.b, fontSize: 11, color: C.emerald }}>Antrenör onayladı</Text>
            </Row>
          </Row>
        </View>

        <View style={{ gap: 12 }}>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>Hız tavanı</H2>
              <Text style={{ fontFamily: F.h, fontSize: 18, color: C.green }}>%{pct}</Text>
            </Row>
            <View style={{ height: 12, borderRadius: 6, backgroundColor: C.border3 }}>
              <View style={{ width: `${Math.min(pct, 100)}%`, height: 12, borderRadius: 6, backgroundColor: C.green }} />
              <View style={{ position: 'absolute', left: '95%', top: -4, width: 2, height: 20, backgroundColor: C.text }} />
            </View>
            <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Sub>Bu seans: <Text style={{ fontFamily: F.b, color: C.text }}>{dec(s.vmax)} km/sa</Text></Sub>
              <Sub>Kişisel en yüksek: <Text style={{ fontFamily: F.b, color: C.text }}>{dec(PERSONAL_VMAX)} km/sa</Text></Sub>
            </Row>
            <Sub>Çizgi %95 seviyesini gösterir. Hedef: haftada en az bir kez bu seviyenin üstüne çıkmak.</Sub>
          </Card>

          <Card>
            <View>
              <H2>Hız bölgelerim</H2>
              <Sub>Bölgeler senin en yüksek hızına ({dec(PERSONAL_VMAX)} km/sa) göre hesaplanır.</Sub>
            </View>
            <View style={{ flexDirection: 'row', height: 18, borderRadius: 9, overflow: 'hidden', backgroundColor: C.border3 }}>
              {s.zones.map((m, k) => <View key={k} style={{ width: `${(m / s.dist) * 100}%`, backgroundColor: ZC[k] }} />)}
            </View>
            <View>
              {s.zones.map((m, k) => (
                <Row key={k} style={{ paddingVertical: 8, borderTopWidth: 1, borderColor: C.border3 }}>
                  <View style={{ width: 12, height: 12, borderRadius: 4, backgroundColor: ZC[k], borderWidth: k === 0 ? 1 : 0, borderColor: C.greenLine }} />
                  <Text style={{ flex: 1, fontFamily: F.b, fontSize: 13, color: C.text }}>
                    {zn[k][0]} <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{zn[k][1]}</Text>
                  </Text>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>{fmt(m)} m</Text>
                </Row>
              ))}
            </View>
          </Card>
        </View>

        <Card>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1 }}>
              <H2>Bu hafta · toplam mesafe</H2>
              <Sub>14–20 Aralık · Maç: 21 Aralık</Sub>
            </View>
            <Pill text="ACWR 1,08" />
          </Row>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 150 }} accessible accessibilityLabel="Haftalık günlük mesafe grafiği">
            {GPS_WEEK.map((w) => (
              <View key={w.d} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', gap: 4, height: '100%' }}>
                <Text style={{ fontFamily: F.b, fontSize: 10, color: C.text2 }}>{w.off ? 'İzin' : `${w.plan ? '~' : ''}${dec(w.v / 1000)}k`}</Text>
                <View style={{
                  width: '100%', height: w.off ? 4 : Math.round((w.v / 10840) * 118), borderTopLeftRadius: 6, borderTopRightRadius: 6,
                  backgroundColor: w.off ? C.border2 : w.plan ? 'transparent' : w.match ? C.text : C.green,
                  borderWidth: w.plan ? 1.5 : 0, borderStyle: 'dashed', borderColor: '#9AA59F',
                }} />
              </View>
            ))}
          </View>
          <Row style={{ gap: 8 }}>
            {GPS_WEEK.map((w) => (
              <View key={w.d} style={{ flex: 1, alignItems: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 10, color: C.text }}>{w.md}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 10, color: C.text3 }}>{w.d}</Text>
              </View>
            ))}
          </Row>
          <Row style={{ gap: 8 }}>
            {[['Mesafe', '27,4 km'], ['HSR', '1 880 m'], ['Sprint', '526 m']].map(([l, v]) => (
              <View key={l} style={{ flex: 1, padding: 10, borderRadius: 12, backgroundColor: C.bg }}>
                <Sub>{l}</Sub>
                <Text style={{ fontFamily: F.h, fontSize: 15, color: C.text }}>{v}</Text>
              </View>
            ))}
          </Row>
        </Card>

        <View style={{ gap: 12 }}>
          <Card>
            <H2>Kanat ortalamasına göre · son maç</H2>
            {[
              { n: 'Toplam mesafe', me: 10840, avg: 10120, max: 12000 },
              { n: 'Yüksek hızda koşu (HSR)', me: 812, avg: 820, max: 1000 },
              { n: 'Sprint', me: 264, avg: 260, max: 320 },
            ].map((p) => (
              <View key={p.n} style={{ gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text }}>{p.n}</Text>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>{fmt(p.me)} m <Text style={{ fontFamily: F.r, color: C.text3 }}>/ ort. {fmt(p.avg)} m</Text></Text>
                </Row>
                <View style={{ height: 8, borderRadius: 4, backgroundColor: C.border3 }}>
                  <View style={{ width: `${(p.me / p.max) * 100}%`, height: 8, borderRadius: 4, backgroundColor: C.green }} />
                  <View style={{ position: 'absolute', top: -3, left: `${(p.avg / p.max) * 100}%`, width: 2, height: 14, backgroundColor: C.text }} />
                </View>
              </View>
            ))}
            <Sub>Siyah çizgi kanat oyuncularının ortalaması.</Sub>
          </Card>
          <View style={{ backgroundColor: C.greenLight, borderColor: C.greenLine, borderWidth: 1, borderRadius: 18, padding: 14, flexDirection: 'row', gap: 12 }}>
            <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.h, fontSize: 13, color: C.white }}>KM</Text>
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>Antrenörden not</Text>
              <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.text2 }}>Haftalık HSR hedefin 2 200 m. MD-2'de 300 m daha yüksek hızda koşu var. MD-1 hafif geçecek.</Text>
            </View>
          </View>
        </View>
      </Grid>
    </Screen>
  );
}
