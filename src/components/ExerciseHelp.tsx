// Sporcu: programdaki hareketin videosu ve uygulama ipuçları.
// Video önce antrenörün programa yapıştırdığı linkten, yoksa hareket kütüphanesindeki eşleşmeden gelir.
import { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import { findEx, useLibrary } from '@/data/library';
import { C, F } from '@/theme';

/** Hareket satırının sağındaki büyük "▶ Video" düğmesi (video yoksa hiç görünmez) */
export function VideoButton({ name, url }: { name: string; url?: string | null }) {
  const { list } = useLibrary();
  const link = url || findEx(list, name)?.video_url;
  if (!link) return null;
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${name} videosunu izle`} accessibilityHint="Video yeni pencerede açılır"
      onPress={() => Linking.openURL(link)} hitSlop={4}
      style={({ pressed }) => ({ minHeight: 44, minWidth: 64, paddingHorizontal: 12, borderRadius: 22, backgroundColor: pressed ? C.greenLine : C.greenLight, borderWidth: 1, borderColor: C.greenLine, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 4 })}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.greenDark }}>▶ Video</Text>
    </Pressable>
  );
}

export function ExerciseHelp({ name, indent = 36, cuesOnly }: { name: string; indent?: number; cuesOnly?: boolean }) {
  const { list } = useLibrary();
  const ex = findEx(list, name);
  const [open, setOpen] = useState(false);
  const video = cuesOnly ? null : ex?.video_url;
  if (!ex || (!video && !ex.cues)) return null;
  return (
    <View style={{ gap: 6, paddingLeft: indent, paddingBottom: indent ? 10 : 0, paddingTop: indent ? 0 : 4 }}>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        {video ? (
          <Pressable accessibilityRole="link" accessibilityLabel={`${ex.name} videosu`} onPress={() => Linking.openURL(video)} hitSlop={6}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>▶ Videoyu izle</Text>
          </Pressable>
        ) : null}
        {ex.cues ? (
          <Pressable accessibilityRole="button" onPress={() => setOpen(!open)} hitSlop={8} style={{ minHeight: 32, justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3 }}>{open ? 'İpuçlarını gizle' : 'Nasıl yapılır?'}</Text>
          </Pressable>
        ) : null}
      </View>
      {open && ex.cues ? <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.text2 }}>{ex.cues}</Text> : null}
    </View>
  );
}
