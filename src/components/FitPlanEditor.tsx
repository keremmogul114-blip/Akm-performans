// Salon (fitness) programı editörü: gün → egzersiz, set, tekrar, dinlenme, ağırlık, not. Kuvvet takibi altta.
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { EsdCalc } from '@/components/EsdCalc';
import { ExosAthleteSummary, ItemRx, PhasePanel } from '@/components/ExosDecision';
import { ExosDayGuide } from '@/components/ExosDayGuide';
import { MpSteps, PillarTargets, PrepGuide } from '@/components/ExosRecovery';
import { ExosRulesInfo } from '@/components/ExosRulesInfo';
import { FitTracker } from '@/components/FitTracker';
import { Btn, Card, Chip, Field, H2, Row, Segmented, Sub } from '@/components/ui';
import { EXOS_MUSCLES, MAX_DAYS, MAX_ITEMS, MUSCLES, muscleLabel, REP_OPTS, REST_OPTS, SET_OPTS, WEEK_OPTS } from '@/data/exercises';
import { doseOf, roleOf, EXOS, EXOS_CATS, EXOS_GROUPS, exosOf, isExosGroup } from '@/data/exos';
import { FILTERS, SPLIT_TITLE, SPLITS } from '@/data/exosRules';
import { openSkillWarning, useApprovals } from '@/data/exosDecision';
import { FitDay, FitItem, lastE1rm, useFitPlan } from '@/data/fitness';
import { useLibrary } from '@/data/library';
import { newItemId } from '@/data/program';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

const emptyDay = (i: number): FitDay => ({ name: `${i + 1}. gün`, items: [] });

export function FitPlanEditor({ who, name }: { who: string; name?: string }) {
  const { plan, logs, reload } = useFitPlan(who);
  const [title, setTitle] = useState('');
  const [weeks, setWeeks] = useState(16);
  const [days, setDays] = useState<FitDay[]>([emptyDay(0)]);
  const [day, setDay] = useState(0);
  const [muscle, setMuscle] = useState(EXOS_GROUPS[0].k);
  const [custom, setCustom] = useState('');
  const [flt, setFlt] = useState<Record<string, string>>({});
  const [q, setQ] = useState('');
  const { list: lib } = useLibrary();
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const { list: approvals } = useApprovals(who);
  const [skillWarn, setSkillWarn] = useState('');


  // Seçilen sporcunun mevcut programını forma al
  useEffect(() => {
    if (plan === undefined) return;
    setTitle(plan?.title ?? 'Fitness programı');
    setWeeks(plan?.weeks ?? 16);
    setDays(plan?.days?.length ? plan.days : [emptyDay(0)]);
    setDay((x) => (plan?.days?.length && x < plan.days.length ? x : 0));
  }, [plan]);

  const d = days[Math.min(day, days.length - 1)];
  const di = days.indexOf(d);
  const upDay = (nd: FitDay) => { setMsg(null); setDays(days.map((x, i) => (i === di ? nd : x))); };
  const upItem = (id: string, patch: Partial<FitItem>) => upDay({ ...d, items: d.items.map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const addItem = (exercise: string, m: string) => {
    if (d.items.length >= MAX_ITEMS) return setMsg({ ok: false, t: `Bir güne en çok ${MAX_ITEMS} egzersiz eklenir.` });
    // Pillar Prep: doz kaynaktaki gibi tekrar alanına, Türkçe adı nota; set ve dinlenme antrenöre kalır
    const pp = exosOf(exercise, m);
    const item = pp ? { sets: '', reps: doseOf(pp), rest: '', note: pp.tr } : { sets: '3', reps: '8 - 12', rest: '90', note: '' };
    upDay({ ...d, items: [...d.items, { id: newItemId(), muscle: m, exercise, weight: '', ...item }] });
    // Açık (reaktif) beceri: Step 1 onayı yoksa uyar (engellemez)
    setSkillWarn(openSkillWarning(approvals, m) ?? '');
  };
  const addEsd = (a: { exercise: string; muscle: string; reps: string; note: string }) => {
    if (d.items.length >= MAX_ITEMS) return setMsg({ ok: false, t: `Bir güne en çok ${MAX_ITEMS} egzersiz eklenir.` });
    upDay({ ...d, items: [...d.items, { id: newItemId(), weight: '', sets: '', rest: '', ...a }] });
  };
  // EXOS 3 günlük bölünme: ilk üç güne şablonu bağlar (eksik günleri açar), mevcut egzersizlere dokunmaz
  const applySplit = () => {
    const nd = [...days];
    SPLITS.forEach((sp, i) => {
      const cur = nd[i] ?? emptyDay(i);
      nd[i] = { ...cur, split: sp.k, name: cur.items.length || (cur.name && cur.name !== `${i + 1}. gün`) ? cur.name : `${sp.day} · ${sp.name}` };
    });
    setDays(nd.slice(0, MAX_DAYS)); setDay(0); setMsg(null);
  };
  const move = (i: number, dir: -1 | 1) => {
    const j = i + dir; if (j < 0 || j >= d.items.length) return;
    const it = [...d.items]; [it[i], it[j]] = [it[j], it[i]]; upDay({ ...d, items: it });
  };

  const save = async (asNew: boolean) => {
    if (!who) return;
    if (!days.some((x) => x.items.length)) return setMsg({ ok: false, t: 'En az bir egzersiz ekle.' });
    setBusy(true);
    const body = { athlete_id: who, title: title.trim() || 'Fitness programı', weeks, days, active: true, updated_at: new Date().toISOString() };
    let error;
    if (plan && !asNew) ({ error } = await supabase.from('fit_plans').update(body).eq('id', plan.id));
    else {
      if (plan) await supabase.from('fit_plans').update({ active: false }).eq('id', plan.id);
      ({ error } = await supabase.from('fit_plans').insert(body));
    }
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.message.includes('fit_plans') ? 'Kaydedilemedi: önce 0008 dosyasını Supabase SQL Editor’da çalıştır.' : trError(error.message) });
    await reload();
    setMsg({ ok: true, t: asNew && plan ? 'Yeni program başlatıldı; eski programın kayıtları saklandı.' : 'Program kaydedildi. Üye “Fitness programım” ekranında görür.' });
  };

  const mus = [...EXOS_MUSCLES, ...MUSCLES].find((m) => m.k === muscle)!;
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
  // Arama: EXOS (İngilizce ve Türkçe ad), fitness listesi ve hareket kütüphanesi
  const nq = (t: string) => t.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const qq = nq(q);
  const found: { e: string; g: string; src: string }[] = qq.length < 2 ? [] : [
    ...EXOS.filter((x) => nq(x.en).includes(qq) || nq(x.tr).includes(qq)).map((x) => ({ e: x.en, g: x.grp, src: `EXOS · ${x.cat}` })),
    ...MUSCLES.flatMap((m) => m.ex.filter((e) => nq(e).includes(qq)).map((e) => ({ e, g: m.k, src: `Fitness · ${m.l}` }))),
    ...(lib ?? []).filter((x) => nq(x.name).includes(qq)).map((x) => ({ e: x.name, g: x.category ?? 'Kütüphane', src: `Kütüphane${x.category ? ` · ${x.category}` : ''}` })),
  ];

  if (plan === undefined) return <ActivityIndicator color={C.green} />;
  return (
    <>
        <>
          <Card>
            <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <H2>{name} · {plan ? 'mevcut program' : 'yeni program'}</H2>
              {plan && <Sub>Son güncelleme {new Date(plan.updated_at).toLocaleDateString('tr-TR')}</Sub>}
            </Row>
            <Field label="Program adı" value={title} onChangeText={(t) => { setTitle(t); setMsg(null); }} placeholder="Ör. Başlangıç tüm vücut" />
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Süre</Text>
            <Row style={{ flexWrap: 'wrap' }}>
              {WEEK_OPTS.map((w) => <Chip key={w} text={`${w} hafta`} on={weeks === w} onPress={() => setWeeks(w)} />)}
            </Row>
            <Row style={{ flexWrap: 'wrap' }}>
              <Btn title="EXOS 3 günlük bölünmeyi kur" kind="ghost" onPress={applySplit} />
              <Sub>{SPLIT_TITLE}: ilk üç güne Mixed A, Mixed B, Total Body A yuvaları bağlanır; eklediğin egzersizler silinmez.</Sub>
            </Row>
            <ExosRulesInfo />
            <ExosAthleteSummary athleteId={who} />
          </Card>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
            {days.map((x, i) => <Chip key={i} text={`${x.name || `${i + 1}. gün`} · ${x.items.length}`} on={i === di} onPress={() => setDay(i)} />)}
            {days.length < MAX_DAYS && (
              <Pressable accessibilityRole="button" onPress={() => { setDays([...days, emptyDay(days.length)]); setDay(days.length); }} style={{ paddingHorizontal: 12, minHeight: 40, justifyContent: 'center' }}>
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
            {d.items.length === 0 && <Sub style={{ fontSize: 14 }}>Aşağıdan kas grubu seçip egzersiz ekle.</Sub>}
            <ExosDayGuide day={d} onChange={upDay} onJump={jump} />
            <PhasePanel day={d} onChange={upDay} />
            <PrepGuide day={d} onChange={upDay} />
            {skillWarn ? <Text accessibilityRole="alert" style={{ fontFamily: F.s, fontSize: 13, color: C.warn, backgroundColor: C.warnBg, borderRadius: 8, padding: 8 }}>⚠ {skillWarn}</Text> : null}
            {d.items.map((it, i) => (
              <View key={it.id} style={{ borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 12, gap: 8 }}>
                <Row>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{it.group ? `${it.group} · ` : `${i + 1}. `}{it.exercise}</Text>
                    <Sub>{muscleLabel(it.muscle)}</Sub>
                  </View>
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
                <ItemRx it={it} rm={lastE1rm(it, logs)} />
              </View>
            ))}
          </Card>

          <Card>
            <H2>Egzersiz ekle · {d.name || `${di + 1}. gün`} ({d.items.length}/{MAX_ITEMS})</H2>
            <Field label="Hareket ara" value={q} onChangeText={setQ} placeholder="Ad ya da Türkçe ad (ör. deadlift, köprü, sprint)" accessibilityLabel="Hareket ara" />
            {qq.length >= 2 ? (
              <View style={{ gap: 6 }}>
                <Sub style={{ fontSize: 13 }}>{found.length ? `${found.length} sonuç${found.length > 40 ? ' (ilk 40 gösteriliyor; aramayı daralt)' : ''}` : 'Sonuç yok. Aşağıdan kendin yazıp ekleyebilirsin.'}</Sub>
                {found.slice(0, 40).map(({ e, g, src }) => {
                  const x = exosOf(e, g);
                  const used = d.items.some((it) => it.exercise === e);
                  return (
                    <Pressable key={`${src}:${g}:${e}`} accessibilityRole="button" accessibilityLabel={`${x?.tr ?? e} ekle, ${src}`} onPress={() => addItem(e, g)}
                      style={{ paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: used ? C.green : C.border2, backgroundColor: used ? C.greenLight : C.white }}>
                      <Text style={{ fontFamily: F.m, fontSize: 13, color: C.text }}>+ {e}</Text>
                      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{[src, x && x.tr !== e ? x.tr : null, x ? doseOf(x) || null : null].filter(Boolean).join(' · ')}</Text>
                    </Pressable>
                  );
                })}
                <Btn title="Aramayı temizle" kind="ghost" onPress={() => setQ('')} />
              </View>
            ) : null}
            <Segmented items={[{ k: 'fit', l: 'Fitness' }, { k: 'exos', l: 'EXOS' }]} value={isExosGroup(muscle) ? 'exos' : 'fit'}
              onChange={(k) => jump(k === 'exos' ? EXOS_GROUPS[0].k : MUSCLES[0].k)} />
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
                {exosCat === 'ESD' ? <EsdCalc onAdd={addEsd} /> : null}
              </>
            ) : (
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {MUSCLES.map((m) => <Chip key={m.k} text={m.l} on={muscle === m.k} onPress={() => setMuscle(m.k)} />)}
              </View>
            )}
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {list.map(({ e, g }) => {
                const used = d.items.some((x) => x.exercise === e);
                return (
                  <Pressable key={`${g}:${e}`} accessibilityRole="button" accessibilityLabel={`${exosOf(e, g)?.tr ?? e} ekle`} onPress={() => addItem(e, g)}
                    style={{ paddingHorizontal: 10, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: used ? C.green : C.border2, backgroundColor: used ? C.greenLight : C.white }}>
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
            <Row style={{ alignItems: 'flex-end' }}>
              <Field label="Listede yoksa kendin yaz" value={custom} onChangeText={setCustom} placeholder="Ör. Sled push" />
              <Btn title="Ekle" kind="ghost" disabled={!custom.trim()} onPress={() => { addItem(custom.trim(), muscle); setCustom(''); }} />
            </Row>
          </Card>

          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title={busy ? 'Kaydediliyor…' : plan ? 'Programı güncelle' : 'Programı kaydet'} onPress={() => save(false)} disabled={busy} style={{ minWidth: 220 }} />
            {plan && <Btn title="Yeni program olarak başlat" kind="ghost" onPress={() => save(true)} disabled={busy} />}
            {plan && <Btn title="PDF / paylaş" kind="ghost" onPress={() => router.push(`/salon/${who}`)} />}
          </Row>
          {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text> : null}
          <Sub>“Güncelle” mevcut programı ve kayıtlarını korur. “Yeni program olarak başlat” eskisini arşivler, haftalar 1’den başlar.</Sub>

          {plan && <FitTracker plan={plan} logs={logs} />}
        </>
          </>
  );
}

const GROUP_OPTS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

function Mini({ t, a, onPress, danger }: { t: string; a: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={a} onPress={onPress} hitSlop={4}
      style={{ width: 36, height: 36, borderRadius: 10, borderWidth: 1, borderColor: C.border2, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.b, fontSize: 16, color: danger ? C.bad : C.text2 }}>{t}</Text>
    </Pressable>
  );
}

function Opts({ label, opts, v, on }: { label: string; opts: string[]; v: string; on: (v: string) => void }) {
  return (
    <Row style={{ gap: 8 }}>
      <Text style={{ width: 96, fontFamily: F.s, fontSize: 12, color: C.text3 }}>{label}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {opts.map((o) => (
          <Pressable key={o} accessibilityRole="button" accessibilityState={{ selected: o === v }} accessibilityLabel={`${label} ${o}`} onPress={() => on(o)}
            style={{ paddingHorizontal: 10, minHeight: 32, justifyContent: 'center', borderRadius: 8, borderWidth: 1, borderColor: o === v ? C.green : C.border2, backgroundColor: o === v ? C.green : C.white }}>
            <Text style={{ fontFamily: F.b, fontSize: 12, color: o === v ? C.white : C.text2 }}>{o}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <TextInput value={opts.includes(v) ? '' : v} onChangeText={on} placeholder="diğer" placeholderTextColor={C.border} accessibilityLabel={`${label} elle`}
        style={{ width: 64, height: 32, borderRadius: 8, borderWidth: 1, borderColor: C.border2, paddingHorizontal: 8, fontFamily: F.r, fontSize: 12, color: C.text }} />
    </Row>
  );
}
