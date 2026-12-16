// Antrenör onayı bekleyen sporcunun gördüğü ekran.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn } from '@/components/ui';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';

export function Pending() {
  const insets = useSafeAreaInsets();
  const { profile, refreshProfile, signOut } = useStore();
  const [busy, setBusy] = useState(false);
  const [checked, setChecked] = useState(false);
  return (
    <View style={{ flex: 1, backgroundColor: C.black, paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24, paddingHorizontal: 24, alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 420, flex: 1, gap: 18 }}>
        <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 150, height: 54 }} contentFit="contain" accessibilityLabel="AKM Atletik Performans" />
        <View style={{ marginTop: 30, gap: 10 }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, letterSpacing: 1.5, color: C.emerald }}>KAYDIN ALINDI</Text>
          <Text style={{ fontFamily: F.h, fontSize: 30, color: C.white }}>Antrenörünün onayı bekleniyor</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.onDark }}>
            Merhaba {profile?.full_name?.split(' ')[0] ?? ''}. Antrenörün kaydını onayladığında sporcu numaran verilecek ve programına, testlerine, GPS verilerine buradan ulaşacaksın.
          </Text>
          {checked && <Text style={{ fontFamily: F.s, fontSize: 14, color: '#FFD9A8' }}>Henüz onaylanmadı. Antrenörüne haber verebilirsin.</Text>}
        </View>
        <View style={{ flex: 1 }} />
        <Btn title={busy ? 'Kontrol ediliyor…' : 'Onaylandı mı? Kontrol et'} kind="emerald" disabled={busy}
          onPress={async () => { setBusy(true); await refreshProfile(); setBusy(false); setChecked(true); }} />
        <Btn title="Çıkış yap" kind="ghost" onPress={async () => { await signOut(); router.replace('/'); }} />
      </View>
    </View>
  );
}
