import { Href, router, usePathname } from 'expo-router';
import { ReactNode } from 'react';
import {
  Pressable, ScrollView, StyleProp, Text, TextInput, TextInputProps, TextStyle, useWindowDimensions, View, ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Norm } from '@/data/mock';
import { HelpButton } from '@/components/Help';
import { SectionTabs } from '@/components/kit';
import { sectionOf } from '@/data/tabs';
import { C, F, WIDE } from '@/theme';

export function useWide() {
  const { width } = useWindowDimensions();
  return width >= WIDE;
}

// Sayfa iskeleti: başlık + kaydırılabilir içerik. Geniş ekranda içerik ortalanır.
export function Screen({ title, sub, right, back, children, maxWidth = 720, dark, footer }: {
  title: string; sub?: string; right?: ReactNode; back?: ReactNode; children: ReactNode; maxWidth?: number; dark?: boolean;
  /** Sayfanın altında, menünün hemen üstünde sabit duran çubuk */
  footer?: ReactNode;
}) {
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const page = (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{
        backgroundColor: dark ? C.black : C.white, borderBottomWidth: dark ? 0 : 1, borderColor: C.border2,
        paddingTop: (wide ? 28 : 16) + insets.top, paddingBottom: 16, paddingHorizontal: wide ? 32 : 20,
      }}>
        <View style={{ width: '100%', maxWidth, alignSelf: wide ? 'flex-start' : 'center', flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          {back}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={{ fontFamily: F.h, fontSize: wide ? 26 : 24, color: dark ? C.white : C.text }}>{title}</Text>
            {sub ? <Text style={{ fontFamily: F.r, fontSize: 13, color: dark ? C.onDark : C.text3, marginTop: 2 }}>{sub}</Text> : null}
          </View>
          <HelpButton dark={dark} />
          {right}
        </View>
        <SectionNav maxWidth={maxWidth} />
      </View>
      <View style={{ width: '100%', maxWidth: maxWidth + (wide ? 64 : 40), alignSelf: wide ? 'flex-start' : 'center', paddingHorizontal: wide ? 32 : 20, paddingTop: 16, gap: 12 }}>
        {children}
      </View>
    </ScrollView>
  );
  return footer === undefined ? page : <View style={{ flex: 1 }}>{page}{footer}</View>;
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{
      backgroundColor: C.white, borderRadius: 18, padding: 16, gap: 12,
      shadowColor: '#111413', shadowOpacity: 0.06, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1,
    }, style]}>
      {children}
    </View>
  );
}

export function H2({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ fontFamily: F.h, fontSize: 16, color: C.text }, style]}>{children}</Text>;
}

export function Sub({ children, style }: { children: ReactNode; style?: StyleProp<TextStyle> }) {
  return <Text style={[{ fontFamily: F.r, fontSize: 12, color: C.text3, lineHeight: 17 }, style]}>{children}</Text>;
}

export function Label({ children }: { children: ReactNode }) {
  return <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3, letterSpacing: 0.5 }}>{children}</Text>;
}

export function Btn({ title, onPress, kind = 'primary', disabled, icon, style, label }: {
  title: string; onPress?: () => void; kind?: 'primary' | 'ghost' | 'dark' | 'emerald'; disabled?: boolean; icon?: ReactNode; style?: StyleProp<ViewStyle>; label?: string;
}) {
  const bg = { primary: C.green, ghost: C.white, dark: C.text, emerald: C.emerald }[kind];
  const fg = kind === 'ghost' ? C.text : kind === 'emerald' ? C.black : C.white;
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [{
        minHeight: 50, borderRadius: 14, paddingHorizontal: 18, backgroundColor: bg, opacity: disabled ? 0.45 : pressed ? 0.85 : 1,
        borderWidth: kind === 'ghost' ? 1 : 0, borderColor: C.border, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
      }, style]}>
      {icon}
      <Text style={{ fontFamily: F.b, fontSize: 15, color: fg }}>{title}</Text>
    </Pressable>
  );
}

const NORM_COLORS: Record<Norm, [string, string]> = {
  'Çok iyi': [C.green, C.white],
  'İyi': [C.greenLight, C.greenDark],
  'Ortalama': [C.border3, C.text2],
  'Ort. altı': [C.warnBg, C.warn],
  'Zayıf': [C.badBg, C.bad],
};

export function Pill({ text, tone = 'ok' }: { text: string; tone?: 'ok' | 'warn' | 'bad' | 'mute' | 'solid' | 'run' }) {
  const [bg, fg] = {
    ok: [C.greenLight, C.greenDark], warn: [C.warnBg, C.warn], bad: [C.badBg, C.bad], mute: [C.border3, C.text2],
    solid: [C.green, C.white], run: ['#E4ECFA', '#1F4E9B'],
  }[tone];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, maxWidth: '100%' }}>
      <Text style={{ fontFamily: F.b, fontSize: 12, color: fg }}>{text}</Text>
    </View>
  );
}

export function NormBadge({ norm }: { norm: Norm }) {
  const [bg, fg] = NORM_COLORS[norm];
  return (
    <View style={{ backgroundColor: bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4, maxWidth: '100%' }}>
      <Text style={{ fontFamily: F.b, fontSize: 12, color: fg }}>{norm}</Text>
    </View>
  );
}

// Seçmeli kutu (tek seçim). Seçili olan koyu/yeşil.
export function Choice({ label, sub, on, onPress, tone = 'green', style, a11y }: {
  label: string; sub?: string; on: boolean; onPress: () => void; tone?: 'green' | 'dark' | 'amber' | 'red'; style?: StyleProp<ViewStyle>; a11y?: string;
}) {
  const active = { dark: C.text, green: C.green, amber: C.amber, red: C.coral }[tone];
  const fg = tone === 'amber' ? C.text : C.white;
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={on}
      {...({ 'aria-pressed': !!on } as object)}
      accessibilityLabel={a11y}
      onPress={onPress}
      style={[{
        minHeight: 44, borderRadius: 12, borderWidth: 1, borderColor: on ? active : C.border, backgroundColor: on ? active : C.white,
        alignItems: 'center', justifyContent: 'center', paddingHorizontal: 10, paddingVertical: 6,
      }, style]}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: on ? fg : C.text2 }}>{label}</Text>
      {sub ? <Text style={{ fontFamily: F.m, fontSize: 11, color: on ? fg : C.text3, opacity: 0.9 }}>{sub}</Text> : null}
    </Pressable>
  );
}

// 1..n ölçek satırı
// mood: seçilen değere anlam rengi verir (1–2 kırmızı, 3 sarı, 4–5 yeşil); renk tek başına anlam taşımaz, uç etiketleri yanında yazar
export function Scale({ n = 5, value, onChange, subs, mood, label }: { n?: number; value: number; onChange: (v: number) => void; subs?: string[]; mood?: boolean; label?: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: 6 }}>
      {Array.from({ length: n }, (_, i) => i + 1).map((v) => (
        <Choice key={v} label={String(v)} sub={subs?.[v - 1]} on={value === v} onPress={() => onChange(v)} style={{ flex: 1, paddingHorizontal: 2 }}
          a11y={label ? `${label}: ${v}` : undefined} tone={mood ? (v <= 2 ? 'red' : v === 3 ? 'amber' : 'green') : 'green'} />
      ))}
    </View>
  );
}

export function Chip({ text, on, onPress }: { text: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      aria-selected={on}
      {...({ 'aria-pressed': !!on } as object)}
      onPress={onPress}
      style={{ minHeight: 44, maxWidth: '100%', paddingHorizontal: 14, borderRadius: 20, borderWidth: 1, borderColor: on ? C.text : C.border, backgroundColor: on ? C.text : C.white, justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.s, fontSize: 14, color: on ? C.white : C.text2 }}>{text}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label?: string; boxStyle?: StyleProp<ViewStyle> }) {
  const { label, style, boxStyle, ...rest } = props;
  return (
    <View style={[{ gap: 6, flex: 1 }, boxStyle]}>
      {label ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>{label}</Text> : null}
      <TextInput
        placeholderTextColor={C.text4}
        accessibilityLabel={label}
        {...rest}
        style={[{ minHeight: 48, borderRadius: 12, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, paddingHorizontal: 14, fontFamily: F.s, fontSize: 16, color: C.text }, style]}
      />
    </View>
  );
}

export function Row({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10 }, style]}>{children}</View>;
}

// Geniş ekranda kartları yan yana diz
export function Grid({ children, min = 320 }: { children: ReactNode; min?: number }) {
  const { width } = useWindowDimensions();
  const wide = width >= 1100;
  return (
    <View style={{ flexDirection: wide ? 'row' : 'column', flexWrap: 'wrap', gap: 12, alignItems: 'flex-start' }}>
      {Array.isArray(children)
        ? children.map((c, i) => <View key={i} style={{ flexGrow: 1, flexBasis: wide ? min : 'auto', width: wide ? undefined : '100%' }}>{c}</View>)
        : children}
    </View>
  );
}

// Birleştirilmiş sayfaların üstündeki sekmeler (ör. Kulüp antrenmanı | Maçlarım)
export function SubTabs({ items }: { items: { label: string; href: string }[] }) {
  const path = usePathname();
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map((it) => <Chip key={it.href} text={it.label} on={path === it.href} onPress={() => path !== it.href && router.replace(it.href as Href)} />)}
    </View>
  );
}

// Seçenekleri tek satırda, eşit genişlikte gösteren seçici (az sayıda seçenek için)
export function Segmented<T extends string>({ items, value, onChange }: { items: { k: T; l: string; n?: number }[]; value: T; onChange: (k: T) => void }) {
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', backgroundColor: C.border2, borderRadius: 12, padding: 3, gap: 3, alignSelf: 'stretch' }}>
      {items.map((it) => {
        const on = it.k === value;
        return (
          <Pressable key={it.k} accessibilityRole="tab" aria-selected={on} onPress={() => onChange(it.k)}
            style={{ flex: 1, minHeight: 44, paddingHorizontal: 2, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? C.white : 'transparent',
              shadowColor: '#000', shadowOpacity: on ? 0.08 : 0, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }}>
            <Text numberOfLines={2} style={{ textAlign: 'center', fontFamily: on ? F.b : F.s, fontSize: 13.5, color: on ? C.text : C.text3 }}>
              {it.l}{it.n != null ? <Text style={{ fontFamily: F.s, color: on ? C.green : C.text4 }}>{` ${it.n}`}</Text> : null}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Antrenör menü bölümünün alt sayfaları: başlığın altında sekme olarak (bölümde tek sayfa varsa görünmez)
function SectionNav({ maxWidth }: { maxWidth: number }) {
  const path = usePathname();
  const wide = useWide();
  const sec = sectionOf(path);
  if (!sec || sec.items.length < 2) return null;
  return (
    <View style={{ width: '100%', maxWidth, alignSelf: wide ? 'flex-start' : 'center', marginTop: 12 }}>
      <SectionTabs items={sec.items} current={path} />
    </View>
  );
}
