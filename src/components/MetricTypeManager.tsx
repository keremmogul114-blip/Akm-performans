// Antrenör: branş / egzersiz tipleri. Yeni tip = ad + sütunlar (etiket, birim, plan mı sonuç mu). Kod gerekmez.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Btn, Card, Field, H2, Row, Sub } from '@/components/ui';
import { createType, Metric, MetricType } from '@/data/trainlog';
import { C, F } from '@/theme';

const UNITS = ['m', '%', 'sec', 'min', '#', 'kg', 'km/h'];
type Draft = { label: string; unit: string; role: Metric['role'] };
const keyOf = (label: string, used: Set<string>) => {
  let k = label.toLocaleLowerCase('en').normalize('NFD').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 20) || 'col';
  if (!/^[a-z]/.test(k)) k = 'c_' + k;
  let out = k, i = 2;
  while (used.has(out)) out = `${k}_${i++}`;
  used.add(out);
  return out;
};

export function MetricTypeManager({ types, onSaved }: { types: MetricType[] | null; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [branch, setBranch] = useState('');
  const [cols, setCols] = useState<Draft[]>([{ label: 'Distance', unit: 'm', role: 'plan' }, { label: 'Time', unit: 'sec', role: 'result' }]);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const set = (i: number, p: Partial<Draft>) => setCols(cols.map((c, k) => (k === i ? { ...c, ...p } : c)));

  const save = async () => {
    if (!name.trim()) return setMsg({ ok: false, t: 'Tip adı yaz (ör. Hurdle starts).' });
    const cs = cols.filter((c) => c.label.trim());
    if (!cs.length) return setMsg({ ok: false, t: 'En az bir sütun gir.' });
    const used = new Set<string>();
    const metrics: Metric[] = cs.map((c) => ({ key: keyOf(c.label, used), label: c.label.trim().slice(0, 30), unit: c.unit.trim().slice(0, 8), role: c.role,
      dec: c.unit === 'sec' ? 2 : c.unit === 'min' || c.unit === 'kg' ? 1 : 0 }));
    const r = await createType({ name: name.trim().slice(0, 60), branch: branch.trim().slice(0, 40) || null, metrics });
    if (r.error) return setMsg({ ok: false, t: r.error.message.includes('duplicate') || r.error.message.includes('unique') ? 'Bu adda tip var.' : 'Kaydedilemedi.' });
    setMsg({ ok: true, t: 'Tip eklendi.' }); setName(''); setBranch(''); onSaved();
  };

  return (
    <Card>
      <Row style={{ flexWrap: 'wrap' }}>
        <H2 style={{ flex: 1 }}>Branş / egzersiz tipleri</H2>
        <Btn title={open ? 'Kapat' : '+ Yeni tip'} kind="ghost" onPress={() => setOpen(!open)} style={{ minHeight: 38, paddingHorizontal: 14 }} />
      </Row>
      <Sub>Her tip, set tablosunun sütunlarını belirler. "Plan" sütununu antrenör doldurur; "Result" sütununu sporcu antrenmanda girer.</Sub>
      {(types ?? []).map((t) => (
        <View key={t.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{t.name}{t.branch ? <Text style={{ fontFamily: F.r, color: C.text3 }}> · {t.branch}</Text> : null}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>
            {t.metrics.map((m) => `${m.label}${m.unit ? ` (${m.unit})` : ''}${m.role === 'result' ? ' ✎' : ''}`).join(' · ')}
          </Text>
        </View>
      ))}
      <Sub>✎ = sporcunun girdiği sonuç sütunu</Sub>
      {open && (
        <View style={{ gap: 10, borderTopWidth: 1, borderColor: C.border2, paddingTop: 12 }}>
          <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <View style={{ flex: 2, minWidth: 200 }}><Field label="Tip adı" value={name} onChangeText={setName} placeholder="ör. Hurdle starts" maxLength={60} /></View>
            <View style={{ flex: 1, minWidth: 150 }}><Field label="Branş (isteğe bağlı)" value={branch} onChangeText={setBranch} placeholder="ör. Engelli" maxLength={40} /></View>
          </Row>
          {cols.map((c, i) => (
            <View key={i} style={{ gap: 6, padding: 10, borderRadius: 12, backgroundColor: C.bg }}>
              <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <View style={{ flex: 1, minWidth: 160 }}><Field label={`${i + 1}. sütun adı`} value={c.label} onChangeText={(t) => set(i, { label: t })} placeholder="ör. Number of Hurdles" maxLength={30} /></View>
                <Pressable onPress={() => setCols(cols.filter((_, k) => k !== i))} accessibilityLabel={`${i + 1}. sütunu sil`} style={{ padding: 10 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Sil</Text>
                </Pressable>
              </Row>
              <Row style={{ flexWrap: 'wrap', gap: 6 }}>
                <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.text3 }}>Birim</Text>
                {UNITS.map((u) => <Pill2 key={u} t={u} on={c.unit === u} press={() => set(i, { unit: u })} />)}
                <Pill2 t="yok" on={c.unit === ''} press={() => set(i, { unit: '' })} />
                <Text style={{ fontFamily: F.s, fontSize: 12.5, color: C.text3, marginLeft: 8 }}>Giren</Text>
                <Pill2 t="Plan (antrenör)" on={c.role === 'plan'} press={() => set(i, { role: 'plan' })} />
                <Pill2 t="Result (sporcu)" on={c.role === 'result'} press={() => set(i, { role: 'result' })} />
              </Row>
            </View>
          ))}
          {cols.length < 8 && <Btn title="+ Sütun" kind="ghost" onPress={() => setCols([...cols, { label: '', unit: '', role: 'plan' }])} />}
          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title="Tipi kaydet" onPress={save} />
            {msg && <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text>}
          </Row>
        </View>
      )}
    </Card>
  );
}

function Pill2({ t, on, press }: { t: string; on: boolean; press: () => void }) {
  return (
    <Pressable onPress={press} accessibilityRole="button" accessibilityState={{ selected: on }}
      style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, borderWidth: 1, borderColor: on ? C.text : C.border, backgroundColor: on ? C.text : C.white }}>
      <Text style={{ fontFamily: F.s, fontSize: 12.5, color: on ? C.white : C.text2 }}>{t}</Text>
    </Pressable>
  );
}
