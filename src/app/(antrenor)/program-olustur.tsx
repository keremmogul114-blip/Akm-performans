// Antrenör: antrenman programı oluştur. Sporcuyu seç → Saha ya da Salon programı yaz.
// Yanında sporcunun takım antrenmanında yaptıklarını görür.
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { ClubLogList } from '@/components/ClubLogList';
import { FitPlanEditor } from '@/components/FitPlanEditor';
import { ProgramEditor } from '@/components/ProgramEditor';
import { Btn, Card, Field, H2, Pill, Row, Screen, Segmented, Sub, useWide } from '@/components/ui';
import { Program, PROGRAM_COLS } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, longDate, today } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type Kind = 'saha' | 'salon';

export default function ProgramOlustur() {
  const prm = useLocalSearchParams<{ a?: string; t?: string }>();
  const { demo } = useStore();
  const wide = useWide();
  const [people, setPeople] = useState<Profile[]>([]);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(prm.a ?? null);
  const [kind, setKind] = useState<Kind>(prm.t === 'salon' ? 'salon' : 'saha');

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').not('approved_at', 'is', null).order('full_name')
      .then(({ data }) => setPeople(((data as Profile[]) ?? []).filter((p) => p.approved_at)));
  }, [demo]);
  useEffect(() => { if (prm.a) setSel(prm.a); }, [prm.a]);

  if (demo) return <Screen title="Antrenman programı oluştur"><Card><Sub style={{ fontSize: 14 }}>Program yazmak için antrenör hesabınla giriş yap.</Sub></Card></Screen>;

  const lq = q.trim().toLocaleLowerCase('tr');
  const list = people.filter((p) => !lq || `${p.full_name} ${p.team_name ?? ''}`.toLocaleLowerCase('tr').includes(lq));
  const cur = people.find((p) => p.id === sel);

  return (
    <Screen title="Antrenman programı oluştur" sub="Sporcuyu seç, saha ya da salon programını yaz" maxWidth={1100}>
      <Card>
        <H2>1 · Sporcu</H2>
        {cur ? (
          <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <Row style={{ gap: 10, flexShrink: 1 }}>
              <Avatar path={cur.avatar_path} name={cur.full_name} size={44} />
              <View style={{ flexShrink: 1 }}>
                <Text style={{ fontFamily: F.b, fontSize: 17, color: C.text }}>{cur.full_name}</Text>
                <Sub>{[cur.team_group, cur.team_name, cur.position].filter(Boolean).join(' · ')}</Sub>
              </View>
            </Row>
            <Btn title="Başka sporcu seç" kind="ghost" onPress={() => setSel(null)} style={{ minHeight: 44 }} />
          </Row>
        ) : (
          <>
            <Field label="Ara" value={q} onChangeText={setQ} placeholder="Ad ya da takım" accessibilityLabel="Sporcu ara" />
            <View style={{ gap: 6 }}>
              {list.length === 0 ? <Sub style={{ fontSize: 14 }}>Sporcu bulunamadı.</Sub> : list.map((p) => (
                <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={`${p.full_name} seç`} onPress={() => { setSel(p.id); setQ(''); }}
                  style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 52, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: C.border2, backgroundColor: pressed ? C.greenLight : C.white })}>
                  <Avatar path={p.avatar_path} name={p.full_name} size={34} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{p.full_name}</Text>
                    <Sub>{[p.team_group, p.team_name].filter(Boolean).join(' · ')}</Sub>
                  </View>
                  <Text style={{ fontFamily: F.b, fontSize: 18, color: C.green }}>›</Text>
                </Pressable>
              ))}
            </View>
          </>
        )}
      </Card>

      {cur && (
        <>
          <Segmented items={[{ k: 'saha', l: 'Saha' }, { k: 'salon', l: 'Salon' }]} value={kind} onChange={(k) => setKind(k as Kind)} />
          <View style={{ flexDirection: wide ? 'row' : 'column', gap: 12, alignItems: 'flex-start' }}>
            <View style={{ flex: wide ? 3 : undefined, width: wide ? undefined : '100%', gap: 12 }}>
              {kind === 'saha'
                ? <SahaPrograms key={cur.id} ath={cur} />
                : <FitPlanEditor key={cur.id} who={cur.id} name={cur.full_name} />}
            </View>
            <View style={{ flex: wide ? 2 : undefined, width: wide ? undefined : '100%' }}>
              <ClubLogList athleteId={cur.id} />
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}

// Saha: sporcuya tarihli program. Yaklaşan ve son programları listeler; dokununca düzenlenir.
function SahaPrograms({ ath }: { ath: Profile }) {
  const [progs, setProgs] = useState<Program[] | null>(null);
  const [done, setDone] = useState<{ program_id: number; day: string; rpe: number | null }[]>([]);
  const [edit, setEdit] = useState<{ p: Program | null } | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    const { data } = await supabase.from('programs').select(PROGRAM_COLS).eq('athlete_id', ath.id).gte('day', addDays(today(), -28)).order('day', { ascending: false }).limit(40);
    const ps = ((data as Program[]) ?? []).filter((p) => p.day).sort((a, b) => (b.day ?? '').localeCompare(a.day ?? ''));
    const ids = ps.map((p) => p.id);
    const { data: c } = ids.length ? await supabase.from('program_complete').select('program_id, day, rpe').eq('athlete_id', ath.id).in('program_id', ids) : { data: [] };
    setProgs(ps); setDone(c ?? []);
  }, [ath.id]);
  useEffect(() => { load(); }, [load]);

  const t = today();
  const up = (progs ?? []).filter((p) => (p.day ?? '') >= t).reverse();
  const past = (progs ?? []).filter((p) => (p.day ?? '') < t);
  const Item = ({ p }: { p: Program }) => {
    const c = done.find((x) => x.program_id === p.id);
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`${p.title} düzenle`} onPress={() => { setMsg(''); setEdit({ p }); }}
        style={({ pressed }) => ({ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 10, gap: 2, backgroundColor: pressed ? C.bg : 'transparent' })}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text, flexShrink: 1 }}>{p.day === t ? 'Bugün' : longDate(p.day!)}</Text>
          {c ? <Pill text={`Yaptı${c.rpe ? ` · RPE ${c.rpe}` : ''}`} tone="ok" /> : (p.day ?? '') < t ? <Pill text="Yapılmadı" tone="mute" /> : null}
        </Row>
        <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text2 }}>{p.title} · {p.items.length} hareket{p.place ? ` · ${p.place}` : ''}</Text>
      </Pressable>
    );
  };

  return (
    <>
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: C.greenDark }}>{msg}</Text> : null}
      {edit ? (
        <ProgramEditor key={edit.p?.id ?? 'yeni'} group={ath.team_group ?? 'Sporcu'} day={t} aths={[{ id: ath.id, athlete_no: ath.athlete_no, full_name: ath.full_name }]}
          program={edit.p} lockWho={ath.id} onDone={async (m) => { setEdit(null); setMsg(m); if (m) await load(); }} />
      ) : (
        <Btn title="+ Yeni saha programı" kind="emerald" onPress={() => { setMsg(''); setEdit({ p: null }); }} />
      )}
      <Card>
        <H2>Yaklaşan saha programları</H2>
        {progs === null ? <Sub>Yükleniyor…</Sub> : up.length === 0 ? <Sub style={{ fontSize: 14 }}>Yaklaşan program yok.</Sub> : up.map((p) => <Item key={p.id} p={p} />)}
      </Card>
      {past.length > 0 && (
        <Card>
          <H2>Son 4 hafta</H2>
          {past.map((p) => <Item key={p.id} p={p} />)}
        </Card>
      )}
    </>
  );
}
