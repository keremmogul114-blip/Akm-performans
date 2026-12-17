// Günlük / haftalık / aylık takip görünümü: yük grafiği, özet kartları, katılım; takımda sporcu listesi.
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Card, Chip, H2, Row, Sub } from '@/components/ui';
import { acwr, aggregate, Bucket, loadRaw, perAthlete, Period, PERIODS, rangeOf, Raw } from '@/data/tracking';
import { addDays, today, trDate } from '@/lib/dates';
import { C, dec, F, fmt } from '@/theme';

const COL = { club: C.green, match: C.text, prog: C.emerald };
const pct = (x: number | null) => (x == null ? '—' : `%${Math.round(x * 100)}`);
const ch = (a: number, b: number) => (b > 0 ? (a - b) / b : null);

export function Tracking({ ids, names, period: p0 = 'hafta', onRaw, target }: {
  ids: string[]; names?: Record<string, string>; period?: Period; onRaw?: (r: Raw, from: string, to: string) => void;
  target?: number | null; // sezon planından haftalık hedef yük (AU)
}) {
  const [period, setPeriod] = useState<Period>(p0);
  const [raw, setRaw] = useState<Raw | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const n = PERIODS.find((x) => x.k === period)!.n;
  const end = today();
  const from = rangeOf(period, n, end);
  const loadFrom = from < addDays(end, -27) ? from : addDays(end, -27); // ACWR için en az 28 gün
  const key = ids.join(',');

  useEffect(() => {
    let live = true;
    setRaw(null);
    loadRaw(ids, loadFrom, end).then((r) => { if (live) { setRaw(r); onRaw?.(r, from, end); } });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, loadFrom, end]);

  const bs = useMemo(() => (raw ? aggregate(raw, period, n, end) : []), [raw, period, n, end]);
  if (!raw) return <Card><ActivityIndicator color={C.green} /></Card>;
  if (!raw.athletes.length) return <Card><Sub style={{ fontSize: 14 }}>Bu seçimde sporcu yok.</Sub></Card>;

  const i = sel ?? bs.length - 1;
  const cur = bs[i], prev = bs[i - 1];
  const team = raw.athletes.length > 1;
  const ratios = raw.athletes.map((a) => acwr(raw, a.id, end)?.ratio).filter((x): x is number => x != null);
  const ac = ratios.length ? ratios.reduce((s, x) => s + x, 0) / ratios.length : null;
  const tgt = period === 'hafta' && target ? target : null;
  const max = Math.max(1, tgt ?? 0, ...bs.map((b) => b.load));
  const unit = period === 'gun' ? 'gün' : period === 'hafta' ? 'hafta' : 'ay';

  return (
    <>
      <Row style={{ flexWrap: 'wrap' }}>{PERIODS.map((x) => <Chip key={x.k} text={x.label} on={period === x.k} onPress={() => { setPeriod(x.k); setSel(null); }} />)}</Row>

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <H2>Antrenman yükü{team ? ' (sporcu başına)' : ''}</H2>
          <Sub>dakika × zorluk (AU)</Sub>
        </Row>
        <View style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
          {tgt != null && (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: `${(tgt / max) * 88}%`, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.warn, zIndex: 1 }}>
              <Text style={{ position: 'absolute', right: 0, top: -16, fontFamily: F.b, fontSize: 10, color: C.warn }}>hedef {fmt(tgt)}</Text>
            </View>
          )}
          {bs.map((b, j) => (
            <Pressable key={b.key} onPress={() => setSel(j)} accessibilityRole="button" accessibilityLabel={`${b.label} ${Math.round(b.load)} AU`}
              style={{ flex: 1, height: '100%', justifyContent: 'flex-end', opacity: j === i ? 1 : 0.7 }}>
              {j === i && b.load > 0 && <Text style={{ fontFamily: F.b, fontSize: 10, textAlign: 'center', color: C.text }}>{fmt(Math.round(b.load))}</Text>}
              <View style={{ height: `${(b.load / max) * 88}%`, minHeight: b.load ? 3 : 1, borderRadius: 4, overflow: 'hidden', backgroundColor: C.border2 }}>
                {(['prog', 'match', 'club'] as const).map((k) => b[k] > 0 ? <View key={k} style={{ flex: b[k], backgroundColor: COL[k] }} /> : null)}
              </View>
            </Pressable>
          ))}
        </View>
        <Row style={{ justifyContent: 'space-between' }}>
          {bs.map((b, j) => <Text key={b.key} style={{ flex: 1, textAlign: 'center', fontFamily: j === i ? F.b : F.r, fontSize: 9, color: j === i ? C.text : C.text4 }}>{period === 'gun' && j % 2 && j !== i ? '' : b.label}</Text>)}
        </Row>
        <Row style={{ flexWrap: 'wrap', gap: 12 }}>
          {[['Kulüp antrenmanı', COL.club], ['Maç', COL.match], ['AKM programı', COL.prog]].map(([t, c]) => (
            <Row key={t} style={{ gap: 6, alignItems: 'center' }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} /><Sub>{t}</Sub></Row>
          ))}
        </Row>
      </Card>

      <Text style={{ fontFamily: F.b, fontSize: 13, letterSpacing: 0.4, color: C.text3 }}>
        {period === 'gun' ? trDate(cur.from) : `${trDate(cur.from)} – ${trDate(cur.to)}`}{i === bs.length - 1 ? ` · bu ${unit}` : ''}{prev ? ` · ${period === 'gun' ? 'önceki güne' : period === 'hafta' ? 'önceki haftaya' : 'önceki aya'} göre` : ''}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Kpi l="Toplam yük" v={fmt(Math.round(cur.load))} u="AU" d={prev ? ch(cur.load, prev.load) : null} />
        {tgt != null && <Kpi l="Sezon hedefi" v={`%${Math.round((cur.load / tgt) * 100)}`} s={`hedef ${fmt(tgt)} AU / hafta`} warn={cur.load > tgt * 1.2 || (i < bs.length - 1 && cur.load < tgt * 0.8)} />}
        <Kpi l="Seans" v={dec(cur.sessions, team ? 1 : 0)} s={`${fmt(Math.round(cur.minutes))} dk`} />
        {i === bs.length - 1 && <Kpi l="Akut / kronik oran" v={ac != null ? dec(ac, 2) : '—'} s={ac == null ? 'en az 4 haftalık kayıt gerekir' : ac > 1.5 ? 'yük ani arttı' : ac < 0.8 ? 'yük düştü' : 'güvenli aralık (0,8–1,3)'} warn={ac != null && (ac > 1.5 || ac < 0.8)} />}
        {cur.monotony != null && <Kpi l="Monotoni" v={dec(cur.monotony, 2)} s={cur.monotony > 2 ? 'yüksek: günler çok benzer' : 'iyi: yük dalgalı'} warn={cur.monotony > 2} />}
      </View>

      <Card style={{ gap: 10 }}>
        <H2>Katılım ve uyum</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(cur.attIn + cur.attOut) > 0 && <Kpi l="Antrenmana katılım" v={pct(cur.attIn / (cur.attIn + cur.attOut))} s={`${cur.attIn} geldi · ${cur.attOut} gelmedi`} warn={cur.attOut / (cur.attIn + cur.attOut) > 0.2} />}
          <Kpi l="Günlük durum girişi" v={pct(cur.possibleDays ? cur.wellDays / cur.possibleDays : null)} s={team ? `${cur.wellDays} / ${cur.possibleDays} giriş` : `${cur.wellDays} / ${cur.possibleDays} gün`} warn={cur.possibleDays > 0 && cur.wellDays / cur.possibleDays < 0.6} />
          <Kpi l="Tamamlanan program" v={dec(cur.progDone, team ? 1 : 0)} s={team ? 'sporcu başına' : undefined} />
          {(cur.apptDone + cur.apptMissed) > 0 && <Kpi l="Randevu" v={`${cur.apptDone} geldi`} s={cur.apptMissed ? `${cur.apptMissed} gelmedi` : 'hepsine geldi'} warn={cur.apptMissed > 0} />}
        </View>
        <View style={{ flexDirection: 'row', gap: 4, alignItems: 'flex-end', height: 44 }}>
          {bs.map((b, j) => {
            const r = b.possibleDays ? b.wellDays / b.possibleDays : 0;
            return <View key={b.key} style={{ flex: 1, height: `${Math.max(4, r * 100)}%`, borderRadius: 3, backgroundColor: r < 0.6 ? C.warn : C.green, opacity: j === i ? 1 : 0.5 }} />;
          })}
        </View>
        <Sub>Çubuklar: her {unit} günlük durum giriş oranı</Sub>
      </Card>

      {team && <TeamTable raw={raw} b={cur} names={names ?? {}} />}
    </>
  );
}

function TeamTable({ raw, b, names }: { raw: Raw; b: Bucket; names: Record<string, string> }) {
  const rows = perAthlete(raw, b.from, b.to).sort((x, y) => y.load - x.load);
  const hd = { fontFamily: F.b, fontSize: 11, color: C.text3 } as const;
  return (
    <Card style={{ gap: 0, paddingVertical: 6 }}>
      <H2 style={{ paddingVertical: 8 }}>Sporcular</H2>
      <Row style={{ paddingVertical: 6 }}>
        <Text style={[hd, { flex: 1 }]}>SPORCU</Text>
        <Text style={[hd, { width: 64, textAlign: 'right' }]}>YÜK</Text>
        <Text style={[hd, { width: 50, textAlign: 'right' }]}>A/K</Text>
        <Text style={[hd, { width: 58, textAlign: 'right' }]}>DURUM</Text>
        <Text style={[hd, { width: 50, textAlign: 'right' }]}>KATILIM</Text>
      </Row>
      {rows.map((r) => (
        <Pressable key={r.id} accessibilityRole="link" onPress={() => router.push(`/sporcu/${r.id}`)}
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 44, borderTopWidth: 1, borderColor: C.border3, gap: 8 }}>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14 }} numberOfLines={1}>{names[r.id] ?? '—'}</Text>
          <Text style={{ width: 64, textAlign: 'right', fontFamily: F.b, fontSize: 14 }}>{fmt(Math.round(r.load))}</Text>
          <Text style={{ width: 50, textAlign: 'right', fontFamily: F.s, fontSize: 13, color: r.acwr != null && (r.acwr > 1.5 || r.acwr < 0.8) ? C.bad : C.text2 }}>{r.acwr != null ? dec(r.acwr, 2) : '—'}</Text>
          <Text style={{ width: 58, textAlign: 'right', fontFamily: F.s, fontSize: 13, color: r.wellPct != null && r.wellPct < 0.6 ? C.warn : C.text2 }}>{pct(r.wellPct)}</Text>
          <Text style={{ width: 50, textAlign: 'right', fontFamily: F.s, fontSize: 13, color: r.attPct != null && r.attPct < 0.8 ? C.warn : C.text2 }}>{pct(r.attPct)}</Text>
        </Pressable>
      ))}
      <Sub style={{ paddingTop: 8 }}>A/K: akut/kronik yük oranı (son 7 gün / son 4 hafta). 0,8–1,3 güvenli; 1,5 üstü sakatlık riski artar.</Sub>
    </Card>
  );
}

function Kpi({ l, v, u, s, d, warn }: { l: string; v: string; u?: string; s?: string; d?: number | null; warn?: boolean }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 140, borderWidth: 1, borderColor: warn ? C.warn : C.border2, borderRadius: 12, padding: 12, gap: 2, backgroundColor: C.white }}>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{l}</Text>
      <Text style={{ fontFamily: F.hBlack, fontSize: 22, color: C.text }}>{v}{u ? <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}> {u}</Text> : null}</Text>
      {d != null && <Text style={{ fontFamily: F.b, fontSize: 12, color: d > 0.3 ? C.warn : d < 0 ? C.text3 : C.greenDark }}>{d >= 0 ? '▲' : '▼'} %{Math.round(Math.abs(d) * 100)}</Text>}
      {s ? <Text style={{ fontFamily: F.r, fontSize: 12, color: warn ? C.warn : C.text3 }}>{s}</Text> : null}
    </View>
  );
}
