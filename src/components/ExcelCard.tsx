// Seçilen sporcuların kayıtlarını Excel'e aktarma kartı (yalnız web)
import { useState } from 'react';
import { Text } from 'react-native';

import { Btn, Card, Chip, H2, Row, Sub } from '@/components/ui';
import { addDays, mondayOf, today, trDate } from '@/lib/dates';
import { exportExcel } from '@/lib/excel';
import { Profile } from '@/lib/supabase';
import { C, F } from '@/theme';

const RANGES: { label: string; from: () => string }[] = [
  { label: 'Bu hafta', from: () => mondayOf(today()) },
  { label: 'Son 4 hafta', from: () => addDays(today(), -27) },
  { label: 'Bu ay', from: () => today().slice(0, 8) + '01' },
  { label: 'Son 3 ay', from: () => addDays(today(), -89) },
];

export function ExcelCard({ people, label }: { people: Profile[]; label: string }) {
  const [r, setR] = useState(1);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const from = RANGES[r].from(), to = today();
  const go = async () => {
    setBusy(true); setMsg(null);
    try { setMsg('İndirildi · ' + (await exportExcel(people, from, to)) + ' satır'); }
    catch (e) { setMsg('Oluşturulamadı: ' + (e as Error).message); }
    setBusy(false);
  };
  return (
    <Card style={{ gap: 10 }}>
      <H2>Excel'e aktar</H2>
      <Sub style={{ fontSize: 14 }}>{label} · {trDate(from)} – {trDate(to)}. Sayfalar: Özet, Yoklama, Günlük durum, Antrenman yükü, Testler, CMJ, GPS, Randevular.</Sub>
      <Row style={{ flexWrap: 'wrap' }}>{RANGES.map((x, i) => <Chip key={x.label} text={x.label} on={r === i} onPress={() => setR(i)} />)}</Row>
      <Btn title={busy ? 'Hazırlanıyor…' : 'Excel dosyasını indir'} onPress={go} disabled={busy} />
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: msg.startsWith('İndirildi') ? C.greenDark : C.bad }}>{msg}</Text> : null}
    </Card>
  );
}
