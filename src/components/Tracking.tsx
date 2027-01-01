// Günlük / haftalık / aylık takip görünümü: yük grafiği, özet kartları, katılım; takımda sporcu listesi.
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Btn, Card, Chip, H2, Row, Sub } from '@/components/ui';
import { YukKayitlari } from '@/components/YukKayitlari';
import { acwr, AcwrBand, acwrBand, aggregate, Bucket, loadRaw, NEDEN, perAthlete, Period, PERIODS, rangeOf, Raw } from '@/data/tracking';
import { arasi, haftaCumlesi, haftaKiyas, ORAN_GUN, topla, turDagilimi } from '@/data/yuk';
import { addDays, today, trDate } from '@/lib/dates';
import { C, F, fmt, num2 } from '@/theme';

const COL = { club: C.green, match: C.text, prog: '#8FC9B1' };
const pct = (x: number | null) => (x == null ? '—' : `%${num2(x * 100)}`);
const ch = (a: number, b: number) => (b > 0 ? (a - b) / b : null);

// view: antrenör ayrıntıyı ve düzeltmeyi, sporcu sade sayıları, veli teknik terimsiz özeti görür
export function Tracking({ ids, names, period: p0 = 'hafta', onRaw, target, view = 'antrenor' }: {
  view?: 'antrenor' | 'sporcu' | 'veli';
  ids: string[]; names?: Record<string, string>; period?: Period; onRaw?: (r: Raw, from: string, to: string) => void;
  target?: number | null; // sezon planından haftalık hedef yük (AU)
}) {
  const [period, setPeriod] = useState<Period>(p0);
  const [raw, setRaw] = useState<Raw | null>(null);
  const [sel, setSel] = useState<number | null>(null);
  const [tur, setTur] = useState(0); // düzeltmeden sonra ya da hatada yeniden oku
  const [err, setErr] = useState(false);
  const coach = view === 'antrenor', veli = view === 'veli';
  const n = PERIODS.find((x) => x.k === period)!.n;
  const end = today();
  const from = rangeOf(period, n, end);
  const loadFrom = from < addDays(end, -ORAN_GUN) ? from : addDays(end, -ORAN_GUN); // oranın geçmişi yeterli mi görülsün
  const key = ids.join(',');

  useEffect(() => {
    let live = true;
    setErr(false);
    loadRaw(ids, loadFrom, end).then((r) => { if (live) { setRaw(r); onRaw?.(r, from, end); } }).catch(() => { if (live) setErr(true); });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, loadFrom, end, tur]);

  const bs = useMemo(() => (raw ? aggregate(raw, period, n, end) : []), [raw, period, n, end]);
  if (err) return <Card><Sub style={{ fontSize: 14 }}>Antrenman kayıtları yüklenemedi.</Sub><Btn title="Tekrar dene" kind="ghost" onPress={() => { setErr(false); setTur((x) => x + 1); }} /></Card>;
  if (!raw) return <Card><ActivityIndicator color={C.green} /></Card>;
  if (!raw.athletes.length) return <Card><Sub style={{ fontSize: 14 }}>Bu seçimde sporcu yok.</Sub></Card>;

  const i = sel ?? bs.length - 1;
  const cur = bs[i], prev = bs[i - 1];
  const team = raw.athletes.length > 1;
  const oranlar = raw.athletes.map((a) => acwr(raw, a.id, end));
  const ratios = oranlar.map((o) => o.ratio).filter((x): x is number => x != null);
  const eksik28 = oranlar.reduce((s, o) => s + (o.ratio != null ? o.eksik : 0), 0);
  const ac = ratios.length ? ratios.reduce((s, x) => s + x, 0) / ratios.length : null;
  const tgt = period === 'hafta' && target ? target : null;
  const bugun = topla(arasi(raw.loads, end, end));
  const donem = arasi(raw.loads, cur.from, cur.to);
  const degisim = view === 'sporcu' && period === 'hafta' && i === bs.length - 1 ? haftaKiyas(raw.loads, end) : null;
  const val = (b: Bucket) => (veli ? b.minutes : b.load), birim = veli ? 'dk' : 'AU'; // veli yükü değil süreyi görür
  const max = Math.max(1, tgt ?? 0, ...bs.map(val));
  const ongoing = i === bs.length - 1; // dönem bitmedi: önceki dönemle yüzde karşılaştırması yanıltır
  const unit = period === 'gun' ? 'gün' : period === 'hafta' ? 'hafta' : 'ay';

  return (
    <>
      <Row style={{ flexWrap: 'wrap' }}>{PERIODS.map((x) => <Chip key={x.k} text={x.label} on={period === x.k} onPress={() => { setPeriod(x.k); setSel(null); }} />)}</Row>

      {veli ? <Card><H2>Bu haftanın özeti</H2><Text style={{ fontFamily: F.m, fontSize: 16, lineHeight: 24, color: C.text }}>{haftaCumlesi(raw.loads, end)}</Text></Card> : null}

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <H2>{veli ? 'Antrenman süresi' : 'Antrenman yükü'}{team ? ' (sporcu başına)' : ''}</H2>
          <Sub>{veli ? 'dakika' : 'dakika × zorluk (AU)'}</Sub>
        </Row>
        <View style={{ height: 150, flexDirection: 'row', alignItems: 'flex-end', gap: 4 }}>
          {tgt != null && (
            <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: `${(tgt / max) * 88}%`, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.warn, zIndex: 1 }}>
              <Text style={{ position: 'absolute', right: 0, top: -16, fontFamily: F.b, fontSize: 12, color: C.warn }}>hedef {fmt(tgt)}</Text>
            </View>
          )}
          {bs.map((b, j) => (
            <Pressable key={b.key} onPress={() => setSel(j)} accessibilityRole="button" accessibilityLabel={`${b.label} ${num2(val(b))} ${birim}${b.sum.eksik ? `, ${b.sum.eksik} kayıt eksik` : ''}`}
              style={{ flex: 1, height: '100%', justifyContent: 'flex-end', opacity: j === i ? 1 : 0.7 }}>
              {j === i && val(b) > 0 && <Text style={{ fontFamily: F.b, fontSize: 12, textAlign: 'center', color: C.text }}>{num2(val(b))}</Text>}
              {!veli && b.sum.eksik > 0 && <Text style={{ fontFamily: F.b, fontSize: 13, textAlign: 'center', color: C.warn }}>?</Text>}
              <View style={{ height: `${(val(b) / max) * (b.sum.eksik ? 78 : 88)}%`, minHeight: val(b) ? 3 : 1, borderRadius: 4, overflow: 'hidden', backgroundColor: C.border2 }}>
                {veli ? <View style={{ flex: 1, backgroundColor: COL.club }} /> : (['prog', 'match', 'club'] as const).map((k) => b[k] > 0 ? <View key={k} style={{ flex: b[k], backgroundColor: COL[k] }} /> : null)}
              </View>
            </Pressable>
          ))}
        </View>
        <Row style={{ justifyContent: 'space-between' }}>
          {bs.map((b, j) => <Text key={b.key} style={{ flex: 1, textAlign: 'center', fontFamily: j === i ? F.b : F.r, fontSize: 12, color: j === i ? C.text : C.text4 }}>{period === 'gun' && j % 2 && j !== i ? '' : b.label}</Text>)}
        </Row>
        {!veli && bs.some((b) => b.sum.eksik) ? <Sub style={{ color: C.warn }}>? işaretli dönemde süresi ya da zorluğu yazılmamış antrenman var; gerçek yük daha yüksek.</Sub> : null}
        {veli ? null : <Row style={{ flexWrap: 'wrap', gap: 12 }}>
          {[['Takım antrenmanı', COL.club], ['Maç', COL.match], ['Bireysel çalışma', COL.prog]].map(([t, c]) => (
            <Row key={t} style={{ gap: 6, alignItems: 'center' }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: c }} /><Sub>{t}</Sub></Row>
          ))}
        </Row>}
      </Card>

      <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>
        {period === 'gun' ? trDate(cur.from) : `${trDate(cur.from)} – ${trDate(cur.to)}`}{i === bs.length - 1 ? ` · bu ${unit}` : ''}{prev && !ongoing ? ` · ${period === 'gun' ? 'önceki güne' : period === 'hafta' ? 'önceki haftaya' : 'önceki aya'} göre` : ''}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {!veli && <Kpi l="Toplam yük" v={cur.sum.n && cur.sum.eksik === cur.sum.n ? 'Bilgi eksik' : num2(cur.load)} u={cur.sum.n && cur.sum.eksik === cur.sum.n ? undefined : 'AU'} warn={cur.sum.eksik > 0} d={prev && !ongoing && !cur.sum.eksik && !prev.sum.eksik ? ch(cur.load, prev.load) : null} s={cur.sum.eksik ? `${cur.sum.eksik} seansın süresi ya da zorluğu eksik; toplama girmedi` : ongoing ? `${period === 'gun' ? 'Gün' : period === 'hafta' ? 'Hafta' : 'Ay'} devam ediyor · ${num2(cur.sessions)} seans tamamlandı` : undefined} />}
        {view === 'sporcu' && <Kpi l="Bugünün yükü" v={bugun.eksik && !bugun.load ? 'Bilgi eksik' : num2(bugun.load)} u={bugun.eksik && !bugun.load ? undefined : 'AU'} s={bugun.n ? `${bugun.n} seans` : 'bugün kayıt yok'} />}
        {tgt != null && <Kpi l="Sezon hedefi" v={`%${num2((cur.load / tgt) * 100)}`} s={`hedef ${fmt(tgt)} AU / hafta`} warn={cur.load > tgt * 1.2 || (i < bs.length - 1 && cur.load < tgt * 0.8)} />}
        <Kpi l="Seans" v={num2(cur.sessions)} s={`${num2(cur.minutes)} dk${cur.sum.suresiz ? ` · ${cur.sum.suresiz} seansın süresi yazılmadı` : ''}`} />
        {coach && cur.sum.rpe != null && <Kpi l="Ortalama zorluk" v={`${num2(cur.sum.rpe)} / 10`} s={cur.sum.rpesiz ? `${cur.sum.rpesiz} seansın zorluğu yazılmadı` : 'yazılan bütün seanslar'} />}
        {degisim && <Kpi l="Geçen haftaya göre" v={degisim.degisim == null ? 'Belli değil' : `${degisim.degisim >= 0 ? '+' : '−'}%${num2(Math.abs(degisim.degisim) * 100)}`} s={degisim.degisim != null ? 'geçen haftanın aynı günleriyle' : degisim.bu.eksik || degisim.gecen.eksik ? 'bazı kayıtların bilgisi eksik' : 'geçen hafta kayıt yok'} />}
        {coach && ongoing && <Kpi l="Son 7 günün yükü" v={ac != null ? (eksik28 ? 'Kesin değil' : BAND[acwrBand(ac).k].l) : 'Belli değil'}
          s={ac != null ? `Akut / kronik oran ${num2(ac)} (son 7 gün / son 4 haftanın ortalaması)${eksik28 ? ` · son 4 haftada ${eksik28} kaydın bilgisi eksik` : ''}` : team ? 'Yeterli geçmişi olan sporcu yok' : NEDEN[oranlar[0].neden]}
          badge={ac != null && !eksik28 ? BAND[acwrBand(ac).k] : undefined} badgeText={ac != null && !eksik28 ? acwrBand(ac).text : undefined} />}
        {coach && cur.monotony != null && <Kpi l="Zor ve kolay gün dağılımı" v={cur.monotony > 2 ? 'Günler çok benzer' : 'Dengeli'} s={`Monotoni ${num2(cur.monotony)}`} badge={cur.monotony > 2 ? BAND.artan : BAND.dengeli} badgeText={cur.monotony > 2 ? 'Kolay gün ekle' : 'Zor ve kolay günler dengeli'} />}
      </View>

      {coach && donem.length ? (
        <Card style={{ gap: 8 }}>
          <H2>Türlere göre</H2>
          {turDagilimi(donem).map((t) => (
            <Row key={t.k} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{t.l}</Text>
              <Sub style={{ flex: 1, textAlign: 'right' }}>{t.n} seans · {t.minutes} dk · {t.eksik === t.n ? 'yük bilinmiyor' : `${num2(t.load)} AU`}{t.eksik && t.eksik < t.n ? ` · ${t.eksik} eksik` : ''}</Sub>
            </Row>
          ))}
          {donem.some((y) => y.scope === 'eski') && donem.some((y) => y.scope === 'yeni') ? <Sub>Bu dönemde 30 dakika kuralından önceki {topla(donem.filter((y) => y.scope === 'eski')).n} kayıt da var.</Sub>
            : donem.some((y) => y.scope === 'eski') ? <Sub>Bu dönemdeki kayıtlar 30 dakika kuralından önce girildi.</Sub> : null}
        </Card>
      ) : null}
      {coach && !team ? <YukKayitlari key={raw.athletes[0].id} athleteId={raw.athletes[0].id} loads={donem} all={raw.loads} onChanged={() => setTur((x) => x + 1)} /> : null}

      <Card style={{ gap: 10 }}>
        <H2>Katılım ve uyum</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {(cur.attIn + cur.attOut) > 0 && <Kpi l="Antrenmana katılım" v={pct(cur.attIn / (cur.attIn + cur.attOut))} s={`${cur.attIn} geldi · ${cur.attOut} gelmedi`} warn={cur.attOut / (cur.attIn + cur.attOut) > 0.2} />}
          <Kpi l="Günlük durum girişi" v={pct(cur.possibleDays ? cur.wellDays / cur.possibleDays : null)} s={team ? `${cur.wellDays} / ${cur.possibleDays} giriş` : `${cur.wellDays} / ${cur.possibleDays} gün`} warn={cur.possibleDays > 0 && cur.wellDays / cur.possibleDays < 0.6} />
          <Kpi l="Tamamlanan program" v={num2(cur.progDone)} s={team ? 'sporcu başına' : undefined} />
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
  const hd = { fontFamily: F.b, fontSize: 12, color: C.text3 } as const;
  return (
    <Card style={{ gap: 0, paddingVertical: 6 }}>
      <H2 style={{ paddingVertical: 8 }}>Sporcular</H2>
      <Row style={{ paddingVertical: 6, gap: 6 }}>
        <Text style={[hd, { flex: 1 }]}>Sporcu</Text>
        <Text style={[hd, { width: 62, textAlign: 'right' }]}>Yük</Text>
        <Text style={[hd, { width: 44, textAlign: 'right' }]}>A/K</Text>
        <Text style={[hd, { width: 46, textAlign: 'right' }]}>Durum</Text>
        <Text style={[hd, { width: 50, textAlign: 'right' }]}>Katılım</Text>
      </Row>
      {rows.map((r) => (
        <Pressable key={r.id} accessibilityRole="link" onPress={() => router.push(`/sporcu/${r.id}`)}
          style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingVertical: 4, borderTopWidth: 1, borderColor: C.border3, gap: 6 }}>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14 }} numberOfLines={2}>{names[r.id] ?? '—'}</Text>
          <Text style={{ width: 62, textAlign: 'right', fontFamily: F.b, fontSize: 14 }}>{num2(r.load)}{r.eksik ? <Text style={{ color: C.warn }}> ?</Text> : null}</Text>
          <Text style={{ width: 44, textAlign: 'right', fontFamily: F.s, fontSize: 13, color: C.text2 }}>{r.acwr != null ? `${num2(r.acwr)}${r.acwrEksik ? '?' : ''}` : '—'}</Text>
          <Text style={{ width: 46, textAlign: 'right', fontFamily: F.s, fontSize: 13, color: r.wellPct != null && r.wellPct < 0.6 ? C.warn : C.text2 }}>{pct(r.wellPct)}</Text>
          <Text style={{ width: 50, textAlign: 'right', fontFamily: F.s, fontSize: 13, color: r.attPct != null && r.attPct < 0.8 ? C.warn : C.text2 }}>{pct(r.attPct)}</Text>
        </Pressable>
      ))}
      <Sub style={{ paddingTop: 8 }}>A/K: akut/kronik yük oranı (son 7 gün / son 4 hafta). Yeterli geçmiş yoksa — yazar. ? işareti: süresi ya da zorluğu yazılmamış kayıt var. Oran tek başına karar verdirmez, sakatlık tahmini değildir.</Sub>
    </Card>
  );
}

// Yorum rozeti renkleri; anlam metinde de yazar
const BAND: Record<AcwrBand['k'], { l: string; fg: string; bg: string }> = {
  dengeli: { l: 'Dengeli', fg: C.greenDark, bg: C.greenLight }, artan: { l: 'Artıyor', fg: C.warn, bg: C.warnBg }, yogun: { l: 'Yoğun', fg: C.bad, bg: C.badBg }, dusuk: { l: 'Düşük', fg: '#1F4E79', bg: '#E8F0F8' },
};

function Kpi({ l, v, u, s, d, warn, badge, badgeText }: { badge?: { fg: string; bg: string }; badgeText?: string; l: string; v: string; u?: string; s?: string; d?: number | null; warn?: boolean }) {
  return (
    <View style={{ flexGrow: 1, flexBasis: 140, borderWidth: 1, borderColor: warn ? C.warn : C.border2, borderRadius: 10, padding: 12, gap: 2, backgroundColor: C.white }}>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{l}</Text>
      <Text style={{ fontFamily: F.hBlack, fontSize: 20, color: C.text }}>{v}{u ? <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}> {u}</Text> : null}</Text>
      {d != null && <Text style={{ fontFamily: F.b, fontSize: 12, color: d > 0.3 ? C.warn : d < 0 ? C.text3 : C.greenDark }}>{d >= 0 ? '▲' : '▼'} %{num2(Math.abs(d) * 100)}</Text>}
      {badge && badgeText ? <Text style={{ alignSelf: 'flex-start', marginTop: 4, borderRadius: 8, overflow: 'hidden', paddingHorizontal: 8, paddingVertical: 4, fontFamily: F.b, fontSize: 12, lineHeight: 16, color: badge.fg, backgroundColor: badge.bg }}>{badgeText}</Text> : null}
      {s ? <Text style={{ fontFamily: F.r, fontSize: 12, color: warn ? C.warn : C.text3 }}>{s}</Text> : null}
    </View>
  );
}
