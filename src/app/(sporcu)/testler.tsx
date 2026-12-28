import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';

import { Pressable } from 'react-native';
import { EmptyState } from '@/components/kit';
import { BackBtn } from '@/components/Shell';
import { ProgressShare } from '@/components/ProgressShare';
import { Btn, Card, Chip, Grid, H2, NormBadge, Row, Screen, Segmented, Sub, SubTabs } from '@/components/ui';
import { TEST_TABS } from '@/data/tabs';
import { router } from 'expo-router';

import { LAST_TEST_DAY, Norm, TEST_MONTHS, TESTS } from '@/data/mock';
import { gradeOf, useNorms } from '@/data/norms';
import { catLabel, SectionKey, sectionOf, SECTIONS, TEST_CATALOG } from '@/data/tests';
import { useStore } from '@/data/store';
import { supabase } from '@/lib/supabase';
import { C, dec, F } from '@/theme';

function LineChart({ vals, labels, lowBetter, width }: { vals: number[]; labels: string[]; lowBetter?: boolean; width: number }) {
  const H = 150, top = 18, bottom = 118, pad = 14;
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const step = vals.length > 1 ? (width - pad * 2) / (vals.length - 1) : 0;
  const pts = vals.map((v, i) => ({
    x: vals.length > 1 ? pad + i * step : width / 2,
    y: vals.length < 2 ? (top + bottom) / 2 : lowBetter ? top + ((v - min) / span) * (bottom - top) : bottom - ((v - min) / span) * (bottom - top),
  }));
  const line = 'M' + pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L');
  const area = `${line} L${pts[pts.length - 1].x} ${bottom + 6} L${pts[0].x} ${bottom + 6} Z`;
  return (
    <Svg width={width} height={H}>
      {[top, (top + bottom) / 2, bottom].map((y) => <Line key={y} x1={0} x2={width} y1={y} y2={y} stroke={C.border3} />)}
      {pts.length > 1 && <Path d={area} fill={C.emerald} opacity={0.12} />}
      {pts.length > 1 && <Path d={line} fill="none" stroke={C.green} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" />}
      {pts.map((p, i) => <Circle key={i} cx={p.x} cy={p.y} r={4.5} fill={C.white} stroke={C.green} strokeWidth={2.5} />)}
      {pts.map((p, i) => (
        <SvgText key={`t${i}`} x={pts.length > 1 && i === 0 ? 0 : pts.length > 1 && i === pts.length - 1 ? width : p.x} y={H - 6} fontSize={12} fontFamily="Inter_400Regular" fill={C.text4} textAnchor={pts.length < 2 ? 'middle' : i === 0 ? 'start' : i === pts.length - 1 ? 'end' : 'middle'}>{labels[i]}</SvgText>
      ))}
    </Svg>
  );
}

type Series = { key: string; name: string; cat: string; unit: string; dp: number; lowBetter?: boolean; vals: number[]; labels: string[]; norm?: Norm; hint: string };
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export default function Testler() {
  const { demo, profile } = useStore();
  const [k, setK] = useState('');
  const [cat, setCat] = useState('');
  const [sec, setSec] = useState<SectionKey | ''>('');
  const [w, setW] = useState(0);
  const [real, setReal] = useState<Series[] | null>(null);
  const norms = useNorms();

  useEffect(() => {
    if (demo || !profile) return;
    supabase.from('test_results').select('test_key, value, tested_on').eq('athlete_id', profile.id).order('tested_on')
      .then(({ data }) => {
        const out: Series[] = [];
        for (const t of TEST_CATALOG) {
          const rows = (data ?? []).filter((r) => r.test_key === t.key);
          if (!rows.length) continue;
          out.push({
            ...t, vals: rows.map((r) => Number(r.value)),
            labels: rows.map((r) => { const d = new Date(r.tested_on); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; }),
            hint: sectionOf(t.cat) === 'vucut' ? 'Vücut ölçümleri gelişimini izlemek içindir; yüksek ya da düşük olması tek başına iyi/kötü demek değildir.' : t.lowBetter ? 'Daha düşük değer daha iyi.' : 'Daha yüksek değer daha iyi.',
          });
        }
        setReal(out);
      });
  }, [demo, profile]);

  const age = profile?.birth_year ? new Date().getFullYear() - profile.birth_year : null;
  const series: Series[] | null = demo ? TESTS.map((t) => ({ ...t, labels: TEST_MONTHS }))
    : real?.map((x) => ({ ...x, norm: gradeOf(norms, x.key, x.vals[x.vals.length - 1], profile?.sex, age) ?? undefined })) ?? null;

  if (!series) return <Screen title="Testlerim" back={<BackBtn to="/ana" />}><ActivityIndicator color={C.green} /></Screen>;
  if (series.length === 0) {
    return (
      <Screen title="Testlerim" back={<BackBtn to="/ana" />} sub="Test sonuçların burada görünecek">
        <SubTabs items={TEST_TABS} />
        <Card>
          <EmptyState title="Henüz test sonucun yok" text="Antrenörün test günü sonuçlarını girdiğinde gelişim grafiklerin burada çıkacak." action={<Btn title="Hocana yaz" kind="ghost" onPress={() => router.push('/mesajlar')} />} />
        </Card>
      </Screen>
    );
  }

  // Ana başlık → kategori → test; yalnız ölçümü olanlar
  const secs = SECTIONS.filter((x) => series.some((t) => sectionOf(t.cat) === x.k));
  const curSec = secs.find((x) => x.k === sec)?.k ?? secs[0]?.k ?? 'performans';
  const cats = [...new Set(series.filter((x) => sectionOf(x.cat) === curSec).map((x) => x.cat))];
  const curCat = cats.includes(cat) ? cat : cats[0];
  const inCat = series.filter((x) => x.cat === curCat);
  const t = inCat.find((x) => x.key === k) ?? inCat[0];
  const last = t.vals[t.vals.length - 1];
  const diff = last - t.vals[0];
  const unit = t.unit === '/ 21' ? 'puan' : t.unit;
  const improved = t.lowBetter ? diff < 0 : diff > 0;

  return (
    <Screen title="Testlerim" back={<BackBtn to="/ana" />} sub={demo ? 'Son 6 ay · yaş ve cinsiyet normuna göre' : `${series.length} test · tüm ölçümler`}>
      <SubTabs items={TEST_TABS} />
      {!demo && profile && (
        <Row style={{ flexWrap: 'wrap' }}>
          <Btn title="Ölçüm raporum (PDF)" kind="ghost" onPress={() => router.push(`/rapor/${profile.id}`)} />
        </Row>
      )}
      {secs.length > 1 && <Segmented items={secs.map((x) => ({ k: x.k, l: x.l }))} value={curSec} onChange={(v) => { setSec(v); setCat(''); setK(''); }} />}
      {cats.length > 1 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {cats.map((c) => <Chip key={c} text={catLabel(c)} on={c === curCat} onPress={() => { setCat(c); setK(''); }} />)}
        </View>
      )}
      <Grid>
        <Card>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View>
              <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>{catLabel(t.cat)}</Text>
              <H2 style={{ fontSize: 17 }}>{t.name}</H2>
            </View>
            {t.norm && <NormBadge norm={t.norm} />}
          </Row>
          <Row style={{ alignItems: 'baseline' }}>
            <Text style={{ fontFamily: F.hBlack, fontSize: 28, color: C.text }}>{dec(last, t.dp)}</Text>
            <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text3 }}>{t.unit}</Text>
            {t.vals.length > 1 && (
              <Text style={{ marginLeft: 'auto', fontFamily: F.b, fontSize: 13, color: sectionOf(t.cat) === 'vucut' ? C.text3 : improved ? C.green : C.warn }}>
                {(diff > 0 ? '+' : '') + dec(diff, t.dp)} {unit}
              </Text>
            )}
          </Row>
          <View onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={`${t.name} gelişim grafiği`}>
            {w > 0 && <LineChart vals={t.vals} labels={t.labels} lowBetter={t.lowBetter} width={w} />}
          </View>
          <Sub>{t.hint}</Sub>
        </Card>
        {demo ? (
          <Card style={{ gap: 0, paddingVertical: 8 }}>
            <H2 style={{ marginVertical: 8 }}>Son test günü · {LAST_TEST_DAY.date}</H2>
            {LAST_TEST_DAY.rows.map((r) => (
              <Row key={r.name} style={{ justifyContent: 'space-between', paddingVertical: 11, borderTopWidth: 1, borderColor: C.border3 }}>
                <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text, flex: 1 }}>{r.name}</Text>
                <Text style={{ fontFamily: F.b, fontSize: 14 }}>{r.val}</Text>
                <NormBadge norm={r.norm} />
              </Row>
            ))}
          </Card>
        ) : (
          <Card style={{ gap: 0, paddingVertical: 8 }}>
            <H2 style={{ marginVertical: 8 }}>{catLabel(curCat)}</H2>
            {inCat.map((s) => {
              const on = s.key === t.key;
              const d = s.vals.length > 1 ? s.vals[s.vals.length - 1] - s.vals[s.vals.length - 2] : 0;
              const up = s.lowBetter ? d < 0 : d > 0;
              return (
                <Pressable key={s.key} accessibilityRole="button" aria-selected={on} onPress={() => setK(s.key)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11, paddingHorizontal: 8, marginHorizontal: -8, borderRadius: 10, borderTopWidth: 1, borderColor: C.border3, backgroundColor: on ? C.bg : 'transparent' }}>
                  <View style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, backgroundColor: on ? C.green : 'transparent' }} />
                  <Text style={{ fontFamily: on ? F.b : F.r, fontSize: 14, color: C.text, flex: 1 }}>{s.name}</Text>
                  {d !== 0 && <Text style={{ fontFamily: F.b, fontSize: 12, color: sectionOf(s.cat) === 'vucut' ? C.text4 : up ? C.green : C.warn }}>{d > 0 ? '▲' : '▼'}</Text>}
                  <Text style={{ fontFamily: F.b, fontSize: 14 }}>{dec(s.vals[s.vals.length - 1], s.dp)} <Text style={{ fontFamily: F.r, color: C.text3 }}>{s.unit}</Text></Text>
                  {s.norm && <NormBadge norm={s.norm} />}
                </Pressable>
              );
            })}
            <Sub style={{ marginTop: 8 }}>{inCat.some((x) => x.norm) ? 'Etiketler yaşına ve cinsiyetine göre antrenörünün belirlediği normlardan.' : 'Antrenörün bu testlere norm girdiğinde sonuçların yaşına ve cinsiyetine göre değerlendirilecek.'}</Sub>
          </Card>
        )}
      </Grid>
      {!demo && profile && <ProgressShare athleteId={profile.id} name={profile.full_name} group={profile.team_group} />}
    </Screen>
  );
}
