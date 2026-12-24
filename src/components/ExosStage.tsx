// EXOS basamağı: seçim kartı ve programla karşılaştırma uyarıları. Kurallar: src/data/exosStages.ts
import { Text, View } from 'react-native';

import { Notice } from '@/components/kit';
import { Chip, Sub } from '@/components/ui';
import { EXOS_STAGES, phaseNames, StageKey, stageOf, stageWarnings } from '@/data/exosStages';
import { FitDay } from '@/data/fitness';
import { C, F } from '@/theme';

export function StagePicker({ days, onChange }: { days: FitDay[]; onChange: (k?: StageKey) => void }) {
  const s = stageOf(days);
  const L = ({ b, t }: { b: string; t: string }) => <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.text }}><Text style={{ fontFamily: F.b }}>{b}: </Text>{t}</Text>;
  return (
    <View style={{ gap: 8 }}>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>EXOS basamağı (isteğe bağlı)</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {EXOS_STAGES.map((x) => <Chip key={x.k} text={x.l} on={s?.k === x.k} onPress={() => onChange(s?.k === x.k ? undefined : x.k)} />)}
      </View>
      {s ? (
        <View style={{ gap: 4, backgroundColor: C.greenLight, borderRadius: 10, padding: 12 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{s.who}</Text>
          <L b="Kuvvet fazı" t={phaseNames(s)} />
          <L b="Hareket becerisi" t={s.skill} />
          <L b="Pliometri" t={s.plyo} />
          <L b="Duruş" t={s.stance} />
          <L b="ESD" t={s.esd} />
        </View>
      ) : <Sub>Takvim yaşına değil antrenman yaşına göre seç. Seçersen Kontrol adımı programı bu basamakla karşılaştırır.</Sub>}
    </View>
  );
}
export function StageChecks({ days }: { days: FitDay[] }) {
  const s = stageOf(days);
  if (!s) return null;
  const w = stageWarnings(s, days);
  return w.length ? (
    <Notice tone="warn" title={`${s.l} basamağına göre kontrol et`}>{w.map((x) => `• ${x}.`).join('\n')}</Notice>
  ) : <Notice tone="ok">{`${s.l} basamağıyla çelişen bir şey bulunmadı.`}</Notice>;
}
