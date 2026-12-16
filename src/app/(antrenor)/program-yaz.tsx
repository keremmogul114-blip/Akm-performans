// Antrenör: gruba ya da tek sporcuya günlük program yazar, kimlerin tamamladığını görür.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { Btn, Card, Chip, Field, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { WeekNav, WeekStrip } from '@/components/Week';
import { GROUPS, loadMatches, Match, newItemId, PItem, Program, PROGRAM_COLS } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, dayShort, longDate, mdLabel, mondayOf, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type Ath = { id: string; athlete_no: number | null; full_name: string };
type Draft = { id?: number; who: string; date: string; title: string; focus: string; place: string; rpe: string; note: string; items: PItem[] };

const emptyItem = (): PItem => ({ id: newItemId(), name: '', target: '', dose: '' });

export default function ProgramYaz() {
  const { demo } = useStore();
  const [group, setGroup] = useState('U17');
  const [offset, setOffset] = useState(0);
  const start = addDays(mondayOf(today()), offset * 7);
  const [sel, setSel] = useState(today());
  useEffect(() => { setSel(offset === 0 ? today() : start); }, [offset]); // eslint-disable-line react-hooks/exhaustive-deps

  const [aths, setAths] = useState<Ath[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [matches, setMatches] = useState<Match[]>([]);
  const [completes, setCompletes] = useState<{ program_id: number; athlete_id: string; rpe: number | null }[]>([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (demo) { setLoading(false); return; }
    setLoading(true);
    const end = addDays(start, 6);
    const { data: a } = await supabase.from('profiles').select('id, athlete_no, full_name').eq('role', 'sporcu').eq('team_group', group).order('athlete_no');
    const list = (a as Ath[]) ?? [];
    const ids = list.map((x) => x.id);
    const orFilter = ids.length ? `team_group.eq."${group}",athlete_id.in.(${ids.join(',')})` : `team_group.eq."${group}"`;
    const [{ data: p }, m] = await Promise.all([
      supabase.from('programs').select(PROGRAM_COLS).gte('day', start).lte('day', end).or(orFilter).order('created_at'),
      loadMatches(group, addDays(start, -7), addDays(end, 14)),
    ]);
    const progs = (p as Program[]) ?? [];
    const { data: c } = progs.length
      ? await supabase.from('program_complete').select('program_id, athlete_id, rpe').in('program_id', progs.map((x) => x.id))
      : { data: [] };
    setAths(list); setPrograms(progs); setMatches(m); setCompletes(c ?? []); setLoading(false);
  }, [demo, group, start]);
  useEffect(() => { load(); }, [load]);

  const matchDays = matches.map((m) => m.match_date);
  const dayPrograms = programs.filter((p) => p.day === sel);
  const nameOf = (id: string | null) => aths.find((a) => a.id === id)?.full_name ?? 'Sporcu';

  const startNew = () => {
    setMsg('');
    setDraft({ who: 'grup', date: trDate(sel), title: '', focus: mdLabel(sel, matchDays) ?? '', place: '', rpe: '', note: '', items: [emptyItem()] });
  };
  const edit = (p: Program) => {
    setMsg('');
    setDraft({
      id: p.id, who: p.athlete_id ?? 'grup', date: trDate(p.day), title: p.title, focus: p.focus ?? '', place: p.place ?? '',
      rpe: p.target_rpe ? String(p.target_rpe) : '', note: p.note ?? '', items: p.items.length ? p.items : [emptyItem()],
    });
  };

  const save = async (asCopy = false) => {
    if (!draft) return;
    const day = parseTr(draft.date);
    if (!draft.title.trim()) return setMsg('Programa bir başlık yaz.');
    if (!day) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.');
    const rpe = draft.rpe.trim() ? parseInt(draft.rpe, 10) : null;
    if (rpe != null && !(rpe >= 1 && rpe <= 10)) return setMsg('Hedef zorluk 1 ile 10 arasında olmalı.');
    const items = draft.items.filter((e) => e.name?.trim()).map((e) => ({ id: e.id, name: e.name.trim(), target: e.target?.trim() || undefined, dose: e.dose?.trim() || undefined }));
    const row = {
      day, title: draft.title.trim(), focus: draft.focus.trim() || null, place: draft.place.trim() || null, target_rpe: rpe, note: draft.note.trim() || null, items,
      team_group: draft.who === 'grup' ? group : null, athlete_id: draft.who === 'grup' ? null : draft.who, updated_at: new Date().toISOString(),
    };
    setBusy(true);
    const { error } = draft.id && !asCopy
      ? await supabase.from('programs').update(row).eq('id', draft.id)
      : await supabase.from('programs').insert(row);
    setBusy(false);
    if (error) return setMsg('Kaydedilemedi. İnternet bağlantını kontrol et; sorun sürerse 0003 dosyasının çalıştırıldığından emin ol.');
    setDraft(null);
    setMsg(asCopy ? `Kopyalandı · ${trDate(day)}` : 'Program kaydedildi. Sporcular hemen görür.');
    await load();
  };

  const remove = async (id: number) => {
    const { error } = await supabase.from('programs').delete().eq('id', id);
    if (error) return setMsg('Silinemedi. Tekrar dene.');
    setDraft(null); setMsg('Program silindi.'); await load();
  };

  const setItem = (i: number, patch: Partial<PItem>) => draft && setDraft({ ...draft, items: draft.items.map((e, k) => (k === i ? { ...e, ...patch } : e)) });
  const move = (i: number, d: number) => {
    if (!draft) return;
    const j = i + d;
    if (j < 0 || j >= draft.items.length) return;
    const items = [...draft.items];
    [items[i], items[j]] = [items[j], items[i]];
    setDraft({ ...draft, items });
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
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GROUPS.map((g) => <Chip key={g} text={g} on={group === g} onPress={() => { setGroup(g); setDraft(null); }} />)}
      </View>
      <WeekNav start={start} offset={offset} setOffset={setOffset} />
      <WeekStrip start={start} sel={sel} onSel={(k) => { setSel(k); setDraft(null); setMsg(''); }}
        label={(k) => mdLabel(k, matchDays) ?? dayShort(k)}
        mark={(k) => (matchDays.includes(k) ? 'match' : programs.some((p) => p.day === k) ? 'has' : null)} />
      <Row style={{ justifyContent: 'space-between' }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3, flex: 1 }}>{longDate(sel)}{mdLabel(sel, matchDays) ? ` · ${mdLabel(sel, matchDays)}` : ''}</Text>
        {!draft && <Btn title="+ Program ekle" onPress={startNew} style={{ minHeight: 42 }} />}
      </Row>
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.includes('edilemedi') || msg.includes('yaz') || msg.includes('olmalı') || msg.includes('Silinemedi') ? C.bad : C.greenDark }}>{msg}</Text> : null}

      {draft && (
        <Card>
          <H2>{draft.id ? 'Programı düzenle' : 'Yeni program'}</H2>
          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>KİME</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip text={`Tüm ${group}`} on={draft.who === 'grup'} onPress={() => setDraft({ ...draft, who: 'grup' })} />
            {aths.map((a) => <Chip key={a.id} text={`${a.athlete_no ?? ''} · ${a.full_name}`} on={draft.who === a.id} onPress={() => setDraft({ ...draft, who: a.id })} />)}
          </View>
          {aths.length === 0 && <Sub>Bu grupta kayıtlı sporcu yok; program gruba yazılır, sporcular kayıt olunca görür.</Sub>}
          <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <View style={{ flexBasis: 220, flexGrow: 2 }}><Field label="Başlık" value={draft.title} onChangeText={(t) => setDraft({ ...draft, title: t })} placeholder="Alt vücut kuvvet + güç" /></View>
            <View style={{ flexBasis: 140, flexGrow: 1 }}><Field label="Tarih" value={draft.date} onChangeText={(t) => setDraft({ ...draft, date: t })} placeholder="GG.AA.YYYY" /></View>
          </Row>
          <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <View style={{ flexBasis: 160, flexGrow: 1 }}><Field label="Odak" value={draft.focus} onChangeText={(t) => setDraft({ ...draft, focus: t })} placeholder="MD-3 · Kuvvet + Güç" /></View>
            <View style={{ flexBasis: 160, flexGrow: 1 }}><Field label="Yer / süre" value={draft.place} onChangeText={(t) => setDraft({ ...draft, place: t })} placeholder="Salon · 75 dk" /></View>
            <View style={{ flexBasis: 110, flexGrow: 0 }}><Field label="Hedef RPE" value={draft.rpe} onChangeText={(t) => setDraft({ ...draft, rpe: t.replace(/\D/g, '') })} placeholder="1–10" keyboardType="number-pad" maxLength={2} /></View>
          </Row>

          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>HAREKETLER</Text>
          {draft.items.map((e, i) => (
            <View key={e.id} style={{ borderWidth: 1, borderColor: C.border2, borderRadius: 14, padding: 10, gap: 8 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>{i + 1}.</Text>
                <Row style={{ gap: 14 }}>
                  <Pressable accessibilityRole="button" accessibilityLabel="Yukarı taşı" onPress={() => move(i, -1)} hitSlop={8}><Text style={{ fontFamily: F.b, fontSize: 16, color: i ? C.text2 : C.border }}>↑</Text></Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel="Aşağı taşı" onPress={() => move(i, 1)} hitSlop={8}><Text style={{ fontFamily: F.b, fontSize: 16, color: i < draft.items.length - 1 ? C.text2 : C.border }}>↓</Text></Pressable>
                  <Pressable accessibilityRole="button" accessibilityLabel="Hareketi sil" onPress={() => setDraft({ ...draft, items: draft.items.filter((_, k) => k !== i) })} hitSlop={8}><Text style={{ fontFamily: F.b, fontSize: 18, color: C.bad }}>×</Text></Pressable>
                </Row>
              </Row>
              <Field value={e.name} onChangeText={(t) => setItem(i, { name: t })} placeholder="Hareket · ör. Barbell Front Squat" />
              <Row style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
                <View style={{ flexBasis: 150, flexGrow: 1 }}><Field value={e.dose ?? ''} onChangeText={(t) => setItem(i, { dose: t })} placeholder="Doz · 4 × 5 · 70 kg" /></View>
                <View style={{ flexBasis: 150, flexGrow: 1 }}><Field value={e.target ?? ''} onChangeText={(t) => setItem(i, { target: t })} placeholder="Hedef · Quadriceps" /></View>
              </Row>
            </View>
          ))}
          <Btn title="+ Hareket ekle" kind="ghost" onPress={() => setDraft({ ...draft, items: [...draft.items, emptyItem()] })} />
          <Field label="Sporcuya not" value={draft.note} onChangeText={(t) => setDraft({ ...draft, note: t })} placeholder="Ör. Isınmada hamstring esnetmelerini atlama." multiline style={{ minHeight: 80, paddingTop: 12, textAlignVertical: 'top' }} />
          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet'} onPress={() => save()} disabled={busy} style={{ flexGrow: 1 }} />
            {draft.id ? <Btn title="Kopya olarak kaydet" kind="ghost" onPress={() => save(true)} disabled={busy} style={{ flexGrow: 1 }} /> : null}
            <Btn title="Vazgeç" kind="ghost" onPress={() => setDraft(null)} style={{ flexGrow: 1 }} />
          </Row>
          {draft.id ? <Sub>Başka bir güne aynı programı vermek için tarihi değiştirip "Kopya olarak kaydet"e bas.</Sub> : null}
          {draft.id ? (
            <Pressable accessibilityRole="button" onPress={() => remove(draft.id!)} style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Programı sil</Text>
            </Pressable>
          ) : null}
        </Card>
      )}

      {loading ? <ActivityIndicator color={C.green} /> : !draft && dayPrograms.length === 0 ? (
        <Card><Sub style={{ fontSize: 14 }}>{matchDays.includes(sel) ? 'Bu gün maç günü. İstersen yine de program ekleyebilirsin.' : 'Bu gün için program yok.'}</Sub></Card>
      ) : !draft && dayPrograms.map((p) => {
        const targets = p.athlete_id ? aths.filter((a) => a.id === p.athlete_id) : aths;
        const doneBy = completes.filter((c) => c.program_id === p.id && targets.some((t) => t.id === c.athlete_id));
        return (
          <Pressable key={p.id} accessibilityRole="button" onPress={() => edit(p)}>
            <Card>
              <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <View style={{ flex: 1, gap: 2 }}>
                  {p.focus ? <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.8, color: C.green }}>{p.focus.toLocaleUpperCase('tr-TR')}</Text> : null}
                  <H2 style={{ fontSize: 18 }}>{p.title}</H2>
                  <Sub>{[p.place, `${p.items.length} hareket`, p.target_rpe ? `hedef RPE ${p.target_rpe}` : null].filter(Boolean).join(' · ')}</Sub>
                </View>
                <Pill text={p.athlete_id ? nameOf(p.athlete_id) : `Tüm ${p.team_group}`} tone={p.athlete_id ? 'run' : 'mute'} />
              </Row>
              <View style={{ backgroundColor: C.bg, borderRadius: 12, padding: 10, gap: 4 }}>
                <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text2 }}>Tamamlayan: {doneBy.length} / {targets.length}</Text>
                {doneBy.length > 0 && <Sub>{doneBy.map((c) => `${nameOf(c.athlete_id)}${c.rpe ? ` (${c.rpe})` : ''}`).join(' · ')}</Sub>}
              </View>
              <Sub>Düzenlemek için dokun</Sub>
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}
