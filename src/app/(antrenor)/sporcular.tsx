import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, Pill, Row, Screen, Sub, useWide } from '@/components/ui';
import { Athlete, ATHLETES } from '@/data/mock';
import { todayKey, useStore } from '@/data/store';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

const GROUPS = ['Tümü', 'U15', 'U17', 'U19', 'Genel üye'];
const tone = (s: Athlete['status']) => (s === 'Hazır' ? 'ok' : s === 'Yorgun' ? 'warn' : s === 'Dikkat' ? 'bad' : 'mute') as 'ok' | 'warn' | 'bad' | 'mute';
const initials = (n: string) => n.split(' ').map((p) => p[0]).join('').slice(0, 2).toLocaleUpperCase('tr-TR');

export default function Sporcular() {
  const wide = useWide();
  const { demo } = useStore();
  const [list, setList] = useState<(Athlete & { id?: string })[]>(demo ? ATHLETES : []);
  const [loading, setLoading] = useState(!demo);
  const [filledToday, setFilledToday] = useState(0);

  useEffect(() => {
    if (demo) return;
    (async () => {
      const { data: ps } = await supabase.from('profiles').select('id, athlete_no, full_name, team_group, position').eq('role', 'sporcu').order('athlete_no', { ascending: false });
      const { data: ws } = await supabase.from('wellness').select('athlete_id, sleep, energy, soreness, stress, mood').eq('day', todayKey());
      const { data: pains } = await supabase.from('club_logs').select('athlete_id').eq('day', todayKey()).eq('pain', true);
      const painSet = new Set((pains ?? []).map((x) => x.athlete_id));
      setFilledToday((ws ?? []).length);
      setList((ps ?? []).map((p) => {
        const w = (ws ?? []).find((x) => x.athlete_id === p.id);
        const score = w ? w.sleep + w.energy + w.soreness + w.stress + w.mood : 0;
        let status: Athlete['status'] = !w ? 'Durum yok' : score >= 18 ? 'Hazır' : score >= 13 ? 'Yorgun' : 'Dikkat';
        let note: string | undefined = w ? `${score}/25` : undefined;
        if (painSet.has(p.id)) { status = 'Dikkat'; note = 'Ağrı bildirdi'; }
        return { id: p.id, no: p.athlete_no ?? 0, name: p.full_name || '—', group: p.team_group ?? '—', position: p.position || '—', status, note: note && status !== 'Hazır' ? note : status === 'Hazır' ? `Hazır · ${note}` : note };
      }));
      setLoading(false);
    })();
  }, [demo]);
  const [q, setQ] = useState('');
  const [g, setG] = useState('Tümü');
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState('U17');
  const nextNo = Math.max(0, ...list.map((a) => a.no)) + 1; // sporcu numarası sırayla verilir

  const shown = list.filter((a) =>
    (g === 'Tümü' || a.group === g) &&
    (q.trim() === '' || a.name.toLocaleLowerCase('tr-TR').includes(q.toLocaleLowerCase('tr-TR')) || String(a.no) === q.trim()));

  const add = () => {
    if (!newName.trim()) return;
    setList([{ no: nextNo, name: newName.trim(), group: newGroup, position: '—', status: 'Durum yok' }, ...list]);
    setNewName(''); setAdding(false);
  };

  return (
    <Screen title="Sporcularım" sub={demo ? `${list.length} aktif sporcu` : `${list.length} sporcu · bugün ${filledToday} durum girişi`} maxWidth={1000}
      right={<Btn title={wide ? (demo ? `Sporcu ekle (No ${nextNo})` : 'Sporcu ekle') : '+'} onPress={() => setAdding(!adding)} style={{ minHeight: 44, paddingHorizontal: wide ? 16 : 0, width: wide ? undefined : 44 }} />}>
      {adding && !demo && (
        <Card>
          <Text style={{ fontFamily: F.h, fontSize: 16 }}>Sporcu nasıl eklenir?</Text>
          <Sub style={{ fontSize: 14, lineHeight: 20 }}>Sporcu, uygulamanın giriş ekranındaki "Sporcu kaydı oluştur" ile kendisi kayıt olur ve KVKK onayını verir. Sporcu numarası kayıt sırasına göre otomatik verilir; kayıt olduğu anda bu listede görünür.</Sub>
          <Btn title="Tamam" kind="ghost" onPress={() => setAdding(false)} />
        </Card>
      )}
      {adding && demo && (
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
          <Pressable key={a.id ?? a.no} accessibilityRole="button" disabled={!a.id} onPress={() => a.id && router.push({ pathname: '/sporcu/[id]', params: { id: a.id } })}
            style={({ pressed }) => ({ flexBasis: wide ? '48%' : '100%', flexGrow: 1, opacity: pressed ? 0.85 : 1 })}>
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
        {loading && <Sub>Yükleniyor…</Sub>}
        {!loading && list.length === 0 && <Sub>Henüz kayıtlı sporcu yok. Sporcular giriş ekranındaki "Sporcu kaydı oluştur" ile kayıt olunca burada görünür.</Sub>}
        {!loading && list.length > 0 && shown.length === 0 && <Sub>Bu aramayla eşleşen sporcu yok.</Sub>}
      </View>
    </Screen>
  );
}
