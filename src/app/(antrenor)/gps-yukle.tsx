import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { GPS_DOCS } from '@/data/mock';
import { C, F } from '@/theme';

type Picked = { name: string; size: number; dup: boolean };
const EXT = ['pdf', 'xlsx', 'xls', 'csv', 'jpg', 'jpeg', 'png'];
const statusTone = (s: string) => (s.startsWith('Onay') ? 'ok' : s.startsWith('Kontrol') ? 'warn' : s.startsWith('Okunamadı') ? 'bad' : 'run') as 'ok' | 'warn' | 'bad' | 'run';
const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1).replace('.', ',')} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

export default function GpsYukle() {
  const [team, setTeam] = useState('U19');
  const [kind, setKind] = useState<'Antrenman' | 'Maç'>('Antrenman');
  const [date, setDate] = useState('18.12.2026');
  const [session, setSession] = useState('MD-3');
  const [files, setFiles] = useState<Picked[]>([]);
  const [err, setErr] = useState('');

  const pick = async () => {
    setErr('');
    const r = await DocumentPicker.getDocumentAsync({ multiple: true, copyToCacheDirectory: false });
    if (r.canceled) return;
    const next = [...files];
    for (const a of r.assets) {
      const ext = a.name.split('.').pop()?.toLowerCase() ?? '';
      if (!EXT.includes(ext)) { setErr(`${a.name}: desteklenmeyen biçim. PDF, XLSX, XLS, CSV, JPG veya PNG yükle.`); continue; }
      // Mükerrer kontrolü: aynı ad ve boyut, ya da daha önce yüklenmiş belge
      const dup = next.some((f) => f.name === a.name && f.size === (a.size ?? 0)) || GPS_DOCS.some((d) => d.name === a.name);
      next.push({ name: a.name, size: a.size ?? 0, dup });
    }
    setFiles(next);
  };

  const ok = files.filter((f) => !f.dup).length;

  return (
    <Screen title="GPS belgesi yükle" sub="GPS sisteminden aldığın raporu yükle. Yapay zekâ okur, sen kontrol edip onaylarsın." maxWidth={1100}>
      <Card>
        <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>TAKIM</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {['U15', 'U17', 'U19'].map((t) => <Chip key={t} text={`${t} Futbol`} on={team === t} onPress={() => setTeam(t)} />)}
        </View>
        <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>SEANS TÜRÜ</Text>
        <Row>
          {(['Antrenman', 'Maç'] as const).map((k) => <Chip key={k} text={k} on={kind === k} onPress={() => setKind(k)} />)}
        </Row>
        <Row style={{ alignItems: 'flex-start' }}>
          <Field label="Tarih" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" />
          <Field label="Seans (MD günü)" value={session} onChangeText={setSession} placeholder="MD-3" />
        </Row>

        <Pressable accessibilityRole="button" onPress={pick}
          style={({ pressed }) => ({ borderWidth: 2, borderStyle: 'dashed', borderColor: C.greenLine, backgroundColor: pressed ? C.greenLight : '#F7FCFA', borderRadius: 16, paddingVertical: 28, paddingHorizontal: 16, alignItems: 'center', gap: 10 })}>
          <View style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="upload" color={C.white} />
          </View>
          <Text style={{ fontFamily: F.h, fontSize: 16, color: C.text }}>Dosya seç</Text>
          <Sub style={{ textAlign: 'center' }}>Birden fazla dosya aynı anda seçilebilir · dosya başına en çok 25 MB</Sub>
          <Row style={{ gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            {['PDF', 'XLSX', 'XLS', 'CSV', 'JPG', 'PNG'].map((x) => <Pill key={x} text={x} tone="mute" />)}
          </Row>
        </Pressable>
        {err ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.bad }}>{err}</Text> : null}

        {files.map((f, i) => (
          <Row key={i} style={{ padding: 12, borderRadius: 12, borderWidth: 1, borderColor: f.dup ? '#F2C9A0' : C.border2, backgroundColor: f.dup ? '#FFF8F0' : C.white }}>
            <Icon name="file" size={20} color={C.text3} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }} numberOfLines={1}>{f.name}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: f.dup ? C.warn : C.text3 }}>
                {f.dup ? 'Bu belge zaten yüklenmiş. Mükerrer veri oluşmaması için atlanacak.' : kb(f.size)}
              </Text>
            </View>
            <Pill text={f.dup ? 'Mükerrer' : 'Hazır'} tone={f.dup ? 'warn' : 'ok'} />
            <Pressable accessibilityRole="button" accessibilityLabel="Kaldır" onPress={() => setFiles(files.filter((_, k) => k !== i))} hitSlop={8}>
              <Text style={{ fontFamily: F.b, fontSize: 18, color: C.text4 }}>×</Text>
            </Pressable>
          </Row>
        ))}

        <View style={{ backgroundColor: C.bg, borderRadius: 12, padding: 12 }}>
          <Sub>Yapay zekâ okuma, sunucu (Supabase) bağlandığında açılacak. Okunan veriler sen onaylamadan hiçbir sporcunun profiline yazılmaz.</Sub>
        </View>
        <Btn title={files.length ? `Yapay zekâ ile oku (${ok} belge)` : 'Yapay zekâ ile oku'} disabled icon={<Icon name="sparkle" size={18} color={C.white} />} />
      </Card>

      <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
        <Row style={{ justifyContent: 'space-between', padding: 16 }}>
          <H2>Yüklenen belgeler</H2>
          <Sub>Son 30 gün</Sub>
        </Row>
        <ScrollView horizontal>
          <View style={{ minWidth: '100%' }}>
            <View style={{ flexDirection: 'row', backgroundColor: C.bg, paddingVertical: 10, paddingHorizontal: 16 }}>
              {[['Belge', 260], ['Takım', 70], ['Seans', 150], ['Yüklenme', 140], ['Yükleyen', 90], ['Durum', 190]].map(([h, w]) => (
                <Text key={h} style={{ width: w as number, fontFamily: F.b, fontSize: 12, color: C.text3 }}>{h}</Text>
              ))}
            </View>
            {GPS_DOCS.map((d) => (
              <View key={d.name} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderTopWidth: 1, borderColor: C.border3 }}>
                <Text style={{ width: 260, fontFamily: F.b, fontSize: 13, color: C.text }} numberOfLines={1}>{d.name}</Text>
                <Text style={{ width: 70, fontFamily: F.r, fontSize: 13 }}>{d.team}</Text>
                <Text style={{ width: 150, fontFamily: F.r, fontSize: 13 }}>{d.session}</Text>
                <Text style={{ width: 140, fontFamily: F.r, fontSize: 13 }}>{d.at}</Text>
                <Text style={{ width: 90, fontFamily: F.r, fontSize: 13 }}>{d.by}</Text>
                <View style={{ width: 190 }}><Pill text={d.status} tone={statusTone(d.status)} /></View>
              </View>
            ))}
          </View>
        </ScrollView>
      </Card>
    </Screen>
  );
}
