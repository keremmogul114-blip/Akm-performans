// Giriş (kapak) ekranı
import { Image } from 'expo-image';
import { Href, Redirect, router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Btn, useWide } from '@/components/ui';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';

const DRIPS = [
  { left: '8%', h: 200 }, { left: '22%', h: 120 }, { left: '38%', h: 250 }, { left: '58%', h: 150 }, { left: '80%', h: 210 },
] as const;

export default function Login() {
  const { role, signIn, startDemo, signedIn, profileError, signOut } = useStore();
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [forgot, setForgot] = useState(false);

  if (role === 'sporcu') return <Redirect href="/ana" />;
  if (role === 'antrenor') return <Redirect href="/sporcular" />;
  if (role === 'veli') return <Redirect href="/cocugum" />;

  const login = async () => {
    if (!email.trim() || !pass) { setErr('E-posta ve şifreni yaz.'); return; }
    setBusy(true); setErr('');
    const e = await signIn(email, pass);
    setBusy(false);
    if (e) setErr(e);
  };
  const demo = (r: 'sporcu' | 'antrenor') => {
    startDemo(r);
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
            <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 1, color: C.white }}>E-POSTA</Text>
            <TextInput value={email} onChangeText={setEmail} placeholder="ornek@eposta.com" placeholderTextColor="#7E8984"
              autoCapitalize="none" keyboardType="email-address" autoComplete="email" style={input} />
            <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 1, color: C.white, marginTop: 6 }}>ŞİFRE</Text>
            <TextInput value={pass} onChangeText={setPass} placeholder="••••••••" placeholderTextColor="#7E8984" secureTextEntry autoComplete="password" style={input} />
            <Pressable accessibilityRole="button" onPress={() => setForgot(!forgot)} hitSlop={8} style={{ alignSelf: 'flex-end' }}>
              <Text style={{ fontFamily: F.s, fontSize: 13, color: C.onDark }}>Şifremi unuttum</Text>
            </Pressable>
            {forgot && (
              <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.onDark, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 10, padding: 12 }}>
                Antrenörüne haber ver; sana geçici bir şifre verir. O şifreyle girdikten sonra Hesabım sayfasından kendi şifreni belirlersin.
              </Text>
            )}
          </View>
          <View style={{ gap: 14 }}>
            {signedIn && profileError ? (
              <View style={{ gap: 8 }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: '#FFB4B4' }}>Profilin okunamadı. {profileError}</Text>
                <Pressable onPress={signOut}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.emerald }}>Çıkış yap</Text></Pressable>
              </View>
            ) : null}
            {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: '#FFB4B4' }}>{err}</Text> : null}
            <Btn title={busy ? 'GİRİŞ YAPILIYOR…' : 'GİRİŞ YAP'} kind="emerald" onPress={login} disabled={busy}
              icon={busy ? <ActivityIndicator color={C.black} /> : undefined} style={{ minHeight: 56 }} />
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: F.m, fontSize: 14, color: C.onDark }}>Hesabın yok mu?</Text>
              <Pressable accessibilityRole="link" onPress={() => router.push('/kayit' as Href)} hitSlop={10}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.emerald }}>Sporcu kaydı oluştur</Text>
              </Pressable>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={{ fontFamily: F.m, fontSize: 14, color: C.onDark }}>Veli misiniz?</Text>
              <Pressable accessibilityRole="link" onPress={() => router.push('/veli-kayit' as Href)} hitSlop={10}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.emerald }}>Veli kaydı oluştur</Text>
              </Pressable>
            </View>
            <View style={{ borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.1)', paddingTop: 14, gap: 8, marginTop: 6 }}>
              <Text style={{ fontFamily: F.r, fontSize: 12, color: '#7E8984', textAlign: 'center' }}>Hesap açmadan örnek verilerle gez:</Text>
              <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 24 }}>
                <Pressable accessibilityRole="button" onPress={() => demo('sporcu')} hitSlop={8}>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.onDark }}>Sporcu örneği</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => demo('antrenor')} hitSlop={8}>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.onDark }}>Antrenör örneği</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
