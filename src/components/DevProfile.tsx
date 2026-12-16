// Oyuncu gelişim profili: güçlü yanlar, zayıf yanlar, sahadaki görevler (çalışma sayfası).
// Sporcu doldurur; antrenör okur ve yorum yazar.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { Btn, Card, Field, H2, Row, Sub } from '@/components/ui';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

const AREAS = [
  { k: 'teknik', l: 'Teknik' },
  { k: 'taktik', l: 'Taktiksel' },
  { k: 'fiziksel', l: 'Fiziksel' },
  { k: 'psikolojik', l: 'Psikolojik' },
  { k: 'sosyal', l: 'Sosyal / takım içi iletişim' },
];
export const DEV_SECTIONS = [
  {
    k: 'guclu', title: '1. Güçlü yanlarım', sub: 'Devam etmem ve güçlendirmem gereken özelliklerim',
    fields: AREAS, tipTitle: 'Neden önemli?',
    tips: ['Güçlü yanlar maç boyunca kendine güven sağlar.', 'Baskı altında hata yapsan bile oyuna geri dönmeni kolaylaştırır.', 'Oyun kimliğinin temelidir.'],
  },
  {
    k: 'zayif', title: '2. Zayıf yanlarım', sub: 'Geliştirmem gereken özelliklerim — gerçekçi ve yapıcı yaz',
    fields: AREAS, tipTitle: 'Unutma',
    tips: ['Zayıf yanlarını bilmek kötü değildir; gelişimin başlangıç noktasıdır.', 'Bilmediğin bir eksiğini geliştiremezsin.'],
  },
  {
    k: 'gorev', title: '3. Sahadaki görevlerim', sub: 'Pozisyonuma göre sorumluluklarım ve geliştirmem gereken saha davranışları',
    fields: [
      { k: 'pozisyon', l: 'Pozisyonum' },
      { k: 'toplu', l: 'Toplu oyun sorumluluklarım' },
      { k: 'topsuz', l: 'Topsuz oyun sorumluluklarım' },
      { k: 'savunma', l: 'Savunma görevlerim' },
      { k: 'hucum', l: 'Hücum görevlerim' },
      { k: 'gecis', l: 'Geçiş oyunundaki görevlerim (hücum–savunma dönüşümleri)' },
    ],
    tipTitle: 'Neden önemli?',
    tips: ['Futbolda teknik-fiziksel beceri kadar saha görevini bilmek de belirleyicidir.', 'Her pozisyonun kendi "zorunlu minimumları" vardır.'],
  },
];

type Data = Record<string, Record<string, string>>;
type Row0 = { data: Data; coach_note: string | null; updated_at: string };

function useDevProfile(athleteId: string) {
  const [row, setRow] = useState<Row0 | null | undefined>(undefined);
  useEffect(() => {
    supabase.from('dev_profiles').select('data, coach_note, updated_at').eq('athlete_id', athleteId).maybeSingle()
      .then(({ data, error }) => setRow(error ? null : ((data as Row0) ?? null)));
  }, [athleteId]);
  return [row, setRow] as const;
}

const Tips = ({ title, tips }: { title: string; tips: string[] }) => (
  <View style={{ backgroundColor: C.greenLight, borderRadius: 12, padding: 12, gap: 4 }}>
    <Text style={{ fontFamily: F.b, fontSize: 13, color: C.greenDark }}>{title}</Text>
    {tips.map((t) => <Text key={t} style={{ fontFamily: F.r, fontSize: 13, lineHeight: 18, color: C.greenDark }}>• {t}</Text>)}
  </View>
);

// Sporcunun düzenlediği form
export function DevProfileForm({ athleteId }: { athleteId: string }) {
  const [row, setRow] = useDevProfile(athleteId);
  const [d, setD] = useState<Data>({});
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (row) setD(row.data ?? {}); }, [row]);

  if (row === undefined) return <ActivityIndicator color={C.green} />;
  const set = (s: string, f: string, v: string) => { setMsg(null); setD({ ...d, [s]: { ...(d[s] ?? {}), [f]: v } }); };
  const save = async () => {
    setBusy(true);
    const { data, error } = await supabase.from('dev_profiles').upsert({ athlete_id: athleteId, data: d }, { onConflict: 'athlete_id' })
      .select('data, coach_note, updated_at').maybeSingle();
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.message.includes('dev_profiles') ? 'Kaydedilemedi. Antrenörün 0007 güncellemesini yapmamış olabilir.' : trError(error.message) });
    if (data) setRow(data as Row0);
    setMsg({ ok: true, t: 'Kaydedildi. Antrenörün profilini görebilir.' });
  };

  return (
    <>
      {row?.coach_note ? (
        <Card style={{ backgroundColor: C.black }}>
          <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.5, color: C.emerald }}>ANTRENÖR YORUMU</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.white }}>{row.coach_note}</Text>
        </Card>
      ) : null}
      {DEV_SECTIONS.map((s) => (
        <Card key={s.k}>
          <H2>{s.title}</H2>
          <Sub style={{ fontSize: 13 }}>{s.sub}</Sub>
          {s.fields.map((f) => (
            <Field key={f.k} label={f.l} accessibilityLabel={`${s.title.slice(3)}: ${f.l}`} value={d[s.k]?.[f.k] ?? ''} onChangeText={(v) => set(s.k, f.k, v)}
              multiline={f.k !== 'pozisyon'} style={f.k !== 'pozisyon' ? { minHeight: 70, textAlignVertical: 'top', paddingTop: 12 } : undefined} />
          ))}
          <Tips title={s.tipTitle} tips={s.tips} />
        </Card>
      ))}
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet'} onPress={save} disabled={busy} style={{ minWidth: 200 }} />
        {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text> : null}
      </Row>
    </>
  );
}

// Antrenörün sporcu detayında gördüğü özet + yorum
export function DevProfileView({ athleteId, coach }: { athleteId: string; coach?: boolean }) {
  const [row, setRow] = useDevProfile(athleteId);
  const [note, setNote] = useState('');
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => { setNote(row?.coach_note ?? ''); }, [row]);
  if (row === undefined) return null;
  const d = row?.data ?? {};
  const filled = DEV_SECTIONS.some((s) => s.fields.some((f) => d[s.k]?.[f.k]?.trim()));

  const save = async () => {
    const { data, error } = await supabase.from('dev_profiles').upsert({ athlete_id: athleteId, coach_note: note.trim() || null }, { onConflict: 'athlete_id' })
      .select('data, coach_note, updated_at').maybeSingle();
    if (error) return setMsg('Yorum kaydedilemedi. 0007 dosyasının çalıştırıldığından emin ol.');
    if (data) setRow(data as Row0);
    setOpen(false); setMsg('Yorum kaydedildi; sporcu Gelişim profilim ekranında görür.');
  };

  return (
    <Card>
      <H2>Gelişim profili</H2>
      {!filled && <Sub style={{ fontSize: 14 }}>Sporcu gelişim profilini henüz doldurmadı.</Sub>}
      {filled && DEV_SECTIONS.map((s) => {
        const items = s.fields.filter((f) => d[s.k]?.[f.k]?.trim());
        if (!items.length) return null;
        return (
          <View key={s.k} style={{ gap: 6, borderTopWidth: 1, borderColor: C.border3, paddingTop: 10 }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: s.k === 'zayif' ? C.warn : C.greenDark }}>{s.title.replace(/^\d\. /, '').toLocaleUpperCase('tr')}</Text>
            {items.map((f) => (
              <Text key={f.k} style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.text }}>
                <Text style={{ fontFamily: F.b }}>{f.l}: </Text>{d[s.k][f.k]}
              </Text>
            ))}
          </View>
        );
      })}
      {coach && (open ? (
        <>
          <Field label="Antrenör yorumu" accessibilityLabel="Antrenör yorumu" value={note} onChangeText={setNote} multiline style={{ minHeight: 80, textAlignVertical: 'top', paddingTop: 12 }} />
          <Row>
            <Btn title="Yorumu kaydet" onPress={save} style={{ flex: 1 }} />
            <Btn title="Vazgeç" kind="ghost" onPress={() => setOpen(false)} style={{ flex: 1 }} />
          </Row>
        </>
      ) : (
        <View style={{ gap: 6, borderTopWidth: 1, borderColor: C.border3, paddingTop: 10 }}>
          {row?.coach_note ? <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20 }}><Text style={{ fontFamily: F.b }}>Yorumun: </Text>{row.coach_note}</Text> : null}
          <Btn title={row?.coach_note ? 'Yorumu düzenle' : 'Yorum yaz'} kind="ghost" onPress={() => { setMsg(''); setOpen(true); }} />
        </View>
      ))}
      {msg ? <Sub style={{ fontSize: 13 }}>{msg}</Sub> : null}
    </Card>
  );
}
