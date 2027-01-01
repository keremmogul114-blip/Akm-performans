import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useSyncState } from '@/components/kit';
import { BackBtn } from '@/components/Shell';
import { Btn, Card, Choice, Field, H2, Row, Scale, Screen, Sub, SubTabs } from '@/components/ui';
import { KULUP_TABS } from '@/data/tabs';
import { ClubLog, todayKey, useStore } from '@/data/store';
import { icYuk } from '@/data/yuk';
import { mondayOf } from '@/lib/dates';
import { C, F, fmt } from '@/theme';

const CONTENT = ['Isınma', 'Rondo', 'Pas çalışması', 'Pozisyon oyunu', 'Küçük alan oyunu', 'Taktik', 'Duran top', 'Bitiricilik / şut', 'Koşu / kondisyon', 'Sprint', 'Maç simülasyonu', 'Kaleci çalışması'];
const RPE_TXT = ['', 'Çok hafif', 'Hafif', 'Hafif', 'Orta', 'Orta', 'Zor', 'Çok zor', 'Çok zor', 'Maksimale yakın', 'Maksimal'];
const FEEL = ['Çok kötü', 'Kötü', 'Normal', 'İyi', 'Çok iyi'];

export default function Kulup() {
  const { clubLogs, addClubLog, profile } = useStore();
  const [type, setType] = useState<ClubLog['type']>('Antrenman');
  const [minutes, setMinutes] = useState('90');
  const [content, setContent] = useState<string[]>(['Isınma', 'Rondo']);
  const [rpe, setRpe] = useState(0);
  const [feel, setFeel] = useState(0);
  const [pain, setPain] = useState(false);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const sync = useSyncState();

  const min = parseInt(minutes, 10) || 0;
  const load = icYuk(min, rpe);
  const weekTotal = clubLogs.filter((c) => c.date >= mondayOf(todayKey())).reduce((s, c) => s + (icYuk(c.minutes, c.rpe) ?? 0), 0) + (saved ? 0 : load ?? 0);
  const ok = min > 0 && rpe > 0 && feel > 0;

  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true); setErr('');
    const e = await addClubLog({ date: todayKey(), type, minutes: min, rpe, feel, content, pain, note });
    setBusy(false);
    if (e) setErr(e); else setSaved(true);
  };

  return (
    <Screen title="Kulüp antrenmanım" sub="Takımda yaptığını ve nasıl hissettiğini kaydet" back={<BackBtn to="/ana" />}>
      <SubTabs items={KULUP_TABS} />
      <Row style={{ backgroundColor: C.border3, borderRadius: 14, padding: 4, gap: 4 }}>
        {(['Antrenman', 'Maç', 'Bireysel'] as const).map((t) => (
          <Pressable key={t} accessibilityRole="button" aria-selected={type === t} onPress={() => setType(t)}
            style={{ flex: 1, minHeight: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: type === t ? C.white : 'transparent' }}>
            <Text style={{ fontFamily: type === t ? F.b : F.s, fontSize: 14, color: type === t ? C.text : C.text3 }}>{t}</Text>
          </Pressable>
        ))}
      </Row>

      <Card>
        <Row style={{ alignItems: 'flex-start' }}>
          <Field label="Süre (dk)" keyboardType="number-pad" value={minutes} onChangeText={(t) => setMinutes(t.replace(/[^0-9]/g, '').slice(0, 3))} />
          <Field label="Mevki" value={profile?.position || '—'} editable={false} />
        </Row>
      </Card>

      <Card>
        <H2>{type === 'Maç' ? 'Maçta neler oldu?' : 'Antrenmanda neler yaptınız?'}</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {CONTENT.map((c) => {
            const on = content.includes(c);
            return (
              <Pressable key={c} accessibilityRole="checkbox" aria-checked={on} onPress={() => setContent(on ? content.filter((x) => x !== c) : [...content, c])}
                style={{ minHeight: 40, paddingHorizontal: 12, borderRadius: 10, justifyContent: 'center', borderWidth: 1, borderColor: on ? C.green : C.border, backgroundColor: on ? C.greenLight : C.white }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: on ? C.greenDark : C.text2 }}>{c}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>Ne kadar zorlandın?</H2>
          {rpe > 0 && <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>Zorluk (RPE) {rpe}/10 · {RPE_TXT[rpe]}</Text>}
        </Row>
        <Scale n={10} value={rpe} onChange={setRpe} />
        <Row style={{ justifyContent: 'space-between' }}><Sub>Çok hafif</Sub><Sub>Orta</Sub><Sub>Maksimal</Sub></Row>
      </Card>

      <Card>
        <H2>Kendini nasıl hissettin?</H2>
        <Scale value={feel} onChange={setFeel} subs={FEEL} />
      </Card>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2 style={{ flex: 1 }}>Ağrı veya rahatsızlık var mı?</H2>
          <Choice label="Yok" on={!pain} onPress={() => setPain(false)} tone="dark" style={{ width: 64 }} />
          <Choice label="Var" on={pain} onPress={() => setPain(true)} tone="dark" style={{ width: 64 }} />
        </Row>
        {pain && <Sub style={{ color: C.warn }}>Antrenörünün sporcu listesinde işaretlenecek. Ağrıyan bölgeyi nota yaz.</Sub>}
      </Card>

      <Card>
        <H2>Not (isteğe bağlı)</H2>
        <Field multiline value={note} onChangeText={setNote} placeholder="Örn. son 20 dk bacaklarım ağırdı, presli oyunda çok koştum." style={{ minHeight: 84, paddingTop: 12, textAlignVertical: 'top', fontFamily: F.r, fontSize: 15 }} />
      </Card>

      <View style={{ backgroundColor: C.black, borderRadius: 14, padding: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View>
          <Text style={{ fontFamily: F.m, fontSize: 13, color: C.onDark }}>Antrenman yükü (süre × zorluk)</Text>
          <Text style={{ fontFamily: F.m, fontSize: 13, color: C.onDark }}>Bu haftaki kulüp kayıtların: {fmt(weekTotal)} AU</Text>
        </View>
        <Text style={{ fontFamily: F.hBlack, fontSize: 28, color: C.emerald }}>{load == null ? '— AU' : `${fmt(load)} AU`}</Text>
      </View>

      {saved ? (
        <View style={{ backgroundColor: C.greenLight, borderColor: C.greenLine, borderWidth: 1, borderRadius: 14, padding: 14, gap: 6 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.greenDark }}>{sync.n ? 'Cihazına kaydedildi · bağlantı gelince antrenörüne iletilecek.' : 'Kaydedildi · antrenörüne iletildi.'}</Text>
          <Pressable onPress={() => { setSaved(false); setRpe(0); setFeel(0); setNote(''); }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>Yeni kayıt ekle</Text>
          </Pressable>
        </View>
      ) : (
        <>
          {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
          <Btn title={busy ? 'Kaydediliyor…' : ok ? 'Kaydet' : 'Süre, zorluk ve hissini seç'} disabled={!ok || busy} onPress={save} />
        </>
      )}
    </Screen>
  );
}
