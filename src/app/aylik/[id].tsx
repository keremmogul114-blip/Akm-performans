// Aylık gelişim raporu (veli, sporcu ve antrenör için): katılım, yük, durum, sıçrama, testler, sakatlık. Yazdırılabilir.
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { ATT_LABEL } from '@/data/attendance';
import { byDay, Cmj } from '@/data/fatigue';
import { Injury, injuryTitle, RTP, STATUS } from '@/data/injury';
import { useStore } from '@/data/store';
import { groupLabel } from '@/data/groups';
import { growthPts, grpLabel, useLtadOf } from '@/data/ltad';
import { testByKey } from '@/data/tests';
import { loadRaw, Raw } from '@/data/tracking';
import { diffDays, keyOf, today, trDate } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { HelpButton } from '@/components/Help';
import { C, dec, F, fmt, num2 } from '@/theme';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const monthOf = (ym: string) => {
  const [y, m] = ym.split('-').map(Number);
  return { from: keyOf(new Date(y, m - 1, 1)), to: keyOf(new Date(y, m, 0)), label: `${AYLAR[m - 1]} ${y}` };
};
const shift = (ym: string, n: number) => { const [y, m] = ym.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return keyOf(d).slice(0, 7); };

type W = { day: string; sleep: number; energy: number; soreness: number; stress: number; mood: number; sleep_hours: number | null };
type T = { test_key: string; value: number; tested_on: string };
type Data = { p: Profile; raw: Raw; well: W[]; cmj: Cmj[]; tests: T[]; inj: Injury[] };

export default function Aylik() {
  const { id, ay } = useLocalSearchParams<{ id: string; ay?: string }>();
  const { role } = useStore();
  const ym = ay && /^\d{4}-\d{2}$/.test(ay) ? ay : today().slice(0, 7);
  const cur = monthOf(ym), prev = monthOf(shift(ym, -1));
  const [d, setD] = useState<Data | null>(null);
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load');

  useEffect(() => {
    if (!id) return;
    setState('load');
    (async () => {
      const [p, raw, w, c, t, i] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', id).maybeSingle(),
        loadRaw([id], prev.from, cur.to),
        supabase.from('wellness').select('day, sleep, energy, soreness, stress, mood, sleep_hours').eq('athlete_id', id).gte('day', prev.from).lte('day', cur.to),
        supabase.from('cmj_checks').select('*').eq('athlete_id', id).lte('day', cur.to).order('created_at'),
        supabase.from('test_results').select('test_key, value, tested_on').eq('athlete_id', id).lte('tested_on', cur.to).order('tested_on'),
        supabase.from('injuries').select('*').eq('athlete_id', id).lte('started_on', cur.to),
      ]);
      if (!p.data) return setState('err');
      setD({ p: p.data as Profile, raw, well: (w.data as W[]) ?? [], cmj: (c.data as Cmj[]) ?? [], tests: (t.data as T[]) ?? [], inj: (i.data as Injury[]) ?? [] });
      setState('ok');
    })();
  }, [id, ym]);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = document.createElement('style');
    el.textContent = '@media print { #noprint { display: none !important; } @page { size: A4; margin: 12mm; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }';
    document.head.appendChild(el);
    return () => { el.remove(); };
  }, []);

  const back = () => (router.canGoBack() ? router.back() : router.replace(role === 'antrenor' ? `/sporcu/${id}` : role === 'veli' ? '/cocugum' : '/takibim'));
  const go = (n: number) => router.setParams({ ay: shift(ym, n) });
  const isFuture = shift(ym, 1) > today().slice(0, 7);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 900, gap: 12 }}>
        <View nativeID="noprint" style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <B t="← Geri" onPress={back} ghost />
          <B t="‹ Önceki ay" onPress={() => go(-1)} ghost />
          {!isFuture && <B t="Sonraki ay ›" onPress={() => go(1)} ghost />}
          {Platform.OS === 'web' && <B t="Yazdır / PDF kaydet" onPress={() => window.print()} />}
          <HelpButton />
        </View>
        {state === 'load' ? <ActivityIndicator color={C.green} /> : state === 'err' || !d ? (
          <Text style={{ fontFamily: F.s, fontSize: 15 }}>Rapor açılamadı.</Text>
        ) : <Report d={d} cur={cur} prev={prev} partial={cur.to >= today()} />}
      </View>
    </ScrollView>
  );
}

type M = { from: string; to: string; label: string };

function Report({ d, cur, prev, partial }: { d: Data; cur: M; prev: M; partial: boolean }) {
  const { p, raw } = d;
  const { role } = useStore();
  const li = useLtadOf(p);
  const growth = growthPts(d.tests).pop();
  const end = partial ? today() : cur.to;
  const inM = (x: string, m: M) => x >= m.from && x <= m.to;

  // Yoklama
  const att = raw.att.filter((a) => inM(a.day, cur));
  const cnt = (s: string) => att.filter((a) => a.status === s).length;
  const attIn = cnt('geldi'), attOut = cnt('gelmedi');
  const attPct = attIn + attOut ? attIn / (attIn + attOut) : null;
  const pAtt = raw.att.filter((a) => inM(a.day, prev));
  const pIn = pAtt.filter((a) => a.status === 'geldi').length, pOut = pAtt.filter((a) => a.status === 'gelmedi').length;
  const pAttPct = pIn + pOut ? pIn / (pIn + pOut) : null;

  // Yük
  const loadOf = (m: M) => {
    const club = raw.club.filter((c) => inM(c.day, m)); const prog = raw.prog.filter((x) => inM(x.day, m));
    return {
      load: club.reduce((s, c) => s + (c.load_au ?? 0), 0) + prog.reduce((s, x) => s + (x.rpe ?? 0) * x.min, 0),
      sessions: club.filter((c) => c.kind !== 'Maç').length + prog.length, matches: club.filter((c) => c.kind === 'Maç').length,
      minutes: club.reduce((s, c) => s + (c.minutes ?? 0), 0) + prog.reduce((s, x) => s + x.min, 0), prog: prog.length,
    };
  };
  const L = loadOf(cur), PL = loadOf(prev);
  const loadChg = PL.load > 0 && L.load > 0 ? L.load / PL.load - 1 : null;

  // Günlük durum
  const wellOf = (m: M) => {
    const w = d.well.filter((x) => inM(x.day, m));
    const hrs = w.filter((x) => x.sleep_hours != null);
    return {
      n: w.length, score: w.length ? w.reduce((s, x) => s + x.sleep + x.energy + x.soreness + x.stress + x.mood, 0) / w.length : null,
      sleep: hrs.length ? hrs.reduce((s, x) => s + Number(x.sleep_hours), 0) / hrs.length : null,
    };
  };
  const Wc = wellOf(cur), Wp = wellOf(prev);
  const since = raw.athletes[0]?.since ?? '2000-01-01';
  const f0 = since > cur.from ? since : cur.from;
  const possible = end >= f0 ? diffDays(f0, end) + 1 : 0;

  // Sıçrama (CMJ): ayın en iyisi ve gün en iyilerinin ortalaması
  const days = byDay(d.cmj);
  const cmjOf = (m: M) => { const x = days.filter((k) => inM(k.day, m)); return x.length ? { best: Math.max(...x.map((k) => k.best)), avg: x.reduce((s, k) => s + k.best, 0) / x.length, n: x.length, tired: x.filter((k) => k.level === 'yorgun').length } : null; };
  const Jc = cmjOf(cur), Jp = cmjOf(prev);

  // Bu ay girilen testler ve önceki değere göre değişim
  const monthTests = d.tests.filter((t) => inM(t.tested_on, cur));
  const lastByKey = new Map<string, T>(); monthTests.forEach((t) => lastByKey.set(t.test_key, t));
  const testRows = [...lastByKey.values()].map((t) => {
    const def = testByKey(t.test_key);
    const before = [...d.tests].reverse().find((x) => x.test_key === t.test_key && x.tested_on < cur.from);
    const diff = before ? Number(t.value) - Number(before.value) : null;
    const better = diff == null || diff === 0 ? null : def?.lowBetter ? diff < 0 : diff > 0;
    return { t, def, before, diff, better };
  }).filter((r) => r.def);
  const improved = testRows.filter((r) => r.better === true).length;

  // Sakatlıklar: bu ay başlayan ya da ay içinde süren
  const inj = d.inj.filter((i) => i.started_on <= cur.to && (i.status !== 'iyilesti' || i.updated_at.slice(0, 10) >= cur.from));

  // Randevular
  const ap = raw.appt.filter((a) => inM(a.day, cur));
  const apDone = ap.filter((a) => a.status === 'yapildi').length, apMiss = ap.filter((a) => a.status === 'gelmedi').length;

  // Öne çıkanlar (yalnız veriden; yorum eklemiyoruz)
  const hi: string[] = [], watch: string[] = [];
  if (attPct != null) (attPct >= 0.85 ? hi : attPct < 0.7 ? watch : hi).push(`Antrenmana katılım %${Math.round(attPct * 100)} (${attIn}/${attIn + attOut}).`);
  if (improved) hi.push(`${improved} testte bir önceki ölçüme göre gelişme var.`);
  if (Jc && Jp && Jc.avg > Jp.avg * 1.02) hi.push(`Sıçrama ortalaması ${dec(Jc.avg - Jp.avg, 1)} cm arttı.`);
  if (Jc?.tired) watch.push(`${Jc.tired} gün sıçrama kişisel ortalamasının %10'dan fazla altında kaldı (yorgunluk işareti).`);
  if (loadChg != null && loadChg > 0.3) watch.push(`Antrenman yükü geçen aya göre %${Math.round(loadChg * 100)} arttı; dinlenme ve uykuya dikkat.`);
  if (Wc.sleep != null && Wc.sleep < 8 && p.birth_year && Number(cur.from.slice(0, 4)) - p.birth_year < 18) watch.push(`Ortalama uyku ${dec(Wc.sleep, 1)} saat; bu yaş için 8–10 saat önerilir.`);
  if (possible && Wc.n / possible < 0.5) watch.push(`Günlük durum formu ayın yalnız %${Math.round((Wc.n / possible) * 100)}'inde dolduruldu.`);
  if (inj.some((i) => i.status !== 'iyilesti')) watch.push('Süren bir sakatlık var; ayrıntısı aşağıda.');

  const chg = (a: number | null, b: number | null, dp = 0, unit = '') => (a == null || b == null ? null : `${a - b >= 0 ? '+' : '−'}${dec(Math.abs(a - b), dp)}${unit}`);

  return (
    <View style={{ backgroundColor: C.white, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: C.border2 }}>
      <View style={{ backgroundColor: C.black, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 96, height: 36 }} contentFit="contain" accessibilityLabel="AKM" />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.hBlack, fontSize: 18, color: C.white }}>Aylık gelişim raporu</Text>
          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.emerald }}>{cur.label}{partial ? ' · ay sürüyor' : ''}</Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 14, gap: 14, alignItems: 'center', borderBottomWidth: 3, borderColor: C.emerald }}>
        <Avatar path={p.avatar_path} name={p.full_name} size={52} />
        <Info l="Sporcu" v={p.full_name || '—'} wide />
        <Info l="No" v={p.athlete_no != null ? String(p.athlete_no) : '—'} />
        <Info l="Grup" v={groupLabel(p.team_group)} />
        {li?.grp && (role === 'antrenor' || li.shared) ? <Info l="LTAD evresi" v={grpLabel(li.grp)} /> : null}
        {growth ? <Info l="Büyüme hızı" v={`${num2(growth.v)} cm/yıl (${trDate(growth.on)})`} /> : null}
        <Info l="Mevki" v={p.position || '—'} />
        <Info l="Dönem" v={`${trDate(cur.from)} – ${trDate(partial ? today() : cur.to)}`} />
      </View>

      {(hi.length || watch.length) ? (
        <View style={{ padding: 14, gap: 10 }}>
          <Bul t="Öne çıkanlar" items={hi} color={C.greenDark} />
          <Bul t="Dikkat" items={watch} color={C.warn} />
        </View>
      ) : null}

      <Sec title="Katılım">
        <Kpis>
          <Kpi l="Antrenmana katılım" v={attPct != null ? `%${Math.round(attPct * 100)}` : '—'} s={attPct != null && pAttPct != null ? `geçen ay %${Math.round(pAttPct * 100)}` : attIn + attOut ? `${attIn}/${attIn + attOut} antrenman` : 'yoklama alınmadı'} />
          {(['gelmedi', 'sakat', 'izinli'] as const).map((s) => <Kpi key={s} l={ATT_LABEL[s]} v={String(cnt(s))} s="antrenman" />)}
          <Kpi l="Bireysel randevu" v={String(apDone)} s={apMiss ? `${apMiss} gelinmedi` : `${ap.length} planlı`} />
        </Kpis>
      </Sec>

      <Sec title="Antrenman yükü">
        <Kpis>
          <Kpi l="Toplam yük" v={fmt(Math.round(L.load))} u="AU" s={loadChg != null ? `geçen aya göre ${loadChg >= 0 ? '+' : '−'}%${Math.abs(Math.round(loadChg * 100))}` : 'dakika × zorluk'} />
          <Kpi l="Antrenman" v={String(L.sessions)} s={L.prog ? `${L.prog} bireysel program` : `geçen ay ${PL.sessions}`} />
          <Kpi l="Maç" v={String(L.matches)} s={`geçen ay ${PL.matches}`} />
          <Kpi l="Toplam süre" v={fmt(L.minutes)} u="dk" s={L.minutes ? `≈ ${dec(L.minutes / 60, 1)} saat` : undefined} />
        </Kpis>
      </Sec>

      <Sec title="Günlük durum">
        <Kpis>
          <Kpi l="Form doldurma" v={possible ? `%${Math.round((Wc.n / possible) * 100)}` : '—'} s={`${Wc.n} / ${possible} gün`} />
          <Kpi l="Hazır olma puanı" v={Wc.score != null ? dec(Wc.score, 1) : '—'} u="/ 25" s={chg(Wc.score, Wp.score, 1) ? `geçen aya göre ${chg(Wc.score, Wp.score, 1)}` : undefined} />
          <Kpi l="Ortalama uyku" v={Wc.sleep != null ? dec(Wc.sleep, 1) : '—'} u="saat" s={chg(Wc.sleep, Wp.sleep, 1) ? `geçen aya göre ${chg(Wc.sleep, Wp.sleep, 1)}` : undefined} />
        </Kpis>
      </Sec>

      <Sec title="Sıçrama (CMJ) · yorgunluk takibi">
        {Jc ? (
          <Kpis>
            <Kpi l="Ayın en iyisi" v={dec(Jc.best, 1)} u="cm" s={Jp ? `geçen ay ${dec(Jp.best, 1)} cm` : undefined} />
            <Kpi l="Ortalama" v={dec(Jc.avg, 1)} u="cm" s={chg(Jc.avg, Jp?.avg ?? null, 1, ' cm') ? `geçen aya göre ${chg(Jc.avg, Jp!.avg, 1, ' cm')}` : `${Jc.n} ölçüm günü`} />
            <Kpi l="Yorgun çıkan gün" v={String(Jc.tired)} s={`${Jc.n} ölçüm gününden`} />
          </Kpis>
        ) : <Empty t="Bu ay sıçrama ölçümü yapılmadı." />}
      </Sec>

      <Sec title="Bu ay yapılan testler">
        {testRows.length ? testRows.map((r, i) => (
          <View key={r.t.test_key} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, backgroundColor: i % 2 ? C.bg : C.white }}>
            <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13, color: C.text }}>{r.def!.name}</Text>
            <Text style={{ width: 100, textAlign: 'right', fontFamily: F.b, fontSize: 13, color: C.text }}>{dec(Number(r.t.value), r.def!.dp)} <Text style={{ fontFamily: F.r, color: C.text3 }}>{r.def!.unit}</Text></Text>
            <Text style={{ width: 110, textAlign: 'right', fontFamily: F.b, fontSize: 12, color: r.better == null ? C.text4 : r.better ? C.greenDark : C.bad }}>
              {r.diff == null ? 'ilk ölçüm' : r.diff === 0 ? 'değişmedi' : `${r.diff > 0 ? '+' : '−'}${dec(Math.abs(r.diff), r.def!.dp)} ${r.better ? '▲' : '▼'}`}
            </Text>
          </View>
        )) : <Empty t="Bu ay test ölçümü yapılmadı." />}
        {testRows.some((r) => r.before) ? <Text style={{ paddingHorizontal: 12, paddingBottom: 8, fontFamily: F.r, fontSize: 11, color: C.text4 }}>Değişim, bir önceki ölçüme göredir. Yeşil gelişme, kırmızı gerileme demektir (süre testlerinde düşük değer daha iyidir).</Text> : null}
      </Sec>

      <Sec title="Sakatlık">
        {inj.length ? inj.map((i) => (
          <View key={i.id} style={{ paddingHorizontal: 12, paddingVertical: 8, gap: 2, borderBottomWidth: 1, borderColor: C.border2 }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{injuryTitle(i)} · <Text style={{ color: i.status === 'iyilesti' ? C.greenDark : C.warn }}>{STATUS[i.status].l}</Text></Text>
            <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>
              {[`Başlangıç ${trDate(i.started_on)}`, i.status !== 'iyilesti' ? `Aşama: ${RTP[i.rtp_stage] ?? '—'}` : null, i.expected_return && i.status !== 'iyilesti' ? `Tahmini dönüş ${trDate(i.expected_return)}` : null].filter(Boolean).join(' · ')}
            </Text>
            {i.coach_note ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text2 }}>Antrenör: {i.coach_note}</Text> : null}
          </View>
        )) : <Empty t="Bu ay sakatlık kaydı yok." />}
      </Sec>

      <Text style={{ padding: 12, fontFamily: F.r, fontSize: 11, color: C.text4 }}>
        Bu rapor uygulamaya girilen kayıtlardan otomatik hazırlanır; tıbbi değerlendirme yerine geçmez. Oluşturma: {trDate(today())}.
      </Text>
    </View>
  );
}

const B = ({ t, onPress, ghost }: { t: string; onPress: () => void; ghost?: boolean }) => (
  <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 42, paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center', backgroundColor: ghost ? C.white : C.green, borderWidth: 1, borderColor: ghost ? C.border2 : C.green }}>
    <Text style={{ fontFamily: F.b, fontSize: 14, color: ghost ? C.text : C.white }}>{t}</Text>
  </Pressable>
);
const Info = ({ l, v, wide }: { l: string; v: string; wide?: boolean }) => (
  <View style={{ minWidth: wide ? 160 : 70 }}>
    <Text style={{ fontFamily: F.b, fontSize: 11, color: C.text3 }}>{l}</Text>
    <Text style={{ fontFamily: F.h, fontSize: 15, color: C.text }}>{v}</Text>
  </View>
);
const Sec = ({ title, children }: { title: string; children: ReactNode }) => (
  <View>
    <Text style={{ backgroundColor: C.green, color: C.white, fontFamily: F.b, fontSize: 12, paddingHorizontal: 12, paddingVertical: 7 }}>{title}</Text>
    {children}
  </View>
);
const Kpis = ({ children }: { children: ReactNode }) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10 }}>{children}</View>;
const Kpi = ({ l, v, u, s }: { l: string; v: string; u?: string; s?: string }) => (
  <View style={{ flexGrow: 1, flexBasis: 140, borderWidth: 1, borderColor: C.border2, borderRadius: 10, padding: 10 }}>
    <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text3 }}>{l}</Text>
    <Text style={{ fontFamily: F.hBlack, fontSize: 22, color: C.text }}>{v}{u ? <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}> {u}</Text> : null}</Text>
    {s ? <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text4 }}>{s}</Text> : null}
  </View>
);
const Empty = ({ t }: { t: string }) => <Text style={{ padding: 12, fontFamily: F.r, fontSize: 13, color: C.text3 }}>{t}</Text>;
const Bul = ({ t, items, color }: { t: string; items: string[]; color: string }) => (items.length ? (
  <View style={{ gap: 2 }}>
    <Text style={{ fontFamily: F.b, fontSize: 12, color }}>{t}</Text>
    {items.map((x) => <Text key={x} style={{ fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.text }}>• {x}</Text>)}
  </View>
) : null);

