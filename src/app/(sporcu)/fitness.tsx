// Sporcu: salon programı. Hafta ve gün seçilir; her set tek dokunuşla tamamlanır, istenirse o setin tekrarı ve ağırlığı değiştirilir.
import AsyncStorage from '@/lib/depo';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, ScrollViewInstance, Text, TextInput, View } from 'react-native';

import { BEKLE, saat, useSalonBitis } from '@/data/zorluk';
import { BackBtn } from '@/components/Shell';
import { FitTracker } from '@/components/FitTracker';
import { AnalysisCard, RecoveryReminders, SkillGate } from '@/components/ExosDecision';
import { ExerciseBadge, ExerciseSheet } from '@/components/ExerciseSheet';
import { ExosRegenCard } from '@/components/ExosRegenCard';
import { Rest, RestBar, restSec } from '@/components/RestBar';
import { Icon } from '@/components/Icon';
import { EmptyState, Fold } from '@/components/kit';
import { Btn, Card, Chip, H2, Row, Screen, Sub } from '@/components/ui';
import { currentWeek, FitItem, FitLog, FitSet, itemDone, logKey, num, setPlan, todayFit, useFitPlan, volumeOf, WD } from '@/data/fitness';
import { muscleLabel } from '@/data/exercises';
import { useStore } from '@/data/store';
import { write } from '@/lib/offline';
import { C, F, num2 } from '@/theme';

type S = { r: string; w: string; d: boolean };
// t: bu ekranda değiştirildi (yalnız değişen hareketler kaydedilir, eski kayıtlara dokunulmaz)
type V = { w: string; sets: S[]; t?: boolean };
const str = (n: number | null | undefined) => (n == null ? '' : String(n).replace('.', ','));
const toSets = (v: V): FitSet[] => v.sets.map((x) => ({ r: num(x.r), w: num(x.w), d: x.d }));
const draftKey = (plan: number, week: number, day: number) => `fitset:${plan}:${week}:${day}`;

export default function Fitness() {
  const { demo, profile } = useStore();
  const { plan, logs, setLogs, err, reload } = useFitPlan(demo ? undefined : profile?.id);
  const bitis = useSalonBitis(demo ? undefined : profile?.id, plan?.id);
  const [week, setWeek] = useState(1);
  const [day, setDay] = useState(0);
  const [vals, setVals] = useState<Record<string, V>>({});
  const [edit, setEdit] = useState<{ id: string; i: number } | null>(null);
  const [sheet, setSheet] = useState<FitItem | null>(null);
  const [rest, setRest] = useState<Rest | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [man, setMan] = useState<Record<string, boolean>>({}); // elle açılan ya da kapatılan hareketler
  const weeksRef = useRef<ScrollViewInstance>(null);
  const shown = useRef('');
  const logsRef = useRef(logs); logsRef.current = logs;

  // Açılışta bugünün günü ve haftası (ana sayfayla aynı kaynak)
  useEffect(() => {
    if (!plan) return;
    const x = todayFit(plan, logs);
    setWeek(x?.week ?? currentWeek(plan, logs)); setDay(x?.day ?? 0);
  }, [plan?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Seçilen günün kutucukları: o haftanın kaydı, yoksa reçete + önceki haftanın ağırlığı, yoksa plandaki ağırlık
  useEffect(() => {
    if (!plan) return;
    let live = true;
    const d = plan.days[day]; if (!d) return;
    const v: Record<string, V> = {};
    for (const it of d.items) {
      const l = logs.get(logKey(week, day, it.id));
      let prevW: number | null = null;
      for (let w = week - 1; w >= 1 && prevW == null; w--) prevW = logs.get(logKey(w, day, it.id))?.weight ?? null;
      // Setlerin çoğunda kullanılan ağırlık ana kutuda durur; farklı olan setlerde kendi ağırlığı yazar
      const cnt = new Map<number, number>();
      l?.sets?.forEach((x) => { if (x.w != null) cnt.set(x.w, (cnt.get(x.w) ?? 0) + 1); });
      const w = str([...cnt.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? l?.weight ?? prevW ?? num(it.weight));
      const p = setPlan(it);
      if (l?.sets?.length) v[it.id] = { w, sets: l.sets.map((x) => ({ r: str(x.r), w: str(x.w), d: x.d })) };
      else {
        // Eski kayıt (toplam tekrar): setlere tam bölünüyorsa gösterilir, bölünmüyorsa tahmin edilmez
        const each = l?.total_reps && l.total_reps % p.n === 0 ? l.total_reps / p.n : null;
        v[it.id] = { w, sets: Array.from({ length: p.n }, () => ({ r: str(each ?? p.reps), w, d: !!l?.done || each != null })) };
      }
    }
    setVals(v); setEdit(null);
    if (shown.current !== `${week}:${day}`) { shown.current = `${week}:${day}`; setMan({}); }
    // Kaydedilmemiş girişler cihazda bekler
    AsyncStorage.getItem(draftKey(plan.id, week, day)).then((raw) => {
      if (!raw || !live) return;
      try {
        const dr = JSON.parse(raw) as Record<string, V>;
        setVals((cur) => Object.fromEntries(Object.entries(cur).map(([k, x]) => [k, !x.t && dr[k]?.sets?.length ? dr[k] : x])));
      } catch { /* bozuk taslak */ }
    }).catch(() => {});
    return () => { live = false; };
  }, [plan, week, day]); // eslint-disable-line react-hooks/exhaustive-deps

  if (demo) {
    return <Screen title="Salon programım" back={<BackBtn to="/program" />}><Card><Sub style={{ fontSize: 14 }}>Giriş yapınca antrenörünün hazırladığı salon programını burada takip edersin.</Sub></Card></Screen>;
  }
  if (plan === undefined) return <Screen title="Salon programım" back={<BackBtn to="/program" />}><ActivityIndicator color={C.green} /></Screen>;
  if (!plan) {
    return (
      <Screen title="Salon programım" back={<BackBtn to="/program" />} sub="Salon antrenmanı">
        <Card>
          <EmptyState title={err ? 'Salon programı açılamadı' : 'Henüz salon programın yok'} text={err || 'Antrenörün programını hazırladığında günlerin ve egzersizlerin burada çıkacak.'}
            action={err ? <Btn title="Tekrar dene" kind="ghost" onPress={() => { reload(); }} /> : <Btn title="Hocana yaz" kind="ghost" onPress={() => router.push('/mesajlar')} />} />
        </Card>
      </Screen>
    );
  }

  const d = plan.days[day] ?? plan.days[0];
  const biten = bitis.ends.get(`${week}:${day}`), gunAdi = `Salon: ${d.name || `${day + 1}. gün`}`;
  const touched = Object.values(vals).some((v) => v.t);
  const stash = (v: Record<string, V>) => {
    const t = Object.fromEntries(Object.entries(v).filter(([, x]) => x.t));
    const k = draftKey(plan.id, week, day);
    (Object.keys(t).length ? AsyncStorage.setItem(k, JSON.stringify(t)) : AsyncStorage.removeItem(k)).catch(() => {});
  };
  const change = (id: string, v: V) => { const n = { ...vals, [id]: { ...v, t: true } }; setMsg(null); setVals(n); stash(n); return n; };
  const allDone = (v?: V) => !!v?.sets.length && v.sets.every((x) => x.d);
  const logOf = (id: string) => logs.get(logKey(week, day, id));
  const volOf = (id: string) => { const v = vals[id]; return v?.t || !logOf(id) ? volumeOf(v ? { weight: null, total_reps: null, sets: toSets(v) } : null) : volumeOf(logOf(id)); };
  // Gün hacmi: ağırlıklı hareketler kg, ağırlıksız hareketler tekrar olarak ayrı yazılır (karıştırılmaz)
  const weighted = (id: string) => { const v = vals[id]; return v?.t || !logOf(id) ? !!v?.sets.some((x) => x.d && num(x.w)) : logOf(id)!.weight != null; };
  const kg = d.items.reduce((s, it) => s + (weighted(it.id) ? volOf(it.id) ?? 0 : 0), 0);
  const free = d.items.reduce((s, it) => s + (weighted(it.id) ? 0 : volOf(it.id) ?? 0), 0);
  const doneN = d.items.filter((it) => (vals[it.id]?.t || !logOf(it.id) ? allDone(vals[it.id]) : itemDone(logOf(it.id)))).length;

  // Sıradaki bitmemiş hareket açık gelir (süpersette grubun tamamı); biten hareket kapanır
  const next = d.items.find((it) => vals[it.id] && !allDone(vals[it.id]));
  const isOpen = (it: FitItem) => edit?.id === it.id || (man[it.id] ?? (!!next && (it.id === next.id || (!!next.group && it.group?.[0] === next.group[0] && !allDone(vals[it.id])))));

  const save = async (v = vals, only?: string) => {
    const list = d.items.filter((it) => v[it.id]?.t && (!only || it.id === only));
    if (!list.length) return setMsg(only ? null : { ok: false, t: touched ? 'Kaydediliyor…' : 'Önce en az bir seti işaretle.' });
    const rows = list.map((it) => {
      const sets = toSets(v[it.id]), ds = sets.filter((x) => x.d);
      const reps = ds.reduce((s, x) => s + (x.r ?? 0), 0), ws = ds.map((x) => x.w).filter((x): x is number => x != null);
      return {
        plan_id: plan.id, athlete_id: plan.athlete_id, week, day_idx: day, item_id: it.id, sets,
        weight: ws.length ? Math.max(...ws) : num(v[it.id].w), total_reps: reps || null, done: allDone(v[it.id]), updated_at: new Date().toISOString(),
      };
    });
    setBusy(true);
    const { error, queued } = await write('fit_logs', 'upsert', rows, { onConflict: 'plan_id,week,day_idx,item_id', label: 'Salon programı' });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: 'Kaydedilemedi; girdiklerin bu cihazda duruyor. İnterneti kontrol edip “Günü kaydet”e bas.' });
    const tamam = (m: Map<string, FitLog>) => d.items.every((it) => itemDone(m.get(logKey(week, day, it.id))));
    const onceden = tamam(logsRef.current);
    const all = new Map(logsRef.current);
    for (const r of rows) all.set(logKey(r.week, r.day_idx, r.item_id), r as FitLog);
    setLogs(all);
    if (!onceden && tamam(all) && !biten) bitis.bitir(week, day, gunAdi); // son hareket de bitti: seans kapanır
    // Bu arada yeniden değiştirilen hareket kaydedilmemiş sayılmaya devam eder
    setVals((cur) => {
      const n = Object.fromEntries(Object.entries(cur).map(([k, x]) => [k, rows.some((r) => r.item_id === k) && x === v[k] ? { ...x, t: false } : x]));
      stash(n);
      return n;
    });
    setMsg({ ok: true, t: `${only ? list[0].exercise : `${week}. hafta · ${d.name || `${day + 1}. gün`}`} ${queued ? 'cihazda saklandı; internet gelince gönderilecek.' : 'kaydedildi.'}` });
  };

  const startRest = (it: FitItem) => { const s = restSec(it.rest); if (s) setRest({ name: it.exercise, end: Date.now() + s * 1000 }); };
  const toggleSet = (it: FitItem, k: number, i: number) => {
    const v = vals[it.id], on = !v.sets[k].d;
    const n = change(it.id, { ...v, sets: v.sets.map((x, j) => (j === k ? { ...x, d: on } : x)) });
    if (!on) return;
    // Süpersette dinlenme grubun sonunda verilir
    const nx = d.items[i + 1];
    if (!(it.group && nx?.group && nx.group[0] === it.group[0])) startRest(it);
    if (allDone(n[it.id])) { setMan(({ [it.id]: _, ...m }) => m); save(n, it.id); } // hareket bitince kendiliğinden kaydet
  };
  const toggleAll = (it: FitItem) => {
    const v = vals[it.id], on = !allDone(v);
    const n = change(it.id, { ...v, sets: v.sets.map((x) => ({ ...x, d: on })) });
    if (on) { setMan(({ [it.id]: _, ...m }) => m); save(n, it.id); }
  };
  const setBase = (id: string, t: string) => {
    const v = vals[id], w = t.replace('.', ',').replace(/[^0-9,]/g, '');
    change(id, { ...v, w, sets: v.sets.map((x) => (x.w === v.w ? { ...x, w } : x)) }); // elle değiştirilen setler korunur
  };
  const setOne = (id: string, k: number, p: Partial<S>) => change(id, { ...vals[id], sets: vals[id].sets.map((x, j) => (j === k ? { ...x, ...p } : x)) });

  return (
    <Screen title={plan.title || 'Salon programım'} back={<BackBtn to="/program" />} sub={`${plan.days.length} gün · ${plan.weeks} hafta`} footer={<>
      <RestBar rest={rest} onChange={setRest} />
      {d.items.length ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: C.white, borderTopWidth: 1, borderColor: C.border2 }}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{doneN}/{d.items.length} hareket tamam</Text>
            {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 13, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text>
              : touched ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>Kaydedilmemiş giriş bu cihazda saklanıyor.</Text> : null}
          </View>
          <Btn title={busy ? 'Kaydediliyor…' : 'Günü kaydet'} onPress={() => save()} disabled={busy || !touched} style={{ minHeight: 48 }} />
        </View>
      ) : null}
    </>}>
      <ScrollView ref={weeksRef} horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {Array.from({ length: plan.weeks }, (_, i) => i + 1).map((w) => {
          const has = plan.days.some((x, di) => x.items.some((it) => itemDone(logs.get(logKey(w, di, it.id)))));
          return (
            // Seçili hafta görünür kalsın
            <View key={`${w}${w === week}`} onLayout={(e) => { if (w === week) weeksRef.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - 90), animated: false }); }}>
              <Chip text={`${w}. hafta${has ? ' ✓' : ''}`} on={w === week} onPress={() => { setWeek(w); setMsg(null); }} />
            </View>
          );
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {plan.days.map((x, i) => <Chip key={i} text={`${x.name || `${i + 1}. gün`}${x.wd?.length ? ` · ${x.wd.map((k) => WD[k]).join(', ')}` : ''}`} on={i === day} onPress={() => { setDay(i); setMsg(null); }} />)}
      </View>

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {d.items.length === 0 && <Sub style={{ padding: 12, fontSize: 14 }}>Bu güne egzersiz eklenmemiş.</Sub>}
        {d.items.map((it, i) => {
          const v = vals[it.id];
          if (!v) return null;
          const p = setPlan(it), vol = volOf(it.id), full = allDone(v), sec = restSec(it.rest);
          const legacy = !v.t && logOf(it.id)?.total_reps && !logOf(it.id)?.sets?.length && !full;
          const ed = edit?.id === it.id && v.sets[edit.i] ? edit.i : null, on = isOpen(it), n = v.sets.filter((x) => x.d).length;
          return (
            <View key={it.id} style={{ paddingVertical: 12, gap: 10, borderTopWidth: i ? 1 : 0, borderColor: C.border3 }}>
              <Row style={{ alignItems: 'flex-start' }}>
                <Pressable accessibilityRole="button" aria-expanded={on} accessibilityLabel={`${it.exercise} setlerini ${on ? 'kapat' : 'aç'}`} onPress={() => { if (on) setEdit(null); setMan({ ...man, [it.id]: !on }); }} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.b, fontSize: 17, color: C.text }}>{full ? '✓ ' : ''}{it.group ? `${it.group} · ` : `${i + 1}. `}{it.exercise}</Text>
                  <Sub style={{ fontSize: 13 }}>{[muscleLabel(it.muscle), it.sets && it.reps ? `${it.sets} × ${it.reps}` : it.reps || null, it.tempo ? `tempo ${it.tempo}` : null, it.load || null, it.rest ? `${it.rest} sn dinlenme` : null].filter(Boolean).join(' · ')}</Sub>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>{full ? 'Tamamlandı' : n ? `${n}/${v.sets.length} set yapıldı` : `${v.sets.length} set`} · {on ? 'Kapat' : 'Aç'}</Text>
                  {on && it.group ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>Süperset {it.group[0]}: aynı harfli hareketleri art arda yap, dinlenmeyi grubun sonunda ver.</Text> : null}
                </Pressable>
                <ExerciseBadge it={it} day={d.items} onPress={() => setSheet(it)} />
              </Row>
              {on ? <>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {v.sets.map((x, k) => {
                  const what = x.r || (p.reps == null ? p.label : '') || '—', own = x.w && x.w !== v.w ? `${x.w} kg` : '';
                  const fg = x.d ? C.white : C.text;
                  return (
                    <View key={k} style={{ flexDirection: 'row', flexGrow: 1, flexBasis: 140, maxWidth: 260, borderRadius: 10, borderWidth: ed === k ? 2 : 1, borderColor: x.d ? C.green : ed === k ? C.text : C.border, backgroundColor: x.d ? C.green : C.white, overflow: 'hidden' }}>
                      <Pressable accessibilityRole="checkbox" aria-checked={x.d} accessibilityLabel={`${it.exercise} set ${k + 1}, ${what}${x.r ? ' tekrar' : ''}${x.w ? `, ${x.w} kilogram` : ''}`}
                        accessibilityHint="Uzun basınca bu set düzenlenir" onPress={() => toggleSet(it, k, i)} onLongPress={() => setEdit({ id: it.id, i: k })} delayLongPress={400}
                        style={{ flex: 1, minHeight: 48, paddingLeft: 14, justifyContent: 'center', ...(Platform.OS === 'web' ? ({ userSelect: 'none', WebkitTouchCallout: 'none' } as object) : null) }}>
                        <Text numberOfLines={1} style={{ fontFamily: F.b, fontSize: 14, color: fg }}>{x.d ? '✓ ' : ''}Set {k + 1}: {what}</Text>
                        {own ? <Text style={{ fontFamily: F.s, fontSize: 12, color: fg }}>{own}</Text> : null}
                      </Pressable>
                      <Pressable accessibilityRole="button" accessibilityLabel={`${it.exercise} set ${k + 1} düzenle`} onPress={() => setEdit(ed === k ? null : { id: it.id, i: k })}
                        style={{ width: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="pencil" size={18} color={x.d ? C.white : C.text3} />
                      </Pressable>
                    </View>
                  );
                })}
              </View>
              {ed != null ? (
                <View style={{ backgroundColor: C.bg, borderRadius: 10, padding: 12, gap: 8 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>Yalnız set {ed + 1}</Text>
                  <Row style={{ alignItems: 'flex-end', flexWrap: 'wrap' }}>
                    <Box label="Tekrar" value={v.sets[ed].r} onChange={(t) => setOne(it.id, ed, { r: t.replace(/[^0-9]/g, '').slice(0, 4) })} a11y={`${it.exercise} set ${ed + 1} tekrar`} />
                    <Box label="Ağırlık (kg)" value={v.sets[ed].w} onChange={(t) => setOne(it.id, ed, { w: t.replace('.', ',').replace(/[^0-9,]/g, '') })} a11y={`${it.exercise} set ${ed + 1} ağırlık`} />
                    <Btn title="Tamam" kind="ghost" onPress={() => { setEdit(null); if (allDone(v) && v.t) save(vals, it.id); }} style={{ minHeight: 44 }} />
                  </Row>
                </View>
              ) : null}
              {legacy ? <Sub>Önceki kayıt: toplam {logOf(it.id)!.total_reps} tekrar. Setleri işaretlersen yerine yenisi yazılır.</Sub> : null}
              <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <Box label="Ağırlık (kg)" value={v.w} onChange={(t) => setBase(it.id, t)} a11y={`${it.exercise} ağırlık`} />
                <Small text={full ? '✓ Tamamlandı' : 'Tümünü tamamla'} on={full} checked={full} a11y={`${it.exercise} tamamlandı`} onPress={() => toggleAll(it)} />
                {sec ? <Small text="⏱ Dinlen" a11y={`${it.exercise} için ${sec} saniye dinlenme sayacını başlat`} onPress={() => startRest(it)} /> : null}
                <View style={{ flexGrow: 1, alignItems: 'flex-end' }}>
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>Hacim</Text>
                  <Text style={{ fontFamily: F.h, fontSize: 17, color: vol ? C.text : C.text4 }}>{vol ? `${num2(vol)} ${weighted(it.id) ? 'kg' : 'tekrar'}` : '—'}</Text>
                </View>
              </Row>
              </> : null}
            </View>
          );
        })}
      </Card>
      <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Tamamlanan: {doneN}/{d.items.length} · Gün hacmi: {num2(kg)} kg{free ? ` + ${num2(free)} tekrar (ağırlıksız)` : ''}</Text>
      {biten ? (
        <Card style={{ backgroundColor: C.greenLight, gap: 6 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.greenDark }}>Antrenman bitti{biten.rpe ? ` · zorluk ${biten.rpe}/10` : ''}</Text>
          {biten.rpe ? null : <>
            <Sub style={{ fontSize: 14 }}>Zorluğunu {Date.now() < new Date(biten.at).getTime() + BEKLE ? `saat ${saat(biten.at, BEKLE)} olunca ` : ''}ana sayfanda soracağız.</Sub>
            <Btn title="Bitirmedim, geri al" kind="ghost" onPress={() => bitis.geriAl(week, day)} style={{ minHeight: 44 }} /></>}
        </Card>
      ) : doneN > 0 ? <Btn title="Antrenmanı bitirdim" onPress={async () => { if (touched) await save(); if (!(await bitis.bitir(week, day, gunAdi))) setMsg({ ok: false, t: 'Bitiş kaydedilemedi. Tekrar dene.' }); }} /> : null}
      <ExosRegenCard stressor={d.stressor} title="Antrenman sonrası toparlanma" />
      <RecoveryReminders />
      <Btn title="Programı yazdır / PDF" kind="ghost" onPress={() => router.push(`/salon/${plan.athlete_id}`)} />
      <Sub>Hacim = tamamlanan her setin ağırlığı × tekrarı. Hareketin tüm setleri bitince kendiliğinden kaydedilir.</Sub>

      <Fold title="Kuvvet takibim" sub="Haftalık hacim, ağırlık ve tahmini 1RM (tek tekrarda kaldırabileceğin en yüksek ağırlık)"><FitTracker plan={plan} logs={logs} /></Fold>
      <Fold title="Notum, analizim ve beceri onayım" sub="Yaşam ve takvim notunu buraya yaz">
        <AnalysisCard athleteId={plan.athlete_id} coach={false} />
        <SkillGate athleteId={plan.athlete_id} coach={false} />
      </Fold>
      <ExerciseSheet it={sheet} day={d?.items} onClose={() => setSheet(null)} />
    </Screen>
  );
}

function Box({ label, value, onChange, a11y, ph }: { label: string; value: string; onChange: (t: string) => void; a11y: string; ph?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{label}</Text>
      <TextInput accessibilityLabel={a11y} value={value} onChangeText={onChange} keyboardType="decimal-pad" placeholder={ph ?? '—'} placeholderTextColor={C.border}
        style={{ width: 104, height: 44, borderRadius: 10, borderWidth: 1, borderColor: value ? C.border : C.border2, paddingHorizontal: 12, fontFamily: F.s, fontSize: 15, color: C.text }} />
    </View>
  );
}

function Small({ text, on, checked, a11y, onPress }: { text: string; on?: boolean; checked?: boolean; a11y: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole={checked === undefined ? 'button' : 'checkbox'} aria-checked={checked} accessibilityLabel={a11y} onPress={onPress}
      style={{ minHeight: 44, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: on ? C.green : C.border, backgroundColor: on ? C.greenLight : C.white, justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.b, fontSize: 13, color: on ? C.greenDark : C.text2 }}>{text}</Text>
    </Pressable>
  );
}
