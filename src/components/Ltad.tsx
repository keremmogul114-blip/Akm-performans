// LTAD denemesinin ekran parçaları: grup süzgeci, sporcu kartı, tarama formu, büyüme hızı, antrenman / müsabaka oranı, program uyarıları, veli ve sporcu kartı.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Notice } from '@/components/kit';
import { LineChart } from '@/components/LineChart';
import { Btn, Card, Chip, Field, H2, Pill, Row, Sub } from '@/components/ui';
import { FitDay } from '@/data/fitness';
import {
  growthEvery, growthPts, Grp, GRPS, grpLabel, Info, lastGrowth, LTAD_ENABLED, LtadRow, MATCH_TARGET, matchShare, maxStrength, mixedGroups, phaseHint, planWarnings,
  recentScreens, Screen, SCREEN_EVERY, SCREEN_ITEMS, screenIssues, stageLabel, STAGES,
} from '@/data/ltad';
import { loadRaw, Raw } from '@/data/tracking';
import { addDays, diffDays, parseTr, today, trDate } from '@/lib/dates';
import { write } from '@/lib/offline';
import { supabase } from '@/lib/supabase';
import { C, F, num2 } from '@/theme';

/** Grup süzgeci. Yalnız sporcusu olan gruplar görünür */
export function LtadFilter({ infos, value, onChange }: { infos: Info[]; value: Grp | null; onChange: (g: Grp | null) => void }) {
  const n = (g: Grp) => infos.filter((i) => i.grp === g).length;
  const shown = GRPS.filter((g) => n(g.k));
  if (!LTAD_ENABLED || !shown.length) return null;
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Gelişim grubu (LTAD)</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Chip text="Tüm gelişim grupları" on={value == null} onPress={() => onChange(null)} />
        {shown.map((g) => <Chip key={g.k} text={`${g.l} (${n(g.k)})`} on={value === g.k} onPress={() => onChange(value === g.k ? null : g.k)} />)}
      </View>
    </View>
  );
}

type T = { test_key: string; value: number; tested_on: string };

/** Antrenör, sporcu sayfası: grup, olgunlaşma evresi, büyüme ölçümü ve tarama */
export function LtadCard({ info, ok, tests, onSave, onMeasure }: {
  info: Info; ok: boolean; tests: T[]; onSave: (patch: Partial<LtadRow>) => Promise<{ error: unknown; queued?: boolean }>; onMeasure: () => void;
}) {
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [phv, setPhv] = useState(info.phv_on ? trDate(info.phv_on) : '');
  const [scr, setScr] = useState<Screen[] | null>(null);
  const [form, setForm] = useState<Record<string, 'ok' | 'sorun'> | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const loadScr = () => supabase.from('ltad_screens').select('athlete_id, day, items, note').eq('athlete_id', info.id).order('day', { ascending: false }).limit(4).then(({ data }) => setScr((data as Screen[]) ?? []));
  useEffect(() => { loadScr(); }, [info.id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!LTAD_ENABLED) return null;

  const put = async (patch: Partial<LtadRow>, t: string) => {
    setMsg(null);
    const { error, queued } = await onSave(patch);
    setMsg(error ? { ok: false, t: 'Kaydedilemedi. Tekrar dene.' } : { ok: true, t: queued ? 'Cihazda bekliyor; internet gelince gönderilecek.' : t });
  };
  const savePhv = () => {
    const d = phv.trim() ? parseTr(phv) : null;
    if (phv.trim() && !d) return setMsg({ ok: false, t: 'Tarihi GG.AA.YYYY biçiminde yaz.' });
    if (d === info.phv_on) return;
    put({ phv_on: d }, 'PHV tarihi kaydedildi.');
  };
  const saveScreen = async () => {
    if (!form || !Object.keys(form).length) return setMsg({ ok: false, t: 'En az bir madde işaretle.' });
    setBusy(true);
    const { error, queued } = await write('ltad_screens', 'upsert', [{ athlete_id: info.id, day: today(), items: form, note: note.trim() || null }], { onConflict: 'athlete_id,day', label: 'Postür taraması' });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: 'Tarama kaydedilemedi. Tekrar dene.' });
    setForm(null); setNote('');
    setMsg({ ok: true, t: queued ? 'Tarama cihazda bekliyor; internet gelince gönderilecek.' : 'Tarama kaydedildi.' });
    if (!queued) loadScr();
  };

  const every = growthEvery(info.grp), last = lastGrowth(tests), ago = last ? diffDays(last, today()) : null;
  const pts = growthPts(tests), ms = maxStrength(info);
  const cur = scr?.[0], bad = screenIssues(cur), scrOld = cur ? diffDays(cur.day, today()) : null;
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        <H2>Gelişim grubu (LTAD)</H2>
        <Pill text="Deneme" tone="mute" />
      </Row>
      {!ok ? <Notice tone="info">Gelişim kayıtları açılamadı. Grup şimdilik yaştan öneriliyor.</Notice> : null}
      {!info.grp ? <Notice tone="info">Doğum yılı eksik; grup önerilemiyor. Aşağıdan elle seçebilirsin.</Notice> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GRPS.map((g) => <Chip key={g.k} text={g.l} on={info.grp === g.k} onPress={() => put({ grp: g.k }, `Grup: ${g.l}`)} />)}
      </View>
      {info.grp ? <Sub style={{ fontSize: 14, lineHeight: 20 }}>{GRPS[info.grp - 1].aim}.</Sub> : null}
      {info.auto && info.grp && !info.sex ? <Notice tone="info">Cinsiyet girilmemiş; öneri erkek yaş aralığına göre yapıldı. Gerekirse grubu elle seç.</Notice> : null}
      {info.gap ? <Notice tone="info">Yol haritasında bu yaş için grup tanımlı değil. Şimdilik Antrenman İçin Antrenman öneriliyor; kararı sen ver.</Notice> : null}
      {info.auto ? (info.grp ? <Sub>Yaş ve cinsiyetten önerildi. Erken ya da geç olgunlaşan sporcuda grubu kendin seç.</Sub> : null)
        : <Btn title="Yaşa göre öneriye dön" kind="ghost" onPress={() => put({ grp: null }, 'Grup yeniden yaştan öneriliyor.')} style={{ alignSelf: 'flex-start', minHeight: 44 }} />}

      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text, marginTop: 4 }}>Olgunlaşma evresi</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {STAGES.map((s) => <Chip key={s.k} text={s.l} on={info.stage === s.k} onPress={() => put({ stage: info.stage === s.k ? null : s.k }, info.stage === s.k ? 'Evre silindi.' : `Evre: ${s.l}`)} />)}
      </View>
      {info.stage === 'zirve' || info.stage === 'sonra' ? (
        <Row style={{ alignItems: 'flex-end' }}>
          <Field label="PHV (en hızlı büyüme) tarihi, yaklaşık" value={phv} onChangeText={setPhv} placeholder="GG.AA.YYYY" />
          <Btn title="Kaydet" kind="ghost" onPress={savePhv} />
        </Row>
      ) : null}
      {info.grp ? <Sub style={{ fontSize: 14, lineHeight: 20 }}>Maksimal kuvvet testleri: {ms.open ? 'açık.' : `kapalı. ${ms.why}`}</Sub> : null}

      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text, marginTop: 4 }}>Büyüme ölçümü (boy, oturma boyu, kol açıklığı)</Text>
      {every ? (ago == null ? <Notice tone="warn">Üç ölçümün hepsi henüz girilmedi. Bu grupta {every === 90 ? '3 ayda bir' : 'yılda bir'} alınır.</Notice>
        : ago >= every ? <Notice tone="warn">Son tam ölçüm {trDate(last!)}, {ago} gün önce. Yenileme zamanı geldi.</Notice>
          : <Sub style={{ fontSize: 14 }}>Son tam ölçüm {trDate(last!)}. Sonraki {trDate(addDays(last!, every))}.</Sub>)
        : <Sub style={{ fontSize: 14 }}>{last ? `Son tam ölçüm ${trDate(last)}. ` : ''}Bu grupta isteğe bağlı.</Sub>}
      <Sub style={{ fontSize: 14 }}>{pts.length ? `Büyüme hızı: ${num2(pts[pts.length - 1].v)} cm/yıl (${trDate(pts[pts.length - 1].on)}). Grafik Ölçümler sekmesinde.` : 'Büyüme hızı için en az 75 gün arayla iki boy ölçümü gerekir.'}</Sub>
      <Btn title="Büyüme ölçümü gir" kind="ghost" onPress={onMeasure} style={{ alignSelf: 'flex-start', minHeight: 44 }} />

      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text, marginTop: 4 }}>Postür ve kas dengesi taraması</Text>
      {form ? (
        <View style={{ gap: 10 }}>
          {SCREEN_ITEMS.map((x) => (
            <View key={x.k} style={{ gap: 4 }}>
              <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>{x.l}</Text>
              <Row>
                <Chip text="Sorun yok" on={form[x.k] === 'ok'} onPress={() => setForm({ ...form, [x.k]: 'ok' })} />
                <Chip text="Sorun var" on={form[x.k] === 'sorun'} onPress={() => setForm({ ...form, [x.k]: 'sorun' })} />
              </Row>
            </View>
          ))}
          <Field label="Not (isteğe bağlı)" value={note} onChangeText={setNote} maxLength={500} placeholder="Ör. sağ diz içe kaçıyor" />
          <Row style={{ flexWrap: 'wrap' }}><Btn title={busy ? 'Kaydediliyor…' : 'Taramayı kaydet'} onPress={saveScreen} disabled={busy} /><Btn title="Vazgeç" kind="ghost" onPress={() => setForm(null)} /></Row>
          <Sub>Bu bir gözlem kaydıdır, tanı değildir. Ağrı ya da belirgin sorun varsa sağlık uzmanına yönlendir.</Sub>
        </View>
      ) : (
        <>
          {scr == null ? <ActivityIndicator color={C.green} /> : cur
            ? <Notice tone={bad.length ? 'warn' : 'ok'}>{`${trDate(cur.day)}: ${bad.length ? bad.join(', ') : 'işaretlenen maddelerde sorun yok'}${cur.note ? `. ${cur.note}` : ''}`}</Notice>
            : <Sub style={{ fontSize: 14 }}>Henüz tarama yok.</Sub>}
          {info.grp === 2 && scrOld != null && scrOld >= SCREEN_EVERY ? <Sub style={{ fontSize: 14, color: C.warn }}>Tarama 3 aydan eski; yenile.</Sub> : null}
          <Btn title={cur?.day === today() ? 'Bugünkü taramayı düzenle' : 'Yeni tarama'} kind="ghost" onPress={() => { setMsg(null); setForm(cur?.day === today() ? { ...cur.items } : {}); setNote(cur?.day === today() ? cur.note ?? '' : ''); }} style={{ alignSelf: 'flex-start', minHeight: 44 }} />
        </>
      )}

      <Pressable accessibilityRole="switch" aria-checked={info.shared} accessibilityLabel="Sporcu ve veli evre kartını görsün" onPress={() => put({ shared: !info.shared }, info.shared ? 'Evre kartı sporcu ve veliden gizlendi.' : 'Sporcu ve veli evre kartını görüyor.')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderTopWidth: 1, borderColor: C.border3, paddingTop: 10 }}>
        <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: info.shared ? 0 : 1.5, borderColor: C.text4, backgroundColor: info.shared ? C.green : C.white, alignItems: 'center', justifyContent: 'center' }}>
          {info.shared ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.white }}>✓</Text> : null}
        </View>
        <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15, color: C.text }}>Sporcu ve veli evre kartını görsün</Text>
      </Pressable>
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
    </Card>
  );
}

/** Büyüme hızı grafiği (Ölçümler sekmesi) */
export function GrowthCard({ tests }: { tests: T[] }) {
  const pts = growthPts(tests);
  if (!LTAD_ENABLED || !pts.length) return null;
  return (
    <Card>
      <H2>Büyüme hızı</H2>
      <LineChart pts={pts} unit="cm/yıl" title="Yıllık büyüme hızı" />
      <Sub>Her boy ölçümü, en az 75 gün önceki ölçümle karşılaştırılır ve yıla çevrilir. Boyu hep aynı saatte, ayakkabısız ölç.</Sub>
    </Card>
  );
}

/** Son 4 haftada maç süresinin payı. raw verilmezse kendisi yükler */
export function MatchShareCard({ id, grp, raw: given }: { id: string; grp: Grp | null; raw?: Raw | null }) {
  const [own, setOwn] = useState<Raw | null>(null);
  const need = given === undefined;
  useEffect(() => { if (need && LTAD_ENABLED && grp) loadRaw([id], addDays(today(), -27), today()).then(setOwn).catch(() => {}); }, [id, need, grp]);
  const raw = given ?? own;
  if (!LTAD_ENABLED || !grp || !raw) return null;
  const s = matchShare(raw, id), tgt = MATCH_TARGET[grp];
  return (
    <Card>
      <H2>Antrenman / müsabaka oranı · son 4 hafta</H2>
      {!s ? <Sub style={{ fontSize: 14 }}>Son 4 haftada süre kaydı yok.</Sub> : (
        <>
          <Text style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>%{num2(100 - s.pct)} antrenman · %{num2(s.pct)} maç</Text>
          <View accessibilityLabel={`Maç payı yüzde ${num2(s.pct)}, hedef yüzde ${tgt}`} style={{ height: 10, borderRadius: 5, backgroundColor: C.greenLine, overflow: 'hidden' }}>
            <View style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: `${s.pct}%`, backgroundColor: C.text }} />
            <View style={{ position: 'absolute', right: `${tgt}%`, top: 0, bottom: 0, width: 3, backgroundColor: C.warn }} />
          </View>
          <Sub style={{ fontSize: 14 }}>{grpLabel(grp)} hedefi: %{100 - tgt} antrenman, %{tgt} müsabaka{grp > 1 ? ' ve müsabakaya özel çalışma' : ''}.</Sub>
          {s.pct > tgt ? <Notice tone="warn">Maç payı hedefin üstünde. Antrenman süresini artırmayı ya da maç yükünü azaltmayı düşün.</Notice>
            : grp > 1 && s.pct < tgt ? <Notice tone="info">Maç payı hedefin altında görünüyor. Uygulama yalnız maç süresini sayar; müsabakaya özel antrenmanı ayıramaz.</Notice> : null}
          {grp === 3 ? <Sub style={{ fontSize: 14 }}>Haftada ortalama {num2(s.sessions)} seans, {num2(s.hours)} saat. Referans: haftada 9–15 seans, yılda 800–1400 saat.</Sub> : null}
        </>
      )}
    </Card>
  );
}

/** Program adımı: seçilen faz gelişim grubuna uygun mu */
export function PhaseHint({ list, phase }: { list: Info[]; phase?: string }) {
  return <>{phaseHint(list, phase).map((x) => <Notice key={x.t} tone={x.tone}>{x.t}</Notice>)}</>;
}
export function MixedNotice({ list }: { list: Info[] }) {
  return LTAD_ENABLED && mixedGroups(list) ? <Notice tone="warn">Farklı gelişim gruplarından sporcular seçildi. Aynı program hepsine uygun olmayabilir.</Notice> : null;
}
/** Kontrol adımı uyarıları. Antrenman İçin Antrenman grubunda ağrı, sakatlık ve son taramayı da okur */
export function PlanChecks({ list, days }: { list: Info[]; days: FitDay[] }) {
  const [risk, setRisk] = useState<string[]>([]);
  const g2 = list.filter((i) => i.grp === 2), key = g2.map((i) => i.id).join(',');
  useEffect(() => {
    let live = true;
    setRisk([]);
    if (!key) return;
    const ids = key.split(',');
    Promise.all([
      supabase.from('injuries').select('athlete_id').in('athlete_id', ids).neq('status', 'iyilesti'),
      supabase.from('club_logs').select('athlete_id').in('athlete_id', ids).eq('pain', true).gte('day', addDays(today(), -6)),
      recentScreens(ids),
    ]).then(([a, b, s]) => {
      if (!live) return;
      const hit = new Set([...(a.data ?? []), ...(b.data ?? [])].map((x) => x.athlete_id as string));
      s.forEach((v, id) => { if (screenIssues(v).length) hit.add(id); });
      setRisk(g2.filter((i) => hit.has(i.id)).map((i) => i.name ?? 'Sporcu'));
    }).catch(() => {});
    return () => { live = false; };
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  const w = planWarnings(list, days, risk);
  return <>{w.map((x) => <Notice key={x} tone="warn">{x}</Notice>)}</>;
}

/** Sporcu ve veli: evre kartı. Yalnız antrenör açtıysa görünür */
export function LtadFamilyCard({ info, child }: { info: Info | null; child?: boolean }) {
  if (!LTAD_ENABLED || !info?.grp || !info.shared) return null;
  const grow = info.stage === 'baslangic' || info.stage === 'zirve';
  return (
    <Card style={{ gap: 6 }}>
      <H2>Gelişim evresi</H2>
      <Text style={{ fontFamily: F.b, fontSize: 16, color: C.text }}>{grpLabel(info.grp)}</Text>
      <Sub style={{ fontSize: 14, lineHeight: 20 }}>Bu dönemin odağı: {GRPS[info.grp - 1].focus}.</Sub>
      {info.stage ? <Sub style={{ fontSize: 14, lineHeight: 20 }}>{stageLabel(info.stage)}.{grow ? ` ${child ? 'Çocuğunuz' : 'Şu an'} hızlı büyüme döneminde; boy ölçümü 3 ayda bir yenilenir.` : ''}</Sub> : null}
      <Sub>Evreyi antrenör belirler. Her sporcu farklı hızda büyür.</Sub>
    </Card>
  );
}
/** Yıllık plan: hangi grubun planı */
export function PlanScope({ value, onChange }: { value: Grp | null; onChange: (g: Grp | null) => void }) {
  if (!LTAD_ENABLED) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      <Chip text="Genel plan" on={value == null} onPress={() => onChange(null)} />
      {GRPS.map((g) => <Chip key={g.k} text={g.l} on={value === g.k} onPress={() => onChange(g.k)} />)}
    </View>
  );
}
