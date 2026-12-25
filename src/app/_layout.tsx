import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StoreProvider, useStore } from '@/data/store';
import { PROD } from '@/lib/ortam';
import { startPwa } from '@/lib/pwa';

SplashScreen.preventAutoHideAsync().catch(() => {});
startPwa();

function Root() {
  const { ready } = useStore();
  const [fonts] = useFonts({
    Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Montserrat_600SemiBold,
  });
  const ok = ready && fonts;
  useEffect(() => { if (ok) SplashScreen.hideAsync().catch(() => {}); }, [ok]);
  if (!ok) return null;
  return (
    <>
      <StatusBar style="auto" />
      {PROD ? null : <Text style={{ backgroundColor: '#7A3E00', color: '#FFFFFF', textAlign: 'center', fontSize: 13, paddingVertical: 4 }}>TEST SÜRÜMÜ · gerçek veriler burada yok</Text>}
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }} />
    </>
  );
}

export default function Layout() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <Root />
      </StoreProvider>
    </SafeAreaProvider>
  );
}
