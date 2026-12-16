import { Text } from 'react-native';

import { Card, Sub } from '@/components/ui';
import { segLabel } from '@/data/cycle';
import { C, F } from '@/theme';

// Haftalık döngüden günün çerçevesi (antrenman türü, süre, odak, yük planı)
export function CycleCard({ md, f, used = [] }: { md: string; f: Record<string, string>; used?: string[] }) {
  const facts = [
    f.sure && `${f.sure} dk`,
    f.saha === '+' && 'Saha', f.salon === '+' && 'Salon',
    f.plan,
  ].filter(Boolean).join(' · ');
  const lines = [
    ['Gelişim alanı', f.gelisim], ['Mobilite / önleme', f.mobilite], ['Vücut bölümü', f.bolge],
    ['Isınma', [f.beceri, f.plio, f.ozellik].filter(Boolean).join(' · ')],
    ['Ana bölüm', [f.taktik, f.oyun, f.siddet].filter(Boolean).join(' · ')],
    ['Hedef yük', [f.mesafe && `Mesafe %${f.mesafe}`, f.hsr && `HSR %${f.hsr}`, f.sprint && `Sprint %${f.sprint}`].filter(Boolean).join(' · ')],
    ['Not', f.not],
  ].filter(([, v]) => v && v !== '-' && v !== '−');
  return (
    <Card style={{ gap: 8, borderLeftWidth: 4, borderLeftColor: C.emerald }}>
      <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.8, color: C.green }}>{md} · HAFTALIK DÖNGÜ</Text>
      <Text style={{ fontFamily: F.h, fontSize: 18, color: C.text }}>{[f.tur, f.odak].filter(Boolean).join(' · ')}</Text>
      {facts ? <Sub style={{ fontSize: 13 }}>{facts}</Sub> : null}
      {used.length ? <Text style={{ fontFamily: F.b, fontSize: 12, color: C.greenDark }}>Sana özel: {used.map(segLabel).join(' · ')}</Text> : null}
      {lines.map(([l, v]) => (
        <Text key={l} style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.text2 }}><Text style={{ fontFamily: F.b, color: C.text }}>{l}: </Text>{v}</Text>
      ))}
    </Card>
  );
}
