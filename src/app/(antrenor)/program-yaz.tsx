// Antrenör: gruba ya da tek sporcuya günlük program yazar, kimlerin tamamladığını görür.
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { GroupPicker } from '@/components/GroupPicker';
import { Btn, Card, Chip, Field, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { WeekNav, WeekStrip } from '@/components/Week';
import { ProgramLibrary } from '@/components/ProgramLibrary';
import { findEx, suggest, useLibrary } from '@/data/library';
import { allOf, groupLabel } from '@/data/groups';
import { GROUPS, loadMatches, Match, MD_LABELS, newItemId, PItem, Program, PROGRAM_COLS } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, dayShort, longDate, mdLabel, mondayOf, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type Ath = { id: string; athlete_no: number | null; full_name: string };
type Draft = { id?: number; md: string | null; who: string; date: string; title: string; focus: string; place: string; rpe: string; note: string; items: PItem[] };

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
  const [templates, setTemplates] = useState<Program[]>([]);
  const [completes, setCompletes] = useState<{ program_id: number; athlete_id: string; rpe: number | null; day: string }[]>([]);
  const [mode, setMode] = useState<'tarih' | 'sablon'>('tarih');
  const [selMd, setSelMd] = useState('MD-1');
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const { list: lib } = useLibrary();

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

  const startNew = () => {
    setMsg('');
    const md = mode === 'sablon' ? selMd : null;
    setDraft({ md, who: 'grup', date: trDate(sel), title: '', focus: md ?? mdLabel(sel, matchDays) ?? '', place: '', rpe: '', note: '', items: [emptyItem()] });
  };
  const edit = (p: Program) => {
    setMsg('');
    setDraft({
      id: p.id, md: p.day ? null : p.md_label, who: p.athlete_id ?? 'grup', date: p.day ? trDate(p.day) : trDate(sel), title: p.title, focus: p.focus ?? '', place: p.place ?? '',
      rpe: p.target_rpe ? String(p.target_rpe) : '', note: p.note ?? '', items: p.items.length ? p.items : [emptyItem()],
    });
  };

  const save = async (asCopy = false) => {
    if (!draft) return;
    const day = parseTr(draft.date);
    if (!draft.title.trim()) return setMsg('Programa bir başlık yaz.');
    if (!draft.md && !day) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.');
    const rpe = draft.rpe.trim() ? parseInt(draft.rpe, 10) : null;
    if (rpe != null && !(rpe >= 1 && rpe <= 10)) return setMsg('Hedef zorluk 1 ile 10 arasında olmalı.');
    const items = draft.items.filter((e) => e.name?.trim()).map((e) => ({ id: e.id, name: e.name.trim(), target: e.target?.trim() || undefined, dose: e.dose?.trim() || undefined }));
    const row = {
      day: draft.md ? null : day, md_label: draft.md, title: draft.title.trim(), focus: draft.focus.trim() || null, place: draft.place.trim() || null, target_rpe: rpe, note: draft.note.trim() || null, items,
      team_group: draft.who === 'grup' ? group : null, athlete_id: draft.who === 'grup' ? null : draft.who, updated_at: new Date().toISOString(),
    };
    setBusy(true);
    const { error } = draft.id && !asCopy
      ? await supabase.from('programs').update(row).eq('id', draft.id)
      : await supabase.from('programs').insert(row);
    setBusy(false);
    if (error) return setMsg('Kaydedilemedi. İnternet bağlantını kontrol et; sorun sürerse 0003 ve 0004 dosyalarının çalıştırıldığından emin ol.');
    setDraft(null);
    setMsg(asCopy && day ? `Kopyalandı · ${trDate(day)}` : draft.md ? `${draft.md} programı kaydedildi. ${draft.md} gününe denk gelen her sporcuya kendiliğinden gösterilir.` : 'Program kaydedildi. Sporcular hemen görür.');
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
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.includes('edilemedi') || msg.includes('yaz') || msg.includes('olmalı') || msg.includes('Silinemedi') ? C.bad : C.greenDark }}>{msg}</Text> : null}

      {draft && (
        <Card>
          <H2>{draft.id ? (draft.md ? `${draft.md} programını düzenle` : 'Programı düzenle') : draft.md ? `Yeni ${draft.md} programı` : 'Yeni program'}</H2>
          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>KİME</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Chip text={allOf(group)} on={draft.who === 'grup'} onPress={() => setDraft({ ...draft, who: 'grup' })} />
            {aths.map((a) => <Chip key={a.id} text={`${a.athlete_no ?? ''} · ${a.full_name}`} on={draft.who === a.id} onPress={() => setDraft({ ...draft, who: a.id })} />)}
          </View>
          {aths.length === 0 && <Sub>Bu grupta kayıtlı sporcu yok; program gruba yazılır, sporcular kayıt olunca görür.</Sub>}
          <ProgramLibrary current={draft} onLoad={(c) => setDraft({ ...draft, ...c, items: c.items.length ? c.items : [emptyItem()] })} />
          <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <View style={{ flexBasis: 220, flexGrow: 2 }}><Field label="Başlık" value={draft.title} onChangeText={(t) => setDraft({ ...draft, title: t })} placeholder="Alt vücut kuvvet + güç" /></View>
            {!draft.md && <View style={{ flexBasis: 140, flexGrow: 1 }}><Field label="Tarih" value={draft.date} onChangeText={(t) => setDraft({ ...draft, date: t })} placeholder="GG.AA.YYYY" /></View>}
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
              {(() => {
                const hit = findEx(lib, e.name); const sug = suggest(lib, e.name);
                if (hit) return <Text style={{ fontFamily: F.s, fontSize: 12, color: C.greenDark }}>✓ Kütüphanede{hit.video_url ? ' · video var' : ''}{hit.cues ? ' · ipucu var' : ''}</Text>;
                return sug.length ? (
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {sug.map((x) => (
                      <Pressable key={x.id} accessibilityRole="button" onPress={() => setItem(i, { name: x.name, target: e.target || x.category || '' })}
                        style={{ borderRadius: 14, borderWidth: 1, borderColor: C.greenLine, backgroundColor: C.greenLight, paddingHorizontal: 10, paddingVertical: 5 }}>
                        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.greenDark }}>{x.name}{x.video_url ? ' ▶' : ''}</Text>
                      </Pressable>
                    ))}
                  </View>
                ) : null;
              })()}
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
            {draft.id && !draft.md ? <Btn title="Kopya olarak kaydet" kind="ghost" onPress={() => save(true)} disabled={busy} style={{ flexGrow: 1 }} /> : null}
            <Btn title="Vazgeç" kind="ghost" onPress={() => setDraft(null)} style={{ flexGrow: 1 }} />
          </Row>
          {draft.id && !draft.md ? <Sub>Başka bir güne aynı programı vermek için tarihi değiştirip "Kopya olarak kaydet"e bas.</Sub> : null}
          {draft.id ? (
            <Pressable accessibilityRole="button" onPress={() => remove(draft.id!)} style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Programı sil</Text>
            </Pressable>
          ) : null}
        </Card>
      )}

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
