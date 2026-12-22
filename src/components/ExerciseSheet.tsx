// Salon programı: hareketin videosu ve antrenörün notları, sayfadan çıkmadan çekmecede.
import { createElement } from 'react';
import { Linking, Platform, Pressable, Text, View } from 'react-native';

import { MOVES_FOR_ATHLETES, MoveAvatar } from '@/components/MoveAvatar';
import { Sheet } from '@/components/Sheet';
import { Btn, Row, Sub } from '@/components/ui';
import { FitItem } from '@/data/fitness';
import { findEx, useLibrary } from '@/data/library';
import { moveOf } from '@/data/moves';
import { C, F } from '@/theme';

export const ytId = (url: string | null | undefined) => url?.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{6,})/)?.[1] ?? null;

/** Başlığın yanındaki rozet: videosu olan harekette ▶, yalnız notu olanda "Not" */
export function ExerciseBadge({ it, onPress }: { it: FitItem; onPress: () => void }) {
  const { list } = useLibrary();
  const ex = findEx(list, it.exercise);
  const video = !!ex?.video_url;
  const anim = MOVES_FOR_ATHLETES && !!moveOf(it.exercise);
  if (!video && !anim && !ex?.cues && !it.note && !it.tempo && !it.load) return null;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${it.exercise}: ${video ? 'video ve notlar' : anim ? 'animasyon ve notlar' : 'notlar'}`} onPress={onPress}
      style={{ minWidth: 44, minHeight: 44, paddingHorizontal: 12, borderRadius: 10, backgroundColor: C.greenLight, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.greenDark }}>{video || anim ? '▶' : 'Not'}</Text>
    </Pressable>
  );
}

export function ExerciseSheet({ it, onClose }: { it: FitItem | null; onClose: () => void }) {
  const { list } = useLibrary();
  if (!it) return null;
  const ex = findEx(list, it.exercise);
  const id = ytId(ex?.video_url);
  const anim = MOVES_FOR_ATHLETES && !!moveOf(it.exercise);
  const rows = ([['Tempo', it.tempo], ['Yük / şiddet (RPE)', it.load], ['Antrenörün notu', it.note]] as [string, string | undefined][]).filter(([, v]) => v?.trim());
  return (
    <Sheet open onClose={onClose} title={it.exercise} kicker="Hareket">
      {anim ? <MoveAvatar name={it.exercise} /> : null}
      {id && Platform.OS === 'web' ? (
        <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: 14, overflow: 'hidden', backgroundColor: C.black }}>
          {createElement('iframe', {
            src: `https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`, title: `${it.exercise} videosu`, style: { border: 0, width: '100%', height: '100%' },
            allow: 'encrypted-media; picture-in-picture; fullscreen', allowFullScreen: true, referrerPolicy: 'strict-origin-when-cross-origin',
          })}
        </View>
      ) : null}
      {ex?.video_url ? <Btn title="YouTube’da aç" kind="ghost" onPress={() => Linking.openURL(ex.video_url!)} /> : anim ? null : <Sub style={{ fontSize: 14 }}>Bu hareketin kütüphanede videosu yok.</Sub>}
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
