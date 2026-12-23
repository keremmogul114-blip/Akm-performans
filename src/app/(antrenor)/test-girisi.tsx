import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { GroupPicker } from '@/components/GroupPicker';
import { EntryFlow, Notice } from '@/components/kit';
import { LtadFilter } from '@/components/Ltad';
import { Btn, Card, Chip, Field, H2, Row, Screen, Segmented, Sub } from '@/components/ui';
import { ATHLETES } from '@/data/mock';
import { catLabel, SectionKey, SECTIONS, TEST_CATALOG } from '@/data/tests';
import { Grp, grpLabel, LTAD_ENABLED, testHidden, useLtad } from '@/data/ltad';
import { todayKey, useStore } from '@/data/store';
import { write } from '@/lib/offline';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

type R = { id: string; no: number; name: string; group: string; birth_year?: number | null; sex?: string | null };

const START: Record<number, Record<string, string>> = {
  11: { sr: '27', cmj: '44', slj: '226', s30: '4,41', ill: '16,1', hex: '11,9', ift: '18,5' },
};
const NOTES = 'NOTLAR';
const NOTE_COLS = [
  { key: 'injury', name: 'Sakatlık durumu', w: 220 },
  { key: 'notes', name: 'Gözlem ve yorumlar', w: 320 },
];

// GG.AA.YYYY -> YYYY-AA-GG
const toIso = (t: string) => {
  const m = t.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/);
  return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : null;
};

export default function TestGirisi() {
  const { demo } = useStore();
  const prm = useLocalSearchParams<{ a?: string; sec?: string; g?: string }>();
  const [only, setOnly] = useState<string | null>(prm.a ?? null);
  const [group, setGroup] = useState('Sporcu');
  const [people, setPeople] = useState<R[]>([]);
  const [vals, setVals] = useState<Record<number, Record<string, string>>>(demo ? START : {});
  const [date, setDate] = useState(todayKey().split('-').reverse().join('.'));
  const [cat0, setCat] = useState<string>(prm.sec === 'vucut' ? 'ANTROPOMETRİ' : 'SÜRAT · ÇEVİKLİK');
  const [sec, setSec] = useState<SectionKey>(prm.sec === 'vucut' ? 'vucut' : 'performans');
  const ltad = useLtad(!demo);
  const [lg, setLg] = useState<Grp | null>(prm.g === '1' || prm.g === '2' || prm.g === '3' ? (Number(prm.g) as Grp) : null);
  const [showAll, setShowAll] = useState(!LTAD_ENABLED);
  const [notes, setNotes] = useState<Record<number, Record<string, string>>>({});
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (demo) {
      setPeople(ATHLETES.map((a) => ({ id: String(a.no), no: a.no, name: a.name, group: a.group })));
      return;
    }
    supabase.from('profiles').select('id, athlete_no, full_name, team_group, birth_year, sex').eq('role', 'sporcu').not('approved_at', 'is', null).order('athlete_no')
      .then(({ data }) => setPeople((data ?? []).map((p) => ({ id: p.id, no: p.athlete_no ?? 0, name: p.full_name || '—', group: p.team_group ?? '', birth_year: p.birth_year, sex: p.sex }))));
  }, [demo]);

  const onlyP = only ? people.find((a) => a.id === only) : undefined;
  const infoOf = (a: R) => (demo ? undefined : ltad.of({ id: a.id, birth_year: a.birth_year, sex: a.sex, team_group: a.group }));
  const inG = people.filter((a) => a.group === group);
  const rows = onlyP ? [onlyP] : inG.filter((a) => !lg || infoOf(a)?.grp === lg);
  // Gelişim grubuna uymayan testler kapalı gelir; değeri girilmiş hücre kapanmaz
  const off = (a: R, k: string) => !showAll && !vals[a.no]?.[k] && testHidden(infoOf(a), k);
  const testOn = (k: string) => !rows.length || rows.some((a) => !off(a, k));
  const hiddenN = rows.length ? TEST_CATALOG.filter((t) => rows.some((a) => testHidden(infoOf(a), t.key))).length : 0;
  const set = (no: number, k: string, v: string) => {
    setMsg(''); setSaved(false);
    setVals({ ...vals, [no]: { ...(vals[no] ?? {}), [k]: v.replace('.', ',').replace(/[^0-9,]/g, '') } });
  };
  const setNote = (no: number, k: string, v: string) => { setMsg(''); setNotes({ ...notes, [no]: { ...(notes[no] ?? {}), [k]: v } }); };

  const noteRows = rows.filter((a) => notes[a.no]?.injury?.trim() || notes[a.no]?.notes?.trim());
  const filled = rows.reduce((s, a) => s + Object.values(vals[a.no] ?? {}).filter(Boolean).length, 0) + noteRows.length;
  const catCount = (c: string) => c === NOTES ? noteRows.length
    : rows.reduce((s, a) => s + TEST_CATALOG.filter((t) => t.cat === c && vals[a.no]?.[t.key]).length, 0);

  const secCats = (k: SectionKey) => [...SECTIONS.find((x) => x.k === k)!.cats.filter((c) => TEST_CATALOG.some((t) => t.cat === c && testOn(t.key))), ...(k === 'diger' ? [NOTES] : [])];
  const cat = secCats(sec).includes(cat0) ? cat0 : secCats(sec)[0] ?? cat0;
  const cols = TEST_CATALOG.filter((c) => c.cat === cat && testOn(c.key));
  const pickSec = (k: SectionKey) => { setSec(k); setCat(secCats(k)[0]); };

  const save = async () => {
    const iso = toIso(date);
    if (!iso) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.');
    if (!filled) return setMsg('Kaydedilecek değer yok.');
    if (demo) return setMsg(`${filled} değer kaydedildi (örnek modda kayıt bu cihazda kalır).`);
    const inserts = rows.flatMap((a) => TEST_CATALOG.filter((c) => vals[a.no]?.[c.key]).map((c) => ({
      athlete_id: a.id, test_key: c.key, value: Number(vals[a.no][c.key].replace(',', '.')), unit: c.unit, tested_on: iso,
    }))).filter((x) => Number.isFinite(x.value));
    setBusy(true);
    let queued = false;
    if (inserts.length) {
      const r = await write('test_results', 'insert', inserts, { label: 'Test sonuçları' });
      if (r.error) { setBusy(false); return setMsg(trError(r.error.message)); }
      queued ||= r.queued;
    }
    if (noteRows.length) {
      const { data: s } = await supabase.auth.getSession(); // çevrimdışıyken de çalışır (yerel oturum)
      const r = await write('measurement_notes', 'upsert', noteRows.map((a) => ({
        athlete_id: a.id, measured_on: iso, injury: notes[a.no]?.injury?.trim() || null, notes: notes[a.no]?.notes?.trim() || null, created_by: s.session?.user.id ?? null,
      })), { onConflict: 'athlete_id,measured_on', label: 'Ölçüm notları' });
      if (r.error) { setBusy(false); return setMsg(trError(r.error.message)); }
      queued ||= r.queued;
    }
    setBusy(false);
    setVals({}); setNotes({}); setPreview(false); setSaved(true);
    setMsg(queued ? `İnternet yok: ${inserts.length + noteRows.length} değer cihazda saklandı, bağlantı gelince otomatik gönderilecek.`
      : `${inserts.length + noteRows.length} değer kaydedildi. Sporcular kendi Testler ekranında görebilir.`);
  };

  return (
    <Screen title="Test ve ölçüm girişi" sub="Ölçüm raporu ve antropometri bataryası" maxWidth={1200}>
      <EntryFlow current={saved ? 3 : preview ? 2 : filled ? 1 : 0} />
      {onlyP ? <Notice action={<Btn title="Tüm grubu göster" kind="ghost" onPress={() => { setGroup(onlyP.group || group); setOnly(null); }} />}>Yalnız {onlyP.name} için giriş yapıyorsun.</Notice> : null}
      <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <View style={{ flexGrow: 1, flexBasis: 260 }}><GroupPicker value={group} onChange={setGroup} people={people.map((p) => p.group)} /></View>
        <View style={{ width: 150 }}>
          <Field label="Test tarihi" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" />
        </View>
      </Row>
      {!demo && !onlyP ? <LtadFilter infos={inG.map((a) => infoOf(a)!)} value={lg} onChange={setLg} /> : null}
      {LTAD_ENABLED && !demo && hiddenN ? (
        <Notice tone="info" action={<Btn title={showAll ? 'Gruba uygun testleri göster' : 'Tüm testleri göster'} kind="ghost" onPress={() => setShowAll(!showAll)} style={{ alignSelf: 'flex-start', minHeight: 44 }} />}>
          {showAll ? 'Bütün testler açık.' : onlyP || lg ? `${onlyP ? onlyP.name : grpLabel(lg)} için ${hiddenN} test gelişim grubuna uygun olmadığından kapalı.` : 'Gelişim grubuna uygun olmayan testler o sporcunun satırında “kapalı” yazar.'}
        </Notice>
      ) : null}
      <Segmented items={SECTIONS.map((x) => ({ k: x.k, l: x.l, n: secCats(x.k).reduce((n, c) => n + catCount(c), 0) || undefined }))} value={sec} onChange={pickSec} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {secCats(sec).map((c) => {
          const n = catCount(c);
          return <Chip key={c} text={n ? `${catLabel(c)} · ${n}` : catLabel(c)} on={cat === c} onPress={() => setCat(c)} />;
        })}
      </View>
      <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
        <ScrollView horizontal>
          <View>
            <View style={{ flexDirection: 'row', backgroundColor: C.bg, borderBottomWidth: 1, borderColor: C.border2, paddingVertical: 10 }}>
              <Text style={{ width: 50, paddingLeft: 14, fontFamily: F.b, fontSize: 12, color: C.text3 }}>No</Text>
              <Text style={{ width: 150, fontFamily: F.b, fontSize: 12, color: C.text3 }}>Sporcu</Text>
              {cat === NOTES ? NOTE_COLS.map((c) => (
                <Text key={c.key} style={{ width: c.w, fontFamily: F.b, fontSize: 12, color: C.text3 }}>{c.name}</Text>
              )) : cols.map((c) => (
                <Text key={c.key} style={{ width: 100, paddingRight: 8, fontFamily: F.b, fontSize: 12, color: C.text3 }}>{c.short ?? c.name}{'\n'}<Text style={{ fontFamily: F.r }}>{c.unit}</Text></Text>
              ))}
            </View>
            {rows.length === 0 && <Text style={{ padding: 16, fontFamily: F.r, fontSize: 14, color: C.text3 }}>Bu grupta kayıtlı sporcu yok.</Text>}
            {rows.map((a) => (
              <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: C.border3, paddingVertical: 8 }}>
                <Text style={{ width: 50, paddingLeft: 14, fontFamily: F.m, fontSize: 13, color: C.text3 }}>{a.no}</Text>
                <Text style={{ width: 150, fontFamily: F.b, fontSize: 14, color: C.text }} numberOfLines={1}>{a.name}</Text>
                {cat === NOTES && NOTE_COLS.map((c) => (
                  <View key={c.key} style={{ width: c.w }}>
                    <TextInput
                      accessibilityLabel={`${a.name} ${c.name}`}
                      value={notes[a.no]?.[c.key] ?? ''}
                      onChangeText={(t) => setNote(a.no, c.key, t)}
                      placeholder="—"
                      placeholderTextColor={C.border}
                      multiline
                      style={{ width: c.w - 16, minHeight: 40, borderRadius: 8, borderWidth: 1, borderColor: C.border2, paddingHorizontal: 10, paddingVertical: 8, fontFamily: F.r, fontSize: 14, color: C.text }}
                    />
                  </View>
                ))}
                {cat !== NOTES && cols.map((c) => {
                  const val = vals[a.no]?.[c.key] ?? '';
                  if (off(a, c.key)) return <Text key={c.key} accessibilityLabel={`${a.name} ${c.name}: gelişim grubuna göre kapalı`} style={{ width: 100, fontFamily: F.r, fontSize: 13, color: C.text3 }}>kapalı</Text>;
                  return (
                    <View key={c.key} style={{ width: 100 }}>
                      <TextInput
                        accessibilityLabel={`${a.name} ${c.name}`}
                        value={val}
                        onChangeText={(t) => set(a.no, c.key, t)}
                        keyboardType="decimal-pad"
                        placeholder="—"
                        placeholderTextColor={C.border}
                        style={{ width: 84, height: 40, borderRadius: 8, borderWidth: 1, borderColor: val ? C.border : C.border2, borderStyle: val ? 'solid' : 'dashed', paddingHorizontal: 10, fontFamily: F.s, fontSize: 14, color: C.text }}
                      />
                    </View>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </Card>
      <Sub>{cat === 'HAREKET KALİTESİ (FMS)' ? 'FMS: her hareket 0–3 puan. Toplam (/21) sağ ve sol puanın düşüğüyle raporda otomatik hesaplanır.'
        : cat === 'ANTROPOMETRİ' ? 'Oturma boyu: sporcu taburede dik otururken, oturma yüzeyinden başın üstüne. Kol açıklığı: kollar yana açık, orta parmak ucundan orta parmak ucuna. VKİ ve bel-kalça oranı raporda otomatik hesaplanır. Yağ oranı boş bırakılırsa deri kıvrımından (Jackson-Pollock 3) hesaplanır.'
        : 'Başlıklar ve kategoriler arasında geçebilirsin; girdiğin her şey kalır, Kaydet hepsini birlikte kaydeder.'}</Sub>
      {preview ? (
        <Card>
          <H2>Önizle · {date} · {filled} değer</H2>
          <Sub>Kaydetmeden önce kontrol et. Değerler girdiğin gibi kaydedilir, yuvarlanmaz.</Sub>
          {rows.filter((a) => Object.values(vals[a.no] ?? {}).some(Boolean) || noteRows.includes(a)).map((a) => (
            <View key={a.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 2 }}>
              <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{a.no ? `#${a.no} ` : ''}{a.name}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text2 }}>
                {TEST_CATALOG.filter((c) => vals[a.no]?.[c.key]).map((c) => `${c.short ?? c.name} ${vals[a.no][c.key]} ${c.unit}`).join(' · ')}
              </Text>
              {TEST_CATALOG.filter((c) => vals[a.no]?.[c.key] && !Number.isFinite(Number(vals[a.no][c.key].replace(',', '.')))).map((c) => (
                <Notice key={c.key} tone="bad">{c.name}: "{vals[a.no][c.key]}" sayı değil; kaydedilmez.</Notice>
              ))}
              {notes[a.no]?.injury?.trim() || notes[a.no]?.notes?.trim() ? <Sub>Not: {[notes[a.no]?.injury, notes[a.no]?.notes].filter((x) => x?.trim()).join(' · ')}</Sub> : null}
            </View>
          ))}
          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title={busy ? 'Kaydediliyor…' : `Onayla ve kaydet (${filled} değer)`} onPress={save} disabled={busy} style={{ minWidth: 220 }} />
            <Btn title="Düzenlemeye dön" kind="ghost" onPress={() => setPreview(false)} />
          </Row>
        </Card>
      ) : (
        <Row style={{ flexWrap: 'wrap' }}>
          <Btn title={`Önizle (${filled} değer)`} onPress={() => { setMsg(''); if (!toIso(date)) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.'); if (!filled) return setMsg('Kaydedilecek değer yok.'); setPreview(true); }} style={{ minWidth: 220 }} />
        </Row>
      )}
      {msg ? <Notice tone={saved || msg.includes('kaydedildi') || msg.includes('saklandı') ? 'ok' : 'bad'}>{msg}</Notice> : null}
    </Screen>
  );
}
