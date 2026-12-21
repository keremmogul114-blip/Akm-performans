// EXOS Faz 2 arayüzü: seans tipine göre hazırlık rehberi (Pillar / Movement Prep), nefes kadansı zamanlayıcısı,
// sirkadiyen ritim kontrolü, beslenme kartı, ATP/PCr dinlenme sayacı ve aerobik katkı rozeti. Kurallar: src/data/exosPrep.ts
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, Vibration, View } from 'react-native';

import { InfoDot, loadLife } from '@/components/ExosDecision';
import { Btn, Card, Chip, Field, Row, Sub } from '@/components/ui';
import { FitDay } from '@/data/fitness';
import {
  aerobicOf, ALACTIC_MAX_WORK, ATP_STAGES, atpStage, BREATH_MAX_SEC, BREATH_MODES, BreathMode, breathAt, Circadian, emptyCircadian,
  MP_STEPS, mpRule, NUTRITION_CARD, NUTRITION_RULE, patternText, pillarTargets, PREP_INFO, PREP_TYPES, saveBreath, STRESS_OPTS, useCircadian,
} from '@/data/exosPrep';
import { today } from '@/lib/dates';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

const buzz = (ms: number) => {
  if (Platform.OS !== 'web') Vibration.vibrate(ms);
  else (globalThis.navigator as Navigator | undefined)?.vibrate?.(ms);
};
const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const Head = ({ t, info }: { t: string; info: keyof typeof PREP_INFO }) => (
  <Row style={{ justifyContent: 'space-between', alignItems: 'center' }}>
    <Text accessibilityRole="header" style={{ flex: 1, fontFamily: F.b, fontSize: 15, color: C.text }}>{t}</Text>
    <InfoDot info={PREP_INFO[info]} />
  </Row>
);
const Tag = ({ t, tone = 'mute' }: { t: string; tone?: 'mute' | 'warn' | 'ok' }) => (
  <Text style={{ fontFamily: F.b, fontSize: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden',
    color: tone === 'warn' ? C.warn : tone === 'ok' ? C.greenDark : C.text2, backgroundColor: tone === 'warn' ? C.warnBg : tone === 'ok' ? C.greenLight : C.bg }}>{t}</Text>
);

/* ───────── Modül 7–8: hazırlık rehberi (program editörü, gün kartı) ───────── */
export function PrepGuide({ day, onChange }: { day: FitDay; onChange: (d: FitDay) => void }) {
  const tg = pillarTargets(day.prep);
  return (
    <View style={{ gap: 8, borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 12 }}>
      <Head t="Seans tipine göre hazırlık (Pillar / Movement Prep)" info="prep" />
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {PREP_TYPES.map((x) => <Chip key={x.k} text={x.l} on={day.prep === x.k} onPress={() => onChange({ ...day, prep: day.prep === x.k ? undefined : x.k })} />)}
      </Row>
      {day.prep ? (
        <>
          <PillarTargets prep={day.prep} />
          {!tg ? <Sub style={{ fontSize: 12 }}>Bu seans tipi için Pillar Prep hedef matrisi tanımlı değil.</Sub> : null}
          <MpSteps prep={day.prep} />
        </>
      ) : <Sub>Seans tipini seç: Pillar Prep hedefleri ve Movement Prep adım etiketleri burada görünür.</Sub>}
    </View>
  );
}

export function PillarTargets({ prep }: { prep?: string | null }) {
  const tg = pillarTargets(prep);
  if (!tg) return null;
  return (
    <View style={{ gap: 4 }} accessible accessibilityLabel={`Pillar Prep hedefleri, ${tg.title}: ${tg.list.map((x) => `${x.joint} ${x.dir}`).join(', ')}`}>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Pillar Prep hedefleri · {tg.title}</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {tg.list.map((x) => <Tag key={x.joint} t={`${x.joint}: ${x.dir}${x.code ? ` (${x.code})` : ''}`} tone="ok" />)}
      </Row>
      <Sub style={{ fontSize: 12 }}>Yumuşak doku, mobilite ve stabilite seçimini bu yönlere göre yap.</Sub>
    </View>
  );
}

export function MpSteps({ prep, only }: { prep?: string | null; only?: string }) {
  const steps = MP_STEPS.filter((s) => !only || s.g === only);
  const any = steps.some((s) => mpRule(prep, s.g));
  if (!prep || !any) return null;
  return (
    <View style={{ gap: 4 }}>
      {!only ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Movement Prep adımları</Text> : null}
      {steps.map((s, i) => {
        const r = mpRule(prep, s.g);
        if (only && !r) return null;
        return (
          <View key={s.g} style={{ gap: 2 }}>
            <Row style={{ flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <Text style={{ fontFamily: F.m, fontSize: 13, color: C.text }}>{only ? '' : `${i + 1}. `}{s.l}</Text>
              {r?.tag ? <Tag t={r.tag} tone={r.tag === 'Opsiyonel' ? 'mute' : 'ok'} /> : null}
            </Row>
            {r?.note ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text2 }}>{r.note}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}

/* ───────── Modül 9: nefes kadansı zamanlayıcısı ───────── */
export function BreathTimer({ athleteId }: { athleteId?: string }) {
  const [mode, setMode] = useState<BreathMode>('down');
  const [x, setX] = useState('');
  const [el, setEl] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const t = useRef<ReturnType<typeof setInterval> | null>(null);
  const m = BREATH_MODES.find((b) => b.k === mode)!;
  const xn = Number(x.replace(',', '.'));
  const steps = m.steps(mode === 'up' && x.trim() && xn > 0 ? xn : undefined);
  const ready = steps.every((s) => s.s > 0);
  const cur = el != null ? breathAt(steps, el) : null;
  const lastI = useRef(-1);
  useEffect(() => () => { if (t.current) clearInterval(t.current); }, []);
  useEffect(() => { if (cur && cur.i !== lastI.current) { lastI.current = cur.i; buzz(120); } }, [cur?.i, cur?.cycle]);
  const finish = (sec: number, done: boolean) => {
    if (t.current) clearInterval(t.current); t.current = null; setEl(null); lastI.current = -1;
    if (athleteId && sec > 0) saveBreath(athleteId, mode, patternText(steps), Math.min(sec, BREATH_MAX_SEC), done).then(({ error }) => setMsg(error ? trError(error.message) : `${mm(Math.min(sec, BREATH_MAX_SEC))} kaydedildi.`));
  };
  const start = () => {
    setMsg(''); setEl(0); const t0 = Date.now();
    t.current = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000);
      if (s >= BREATH_MAX_SEC) { buzz(600); finish(BREATH_MAX_SEC, true); return; }
      setEl(s);
    }, 250);
  };
  const scale = cur ? (cur.step.l === 'Nefes al' ? 1 - cur.left / cur.step.s : cur.step.l === 'Nefes ver' ? cur.left / cur.step.s : cur.i === 1 ? 1 : 0) : 0;
  const size = 90 + scale * 90;
  return (
    <Card style={{ gap: 10 }}>
      <Head t="Nefes çalışması" info="breath" />
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {BREATH_MODES.map((b) => <Chip key={b.k} text={b.l} on={mode === b.k} onPress={() => el == null && setMode(b.k)} />)}
      </Row>
      <Sub style={{ fontSize: 13 }}>{m.d}</Sub>
      {mode === 'up' ? <View style={{ width: 170 }}><Field label="X: nefes verme (sn)" value={x} onChangeText={(v) => setX(v.replace(/[^0-9.,]/g, ''))} keyboardType="decimal-pad" accessibilityLabel="Nefes verme süresi saniye" /></View> : null}
      <View style={{ alignItems: 'center', justifyContent: 'center', height: 200 }}>
        <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: cur ? C.greenLight : C.bg, borderWidth: 2, borderColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
          <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>{cur ? cur.step.l : 'Hazır'}</Text>
          {cur ? <Text style={{ fontFamily: F.b, fontSize: 28, color: C.greenDark }}>{Math.ceil(cur.left)}</Text> : null}
        </View>
      </View>
      {el != null ? <Sub style={{ textAlign: 'center' }}>{mm(el)} / {mm(BREATH_MAX_SEC)} · {cur?.cycle ?? 1}. tur</Sub> : null}
      {el == null
        ? <Btn title={ready ? `Başlat (${patternText(steps)})` : 'X değerini gir'} disabled={!ready} onPress={start} />
        : <Btn title="Bitir" kind="ghost" onPress={() => finish(el, false)} />}
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 13, color: /kaydedildi/.test(msg) ? C.green : C.bad }}>{msg}</Text> : null}
    </Card>
  );
}

/* ───────── Modül 9: sirkadiyen ritim ve stres aşılama ───────── */
const Check = ({ on, l, onPress }: { on: boolean; l: string; onPress: () => void }) => (
  <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={l} onPress={onPress}
    style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}>
    <View style={{ width: 26, height: 26, borderRadius: 7, borderWidth: 2, borderColor: on ? C.green : C.border, backgroundColor: on ? C.green : C.white, alignItems: 'center', justifyContent: 'center' }}>
      {on ? <Text style={{ color: C.white, fontFamily: F.b, fontSize: 15 }}>✓</Text> : null}
    </View>
    <Text style={{ flex: 1, fontFamily: F.r, fontSize: 14, color: C.text }}>{l}</Text>
  </Pressable>
);
export function CircadianCard({ athleteId }: { athleteId: string }) {
  const d = today();
  const { c, reload } = useCircadian(athleteId, d);
  const [f, setF] = useState<Circadian | null>(null);
  const [msg, setMsg] = useState('');
  useEffect(() => { if (c !== undefined) setF(c ?? emptyCircadian(athleteId, d)); }, [c, athleteId, d]);
  if (!f) return null;
  const save = async () => {
    const { error } = await supabase.from('circadian_checkins').upsert({ ...f, updated_at: new Date().toISOString() }, { onConflict: 'athlete_id,day' });
    setMsg(error ? trError(error.message) : 'Kaydedildi.'); if (!error) reload();
  };
  const up = (p: Partial<Circadian>) => { setMsg(''); setF({ ...f, ...p }); };
  return (
    <Card style={{ gap: 6 }}>
      <Head t="Sirkadiyen ritim ve stres aşılama (bugün)" info="circadian" />
      <Check on={f.sunlight_within_hour} l="Uyandıktan sonraki 1 saat içinde doğal gün ışığına çıktım" onPress={() => up({ sunlight_within_hour: !f.sunlight_within_hour })} />
      <View style={{ width: 200 }}>
        <Field label="Gün ışığında kaç dakika (hedef 2–10)" value={f.sunlight_min ?? ''} onChangeText={(v) => up({ sunlight_min: v.replace(/[^0-9.,]/g, '') || null })} keyboardType="decimal-pad" accessibilityLabel="Gün ışığında geçen dakika" />
      </View>
      <Check on={f.caffeine_after_light} l="Kafeini gün ışığına çıktıktan sonra aldım (ya da hiç almadım)" onPress={() => up({ caffeine_after_light: !f.caffeine_after_light })} />
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2, marginTop: 4 }}>Ölçülü stres pratiği</Text>
      {STRESS_OPTS.map((o) => <Check key={o} on={f.stress_practice.includes(o)} l={o} onPress={() => up({ stress_practice: f.stress_practice.includes(o) ? f.stress_practice.filter((x) => x !== o) : [...f.stress_practice, o] })} />)}
      <Sub style={{ fontSize: 12 }}>Soğuk uygulamaları 18 yaş altındaysan velin ve antrenörünle konuşmadan yapma; kalp ya da dolaşım sorunun varsa hiç yapma.</Sub>
      <Btn title="Bugünü kaydet" kind="ghost" onPress={save} />
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 13, color: msg === 'Kaydedildi.' ? C.green : C.bad }}>{msg}</Text> : null}
    </Card>
  );
}

/* ───────── Modül 10: beslenme kartı ───────── */
export function NutritionCard() {
  return (
    <Card style={{ gap: 8 }}>
      <Head t="Bağışıklık ve inflamasyon: beslenme" info="nutrition" />
      {NUTRITION_CARD.map((g) => (
        <View key={g.l} style={{ gap: 2 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{g.l}</Text>
          {g.items.map((i) => <Text key={i} style={{ fontFamily: F.r, fontSize: 14, color: C.text2 }}>• {i}</Text>)}
        </View>
      ))}
      <Sub style={{ fontSize: 12 }}>Takviyeler için önce hekim ya da diyetisyene danış; 18 yaş altındaysan velinle birlikte karar ver.</Sub>
    </Card>
  );
}
/** Yük oranı yüksek (akut/kronik > 1,5) ya da stres yüksek (1–2) ise beslenme kartını gösterir */
export function NutritionIfNeeded({ athleteId, stress }: { athleteId: string; stress?: number }) {
  const [high, setHigh] = useState(false);
  useEffect(() => { loadLife(athleteId).then((l) => setHigh(l.acwr != null && l.acwr > NUTRITION_RULE.acwrHigh)).catch(() => {}); }, [athleteId]);
  const stressHigh = stress != null && stress > 0 && stress <= NUTRITION_RULE.stressLow;
  return high || stressHigh ? <NutritionCard /> : null;
}

/* ───────── Modül 11: ATP / PCr dinlenme sayacı + aerobik katkı ───────── */
export function AtpTimer() {
  const [el, setEl] = useState<number | null>(null);
  const t = useRef<ReturnType<typeof setInterval> | null>(null);
  const reached = useRef(0);
  useEffect(() => () => { if (t.current) clearInterval(t.current); }, []);
  const st = el != null ? atpStage(el) : null;
  useEffect(() => { if (st && st.at > reached.current) { reached.current = st.at; buzz(400); } }, [st?.at]);
  const start = () => { reached.current = 0; setEl(0); const t0 = Date.now(); t.current = setInterval(() => setEl(Math.floor((Date.now() - t0) / 1000)), 250); };
  const stop = () => { if (t.current) clearInterval(t.current); t.current = null; setEl(null); };
  return (
    <View style={{ gap: 8, borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 12 }}>
      <Head t="ATP / PCr dinlenme sayacı" info="atp" />
      <Row style={{ alignItems: 'center', gap: 12 }}>
        <Btn title={el == null ? 'Dinlenmeyi başlat' : 'Durdur'} kind={el == null ? 'primary' : 'ghost'} onPress={el == null ? start : stop} />
        {el != null ? <Text style={{ fontFamily: F.h, fontSize: 24, color: C.text }}>{mm(el)}</Text> : null}
      </Row>
      {el != null ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 15, color: st ? C.greenDark : C.text2 }}>{st ? `${st.l}: ${st.t}` : 'Yenilenme sürüyor (1. dakikaya kadar)'}</Text> : null}
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {ATP_STAGES.map((s) => <Tag key={s.at} t={`${s.l}: ${s.t}`} tone={el != null && el >= s.at ? 'ok' : 'mute'} />)}
      </Row>
    </View>
  );
}

export function AerobicBadge() {
  const [d, setD] = useState('');
  const n = d.trim() ? Number(d.replace(',', '.')) : null;
  const a = aerobicOf(n);
  return (
    <View style={{ gap: 6, borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 12 }}>
      <Head t="Mesafeye göre aerobik katkı" info="aerobic" />
      <Row style={{ flexWrap: 'wrap', gap: 6, alignItems: 'flex-end' }}>
        {['100', '200', '400'].map((x) => <Chip key={x} text={`${x} m`} on={d === x} onPress={() => setD(d === x ? '' : x)} />)}
        <View style={{ width: 130 }}><Field label="Mesafe (m)" value={d} onChangeText={(v) => setD(v.replace(/[^0-9]/g, ''))} keyboardType="number-pad" accessibilityLabel="Koşu mesafesi metre" /></View>
      </Row>
      {n != null ? (a != null
        ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 15, color: C.greenDark }}>{n} m: %{a} aerobik katkı</Text>
        : <Sub style={{ fontSize: 13 }}>Kaynakta yalnız 100, 200 ve 400 m için değer var; {n} m için tahmin yapılmaz.</Sub>) : null}
    </View>
  );
}
/** ESD hesaplayıcı için: iş süresi 20 sn altındaysa ATP/PCr sayacını gösterir */
export const isAlactic = (workSec: number | null) => workSec != null && workSec > 0 && workSec < ALACTIC_MAX_WORK;
