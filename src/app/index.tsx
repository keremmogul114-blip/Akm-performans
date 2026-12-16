// Giriş (kapak) ekranı
import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, useWide } from '@/components/ui';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';

const DRIPS = [
  { left: '8%', h: 200 }, { left: '22%', h: 120 }, { left: '38%', h: 250 }, { left: '58%', h: 150 }, { left: '80%', h: 210 },
] as const;

export default function Login() {
  const { role, signIn } = useStore();
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');

  if (role === 'sporcu') return <Redirect href="/ana" />;
  if (role === 'antrenor') return <Redirect href="/sporcular" />;

  const enter = (r: 'sporcu' | 'antrenor') => {
    signIn(r);
    router.replace(r === 'sporcu' ? '/ana' : '/sporcular');
  };

  const input = {
    minHeight: 52, borderRadius: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.14)', backgroundColor: 'rgba(255,255,255,0.06)',
    paddingHorizontal: 16, fontFamily: F.m, fontSize: 16, color: C.white,
  } as const;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.black }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 260 }}>
        {DRIPS.map((d, i) => (
          <View key={i} style={{ position: 'absolute', top: 0, left: d.left, width: 30, height: d.h, borderBottomLeftRadius: 15, borderBottomRightRadius: 15, backgroundColor: C.emerald }} />
        ))}
      </View>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', paddingTop: 200 + insets.top, paddingBottom: 24 + insets.bottom }}>
        <View style={{ width: '100%', maxWidth: 440, alignSelf: 'center', paddingHorizontal: 28, gap: 28 }}>
          <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 230, height: 82 }} contentFit="contain" accessibilityLabel="AKM Atletik Performans" />
          <Text style={{ fontFamily: F.h, fontSize: wide ? 24 : 22, lineHeight: wide ? 32 : 29, color: C.white }}>
            DOĞRU <Text style={{ color: C.emerald }}>ANALİZ,</Text>{'\n'}
            <Text style={{ color: C.emerald }}>ETKİLİ</Text> ANTRENMAN,{'\n'}
            MAKSİMUM <Text style={{ color: C.emerald }}>PERFORMANS</Text>
          </Text>
          <View style={{ gap: 10 }}>
            <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 1, color: C.white }}>KULLANICI ADI</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="ornek@eposta.com" placeholderTextColor="#7E8984"
              autoCapitalize="none" keyboardType="email-address" autoComplete="email" style={input} />
            <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 1, color: C.white, marginTop: 6 }}>ŞİFRE</Text>
            <TextInput value={pass} onChangeText={setPass} placeholder="••••••••" placeholderTextColor="#7E8984" secureTextEntry autoComplete="password" style={input} />
          </View>
          <View style={{ gap: 14 }}>
            <Btn title="GİRİŞ YAP" kind="emerald" onPress={() => enter('sporcu')} style={{ minHeight: 56 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: F.m, fontSize: 14, color: C.onDark }}>Şifremi unuttum</Text>
              <Pressable accessibilityRole="button" onPress={() => enter('antrenor')} hitSlop={10}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.emerald }}>Antrenör girişi</Text>
              </Pressable>
            </View>
            <Text style={{ fontFamily: F.r, fontSize: 12, color: '#7E8984', textAlign: 'center', marginTop: 8 }}>
              Deneme sürümü: şimdilik bilgi girmeden giriş yapılabilir.
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
