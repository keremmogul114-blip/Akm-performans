// Hareketi gösteren 3B sporcu videosu: sessiz, durmadan döner; durdurulabilir, yarı hızda izlenir.
// Cihazda "hareketi azalt" açıksa kendiliğinden oynamaz. Video inmezse kapak resmi ve uyarı görünür.
import { createElement, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Image, Platform, Text, View } from 'react-native';

import { Chip } from '@/components/ui';
import { moveOf } from '@/data/moves';
import { webBase } from '@/lib/pwa';
import { C, F } from '@/theme';

/** Sporcu ekranında göster: antrenör animasyonların tekniğini onaylayınca true yapılır */
export const MOVES_FOR_ATHLETES = false;
/** Videolar yeniden çizilince artır: telefon eski kopyayı göstermesin. */
const MOVES_VERSION = 5;
const SITE = 'https://keremmogul114-blip.github.io/Akm-performans';

const moveUrl = (slug: string) => `${Platform.OS === 'web' ? webBase() : SITE}/hareket/${slug}`;

/** Hareketin küçük kapak resmi; web'de ekrana gelince iner. Adı yanında yazdığı için ekran okuyucuya okunmaz. */
export function MoveThumb({ name }: { name: string }) {
  const slug = moveOf(name);
  if (!slug) return null;
  const uri = `${moveUrl(slug)}.jpg?v=${MOVES_VERSION}`;
  return Platform.OS === 'web'
    ? createElement('img', { src: uri, alt: '', loading: 'lazy', decoding: 'async', style: { width: '100%', height: '100%', display: 'block', objectFit: 'cover' } })
    : <Image source={{ uri }} accessible={false} style={{ width: '100%', height: '100%' }} />;
}

export function MoveAvatar({ name, size = 340 }: { name: string; size?: number }) {
  const slug = moveOf(name);
  const [play, setPlay] = useState(true);
  const [slow, setSlow] = useState(false);
  const [err, setErr] = useState(false);
  const el = useRef<HTMLVideoElement | null>(null);
  useEffect(() => { AccessibilityInfo.isReduceMotionEnabled().then((v) => { if (v) setPlay(false); }).catch(() => {}); }, []);
  useEffect(() => {
    const v = el.current;
    if (!v) return;
    v.muted = true;
    v.playbackRate = slow ? 0.5 : 1;
    // Tarayıcı otomatik oynatmayı engellerse düğme "Oynat"a döner
    if (play) v.play().catch((e: Error) => { if (e.name === 'NotAllowedError') setPlay(false); }); else v.pause();
  }, [play, slow, slug]);
  if (!slug) return null;
  const web = Platform.OS === 'web', url = moveUrl(slug);
  const label = `${name}: hareketi gösteren animasyon`;
  return (
    <View style={{ gap: 8 }}>
      <View style={{ width: '100%', maxWidth: size, aspectRatio: 1, alignSelf: 'center', borderRadius: 14, overflow: 'hidden', backgroundColor: '#EEF2F0' }}>
        {web && !err ? createElement('video', {
          ref: el, src: `${url}.mp4?v=${MOVES_VERSION}`, poster: `${url}.jpg?v=${MOVES_VERSION}`, muted: true, loop: true, playsInline: true, preload: 'auto', role: 'img', 'aria-label': label,
          onError: () => setErr(true), onLoadedData: () => { if (el.current) el.current.playbackRate = slow ? 0.5 : 1; },
          style: { width: '100%', height: '100%', display: 'block', objectFit: 'cover' },
        }) : <Image source={{ uri: `${url}.jpg?v=${MOVES_VERSION}` }} accessibilityLabel={label} style={{ width: '100%', height: '100%' }} />}
      </View>
      {err ? <Text accessibilityRole="alert" style={{ fontFamily: F.r, fontSize: 14, color: C.text2 }}>Video açılamadı. İnternet bağlantını kontrol edip yeniden aç.</Text> : web ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
          <Chip text={play ? 'Durdur' : 'Oynat'} on={false} onPress={() => setPlay(!play)} />
          <Chip text="Yavaş" on={slow} onPress={() => setSlow(!slow)} />
          <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13, color: C.text3 }}>Kırmızı: çalışan kas.</Text>
        </View>
      ) : null}
    </View>
  );
}
