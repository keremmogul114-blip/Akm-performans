// Sağlık takibi paneli. self: üye günlük giriş yapar · coach: hedef koyar · parent: yalnız görür.
import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { Btn, Card, H2, Row, Sub } from '@/components/ui';
import { HealthLog, METRICS, MetricKey, stepsAvg7, trend, useHealth } from '@/data/health';
import { num } from '@/data/fitness';
import { addDays, parseTr, today, trDate } from '@/lib/dates';
import { write } from '@/lib/offline';
import { supabase } from '@/lib/supabase';
import { C, dec, F, fmt } from '@/theme';

type Mode = 'self' | 'coach' | 'parent';
const show = (k: MetricKey, v: number) => (k === 'steps' ? fmt(Math.round(v)) : dec(v, v % 1 ? 1 : 0));
const FIELDS: { k: keyof HealthLog; l: string; dec?: boolean }[] = [
  { k: 'weight', l: 'Kilo (kg)', dec: true }, { k: 'waist', l: 'Bel (cm)', dec: true }, { k: 'steps', l: 'Adım' },
  { k: 'rest_hr', l: 'Nabız (dinlenik)' }, { k: 'bp_sys', l: 'Tansiyon büyük' }, { k: 'bp_dia', l: 'Tansiyon küçük' },
];

export function HealthPanel({ athleteId, mode }: { athleteId: string; mode: Mode }) {
  const { logs, goal, err, reload } = useHealth(athleteId);
  const [k, setK] = useState<MetricKey>('weight');
  if (!logs) return <Card><Sub>Yükleniyor…</Sub></Card>;
  const t = trend(logs, k);
  const m = METRICS.find((x) => x.k === k)!;
  const g = k === 'weight' || k === 'waist' || k === 'steps' ? goal?.[k] ?? null : null;
  const lastBp = [...logs].reverse().find((l) => l.bp_sys && l.bp_dia);
  const high = logs.slice(-5).filter((l) => (l.bp_sys ?? 0) >= 140 || (l.bp_dia ?? 0) >= 90).length;
  const avg = stepsAvg7(logs, today(), addDays);
  const vals = t?.series ?? [];
  const max = Math.max(...vals.map((x) => x.v), g ?? 0, 1), min = Math.min(...vals.map((x) => x.v), g ?? Infinity);
  const h = (v: number) => 8 + ((v - min * 0.97) / (max - min * 0.97 || 1)) * 70;

  return (
    <>
      {mode === 'self' && <Entry athleteId={athleteId} logs={logs} onSaved={reload} />}
      <Card>
        <H2>Sağlık takibi</H2>
        {err ? <Sub style={{ color: C.bad }}>{err}</Sub> : null}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {METRICS.map((x) => {
            const tr = trend(logs, x.k);
            const on = x.k === k;
            return (
              <Text key={x.k} accessibilityRole="button" onPress={() => setK(x.k)}
                style={{ flexGrow: 1, flexBasis: 130, padding: 12, borderRadius: 10, borderWidth: 1.5, borderColor: on ? C.green : C.border2, backgroundColor: on ? C.greenLight : C.white }}>
                <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{x.l}{'\n'}</Text>
                <Text style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>{tr ? show(x.k, tr.last) : '—'}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}> {x.u}</Text>
                {x.k === 'steps' && avg != null ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{'\n'}7 gün ort. {fmt(avg)}</Text> : null}
              </Text>
            );
          })}
        </View>

        {!t ? <Sub style={{ fontSize: 14 }}>{m.l} için henüz kayıt yok.{mode === 'self' ? ' Yukarıdan ilk ölçümünü gir.' : ''}</Sub> : (
          <>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6, height: 110 }} accessible accessibilityLabel={`${m.l} grafiği`}>
              {vals.map((x, i) => (
                <View key={x.day} style={{ flex: 1, maxWidth: 44, alignItems: 'center', gap: 3 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 11, color: C.text2 }} numberOfLines={1}>{show(k, x.v)}</Text>
                  <View style={{ width: '100%', height: h(x.v), borderRadius: 4, backgroundColor: i === vals.length - 1 ? C.green : C.emerald, opacity: i === vals.length - 1 ? 1 : 0.55 }} />
                  <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text3 }}>{trDate(x.day).slice(0, 5)}</Text>
                </View>
              ))}
            </View>
            {t.n > 1 && (() => {
              const d = t.last - t.first;
              const good = d === 0 ? null : (d < 0) === m.lowerBetter;
              return <Text style={{ fontFamily: F.b, fontSize: 14, color: good == null ? C.text3 : good ? C.green : C.warn }}>
                {trDate(t.firstDay)} → {trDate(t.lastDay)}: {d > 0 ? '+' : ''}{show(k, d)} {m.u}
              </Text>;
            })()}
          </>
        )}
        {g != null && <Sub style={{ fontSize: 14 }}>Hedef: <Text style={{ fontFamily: F.b, color: C.text }}>{show(k, Number(g))} {m.u}</Text>{t ? ` · kalan ${show(k, Math.abs(Number(g) - t.last))} ${m.u}` : ''}</Sub>}

        <View style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 2 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>Tansiyon: {lastBp ? `${lastBp.bp_sys}/${lastBp.bp_dia} mmHg · ${trDate(lastBp.day)}` : '—'}</Text>
          {high >= 2 && <Text style={{ fontFamily: F.b, fontSize: 13, color: C.bad }}>Son ölçümlerden {high} tanesi 140/90 ve üzerinde. Bu değerleri doktorla paylaşın.</Text>}
          <Sub>140/90 mmHg ve üzeri tekrar eden ölçümler yüksek tansiyon için başvuru eşiğidir. Bu ekran tanı koymaz.</Sub>
        </View>
      </Card>
      {mode === 'coach' && <Goals athleteId={athleteId} cur={goal} onSaved={reload} />}
    </>
  );
}

function Entry({ athleteId, logs, onSaved }: { athleteId: string; logs: HealthLog[]; onSaved: () => void }) {
  const [day, setDay] = useState(trDate(today()));
  const [v, setV] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const key = parseTr(day);
  useEffect(() => {
    const l = logs.find((x) => x.day === key);
    const o: Record<string, string> = {};
    for (const f of FIELDS) { const x = l?.[f.k]; o[f.k] = x != null ? String(x).replace('.', ',') : ''; }
    setV(o);
  }, [key, logs]);

  const save = async () => {
    if (!key) return setMsg({ ok: false, t: 'Tarihi GG.AA.YYYY yaz.' });
    if (key > today()) return setMsg({ ok: false, t: 'İleri tarihe giriş yapılamaz.' });
    const row: Record<string, unknown> = { athlete_id: athleteId, day: key };
    for (const f of FIELDS) row[f.k] = num(v[f.k]);
    if (FIELDS.every((f) => row[f.k] == null)) return setMsg({ ok: false, t: 'En az bir değer gir.' });
    if ((row.bp_sys == null) !== (row.bp_dia == null)) return setMsg({ ok: false, t: 'Tansiyonun iki değerini birlikte gir (ör. 120 / 80).' });
    setBusy(true);
    const { error, queued } = await write('health_logs', 'upsert', [row], { onConflict: 'athlete_id,day', label: 'Sağlık ölçümü' });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.code === '23514' ? 'Bir değer olağan aralığın dışında. Kontrol et.' : 'Kaydedilemedi.' });
    setMsg({ ok: true, t: queued ? `${trDate(key)} cihazda saklandı; internet gelince gönderilecek.` : `${trDate(key)} kaydedildi.` });
    onSaved();
  };
  return (
    <Card>
      <H2>Bugünkü ölçümler</H2>
      <Sub>Hepsini girmen gerekmez. Kiloyu haftada 1-2 kez, aynı saatte (sabah, aç karnına) tartılarak girmen en doğru sonucu verir.</Sub>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <In label="Tarih" value={day} onChange={setDay} w={120} />
        {FIELDS.map((f) => <In key={f.k} label={f.l} value={v[f.k] ?? ''} onChange={(t) => { setMsg(null); setV({ ...v, [f.k]: t.replace('.', ',').replace(f.dec ? /[^0-9,]/g : /[^0-9]/g, '') }); }} numeric />)}
      </View>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet'} onPress={save} disabled={busy} />
        {msg && <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text>}
      </Row>
    </Card>
  );
}

function Goals({ athleteId, cur, onSaved }: { athleteId: string; cur: { weight: number | null; waist: number | null; steps: number | null } | null; onSaved: () => void }) {
  const s = (x: number | null | undefined) => (x != null ? String(x).replace('.', ',') : '');
  const [v, setV] = useState({ weight: s(cur?.weight), waist: s(cur?.waist), steps: s(cur?.steps) });
  const [msg, setMsg] = useState('');
  useEffect(() => { setV({ weight: s(cur?.weight), waist: s(cur?.waist), steps: s(cur?.steps) }); }, [cur]);
  const save = async () => {
    const { error } = await supabase.from('health_goals').upsert({ athlete_id: athleteId, weight: num(v.weight), waist: num(v.waist), steps: num(v.steps), updated_at: new Date().toISOString() });
    setMsg(error ? 'Kaydedilemedi.' : 'Hedefler kaydedildi.');
    if (!error) onSaved();
  };
  return (
    <Card>
      <H2>Hedefler</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <In label="Hedef kilo (kg)" value={v.weight} onChange={(t) => setV({ ...v, weight: t })} numeric />
        <In label="Hedef bel (cm)" value={v.waist} onChange={(t) => setV({ ...v, waist: t })} numeric />
        <In label="Günlük adım" value={v.steps} onChange={(t) => setV({ ...v, steps: t.replace(/[^0-9]/g, '') })} numeric />
      </View>
      <Row><Btn title="Hedefleri kaydet" kind="ghost" onPress={save} />{msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{msg}</Text> : null}</Row>
    </Card>
  );
}

function In({ label, value, onChange, numeric, w = 110 }: { label: string; value: string; onChange: (t: string) => void; numeric?: boolean; w?: number }) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{label}</Text>
      <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} keyboardType={numeric ? 'decimal-pad' : 'default'} placeholder="—" placeholderTextColor={C.border}
        style={{ width: w, height: 44, borderRadius: 10, borderWidth: 1, borderColor: value ? C.border : C.border2, paddingHorizontal: 12, fontFamily: F.s, fontSize: 15, color: C.text }} />
    </View>
  );
}
