import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Btn, Card, Chip, Row, Screen, Sub } from '@/components/ui';
import { ATHLETES, TEST_COLUMNS } from '@/data/mock';
import { C, F } from '@/theme';

const START: Record<number, Record<string, string>> = {
  12: { sr: '31', cmj: '49', slj: '238', s30: '4,36', ill: '16,4', hex: '11,2', ift: '19,0' },
  11: { sr: '27', cmj: '44', slj: '226', s30: '4,41', ill: '16,1', hex: '11,9', ift: '18,5' },
  10: { sr: '35', cmj: '38', slj: '201', s30: '4,92', ill: '17,3', hex: '12,4', ift: '17,0' },
};

export default function TestGirisi() {
  const [group, setGroup] = useState('U19');
  const [vals, setVals] = useState(START);
  const [saved, setSaved] = useState(false);
  const rows = ATHLETES.filter((a) => a.group === group);
  const set = (no: number, k: string, v: string) => {
    setSaved(false);
    setVals({ ...vals, [no]: { ...(vals[no] ?? {}), [k]: v.replace('.', ',').replace(/[^0-9,]/g, '') } });
  };
  const filled = Object.values(vals).reduce((s, r) => s + Object.values(r).filter(Boolean).length, 0);

  return (
    <Screen title="Takım test girişi" sub="Alt yaş test bataryası · 12.02.2026" maxWidth={1200}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {['U15', 'U17', 'U19'].map((x) => <Chip key={x} text={`${x} Futbol`} on={group === x} onPress={() => setGroup(x)} />)}
      </View>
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
            {rows.map((a) => (
              <View key={a.no} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
                <Text style={{ width: 50, paddingLeft: 14, fontFamily: F.m, fontSize: 13, color: C.text3 }}>{a.no}</Text>
                <Text style={{ width: 150, fontFamily: F.b, fontSize: 14, color: C.text }} numberOfLines={1}>{a.name}</Text>
                {TEST_COLUMNS.map((c) => (
                  <View key={c.key} style={{ width: 100 }}>
                    <TextInput
                      accessibilityLabel={`${a.name} ${c.name}`}
                      value={vals[a.no]?.[c.key] ?? ''}
                      onChangeText={(t) => set(a.no, c.key, t)}
                      keyboardType="decimal-pad"
                      placeholder="—"
                      placeholderTextColor={C.border}
                      style={{ width: 84, height: 40, borderRadius: 8, borderWidth: 1, borderColor: vals[a.no]?.[c.key] ? C.border : C.border2, borderStyle: vals[a.no]?.[c.key] ? 'solid' : 'dashed', paddingHorizontal: 10, fontFamily: F.s, fontSize: 14, color: C.text }}
                    />
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
      </Card>
      <Sub>Norm tabloları (Çok iyi / İyi / Ortalama / Ortalama altı / Zayıf) eklendiğinde her değer yaş ve cinsiyete göre otomatik değerlendirilecek.</Sub>
      <Row>
        <Btn title="Kaydet" onPress={() => setSaved(true)} style={{ flex: 1, maxWidth: 260 }} />
        {saved && <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{filled} değer kaydedildi.</Text>}
      </Row>
    </Screen>
  );
}
