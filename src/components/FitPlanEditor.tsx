// Salon (fitness) programı editörü: gün → egzersiz, set, tekrar, dinlenme, ağırlık, not. Kuvvet takibi altta.
import AsyncStorage from '@/lib/depo';
import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Platform, Pressable, Text, TextInput, View } from 'react-native';

import { EsdCalc } from '@/components/EsdCalc';
import { StageChecks, StagePicker } from '@/components/ExosStage';
import { stageOf } from '@/data/exosStages';
import { ExosAthleteSummary, ItemRx, PhasePanel } from '@/components/ExosDecision';
import { ExercisePicker, OWN_GROUP, PickTarget } from '@/components/ExercisePicker';
import { ExosDayGuide, withSplit } from '@/components/ExosDayGuide';
import { MpSteps, PillarTargets, PrepGuide } from '@/components/ExosRecovery';
import { ExosRulesInfo } from '@/components/ExosRulesInfo';
import { FitTracker } from '@/components/FitTracker';
import { Fold, Notice, Stepper } from '@/components/kit';
import { Btn, Card, Chip, Field, H2, Row, Sub, useWide } from '@/components/ui';
import { EXOS_MUSCLES, MAX_DAYS, MAX_ITEMS, muscleLabel, REP_OPTS, REST_OPTS, SET_OPTS, WEEK_OPTS } from '@/data/exercises';
import { doseOf, roleOf, EXOS, EXOS_CATS, EXOS_GROUPS, exosOf } from '@/data/exos';
import { FILTERS, SPLITS, splitTr, WEEK_SPLITS } from '@/data/exosRules';
import { exCountMsg, inverseCheck, openSkillWarning, PHASES_RX, useApprovals } from '@/data/exosDecision';
import { FitDay, FitItem, keepIds, lastE1rm, useFitPlan, WD } from '@/data/fitness';
import { newItemId } from '@/data/program';
import { pendingCount, write } from '@/lib/offline';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

const emptyDay = (i: number): FitDay => ({ name: `${i + 1}. gün`, items: [] });

export const STEPS = ['Sporcu', 'Program', 'Egzersiz', 'Dozaj', 'Kontrol'];
type Draft = { title: string; weeks: number; days: FitDay[]; step: number; at: string };
const draftKey = (who: string) => `fitdraft:${who}`;

/** bulk: programı birden çok sporcuya birlikte atar · initial: şablondan gelen başlangıç */
export function FitPlanEditor({ who, name, onChangeAthlete, bulk, initial, onAssigned }: {
  who: string; name?: string; onChangeAthlete?: () => void; bulk?: { id: string; name: string; hasPlan: boolean }[]; initial?: { title: string; weeks: number; days: FitDay[] }; onAssigned?: () => void;
}) {
  const own = useFitPlan(bulk ? undefined : who);
  const { logs, reload } = own;
  const plan = bulk ? null : own.plan;
  const [ask, setAsk] = useState(false);
  const usedInit = useRef(false);
  const [tplMsg, setTplMsg] = useState('');
  const [asTpl, setAsTpl] = useState(false);
  const [waiting, setWaiting] = useState(false); // kayıt kuyrukta: ikinci kez yazılmasın
  const wide = useWide();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft | null>(null);
  const base = useRef('');
  const [title, setTitle] = useState('');
  const [weeks, setWeeks] = useState(16);
  const [days, setDays] = useState<FitDay[]>([emptyDay(0)]);
  const [day, setDay] = useState(0);
  const [muscle, setMuscle] = useState(EXOS_GROUPS[0].k);
  const [pick, setPick] = useState<PickTarget | null>(null);
  const top = useRef<{ scrollIntoView?: (o: object) => void }>(null);
  const [flt, setFlt] = useState<Record<string, string>>({});
  const [q, setQ] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const { list: approvals } = useApprovals(bulk ? null : who);
  const [skillWarn, setSkillWarn] = useState('');
  const [openId, setOpenId] = useState<string | null>(null); // Dozaj adımında açık olan hareket
  const [all, setAll] = useState({ sets: '', reps: '', rest: '' });
  const [undo, setUndo] = useState<{ day: number; items: FitItem[]; n: number } | null>(null);


  // Seçilen sporcunun mevcut programını forma al
  useEffect(() => {
    if (plan === undefined) return;
    const src = plan ?? initial;
    const b = { title: src?.title ?? 'Salon programı', weeks: src?.weeks ?? 16, days: src?.days?.length ? src.days : [emptyDay(0)] };
    // Şablon yalnız ilk açılışta forma yüklenir; kaydettikten sonra kaydedilen program görünür
    const f = usedInit.current ? b : initial ?? b;
    usedInit.current = true;
    setTitle(f.title); setWeeks(f.weeks); setDays(f.days.length ? f.days : [emptyDay(0)]);
    setDay((x) => (x < f.days.length ? x : 0));
    base.current = JSON.stringify(b);
    // Kaydedilmemiş taslak: programdan sonra değiştiyse sun
    AsyncStorage.getItem(draftKey(who)).then((v) => {
      if (!v) return;
      try {
        const dr = JSON.parse(v) as Draft;
        const same = JSON.stringify({ title: dr.title, weeks: dr.weeks, days: dr.days }) === base.current;
        if (same || (plan && dr.at < plan.updated_at)) AsyncStorage.removeItem(draftKey(who)).catch(() => {});
        else setDraft(dr);
      } catch { /* bozuk taslak */ }
    }).catch(() => {});
  }, [plan, who]); // eslint-disable-line react-hooks/exhaustive-deps

  // Adım değişince sayfanın başına dön: yoksa yeni adım ortasından görünür
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (Platform.OS === 'web') top.current?.scrollIntoView?.({ block: 'start' });
  }, [step]);

  // Taslak otomatik kaydı (yalnız cihazda): değişiklik varsa 600 ms sonra yazar
  useEffect(() => {
    if (plan === undefined || draft || !base.current) return;
    const cur = JSON.stringify({ title, weeks, days });
    const tm = setTimeout(() => {
      if (cur === base.current) AsyncStorage.removeItem(draftKey(who)).catch(() => {});
      else AsyncStorage.setItem(draftKey(who), JSON.stringify({ title, weeks, days, step, at: new Date().toISOString() })).catch(() => {});
    }, 600);
    return () => clearTimeout(tm);
  }, [title, weeks, days, step, plan, draft, who]);
  const resume = () => { if (!draft) return; setTitle(draft.title); setWeeks(draft.weeks); setDays(draft.days.length ? draft.days : [emptyDay(0)]); setDay(0); setStep(Math.min(4, Math.max(1, draft.step))); setDraft(null); };
  const dropDraft = () => { AsyncStorage.removeItem(draftKey(who)).catch(() => {}); setDraft(null); };

  const d = days[Math.min(day, days.length - 1)];
  const di = days.indexOf(d);
  const phase = PHASES_RX.find((x) => x.k === d.phase);
  const upDay = (nd: FitDay) => { setMsg(null); setUndo(null); setDays(days.map((x, i) => (i === di ? nd : x))); };
  const upItem = (id: string, patch: Partial<FitItem>) => upDay({ ...d, items: d.items.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const addItem = (exercise: string, m: string, slot?: number) => {
    if (d.items.length >= MAX_ITEMS) return setMsg({ ok: false, t: `Bir güne en çok ${MAX_ITEMS} egzersiz eklenir.` });
    // Pillar Prep: doz kaynaktaki gibi tekrar alanına, Türkçe adı nota; set ve dinlenme antrenöre kalır
    const pp = exosOf(exercise, m);
    // Antrenörün kendi yazdığı harekette doz boş kalır: Dozaj adımında kendisi girer
    const item = m === OWN_GROUP ? { sets: '', reps: '', rest: '', note: '' } : pp ? { sets: '', reps: doseOf(pp), rest: '', note: pp.tr } : { sets: '3', reps: '8 - 12', rest: '90', note: '' };
    // Yuvaya eklenen hareket, sonraki yuvaların önüne girer (seans sırası bozulmaz)
    const next = slot == null ? -1 : d.items.findIndex((x) => x.slot != null && x.slot > slot), at = next < 0 ? d.items.length : next;
    upDay({ ...d, items: [...d.items.slice(0, at), { id: newItemId(), muscle: m, exercise, weight: '', ...item, ...(slot == null ? {} : { slot }) }, ...d.items.slice(at)] });
    // Açık (reaktif) beceri: 1. adım onayı yoksa uyar (engellemez)
    setSkillWarn(openSkillWarning(approvals, m) ?? '');
  };
  const addEsd = (a: { exercise: string; muscle: string; reps: string; note: string }) => {
    if (d.items.length >= MAX_ITEMS) return setMsg({ ok: false, t: `Bir güne en çok ${MAX_ITEMS} egzersiz eklenir.` });
    upDay({ ...d, items: [...d.items, { id: newItemId(), weight: '', sets: '', rest: '', ...a }] });
  };
  // EXOS haftalık bölünmesi: ilk 3 ya da 4 güne yuvaları bağlar (eksik günleri açar), mevcut egzersizlere dokunmaz
  const applySplit = (keys: string[]) => {
    const nd = [...days];
    keys.map((k) => SPLITS.find((s) => s.k === k)!).forEach((sp, i) => {
      const cur = nd[i] ?? emptyDay(i);
      nd[i] = { ...withSplit(cur, sp.k), name: cur.items.length || (cur.name && cur.name !== `${i + 1}. gün`) ? cur.name : `${i + 1}. gün · ${splitTr(sp.k)}` };
    });
    setDays(nd.slice(0, MAX_DAYS)); setDay(0); setMsg(null); setStep(2); // yuvalar Egzersiz adımında doldurulur
  };
  // Yalnız doldurulan alanlar yazılır; kaynakta dozu yazan hareketin tekrarına dokunulmaz
  const applyAll = () => {
    upDay({ ...d, items: d.items.map((it) => {
      const x = exosOf(it.exercise, it.muscle), src = !!(x && doseOf(x));
      return { ...it, ...(all.sets ? { sets: all.sets } : {}), ...(all.reps && !src ? { reps: all.reps } : {}), ...(all.rest ? { rest: all.rest } : {}) };
    }) });
    setUndo({ day: di, items: d.items, n: d.items.length });
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir; if (j < 0 || j >= d.items.length) return;
    const it = [...d.items]; [it[i], it[j]] = [it[j], it[i]]; upDay({ ...d, items: it });
  };

  const save = async (asNew: boolean) => {
    if (!who) return;
    if (!days.some((x) => x.items.length)) return setMsg({ ok: false, t: 'En az bir egzersiz ekle.' });
    setBusy(true);
    const before = pendingCount();
    const kept = plan && !asNew ? keepIds(plan.days, days) : days; // sporcunun yaptığı setler hareketlere bağlı kalsın
    const body = { athlete_id: who, title: title.trim() || 'Salon programı', weeks, days: kept, active: true, updated_at: new Date().toISOString() };
    let error;
    if (plan && !asNew) ({ error } = await supabase.from('fit_plans').update(body).eq('id', plan.id));
    else {
      if (plan) await supabase.from('fit_plans').update({ active: false }).eq('id', plan.id);
      ({ error } = await supabase.from('fit_plans').insert(body));
    }
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.message.includes('fit_plans') ? 'Kaydedilemedi: önce 0008 dosyasını Supabase SQL Editor’da çalıştır.' : trError(error.message) });
    AsyncStorage.removeItem(draftKey(who)).catch(() => {});
    await saveTemplate();
    if (pendingCount() > before) {
      setWaiting(true); setDays(kept); base.current = JSON.stringify({ title, weeks, days: kept });
      return setMsg({ ok: true, t: 'Program cihazda bekliyor; internet gelince gönderilecek.' });
    }
    await reload();
    setMsg({ ok: true, t: asNew && plan ? 'Yeni program başlatıldı; eski programın kayıtları saklandı.' : 'Program kaydedildi. Sporcu “Salon programım” ekranında görür.' });
  };

  // Toplu atama: önce yeni programlar yazılır, sonra eskiler arşivlenir (yazma başarısız olursa kimse programsız kalmaz)
  const assign = async () => {
    if (!bulk) return;
    if (!days.some((x) => x.items.length)) return setMsg({ ok: false, t: 'En az bir egzersiz ekle.' });
    setBusy(true); setMsg(null);
    const before = pendingCount();
    const ids = bulk.map((b) => b.id), at = new Date().toISOString();
    const { data: old, error: e0 } = await supabase.from('fit_plans').select('id').in('athlete_id', ids).eq('active', true);
    const { error } = e0 ? { error: e0 } : await supabase.from('fit_plans').insert(ids.map((id) => ({ athlete_id: id, title: title.trim() || 'Salon programı', weeks, days, active: true, updated_at: at })));
    if (error) { setBusy(false); return setMsg({ ok: false, t: `Atanamadı: ${trError(error.message)}` }); }
    const olds = ((old ?? []) as { id: number }[]).map((x) => x.id);
    const arch = olds.length ? await supabase.from('fit_plans').update({ active: false }).in('id', olds) : { error: null };
    setBusy(false); setAsk(false);
    AsyncStorage.removeItem(draftKey(who)).catch(() => {});
    base.current = JSON.stringify({ title, weeks, days });
    const queued = pendingCount() > before;
    await saveTemplate();
    if (queued) { setWaiting(true); return setMsg({ ok: true, t: `${ids.length} sporcunun programı cihazda bekliyor; internet gelince gönderilecek.` }); }
    setMsg({ ok: true, t: `${ids.length} sporcuya atandı. Her sporcunun programını “Tek sporcu” sekmesinden ayrıca düzenleyebilirsin.${arch.error ? ' Eski programlar arşivlenemedi; sporcular yeni programı görür.' : ''}` });
    onAssigned?.();
  };
  const saveTemplate = async () => {
    if (!asTpl) return;
    const { error, queued } = await write('fit_templates', 'insert', [{ name: title.trim() || 'Salon programı', weeks, days }], { label: 'Salon şablonu' });
    setTplMsg(error ? 'Program kaydedildi ama şablon kaydedilemedi. Tekrar dene.' : queued ? 'Şablon cihazda bekliyor; internet gelince gönderilecek.' : 'Şablon kaydedildi; “Kayıtlı şablonlar” sekmesinde.');
    if (!error) setAsTpl(false);
  };
  // Haftanın günü tek bir program gününe ait olabilir
  const toggleWd = (k: number) => {
    const on = !!d.wd?.includes(k);
    setMsg(null);
    setDays(days.map((x, i) => (i === di ? { ...x, wd: on ? x.wd!.filter((n) => n !== k) : [...(x.wd ?? []), k].sort((a, b) => a - b) } : x.wd?.includes(k) ? { ...x, wd: x.wd.filter((n) => n !== k) } : x)));
  };

  const mus = EXOS_MUSCLES.find((m) => m.k === muscle) ?? EXOS_MUSCLES[0];
  const exosCat = EXOS_GROUPS.find((g) => g.k === muscle)?.cat;
  const jump = (k: string) => { setMuscle(k); setFlt({}); };
  // İlerleme süzgeci açıksa dalın tamamından süzülür; değilse seçili grup
  // Ekipman süzgeci: dalda kaynakta yazan ekipmanlar (parantezli açıklama atılır: "Box (Kutu)" → "Box")
  const eqName = (e: string) => e.replace(/\s*\(.*\)\s*$/, '').trim();
  const eqOpts = exosCat ? [...new Set(EXOS.filter((x) => x.cat === exosCat).flatMap((x) => x.equipment.map(eqName)))].sort((a, b) => a.localeCompare(b, 'tr')) : [];
  const eqFilter = eqOpts.length ? [{ k: 'eq', l: 'Ekipman', cats: [exosCat!], o: eqOpts.map((l) => ({ l, test: (_p: string, _s: string, eq?: string[]) => !!eq?.some((e) => eqName(e) === l) })) }] : [];
  const filters: { k: string; l: string; o: { l: string; test: (p: string, s: string, eq?: string[]) => boolean }[] }[] = [...FILTERS.filter((f) => exosCat && f.cats.includes(exosCat)), ...eqFilter];
  const activeF = filters.filter((f) => flt[f.k]);
  const list: { e: string; g: string }[] = exosCat && activeF.length
    ? EXOS.filter((x) => x.cat === exosCat && activeF.every((f) => f.o.find((o) => o.l === flt[f.k])!.test(x.pattern ?? '', x.sub, x.equipment))).map((x) => ({ e: x.en, g: x.grp }))
    : mus.ex.map((e) => ({ e, g: mus.k }));
  // Arama: yalnız EXOS (İngilizce ve Türkçe ad)
  const nq = (t: string) => t.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const qq = nq(q);
  const found: { e: string; g: string; src: string }[] = qq.length < 2 ? [] : [
    ...EXOS.filter((x) => nq(x.en).includes(qq) || nq(x.tr).includes(qq)).map((x) => ({ e: x.en, g: x.grp, src: `EXOS · ${x.cat}` })),
  ];

  if (plan === undefined) return <ActivityIndicator color={C.green} />;
  // Mevcut program okunamadıysa boş form açılmaz: kaydedilirse eskisinin yerine geçerdi
  if (own.err && !plan) return <Notice tone="bad" title="Sporcunun programı yüklenemedi" action={<Btn title="Tekrar dene" kind="ghost" onPress={() => { reload(); }} />}>İnternet bağlantını kontrol et.</Notice>;
  const total = days.reduce((n, x) => n + x.items.length, 0);
  const noDose = days.flatMap((x, i) => x.items.filter((it) => !it.sets.trim() && !it.reps.trim()).map((it) => `${x.name || `${i + 1}. gün`}: ${it.exercise}`));
  const go = (i: number) => { if (i === 0) return onChangeAthlete?.(); setStep(i); };
  const nav = (
    <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
      {step > 1 ? <Btn title={`← ${STEPS[step - 1]}`} kind="ghost" onPress={() => setStep(step - 1)} /> : <View />}
      {step < 4 && (wide || step !== 2) ? <Btn title={`${STEPS[step + 1]} →`} onPress={() => setStep(step + 1)} style={{ minWidth: 180 }} /> : null}
    </Row>
  );
  return (
    <>
      <View ref={top as never}><Stepper steps={STEPS} current={step} onPick={go} /></View>
      {pick ? <ExercisePicker target={pick} dayName={d.name || `${di + 1}. gün`} items={d.items} max={MAX_ITEMS} onAdd={(e, g) => addItem(e, g, pick.slot)}
        onRemove={(id) => upDay({ ...d, items: d.items.filter((x) => x.id !== id) })} onClose={() => setPick(null)} /> : null}
      {draft ? (
        <Notice tone="info" title="Kaydedilmemiş taslak var" action={<Row style={{ flexWrap: 'wrap' }}><Btn title="Kaldığın yerden devam et" onPress={resume} /><Btn title="Taslağı sil" kind="ghost" onPress={dropDraft} /></Row>}>
          {new Date(draft.at).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · {draft.days.reduce((n, x) => n + x.items.length, 0)} hareket. Taslak yalnız bu cihazda saklanır.
        </Notice>
      ) : null}

      {step === 1 && (
        <>
          <Card>
            <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <H2>{name} · {plan ? 'mevcut program' : bulk ? 'toplu program' : 'yeni program'}</H2>
              {plan && <Sub>Son güncelleme {new Date(plan.updated_at).toLocaleDateString('tr-TR')}</Sub>}
            </Row>
            <Field label="Program adı" value={title} onChangeText={(t) => { setTitle(t); setMsg(null); }} placeholder="Ör. Başlangıç tüm vücut" />
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Süre</Text>
            <Row style={{ flexWrap: 'wrap' }}>
              {WEEK_OPTS.map((w) => <Chip key={w} text={`${w} hafta`} on={weeks === w} onPress={() => setWeeks(w)} />)}
            </Row>
          </Card>
          <Fold title="EXOS araçları" sub={[stageOf(days) ? `Basamak: ${stageOf(days)!.l}` : null, 'basamak, haftalık bölünme, kurallar', bulk ? null : 'analiz ve beceri onayı'].filter(Boolean).join(' · ')}>
            <StagePicker days={days} onChange={(k) => { setMsg(null); setDays(days.map((x) => ({ ...x, stage: k }))); }} />
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>EXOS haftalık bölünmesini kur</Text>
            <Row style={{ flexWrap: 'wrap' }}>
              {WEEK_SPLITS.map((w) => <Btn key={w.k} title={w.l} kind="ghost" label={`EXOS bölünmesi kur: ${w.l}`} onPress={() => applySplit(w.days)} />)}
            </Row>
            <Sub>3 gün: Mixed A, Mixed B, Total Body A (iki seçenekte günler aynı, haftaya yerleşimi farklı). 4 gün: Mixed A, B, C, D. Hareket seçme adımı açılır; eklediğin egzersizler silinmez.</Sub>
            <ExosRulesInfo />
            {bulk ? null : <ExosAthleteSummary athleteId={who} />}
          </Fold>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {days.map((x, i) => <Chip key={i} text={`${x.name || `${i + 1}. gün`} · ${x.items.length}`} on={i === di} onPress={() => setDay(i)} />)}
            {days.length < MAX_DAYS && (
              <Pressable accessibilityRole="button" onPress={() => { setDays([...days, emptyDay(days.length)]); setDay(days.length); }} style={{ paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>+ Gün ekle</Text>
              </Pressable>
            )}
          </View>
          <Card>
            <Row style={{ alignItems: 'flex-end' }}>
              <Field label="Gün adı" value={d.name} onChangeText={(t) => upDay({ ...d, name: t })} placeholder="Ör. Üst vücut" />
              {days.length > 1 && (
                <Btn title="Günü sil" kind="ghost" onPress={() => { setDays(days.filter((_, i) => i !== di)); setDay(Math.max(0, di - 1)); }} />
              )}
            </Row>
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Haftanın günleri (isteğe bağlı)</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {WD.map((l, k) => <Chip key={l} text={l} on={!!d.wd?.includes(k)} onPress={() => toggleWd(k)} />)}
            </View>
            <Sub>Seçersen sporcunun ana sayfasında yalnız o günler “Bugünkü antrenmanım” çıkar, diğer günler dinlenme görünür. Seçmezsen sıradaki bitmemiş gün gösterilir.</Sub>
          </Card>
          <Fold title="Günün kuvvet fazı ve hazırlığı" sub={phase ? `Faz: ${phase.l}` : 'EXOS yükleme matrisi ve hazırlık sırası (isteğe bağlı)'}>
            <PhasePanel day={d} onChange={upDay} />
            <PrepGuide day={d} onChange={upDay} />
          </Fold>
          {nav}
        </>
      )}

      {step === 2 && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {days.map((x, i) => <Chip key={i} text={`${x.name || `${i + 1}. gün`} · ${x.items.length}`} on={i === di} onPress={() => setDay(i)} />)}
            {days.length < MAX_DAYS && (
              <Pressable accessibilityRole="button" onPress={() => { setDays([...days, emptyDay(days.length)]); setDay(days.length); }} style={{ paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>+ Gün ekle</Text>
              </Pressable>
            )}
          </View>
          <Card>
            <H2>Seçilenler · {d.name || `${di + 1}. gün`} ({d.items.length}/{MAX_ITEMS})</H2>
            {d.items.length === 0 ? <Sub style={{ fontSize: 14 }}>Henüz hareket yok.</Sub> : d.items.map((it, i) => (
              <Row key={it.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 6 }}>
                <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: C.text }}>{it.group ? `${it.group} · ` : `${i + 1}. `}{it.exercise}</Text>
                <Mini t="↑" a={`${it.exercise} yukarı`} onPress={() => move(i, -1)} />
                <Mini t="↓" a={`${it.exercise} aşağı`} onPress={() => move(i, 1)} />
                <Mini t="×" a={`${it.exercise} sil`} danger onPress={() => upDay({ ...d, items: d.items.filter((x) => x.id !== it.id) })} />
              </Row>
            ))}
            <Btn title="+ Hareket ekle" onPress={() => setPick({ title: 'Hareket ekle', groups: [] })} />
            {skillWarn ? <Notice tone="warn">{skillWarn}</Notice> : null}
          </Card>
          <Fold key={`rehber${di}`} open={!!d.split || !!d.session} title="EXOS örnekleri ve seans akışı" sub="Haftalık bölünme, sürat seansı, pliometri reçetesi, sıralama ve toparlanma">
              <ExosDayGuide day={d} onChange={upDay} onPick={setPick} onReady={(g) => setSkillWarn([...new Set(g.map((x) => openSkillWarning(approvals, x)).filter((x): x is string => !!x))].join('\n'))} />
          </Fold>
          <Card>
            <H2>Egzersiz ekle · {d.name || `${di + 1}. gün`} ({d.items.length}/{MAX_ITEMS})</H2>
            <Field label="Hareket ara" value={q} onChangeText={setQ} placeholder="EXOS hareketi: İngilizce ya da Türkçe ad (ör. deadlift, köprü)" accessibilityLabel="Hareket ara" />
            {qq.length >= 2 ? (
              <View style={{ gap: 6 }}>
                <Sub style={{ fontSize: 13 }}>{found.length ? `${found.length} sonuç${found.length > 40 ? ' (ilk 40 gösteriliyor; aramayı daralt)' : ''}` : 'EXOS listesinde sonuç yok.'}</Sub>
                {found.slice(0, 40).map(({ e, g, src }) => {
                  const x = exosOf(e, g);
                  const used = d.items.some((it) => it.exercise === e);
                  return (
                    <Pressable key={`${src}:${g}:${e}`} accessibilityRole="button" accessibilityLabel={`${x?.tr ?? e} ekle, ${src}`} onPress={() => addItem(e, g)}
                      style={{ maxWidth: '100%', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: used ? C.green : C.border2, backgroundColor: used ? C.greenLight : C.white }}>
                      <Text style={{ fontFamily: F.m, fontSize: 13, color: C.text }}>+ {e}</Text>
                      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{[src, x && x.tr !== e ? x.tr : null, x ? doseOf(x) || null : null].filter(Boolean).join(' · ')}</Text>
                    </Pressable>
                  );
                })}
                <Btn title="Aramayı temizle" kind="ghost" onPress={() => setQ('')} />
              </View>
            ) : null}
            {exosCat ? (
              <>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {EXOS_CATS.map((c) => <Chip key={c} text={c} on={exosCat === c} onPress={() => jump(EXOS_GROUPS.find((g) => g.cat === c)!.k)} />)}
                </View>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {EXOS_GROUPS.filter((g) => g.cat === exosCat).map((g) => <Chip key={g.k} text={g.l} on={muscle === g.k && !activeF.length} onPress={() => jump(g.k)} />)}
                </View>
                {filters.length ? (
                  <View style={{ gap: 6 }}>
                    <Sub>İlerleme süzgeci (kaynaktaki hareket örüntüsüne göre; seçince bu dalın tamamında arar). Sıra kolaydan zora.</Sub>
                    {filters.map((f) => (
                      <Row key={f.k} style={{ flexWrap: 'wrap', gap: 6 }}>
                        <Text style={{ width: 80, fontFamily: F.s, fontSize: 12, color: C.text3 }}>{f.l}</Text>
                        {f.o.map((o) => <Chip key={o.l} text={o.l} on={flt[f.k] === o.l} onPress={() => setFlt({ ...flt, [f.k]: flt[f.k] === o.l ? '' : o.l })} />)}
                      </Row>
                    ))}
                    {activeF.length ? <Sub style={{ fontSize: 13 }}>{list.length} hareket uyuyor.</Sub> : null}
                  </View>
                ) : null}
                {exosCat === 'Pillar Prep' ? <PillarTargets prep={d.prep} /> : null}
                {exosCat === 'Movement Prep' ? <MpSteps prep={d.prep} only={muscle} /> : null}
                {exosCat === 'ESD' ? <EsdCalc onAdd={addEsd} stage={stageOf(days)} /> : null}
              </>
            ) : null}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {list.map(({ e, g }) => {
                const used = d.items.some((x) => x.exercise === e);
                return (
                  <Pressable key={`${g}:${e}`} accessibilityRole="button" accessibilityLabel={`${exosOf(e, g)?.tr ?? e} ekle`} onPress={() => addItem(e, g)}
                    style={{ maxWidth: '100%', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: used ? C.green : C.border2, backgroundColor: used ? C.greenLight : C.white }}>
                    <Text style={{ fontFamily: F.m, fontSize: 13, color: C.text }}>+ {e}</Text>
                    {(() => {
                      const x = exosOf(e, g);
                      if (!x) return null;
                      return (
                        <>
                          <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{[roleOf(x) || null, x.tr !== e ? x.tr : null, doseOf(x) || null].filter(Boolean).join(' · ')}</Text>
                          {x.steps.length > 2 ? x.steps.map((st) => <Text key={st} style={{ fontFamily: F.r, fontSize: 12, color: C.text2 }}>• {st}</Text>) : null}
                        </>
                      );
                    })()}
                  </Pressable>
                );
              })}
            </View>
          </Card>

          {!wide ? (
            <View style={{ position: 'sticky' as never, bottom: 72, zIndex: 5, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 10, borderRadius: 14, backgroundColor: C.text }}>
              <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 14, color: C.white }}>{d.name || `${di + 1}. gün`}: {d.items.length} hareket · toplam {total}</Text>
              <Btn title="Dozaj →" onPress={() => setStep(3)} style={{ minHeight: 44 }} />
            </View>
          ) : null}
          {nav}
        </>
      )}

      {step === 3 && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {days.map((x, i) => <Chip key={i} text={`${x.name || `${i + 1}. gün`} · ${x.items.length}`} on={i === di} onPress={() => setDay(i)} />)}
            {days.length < MAX_DAYS && (
              <Pressable accessibilityRole="button" onPress={() => { setDays([...days, emptyDay(days.length)]); setDay(days.length); }} style={{ paddingHorizontal: 12, minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>+ Gün ekle</Text>
              </Pressable>
            )}
          </View>
          <Card>
            <H2>Dozaj · {d.name || `${di + 1}. gün`}</H2>
            {d.items.length === 0 && <Sub style={{ fontSize: 14 }}>Bu günde hareket yok.</Sub>}
            <Btn title="+ Hareket ekle" kind="ghost" onPress={() => setPick({ title: 'Hareket ekle', groups: [] })} />
            {d.items.length > 1 ? (
              <Fold title="Hepsine birden uygula" sub="Bu günün bütün hareketlerine aynı set, tekrar, dinlenme">
                <Opts label="Set" opts={SET_OPTS} v={all.sets} on={(v) => setAll({ ...all, sets: v === all.sets ? '' : v })} who="Hepsi" />
                <Opts label="Tekrar" opts={REP_OPTS} v={all.reps} on={(v) => setAll({ ...all, reps: v === all.reps ? '' : v })} who="Hepsi" />
                <Opts label="Dinlenme (sn)" opts={REST_OPTS} v={all.rest} on={(v) => setAll({ ...all, rest: v === all.rest ? '' : v })} who="Hepsi" />
                <Sub>Boş bıraktığın alan değişmez. Dozu EXOS kaynağında yazan hareketlerin tekrarı da korunur.</Sub>
                <Btn title={`${d.items.length} harekete uygula`} disabled={!all.sets && !all.reps && !all.rest} onPress={applyAll} />
              </Fold>
            ) : null}
            {undo && undo.day === di ? <Notice tone="ok" action={<Btn title="Geri al" kind="ghost" onPress={() => { upDay({ ...d, items: undo.items }); }} />}>{`${undo.n} harekete uygulandı.`}</Notice> : null}
            {d.items.map((it, i) => {
              const on = openId === it.id, warn = inverseCheck(it).length > 0;
              return (
              <View key={it.id} style={{ borderWidth: 1, borderColor: on ? C.green : C.border2, borderRadius: 10, paddingHorizontal: 12, paddingVertical: on ? 12 : 4, gap: 8 }}>
                <Pressable accessibilityRole="button" aria-expanded={on} accessibilityLabel={`${it.exercise} dozunu ${on ? 'kapat' : 'aç'}`} onPress={() => setOpenId(on ? null : it.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52 }}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{it.group ? `${it.group} · ` : `${i + 1}. `}{it.exercise}</Text>
                    <Text style={{ fontFamily: F.r, fontSize: 13, color: doseLine(it) ? C.text2 : C.warn }}>{doseLine(it) || 'Doz yazılmadı'}</Text>
                  </View>
                  {warn ? <Text style={{ fontFamily: F.b, fontSize: 13, color: C.warn }}>! Kontrol et</Text> : null}
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{on ? 'Kapat' : 'Düzenle'}</Text>
                </Pressable>
                {on ? <>
                <Row>
                  <Sub style={{ flex: 1 }}>{muscleLabel(it.muscle)}</Sub>
                  <Mini t="↑" a={`${it.exercise} yukarı`} onPress={() => move(i, -1)} />
                  <Mini t="↓" a={`${it.exercise} aşağı`} onPress={() => move(i, 1)} />
                  <Mini t="×" a={`${it.exercise} sil`} danger onPress={() => upDay({ ...d, items: d.items.filter((x) => x.id !== it.id) })} />
                </Row>
                <Opts label="Set" opts={SET_OPTS} v={it.sets} on={(v) => upItem(it.id, { sets: v })} />
                <Opts label="Tekrar" opts={REP_OPTS} v={it.reps} on={(v) => upItem(it.id, { reps: v })} />
                <Opts label="Dinlenme (sn)" opts={REST_OPTS} v={it.rest} on={(v) => upItem(it.id, { rest: v })} />
                <Opts label="Süperset" opts={GROUP_OPTS} v={it.group ?? ''} on={(v) => upItem(it.id, { group: v.toUpperCase() === (it.group ?? '') ? '' : v.toUpperCase() })} />
                <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <View style={{ width: 150 }}>
                    <Field label="Tempo" value={it.tempo ?? ''} onChangeText={(t) => upItem(it.id, { tempo: t })} placeholder="ör. 3-1-1-0" accessibilityLabel={`${it.exercise} tempo`} />
                  </View>
                  <View style={{ flexBasis: 220, flexGrow: 1 }}>
                    <Field label="Yük / şiddet" value={it.load ?? ''} onChangeText={(t) => upItem(it.id, { load: t })} placeholder="ör. %70-80 1RM, RPE 8, kırmızı bant" accessibilityLabel={`${it.exercise} yük`} />
                  </View>
                </Row>
                <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  <View style={{ width: 130 }}>
                    <Field label="Başlangıç ağırlığı (kg)" value={it.weight} onChangeText={(t) => upItem(it.id, { weight: t.replace(/[^0-9.,]/g, '') })} keyboardType="decimal-pad" placeholder="—" accessibilityLabel={`${it.exercise} ağırlık`} />
                  </View>
                  <View style={{ flexBasis: 220, flexGrow: 1 }}>
                    <Field label="Not" value={it.note} onChangeText={(t) => upItem(it.id, { note: t })} placeholder="Ör. tempo 3-1-1, son sette RIR 2" accessibilityLabel={`${it.exercise} not`} />
                  </View>
                </Row>
                {(() => { const x = exosOf(it.exercise, it.muscle); const ds = x ? doseOf(x) : ''; return ds ? <Sub>EXOS kaynağı: {ds}</Sub> : null; })()}
                <ItemRx it={it} rm={lastE1rm(it, logs)} />
                {d.items[i + 1] ? <Btn title={`Sonraki: ${d.items[i + 1].exercise}`} kind="ghost" onPress={() => setOpenId(d.items[i + 1].id)} /> : null}
                </> : null}
              </View>
              );
            })}
          </Card>
          {nav}
        </>
      )}

      {step === 4 && (
        <>
          <Card>
            <H2>Kontrol · {title.trim() || 'Salon programı'}</H2>
            <Sub>{weeks} hafta · {days.length} gün · {total} hareket</Sub>
            {days.map((x, i) => {
              const ph = PHASES_RX.find((r) => r.k === x.phase);
              const cnt = ph ? exCountMsg(ph, x.items) : null;
              const inv = x.items.flatMap((it) => inverseCheck(it).map((w) => `${it.exercise}: ${w}`));
              return (
                <View key={i} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 4 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{x.name || `${i + 1}. gün`}{ph ? ` · ${ph.l}` : ''}</Text>
                    <Btn title="Düzenle" kind="ghost" onPress={() => { setDay(i); setStep(3); }} style={{ minHeight: 44, paddingHorizontal: 12 }} />
                  </Row>
                  {x.items.length === 0 ? <Sub>Hareket yok.</Sub> : x.items.map((it, j) => (
                    <Sub key={it.id}>{it.group ? `${it.group} · ` : `${j + 1}. `}{it.exercise} — {doseLine(it) || 'doz yok'}</Sub>
                  ))}
                  {cnt ? <Notice tone="warn">{cnt}</Notice> : null}
                  {inv.map((w) => <Notice key={w} tone="warn">{w}</Notice>)}
                </View>
              );
            })}
            <StageChecks days={days} />
            {noDose.length ? <Notice tone="info" title="Dozu boş hareketler">{noDose.join(' · ')}</Notice> : null}
          </Card>
          <Pressable accessibilityRole="checkbox" aria-checked={asTpl} onPress={() => { setAsTpl(!asTpl); setTplMsg(''); }} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44 }}>
            <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: asTpl ? 0 : 1.5, borderColor: C.text4, backgroundColor: asTpl ? C.green : C.white, alignItems: 'center', justifyContent: 'center' }}>
              {asTpl ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.white }}>✓</Text> : null}
            </View>
            <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text }}>Şablon olarak da kaydet</Text>
          </Pressable>
          <Row style={{ flexWrap: 'wrap' }}>
            {!wide ? null : bulk ? <Btn title={busy ? 'Atanıyor…' : `${bulk.length} sporcuya ata`} onPress={() => (bulk.some((b) => b.hasPlan) ? setAsk(true) : assign())} disabled={busy || ask || waiting} style={{ minWidth: 220 }} />
              : <Btn title={busy ? 'Kaydediliyor…' : plan ? 'Programı güncelle' : 'Programı kaydet'} onPress={() => save(false)} disabled={busy || waiting} style={{ minWidth: 220 }} />}
            {plan && <Btn title="Yeni program olarak başlat" kind="ghost" onPress={() => save(true)} disabled={busy || waiting} />}
            {plan && <Btn title="PDF / paylaş" kind="ghost" onPress={() => router.push(`/salon/${who}`)} />}
          </Row>
          {ask && bulk ? (
            <Notice tone="warn" title={`${bulk.filter((b) => b.hasPlan).length} sporcunun aktif programı var`} action={<Row style={{ flexWrap: 'wrap' }}><Btn title={busy ? 'Atanıyor…' : 'Arşivle ve ata'} onPress={assign} disabled={busy} /><Btn title="Vazgeç" kind="ghost" onPress={() => setAsk(false)} /></Row>}>
              {`${bulk.filter((b) => b.hasPlan).map((b) => b.name).join(', ')}: eski program arşivlenir, girilen kayıtlar silinmez.`}
            </Notice>
          ) : null}
          {tplMsg ? <Sub style={{ fontSize: 14 }}>{tplMsg}</Sub> : null}
          {msg ? <Notice tone={msg.ok ? 'ok' : 'bad'}>{msg.t}</Notice> : null}
          {bulk ? null : <Sub>“Güncelle” mevcut programı ve kayıtlarını korur. “Yeni program olarak başlat” eskisini arşivler, haftalar 1’den başlar.</Sub>}
          {!wide ? (
            <View style={{ position: 'sticky' as never, bottom: 12, zIndex: 5, padding: 8, borderRadius: 14, backgroundColor: C.text }}>
              {bulk ? <Btn title={busy ? 'Atanıyor…' : `${bulk.length} sporcuya ata`} onPress={() => (bulk.some((b) => b.hasPlan) ? setAsk(true) : assign())} disabled={busy || ask || waiting} />
                : <Btn title={busy ? 'Kaydediliyor…' : plan ? 'Programı güncelle' : 'Programı kaydet'} onPress={() => save(false)} disabled={busy || waiting} />}
            </View>
          ) : null}
          {nav}
          {plan && <FitTracker plan={plan} logs={logs} />}
        </>
      )}
    </>
  );
}

const doseLine = (it: FitItem) => [it.sets && `${it.sets} set`, it.reps && (/^[\d\s-]+$/.test(it.reps) ? `${it.reps} tekrar` : it.reps), it.rest && `${it.rest} sn dinlenme`, it.load, it.weight && `${it.weight} kg`].filter(Boolean).join(' · ');
const GROUP_OPTS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function Mini({ t, a, onPress, danger }: { t: string; a: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a} onPress={onPress} hitSlop={4}
      style={{ width: 44, height: 44, borderRadius: 10, borderWidth: 1, borderColor: C.border2, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.b, fontSize: 17, color: danger ? C.bad : C.text2 }}>{t}</Text>
    </Pressable>
  );
}

function Opts({ label, opts, v, on, who }: { label: string; opts: string[]; v: string; on: (v: string) => void; who?: string }) {
  const a = who ? `${who}: ${label}` : label;
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>{label}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {opts.map((o) => (
          <Pressable key={o} accessibilityRole="button" aria-selected={o === v} accessibilityLabel={`${a} ${o}`} onPress={() => on(o)}
            style={{ minWidth: 44, paddingHorizontal: 10, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: o === v ? C.green : C.border2, backgroundColor: o === v ? C.green : C.white }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: o === v ? C.white : C.text2 }}>{o}</Text>
          </Pressable>
        ))}
        <TextInput value={opts.includes(v) ? '' : v} onChangeText={on} placeholder="diğer" placeholderTextColor={C.text4} accessibilityLabel={`${a} elle`}
          style={{ width: 84, height: 44, borderRadius: 8, borderWidth: 1, borderColor: C.border2, paddingHorizontal: 8, fontFamily: F.r, fontSize: 14, color: C.text }} />
      </View>
    </View>
  );
}
