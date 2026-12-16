import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Btn, Card, Chip, Field, Row, Screen, Sub } from '@/components/ui';
import { ATHLETES, TEST_COLUMNS } from '@/data/mock';
import { todayKey, useStore } from '@/data/store';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

type R = { id: string; no: number; name: string; group: string };

const START: Record<number, Record<string, string>> = {
  11: { sr: '27', cmj: '44', slj: '226', s30: '4,41', ill: '16,1', hex: '11,9', ift: '18,5' },
};

// GG.AA.YYYY -> YYYY-AA-GG
const toIso = (t: string) => {
  const m = t.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
};

export default function TestGirisi() {
  const { demo } = useStore();
  const [group, setGroup] = useState('U19');
  const [people, setPeople] = useState<R[]>([]);
  const [vals, setVals] = useState<Record<number, Record<string, string>>>(demo ? START : {});
  const [date, setDate] = useState(todayKey().split('-').reverse().join('.'));
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (demo) {
      setPeople(ATHLETES.filter((a) => a.group !== 'Genel üye').map((a) => ({ id: String(a.no), no: a.no, name: a.name, group: a.group })));
      return;
    }
    supabase.from('profiles').select('id, athlete_no, full_name, team_group').eq('role', 'sporcu').order('athlete_no')
      .then(({ data }) => setPeople((data ?? []).map((p) => ({ id: p.id, no: p.athlete_no ?? 0, name: p.full_name || '—', group: p.team_group ?? '' }))));
  }, [demo]);

  const rows = people.filter((a) => a.group === group);
  const set = (no: number, k: string, v: string) => {
    setMsg('');
    setVals({ ...vals, [no]: { ...(vals[no] ?? {}), [k]: v.replace('.', ',').replace(/[^0-9,]/g, '') } });
  };
  const filled = rows.reduce((s, a) => s + Object.values(vals[a.no] ?? {}).filter(Boolean).length, 0);

  const save = async () => {
    const iso = toIso(date);
    if (!iso) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.');
    if (!filled) return setMsg('Kaydedilecek değer yok.');
    if (demo) return setMsg(`${filled} değer kaydedildi (örnek modda kayıt bu cihazda kalır).`);
    const inserts = rows.flatMap((a) => TEST_COLUMNS.filter((c) => vals[a.no]?.[c.key]).map((c) => ({
      athlete_id: a.id, test_key: c.key, value: Number(vals[a.no][c.key].replace(',', '.')), unit: c.unit, tested_on: iso,
    }))).filter((x) => Number.isFinite(x.value));
    setBusy(true);
    const { error } = await supabase.from('test_results').insert(inserts);
    setBusy(false);
    if (error) return setMsg(trError(error.message));
    setVals({});
    setMsg(`${inserts.length} değer kaydedildi. Sporcular kendi Testler ekranında görebilir.`);
  };

  return (
    <Screen title="Takım test girişi" sub="Alt yaş test bataryası" maxWidth={1200}>
      <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        {['U15', 'U17', 'U19', 'Genel üye'].map((x) => <Chip key={x} text={x} on={group === x} onPress={() => setGroup(x)} />)}
        <View style={{ width: 160 }}>
          <Field label="Test tarihi" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" />
        </View>
      </Row>
      <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
        <ScrollView horizontal>
          <View>
            <View style={{ flexDirection: 'row', backgroundColor: C.bg, borderBottomWidth: 1, borderColor: C.border2, paddingVertical: 10 }}>
              <Text style={{ width: 50, paddingLeft: 14, fontFamily: F.b, fontSize: 12, color: C.text3 }}>No</Text>
              <Text style={{ width: 150, fontFamily: F.b, fontSize: 12, color: C.text3 }}>Sporcu</Text>
              {TEST_COLUMNS.map((c) => (
                <Text key={c.key} style={{ width: 100, fontFamily: F.b, fontSize: 12, color: C.text3 }}>{c.name}{'\n'}<Text style={{ fontFamily: F.r }}>{c.unit}</Text></Text>
              ))}
            </View>
            {rows.length === 0 && <Text style={{ padding: 16, fontFamily: F.r, fontSize: 14, color: C.text3 }}>Bu grupta kayıtlı sporcu yok.</Text>}
            {rows.map((a) => (
              <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
                <Text style={{ width: 50, paddingLeft: 14, fontFamily: F.m, fontSize: 13, color: C.text3 }}>{a.no}</Text>
                <Text style={{ width: 150, fontFamily: F.b, fontSize: 14, color: C.text }} numberOfLines={1}>{a.name}</Text>
                {TEST_COLUMNS.map((c) => {
                  const val = vals[a.no]?.[c.key] ?? '';
                  return (
                    <View key={c.key} style={{ width: 100 }}>
                      <TextInput
                        accessibilityLabel={`${a.name} ${c.name}`}
                        value={val}
                        onChangeText={(t) => set(a.no, c.key, t)}
                        keyboardType="decimal-pad"
                        placeholder="—"
                        placeholderTextColor={C.border}
                        style={{ width: 84, height: 40, borderRadius: 8, borderWidth: 1, borderColor: val ? C.border : C.border2, borderStyle: val ? 'solid' : 'dashed', paddingHorizontal: 10, fontFamily: F.s, fontSize: 14, color: C.text }}
                      />
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </Card>
      <Sub>Norm tabloları (Çok iyi / İyi / Ortalama / Ortalama altı / Zayıf) eklendiğinde her değer yaş ve cinsiyete göre otomatik değerlendirilecek.</Sub>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Kaydediliyor…' : `Kaydet (${filled} değer)`} onPress={save} disabled={busy} style={{ minWidth: 220 }} />
        {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.includes('kaydedildi') ? C.green : C.bad }}>{msg}</Text> : null}
      </Row>
    </Screen>
  );
}
