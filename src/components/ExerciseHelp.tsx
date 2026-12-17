// Sporcu: programdaki hareketin videosu ve uygulama ipuçları (kütüphanede varsa)
import { useState } from 'react';
import { Linking, Pressable, Text, View } from 'react-native';

import { findEx, useLibrary } from '@/data/library';
import { C, F } from '@/theme';

export function ExerciseHelp({ name, indent = 36 }: { name: string; indent?: number }) {
  const { list } = useLibrary();
  const ex = findEx(list, name);
  const [open, setOpen] = useState(false);
  if (!ex || (!ex.video_url && !ex.cues)) return null;
  return (
    <View style={{ gap: 6, paddingLeft: indent, paddingBottom: indent ? 10 : 0, paddingTop: indent ? 0 : 4 }}>
      <View style={{ flexDirection: 'row', gap: 14 }}>
        {ex.video_url ? (
          <Pressable accessibilityRole="link" accessibilityLabel={`${ex.name} videosu`} onPress={() => Linking.openURL(ex.video_url!)} hitSlop={6}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>▶ Videoyu izle</Text>
          </Pressable>
        ) : null}
        {ex.cues ? (
          <Pressable accessibilityRole="button" onPress={() => setOpen(!open)} hitSlop={6}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>{open ? 'İpuçlarını gizle' : 'Nasıl yapılır?'}</Text>
          </Pressable>
        ) : null}
      </View>
      {open && ex.cues ? <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.text2 }}>{ex.cues}</Text> : null}
    </View>
  );
}
