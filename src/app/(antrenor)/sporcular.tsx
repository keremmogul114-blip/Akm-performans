import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { useMode } from '@/data/mode';
import { ALL_GROUPS, groupLabel, inGroup } from '@/data/groups';
import { ImportAthletes } from '@/components/ImportAthletes';
import { DeletionRequests } from '@/components/DeletionRequests';
import { GroupPicker } from '@/components/GroupPicker';
import { LtadFilter } from '@/components/Ltad';
import { Grp, grpLabel, Info, infoOf, useLtad } from '@/data/ltad';
import { Avatar } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, Pill, Row, Screen, Sub, useWide } from '@/components/ui';
import { Athlete, ATHLETES } from '@/data/mock';
import { teamCmj } from '@/data/fatigue';
import { todayKey, useStore } from '@/data/store';
import { injuryTitle } from '@/data/injury';
import { sendReminders, useMessages } from '@/data/messages';
import { addDays } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, dec, F } from '@/theme';

type Alert = { id: string; name: string; avatar: string | null; group: string; reasons: { t: string; bad?: boolean }[] };
type Pending = { id: string; name: string; group: string; year: number | null; at: string; sex?: string | null };

function PendingRow({ x, onApprove, onReject }: { x: Pending; onApprove: () => void; onReject: () => void }) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <View style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 10, gap: 8 }}>
      <Row>
        <Avatar name={x.name} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{x.name}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>{[x.group, x.year ? `${x.year} doğumlu` : null, `kayıt ${new Date(x.at).toLocaleDateString('tr-TR')}`, grpLabel(infoOf({ id: x.id, birth_year: x.year, sex: x.sex, team_group: x.group }).grp)].filter(Boolean).join(' · ')}</Text>
        </View>
      </Row>
      {ask ? (
        <Row style={{ flexWrap: 'wrap' }}>
          <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad, flexBasis: '100%' }}>Kayıt ve hesap tamamen silinecek.</Text>
          <Btn title="Evet, sil" kind="dark" onPress={async () => { setBusy(true); await onReject(); setBusy(false); }} disabled={busy} style={{ flexGrow: 1, minHeight: 42 }} />
          <Btn title="Vazgeç" kind="ghost" onPress={() => setAsk(false)} style={{ flexGrow: 1, minHeight: 42 }} />
        </Row>
      ) : (
        <Row>
          <Btn title={busy ? 'Onaylanıyor…' : 'Onayla'} onPress={async () => { setBusy(true); await onApprove(); setBusy(false); }} disabled={busy} style={{ flexGrow: 1, minHeight: 42 }} />
          <Btn title="Sil" kind="ghost" onPress={() => setAsk(true)} style={{ flexGrow: 1, minHeight: 42 }} />
        </Row>
      )}
    </View>
  );
}

const tone = (s: Athlete['status']) => (s === 'Hazır' ? 'ok' : s === 'Yorgun' ? 'warn' : s === 'Dikkat' ? 'bad' : 'mute') as 'ok' | 'warn' | 'bad' | 'mute';

export default function Sporcular() {
  const wide = useWide();
  const { demo } = useStore();
  const [list, setList] = useState<(Athlete & { id?: string; avatar?: string | null; birth_year?: number | null; sex?: string | null })[]>(demo ? ATHLETES : []);
  const [loading, setLoading] = useState(!demo);
  const [filledToday, setFilledToday] = useState(0);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [missing, setMissing] = useState<{ id: string; name: string }[]>([]);
  const [remind, setRemind] = useState('');
  const { profile } = useStore();
  const inbox = useMessages(demo ? undefined : profile?.id, { coach: true });
  const [pending, setPending] = useState<Pending[]>([]);
  const [reload, setReload] = useState(0);
  const [pMsg, setPMsg] = useState('');

  useEffect(() => {
    if (demo) return;
    (async () => {
      const t = todayKey();
      const from28 = addDays(t, -27);
      const [{ data: ps }, { data: ws }, { data: logs }, { data: inj }] = await Promise.all([
        supabase.from('profiles').select('*').eq('role', 'sporcu').order('athlete_no', { ascending: false }),
        supabase.from('wellness').select('athlete_id, sleep, energy, soreness, stress, mood').eq('day', t),
        supabase.from('club_logs').select('athlete_id, day, load_au, pain, note').gte('day', from28),
        supabase.from('injuries').select('athlete_id, region, side, status, rtp_stage').neq('status', 'iyilesti'),
      ]);
      const INJ = (inj ?? []) as { athlete_id: string; region: string; side: string | null; status: string; rtp_stage: number }[];
      // approved_at hiç yoksa (0006 çalıştırılmadı) herkes onaylı sayılır
      const all = ps ?? [];
      setPending(all.filter((p) => p.approved_at === null && p.full_name?.trim()).map((p) => ({ id: p.id, name: p.full_name || '—', group: p.team_group ?? '—', year: p.birth_year, at: p.created_at, sex: p.sex })));
      const active = all.filter((p) => p.approved_at !== null);
      const cmj = await teamCmj(active.map((p) => p.id), addDays(t, -1)).catch(() => new Map());
      const L = logs ?? [];
      const al: Alert[] = [];
      setFilledToday((ws ?? []).filter((w) => active.some((p) => p.id === w.athlete_id)).length);
      setMissing(active.filter((p) => !(ws ?? []).some((w) => w.athlete_id === p.id)).map((p) => ({ id: p.id, name: p.full_name })));
      setList(active.map((p) => {
        const w = (ws ?? []).find((x) => x.athlete_id === p.id);
        const score = w ? w.sleep + w.energy + w.soreness + w.stress + w.mood : 0;
        const mine = L.filter((l) => l.athlete_id === p.id);
        const pain = mine.filter((l) => l.pain && l.day >= addDays(t, -1));
        const load7 = mine.filter((l) => l.day > addDays(t, -7)).reduce((x, l) => x + l.load_au, 0);
        const load28 = mine.reduce((x, l) => x + l.load_au, 0);
        const acwr = load28 > 0 ? load7 / (load28 / 4) : null;
        const reasons: { t: string; bad?: boolean }[] = [];
        if (pain.length) reasons.push({ t: `Ağrı${pain[0].note ? `: ${pain[0].note}` : ''}`, bad: true });
        for (const i of INJ.filter((x) => x.athlete_id === p.id)) {
          const where = injuryTitle(i);
          if (i.status === 'bildirildi') reasons.push({ t: `Yeni sakatlık bildirimi: ${where}`, bad: true });
          else reasons.push({ t: `${i.status === 'rehab' ? 'Rehab' : 'Sakat'}: ${where} · dönüş ${i.rtp_stage}/6` });
        }
        if (w && score < 13) reasons.push({ t: `Durum düşük ${score}/25`, bad: true });
        else if (w && w.soreness <= 2) reasons.push({ t: 'Kas ağrısı yüksek' });
        if (w && w.sleep <= 2) reasons.push({ t: 'Kötü uyku' });
        const cj = cmj.get(p.id);
        if (cj && (cj.level === 'yorgun' || cj.level === 'dikkat')) reasons.push({ t: `CMJ ${cj.level === 'yorgun' ? 'belirgin' : 'hafif'} düşüş ${dec(cj.best, 1)} cm (−%${dec(Math.abs(cj.pct ?? 0) * 100, 0)})`, bad: cj.level === 'yorgun' });
        if (acwr != null && acwr > 1.5 && load28 >= 1000) reasons.push({ t: `Yük ani arttı (${dec(acwr, 2)})`, bad: acwr > 1.8 });
        if (reasons.length) al.push({ id: p.id, name: p.full_name, avatar: p.avatar_path ?? null, group: p.team_group ?? '—', reasons });
        let status: Athlete['status'] = !w ? 'Durum yok' : score >= 18 ? 'Hazır' : score >= 13 ? 'Yorgun' : 'Dikkat';
        let note: string | undefined = w ? `${score}/25` : undefined;
        if (pain.length) { status = 'Dikkat'; note = 'Ağrı bildirdi'; }
        if (INJ.some((x) => x.athlete_id === p.id && x.status !== 'rehab')) { status = 'Dikkat'; note = 'Sakatlık'; }
        return { id: p.id, birth_year: p.birth_year, sex: p.sex, avatar: p.avatar_path ?? null, no: p.athlete_no ?? 0, name: p.full_name || '—', group: p.team_group ?? '—', team: p.team_name ?? null, position: p.position || '—', status, note: note && status !== 'Hazır' ? note : status === 'Hazır' ? `Hazır · ${note}` : note };
      }));
      setAlerts(al.sort((x, y) => Number(y.reasons.some((r) => r.bad)) - Number(x.reasons.some((r) => r.bad))));
      setLoading(false);
    })();
  }, [demo, reload]);

  const approve = async (x: Pending) => {
    setPMsg('');
    const { data, error } = await supabase.rpc('approve_athlete', { target: x.id });
    if (error) return setPMsg('Onaylanamadı. 0006 dosyasının çalıştırıldığından emin ol.');
    setPMsg(`${x.name} onaylandı${data ? ` · Sporcu No ${data}` : '; internet gelince gönderilecek'}`); setReload((n) => n + 1);
  };
  const reject = async (x: Pending) => {
    setPMsg('');
    const { error } = await supabase.rpc('reject_athlete', { target: x.id });
    if (error) return setPMsg('Silinemedi. Tekrar dene.');
    setPMsg(`${x.name} kaydı silindi.`); setReload((n) => n + 1);
  };
  const [q, setQ] = useState('');
  const [g, setG] = useState('Tümü');
  const [mode] = useMode();
  const ltad = useLtad(!demo);
  const [lg, setLg] = useState<Grp | null>(null);
  const info = (a: (typeof list)[number]): Info | null => (a.id ? ltad.of({ id: a.id, birth_year: a.birth_year, sex: a.sex, team_group: a.group }) : null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGroup, setNewGroup] = useState('Sporcu');
  const nextNo = Math.max(0, ...list.map((a) => a.no)) + 1; // sporcu numarası sırayla verilir

  const shown = list.filter((a) =>
    inGroup(g, a.group, mode) && (!lg || info(a)?.grp === lg) &&
    (q.trim() === '' || a.name.toLocaleLowerCase('tr-TR').includes(q.toLocaleLowerCase('tr-TR')) || String(a.no) === q.trim() || (a.team ?? '').toLocaleLowerCase('tr-TR').includes(q.trim().toLocaleLowerCase('tr-TR'))));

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
          <Sub style={{ fontSize: 14, lineHeight: 20 }}>Sporcu, uygulamanın giriş ekranındaki "Sporcu kaydı oluştur" ile kendisi kayıt olur ve KVKK onayını verir. Kayıt olunca bu sayfanın en üstünde "Onay bekleyen kayıtlar" bölümüne düşer; sen onaylayınca sporcu numarası sırayla verilir. Çok sporcun varsa aşağıdan Excel ile toplu ekleyebilirsin.</Sub>
          <Btn title="Kapat" kind="ghost" onPress={() => setAdding(false)} />
        </Card>
      )}
      {adding && !demo && <ImportAthletes onDone={() => setReload((r) => r + 1)} />}
      {adding && demo && (
        <Card>
          <Text style={{ fontFamily: F.h, fontSize: 16 }}>Yeni sporcu · No {nextNo}</Text>
          <Field label="Ad soyad" value={newName} onChangeText={setNewName} placeholder="Örn. Emir Aydın" autoFocus />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ALL_GROUPS.map((x) => <Chip key={x} text={groupLabel(x)} on={newGroup === x} onPress={() => setNewGroup(x)} />)}
          </View>
          <Sub>Sporcu numarası otomatik verilir. T.C. kimlik numarası istenmez.</Sub>
          <Row><Btn title="Ekle" onPress={add} disabled={!newName.trim()} style={{ flex: 1 }} /><Btn title="Vazgeç" kind="ghost" onPress={() => setAdding(false)} style={{ flex: 1 }} /></Row>
        </Card>
      )}
      {!demo && inbox.unread.length > 0 && (
        <Pressable accessibilityRole="link" onPress={() => router.push('/gelen-kutusu')}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: C.border2 }}>
            <Icon name="chat" size={22} color={C.green} />
            <Text style={{ flex: 1, fontFamily: F.b, fontSize: 15, color: C.text }}>{inbox.unread.length} okunmamış mesaj</Text>
            <Icon name="chevron" size={18} color={C.text4} />
          </Card>
        </Pressable>
      )}
      {!demo && <DeletionRequests />}
      {!demo && (pending.length > 0 || pMsg) && (
        <Card style={{ borderWidth: 1, borderColor: C.border2 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: F.h, fontSize: 17 }}>Onay bekleyen kayıtlar</Text>
            {pending.length > 0 && <Pill text={String(pending.length)} tone="solid" />}
          </Row>
          {pMsg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: pMsg.includes('edilemedi') || pMsg.includes('Onaylanamadı') || pMsg.includes('Silinemedi') ? C.bad : C.greenDark }}>{pMsg}</Text> : null}
          {pending.map((x) => <PendingRow key={x.id} x={x} onApprove={() => approve(x)} onReject={() => reject(x)} />)}
          {pending.length > 0 && <Sub>Onayladığında sporcu numarası verilir ve sporcu uygulamayı kullanmaya başlar. Tanımadığın kaydı sil.</Sub>}
        </Card>
      )}

      {!demo && !loading && (
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: F.h, fontSize: 17 }}>Bugün dikkat</Text>
            <Pill text={alerts.length ? `${alerts.length} sporcu` : 'Herkes iyi'} tone={alerts.length ? 'bad' : 'ok'} />
          </Row>
          {alerts.length === 0 ? (
            <Sub style={{ fontSize: 14 }}>Ağrı, düşük durum ya da ani yük artışı olan sporcu yok.</Sub>
          ) : alerts.map((a) => (
            <Pressable key={a.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/sporcu/[id]', params: { id: a.id } })}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10, borderTopWidth: 1, borderColor: C.border3, opacity: pressed ? 0.8 : 1 })}>
              <Avatar path={a.avatar} name={a.name} size={38} />
              <View style={{ flex: 1, minWidth: 0, gap: 4 }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{a.name} <Text style={{ fontFamily: F.r, color: C.text3 }}>· {groupLabel(a.group)}</Text></Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                  {a.reasons.map((r) => <Pill key={r.t} text={r.t} tone={r.bad ? 'bad' : 'warn'} />)}
                </View>
              </View>
              <Icon name="chevron" size={18} color={C.text4} />
            </Pressable>
          ))}
          {missing.length > 0 && (
            <View style={{ gap: 8, borderTopWidth: 1, borderColor: C.border3, paddingTop: 10 }}>
              <Sub style={{ fontSize: 13 }}>Bugün durum girmeyen ({missing.length}): {missing.slice(0, 8).map((x) => x.name).join(', ')}{missing.length > 8 ? '…' : ''}</Sub>
              <Row style={{ flexWrap: 'wrap' }}>
                <Btn title={`Hepsine hatırlat (${missing.length})`} kind="ghost" disabled={!!remind} style={{ minHeight: 40 }} onPress={async () => {
                  const e = await sendReminders(profile!.id, missing.map((x) => x.id), 'Bugünkü günlük durumunu henüz girmedin. 30 saniye sürüyor');
                  setRemind(e ? 'Gönderilemedi. 0009 dosyasının çalıştırıldığından emin ol.' : `${missing.length} sporcuya hatırlatma gönderildi.`);
                }} />
                {remind ? <Text style={{ fontFamily: F.s, fontSize: 13, color: remind.startsWith('Gönderilemedi') ? C.bad : C.greenDark }}>{remind}</Text> : null}
              </Row>
            </View>
          )}
        </Card>
      )}

      <Row style={{ minHeight: 50, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, paddingHorizontal: 14 }}>
        <Icon name="users" size={18} color={C.text4} />
        <TextInput value={q} onChangeText={setQ} placeholder="İsim, takım veya sporcu no ara" placeholderTextColor={C.text4} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, minHeight: 48 }} />
      </Row>
      <GroupPicker value={g} onChange={setG} people={list.map((a) => a.group)} all />
      {!demo ? <LtadFilter infos={list.filter((a) => inGroup(g, a.group, mode)).map((a) => info(a)!)} value={lg} onChange={setLg} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {shown.map((a) => (
          <Pressable key={a.id ?? a.no} accessibilityRole="button" disabled={!a.id} onPress={() => a.id && router.push({ pathname: '/sporcu/[id]', params: { id: a.id } })}
            style={({ pressed }) => ({ flexBasis: wide ? '48%' : '100%', flexGrow: 1, opacity: pressed ? 0.85 : 1 })}>
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 }}>
              <Avatar path={a.avatar} name={a.name} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{a.name}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>{[`No ${a.no}`, groupLabel(a.group), a.team, a.position !== '—' ? a.position : null].filter(Boolean).join(' · ')}</Text>
                {info(a)?.grp ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.greenDark }}>{grpLabel(info(a)!.grp)}</Text> : null}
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
