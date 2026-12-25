// Excel'den toplu sporcu ekleme (antrenör). Dosya okunur, satırlar kontrol edilir, sunucudaki sporcu-ekle
// fonksiyonu hesapları onaylı açar. Geçici şifreler yalnız bu ekranda gösterilir ve Excel olarak indirilebilir.
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Card, Row, Sub } from '@/components/ui';
import { normGroup } from '@/data/groups';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type In = { full_name: string; email: string; team_group: string; team_name: string; position: string; birth_year: number | null; sex: string; password: string; problem?: string };
type Res = { i: number; email: string; name: string; password?: string | null; athlete_no?: number | null; error?: string };

const HEAD = ['Ad soyad', 'E-posta', 'Grup (Sporcu/Sedanter)', 'Takım', 'Mevki', 'Doğum yılı', 'Cinsiyet (E/K)', 'Şifre (boş bırakılabilir)'];
const KEYS: [RegExp, keyof In][] = [
  [/^(ad|isim|ad ?soyad|adı ?soyadı|sporcu)/, 'full_name'],
  [/(e-?posta|e-?mail|mail)/, 'email'],
  [/^(grup|kategori)/, 'team_group'],
  [/^(takım|takim|kulüp|kulup)/, 'team_name'],
  [/^(mevki|pozisyon)/, 'position'],
  [/^(doğum|dogum|yıl|yil)/, 'birth_year'],
  [/^(cinsiyet)/, 'sex'],
  [/^(şifre|sifre|parola)/, 'password'],
];

// Kişinin adı ya da e-postası sanılmaması gereken sütunlar
const SKIP = /(^| )(no|numara\S*)\.?$|^adres|veli|anne|baba/;
// "E-MAIL" Türkçe küçültülünce "e-maıl" olur; başlıklar ı/i ayrımı olmadan karşılaştırılır
const headKey = (s: unknown) => low(s).replace(/ı/g, 'i');
// E-posta Türkçe kurala göre küçültülmez: IRMAK@… → irmak@…
const mailOf = (s: unknown) => String(s ?? '').trim().replace(/İ/g, 'i').toLowerCase();
const low = (s: unknown) => String(s ?? '').trim().toLocaleLowerCase('tr-TR');
// Boş ya da Sedanter dışındaki her yazım (U17, atlet, futbol…) Sporcu sayılır
const groupOf = (v: string) => normGroup(v) || 'Sporcu';
function sexOf(v: string) {
  const s = low(v);
  if (!s) return '';
  if (s === 'e' || s.startsWith('erk')) return 'E';
  if (s === 'k' || s.startsWith('kad') || s.startsWith('kız') || s.startsWith('kiz')) return 'K';
  return '?';
}

export function parseRows(rows: unknown[][]): In[] | string {
  if (!rows.length) return 'Dosya boş.';
  const head = rows[0].map(headKey);
  const col = new Map<keyof In, number>();
  head.forEach((h, i) => { const k = SKIP.test(h) ? undefined : KEYS.find(([re]) => re.test(h)); if (k && !col.has(k[1])) col.set(k[1], i); });
  if (!col.has('full_name') || !col.has('email')) return 'İlk satırda "Ad soyad" ve "E-posta" başlıkları bulunamadı. Şablonu indirip onu doldur.';
  const get = (r: unknown[], k: keyof In) => (col.has(k) ? r[col.get(k)!] : '');
  const seen = new Set<string>();
  const out: In[] = [];
  for (const r of rows.slice(1)) {
    if (r.every((c) => String(c ?? '').trim() === '')) continue;
    const y = get(r, 'birth_year');
    const year = y instanceof Date ? y.getFullYear() : String(y ?? '').trim() ? Number(String(y).trim()) : null;
    const rawGroup = String(get(r, 'team_group') ?? '').trim();
    const x: In = {
      full_name: String(get(r, 'full_name') ?? '').trim(),
      email: mailOf(get(r, 'email')),
      team_group: groupOf(rawGroup),
      team_name: String(get(r, 'team_name') ?? '').trim().slice(0, 60),
      position: String(get(r, 'position') ?? '').trim(),
      birth_year: year !== null && Number.isFinite(year) ? year : null,
      sex: sexOf(String(get(r, 'sex') ?? '')),
      password: String(get(r, 'password') ?? '').trim(),
    };
    const p: string[] = [];
    if (!x.full_name) p.push('ad soyad yok');
    if (!/^[\x21-\x7e]+@[\x21-\x7e]+\.[\x21-\x7e]+$/.test(x.email)) p.push('e-posta geçersiz');
    else if (seen.has(x.email)) p.push('e-posta listede iki kez');
    if (year !== null && !(Number.isInteger(year) && year >= 1940 && year <= new Date().getFullYear())) p.push('doğum yılı geçersiz');
    if (x.sex === '?') p.push('cinsiyet E ya da K olmalı');
    if (x.password && x.password.length < 6) p.push('şifre en az 6 karakter');
    seen.add(x.email);
    if (p.length) x.problem = p.join(', ');
    out.push(x);
  }
  if (!out.length) return 'Dosyada sporcu satırı yok.';
  if (out.length > 100) return 'Bir seferde en çok 100 sporcu eklenebilir. Listeyi böl.';
  return out;
}

async function downloadTemplate() {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const h = HEAD.map((value) => ({ value, fontWeight: 'bold' as const }));
  const ex = ['Emir Aydın', 'emir@ornek.com', 'Sporcu', 'Körfezspor U17', 'Orta saha', 2009, 'E', ''].map((value) => ({ value }));
  await writeXlsxFile([h, ex] as never, { columns: [{ width: 22 }, { width: 26 }, { width: 20 }, { width: 20 }, { width: 14 }, { width: 11 }, { width: 14 }, { width: 22 }], stickyRowsCount: 1 })
    .toFile('AKM_sporcu_listesi.xlsx');
}

async function downloadPasswords(res: Res[]) {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const rows = [['Sporcu No', 'Ad soyad', 'E-posta', 'Geçici şifre'].map((value) => ({ value, fontWeight: 'bold' as const })),
    ...res.filter((r) => !r.error).map((r) => [r.athlete_no ?? '', r.name, r.email, r.password ?? '(Excel\'deki şifre)'].map((value) => ({ value })))];
  await writeXlsxFile(rows as never, { columns: [{ width: 10 }, { width: 22 }, { width: 26 }, { width: 18 }] }).toFile('AKM_sporcu_girisleri.xlsx');
}

export function ImportAthletes({ onDone }: { onDone: () => void }) {
  const [rows, setRows] = useState<In[] | null>(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Res[] | null>(null);

  const pick = async () => {
    setErr(''); setRes(null);
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], copyToCacheDirectory: true });
    if (r.canceled || !r.assets?.[0]) return;
    try {
      const a = r.assets[0];
      const input = a.file ?? (await (await fetch(a.uri)).blob());
      const { readSheet } = await import('read-excel-file/browser');
      const p = parseRows((await readSheet(input)) as unknown[][]);
      if (typeof p === 'string') { setRows(null); return setErr(p); }
      setRows(p);
    } catch {
      setRows(null); setErr('Dosya okunamadı. Excel (.xlsx) dosyası seç.');
    }
  };

  const ok = rows?.filter((x) => !x.problem) ?? [];
  const bad = rows?.filter((x) => x.problem) ?? [];

  const send = async () => {
    setBusy(true); setErr('');
    const { data, error } = await supabase.functions.invoke('sporcu-ekle', {
      body: { rows: ok.map(({ problem, ...x }) => ({ ...x, birth_year: x.birth_year ?? undefined })) },
    });
    setBusy(false);
    if (error) {
      let m = '';
      try { m = (await (error as { context?: Response }).context?.json())?.error ?? ''; } catch {}
      if (m) return setErr(m);
      onDone(); // yanıt yolda kaybolduysa hesaplar açılmış olabilir: liste yenilensin
      return setErr('Sunucudan yanıt alınamadı; hesapların bir kısmı açılmış olabilir. Bağlantını kontrol edip aynı listeyi yeniden gönder. "Zaten hesap var" çıkan sporcuya sayfasından yeni şifre ver.');
    }
    const list = ((data as { results?: Res[] })?.results ?? []).map((x) => ({ ...x, name: x.name || ok[x.i]?.full_name }));
    setRes(list); setRows(null);
    if (list.some((x) => !x.error)) onDone();
  };

  const added = res?.filter((x) => !x.error) ?? [];
  const failed = res?.filter((x) => x.error) ?? [];

  return (
    <Card>
      <Text style={{ fontFamily: F.h, fontSize: 16 }}>Excel'den toplu ekle</Text>
      <Sub style={{ fontSize: 14, lineHeight: 20 }}>
        Şablonu indir, sporcuları doldur, dosyayı seç. Hesaplar onaylı açılır ve sporcu numaraları sırayla verilir. Şifre sütununu boş bırakırsan geçici şifre üretilir. Sporcu ilk girişte KVKK onayını kendisi verir. T.C. kimlik numarası istenmez.
      </Sub>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title="Şablonu indir" kind="ghost" onPress={downloadTemplate} style={{ minHeight: 44 }} />
        <Btn title={rows ? 'Başka dosya seç' : 'Excel dosyası seç'} onPress={pick} style={{ minHeight: 44 }} />
      </Row>
      {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}

      {rows && (
        <View style={{ gap: 8 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{ok.length} sporcu eklenmeye hazır{bad.length ? ` · ${bad.length} satırda sorun var` : ''}</Text>
          {rows.slice(0, 60).map((x, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 8, paddingVertical: 6, borderTopWidth: 1, borderColor: C.border3 }}>
              <Text style={{ width: 24, fontFamily: F.m, fontSize: 13, color: C.text4 }}>{i + 2}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{x.full_name || '—'} <Text style={{ fontFamily: F.r, color: C.text3 }}>· {x.email || '—'}</Text></Text>
                <Text style={{ fontFamily: F.r, fontSize: 13, color: x.problem ? C.bad : C.text3 }}>
                  {x.problem ?? [x.team_group, x.team_name, x.position, x.birth_year, x.sex === 'E' ? 'Erkek' : x.sex === 'K' ? 'Kadın' : ''].filter(Boolean).join(' · ')}
                </Text>
              </View>
            </View>
          ))}
          {rows.length > 60 && <Sub>… ve {rows.length - 60} satır daha</Sub>}
          {bad.length > 0 && <Sub>Sorunlu satırlar eklenmez. Excel'de düzeltip dosyayı yeniden seçebilirsin.</Sub>}
          <Btn title={busy ? 'Hesaplar açılıyor…' : `${ok.length} sporcuyu ekle`} disabled={busy || !ok.length} onPress={send} />
        </View>
      )}

      {res && (
        <View style={{ gap: 8 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: added.length ? C.greenDark : C.bad }}>
            {added.length} sporcu eklendi{failed.length ? ` · ${failed.length} eklenemedi` : ''}
          </Text>
          {added.length > 0 && (
            <>
              <Sub style={{ fontSize: 14, lineHeight: 20 }}>Giriş bilgilerini şimdi indir ve sporculara ilet. Geçici şifreler bu ekrandan çıkınca bir daha gösterilmez; unutulursa sporcunun sayfasından yeni şifre verebilirsin.</Sub>
              <Btn title="Giriş bilgilerini indir (Excel)" onPress={() => downloadPasswords(added)} />
            </>
          )}
          {[...added, ...failed].map((x) => (
            <View key={x.email + x.i} style={{ paddingVertical: 6, borderTopWidth: 1, borderColor: C.border3 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{x.athlete_no ? `No ${x.athlete_no} · ` : ''}{x.name} <Text style={{ fontFamily: F.r, color: C.text3 }}>· {x.email}</Text></Text>
              <Text style={{ fontFamily: F.m, fontSize: 13, color: x.error ? C.bad : C.text2 }}>{x.error ?? (x.password ? `Geçici şifre: ${x.password}` : 'Excel\'deki şifre kullanıldı')}</Text>
            </View>
          ))}
        </View>
      )}
    </Card>
  );
}
