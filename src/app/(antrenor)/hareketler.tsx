// Antrenör: hareket kütüphanesi. Programda aynı adla yazılan harekette sporcu videoyu ve ipuçlarını görür.
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, Text, TextInput, View } from 'react-native';

import { AnimLibrary, ANIMS } from '@/components/AnimLibrary';
import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, H2, Row, Screen, Segmented, Sub } from '@/components/ui';
import { EX_CATS, EX_MAINS, Exercise, fold, mainCat, subCat, useLibrary } from '@/data/library';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type Draft = { id?: number; name: string; category: string; video_url: string; cues: string };
const empty: Draft = { name: '', category: '', video_url: '', cues: '' };

/** Bir seferde gösterilen satır */
const PAGE = 60;

export default function Hareketler() {
  const { list, err, reload } = useLibrary();
  const [confirmDel, setConfirmDel] = useState(false);
  const [tab, setTab] = useState<'anim' | 'video'>('anim');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [d, setD] = useState<Draft | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const [limit, setLimit] = useState(PAGE);
  const pick = (c: string) => { setCat(c); setLimit(PAGE); };
  // cat ana kategori ("Mobilite") ya da tam kategori ("Mobilite · kalça ve bacak") olabilir
  const inCat = (e: Exercise, c: string) => !c || e.category === c || (!c.includes(' · ') && mainCat(e.category ?? '') === c);
  const words = fold(q).split(/\s+/).filter(Boolean);
  const found = (list ?? []).filter((e) => { const t = fold(e.name); return words.every((w) => t.includes(w)); });
  const count = (c: string) => found.filter((e) => inCat(e, c)).length;
  const matched = found.filter((e) => inCat(e, cat));
  const main = mainCat(cat);
  const subs = EX_CATS.filter((c) => c.includes(' · ') && mainCat(c) === main);
  const shown = matched.slice(0, limit);
  const edit = (e: Exercise) => { setMsg(null); setConfirmDel(false); setD({ id: e.id, name: e.name, category: e.category ?? '', video_url: e.video_url ?? '', cues: e.cues ?? '' }); };

  const save = async () => {
    if (!d) return;
    const name = d.name.trim();
    if (!name) return setMsg({ ok: false, t: 'Hareketin adını yaz.' });
    let url = d.video_url.trim();
    if (url && !/^https?:\/\//i.test(url)) url = 'https://' + url;
    const row = { name, category: d.category || null, video_url: url || null, cues: d.cues.trim() || null };
    setBusy(true);
    const { error } = d.id ? await supabase.from('exercises').update(row).eq('id', d.id) : await supabase.from('exercises').insert(row);
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.code === '23505' ? 'Bu adla bir hareket zaten var.' : 'Kaydedilemedi. Tekrar dene.' });
    setMsg({ ok: true, t: `${name} kaydedildi.` }); setD(null); reload();
  };
  const remove = async (id: number) => {
    if (!confirmDel) return setConfirmDel(true);
    setConfirmDel(false);
    const { error } = await supabase.from('exercises').delete().eq('id', id);
    if (error) return setMsg({ ok: false, t: 'Silinemedi.' });
    setMsg({ ok: true, t: 'Hareket silindi.' }); setD(null); reload();
  };

  return (
    <Screen title="Hareket kütüphanesi" sub={tab === 'anim' ? 'EXOS hareketlerinin animasyonları, bölümlerine ayrılmış' : 'Video ve ipuçları; programda aynı adla yazdığın harekette sporcuya görünür'} maxWidth={900}
      right={tab === 'video' && !d ? <Btn title="+ Hareket" onPress={() => { setMsg(null); setD({ ...empty, category: EX_CATS.includes(cat) ? cat : '' }); }} style={{ minHeight: 44, paddingHorizontal: 16 }} /> : undefined}>
      <Segmented value={tab} onChange={(k) => { setTab(k); setMsg(null); }} items={[{ k: 'anim', l: 'Animasyonlar', n: ANIMS.length }, { k: 'video', l: 'Video kütüphanem', n: list?.length }]} />
      {tab === 'anim' ? <AnimLibrary /> : (<>
      {d && (
        <Card>
          <H2>{d.id ? 'Hareketi düzenle' : 'Yeni hareket'}</H2>
          <Field label="Ad" value={d.name} onChangeText={(t) => setD({ ...d, name: t })} placeholder="Ör. Nordic Hamstring" maxLength={120} />
          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>Kategori</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {EX_CATS.map((c) => <Chip key={c} text={c} on={d.category === c} onPress={() => setD({ ...d, category: d.category === c ? '' : c })} />)}
          </View>
          <Field label="Video bağlantısı" value={d.video_url} onChangeText={(t) => setD({ ...d, video_url: t })} placeholder="YouTube, Instagram ya da Drive linki" autoCapitalize="none" keyboardType="url" />
          <Field label="Uygulama ipuçları" value={d.cues} onChangeText={(t) => setD({ ...d, cues: t })} placeholder={'Ör. Kalça kilitli kalsın.\nYavaş in, 3 saniye.'} multiline maxLength={1000}
            style={{ minHeight: 90, paddingTop: 12, textAlignVertical: 'top' }} />
          <Sub>Kendi çektiğin videoyu YouTube'a "Liste dışı" yükleyip linkini koyabilirsin; yalnız linki olan görür.</Sub>
          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet'} onPress={save} disabled={busy} style={{ flexGrow: 1 }} />
            <Btn title="Vazgeç" kind="ghost" onPress={() => setD(null)} style={{ flexGrow: 1 }} />
          </Row>
          {d.id ? <Pressable accessibilityRole="button" onPress={() => remove(d.id!)} style={{ alignSelf: 'flex-start', paddingVertical: 6 }}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>{confirmDel ? 'Emin misin? Hareketi sil' : 'Hareketi sil'}</Text></Pressable> : null}
        </Card>
      )}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}

      <Row style={{ minHeight: 48, borderRadius: 14, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, paddingHorizontal: 14 }}>
        <Icon name="dumbbell" size={18} color={C.text4} />
        <TextInput value={q} onChangeText={(t) => { setQ(t); setLimit(PAGE); }} accessibilityLabel="Video kütüphanesinde ara" placeholder="Hareket ara" placeholderTextColor={C.text4} style={{ flex: 1, fontFamily: F.m, fontSize: 15, color: C.text, minHeight: 46 }} />
      </Row>
      {!cat ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {EX_MAINS.filter((c) => (list ?? []).some((e) => inCat(e, c))).map((c) => <Chip key={c} text={`${c} · ${count(c)}`} on={false} onPress={() => pick(c)} />)}
        </View>
      ) : (
        <View style={{ gap: 10 }}>
          <Btn title="← Bütün kategoriler" kind="ghost" onPress={() => pick('')} style={{ minHeight: 44, alignSelf: 'flex-start', paddingHorizontal: 14 }} />
          <H2>{main}</H2>
          {subs.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip text={`Hepsi · ${count(main)}`} on={cat === main} onPress={() => pick(main)} />
              {subs.map((c) => <Chip key={c} text={`${subCat(c)} · ${count(c)}`} on={cat === c} onPress={() => pick(c)} />)}
            </View>
          ) : null}
        </View>
      )}

      {list && list.length > 0 && <Sub>{matched.length === list.length ? `${list.length} hareket` : `${matched.length} / ${list.length} hareket`}</Sub>}
      {!list && err ? <Card><Sub style={{ fontSize: 14 }}>Hareketler yüklenemedi. İnternet bağlantını kontrol et.</Sub><Btn title="Tekrar dene" kind="ghost" onPress={reload} /></Card> : !list ? <ActivityIndicator color={C.green} /> : shown.length === 0 ? (
        <Card><Sub style={{ fontSize: 14 }}>{list.length ? 'Aramaya uyan hareket yok.' : 'Henüz hareket yok. "+ Hareket" ile ekle; programda aynı adla yazınca sporcu videoyu ve ipuçlarını görür.'}</Sub></Card>
      ) : (
        <Card style={{ gap: 0, paddingVertical: 4 }}>
          {shown.map((e, i) => (
            <Pressable key={e.id} accessibilityRole="button" onPress={() => edit(e)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: C.border3 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{e.name}</Text>
                <Text numberOfLines={1} style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{[e.category, e.cues].filter(Boolean).join(' · ') || 'İpucu yok'}</Text>
              </View>
              {e.video_url ? (
                <Pressable accessibilityRole="link" accessibilityLabel={`${e.name} videosu`} onPress={() => Linking.openURL(e.video_url!)} hitSlop={8}>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>▶ Video</Text>
                </Pressable>
              ) : <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text4 }}>video yok</Text>}
            </Pressable>
          ))}
        </Card>
      )}
      {matched.length > shown.length ? <Btn title={`Daha fazla göster (${matched.length - shown.length})`} kind="ghost" onPress={() => setLimit(limit + PAGE)} /> : null}
      </>)}
    </Screen>
  );
}
