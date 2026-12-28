// Tek sporcu seçici: aynı arama kutusu ve aynı eşleşme kuralı (ad, takım ya da numara; Türkçe karakter şart değil) bütün sayfalarda.
import { useState } from 'react';
import { StyleProp, TextInput, View, ViewStyle } from 'react-native';

import { Icon } from '@/components/Icon';
import { Btn, Chip, Sub } from '@/components/ui';
import { normName } from '@/data/bodycomp';
import { C, F } from '@/theme';

export type Pickable = { id: string; name: string; no?: number | string | null; team?: string | null };
/** Yalnız rakam yazılırsa numaranın başıyla, değilse ad ya da takımla eşleşir */
export function matchAthlete(q: string, p: { name: string; no?: number | string | null; team?: string | null }) {
  const s = normName(q);
  if (!s) return true;
  return /^\d+$/.test(s) ? String(p.no ?? '').startsWith(s) : normName(`${p.name} ${p.team ?? ''}`).includes(s);
}

export function AthleteSearch({ value, onChange, autoFocus, style }: { value: string; onChange: (t: string) => void; autoFocus?: boolean; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: C.border, backgroundColor: C.white, paddingHorizontal: 14 }, style]}>
      <Icon name="users" size={18} color={C.text4} />
      <TextInput value={value} onChangeText={onChange} autoFocus={autoFocus} placeholder="Ad, takım ya da no ara" placeholderTextColor={C.text4} accessibilityLabel="Sporcu ara"
        style={{ flex: 1, minWidth: 0, minHeight: 40, paddingHorizontal: 6, borderRadius: 6, fontFamily: F.m, fontSize: 17, color: C.text }} />
    </View>
  );
}

const SHORT = 12;
/** all: “herkes” seçeneğinin adı · clear: seçili ada yeniden dokununca seçim kalkar */
export function AthletePick({ people, value, onPick, all, clear }: { people: Pickable[]; value: string | null | undefined; onPick: (id: string | null) => void; all?: string; clear?: boolean }) {
  const [q, setQ] = useState('');
  const [full, setFull] = useState(false);
  const list = people.filter((p) => matchAthlete(q, p));
  const shown = full ? list : list.filter((p, i) => i < SHORT || p.id === value);
  return (
    <View style={{ gap: 10 }}>
      {people.length > 6 ? <AthleteSearch value={q} onChange={setQ} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {all ? <Chip text={all} on={!value} onPress={() => onPick(null)} /> : null}
        {shown.map((p) => <Chip key={p.id} text={p.name} on={value === p.id} onPress={() => onPick(clear && value === p.id ? null : p.id)} />)}
        {shown.length < list.length ? <Btn title={`Tümünü göster (${list.length} sporcu)`} kind="ghost" onPress={() => setFull(true)} style={{ minHeight: 44 }} /> : null}
        {!list.length && people.length ? <Sub style={{ fontSize: 14 }}>Bu aramaya uyan sporcu yok.</Sub> : null}
      </View>
    </View>
  );
}
