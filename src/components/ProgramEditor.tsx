// Program yazma kartı: antrenör programı metin olarak yazar ya da yapıştırır, uygulama hareketlere böler.
// Program yaz sayfası ve Antrenman (Gün) ekranı aynı kartı kullanır.
import { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { AthletePick } from '@/components/AthletePick';
import { ProgramLibrary } from '@/components/ProgramLibrary';
import { Btn, Card, Chip, Field, H2, Row, Sub } from '@/components/ui';
import { allOf } from '@/data/groups';
import { findEx, useLibrary } from '@/data/library';
import { newItemId, PItem, Program } from '@/data/program';
import { Tur, TURLER } from '@/data/yuk';
import { parseTr, trDate } from '@/lib/dates';
import { parseProgram, toText } from '@/lib/parseProgram';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export type EdAth = { id: string; athlete_no: number | null; full_name: string };
type Draft = { id?: number; md: string | null; who: string; date: string; title: string; focus: string; place: string; rpe: string; note: string; text: string; kind: Tur | null };

const EXAMPLE = `Isınma:
Dinamik ısınma 12 dk
A-skip, B-skip 2x20 m

Ana bölüm:
Back squat 4x5 %80
Nordic hamstring 3x5 https://youtu.be/…
30 m sprint 6 tekrar

Not: Dizler içe kaçmasın.`;

const minOf = (place: string) => place.match(/(\d{1,3})\s*dk/i)?.[1] ?? '';

export function ProgramEditor({ group, day, md, aths, program, onDone, lockWho }: {
  group: string; day: string; md?: string | null; aths: EdAth[]; program?: Program | null; onDone: (msg: string) => void;
  /** Program yalnız bu sporcuya: kişi seçimi gizlenir */
  lockWho?: string;
}) {
  const [d, setD] = useState<Draft>(() => program ? {
    id: program.id, md: program.day ? null : program.md_label, who: program.athlete_id ?? 'grup', date: trDate(program.day ?? day), title: program.title,
    focus: program.focus ?? '', place: minOf(program.place ?? ''), rpe: program.target_rpe ? String(program.target_rpe) : '', note: program.note ?? '', text: toText(program.items), kind: program.kind ?? null,
  } : { md: md ?? null, who: lockWho ?? 'grup', date: trDate(day), title: '', focus: md ?? '', place: '', rpe: '', note: '', text: '', kind: null });
  const [more, setMore] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const { list: lib } = useLibrary();
  const parsed = useMemo(() => parseProgram(d.text), [d.text]);

  // Düzenlerken eski hareket kimliklerini koru (sporcunun işaretleri kaybolmasın)
  const toItems = (): PItem[] => {
    const old = [...(program?.items ?? [])];
    return parsed.items.map((e) => {
      const i = old.findIndex((o) => o.name.toLocaleLowerCase('tr') === e.name.toLocaleLowerCase('tr'));
      const id = i >= 0 ? old.splice(i, 1)[0].id : newItemId();
      return { id, name: e.name, dose: e.dose, target: e.target, ...(e.video ? { video: e.video } : {}) };
    });
  };

  const save = async (asCopy = false) => {
    const date = parseTr(d.date);
    if (!parsed.items.length) return setMsg('Programı yaz ya da yapıştır: her satıra bir hareket.');
    if (!d.md && !date) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.');
    const rpe = d.rpe ? parseInt(d.rpe, 10) : null;
    if (rpe != null && !(rpe >= 1 && rpe <= 10)) return setMsg('Hedef zorluk 1 ile 10 arasında olmalı.');
    const secs = [...new Set(parsed.items.map((e) => e.target).filter((x): x is string => !!x && !/^([ıi]s[ıi]nma|so[ğg]uma)$/i.test(x)))];
    const title = d.title.trim() || (secs.length ? secs.slice(0, 3).join(' + ') : d.focus.trim() || 'Antrenman');
    const note = [d.note.trim(), parsed.note].filter(Boolean).join('\n') || null;
    const row = {
      day: d.md ? null : date, md_label: d.md, title, focus: d.focus.trim() || null, place: d.place ? `${d.place} dk` : null, target_rpe: rpe, note, items: toItems(), kind: d.kind,
      team_group: d.who === 'grup' ? group : null, athlete_id: d.who === 'grup' ? null : d.who, updated_at: new Date().toISOString(),
    };
    setBusy(true);
    const { error } = d.id && !asCopy ? await supabase.from('programs').update(row).eq('id', d.id) : await supabase.from('programs').insert(row);
    setBusy(false);
    if (error) return setMsg('Kaydedilemedi. İnternet bağlantını kontrol et.');
    onDone(asCopy && date ? `Kopyalandı · ${trDate(date)}` : d.md ? `${d.md} programı kaydedildi; ${d.md} gününe denk gelen her sporcuya kendiliğinden gider.` : (lockWho ? 'Program gönderildi. Sporcu hemen görür.' : 'Program gönderildi. Sporcular hemen görür.'));
  };
  const remove = async () => {
    if (!d.id) return;
    if (!confirmDel) return setConfirmDel(true);
    const { error } = await supabase.from('programs').delete().eq('id', d.id);
    if (error) return setMsg('Silinemedi. Tekrar dene.');
    onDone('Program silindi.');
  };

  return (
    <Card>
      <H2>{d.id ? 'Programı düzenle' : d.md ? `Yeni ${d.md} programı` : 'Program yaz'}</H2>
      {!lockWho && <AthletePick people={aths.map((a) => ({ id: a.id, name: a.full_name }))} value={d.who === 'grup' ? null : d.who} onPick={(id) => setD({ ...d, who: id ?? 'grup' })} all={allOf(group)} />}
      {lockWho && !d.md ? <Field boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: "auto" }} label="Tarih" value={d.date} onChangeText={(t) => setD({ ...d, date: t })} placeholder="GG.AA.YYYY" /> : null}
      <Field boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: "auto" }} label="Başlık (isteğe bağlı)" value={d.title} onChangeText={(t) => setD({ ...d, title: t })} placeholder="ör. Alt vücut kuvvet + sprint" />
      <Field boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: "auto" }} label="Program" value={d.text} onChangeText={(t) => { setD({ ...d, text: t }); setMsg(''); }} placeholder={EXAMPLE} multiline autoFocus={!program}
        style={{ minHeight: 220, paddingTop: 12, textAlignVertical: 'top', fontFamily: F.m, fontSize: 15, lineHeight: 22 }} />
      <Sub>Her satıra bir hareket yaz ya da başka yerden yapıştır. "Isınma:" gibi iki noktayla biten satır bölüm başlığı, "Not:" ile başlayan satır sporcuya not olur. Hareketin yanına video linki yapıştırırsan sporcu o hareketin yanında "Video" düğmesini görür.</Sub>

      {parsed.items.length > 0 && (
        <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 12, gap: 6 }}>
          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>Sporcunun göreceği · {parsed.items.length} hareket</Text>
          {parsed.items.map((e, i) => {
            const hit = findEx(lib, e.name);
            return (
              <View key={i}>
                {e.target && e.target !== parsed.items[i - 1]?.target ? <Text style={{ fontFamily: F.b, fontSize: 12, color: C.green, marginTop: i ? 6 : 0 }}>{e.target}</Text> : null}
                <Row style={{ gap: 8, alignItems: 'flex-start' }}>
                  <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: C.text }}>{e.name}{e.video || hit?.video_url ? <Text style={{ color: C.green }}>  ▶ video</Text> : null}</Text>
                  {e.dose ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text2, maxWidth: '50%', textAlign: 'right' }}>{e.dose}</Text> : null}
                </Row>
              </View>
            );
          })}
          {parsed.note ? <Sub style={{ marginTop: 4 }}>Not: {parsed.note}</Sub> : null}
        </View>
      )}

      <Pressable accessibilityRole="button" onPress={() => setMore(!more)} style={{ paddingVertical: 4 }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{more ? '− Ayrıntıları gizle' : (lockWho ? '+ Ayrıntılar (süre, hedef RPE, not, şablon)' : '+ Ayrıntılar (tarih, süre, hedef RPE, not, şablon)')}</Text>
      </Pressable>
      {more && (
        <View style={{ gap: 10 }}>
          <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            {!d.md && !lockWho && <View style={{ flexBasis: 130, flexGrow: 1 }}><Field label="Tarih" value={d.date} onChangeText={(t) => setD({ ...d, date: t })} placeholder="GG.AA.YYYY" /></View>}
            <View style={{ flexBasis: 100, flexGrow: 1 }}><Field label="Süre (dk)" value={d.place} onChangeText={(t) => setD({ ...d, place: t.replace(/\D/g, '').slice(0, 3) })} placeholder="ör. 75" keyboardType="number-pad" /></View>
            <View style={{ flexBasis: 100, flexGrow: 1 }}><Field label="Hedef RPE" value={d.rpe} onChangeText={(t) => setD({ ...d, rpe: t.replace(/\D/g, '').slice(0, 2) })} placeholder="1–10" keyboardType="number-pad" /></View>
            <View style={{ flexBasis: 160, flexGrow: 2 }}><Field label="Odak" value={d.focus} onChangeText={(t) => setD({ ...d, focus: t })} placeholder="ör. Kuvvet + sürat" /></View>
          </Row>
          <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Antrenman türü (yük raporunda ayrılır)</Text>
          <Row style={{ flexWrap: 'wrap' }}>{TURLER.map((t) => <Chip key={t.k} text={t.l} on={d.kind === t.k} onPress={() => setD({ ...d, kind: d.kind === t.k ? null : t.k })} />)}</Row>
          <Field boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: "auto" }} label="Sporcuya not" value={d.note} onChangeText={(t) => setD({ ...d, note: t })} placeholder="ör. Isınmayı atlama." multiline style={{ minHeight: 64, paddingTop: 12, textAlignVertical: 'top' }} />
          <ProgramLibrary current={{ title: d.title, focus: d.focus, place: d.place ? `${d.place} dk` : '', rpe: d.rpe, note: d.note, items: toItems() }}
            onLoad={(c) => setD({ ...d, title: c.title, focus: c.focus, place: minOf(c.place), rpe: c.rpe, note: c.note, text: toText(c.items) })} />
        </View>
      )}

      {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{msg}</Text> : null}
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Gönderiliyor…' : d.id ? 'Kaydet' : 'Gönder'} onPress={() => save()} disabled={busy || !parsed.items.length} style={{ flexGrow: 2 }} />
        {d.id && !d.md ? <Btn title="Kopya olarak kaydet" kind="ghost" onPress={() => save(true)} disabled={busy} style={{ flexGrow: 1 }} /> : null}
        <Btn title="Vazgeç" kind="ghost" onPress={() => onDone('')} style={{ flexGrow: 1 }} />
      </Row>
      {d.id && !d.md ? <Sub>Aynı programı başka güne vermek için Ayrıntılar'dan tarihi değiştirip "Kopya olarak kaydet"e bas.</Sub> : null}
      {d.id ? (
        <Pressable accessibilityRole="button" onPress={remove} style={{ alignSelf: 'flex-start', paddingVertical: 6 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>{confirmDel ? 'Emin misin? Programı sil' : 'Programı sil'}</Text>
        </Pressable>
      ) : null}
    </Card>
  );
}
