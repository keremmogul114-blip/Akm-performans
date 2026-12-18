// İlk girişte KVKK onayı: antrenörün Excel'den eklediği sporcular uygulamayı kullanmadan önce onay verir.
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/Icon';
import { Btn } from '@/components/ui';
import { useStore } from '@/data/store';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export function Check({ on, onPress, children, dark }: { on: boolean; onPress: () => void; children: React.ReactNode; dark?: boolean }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={onPress} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
      <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: on ? 0 : 1.5, borderColor: dark ? C.onDark : C.border, backgroundColor: on ? C.green : dark ? 'transparent' : C.white, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        {on && <Icon name="check" size={16} color={C.white} stroke={3} />}
      </View>
      <Text style={{ flex: 1, fontFamily: F.r, fontSize: 14, lineHeight: 20, color: dark ? C.onDark : C.text2 }}>{children}</Text>
    </Pressable>
  );
}

export function Consent() {
  const insets = useSafeAreaInsets();
  const { profile, refreshProfile, signOut } = useStore();
  const [kvkk, setKvkk] = useState(false);
  const [parent, setParent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const age = profile?.birth_year ? new Date().getFullYear() - profile.birth_year : 0;
  const minor = !profile?.birth_year || age < 18; // yaş bilinmiyorsa veli onayı da istenir
  const ready = kvkk && (!minor || parent);

  const save = async () => {
    setBusy(true); setErr('');
    const { error } = await supabase.rpc('give_consent', { p_parent: minor && parent });
    if (error) { setBusy(false); return setErr('Kaydedilemedi. İnternet bağlantını kontrol edip tekrar dene.'); }
    await refreshProfile();
    setBusy(false);
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.black }} contentContainerStyle={{ paddingTop: insets.top + 40, paddingBottom: insets.bottom + 24, paddingHorizontal: 24, alignItems: 'center', flexGrow: 1 }}>
      <View style={{ width: '100%', maxWidth: 420, flex: 1, gap: 18 }}>
        <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 150, height: 54 }} contentFit="contain" accessibilityLabel="AKM Atletik Performans" />
        <View style={{ marginTop: 30, gap: 10 }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, letterSpacing: 1.5, color: C.emerald }}>HOŞ GELDİN</Text>
          <Text style={{ fontFamily: F.h, fontSize: 28, color: C.white }}>Başlamadan önce bir onay</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.onDark }}>
            Merhaba {profile?.full_name?.split(' ')[0] ?? ''}. Hesabını antrenörün açtı. Verilerinin nasıl kullanıldığını okuyup onay vermen gerekiyor.
          </Text>
        </View>
        <Check dark on={kvkk} onPress={() => setKvkk(!kvkk)}>
          Test, antrenman, sağlık ve GPS verilerimin AKM Atletik Performans tarafından performans takibi amacıyla işlenmesine KVKK kapsamında açık rıza veriyorum.
        </Check>
        <Pressable accessibilityRole="link" onPress={() => router.push('/kvkk')}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.emerald }}>Aydınlatma metnini oku</Text></Pressable>
        {minor && (
          <Check dark on={parent} onPress={() => setParent(!parent)}>
            18 yaşından küçük olduğum için velimin bu kayda ve veri işlemeye onay verdiğini beyan ederim.
          </Check>
        )}
        {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: '#FFB4A8' }}>{err}</Text> : null}
        <View style={{ flex: 1 }} />
        <Btn title={busy ? 'Kaydediliyor…' : 'Onayla ve devam et'} kind="emerald" disabled={!ready || busy} onPress={save} />
        <Btn title="Çıkış yap" kind="ghost" onPress={async () => { await signOut(); router.replace('/'); }} />
      </View>
    </ScrollView>
  );
}
