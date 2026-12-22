// Sayfa başlığındaki "i" düğmesi: o sayfada neyin nasıl yapılacağını anlatır (metinler: data/help.ts).
import { usePathname } from 'expo-router';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { conceptsFor, helpFor } from '@/data/help';
import { C, F } from '@/theme';

export function HelpButton({ dark }: { dark?: boolean }) {
  const path = usePathname();
  const h = helpFor(path);
  const cs = conceptsFor(path);
  const [open, setOpen] = useState(false);
  const [more, setMore] = useState(false);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  if (!h) return null;
  const wide = width >= 700;
  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel="Bu sayfa nasıl kullanılır" onPress={() => { setMore(false); setOpen(true); }} hitSlop={8}
        style={({ pressed }) => ({ width: 44, height: 44, borderRadius: 22, borderWidth: 1.5, borderColor: dark ? 'rgba(255,255,255,0.35)' : C.border, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
        <Text style={{ fontFamily: F.hBlack, fontSize: 15, color: dark ? C.white : C.green, marginTop: -1 }}>i</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Kapat" onPress={() => setOpen(false)}
          style={{ flex: 1, backgroundColor: 'rgba(11,13,12,0.55)', justifyContent: wide ? 'center' : 'flex-end', alignItems: 'center', padding: wide ? 24 : 0 }}>
          <Pressable onPress={() => {}} accessibilityRole="none"
            style={{ width: '100%', maxWidth: 560, maxHeight: '88%', backgroundColor: C.white, borderRadius: 22, borderBottomLeftRadius: wide ? 22 : 0, borderBottomRightRadius: wide ? 22 : 0, overflow: 'hidden' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12, borderBottomWidth: 1, borderColor: C.border2 }}>
              <View style={{ width: 32, height: 32, borderRadius: 16, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.hBlack, fontSize: 15, color: C.white }}>i</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 1, color: C.green }}>{cs && !more ? 'BU EKRANDAKİ KAVRAMLAR' : 'NASIL KULLANILIR'}</Text>
                <Text style={{ fontFamily: F.h, fontSize: 19, color: C.text }}>{h.title}</Text>
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel="Kapat" onPress={() => setOpen(false)} hitSlop={10}
                style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 18, color: C.text2 }}>×</Text>
              </Pressable>
            </View>
            <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 24 + (wide ? 0 : insets.bottom), gap: 14 }}>
              {cs && !more ? (
                <>
                  {cs.map((c) => (
                    <View key={c.t} style={{ backgroundColor: C.bg, borderRadius: 14, padding: 14, gap: 4 }}>
                      <Text style={{ fontFamily: F.b, fontSize: 16, color: C.text }}>{c.t}</Text>
                      <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.text2 }}>{c.d}</Text>
                    </View>
                  ))}
                  <Pressable accessibilityRole="button" onPress={() => setMore(true)} style={{ minHeight: 44, justifyContent: 'center' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>Bu sayfa nasıl kullanılır? ›</Text>
                  </Pressable>
                </>
              ) : <>
              {h.intro ? <Text style={{ fontFamily: F.m, fontSize: 15, lineHeight: 22, color: C.text2 }}>{h.intro}</Text> : null}
              {h.steps.map((s, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.greenLight, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
                    <Text style={{ fontFamily: F.b, fontSize: 12, color: C.green }}>{i + 1}</Text>
                  </View>
                  <Text style={{ flex: 1, fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.text }}>{s}</Text>
                </View>
              ))}
              {h.tips?.length ? (
                <View style={{ backgroundColor: C.bg, borderRadius: 14, padding: 14, gap: 8, marginTop: 4 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text2 }}>İpucu</Text>
                  {h.tips.map((t, i) => <Text key={i} style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.text2 }}>• {t}</Text>)}
                </View>
              ) : null}
              </>}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}
