// Hafta seçici: sporcu ve antrenör program ekranlarında ortak.
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Row } from '@/components/ui';
import { addDays, dayNum, longDate, today, trDate } from '@/lib/dates';
import { C, F } from '@/theme';

export function WeekStrip({ start, sel, onSel, label, mark }: {
  start: string; sel: string; onSel: (k: string) => void; label: (k: string) => string; mark: (k: string) => 'done' | 'has' | 'match' | null;
}) {
  const t = today();
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {Array.from({ length: 7 }, (_, i) => addDays(start, i)).map((k) => {
        const on = k === sel;
        const m = mark(k);
        return (
          <Pressable key={k} accessibilityRole="button" aria-selected={on} accessibilityLabel={longDate(k)} onPress={() => onSel(k)}
            style={{ flex: 1, minWidth: 0, paddingVertical: 10, borderRadius: 14, alignItems: 'center', gap: 2, borderWidth: k === t && !on ? 2 : 1,
              borderColor: on ? C.green : k === t ? C.green : C.border, backgroundColor: on ? C.green : m === 'match' ? C.black : C.white }}>
            <Text numberOfLines={1} style={{ fontFamily: F.b, fontSize: 12, color: on || m === 'match' ? C.white : C.text3 }}>{label(k)}</Text>
            <Text style={{ fontFamily: F.h, fontSize: 17, color: on || m === 'match' ? C.white : C.text }}>{dayNum(k)}</Text>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: m === 'done' ? (on ? C.white : C.green) : m === 'has' ? (on ? C.white : C.text4) : 'transparent' }} />
          </Pressable>
        );
      })}
    </View>
  );
}

export function WeekNav({ start, setOffset, offset }: { start: string; offset: number; setOffset: (n: number) => void }) {
  return (
    <Row style={{ justifyContent: 'space-between' }}>
      <Pressable accessibilityRole="button" accessibilityLabel="Önceki hafta" onPress={() => setOffset(offset - 1)} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="back" size={20} color={C.text2} />
      </Pressable>
      <Pressable accessibilityRole="button" onPress={() => setOffset(0)} disabled={offset === 0} style={{ minHeight: 44, justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text2 }}>{trDate(start).slice(0, 5)} – {trDate(addDays(start, 6))}{offset !== 0 ? '  ·  bu haftaya dön' : ''}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel="Sonraki hafta" onPress={() => setOffset(offset + 1)} style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="chevron" size={20} color={C.text2} />
      </Pressable>
    </Row>
  );
}

