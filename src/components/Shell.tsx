// Uyarlanabilir iskelet: telefonda alt sekme çubuğu, tablet ve webde sol menü.
import { Image } from 'expo-image';
import { Href, router, Slot, usePathname } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Icon, IconName } from '@/components/Icon';
import { useWide } from '@/components/ui';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';

export type NavItem = { href: string; label: string; icon: IconName; tab?: boolean; also?: string[] }; // also: bu menüye bağlı alt sayfalar

export function Shell({ items }: { items: NavItem[] }) {
  const wide = useWide();
  const path = usePathname();
  const insets = useSafeAreaInsets();
  const { signOut, profile, demo } = useStore();
  const who = profile?.full_name || '—';
  const whoSub = profile?.role === 'antrenor' ? 'Antrenör' : profile?.role === 'veli' ? 'Veli' : `Sporcu No ${profile?.athlete_no ?? '—'} · ${profile?.team_group ?? ''}`;
  const go = (h: string) => router.navigate(h as Href);
  const exit = async () => { await signOut(); router.replace('/'); };

  if (wide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: C.bg }}>
        <View style={{ width: 232, backgroundColor: C.black, paddingTop: 28 + insets.top, paddingBottom: 20 + insets.bottom, paddingHorizontal: 14 }}>
          <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 150, height: 54, marginLeft: 8, marginBottom: 28 }} contentFit="contain" accessibilityLabel="AKM Atletik Performans" />
          <View style={{ gap: 4, flex: 1 }}>
            {items.map((it) => {
              const on = path === it.href || !!it.also?.includes(path);
              return (
                <Pressable
                  key={it.href}
                  accessibilityRole="link"
                  accessibilityState={{ selected: on }}
                  onPress={() => go(it.href)}
                  style={({ pressed }) => ({
                    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingHorizontal: 12, borderRadius: 10,
                    backgroundColor: on ? C.emerald : pressed ? 'rgba(255,255,255,0.06)' : 'transparent',
                  })}>
                  <Icon name={it.icon} size={19} color={on ? C.black : C.onDark} />
                  <Text style={{ fontFamily: on ? F.b : F.s, fontSize: 14, color: on ? C.black : C.white }}>{it.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={{ borderTopWidth: 1, borderColor: 'rgba(255,255,255,0.1)', paddingTop: 14, paddingHorizontal: 8, gap: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Avatar path={profile?.avatar_path} name={who} size={38} dark />
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text numberOfLines={1} style={{ fontFamily: F.b, fontSize: 13, color: C.white }}>{who}</Text>
                <Text numberOfLines={1} style={{ fontFamily: F.r, fontSize: 12, color: C.onDark }}>{whoSub}{demo ? ' · örnek' : ''}</Text>
              </View>
            </View>
            <Pressable accessibilityRole="button" onPress={exit} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36 }}>
              <Icon name="logout" size={16} color={C.onDark} />
              <Text style={{ fontFamily: F.s, fontSize: 13, color: C.onDark }}>Çıkış yap</Text>
            </Pressable>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Slot />
        </View>
      </View>
    );
  }

  const tabs = items.filter((i) => i.tab);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        <Slot />
      </View>
      <View style={{
        flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderColor: C.border2,
        paddingTop: 8, paddingBottom: Math.max(insets.bottom, 10), paddingHorizontal: 6,
      }}>
        {tabs.map((it) => {
          const on = path === it.href || !!it.also?.includes(path);
          return (
            <Pressable key={it.href} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => go(it.href)}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 48 }}>
              <Icon name={it.icon} color={on ? C.green : C.text4} />
              <Text style={{ fontFamily: on ? F.b : F.s, fontSize: 11, color: on ? C.green : C.text4 }}>{it.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

// Telefonda alt sayfalarda geri tuşu
export function BackBtn({ to }: { to: string }) {
  const wide = useWide();
  if (wide) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => (router.canGoBack() ? router.back() : router.replace(to as Href))}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="back" size={20} />
    </Pressable>
  );
}
