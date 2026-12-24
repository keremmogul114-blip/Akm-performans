// Salon programı: hareketin videosu ve antrenörün notları, sayfadan çıkmadan çekmecede.
import { createElement } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';

import { MOVES_FOR_ATHLETES, MoveAvatar, MoveThumb } from '@/components/MoveAvatar';
import { Sheet } from '@/components/Sheet';
import { Btn, Row, Sub } from '@/components/ui';
import { FitItem } from '@/data/fitness';
import { findEx, useLibrary } from '@/data/library';
import { animsOf } from '@/data/moves';
import { C, F } from '@/theme';

export const ytId = (url: string | null | undefined) => url?.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{6,})/)?.[1] ?? null;

/** Başlığın yanındaki rozet: videosu olan harekette ▶, yalnız notu olanda "Not" */
export function ExerciseBadge({ it, day, onPress }: { it: FitItem; day?: FitItem[]; onPress: () => void }) {
  const { list } = useLibrary();
  const ex = findEx(list, it.exercise);
  const video = !!ex?.video_url;
  const thumb = MOVES_FOR_ATHLETES ? animsOf(it.exercise, day).of[0] : undefined, anim = !!thumb;
  if (!video && !anim && !ex?.cues && !it.note && !it.tempo && !it.load) return null;
  const label = `${it.exercise}: ${video || anim ? 'nasıl yapılır videosu ve notlar' : 'notlar'}`;
  // Animasyonu olan hareket: kapak resmi, dokununca video açılır
  if (thumb) return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={{ width: 76, height: 76, borderRadius: 10, overflow: 'hidden', backgroundColor: '#EEF2F0', borderWidth: 1, borderColor: C.border2 }}>
      <MoveThumb name={thumb} />
      <View style={{ position: 'absolute', right: 4, bottom: 4, width: 24, height: 24, borderRadius: 12, backgroundColor: C.green, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: F.b, fontSize: 11, color: C.white }}>▶</Text>
      </View>
    </Pressable>
  );
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={{ minWidth: 44, minHeight: 44, paddingHorizontal: 12, borderRadius: 10, backgroundColor: C.greenLight, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.greenDark }}>{video ? '▶' : 'Not'}</Text>
    </Pressable>
  );
}

export function ExerciseSheet({ it, day, onClose }: { it: FitItem | null; day?: FitItem[]; onClose: () => void }) {
  const { list } = useLibrary();
  if (!it) return null;
  const ex = findEx(list, it.exercise);
  const id = ytId(ex?.video_url);
  const { near, of: anims } = MOVES_FOR_ATHLETES ? animsOf(it.exercise, day) : { near: undefined, of: [] as string[] }, anim = anims.length > 0;
  const rows = ([['Tempo', it.tempo], ['Yük / şiddet (RPE)', it.load], ['Antrenörün notu', it.note]] as [string, string | undefined][]).filter(([, v]) => v?.trim());
  return (
    <Sheet open onClose={onClose} title={it.exercise} kicker="Hareket">
      {anims.map((n) => (
        <View key={n} style={{ gap: 6 }}>
          {n !== it.exercise ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text2 }}>{near ? `${near}: ${n}` : n}</Text> : null}
          <MoveAvatar name={n} />
        </View>
      ))}
      {id && Platform.OS === 'web' ? (
        <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: C.black }}>
          {createElement('iframe', {
            src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`, title: `${it.exercise} videosu`, style: { border: 0, width: '100%', height: '100%' },
            allow: 'encrypted-media; picture-in-picture; fullscreen', allowFullScreen: true, referrerPolicy: 'strict-origin-when-cross-origin',
          })}
        </View>
      ) : null}
      {ex?.video_url ? <Btn title="YouTube’da aç" kind="ghost" onPress={() => Linking.openURL(ex.video_url!)} /> : anim ? null : <Sub style={{ fontSize: 14 }}>Bu satırın videosu yok. Aşağıdaki nota bak; anlamadığın yeri antrenörüne sor.</Sub>}
      {rows.map(([l, v]) => (
        <Row key={l} style={{ alignItems: 'flex-start', borderTopWidth: 1, borderColor: C.border3, paddingTop: 10 }}>
          <Text style={{ width: 130, fontFamily: F.s, fontSize: 14, color: C.text3 }}>{l}</Text>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15, lineHeight: 21, color: C.text }}>{v}</Text>
        </Row>
      ))}
      {!rows.length ? <Sub style={{ fontSize: 14 }}>Antrenörün bu hareket için not yazmadı.</Sub> : null}
      {ex?.cues ? (
        <View style={{ backgroundColor: C.bg, borderRadius: 10, padding: 12, gap: 4 }}>
          <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text2 }}>Nasıl yapılır?</Text>
          <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.text }}>{ex.cues}</Text>
        </View>
      ) : null}
    </Sheet>
  );
}
