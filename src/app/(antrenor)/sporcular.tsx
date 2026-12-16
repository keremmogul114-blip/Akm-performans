import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, Pill, Row, Screen, Sub, useWide } from '@/components/ui';
import { Athlete, ATHLETES } from '@/data/mock';
import { C, F } from '@/theme';

const GROUPS = ['Tümü', 'U15', 'U17', 'U19', 'Genel üye'];
const tone = (s: Athlete['status']) => (s === 'Hazır' ? 'ok' : s === 'Yorgun' ? 'warn' : s === 'Dikkat' ? 'bad' : 'mute') as 'ok' | 'warn' | 'bad' | 'mute';
const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2).toLocaleUpperCase('tr-TR');

export default function Sporcular() {
  const wide = useWide();
  const [list, setList] = useState<Athlete[]>(ATHLETES);
  const [q, setQ] = useState('');
  const [g, setG] = useState('Tümü');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState('U17');
  const nextNo = Math.max(...list.map((a) => a.no)) + 1; // sporcu numarası sırayla verilir

  const shown = list.filter((a) =>
    (g === 'Tümü' || a.group === g) &&
    (q.trim() === '' || a.name.toLocaleLowerCase('tr-TR').includes(q.toLocaleLowerCase('tr-TR')) || String(a.no) === q.trim()));

  const add = () => {
    if (!newName.trim()) return;
    setList([{ no: nextNo, name: newName.trim(), group: newGroup, position: '—', status: 'Durum yok' }, ...list]);
    setNewName(''); setAdding(false);
  };

  return (
    <Screen title="Sporcularım" sub={`${list.length} aktif sporcu`} maxWidth={1000}
      right={<Btn title={wide ? `Sporcu ekle (No ${nextNo})` : '+'} onPress={() => setAdding(!adding)} style={{ minHeight: 44, paddingHorizontal: wide ? 16 : 0, width: wide ? undefined : 44 }} />}>
      {adding && (
        <Card>
          <Text style={{ fontFamily: F.h, fontSize: 16 }}>Yeni sporcu · No {nextNo}</Text>
          <Field label="Ad soyad" value={newName} onChangeText={setNewName} placeholder="Örn. Emir Aydın" autoFocus />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {GROUPS.slice(1).map((x) => <Chip key={x} text={x} on={newGroup === x} onPress={() => setNewGroup(x)} />)}
          </View>
          <Sub>Sporcu numarası otomatik verilir. T.C. kimlik numarası istenmez.</Sub>
          <Row><Btn title="Ekle" onPress={add} disabled={!newName.trim()} style={{ flex: 1 }} /><Btn title="Vazgeç" kind="ghost" onPress={() => setAdding(false)} style={{ flex: 1 }} /></Row>
        </Card>
      )}
      <Row style={{ minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, paddingHorizontal: 14 }}>
        <Icon name="users" size={18} color={C.text4} />
        <TextInput value={q} onChangeText={setQ} placeholder="İsim veya sporcu no ara" placeholderTextColor={C.text4} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, minHeight: 48 }} />
      </Row>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GROUPS.map((x) => <Chip key={x} text={x} on={g === x} onPress={() => setG(x)} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {shown.map((a) => (
          <Pressable key={a.no} accessibilityRole="button" style={{ flexBasis: wide ? '48%' : '100%', flexGrow: 1 }}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.greenLight, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.h, fontSize: 14, color: C.greenDark }}>{initials(a.name)}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{a.name}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>No {a.no} · {a.group} · {a.position}</Text>
              </View>
              <Pill text={a.note ?? a.status} tone={tone(a.status)} />
            </Card>
          </Pressable>
        ))}
        {shown.length === 0 && <Sub>Bu aramayla eşleşen sporcu yok.</Sub>}
      </View>
    </Screen>
  );
}
