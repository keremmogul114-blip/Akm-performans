// Stresör bazlı toparlanma önerisi (EXOS Regeneration): antrenör editöründe ve sporcunun programında aynı kart
import { Text, View } from 'react-native';

import { regenOf } from '@/data/exosRules';
import { C, F } from '@/theme';

export function ExosRegenCard({ stressor, title = 'Toparlanma önerisi' }: { stressor?: string; title?: string }) {
  const r = regenOf(stressor);
  if (!r) return null;
  return (
    <View accessibilityLabel={`${title}: ${r.tr} stresör`} style={{ borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 12, gap: 6, backgroundColor: C.greenLight }}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{title} · {r.tr} ({r.k})</Text>
      <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>Stresör: {r.stressor}</Text>
      <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>Hedef (Outcome): {r.outcome}</Text>
      {r.outcomeNote ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>Not: {r.outcomeNote}</Text> : null}
      {r.methods.map((m) => (
        <View key={m.m} style={{ gap: 2 }}>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text }}>
            <Text style={{ fontFamily: F.b }}>• {m.m}: </Text>{m.p}
          </Text>
          {m.note ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3, paddingLeft: 12 }}>Not: {m.note}</Text> : null}
        </View>
      ))}
    </View>
  );
}
