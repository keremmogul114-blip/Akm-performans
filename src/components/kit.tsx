// Ortak tasarım bileşenleri (UX yeniden tasarım, Faz 2): bildirim, sayı kartı, hızlı işlem, boş durum,
// gönderilmeyi bekleyen kayıt göstergesi, bölüm sekmeleri ve adım çubuğu. Renk tek başına anlam taşımaz: her durumda ikon + metin var.
import { Href, router } from 'expo-router';
import { ReactNode, Ref, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, ScrollView, ScrollViewInstance, StyleProp, Text, useWindowDimensions, View, ViewStyle } from 'react-native';

import { Icon, IconName } from '@/components/Icon';
import { subscribe } from '@/lib/offline';
import { C, F } from '@/theme';

/* ───────── Bildirim (bilgi / uyarı / başarı / hata) ───────── */
export type Tone = 'info' | 'warn' | 'ok' | 'bad';
const TONE: Record<Tone, { bg: string; fg: string; mark: string; a11y: string }> = {
  info: { bg: C.bg, fg: C.text2, mark: 'i', a11y: 'Bilgi' },
  warn: { bg: C.warnBg, fg: C.warn, mark: '!', a11y: 'Uyarı' },
  ok: { bg: C.greenLight, fg: C.greenDark, mark: '✓', a11y: 'Tamam' },
  bad: { bg: C.badBg, fg: C.bad, mark: '×', a11y: 'Hata' },
};
export function Notice({ tone = 'info', title, children, action }: { tone?: Tone; title?: string; children?: ReactNode; action?: ReactNode }) {
  const t = TONE[tone];
  return (
    <View accessibilityRole={tone === 'bad' || tone === 'warn' ? 'alert' : undefined}
      style={{ flexDirection: 'row', gap: 10, backgroundColor: t.bg, borderRadius: 10, padding: 12, alignItems: 'flex-start' }}>
      <View accessibilityLabel={t.a11y} style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: t.fg, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        <Text style={{ fontFamily: F.b, fontSize: 12, color: t.fg }}>{t.mark}</Text>
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        {title ? <Text style={{ fontFamily: F.b, fontSize: 14, color: t.fg }}>{title}</Text> : null}
        {typeof children === 'string' || (Array.isArray(children) && children.every((x) => x == null || typeof x !== 'object')) ? <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: t.fg }}>{children}</Text> : children}
        {action}
      </View>
    </View>
  );
}

/* ───────── Sayı kartı ───────── */
export function StatTile({ label, value, sub, tone, onPress }: { label: string; value: string; sub?: string; tone?: Tone; onPress?: () => void }) {
  const fg = tone ? TONE[tone].fg : C.text;
  const body = (
    <>
      <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}>{label}</Text>
      <Text style={{ fontFamily: F.h, fontSize: 28, lineHeight: 34, color: tone === 'bad' ? fg : C.text }}>{value}</Text>
      {sub ? <Text style={{ fontFamily: F.r, fontSize: 12, color: tone ? fg : C.text3 }}>{sub}</Text> : null}
    </>
  );
  const style = { flexGrow: 1, flexBasis: 150, minHeight: 92, backgroundColor: C.white, borderRadius: 14, padding: 14, gap: 2, borderWidth: 1, borderColor: C.border2 } as const;
  return onPress
    ? <Pressable accessibilityRole="button" accessibilityLabel={`${label}: ${value}${sub ? `, ${sub}` : ''}`} onPress={onPress} style={({ pressed }) => [style, { opacity: pressed ? 0.7 : 1 }]}>{body}</Pressable>
    : <View accessible accessibilityLabel={`${label}: ${value}${sub ? `, ${sub}` : ''}`} style={style}>{body}</View>;
}

/* ───────── Hızlı işlem düğmesi ───────── */
export function QuickAction({ icon, label, href, onPress, compact }: { icon: IconName; label: string; href?: string; onPress?: () => void; compact?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress ?? (() => href && router.push(href as Href))}
      style={({ pressed }) => ({ flexGrow: 1, flexBasis: 140, minHeight: compact ? 48 : 72, borderRadius: compact ? 10 : 14, borderWidth: 1, borderColor: C.border2, backgroundColor: pressed ? C.greenLight : C.white,
        padding: compact ? 10 : 12, gap: compact ? 8 : 6, ...(compact ? { flexDirection: 'row', alignItems: 'center' } : { justifyContent: 'center' }) })}>
      <View style={{ height: 24, justifyContent: 'center' }}>
        <Icon name={icon} size={20} color={C.green} />
      </View>
      <Text style={{ flexShrink: 1, fontFamily: F.b, fontSize: 14, color: C.text }}>{label}</Text>
    </Pressable>
  );
}

/* ───────── Liste satırı (işlem merkezi, son işlemler) ───────── */
export function ListRow({ title, sub, tone, onPress, right }: { title: string; sub?: string; tone?: Tone; onPress?: () => void; right?: string }) {
  const mark = tone ? TONE[tone] : null;
  const inner = (
    <>
      {mark ? <View accessibilityLabel={mark.a11y} style={{ width: 8, alignSelf: 'stretch', borderRadius: 4, backgroundColor: mark.fg }} /> : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>{sub}</Text> : null}
      </View>
      {right ? <Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}>{right}</Text> : null}
      {onPress ? <Icon name="chevron" size={16} color={C.text4} /> : null}
    </>
  );
  const style = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, minHeight: 52, paddingVertical: 8, borderTopWidth: 1, borderColor: C.border3 };
  return onPress
    ? <Pressable accessibilityRole="button" accessibilityLabel={[title, sub].filter(Boolean).join(', ')} onPress={onPress} style={({ pressed }) => [style, { opacity: pressed ? 0.6 : 1 }]}>{inner}</Pressable>
    : <View style={style}>{inner}</View>;
}

/* ───────── Boş durum ───────── */
/** Boş ekranın tek kalıbı: durum (title), neden (text), ne yapılacağı (action) */
export function EmptyState({ title, text, action }: { title?: string; text: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', gap: 8, paddingVertical: 14 }}>
      {title ? <Text style={{ fontFamily: F.h, fontSize: 17, color: C.text, textAlign: 'center' }}>{title}</Text> : null}
      <Text style={{ fontFamily: F.m, fontSize: 14, lineHeight: 20, color: C.text3, textAlign: 'center' }}>{text}</Text>
      {action}
    </View>
  );
}

/* ───────── Gönderilmeyi bekleyen kayıt göstergesi ───────── */
export function useSyncState() {
  const [s, setS] = useState({ n: 0, failed: 0, online: true });
  useEffect(() => subscribe((x) => setS({ n: x.ops.length, failed: x.failed.length, online: x.online })), []);
  return s;
}
export function SyncBadge() {
  const s = useSyncState();
  if (!s.n && !s.failed && s.online) return null;
  const tone: Tone = s.failed ? 'bad' : 'warn';
  const t = s.failed ? `${s.failed} kayıt gönderilemedi, bu cihazda saklanıyor` : s.n ? `${s.n} kayıt gönderilmeyi bekliyor${s.online ? '' : ' (internet yok)'}` : 'İnternet yok';
  return <Notice tone={tone}>{t}</Notice>;
}

/* ───────── Bölüm sekmeleri (menü bölümünün alt sayfaları) ───────── */
export type Section = { label: string; href: string };
export function SectionTabs({ items, current }: { items: Section[]; current: string }) {
  return <TabRow items={items.map((it) => ({ k: it.href, label: it.label }))} current={current} onPick={(k) => router.replace(k as Href)} />;
}

/* ───────── Adım çubuğu ───────── */
export function Stepper({ steps, current, onPick }: { steps: string[]; current: number; onPick?: (i: number) => void }) {
  const wide = useWindowDimensions().width >= 600;
  return (
    <View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 6, flexWrap: wide ? 'wrap' : 'nowrap' }}>
      {steps.map((s, i) => {
        const on = i === current, done = i < current;
        return (
          <Pressable key={s} accessibilityRole="tab" aria-selected={on} accessibilityLabel={`${i + 1}. adım: ${s}${done ? ', tamamlandı' : ''}`}
            onPress={() => onPick?.(i)} style={{ ...(wide ? { flexDirection: 'row' as const, gap: 6, paddingHorizontal: 10 } : { flex: 1, paddingHorizontal: 2, paddingVertical: 4 }), alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 10,
              backgroundColor: on ? C.green : done ? C.greenLight : C.white, borderWidth: 1, borderColor: on || done ? C.green : C.border2 }}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: on ? C.white : C.green }}>{done ? '✓' : i + 1}</Text>
            <Text numberOfLines={1} style={{ fontFamily: F.s, fontSize: wide ? 13 : 12, color: on ? C.white : C.text2 }}>{s}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/* ───────── Sayfa içi sekmeler (ör. sporcu profili) ───────── */
/** Uygulamanın tek sekme görünümü. Telefonda tek satır, yana kayar ve seçili sekme görünür kalır; geniş ekranda alt satıra iner */
export function TabRow<K extends string>({ items, current, onPick }: { items: readonly { k: K; label: string }[]; current: K; onPick: (k: K) => void }) {
  const wide = useWindowDimensions().width >= 900;
  const ref = useRef<ScrollViewInstance>(null);
  const tabs = items.map((it) => {
    const on = it.k === current;
    return (
      <Pressable key={`${it.k}${on}`} accessibilityRole="tab" aria-selected={on} accessibilityLabel={it.label} onPress={() => !on && onPick(it.k)}
        onLayout={(e) => { if (on && !wide) ref.current?.scrollTo({ x: Math.max(0, e.nativeEvent.layout.x - 60), animated: false }); }}
        style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 10, justifyContent: 'center', borderWidth: 1, borderColor: on ? C.greenLine : 'transparent', backgroundColor: on ? C.greenLight : 'transparent' }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: on ? C.greenDark : C.text3 }}>{it.label}</Text>
      </Pressable>
    );
  });
  if (wide) return <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingVertical: 2 }}>{tabs}</View>;
  return <HScroll innerRef={ref}><View accessibilityRole="tablist" style={{ flexDirection: 'row', gap: 4, paddingVertical: 2 }}>{tabs}</View></HScroll>;
}

/* ───────── Yana kayan alan: sağda devamı varsa ok gösterir; tabloda ayrıca yazar ───────── */
export function HScroll({ children, table, innerRef, style }: { children: ReactNode; table?: boolean; innerRef?: Ref<ScrollViewInstance>; style?: StyleProp<ViewStyle> }) {
  const [w, setW] = useState(0);
  const [cw, setCw] = useState(0);
  const [end, setEnd] = useState(false);
  const more = cw > w + 8 && w > 0;
  return (
    <View style={style}>
      {table && more ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text3, paddingHorizontal: 12, paddingVertical: 6 }}>Tablo yana kayar; öbür sütunlar için sola kaydır.</Text> : null}
      <View>
        <ScrollView ref={innerRef} horizontal showsHorizontalScrollIndicator={!!table} scrollEventThrottle={64}
          onLayout={(e) => setW(e.nativeEvent.layout.width)} onContentSizeChange={(x) => setCw(x)}
          onScroll={(e) => setEnd(e.nativeEvent.contentOffset.x + e.nativeEvent.layoutMeasurement.width >= e.nativeEvent.contentSize.width - 8)}>
          {children}
        </ScrollView>
        {more && !end && !table ? (
          <View aria-hidden pointerEvents="none" style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 26, alignItems: 'flex-end', justifyContent: 'center' }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: C.white, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}><Icon name="chevron" size={14} color={C.text2} /></View>
          </View>
        ) : null}
      </View>
    </View>
  );
}
/** Yana kayan tabloda sabit kalan ilk sütun */
export const stick = (bg: string): object => (Platform.OS === 'web' ? { position: 'sticky', left: 0, zIndex: 1, backgroundColor: bg } : {});

/* ───────── Veri girişi akışı (Test, Tanita): aynı 4 adım ───────── */
export const ENTRY_STEPS = ['Seç', 'Gir / yükle', 'Önizle', 'Kaydet'];
export function EntryFlow({ current }: { current: number }) {
  return <Stepper steps={ENTRY_STEPS} current={current} />;
}

/* ───────── Telefonda seçilen kaydın ayrıntısından listeye dönüş ───────── */
export function ListBack({ onPress }: { onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel="Listeye dön" onPress={onPress}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="back" size={20} />
    </Pressable>
  );
}

/* ───────── Açılır bölüm: ikinci derecede bilgi kapalı başlar ───────── */
export function Fold({ title, sub, right, open: open0 = false, children }: { title: string; sub?: string; right?: ReactNode; open?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(open0);
  const [seen, setSeen] = useState(open0); // bir kez açıldıysa kapanınca yazılanlar kaybolmaz
  return (
    <View style={{ backgroundColor: C.white, borderRadius: 14, borderWidth: 1, borderColor: C.border2 }}>
      <Pressable accessibilityRole="button" aria-expanded={open} onPress={() => { setOpen(!open); setSeen(true); }}
        style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, paddingHorizontal: 16, paddingVertical: 10, opacity: pressed ? 0.7 : 1 })}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ fontFamily: F.h, fontSize: 17, color: C.text }}>{title}</Text>
          {sub ? <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 18, color: C.text3 }}>{sub}</Text> : null}
        </View>
        {right}
        <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}><Icon name="chevron" size={18} color={C.text3} /></View>
      </Pressable>
      {seen ? <View style={{ display: open ? 'flex' : 'none', gap: 12, paddingHorizontal: 16, paddingBottom: 16 }}>{children}</View> : null}
    </View>
  );
}
