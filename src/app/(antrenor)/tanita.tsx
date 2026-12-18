// Antrenör: Tanita vücut analizi. Dosyadan aktar (Tanita CSV / Excel) ya da elle gir; sporcunun geçmişini gör.
import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';

import { BodyCompCard } from '@/components/BodyCompCard';
import { Btn, Card, Chip, Field, H2, Row, Screen, Sub } from '@/components/ui';
import { normName, saveBodyRows } from '@/data/bodycomp';
import { useStore } from '@/data/store';
import { parseTr, today, trDate } from '@/lib/dates';
import { BodyRow, FIELDS, parseTanitaPdfText, showVal, parseTanitaRows, parseTanitaText } from '@/lib/parseTanita';
import { pdfText } from '@/lib/pdfText';
import { supabase } from '@/lib/supabase';
import { C, dec, F } from '@/theme';

type Ath = { id: string; full_name: string; athlete_no: number | null; team_group: string | null };
type Row2 = BodyRow & { athlete_id?: string; how?: 'ad' | 'no' | 'secili' };

export default function Tanita() {
  const { demo } = useStore();
  const prm = useLocalSearchParams<{ a?: string }>();
  const [aths, setAths] = useState<Ath[]>([]);
  const [sel, setSel] = useState<string | null>(prm.a ?? null);
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row2[] | null>(null);
  const [file, setFile] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [ver, setVer] = useState(0); // kayıttan sonra kartı yenile

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('id, full_name, athlete_no, team_group').eq('role', 'sporcu').not('approved_at', 'is', null).order('full_name')
      .then(({ data }) => setAths((data as Ath[]) ?? []));
  }, [demo]);

  const selAth = aths.find((a) => a.id === sel);
  const list = useMemo(() => {
    const s = normName(q);
    const f = s ? aths.filter((a) => normName(a.full_name).includes(s) || String(a.athlete_no ?? '') === q.trim()) : aths;
    return f.slice(0, 12);
  }, [aths, q]);

  // Dosyadaki ad / sporcu no ile eşleştir; bulunamayan satır seçili sporcuya gider
  // single: dosyada tek kişi var (ör. PDF raporu); ancak o zaman tanınmayan ad seçili sporcuya yazılır
  const match = (r: BodyRow, single: boolean): Row2 => {
    if (r.name) {
      const nn = normName(r.name);
      const a = aths.find((x) => normName(x.full_name) === nn);
      if (a) return { ...r, athlete_id: a.id, how: 'ad' };
      // Uygulamadaki ad dosyadakinin parçasıysa (ör. "Kerem" ↔ "Ahmet Kerem Mogul") ve tek kişiye uyuyorsa
      const words = nn.split(' ');
      const part = aths.filter((x) => { const w = normName(x.full_name).split(' '); return w.length && w.every((y) => words.includes(y)); });
      if (part.length === 1) return { ...r, athlete_id: part[0].id, how: 'ad' };
      if (sel && single) return { ...r, athlete_id: sel, how: 'secili' };
    }
    if (r.ext_id && /^\d+$/.test(r.ext_id)) { const a = aths.find((x) => String(x.athlete_no) === r.ext_id); if (a && !r.name) return { ...r, athlete_id: a.id, how: 'no' }; }
    if (!r.name && sel) return { ...r, athlete_id: sel, how: 'secili' };
    return { ...r };
  };
  const matchAll = (list: BodyRow[]) => {
    const single = new Set(list.filter((r) => r.name).map((r) => normName(r.name!))).size <= 1;
    return list.map((r) => match(r, single));
  };
  useEffect(() => { if (rows) setRows(matchAll(rows)); }, [sel]); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = async () => {
    setMsg(null);
    const r = await DocumentPicker.getDocumentAsync({ multiple: true, type: ['application/pdf', 'text/csv', 'text/plain', 'text/comma-separated-values', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '*/*'], copyToCacheDirectory: true });
    if (r.canceled || !r.assets?.length) return;
    setBusy(true);
    const all: BodyRow[] = [];
    const errs: string[] = [];
    for (const a of r.assets) {
    try {
      const blob: Blob = a.file ?? (await (await fetch(a.uri)).blob());
      let p: BodyRow[] | string;
      if (/\.pdf$/i.test(a.name) || a.mimeType === 'application/pdf') {
        p = parseTanitaPdfText(await pdfText(await blob.arrayBuffer()));
      } else if (/\.xlsx$/i.test(a.name)) {
        const { readSheet } = await import('read-excel-file/browser');
        p = parseTanitaRows((await readSheet(blob)) as unknown[][]);
      } else {
        const buf = await blob.arrayBuffer();
        let text = new TextDecoder('utf-8').decode(buf);
        if (text.includes('\uFFFD')) text = new TextDecoder('windows-1254').decode(buf); // Türkçe Windows CSV
        p = parseTanitaText(text);
      }
      if (typeof p === 'string') errs.push(`${a.name}: ${p}`); else all.push(...p);
    } catch {
      errs.push(`${a.name}: okunamadı. Tanita PDF raporu, CSV ya da Excel (.xlsx) dosyası seç.`);
    }
    }
    setBusy(false);
    if (errs.length) setMsg({ ok: false, t: errs.join('\n') });
    if (!all.length) { setRows(null); return; }
    setFile(r.assets.length > 1 ? `${r.assets.length} dosya` : r.assets[0].name); setRows(matchAll(all));
  };

  const ready = (rows ?? []).filter((r) => r.athlete_id && !(r.problem && /tarih|değeri yok/.test(r.problem)));
  const save = async () => {
    setBusy(true);
    const e = await saveBodyRows(ready as (BodyRow & { athlete_id: string })[]);
    setBusy(false);
    if (e) return setMsg({ ok: false, t: e });
    setMsg({ ok: true, t: `${ready.length} ölçüm kaydedildi.` });
    setRows(null); setFile(''); setVer(ver + 1);
  };

  if (demo) return <Screen title="Tanita"><Card><Sub style={{ fontSize: 14 }}>Örnek modda ölçüm aktarılamaz.</Sub></Card></Screen>;

  return (
    <Screen title="Tanita" sub="Vücut analizi: dosyadan aktar ya da elle gir">
      <Card>
        <H2>1 · Sporcu</H2>
        <TextInput value={q} onChangeText={setQ} placeholder="İsim ya da sporcu no ara" placeholderTextColor={C.text4} accessibilityLabel="Sporcu ara"
          style={{ minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: C.border, paddingHorizontal: 14, fontFamily: F.m, fontSize: 16, color: C.text, backgroundColor: C.white }} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {list.map((a) => <Chip key={a.id} text={a.full_name} on={sel === a.id} onPress={() => setSel(sel === a.id ? null : a.id)} />)}
        </View>
        <Sub style={{ fontSize: 13 }}>Dosyada sporcu adı varsa satırlar ada göre kendiliğinden eşleşir; ad yoksa seçtiğin sporcuya kaydedilir.</Sub>
      </Card>

      <Card>
        <H2>2 · Dosyadan aktar</H2>
        <Sub style={{ fontSize: 14, lineHeight: 20 }}>Tanita'nın PDF raporunu (bir seferde birden çok seçebilirsin), CSV dosyasını ya da Excel tablosunu seç. Tarih, kilo, yağ, kas, kemik, sıvı, iç yağlanma, BMR, metabolik yaş, bölgesel değerler ve protein, mineral, iskelet kası, fit puanı okunur.</Sub>
        <Btn title={busy && !rows ? 'Okunuyor…' : rows ? 'Başka dosya seç' : 'Dosya seç (PDF / CSV / Excel)'} onPress={pick} disabled={busy} />
        {rows && (
          <View style={{ gap: 0 }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>{file} · {rows.length} ölçüm · {ready.length} kaydedilecek</Text>
            {rows.map((r, i) => {
              const a = aths.find((x) => x.id === r.athlete_id);
              const fatal = !r.athlete_id || (r.problem && /tarih|değeri yok/.test(r.problem));
              return (
                <View key={i} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8, gap: 2, opacity: fatal ? 0.75 : 1 }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{r.measured_on ? trDate(r.measured_on) : 'Tarih yok'}{r.measured_at ? ` · ${r.measured_at}` : ''}</Text>
                    <Text style={{ fontFamily: F.s, fontSize: 13, color: a ? C.greenDark : C.bad }}>
                      {a ? `${a.full_name}${r.how === 'secili' ? ' (seçili)' : ''}${r.name && normName(r.name) !== normName(a.full_name) ? ` ← dosyada: ${r.name}` : ''}` : r.name ? `"${r.name}" bulunamadı · yukarıdan sporcuyu seç` : 'Sporcu seç'}
                    </Text>
                  </Row>
                  <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>
                    {FIELDS.filter((f) => r[f.k] != null).map((f) => `${f.l} ${showVal(r[f.k] as number, f.dp)}${f.u ? ' ' + f.u : ''}`).join(' · ') || '—'}
                  </Text>
                  {r.problem ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.bad }}>{r.problem}</Text> : null}
                </View>
              );
            })}
            <Btn title={busy ? 'Kaydediliyor…' : `${ready.length} ölçümü kaydet`} kind="emerald" onPress={save} disabled={busy || !ready.length} />
          </View>
        )}
        {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
      </Card>

      <Manual athlete={selAth} onSaved={() => setVer(ver + 1)} />

      {selAth ? <BodyCompCard key={`${selAth.id}-${ver}`} athleteId={selAth.id} coach title={`${selAth.full_name} · ölçümler`} /> : null}
    </Screen>
  );
}

const MANUAL = ['weight', 'fat_pct', 'muscle_mass', 'bone_mass', 'water_pct', 'visceral', 'bmr_kcal', 'metabolic_age'] as const;

function Manual({ athlete, onSaved }: { athlete?: Ath; onSaved: () => void }) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(trDate(today()));
  const [v, setV] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const save = async () => {
    if (!athlete) return setMsg({ ok: false, t: 'Önce yukarıdan sporcuyu seç.' });
    const d = parseTr(date);
    if (!d) return setMsg({ ok: false, t: 'Tarihi GG.AA.YYYY biçiminde yaz.' });
    const text = ['Tarih,' + MANUAL.map((k) => k).join(','), [d, ...MANUAL.map((k) => (v[k] ?? '').replace(',', '.'))].join(',')].join('\n');
    // Aynı denetimden geçsin diye başlıklı tablo olarak oku
    const rows = parseTanitaText(text.replace('weight', 'Kilo').replace('fat_pct', 'Yağ %').replace('muscle_mass', 'Kas kütlesi').replace('bone_mass', 'Kemik').replace('water_pct', 'Su %').replace('visceral', 'Viseral').replace('bmr_kcal', 'BMR').replace('metabolic_age', 'Metabolik yaş'));
    if (typeof rows === 'string' || !rows[0]) return setMsg({ ok: false, t: 'En az kilo ya da yağ oranını yaz.' });
    if (rows[0].problem) return setMsg({ ok: false, t: rows[0].problem });
    const e = await saveBodyRows([{ ...rows[0], raw: { kaynak: 'elle' }, athlete_id: athlete.id }]);
    if (e) return setMsg({ ok: false, t: e });
    setMsg({ ok: true, t: `${athlete.full_name} için ${trDate(d)} ölçümü kaydedildi.` }); setV({}); onSaved();
  };
  return (
    <Card>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(!open)} style={{ minHeight: 44, justifyContent: 'center' }}>
        <H2>{open ? '− ' : '+ '}Elle gir{athlete ? ` · ${athlete.full_name}` : ''}</H2>
      </Pressable>
      {open && (
        <>
          <Field label="Tarih" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: 'auto' }} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {MANUAL.map((k) => {
              const f = FIELDS.find((x) => x.k === k)!;
              return (
                <View key={k} style={{ flexBasis: 150, flexGrow: 1 }}>
                  <Field label={`${f.l}${f.u ? ` (${f.u})` : ''}`} value={v[k] ?? ''} onChangeText={(t) => setV({ ...v, [k]: t.replace(/[^0-9.,]/g, '') })} keyboardType="decimal-pad" />
                </View>
              );
            })}
          </View>
          {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
          <Btn title="Kaydet" kind="emerald" onPress={save} />
        </>
      )}
    </Card>
  );
}
