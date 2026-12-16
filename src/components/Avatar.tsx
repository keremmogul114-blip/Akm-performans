// Profil fotoğrafı; yoksa ad baş harfleri.
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';

import { avatarUrl } from '@/lib/avatar';
import { C, F } from '@/theme';

export const initials = (n?: string | null) =>
  (n ?? '').trim().split(/\s+/).map((p) => p[0] ?? '').join('').slice(0, 2).toLocaleUpperCase('tr-TR') || '?';

export function Avatar({ path, name, size = 44, dark }: { path?: string | null; name?: string | null; size?: number; dark?: boolean }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    setUrl(null);
    if (path) avatarUrl(path).then((u) => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [path]);
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', alignItems: 'center', justifyContent: 'center',
      backgroundColor: dark ? 'rgba(255,255,255,0.1)' : C.greenLight }}>
      {url ? (
        <Image source={{ uri: url }} style={{ width: size, height: size }} contentFit="cover" accessibilityLabel={name ? `${name} fotoğrafı` : 'Profil fotoğrafı'} />
      ) : (
        <Text style={{ fontFamily: F.h, fontSize: Math.round(size * 0.34), color: dark ? C.emerald : C.greenDark }}>{initials(name)}</Text>
      )}
    </View>
  );
}
