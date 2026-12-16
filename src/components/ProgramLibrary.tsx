// Program kütüphanesi: hazır antrenmanları kaydet, tek dokunuşla taslağa yükle
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Btn, Field, Row, Sub } from '@/components/ui';
import { newItemId, PItem } from '@/data/program';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export type LibContent = { title: string; focus: string; place: string; rpe: string; note: string; items: PItem[] };
type Tpl = { id: number; name: string; title: string; focus: string | null; place: string | null; target_rpe: number | null; note: string | null; items: PItem[] };

export function ProgramLibrary({ current, onLoad }: { current: LibContent; onLoad: (c: LibContent) => void }) {
  const [list, setList] = useState<Tpl[]>([]);
  const [open, setOpen] = useState<'' | 'yukle' | 'kaydet'>('');
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const { data } = await supabase.from('program_templates').select('id, name, title, focus, place, target_rpe, note, items').order('name');
    setList((data as Tpl[]) ?? []);
  };
  useEffect(() => { load(); }, []);

  const items = current.items.filter((e) => e.name?.trim());
  const save = async () => {
    const n = (name.trim() || current.title.trim());
    if (!n) return setMsg('Şablona bir ad ver.');
    if (!items.length) return setMsg('Önce en az bir hareket yaz.');
    setBusy(true);
    const row = {
      name: n, title: current.title.trim() || n, focus: current.focus.trim() || null, place: current.place.trim() || null,
      target_rpe: current.rpe ? parseInt(current.rpe, 10) || null : null, note: current.note.trim() || null,
      items: items.map((e) => ({ name: e.name.trim(), target: e.target?.trim() || undefined, dose: e.dose?.trim() || undefined })),
    };
    const ex = list.find((t) => t.name.toLocaleLowerCase('tr') === n.toLocaleLowerCase('tr'));
    const { error } = ex ? await supabase.from('program_templates').update(row).eq('id', ex.id) : await supabase.from('program_templates').insert(row);
    setBusy(false);
    if (error) return setMsg('Kaydedilemedi. Tekrar dene.');
    setMsg(ex ? `"${n}" güncellendi.` : `"${n}" kütüphaneye eklendi.`); setName(''); setOpen(''); load();
  };
  const use = (t: Tpl) => {
    onLoad({ title: t.title, focus: t.focus ?? '', place: t.place ?? '', rpe: t.target_rpe ? String(t.target_rpe) : '', note: t.note ?? '', items: (t.items ?? []).map((e) => ({ ...e, id: newItemId() })) });
    setMsg(`"${t.name}" yüklendi. Tarihi ve kişiyi kontrol edip kaydet.`); setOpen('');
  };
  const del = async (t: Tpl) => {
    const { error } = await supabase.from('program_templates').delete().eq('id', t.id);
    if (error) return setMsg('Silinemedi.');
    setMsg(`"${t.name}" silindi.`); load();
  };

  return (
    <View style={{ gap: 8, backgroundColor: C.bg, borderRadius: 14, padding: 10 }}>
      <Row style={{ flexWrap: 'wrap', gap: 8 }}>
        <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3, flexGrow: 1 }}>KÜTÜPHANE · {list.length} şablon</Text>
        <Btn title="Şablondan yükle" kind="ghost" onPress={() => { setMsg(''); setOpen(open === 'yukle' ? '' : 'yukle'); }} style={{ minHeight: 38 }} />
        <Btn title="Şablon olarak kaydet" kind="ghost" onPress={() => { setMsg(''); setName(current.title); setOpen(open === 'kaydet' ? '' : 'kaydet'); }} style={{ minHeight: 38 }} />
      </Row>
      {open === 'yukle' && (list.length === 0
        ? <Sub>Henüz şablon yok. Bir programı yazıp "Şablon olarak kaydet"e bas; sonra her hafta tek dokunuşla yüklersin.</Sub>
        : list.map((t) => (
          <Row key={t.id} style={{ borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 10, backgroundColor: '#fff' }}>
            <Pressable accessibilityRole="button" onPress={() => use(t)} style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{t.name}</Text>
              <Sub>{[t.focus, t.place, `${t.items?.length ?? 0} hareket`, t.target_rpe ? `RPE ${t.target_rpe}` : null].filter(Boolean).join(' · ')}</Sub>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`${t.name} şablonunu sil`} onPress={() => del(t)} hitSlop={8}><Text style={{ fontFamily: F.b, fontSize: 18, color: C.bad }}>×</Text></Pressable>
          </Row>
        )))}
      {open === 'kaydet' && (
        <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
          <View style={{ flexBasis: 200, flexGrow: 1 }}><Field label="Şablon adı" value={name} onChangeText={setName} placeholder="Ör. Alt vücut kuvvet A" /></View>
          <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet'} onPress={save} disabled={busy} style={{ minHeight: 44 }} />
        </Row>
      )}
      {open === 'kaydet' && <Sub>Aynı adla kaydedersen eski şablonun üzerine yazılır. Tarih ve kişi şablona girmez.</Sub>}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: /edilemedi|Silinemedi|ver\.|yaz\./.test(msg) ? C.bad : C.greenDark }}>{msg}</Text> : null}
    </View>
  );
}
