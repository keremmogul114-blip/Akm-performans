// Sporcu: salon programı. Hafta ve gün seçilir, her egzersiz için ağırlık + toplam tekrar girilir.
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { FitTracker } from '@/components/FitTracker';
import { AnalysisCard, RecoveryReminders, RestTimer, SkillGate } from '@/components/ExosDecision';
import { ExosRegenCard } from '@/components/ExosRegenCard';
import { Btn, Card, Chip, H2, Row, Screen, Sub } from '@/components/ui';
import { currentWeek, dayVolume, FitLog, logKey, num, targetReps, useFitPlan, volumeOf } from '@/data/fitness';
import { ExerciseHelp } from '@/components/ExerciseHelp';
import { muscleLabel } from '@/data/exercises';
import { useStore } from '@/data/store';
import { write } from '@/lib/offline';
import { supabase } from '@/lib/supabase';
import { C, F, fmt } from '@/theme';

export default function Fitness() {
  const { demo, profile } = useStore();
  const { plan, logs, setLogs, err } = useFitPlan(demo ? undefined : profile?.id);
  const [week, setWeek] = useState(1);
  const [day, setDay] = useState(0);
  const [vals, setVals] = useState<Record<string, { w: string; r: string; d?: boolean }>>({});
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (plan) setWeek(currentWeek(plan, logs)); }, [plan?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Seçilen gün için giriş kutularını doldur: o haftanın kaydı, yoksa önceki haftanın ağırlığı, yoksa plandaki ağırlık
  useEffect(() => {
    if (!plan) return;
    const d = plan.days[day]; if (!d) return;
    const v: Record<string, { w: string; r: string; d?: boolean }> = {};
    for (const it of d.items) {
      const l = logs.get(logKey(week, day, it.id));
      let prevW: number | null = null;
      for (let w = week - 1; w >= 1 && prevW == null; w--) prevW = logs.get(logKey(w, day, it.id))?.weight ?? null;
      const wt = l?.weight ?? prevW ?? num(it.weight);
      v[it.id] = { w: wt != null ? String(wt).replace('.', ',') : '', r: l?.total_reps != null ? String(l.total_reps) : '', d: !!l?.done };
    }
    setVals(v);
  }, [plan, week, day, logs]);

  if (demo) {
    return <Screen title="Salon programım"><Card><Sub style={{ fontSize: 14 }}>Giriş yapınca antrenörünün hazırladığı salon programını burada takip edersin.</Sub></Card></Screen>;
  }
  if (plan === undefined) return <Screen title="Salon programım"><ActivityIndicator color={C.green} /></Screen>;
  if (!plan) {
    return (
      <Screen title="Salon programım" sub="Salon antrenmanı">
        <Card>
          <H2>Henüz salon programın yok</H2>
          <Sub style={{ fontSize: 14, lineHeight: 20 }}>{err || 'Antrenörün programını hazırladığında günlerin ve egzersizlerin burada çıkacak.'}</Sub>
        </Card>
      </Screen>
    );
  }

  const d = plan.days[day] ?? plan.days[0];
  const set = (id: string, k: 'w' | 'r', t: string) => { setMsg(null); setVals({ ...vals, [id]: { ...vals[id], [k]: t.replace('.', ',').replace(k === 'r' ? /[^0-9]/g : /[^0-9,]/g, '') } }); };
  const preview = (id: string) => volumeOf({ weight: num(vals[id]?.w), total_reps: num(vals[id]?.r) });
  const total = d.items.reduce((s, it) => s + (preview(it.id) ?? 0), 0);

  const save = async () => {
    const rows = d.items.filter((it) => vals[it.id]?.r || vals[it.id]?.w || vals[it.id]?.d || logs.get(logKey(week, day, it.id))?.done).map((it) => ({
      plan_id: plan.id, athlete_id: plan.athlete_id, week, day_idx: day, item_id: it.id,
      weight: num(vals[it.id]?.w), total_reps: num(vals[it.id]?.r), done: !!vals[it.id]?.d, updated_at: new Date().toISOString(),
    }));
    if (!rows.length) return setMsg({ ok: false, t: 'En az bir egzersiz için tekrar gir ya da “Tamamlandı” işaretle.' });
    setBusy(true);
    const { error, queued } = await write('fit_logs', 'upsert', rows, { onConflict: 'plan_id,week,day_idx,item_id', label: 'Salon programı' });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: 'Kaydedilemedi. Değerleri kontrol et.' });
    const next = new Map(logs);
    for (const r of rows) next.set(logKey(r.week, r.day_idx, r.item_id), r as FitLog);
    setLogs(next);
    setMsg({ ok: true, t: `${week}. hafta · ${d.name || `${day + 1}. gün`} ${queued ? 'cihazda saklandı; internet gelince gönderilecek.' : 'kaydedildi.'}` });
  };

  return (
    <Screen title={plan.title || 'Salon programım'} sub={`${plan.days.length} gün · ${plan.weeks} hafta`}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {Array.from({ length: plan.weeks }, (_, i) => i + 1).map((w) => {
          const has = plan.days.some((x, di) => x.items.some((it) => logs.get(logKey(w, di, it.id))?.total_reps));
          return <Chip key={w} text={`${w}. hafta${has ? ' ✓' : ''}`} on={w === week} onPress={() => { setWeek(w); setMsg(null); }} />;
        })}
      </ScrollView>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {plan.days.map((x, i) => <Chip key={i} text={x.name || `${i + 1}. gün`} on={i === day} onPress={() => { setDay(i); setMsg(null); }} />)}
      </View>

      <Card style={{ gap: 0, paddingVertical: 4 }}>
        {d.items.length === 0 && <Sub style={{ padding: 12, fontSize: 14 }}>Bu güne egzersiz eklenmemiş.</Sub>}
        {d.items.map((it, i) => {
          const v = preview(it.id);
          const tr = targetReps(it);
          return (
            <View key={it.id} style={{ paddingVertical: 12, gap: 8, borderTopWidth: i ? 1 : 0, borderColor: C.border3 }}>
              <View>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{it.group ? `${it.group} · ` : `${i + 1}. `}{it.exercise}</Text>
                <Sub style={{ fontSize: 13 }}>{[muscleLabel(it.muscle), it.sets && it.reps ? `${it.sets} × ${it.reps}` : it.reps || null, it.tempo ? `tempo ${it.tempo}` : null, it.load || null, it.rest ? `${it.rest} sn dinlenme` : null].filter(Boolean).join(' · ')}</Sub>
                {it.group ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>Süperset {it.group[0]}: aynı harfli hareketleri art arda yap, dinlenmeyi grubun sonunda ver.</Text> : null}
                {it.note ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.greenDark }}>{it.note}</Text> : null}
                <ExerciseHelp name={it.exercise} indent={0} />
              </View>
              {it.rest ? <RestTimer rest={it.rest} label={it.exercise} /> : null}
              <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: !!vals[it.id]?.d }} accessibilityLabel={`${it.exercise} tamamlandı`}
                onPress={() => { setMsg(null); setVals({ ...vals, [it.id]: { ...vals[it.id], d: !vals[it.id]?.d } }); }}
                style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: vals[it.id]?.d ? C.green : C.border2, backgroundColor: vals[it.id]?.d ? C.green : C.white }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: vals[it.id]?.d ? C.white : C.text2 }}>{vals[it.id]?.d ? '✓ Tamamlandı' : 'Tamamlandı olarak işaretle'}</Text>
              </Pressable>
              <Row>
                <Box label="Ağırlık (kg)" value={vals[it.id]?.w ?? ''} onChange={(t) => set(it.id, 'w', t)} a11y={`${it.exercise} ağırlık`} />
                <Box label="Toplam tekrar" value={vals[it.id]?.r ?? ''} onChange={(t) => set(it.id, 'r', t)} a11y={`${it.exercise} toplam tekrar`} ph={tr ? `ör. ${tr}` : '—'} />
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                  <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text3 }}>Hacim</Text>
                  <Text style={{ fontFamily: F.h, fontSize: 17, color: v ? C.text : C.border }}>{v ? fmt(v) : '—'}</Text>
                </View>
              </Row>
            </View>
          );
        })}
      </Card>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Kaydediliyor…' : 'Günü kaydet'} onPress={save} disabled={busy} style={{ minWidth: 200 }} />
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text2 }}>Tamamlanan: {d.items.filter((it) => vals[it.id]?.d).length}/{d.items.length} · Gün hacmi: {fmt(total || dayVolume(plan, logs, week, day))}</Text>
      </Row>
      {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text> : null}
      <ExosRegenCard stressor={d.stressor} title="Antrenman sonrası toparlanma" />
      <RecoveryReminders />
      <Btn title="Programı yazdır / PDF" kind="ghost" onPress={() => router.push(`/salon/${plan.athlete_id}`)} />
      <Sub>Toplam tekrar: tüm setlerde yaptığın tekrarların toplamı (ör. 3 set × 10 = 30). Hacim = ağırlık × toplam tekrar.</Sub>

      <FitTracker plan={plan} logs={logs} />
      <AnalysisCard athleteId={plan.athlete_id} coach={false} />
      <SkillGate athleteId={plan.athlete_id} coach={false} />
    </Screen>
  );
}

function Box({ label, value, onChange, a11y, ph }: { label: string; value: string; onChange: (t: string) => void; a11y: string; ph?: string }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text3 }}>{label}</Text>
      <TextInput accessibilityLabel={a11y} value={value} onChangeText={onChange} keyboardType="decimal-pad" placeholder={ph ?? '—'} placeholderTextColor={C.border}
        style={{ width: 104, height: 44, borderRadius: 10, borderWidth: 1, borderColor: value ? C.border : C.border2, paddingHorizontal: 12, fontFamily: F.s, fontSize: 15, color: C.text }} />
    </View>
  );
}
