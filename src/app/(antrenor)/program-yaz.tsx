// Antrenör: gruba ya da tek sporcuya günlük program yazar, kimlerin tamamladığını görür.
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { GroupPicker } from '@/components/GroupPicker';
import { ProgramEditor } from '@/components/ProgramEditor';
import { Btn, Card, Chip, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { WeekNav, WeekStrip } from '@/components/Week';
import { allOf, groupLabel } from '@/data/groups';
import { loadMatches, Match, MD_LABELS, Program, PROGRAM_COLS } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, dayShort, diffDays, longDate, mdLabel, mondayOf, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type Ath = { id: string; athlete_no: number | null; full_name: string };
type Draft = { program: Program | null; md: string | null };

export default function ProgramYaz() {
  const { demo } = useStore();
  const prm = useLocalSearchParams<{ g?: string; d?: string; md?: string }>();
  const [group, setGroup] = useState(prm.g || 'Sporcu');
  const [offset, setOffset] = useState(prm.d ? Math.round(diffDays(mondayOf(today()), mondayOf(prm.d)) / 7) : 0);
  const start = addDays(mondayOf(today()), offset * 7);
  const [sel, setSel] = useState(prm.d || today());
  const first = useState({ v: true })[0];
  useEffect(() => { if (first.v) { first.v = false; return; } setSel(offset === 0 ? today() : start); }, [offset]); // eslint-disable-line react-hooks/exhaustive-deps

  const [aths, setAths] = useState<Ath[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [templates, setTemplates] = useState<Program[]>([]);
  const [completes, setCompletes] = useState<{ program_id: number; athlete_id: string; rpe: number | null; day: string }[]>([]);
  const [mode, setMode] = useState<'tarih' | 'sablon'>(prm.md ? 'sablon' : 'tarih');
  const [selMd, setSelMd] = useState(prm.md || 'MD-1');
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    if (demo) { setLoading(false); return; }
    setLoading(true);
    const end = addDays(start, 6);
    const { data: a } = await supabase.from('profiles').select('id, athlete_no, full_name').eq('role', 'sporcu').eq('team_group', group).order('athlete_no');
    const list = (a as Ath[]) ?? [];
    const ids = list.map((x) => x.id);
    const orFilter = ids.length ? `team_group.eq."${group}",athlete_id.in.(${ids.join(',')})` : `team_group.eq."${group}"`;
    const [{ data: p }, { data: tp }, m] = await Promise.all([
      supabase.from('programs').select(PROGRAM_COLS).gte('day', start).lte('day', end).or(orFilter).order('created_at'),
      supabase.from('programs').select(PROGRAM_COLS).is('day', null).or(orFilter).order('created_at'),
      loadMatches(group, addDays(start, -7), addDays(end, 14)),
    ]);
    const progs = (p as Program[]) ?? [];
    const tpls = (tp as Program[]) ?? [];
    const allIds = [...progs, ...tpls].map((x) => x.id);
    const { data: c } = allIds.length
      ? await supabase.from('program_complete').select('program_id, athlete_id, rpe, day').in('program_id', allIds).gte('day', start).lte('day', end)
      : { data: [] };
    setAths(list); setPrograms(progs); setTemplates(tpls); setMatches(m); setCompletes(c ?? []); setLoading(false);
  }, [demo, group, start]);
  useEffect(() => { load(); }, [load]);

  const matchDays = matches.map((m) => m.match_date);
  const dayPrograms = programs.filter((p) => p.day === sel);
  const selDayMd = mdLabel(sel, matchDays);
  const dayTemplates = selDayMd ? templates.filter((t) => t.md_label === selDayMd && !t.athlete_id) : [];
  const mdTemplates = templates.filter((t) => t.md_label === selMd);
  const nameOf = (id: string | null) => aths.find((a) => a.id === id)?.full_name ?? 'Sporcu';

  const startNew = () => { setMsg(''); setDraft({ program: null, md: mode === 'sablon' ? selMd : null }); };
  const edit = (p: Program) => { setMsg(''); setDraft({ program: p, md: p.day ? null : p.md_label }); };
  const done = async (m: string) => { setDraft(null); setMsg(m); if (m) await load(); };

  // Program kartı. week: şablonun bu haftaki tamamlanma sayısı; değilse seçili günün tamamlanması
  const ProgCard = ({ p, week }: { p: Program; week?: boolean }) => {
    const targets = p.athlete_id ? aths.filter((a) => a.id === p.athlete_id) : aths;
    const doneBy = completes.filter((c) => c.program_id === p.id && (week || c.day === sel) && targets.some((t) => t.id === c.athlete_id));
    return (
      <Pressable accessibilityRole="button" onPress={() => edit(p)}>
        <Card>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <View style={{ flex: 1, gap: 2 }}>
              {p.focus ? <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.8, color: C.green }}>{p.focus.toLocaleUpperCase('tr-TR')}</Text> : null}
              <H2 style={{ fontSize: 18 }}>{p.title}</H2>
              <Sub>{[!p.day && p.md_label ? `${p.md_label} programı` : null, p.place, `${p.items.length} hareket`, p.target_rpe ? `hedef RPE ${p.target_rpe}` : null].filter(Boolean).join(' · ')}</Sub>
            </View>
            <Pill text={p.athlete_id ? nameOf(p.athlete_id) : allOf(p.team_group)} tone={p.athlete_id ? 'run' : 'mute'} />
          </Row>
          <View style={{ backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 4 }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text2 }}>{week ? 'Bu hafta tamamlama' : 'Tamamlayan'}: {doneBy.length}{week ? '' : ` / ${targets.length}`}</Text>
            {doneBy.length > 0 && <Sub>{doneBy.map((c) => `${nameOf(c.athlete_id)}${week ? ` ${trDate(c.day).slice(0, 5)}` : ''}${c.rpe ? ` (${c.rpe})` : ''}`).join(' · ')}</Sub>}
          </View>
          <Sub>Düzenlemek için dokun</Sub>
        </Card>
      </Pressable>
    );
  };

  if (demo) {
    return (
      <Screen title="Program yaz" sub="Örnek modda program yazılamaz">
        <Card><Sub style={{ fontSize: 14, lineHeight: 20 }}>Program yazmak için kendi antrenör hesabınla giriş yap. Örnek modda sporcu tarafındaki "Program" ekranından görünümü inceleyebilirsin.</Sub></Card>
      </Screen>
    );
  }

  return (
    <Screen title="Program yaz" sub="Gruba ya da tek sporcuya günlük program" maxWidth={900}>
      <GroupPicker value={group} onChange={(g) => { setGroup(g); setDraft(null); }} />
      <Row style={{ flexWrap: 'wrap' }}>
        <Chip text="Tarihe göre" on={mode === 'tarih'} onPress={() => { setMode('tarih'); setDraft(null); setMsg(''); }} />
        <Chip text="MD programları (otomatik)" on={mode === 'sablon'} onPress={() => { setMode('sablon'); setDraft(null); setMsg(''); }} />
      </Row>
      {mode === 'tarih' ? (
        <>
          <WeekNav start={start} offset={offset} setOffset={setOffset} />
          <WeekStrip start={start} sel={sel} onSel={(k) => { setSel(k); setDraft(null); setMsg(''); }}
            label={(k) => mdLabel(k, matchDays) ?? dayShort(k)}
            mark={(k) => (matchDays.includes(k) ? 'match' : programs.some((p) => p.day === k) || templates.some((t) => !t.athlete_id && t.md_label === mdLabel(k, matchDays)) ? 'has' : null)} />
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3, flex: 1 }}>{longDate(sel)}{selDayMd ? ` · ${selDayMd}` : ''}</Text>
            {!draft && <Btn title="+ Program ekle" onPress={startNew} style={{ minHeight: 42 }} />}
          </Row>
        </>
      ) : (
        <>
          <View style={{ backgroundColor: C.greenLight, borderRadius: 14, padding: 12 }}>
            <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.greenDark }}>
              Her MD günü için programı bir kez yaz. Sporcu kendi maçını ya da sen takım maçını girdiğinde, o güne denk gelen program kendiliğinden gösterilir. O tarihe ayrıca program yazarsan tarihli program öncelikli olur.
            </Text>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {MD_LABELS.map((l) => (
              <Chip key={l} text={`${l}${templates.some((t) => t.md_label === l) ? ' •' : ''}`} on={selMd === l} onPress={() => { setSelMd(l); setDraft(null); setMsg(''); }} />
            ))}
          </View>
          <Row style={{ justifyContent: 'space-between' }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3, flex: 1 }}>{selMd} · {groupLabel(group)}</Text>
            {!draft && <Btn title={`+ ${selMd} programı`} onPress={startNew} style={{ minHeight: 42 }} />}
          </Row>
        </>
      )}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.greenDark }}>{msg}</Text> : null}

      {draft && <ProgramEditor key={draft.program?.id ?? `${sel}${draft.md}`} group={group} day={sel} md={draft.md} aths={aths} program={draft.program} onDone={done} />}

      {loading ? <ActivityIndicator color={C.green} /> : draft ? null : mode === 'sablon' ? (
        mdTemplates.length === 0
          ? <Card><Sub style={{ fontSize: 14 }}>{selMd} için program yok. "+ {selMd} programı" ile ekle.</Sub></Card>
          : mdTemplates.map((p) => <ProgCard key={p.id} p={p} week />)
      ) : dayPrograms.length > 0 ? dayPrograms.map((p) => <ProgCard key={p.id} p={p} />) : dayTemplates.length > 0 ? (
        <>
          <Sub style={{ fontSize: 13 }}>Bu gün için tarihli program yok; {group} sporcularına {selDayMd} programı kendiliğinden gösteriliyor:</Sub>
          {dayTemplates.map((p) => <ProgCard key={p.id} p={p} />)}
        </>
      ) : (
        <Card><Sub style={{ fontSize: 14 }}>{matchDays.includes(sel) ? 'Bu gün maç günü. İstersen yine de program ekleyebilirsin.' : 'Bu gün için program yok.'}{selDayMd ? ` "MD programları" bölümünden ${selDayMd} için bir kez program yazarsan her hafta kendiliğinden gelir.` : ''}</Sub></Card>
      )}
    </Screen>
  );
}
