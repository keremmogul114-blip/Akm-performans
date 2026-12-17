// Seçili takım grubunun bugünkü sezon dönemi ve haftalık hedef yükü.
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { diffDays, today, trDate } from '@/lib/dates';
import { KINDS, nextPhase, Phase, phaseOn } from '@/data/season';
import { C, F, fmt } from '@/theme';

export function PhaseBanner({ list }: { list: Phase[] | null }) {
  if (!list || !list.length) return null;
  const p = phaseOn(list), n = nextPhase(list);
  if (!p && !n) return null;
  const k = p ? KINDS[p.kind] : null;
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push('/sezon')}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: C.border2, backgroundColor: C.white }}>
      <View style={{ width: 6, alignSelf: 'stretch', borderRadius: 3, backgroundColor: k?.c ?? C.border }} />
      <View style={{ flex: 1 }}>
        {p ? (
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>
            {k!.l} · {p.name} <Text style={{ fontFamily: F.r, color: C.text3 }}>· {diffDays(today(), p.ends_on) + 1} gün kaldı</Text>
          </Text>
        ) : <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>Şu an planlı dönem yok</Text>}
        <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>
          {[p?.load_target ? `Haftalık hedef yük ${fmt(p.load_target)} AU` : null, n ? `Sonraki: ${KINDS[n.kind].l} · ${n.name} (${trDate(n.starts_on)})` : null].filter(Boolean).join(' · ')}
        </Text>
      </View>
      <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>Plan ›</Text>
    </Pressable>
  );
}
