// Alttan açılan çekmece (geniş ekranda ortada pencere). Sayfadan çıkmadan ayrıntı göstermek için.
import { ReactNode } from 'react';
import { Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, F } from '@/theme';

export function Sheet({ open, onClose, title, kicker, children, footer, wideTo = 560 }: { open: boolean; onClose: () => void; title: string; kicker?: string; children: ReactNode; footer?: ReactNode; wideTo?: number }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const wide = width >= 700;
  const pb = 16 + (wide ? 0 : insets.bottom);
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: wide ? 'center' : 'flex-end', alignItems: 'center', padding: wide ? 24 : 0 }}>
        <Pressable accessibilityLabel="Kapat" onPress={onClose} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(11,13,12,0.55)' }} />
        <View accessibilityViewIsModal style={{ width: '100%', maxWidth: wideTo, maxHeight: '88%', backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, borderBottomLeftRadius: wide ? 22 : 0, borderBottomRightRadius: wide ? 22 : 0, overflow: 'hidden' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.border2 }}>
            <View style={{ flex: 1 }}>
              {kicker ? <Text style={{ fontFamily: F.b, fontSize: 12, color: C.green }}>{kicker}</Text> : null}
              <Text accessibilityRole="header" style={{ fontFamily: F.h, fontSize: 19, color: C.text }}>{title}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={onClose}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontFamily: F.b, fontSize: 18, color: C.text2 }}>×</Text>
            </Pressable>
          </View>
          <ScrollView style={{ flexShrink: 1 }} contentContainerStyle={{ padding: 20, paddingBottom: footer ? 16 : pb + 8, gap: 12 }}>{children}</ScrollView>
          {footer ? <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: pb, borderTopWidth: 1, borderColor: C.border2, gap: 8 }}>{footer}</View> : null}
        </View>
      </View>
    </Modal>
  );
}
