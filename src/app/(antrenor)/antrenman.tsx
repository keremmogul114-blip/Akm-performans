// Antrenman: antrenörün tek çalışma ekranı. Gün (önce sporcuların durumu, sonra o günün antrenmanı) →
// Hafta → Ay → Yıl (hazırlık / müsabaka / geçiş dönemleri).
import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { GroupPicker } from '@/components/GroupPicker';
import { Icon } from '@/components/Icon';
import { Fold } from '@/components/kit';
import { PhaseBanner } from '@/components/PhaseBanner';
import { EdAth, ProgramEditor } from '@/components/ProgramEditor';
import { SeasonPlanner } from '@/components/SeasonPlanner';
import { Btn, Card, H2, Pill, Row, Screen, Segmented, Sub } from '@/components/ui';
import { WeekNav, WeekStrip } from '@/components/Week';
import { allOf, groupsOf } from '@/data/groups';
import { sendReminders } from '@/data/messages';
import { TEAM_ENABLED, useMode } from '@/data/mode';
import { loadMatches, Match, MATCH_COLS, Program, PROGRAM_COLS } from '@/data/program';
import { KINDS, phaseOn, usePhases } from '@/data/season';
import { useStore } from '@/data/store';
import { loadRaw } from '@/data/tracking';
import { addDays, dateOf, dayShort, diffDays, keyOf, longDate, mdLabel, mondayOf, today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F, fmt } from '@/theme';

type Tab = 'gun' | 'hafta' | 'ay' | 'yil';
type Ath = EdAth & { avatar_path?: string | null; position?: string | null; team_name?: string | null };
type Well = { athlete_id: string; day: string; sleep: number; energy: number; soreness: number; stress: number; mood: number; sleep_hours: number | null };
type Club = { athlete_id: string; day: string; pain: boolean | null; note: string | null };
type Inj = { athlete_id: string; region: string; side: string | null; status: string };
type Comp = { program_id: number; athlete_id: string; rpe: number | null; minutes: number | null; day: string };
type Done = { program_id: number; athlete_id: string; day: string; item_id: string; result: string | null };

const W_KEYS: [keyof Well, string][] = [['sleep', 'Uyku'], ['energy', 'Enerji'], ['soreness', 'Ağrı'], ['stress', 'Stres'], ['mood', 'Moral']];
const SHORT = 4; // gün görünümünde ilk açılışta görünen sporcu sayısı (dikkat gerekenler üstte)
const wSum = (w: Well) => w.sleep + w.energy + w.soreness + w.stress + w.mood;
const wTone = (n: number) => (n < 13 ? C.bad : n < 17 ? '#C98A1B' : C.green);

// Haftanın verisi: sporcular, durum, ağrı, sakatlık, programlar, maçlar, tamamlamalar ve sonuçlar
function useWeek(group: string, start: string, demo: boolean) {
  const [s, setS] = useState<{
    aths: Ath[]; well: Well[]; club: Club[]; inj: Inj[]; progs: Program[]; tpls: Program[]; matches: Match[]; own: Match[]; comp: Comp[]; done: Done[];
  } | null>(null);
  const load = useCallback(async () => {
    if (demo) return setS({ aths: [], well: [], club: [], inj: [], progs: [], tpls: [], matches: [], own: [], comp: [], done: [] });
    const end = addDays(start, 6);
    const { data: a } = await supabase.from('profiles').select('id, athlete_no, full_name, avatar_path, position, team_name')
      .eq('role', 'sporcu').eq('team_group', group).not('approved_at', 'is', null).order('full_name');
    const aths = (a as Ath[]) ?? [];
    const ids = aths.map((x) => x.id);
    const orF = ids.length ? `team_group.eq."${group}",athlete_id.in.(${ids.join(',')})` : `team_group.eq."${group}"`;
    const none = { data: [] as never[] };
    const [w, c, i, p, t, m] = await Promise.all([
      ids.length ? supabase.from('wellness').select('athlete_id, day, sleep, energy, soreness, stress, mood, sleep_hours').in('athlete_id', ids).gte('day', start).lte('day', end) : none,
      ids.length ? supabase.from('club_logs').select('athlete_id, day, pain, note').in('athlete_id', ids).gte('day', start).lte('day', end) : none,
      ids.length ? supabase.from('injuries').select('athlete_id, region, side, status').in('athlete_id', ids).neq('status', 'iyilesti') : none,
      supabase.from('programs').select(PROGRAM_COLS).gte('day', start).lte('day', end).or(orF).order('created_at'),
      supabase.from('programs').select(PROGRAM_COLS).is('day', null).or(orF).order('created_at'),
      loadMatches(group, addDays(start, -7), addDays(end, 14)),
    ]);
    // Sporcuların kendi maçları (sporcunun ya da antrenörün o sporcuya girdiği): MD yalnız o sporcuya
    const own = ids.length ? ((await supabase.from('matches').select(MATCH_COLS).in('athlete_id', ids).gte('match_date', addDays(start, -7)).lte('match_date', addDays(end, 14))).data as Match[] ?? []) : [];
    const progs = (p.data as Program[]) ?? [], tpls = (t.data as Program[]) ?? [];
    const pids = [...progs, ...tpls].map((x) => x.id);
    const [pc, pd] = pids.length && ids.length ? await Promise.all([
      supabase.from('program_complete').select('program_id, athlete_id, rpe, minutes, day').in('program_id', pids).gte('day', start).lte('day', end),
      supabase.from('program_done').select('program_id, athlete_id, day, item_id, result').in('program_id', pids).in('athlete_id', ids).gte('day', start).lte('day', end),
    ]) : [none, none];
    setS({ aths, well: (w.data as Well[]) ?? [], club: (c.data as Club[]) ?? [], inj: (i.data as Inj[]) ?? [], progs, tpls, matches: m, own, comp: (pc.data as Comp[]) ?? [], done: (pd.data as Done[]) ?? [] });
  }, [group, start, demo]);
  useEffect(() => { setS(null); load(); }, [load]);
  return { s, reload: load };
}

let lastGroup = ''; // sayfalar arasında seçili grup korunur

export default function Antrenman() {
  const { demo, profile } = useStore();
  const prm = useLocalSearchParams<{ t?: Tab }>();
  const [mode] = useMode();
  const [tab, setTab] = useState<Tab>(prm.t ?? 'gun');
  const [group, setGroupRaw] = useState(lastGroup || groupsOf(mode)[0]);
  const setGroup = (g: string) => { lastGroup = g; setGroupRaw(g); };
  const [people, setPeople] = useState<string[] | undefined>(undefined);
  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('team_group').eq('role', 'sporcu').not('approved_at', 'is', null)
      .then(({ data }) => {
        const ps = ((data ?? []) as { team_group: string | null }[]).map((x) => x.team_group ?? '');
        setPeople(ps);
        // İlk açılışta en kalabalık grup seçilir
        if (!lastGroup) {
          const best = [...groupsOf(mode)].sort((x, y) => ps.filter((g) => g === y).length - ps.filter((g) => g === x).length)[0];
          if (best && ps.includes(best)) setGroupRaw(best);
        }
      });
  }, [demo, mode]);
  const [day, setDay] = useState(today());
  const start = mondayOf(day);
  const { s, reload } = useWeek(group, start, demo);
  const { list: phases } = usePhases(group);
  const matchDays = (s?.matches ?? []).map((m) => m.match_date);
  const mdOf = (k: string) => mdLabel(k, matchDays);
  const progsOn = (k: string) => {
    if (!s) return [];
    const dated = s.progs.filter((p) => p.day === k);
    if (dated.length) return dated;
    const md = mdOf(k);
    return md ? s.tpls.filter((p) => p.md_label === md) : [];
  };
  const goDay = (k: string) => { setDay(k); setTab('gun'); };

  return (
    <Screen title="Antrenman" sub="Önce sporcuların durumu, sonra antrenman · gün, hafta, ay, yıl" maxWidth={1000}>
      <GroupPicker value={group} onChange={setGroup} people={people} />
      <Btn title="+ Antrenman programı oluştur (salon)" onPress={() => router.push('/program-olustur')} />
      <Btn title="Hazır EXOS programları (9)" kind="ghost" onPress={() => router.push({ pathname: '/program-olustur', params: { m: 'sablon' } })} />
      <Segmented items={[{ k: 'gun', l: 'Gün' }, { k: 'hafta', l: 'Hafta' }, { k: 'ay', l: 'Ay' }, { k: 'yil', l: 'Yıl' }]} value={tab} onChange={(k) => setTab(k as Tab)} />
      {tab !== 'yil' && <PhaseBanner list={phases} />}
      {demo ? <Card><Sub style={{ fontSize: 14 }}>Antrenör hesabınla giriş yap.</Sub></Card>
        : tab === 'gun' ? <DayTab group={group} day={day} setDay={setDay} s={s} reload={reload} mdOf={mdOf} progsOn={progsOn} me={profile?.id} />
        : tab === 'hafta' ? <WeekTab group={group} day={day} setDay={setDay} s={s} mdOf={mdOf} progsOn={progsOn} goDay={goDay} />
        : tab === 'ay' ? <MonthTab group={group} day={day} goDay={goDay} />
        : <SeasonPlanner group={group} />}
    </Screen>
  );
}

type WeekState = ReturnType<typeof useWeek>['s'];

function DayNav({ day, setDay, s, mdOf, progsOn }: { day: string; setDay: (k: string) => void; s: WeekState; mdOf: (k: string) => string | null; progsOn: (k: string) => Program[] }) {
  const start = mondayOf(day);
  const offset = Math.round(diffDays(mondayOf(today()), start) / 7);
  return (
    <>
      <WeekNav start={start} offset={offset} setOffset={(n) => setDay(n === 0 ? today() : addDays(mondayOf(today()), n * 7))} />
      <WeekStrip start={start} sel={day} onSel={setDay} label={(k) => mdOf(k) ?? dayShort(k)}
        mark={(k) => ((s?.matches ?? []).some((m) => m.match_date === k) ? 'match' : progsOn(k).length ? 'has' : null)} />
    </>
  );
}

// ───────────────────────── GÜN ─────────────────────────
function DayTab({ group, day, setDay, s, reload, mdOf, progsOn, me }: {
  group: string; day: string; setDay: (k: string) => void; s: WeekState; reload: () => Promise<void> | void; mdOf: (k: string) => string | null; progsOn: (k: string) => Program[]; me?: string;
}) {
  const [editing, setEditing] = useState<{ p: Program | null } | null>(null);
  const [msg, setMsg] = useState('');
  const [remind, setRemind] = useState('');
  useEffect(() => { setEditing(null); setMsg(''); setRemind(''); }, [day, group]);
  const md = mdOf(day);
  const match = s?.matches.find((m) => m.match_date === day);

  const rows = useMemo(() => {
    if (!s) return [];
    return s.aths.map((a) => {
      const w = s.well.find((x) => x.athlete_id === a.id && x.day === day) ?? null;
      const club = s.club.find((x) => x.athlete_id === a.id && x.day === day && x.pain);
      const inj = s.inj.filter((x) => x.athlete_id === a.id);
      const score = w ? wSum(w) : null;
      const flag = (score != null && score < 13) || !!club || inj.length > 0;
      return { a, w, score, club, inj, flag };
    }).sort((x, y) => Number(y.flag) - Number(x.flag) || (x.score ?? 99) - (y.score ?? 99));
  }, [s, day]);
  const missing = rows.filter((r) => !r.w);
  const [allRows, setAllRows] = useState(false);
  const flags = rows.filter((r) => r.flag).length;
  const progs = progsOn(day);
  // Aynı içerik birden çok sporcuya tek tek yazıldıysa tek kartta toplanır
  const packs = useMemo(() => {
    const m = new Map<string, Program[]>();
    progs.forEach((p) => { const k = p.athlete_id ? JSON.stringify([p.title, p.target_rpe, p.items.map((e) => [e.name, e.dose])]) : `g${p.id}`; m.set(k, [...(m.get(k) ?? []), p]); });
    return [...m.values()];
  }, [progs]);

  return (
    <>
      <DayNav day={day} setDay={setDay} s={s} mdOf={mdOf} progsOn={progsOn} />
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text2 }}>{longDate(day)}{md ? ` · ${md}` : ''}{match ? ` · Maç${match.opponent ? `: ${match.opponent}` : ''}` : ''}</Text>
      {!s ? <ActivityIndicator color={C.green} /> : (
        <>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>1 · Sporcuların durumu</H2>
              <Pill text={`${rows.length - missing.length} / ${rows.length} girdi`} tone={missing.length ? 'warn' : 'ok'} />
            </Row>
            {rows.length === 0 ? <Sub style={{ fontSize: 14 }}>Bu grupta onaylı sporcu yok.</Sub> : (allRows ? rows : rows.slice(0, SHORT)).map(({ a, w, score, club, inj, flag }) => (
              <Pressable key={a.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/sporcu/[id]', params: { id: a.id } })}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, paddingTop: 10, borderTopWidth: 1, borderColor: C.border3, opacity: pressed ? 0.8 : 1 })}>
                <Avatar path={a.avatar_path} name={a.full_name} size={36} />
                <View style={{ flex: 1, gap: 3 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: flag ? C.bad : C.text }}>{a.full_name}{a.team_name ? <Text style={{ fontFamily: F.r, color: C.text3 }}>  · {a.team_name}</Text> : null}</Text>
                  {(() => {
                    const mine = (s?.own ?? []).filter((m) => m.athlete_id === a.id);
                    const amd = mdLabel(day, mine.map((m) => m.match_date));
                    if (!amd) return null;
                    const om = mine.find((m) => m.match_date === day);
                    return <Text style={{ fontFamily: F.b, fontSize: 12, color: om ? C.bad : C.greenDark }}>{om ? `Maç günü${om.opponent ? ` · ${om.opponent}` : ''}` : `${amd} · kendi maç takvimine göre`}</Text>;
                  })()}
                  {w ? (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                      {W_KEYS.map(([k, l]) => {
                        const v = w[k] as number;
                        return <Text key={k} style={{ fontFamily: F.s, fontSize: 12, color: v <= 2 ? C.bad : C.text3 }}>{l} {v}</Text>;
                      })}
                      {w.sleep_hours ? <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}>· {String(w.sleep_hours).replace('.', ',')} sa</Text> : null}
                    </View>
                  ) : <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text4 }}>Durum girmedi</Text>}
                  {club ? <Text style={{ fontFamily: F.s, fontSize: 12, color: C.bad }}>Ağrı: {club.note || 'kulüp antrenmanında ağrı bildirdi'}</Text> : null}
                  {inj.length ? <Text style={{ fontFamily: F.s, fontSize: 12, color: C.bad }}>Sakatlık: {inj.map((x) => `${x.side ? x.side + ' ' : ''}${x.region}`).join(', ')}</Text> : null}
                </View>
                {score != null && <View style={{ minWidth: 44, paddingVertical: 6, borderRadius: 10, backgroundColor: C.bg, alignItems: 'center' }}>
                  <Text style={{ fontFamily: F.h, fontSize: 17, color: wTone(score) }}>{score}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text4 }}>/25</Text>
                </View>}
              </Pressable>
            ))}
            {rows.length > SHORT ? (
              <Btn title={allRows ? 'Kısalt' : `Tümünü göster (${rows.length} sporcu${flags > SHORT ? `, ${flags} dikkat` : ''})`} kind="ghost" onPress={() => setAllRows(!allRows)} style={{ minHeight: 44 }} />
            ) : null}
            {missing.length > 0 && day === today() && me && (
              <Row style={{ flexWrap: 'wrap', borderTopWidth: 1, borderColor: C.border3, paddingTop: 10 }}>
                <Btn title={`Girmeyenlere hatırlat (${missing.length})`} kind="ghost" disabled={!!remind} style={{ minHeight: 40 }} onPress={async () => {
                  const e = await sendReminders(me, missing.map((x) => x.a.id), 'Bugünkü günlük durumunu henüz girmedin. 30 saniye sürüyor');
                  setRemind(e ? 'Gönderilemedi.' : 'Hatırlatma gönderildi.');
                }} />
                {remind ? <Sub>{remind}</Sub> : null}
              </Row>
            )}
          </Card>

          <Row style={{ justifyContent: 'space-between' }}>
            <H2>2 · Antrenman</H2>
            {!editing && <Btn title="+ Program yaz" onPress={() => { setMsg(''); setEditing({ p: null }); }} style={{ minHeight: 42 }} />}
          </Row>
          {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.greenDark }}>{msg}</Text> : null}
          {editing && <ProgramEditor key={editing.p?.id ?? day} group={group} day={day} aths={s.aths} program={editing.p}
            onDone={async (m) => { setEditing(null); setMsg(m); if (m) await reload(); }} />}
          {!editing && (
            <Pressable accessibilityRole="link" onPress={() => router.push('/fitness-yaz')}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>Salon programı (hafta hafta ağırlık ve 1RM takibi) →</Text>
            </Pressable>
          )}
          {!editing && (progs.length === 0
            ? <Card><Sub style={{ fontSize: 14 }}>{match ? 'Maç günü.' : 'Bu gün için program yok.'} "+ Program yaz" ile programı yaz ya da yapıştır.{md ? ` Her hafta ${md} gününe kendiliğinden gelmesini istersen Hafta sekmesindeki "MD programları"nı kullan.` : ''}</Sub></Card>
            : packs.map((g) => {
              const cards = g.map((p) => <CoachProgram key={p.id} p={p} day={day} s={s!} onEdit={() => { setMsg(''); setEditing({ p }); }} />);
              if (g.length === 1) return cards[0];
              const fin = g.filter((p) => s!.comp.some((c) => c.program_id === p.id && c.day === day)).length;
              return (
                <Fold key={`p${g[0].id}`} title={g[0].title} right={<Pill text={`${g.length} sporcu`} tone="run" />}
                  sub={`${g[0].items.length} hareket${g[0].target_rpe ? ` · hedef RPE ${g[0].target_rpe}` : ''} · tamamlayan ${fin}/${g.length} · ${g.map((p) => s!.aths.find((a) => a.id === p.athlete_id)?.full_name ?? 'Sporcu').join(', ')}`}>{cards}</Fold>
              );
            }))}
        </>
      )}
    </>
  );
}

function CoachProgram({ p, day, s, onEdit }: { p: Program; day: string; s: NonNullable<WeekState>; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const targets = p.athlete_id ? s.aths.filter((a) => a.id === p.athlete_id) : s.aths;
  const comp = s.comp.filter((c) => c.program_id === p.id && c.day === day);
  const done = s.done.filter((d) => d.program_id === p.id && d.day === day);
  const who = targets.filter((a) => comp.some((c) => c.athlete_id === a.id) || done.some((d) => d.athlete_id === a.id));
  const name = (id: string) => s.aths.find((a) => a.id === id)?.full_name ?? 'Sporcu';
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, gap: 2 }}>
          {p.focus ? <Text style={{ fontFamily: F.b, fontSize: 12, color: C.green }}>{p.focus}</Text> : null}
          <H2 style={{ fontSize: 18 }}>{p.title}</H2>
          <Sub>{[!p.day && p.md_label ? `${p.md_label} programı (her hafta)` : null, p.place, `${p.items.length} hareket`, p.target_rpe ? `hedef RPE ${p.target_rpe}` : null].filter(Boolean).join(' · ')}</Sub>
        </View>
        <Pill text={p.athlete_id ? name(p.athlete_id) : allOf(p.team_group)} tone={p.athlete_id ? 'run' : 'mute'} />
      </Row>
      <View style={{ gap: 4 }}>
        {p.items.slice(0, open ? 99 : 6).map((e) => (
          <Row key={e.id} style={{ gap: 8 }}>
            <Text style={{ flex: 1, fontFamily: F.m, fontSize: 14, color: C.text }}>{e.name}</Text>
            {e.dose ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text3 }}>{e.dose}</Text> : null}
          </Row>
        ))}
        {!open && p.items.length > 6 ? <Sub>+{p.items.length - 6} hareket</Sub> : null}
      </View>
      <Pressable accessibilityRole="button" onPress={() => setOpen(!open)} style={{ backgroundColor: C.bg, borderRadius: 10, padding: 10, gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text2 }}>Tamamlayan: {comp.length} / {targets.length}{who.length ? ` · sonuç giren ${new Set(done.filter((d) => d.result).map((d) => d.athlete_id)).size}` : ''}</Text>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>{open ? 'Gizle' : 'Sonuçlar'}</Text>
        </Row>
        {open && (who.length === 0 ? <Sub>Henüz kimse işaretlemedi.</Sub> : who.map((a) => {
          const c = comp.find((x) => x.athlete_id === a.id);
          const res = done.filter((d) => d.athlete_id === a.id && d.result);
          const cnt = done.filter((d) => d.athlete_id === a.id).length;
          return (
            <View key={a.id} style={{ borderTopWidth: 1, borderColor: C.border2, paddingTop: 6, gap: 2 }}>
              <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text }}>{a.full_name} <Text style={{ fontFamily: F.r, color: C.text3 }}>· {cnt}/{p.items.length} hareket{c?.rpe ? ` · RPE ${c.rpe}` : ''}{c?.minutes ? ` · ${c.minutes} dk` : ''}</Text></Text>
              {res.map((r) => <Text key={r.item_id} style={{ fontFamily: F.r, fontSize: 13, color: C.greenDark }}>{p.items.find((e) => e.id === r.item_id)?.name ?? 'Hareket'}: {r.result}</Text>)}
            </View>
          );
        }))}
      </Pressable>
      <Btn title="Düzenle" kind="ghost" onPress={onEdit} style={{ minHeight: 40 }} />
    </Card>
  );
}

const same = (a: Program, b: Program) => a.id === b.id || (!!a.athlete_id && !!b.athlete_id && a.title === b.title && a.target_rpe === b.target_rpe && a.md_label === b.md_label);

// ───────────────────────── HAFTA ─────────────────────────
function WeekTab({ group, day, setDay, s, mdOf, progsOn, goDay }: {
  group: string; day: string; setDay: (k: string) => void; s: WeekState; mdOf: (k: string) => string | null; progsOn: (k: string) => Program[]; goDay: (k: string) => void;
}) {
  const start = mondayOf(day);
  const offset = Math.round(diffDays(mondayOf(today()), start) / 7);
  return (
    <>
      <WeekNav start={start} offset={offset} setOffset={(n) => setDay(n === 0 ? today() : addDays(mondayOf(today()), n * 7))} />
      {!s ? <ActivityIndicator color={C.green} /> : (
        <Card style={{ gap: 0, paddingVertical: 6 }}>
          {Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((k, i) => {
            const ps = progsOn(k);
            const m = s.matches.find((x) => x.match_date === k);
            const ownM = s.own.filter((x) => x.match_date === k).map((x) => s.aths.find((a) => a.id === x.athlete_id)?.full_name).filter(Boolean);
            const ws = s.well.filter((w) => w.day === k);
            const avg = ws.length ? Math.round(ws.reduce((a, w) => a + wSum(w), 0) / ws.length) : null;
            const comp = s.comp.filter((c) => c.day === k && ps.some((p) => p.id === c.program_id));
            return (
              <Pressable key={k} accessibilityRole="button" onPress={() => goDay(k)}
                style={({ pressed }) => ({ flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: C.border3, opacity: pressed ? 0.7 : 1, backgroundColor: k === today() ? C.greenLight : undefined, borderRadius: 8, paddingHorizontal: 6 })}>
                <View style={{ width: 54, alignItems: 'center' }}>
                  <Text style={{ fontFamily: F.b, fontSize: 11, color: m ? C.bad : C.text3 }}>{mdOf(k) ?? dayShort(k)}</Text>
                  <Text style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>{dateOf(k).getDate()}</Text>
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  {m ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>Maç{m.opponent ? ` · ${m.opponent}` : ''}</Text> : null}
                  {ownM.length ? <Text style={{ fontFamily: F.b, fontSize: 13, color: C.bad }}>Maçı var: {ownM.join(', ')}</Text> : null}
                  {ps.length ? ps.filter((p, i) => ps.findIndex((x) => same(x, p)) === i).map((p) => <Text key={p.id} style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>{p.title}{ps.filter((x) => same(x, p)).length > 1 ? <Text style={{ color: C.text3 }}> · {ps.filter((x) => same(x, p)).length} sporcu</Text> : null}{p.target_rpe ? <Text style={{ color: C.text3 }}> · RPE {p.target_rpe}</Text> : null}{!p.day ? <Text style={{ color: C.text4 }}> · {p.md_label}</Text> : null}</Text>)
                    : !m ? <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text4 }}>Program yok</Text> : null}
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>
                    {[ws.length ? `durum ${ws.length}/${s.aths.length}` : null, comp.length ? `tamamlayan ${comp.length}` : null].filter(Boolean).join(' · ')}
                  </Text>
                </View>
                {avg != null && <Text style={{ fontFamily: F.h, fontSize: 16, color: wTone(avg) }}>{avg}</Text>}
                <Icon name="chevron" size={16} color={C.text4} />
              </Pressable>
            );
          })}
        </Card>
      )}
      {TEAM_ENABLED && <Card>
        <H2>Her hafta tekrar eden</H2>
        <Sub style={{ fontSize: 14, lineHeight: 20 }}>MD programlarını bir kez yazarsan maç tarihine göre her hafta kendiliğinden gelir. Haftalık döngü MD günlerinin içeriğini belirler.</Sub>
        <Row style={{ flexWrap: 'wrap' }}>
          <Btn title="MD programları" kind="ghost" onPress={() => router.push({ pathname: '/program-yaz', params: { g: group, md: 'MD-1' } })} style={{ minHeight: 42 }} />
          <Btn title="Haftalık döngü" kind="ghost" onPress={() => router.push('/dongu')} style={{ minHeight: 42 }} />
          <Btn title="Maç takvimi" kind="ghost" onPress={() => router.push('/takvim')} style={{ minHeight: 42 }} />
        </Row>
      </Card>}
    </>
  );
}

// ───────────────────────── AY ─────────────────────────
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function MonthTab({ group, day, goDay }: { group: string; day: string; goDay: (k: string) => void }) {
  const [ym, setYm] = useState(day.slice(0, 7));
  const first = `${ym}-01`;
  const d0 = dateOf(first);
  const last = keyOf(new Date(d0.getFullYear(), d0.getMonth() + 1, 0));
  const gridStart = mondayOf(first);
  const weeks = Math.ceil((diffDays(gridStart, last) + 1) / 7);
  const { list: phases } = usePhases(group);
  const [data, setData] = useState<{ progs: Program[]; tpls: Program[]; matches: Match[]; own: Match[]; load: Map<string, number>; n: number } | null>(null);

  useEffect(() => {
    let off = false;
    setData(null);
    (async () => {
      const end = addDays(gridStart, weeks * 7 - 1);
      const { data: a } = await supabase.from('profiles').select('id').eq('role', 'sporcu').eq('team_group', group).not('approved_at', 'is', null);
      const ids = ((a ?? []) as { id: string }[]).map((x) => x.id);
      const orF = ids.length ? `team_group.eq."${group}",athlete_id.in.(${ids.join(',')})` : `team_group.eq."${group}"`;
      const [p, t, m, raw] = await Promise.all([
        supabase.from('programs').select(PROGRAM_COLS).gte('day', gridStart).lte('day', end).or(orF),
        supabase.from('programs').select(PROGRAM_COLS).is('day', null).or(orF),
        loadMatches(group, addDays(gridStart, -7), addDays(end, 14)),
        loadRaw(ids, gridStart, end),
      ]);
      const own = ids.length ? ((await supabase.from('matches').select('athlete_id, match_date').in('athlete_id', ids).gte('match_date', gridStart).lte('match_date', end)).data as Match[] ?? []) : [];
      // Haftalık yük (sporcu başına ortalama): kulüp antrenmanı + AKM programları
      const load = new Map<string, number>();
      for (const c of raw.club) { const w = mondayOf(c.day); load.set(w, (load.get(w) ?? 0) + (c.load_au ?? 0)); }
      for (const x of raw.prog) { const w = mondayOf(x.day); load.set(w, (load.get(w) ?? 0) + (x.rpe ?? 0) * x.min); }
      if (!off) setData({ progs: (p.data as Program[]) ?? [], tpls: (t.data as Program[]) ?? [], matches: m, own, load, n: ids.length });
    })();
    return () => { off = true; };
  }, [group, gridStart, weeks]);

  const shift = (n: number) => { const d = dateOf(first); d.setMonth(d.getMonth() + n, 1); setYm(keyOf(d).slice(0, 7)); };
  const matchDays = (data?.matches ?? []).map((x) => x.match_date);
  const hasProg = (k: string) => !!data && (data.progs.some((p) => p.day === k) || (!!mdLabel(k, matchDays) && data.tpls.some((p) => p.md_label === mdLabel(k, matchDays))));

  return (
    <>
      <Row style={{ justifyContent: 'space-between' }}>
        <Btn title="‹" kind="ghost" onPress={() => shift(-1)} style={{ minHeight: 40, width: 48, paddingHorizontal: 0 }} />
        <Text style={{ fontFamily: F.h, fontSize: 18, color: C.text }}>{AYLAR[d0.getMonth()]} {d0.getFullYear()}</Text>
        <Btn title="›" kind="ghost" onPress={() => shift(1)} style={{ minHeight: 40, width: 48, paddingHorizontal: 0 }} />
      </Row>
      {!data ? <ActivityIndicator color={C.green} /> : (
        <Card style={{ gap: 4, padding: 10 }}>
          <View style={{ flexDirection: 'row' }}>
            {['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map((x) => <Text key={x} style={{ flex: 1, textAlign: 'center', fontFamily: F.b, fontSize: 11, color: C.text3 }}>{x}</Text>)}
            <Text style={{ width: 64, textAlign: 'right', fontFamily: F.b, fontSize: 11, color: C.text3 }}>Yük/sp.</Text>
          </View>
          {Array.from({ length: weeks }, (_, w) => {
            const ws = addDays(gridStart, w * 7);
            const ph = phaseOn(phases, addDays(ws, 3));
            const per = data.n ? Math.round((data.load.get(ws) ?? 0) / data.n) : 0;
            const tgt = ph?.load_target ?? null;
            return (
              <View key={ws} style={{ flexDirection: 'row', alignItems: 'stretch' }}>
                {Array.from({ length: 7 }, (_, i) => addDays(ws, i)).map((k) => {
                  const inM = k.slice(0, 7) === ym;
                  const p = phaseOn(phases, k);
                  const isM = matchDays.includes(k);
                  return (
                    <Pressable key={k} accessibilityRole="button" accessibilityLabel={longDate(k)} onPress={() => goDay(k)}
                      style={{ flex: 1, margin: 2, minHeight: 52, borderRadius: 8, borderTopWidth: 4, borderTopColor: p ? KINDS[p.kind].c : 'transparent',
                        backgroundColor: isM ? C.black : k === today() ? C.greenLight : inM ? C.bg : 'transparent', alignItems: 'center', paddingTop: 4, gap: 2, opacity: inM ? 1 : 0.4 }}>
                      <Text style={{ fontFamily: F.b, fontSize: 13, color: isM ? C.white : C.text }}>{dateOf(k).getDate()}</Text>
                      {isM ? <Text style={{ fontFamily: F.b, fontSize: 11, color: C.emerald }}>Maç</Text>
                        : data.own.some((x) => x.match_date === k) ? <Text style={{ fontFamily: F.b, fontSize: 11, color: C.bad }}>{data.own.filter((x) => x.match_date === k).length} maç</Text>
                        : hasProg(k) ? <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.green }} /> : null}
                    </Pressable>
                  );
                })}
                <View style={{ width: 64, justifyContent: 'center', alignItems: 'flex-end' }}>
                  <Text style={{ fontFamily: F.b, fontSize: 12, color: tgt && per > tgt * 1.15 ? C.bad : C.text }}>{per ? fmt(per) : '—'}</Text>
                  {tgt ? <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text4 }}>hedef {fmt(tgt)}</Text> : null}
                </View>
              </View>
            );
          })}
          <Row style={{ flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
            {(Object.keys(KINDS) as (keyof typeof KINDS)[]).map((k) => <Row key={k} style={{ gap: 4 }}><View style={{ width: 10, height: 4, borderRadius: 2, backgroundColor: KINDS[k].c }} /><Sub>{KINDS[k].l}</Sub></Row>)}
            <Row style={{ gap: 4 }}><View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: C.green }} /><Sub>Program</Sub></Row>
          </Row>
          <Sub>Bir güne dokununca o günün durumu ve antrenmanı açılır. Yük = dakika × RPE, sporcu başına haftalık ortalama.</Sub>
        </Card>
      )}
      <Btn title="Ayrıntılı takip ve Excel" kind="ghost" onPress={() => router.push('/takip')} />
    </>
  );
}
