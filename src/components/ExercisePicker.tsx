// Hareket seçme penceresi: bulunduğun yerde açılır, arama + grup + kendi hareketini yazma. Birden çok hareket peş peşe seçilir.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { MoveAvatar } from '@/components/MoveAvatar';
import { Sheet } from '@/components/Sheet';
import { Btn, Chip, Field, Sub } from '@/components/ui';
import { doseOf, EXOS, EXOS_CATS, EXOS_GROUPS, roleOf } from '@/data/exos';
import { FitItem } from '@/data/fitness';
import { moveOf } from '@/data/moves';
import { C, F } from '@/theme';

/** Antrenörün kendi yazdığı hareketin grup adı (sporcuda da bu ad görünür) */
export const OWN_GROUP = 'Antrenör hareketi';
/** title: neresi için seçiliyor · groups: önerilen gruplar (boşsa tüm liste) · slot: bölünme yuvasının sırası */
export type PickTarget = { title: string; groups: string[]; slot?: number };

const norm = (t: string) => t.toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
const LIMIT = 60;

export function ExercisePicker({ target, dayName, items, max, onAdd, onRemove, onClose }: {
  target: PickTarget; dayName: string; items: FitItem[]; max: number; onAdd: (exercise: string, group: string) => void; onRemove: (id: string) => void; onClose: () => void;
}) {
  const sug = EXOS_GROUPS.filter((g) => target.groups.includes(g.k));
  const [all, setAll] = useState(!sug.length);
  const [cat, setCat] = useState(sug[0]?.cat ?? EXOS_CATS[0]);
  const [grp, setGrp] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [watch, setWatch] = useState<string | null>(null);

  const here = items.filter((it) => target.slot == null || it.slot === target.slot);
  const full = items.length >= max;
  const qq = norm(q), searching = qq.length >= 2;
  const groups = all ? EXOS_GROUPS.filter((g) => g.cat === cat) : sug;
  const list = searching ? EXOS.filter((x) => norm(x.en).includes(qq) || norm(x.tr).includes(qq))
    : EXOS.filter((x) => (grp ? x.grp === grp : groups.some((g) => g.k === x.grp)));
  const own = q.replace(/\s+/g, ' ').trim();
  const exact = list.some((x) => norm(x.en) === qq || norm(x.tr) === qq) || here.some((it) => norm(it.exercise) === qq);

  return (
    <Sheet open onClose={onClose} title={target.title} kicker={`${dayName} · hareket seç`} wideTo={720}
      footer={
        <>
          <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: full ? C.bad : C.text2 }}>
            {full ? `Bir güne en çok ${max} hareket eklenir.` : `Bu günde ${items.length} hareket var.`}
          </Text>
          <Btn title="Bitti" onPress={onClose} />
        </>
      }>
      <Field label="Hareket ara ya da kendi hareketini yaz" value={q} onChangeText={(t) => setQ(t.slice(0, 80))} placeholder="Ör. squat, köprü, 30 m sprint" accessibilityLabel="Hareket ara ya da yaz" />
      {own.length >= 2 && !exact ? (
        <Btn title={`+ “${own}” adıyla ekle`} kind="ghost" disabled={full} onPress={() => { onAdd(own, OWN_GROUP); setQ(''); }} />
      ) : null}

      {here.length ? (
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>Seçtiklerin</Text>
          {here.map((it) => (
            <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, borderRadius: 10, backgroundColor: C.greenLight }}>
              <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: C.text }}>{it.exercise}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`${it.exercise} çıkar`} onPress={() => onRemove(it.id)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 18, color: C.bad }}>×</Text>
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}

      {searching ? null : (
        <View style={{ gap: 8 }}>
          {sug.length ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Chip text="Buraya uygun olanlar" on={!all} onPress={() => { setAll(false); setGrp(null); }} />
              <Chip text="Tüm hareketler" on={all} onPress={() => { setAll(true); setGrp(null); }} />
            </View>
          ) : null}
          {all ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {EXOS_CATS.map((c) => <Chip key={c} text={c} on={cat === c} onPress={() => { setCat(c); setGrp(null); }} />)}
            </View>
          ) : null}
          {groups.length > 1 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              <Chip text="Hepsi" on={!grp} onPress={() => setGrp(null)} />
              {groups.map((g) => <Chip key={g.k} text={g.l} on={grp === g.k} onPress={() => setGrp(g.k)} />)}
            </View>
          ) : null}
        </View>
      )}

      <Sub>{list.length ? `${list.length} hareket${list.length > LIMIT ? ` (ilk ${LIMIT} gösteriliyor; arama yaz ya da grup seç)` : ''}. Dokun, eklenir; tekrar dokun, çıkar.` : 'Listede yok. Yukarıdaki düğmeyle kendi hareketin olarak ekleyebilirsin.'}</Sub>
      <View style={{ gap: 6 }}>
        {list.slice(0, LIMIT).map((x) => {
          const added = here.find((it) => it.exercise === x.en && it.muscle === x.grp);
          const info = [x.tr !== x.en ? x.tr : null, roleOf(x) || null, doseOf(x) || null].filter(Boolean).join(' · ');
          const anim = !!moveOf(x.en), open = watch === x.id;
          return (
            <View key={x.id} style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
            <Pressable accessibilityRole="checkbox" aria-checked={!!added} aria-disabled={!added && full} accessibilityLabel={`${x.en}${info ? `, ${info}` : ''}`}
              onPress={() => (added ? onRemove(added.id) : full ? undefined : onAdd(x.en, x.grp))}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: added ? C.green : C.border2, backgroundColor: added ? C.greenLight : C.white, opacity: !added && full ? 0.5 : 1 }}>
              <Text style={{ width: 18, fontFamily: F.b, fontSize: 17, color: C.green }}>{added ? '✓' : '+'}</Text>
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>{x.en}</Text>
                {info ? <Text style={{ fontFamily: F.r, fontSize: 12.5, lineHeight: 17, color: C.text3 }}>{info}</Text> : null}
              </View>
            </Pressable>
            {anim ? <Btn title={open ? 'Kapat' : '▶ İzle'} label={`${x.en} animasyonunu ${open ? 'kapat' : 'izle'}`} kind="ghost" onPress={() => setWatch(open ? null : x.id)} style={{ minHeight: 48, paddingHorizontal: 12 }} /> : null}
            </View>
            {open ? <MoveAvatar name={x.en} /> : null}
            </View>
          );
        })}
      </View>
    </Sheet>
  );
}
