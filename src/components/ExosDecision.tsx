// EXOS karar destek arayüzü: "i" bilgi düğmesi, faz reçetesi, ters orantı uyarısı, 3P kartı, beceri onayı,
// analiz kartı, Pillar Prep akışı ve dinlenme sayacı. Kurallar: src/data/exosDecision.ts
import { useEffect, useRef, useState } from 'react';
import { Alert, Modal, Platform, Pressable, ScrollView, Text, Vibration, View } from 'react-native';

import { Fold } from '@/components/kit';
import { Btn, Card, Chip, Field, Pill, Row, Sub } from '@/components/ui';
import {
  Analysis, Approval, approve, Assessment, CONTEXTS, dec2, emptyAnalysis, exCountMsg, hasStep, INFO, inverseCheck, INVERSE_MSG, kgRange,
  isDefaultDose, LifeLoad, lifeWarnings, limits, Mark, newAssessment, PATTERN_ITEMS, pctOf, PHASES_RX, phaseRx, pillarFor, POSITION_ITEMS, POWER_ITEMS,
  QUALITIES, RECOVERY_REMINDERS, rxPatch, rxText, SKILLS, THEMES, unapprove, useAnalysis, useApprovals, useAssessments,
} from '@/data/exosDecision';
import { FitDay, FitItem } from '@/data/fitness';
import { addDays, today, trDate } from '@/lib/dates';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

/* ───────── "i" bilgi düğmesi ───────── */
export function InfoDot({ k, info }: { k?: keyof typeof INFO; info?: { t: string; lines: string[] } }) {
  const [open, setOpen] = useState(false);
  const h = info ?? INFO[k!];
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={`${h.t}: nasıl çalışır`} onPress={() => setOpen(true)} hitSlop={10}
        style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.hBlack, fontSize: 15, color: C.green }}>i</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Kapat" onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: 'rgba(11,13,12,0.55)', justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Pressable onPress={() => {}} accessibilityRole="none" style={{ width: '100%', maxWidth: 520, maxHeight: '85%', backgroundColor: C.white, borderRadius: 20, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 18, borderBottomWidth: 1, borderColor: C.border2 }}>
              <Text accessibilityRole="header" style={{ flex: 1, fontFamily: F.h, fontSize: 17, color: C.text }}>{h.t}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={() => setOpen(false)} hitSlop={10}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 17, color: C.text2 }}>×</Text>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ padding: 18, gap: 10 }}>
              {h.lines.map((l, i) => <Text key={i} style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.text }}>• {l}</Text>)}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const Title = ({ t, k }: { t: string; k: keyof typeof INFO }) => (
  <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
    <Text accessibilityRole="header" style={{ flex: 1, fontFamily: F.b, fontSize: 15, color: C.text }}>{t}</Text>
    <InfoDot k={k} />
  </Row>
);
const Warn = ({ t }: { t: string }) => (
  <Text accessibilityRole="alert" style={{ fontFamily: F.s, fontSize: 13, lineHeight: 19, color: C.warn, backgroundColor: C.warnBg, borderRadius: 8, padding: 8 }}>{t}</Text>
);

/* ───────── Modül 1: faz paneli (Program oluştur, gün kartı) ───────── */
export function PhasePanel({ day, onChange }: { day: FitDay; onChange: (d: FitDay) => void }) {
  const p = phaseRx(day.phase);
  const cnt = p ? exCountMsg(p, day.items) : null;
  const apply = () => {
    if (!p) return;
    onChange({ ...day, items: day.items.map((it) => {
      if (/^(PP_|MP_|REG_|ESD_|PLY_|MS_|MB_)/.test(it.muscle)) return it; // hazırlık, pliometri, beceri ve ESD bloklarına dokunma
      const base = isDefaultDose(it) ? { ...it, sets: '', reps: '', rest: '' } : it;
      return { ...base, ...rxPatch(p, base) };
    }) });
  };
  return (
    <View style={{ gap: 8, borderWidth: 1, borderColor: C.border2, borderRadius: 10, padding: 12 }}>
      <Title t="Kuvvet fazı ve yükleme matrisi" k="phase" />
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {PHASES_RX.map((x) => <Chip key={x.k} text={x.l} on={day.phase === x.k} onPress={() => onChange({ ...day, phase: day.phase === x.k ? undefined : x.k })} />)}
      </Row>
      {p ? <Text style={{ fontFamily: F.m, fontSize: 13, color: C.text }}>{rxText(p)}</Text> : <Sub>Faz seç: reçete (set, tekrar, %1RM, TUT, dinlenme) burada görünür.</Sub>}
      {p ? <Btn title="Reçeteyi boş alanlara uygula" kind="ghost" onPress={apply} /> : null}
      {cnt ? <Warn t={cnt} /> : null}
      <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}>Bölünme teması</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {THEMES.map((x) => <Chip key={x.k} text={x.l} on={day.theme === x.k} onPress={() => onChange({ ...day, theme: day.theme === x.k ? undefined : x.k })} />)}
      </Row>
    </View>
  );
}

/** Egzersiz kartı altında: %1RM → kg (tahmini 1RM varsa) ve ters orantı uyarıları */
export function ItemRx({ it, rm }: { it: FitItem; rm: number | null }) {
  const pct = pctOf(it.load);
  const w = inverseCheck(it);
  if (!pct && !w.length) return null;
  return (
    <View style={{ gap: 4 }}>
      {pct && rm != null ? <Sub style={{ fontSize: 13 }}>Tahmini 1RM {dec2(rm)} kg → {it.load}: {kgRange(pct, rm)}</Sub> : null}
      {pct && rm == null ? <Sub style={{ fontSize: 12 }}>kg karşılığı için sporcunun bu egzersizde ağırlık ve tekrar kaydı gerekir.</Sub> : null}
      {w.length ? <Warn t={`${INVERSE_MSG}. ${w.join(' ')}`} /> : null}
    </View>
  );
}

/* ───────── Dinlenme sayacı (sporcu ekranı) ───────── */
export function RestTimer({ rest, label }: { rest: string; label: string }) {
  const sec = Number((rest.match(/\d+/) ?? [''])[0]);
  const [left, setLeft] = useState<number | null>(null);
  const t = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => () => { if (t.current) clearInterval(t.current); }, []);
  if (!sec) return null;
  const stop = () => { if (t.current) clearInterval(t.current); t.current = null; setLeft(null); };
  const start = () => {
    stop(); setLeft(sec);
    t.current = setInterval(() => setLeft((x) => {
      if (x == null) return null;
      if (x <= 1) { if (t.current) clearInterval(t.current); t.current = null; if (Platform.OS !== 'web') Vibration.vibrate(600); return 0; }
      return x - 1;
    }), 1000);
  };
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return (
    <Row style={{ gap: 8, alignItems: 'center' }}>
      <Pressable accessibilityRole="button" accessibilityLabel={left != null ? `${label} dinlenme sayacını durdur` : `${label} için ${sec} saniye dinlenme sayacını başlat`}
        onPress={left != null ? stop : start}
        style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: C.green, backgroundColor: left != null ? C.green : C.white, justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: left != null ? C.white : C.green }}>{left != null ? 'Durdur' : `⏱ Dinlen ${mm(sec)}`}</Text>
      </Pressable>
      {left != null ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 17, color: left === 0 ? C.green : C.text }}>{left === 0 ? 'Süre doldu' : mm(left)}</Text> : null}
    </Row>
  );
}

/* ───────── Modül 2: 3P değerlendirme kartı ───────── */
const MarkBtns = ({ v, on, label }: { v?: Mark; on: (m?: Mark) => void; label: string }) => (
  <Row style={{ gap: 6 }}>
    {(['ok', 'limit'] as Mark[]).map((m) => (
      <Pressable key={m} accessibilityRole="button" aria-selected={v === m} accessibilityLabel={`${label}: ${m === 'ok' ? 'yeterli' : 'yetersiz'}`}
        onPress={() => on(v === m ? undefined : m)}
        style={{ minHeight: 40, minWidth: 76, paddingHorizontal: 10, borderRadius: 8, borderWidth: 1, justifyContent: 'center', alignItems: 'center',
          borderColor: v === m ? (m === 'ok' ? C.green : C.bad) : C.border2, backgroundColor: v === m ? (m === 'ok' ? C.green : C.bad) : C.white }}>
        <Text style={{ fontFamily: F.b, fontSize: 12, color: v === m ? C.white : C.text2 }}>{m === 'ok' ? 'Yeterli' : 'Yetersiz'}</Text>
      </Pressable>
    ))}
  </Row>
);

export function ThreePCard({ athleteId, context = 'genel', coach = true }: { athleteId: string; context?: Assessment['context']; coach?: boolean }) {
  const { list, reload } = useAssessments(athleteId);
  const [a, setA] = useState<Assessment | null>(null);
  const [msg, setMsg] = useState('');
  const busy = useRef(false); // çift dokunuş aynı değerlendirmeyi iki kez göndermesin
  const set = (part: 'position' | 'pattern', k: string, m?: Mark) => a && setA({ ...a, [part]: Object.fromEntries(Object.entries({ ...a[part], [k]: m }).filter(([, x]) => x)) });
  const save = async () => {
    if (!a || busy.current) return;
    busy.current = true;
    const { error } = await supabase.from('exos_assessments').insert(a);
    busy.current = false;
    if (error) return setMsg(trError(error.message));
    setMsg('Kaydedildi.'); setA(null); reload();
  };
  const last = list?.[0];
  return (
    <Card style={{ gap: 10 }}>
      <Title t="Position – Pattern – Power (3P)" k="threep" />
      {last ? (() => {
        const lm = limits(last);
        return (
          <View style={{ gap: 4 }}>
            <Sub style={{ fontSize: 13 }}>Son değerlendirme: {trDate(last.assessed_on)} · {CONTEXTS.find((c) => c.k === last.context)?.l}</Sub>
            {lm.position.length ? <Warn t={`Position yetersiz: ${lm.position.map((x) => `${x.g} ${x.l.toLocaleLowerCase('tr')}`).join(', ')}. Önce bunu çöz.`} /> : null}
            {lm.pattern.length ? <Sub style={{ fontSize: 13, color: C.bad }}>Pattern yetersiz: {lm.pattern.map((x) => x.l).join(', ')}</Sub> : null}
            {!lm.position.length && !lm.pattern.length ? <Sub style={{ fontSize: 13, color: C.green }}>İşaretlenen ön koşullar yeterli.</Sub> : null}
            {POWER_ITEMS.filter((x) => last.power[x.k]).map((x) => <Sub key={x.k} style={{ fontSize: 13 }}>{x.l}: {last.power[x.k]}</Sub>)}
            {last.note ? <Sub style={{ fontSize: 13 }}>Not: {last.note}</Sub> : null}
          </View>
        );
      })() : <Sub style={{ fontSize: 13 }}>{list ? 'Henüz değerlendirme yok.' : 'Yükleniyor…'}</Sub>}
      {coach && !a ? <Btn title="Yeni 3P değerlendirmesi" kind="ghost" onPress={() => { setMsg(''); setA(newAssessment(athleteId, context)); }} /> : null}
      {coach && a ? (
        <View style={{ gap: 10 }}>
          <Row style={{ flexWrap: 'wrap', gap: 6 }}>{CONTEXTS.map((c) => <Chip key={c.k} text={c.l} on={a.context === c.k} onPress={() => setA({ ...a, context: c.k })} />)}</Row>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>1. Position (mobilite ve stabilite)</Text>
          {POSITION_ITEMS.map((x) => (
            <Row key={x.k} style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Text style={{ flex: 1, minWidth: 140, fontFamily: F.r, fontSize: 14, color: C.text }}>{x.g} · {x.l}</Text>
              <MarkBtns v={a.position[x.k]} on={(m) => set('position', x.k, m)} label={`${x.g} ${x.l}`} />
            </Row>
          ))}
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>2. Pattern (mekanik verimlilik)</Text>
          {PATTERN_ITEMS.map((x) => (
            <Row key={x.k} style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <Text style={{ flex: 1, minWidth: 140, fontFamily: F.r, fontSize: 14, color: C.text }}>{x.g} · {x.l}</Text>
              <MarkBtns v={a.pattern[x.k]} on={(m) => set('pattern', x.k, m)} label={x.l} />
            </Row>
          ))}
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>3. Power (kuvvet ve zaman)</Text>
          {POWER_ITEMS.map((x) => (
            <Field key={x.k} label={x.l} value={a.power[x.k] ?? ''} placeholder={x.ph} accessibilityLabel={x.l}
              onChangeText={(t) => setA({ ...a, power: Object.fromEntries(Object.entries({ ...a.power, [x.k]: t }).filter(([, v]) => v.trim())) })} />
          ))}
          <Field label="Not" value={a.note ?? ''} onChangeText={(t) => setA({ ...a, note: t || null })} multiline placeholder="Gözlem, video saniyesi, öneri" />
          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title="Değerlendirmeyi kaydet" onPress={save} />
            <Btn title="Vazgeç" kind="ghost" onPress={() => setA(null)} />
          </Row>
        </View>
      ) : null}
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 13, color: msg === 'Kaydedildi.' ? C.green : C.bad }}>{msg}</Text> : null}
    </Card>
  );
}

/* ───────── Modül 3: beceri onayı ───────── */
export function SkillGate({ athleteId, coach = true }: { athleteId: string; coach?: boolean }) {
  const { list, reload } = useApprovals(athleteId);
  const [msg, setMsg] = useState('');
  const ap: Approval[] = list ?? [];
  const run = async (p: PromiseLike<{ error: { message: string } | null }>) => { const { error } = await p; setMsg(error ? trError(error.message) : ''); reload(); };
  const give2 = (s: (typeof SKILLS)[number]) => {
    if (hasStep(ap, s.k, 1)) return run(approve(athleteId, s.k, 2, false));
    const text = `${s.l} için 1. adım (kapalı beceri) mekanik onayı yok. Reaktif aşamaya yine de geçilsin mi?`;
    if (Platform.OS === 'web') { if (globalThis.confirm?.(text)) run(approve(athleteId, s.k, 2, true)); return; }
    Alert.alert('1. adım onayı yok', text, [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Yine de onayla', style: 'destructive', onPress: () => run(approve(athleteId, s.k, 2, true)) }]);
  };
  return (
    <Card style={{ gap: 10 }}>
      <Title t="Beceri onayı: kapalı → açık" k="skills" />
      {!list ? <Sub>Yükleniyor…</Sub> : SKILLS.map((s) => {
        const s1 = ap.find((a) => a.skill === s.k && a.step === 1), s2 = ap.find((a) => a.skill === s.k && a.step === 2);
        return (
          <View key={s.k} style={{ gap: 6, borderTopWidth: 1, borderColor: C.border2, paddingTop: 8 }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{s.l}</Text>
            <Row style={{ flexWrap: 'wrap', gap: 6 }}>
              <Pill text={s1 ? `1. adım ✓ ${trDate(s1.approved_on)}` : '1. adım yok'} tone={s1 ? 'ok' : 'mute'} />
              <Pill text={s2 ? `2. adım ✓ ${trDate(s2.approved_on)}${s2.override ? ' (uyarıya rağmen)' : ''}` : s1 ? '2. adım açılabilir' : '2. adım kilitli'} tone={s2 ? (s2.override ? 'warn' : 'ok') : 'mute'} />
            </Row>
            {coach ? (
              <Row style={{ flexWrap: 'wrap' }}>
                <Btn title={s1 ? '1. adım onayını kaldır' : 'Mekanik onay ver (1. adım)'} kind="ghost" onPress={() => run(s1 ? unapprove(athleteId, s.k, 1) : approve(athleteId, s.k, 1, false))} />
                <Btn title={s2 ? '2. adım onayını kaldır' : 'Reaktif aşamaya geç (2. adım)'} kind="ghost" onPress={() => (s2 ? run(unapprove(athleteId, s.k, 2)) : give2(s))} />
              </Row>
            ) : null}
          </View>
        );
      })}
      {msg ? <Text style={{ fontFamily: F.b, fontSize: 13, color: C.bad }}>{msg}</Text> : null}
    </Card>
  );
}

/* ───────── Modül 4: analiz kartı ───────── */
export async function loadLife(athleteId: string): Promise<LifeLoad> {
  const t = today(), from21 = addDays(t, -20), from28 = addDays(t, -27);
  const [cl, m] = await Promise.all([
    supabase.from('club_logs').select('day, load_au, pain').eq('athlete_id', athleteId).gte('day', from28),
    supabase.from('matches').select('match_date').eq('athlete_id', athleteId).gte('match_date', addDays(t, -7)).lte('match_date', addDays(t, 7)),
  ]);
  const logs = ((cl.data ?? []) as { day: string; load_au: number | null; pain: boolean | null }[]);
  const in21 = logs.filter((l) => l.day >= from21);
  const md = ((m.data ?? []) as { match_date: string }[]).map((x) => x.match_date);
  const a7 = logs.filter((l) => l.day > addDays(t, -7)).reduce((s, l) => s + (l.load_au ?? 0), 0);
  const c28 = logs.reduce((s, l) => s + (l.load_au ?? 0), 0);
  const weeks = new Set(logs.map((l) => Math.floor((Date.parse(t) - Date.parse(l.day)) / 6048e5)));
  return {
    clubN: in21.length, clubAu: in21.reduce((s, l) => s + (l.load_au ?? 0), 0), painN: in21.filter((l) => l.pain).length,
    matchesNext7: md.filter((d) => d >= t).length, matchesLast7: md.filter((d) => d < t).length,
    acwr: c28 > 0 && weeks.size >= 3 ? a7 / (c28 / 4) : null,
  };
}

export function AnalysisCard({ athleteId, coach = true, tests }: { athleteId: string; coach?: boolean; tests?: string }) {
  const { a, err, reload } = useAnalysis(athleteId);
  const [f, setF] = useState<Analysis | null>(null);
  const [life, setLife] = useState<LifeLoad | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { if (a !== undefined) setF(a ?? emptyAnalysis(athleteId)); }, [a, athleteId]);
  useEffect(() => { loadLife(athleteId).then(setLife).catch(() => setLife(null)); }, [athleteId]);
  if (!f) return <Card>{err ? <><Sub>Analiz yüklenemedi. İnternet bağlantını kontrol et.</Sub><Btn title="Tekrar dene" kind="ghost" onPress={reload} /></> : <Sub>Yükleniyor…</Sub>}</Card>;
  const warns = life ? lifeWarnings(life) : [];
  const save = async () => {
    setMsg('');
    const { athlete_note: _n, ...mine } = f; // sporcunun notu ona aittir: ekran açıkken yazdığı ezilmesin
    const { error } = coach
      ? await supabase.from('exos_analysis').upsert({ ...mine, updated_at: new Date().toISOString() }, { onConflict: 'athlete_id' })
      : a ? await supabase.from('exos_analysis').update({ athlete_note: f.athlete_note, updated_at: new Date().toISOString() }).eq('athlete_id', athleteId)
        : await supabase.from('exos_analysis').insert({ id: f.id, athlete_id: athleteId, athlete_note: f.athlete_note });
    if (error) return setMsg(trError(error.message));
    setMsg('Kaydedildi.'); reload();
  };
  const ro = (t: string | null) => <Text style={{ fontFamily: F.r, fontSize: 14, color: t ? C.text : C.text3 }}>{t || '—'}</Text>;
  return (
    <Card style={{ gap: 10 }}>
      <Title t="Analiz: programlamanın ilk adımı" k="analysis" />
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>1. Antrenman yaşı (Training Age)</Text>
      {coach ? <Field value={f.training_age ?? ''} onChangeText={(t) => setF({ ...f, training_age: t || null })} placeholder="ör. 2 yıl düzenli kuvvet antrenmanı" accessibilityLabel="Antrenman yaşı" /> : ro(f.training_age)}
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>2. Hedef performans nitelikleri (Performance Qualities)</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {(coach ? QUALITIES : f.qualities).map((q) => <Chip key={q} text={q} on={f.qualities.includes(q)} onPress={() => coach && setF({ ...f, qualities: f.qualities.includes(q) ? f.qualities.filter((x) => x !== q) : [...f.qualities, q] })} />)}
      </Row>
      {coach ? <Field value={f.qualities_note ?? ''} onChangeText={(t) => setF({ ...f, qualities_note: t || null })} placeholder="Öncelik notu" accessibilityLabel="Nitelik notu" /> : f.qualities_note ? ro(f.qualities_note) : null}
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>3. Değerlendirmeler (Evaluations)</Text>
      {tests ? <Sub style={{ fontSize: 13 }}>Son testler: {tests}</Sub> : null}
      {coach ? <Field value={f.evaluations ?? ''} onChangeText={(t) => setF({ ...f, evaluations: t || null })} multiline placeholder="Test ve 3P özetin" accessibilityLabel="Değerlendirme özeti" /> : ro(f.evaluations)}
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>4. Yaşam ve takvim (Life and Schedule)</Text>
      {life ? <Sub style={{ fontSize: 13 }}>Son 21 gün: {life.clubN} kulüp antrenmanı · {life.clubAu} AU{life.painN ? ` · ${life.painN} ağrı bildirimi` : ''} · ±7 günde {life.matchesLast7 + life.matchesNext7} maç</Sub> : null}
      {warns.map((w) => <Warn key={w} t={w} />)}
      {coach ? <Field value={f.life_schedule ?? ''} onChangeText={(t) => setF({ ...f, life_schedule: t || null })} multiline placeholder="Kulüp programı, okul, yolculuk" accessibilityLabel="Yaşam ve takvim notu" /> : ro(f.life_schedule)}
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Sporcunun notu</Text>
      {coach ? ro(f.athlete_note) : <Field value={f.athlete_note ?? ''} onChangeText={(t) => setF({ ...f, athlete_note: t || null })} multiline placeholder="Okul, sınav, yolculuk, yoğun hafta…" accessibilityLabel="Yaşam ve takvim notum" />}
      <Btn title={coach ? 'Analizi kaydet' : 'Notumu kaydet'} kind="ghost" onPress={save} />
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 13, color: msg === 'Kaydedildi.' ? C.green : C.bad }}>{msg}</Text> : null}
    </Card>
  );
}

/* ───────── Modül 6: Pillar Prep akışı + toparlanma hatırlatmaları ───────── */
export function PillarFlow({ regions }: { regions: string[] }) {
  const steps = pillarFor(regions);
  return (
    <Fold title="Antrenman öncesi hazırlık sırası" sub={`${steps.reduce((n, s) => n + s.ex.length, 0)} hareket · tedavi programı değildir`}>
      <Title t="Pillar Prep sırası (antrenman öncesi)" k="pillar" />
      {steps.map((s) => (
        <View key={s.k} style={{ gap: 2 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{s.l}</Text>
          {s.ex.length ? s.ex.map((x) => <Text key={x.id} style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>• {x.tr}{x.tr !== x.en ? ` (${x.en})` : ''}</Text>)
            : <Sub>Bu bölge için listede hareket yok.</Sub>}
        </View>
      ))}
      <RecoveryReminders />
      <Sub style={{ fontSize: 12 }}>Bu bir tedavi programı değildir. Ağrı sürerse, şişlik varsa ya da yük verilemiyorsa sağlık profesyoneline başvur.</Sub>
    </Fold>
  );
}

export function RecoveryReminders() {
  if (!RECOVERY_REMINDERS.length) return null;
  return (
    <View style={{ gap: 4, backgroundColor: C.bg, borderRadius: 10, padding: 10 }}>
      <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text2 }}>Toparlanma hatırlatması</Text>
      {RECOVERY_REMINDERS.map((r) => (
        <Text key={r.l} style={{ fontFamily: F.r, fontSize: 13, color: C.text }}>• {r.l}: {r.tr} <Text style={{ color: C.text3 }}>({r.src})</Text></Text>
      ))}
    </View>
  );
}

/* ───────── Program oluştur: başlık altı özet (analiz + beceri + 3P) ───────── */
export function ExosAthleteSummary({ athleteId }: { athleteId: string }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 10 }}>
      <Btn title={open ? 'Analiz, 3P ve beceri onayını gizle' : 'Analiz, 3P ve beceri onayını göster'} kind="ghost" onPress={() => setOpen(!open)} />
      {open ? (<><AnalysisCard athleteId={athleteId} /><ThreePCard athleteId={athleteId} /><SkillGate athleteId={athleteId} /></>) : null}
    </View>
  );
}

