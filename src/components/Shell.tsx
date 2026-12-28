// Uyarlanabilir iskelet: telefonda alt sekme çubuğu, tablet ve webde sol menü.
import { Image } from 'expo-image';
import { Href, router, Slot, usePathname } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Icon, IconName } from '@/components/Icon';
import { OfflineBar } from '@/components/OfflineBar';
import { useWide } from '@/components/ui';
import { Mode, MODES, useMode } from '@/data/mode';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';

// also: bu menüye bağlı alt sayfalar; mode: yalnız o çalışma alanında görünür; tab: telefonda alt çubukta (true ya da yalnız bir alanda)
export type NavItem = { href: string; label: string; icon: IconName; tab?: boolean | Mode; also?: string[]; mode?: Mode; short?: string };

const isTab = (i: NavItem, m: Mode) => i.tab === true || i.tab === m;
/** Seçili çalışma alanının menüsü */
export const itemsFor = (items: NavItem[], m: Mode) => items.filter((i) => !i.mode || i.mode === m);
export const linksFor = (items: NavItem[], m: Mode) => itemsFor(items, m).filter((i) => !isTab(i, m));

function ModeSwitch({ dark, owner }: { dark?: boolean; owner?: Mode }) {
  const [mode, set] = useMode();
  // Açık sayfa öbür alana aitse önce ortak ana sayfaya geç; yoksa alan geri döner
  const pick = (m: Mode) => { if (owner && owner !== m) router.navigate('/sporcular' as Href); set(m); };
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: dark ? 'rgba(255,255,255,0.08)' : C.bg, borderRadius: 10, padding: 3, gap: 3 }}>
      {MODES.map((x) => {
        const on = x.k === mode;
        return (
          <Pressable key={x.k} accessibilityRole="tab" aria-selected={on} onPress={() => pick(x.k)}
            style={{ flex: 1, minHeight: dark ? 36 : 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? (dark ? C.white : C.green) : 'transparent' }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: on ? (dark ? C.black : C.white) : dark ? C.onDark : C.text3 }}>{x.l}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Shell({ items: all, modes }: { items: NavItem[]; modes?: boolean }) {
  const wide = useWide();
  const path = usePathname();
  const [mode, set] = useMode();
  // Başka alana ait bir sayfaya gidilirse (bağlantı, bildirim) alan kendiliğinden değişir
  const owner = all.find((i) => i.href === path || inAlso(i.also, path))?.mode;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (modes && owner && owner !== mode) set(owner); }, [modes, owner]); // yalnız sayfa değişince
  const items = modes ? itemsFor(all, mode) : all;
  const insets = useSafeAreaInsets();
  const { signOut, profile, demo } = useStore();
  const who = profile?.full_name || '—';
  const whoSub = profile?.role === 'antrenor' ? 'Antrenör' : profile?.role === 'veli' ? 'Veli' : `Sporcu No ${profile?.athlete_no ?? '—'} · ${profile?.team_group ?? ''}`;
  const go = (h: string) => router.navigate(h as Href);
  const exit = async () => { if (await signOut()) router.replace('/'); };

  if (wide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: C.bg }}>
        <View style={{ width: 232, backgroundColor: C.black, paddingTop: 28 + insets.top, paddingBottom: 20 + insets.bottom, paddingHorizontal: 14 }}>
          <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 150, height: 54, marginLeft: 8, marginBottom: modes ? 18 : 28 }} contentFit="contain" accessibilityLabel="AKM Atletik Performans" />
          {modes && <View style={{ marginBottom: 16 }}><ModeSwitch dark owner={owner} /></View>}
          <View style={{ gap: 4, flex: 1 }}>
            {items.map((it) => {
              const on = path === it.href || !!inAlso(it.also, path);
              return (
                <Pressable
                  key={it.href}
                  accessibilityRole="link"
                  aria-selected={on}
                  onPress={() => go(it.href)}
                  style={({ pressed }) => ({
                    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingHorizontal: 12, borderRadius: 10,
                    backgroundColor: on ? 'rgba(255,255,255,0.10)' : pressed ? 'rgba(255,255,255,0.06)' : 'transparent',
                  })}>
                  <Icon name={it.icon} size={20} color={on ? C.emerald : C.onDark} />
                  <Text style={{ fontFamily: on ? F.b : F.s, fontSize: 14, color: on ? C.white : C.onDark }}>{it.label}</Text>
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
            <Pressable accessibilityRole="button" onPress={exit} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44 }}>
              <Icon name="logout" size={16} color={C.onDark} />
              <Text style={{ fontFamily: F.s, fontSize: 13, color: C.onDark }}>Çıkış yap</Text>
            </Pressable>
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <OfflineBar />
          <Slot />
        </View>
      </View>
    );
  }

  const tabs = items.filter((i) => isTab(i, mode));
  const at = (it: NavItem) => path === it.href || !!inAlso(it.also, path);
  // Alt çubukta kendi düğmesi olmayan sayfa (ör. Testler) ana sayfadan açılır: bölüm olarak Ana Sayfa vurgulanır
  const sub = !tabs.some(at) && items.some(at);
  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      <View style={{ flex: 1 }}>
        <OfflineBar top={insets.top} />
        <Slot />
      </View>
      {modes && <View style={{ backgroundColor: C.white, borderTopWidth: 1, borderColor: C.border2, paddingHorizontal: 10, paddingTop: 8 }}><ModeSwitch owner={owner} /></View>}
      <View style={{
        flexDirection: 'row', backgroundColor: C.white, borderTopWidth: modes ? 0 : 1, borderColor: C.border2,
        paddingTop: 8, paddingBottom: Math.max(insets.bottom, 10), paddingHorizontal: 6,
      }}>
        {tabs.map((it, i) => {
          const on = at(it) || (sub && i === 0);
          return (
            <Pressable key={it.href} accessibilityRole="tab" aria-selected={on} onPress={() => go(it.href)}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 4, minHeight: 48 }}>
              <Icon name={it.icon} color={on ? C.green : C.text4} />
              <Text style={{ fontFamily: on ? F.b : F.s, fontSize: 12, color: on ? C.green : C.text4 }} numberOfLines={1}>{it.short ?? it.label}</Text>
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

// Alt sayfa eşleşmesi: '/' ile biten giriş bir önek (ör. '/sporcu/' → her sporcu profili)
function inAlso(also: string[] | undefined, path: string) {
  return !!also?.some((a) => (a.endsWith('/') ? path.startsWith(a) : path === a));
}
