// Animasyon kütüphanesi (antrenör): bölüm → grup → hareket. Yalnız animasyonu olan EXOS hareketleri; dokununca animasyon, amaç, doz ve ekipman açılır.
import { ReactNode, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { MoveAvatar, MoveThumb } from '@/components/MoveAvatar';
import { Sheet } from '@/components/Sheet';
import { Btn, Chip, Field, H2, Row, Sub } from '@/components/ui';
import { EXOS, EXOS_CATS, EXOS_GROUPS, ExosCat, ExosEx, roleOf } from '@/data/exos';
import { moveOf } from '@/data/moves';
import { C, F } from '@/theme';

/** Türkçe karaktersiz yazılan arama da bulunsun: "kopru" → köprü */
const norm = (t: string) => t.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i').replace(/\s+/g, ' ').trim();
const LIMIT = 60;
/** Animasyonu olan hareketler (ESD ve Regeneration protokol olduğu için burada yok) */
export const ANIMS = EXOS.filter((x) => moveOf(x.en));
const CATS = EXOS_CATS.filter((c) => ANIMS.some((x) => x.cat === c));
/** Pillar Prep grupları antrenörün kullandığı adla */
const PILLAR: Record<string, string> = { PP_Soft: 'Soft Tissue', PP_Mob: 'Mobility', PP_Stab: 'Stability' };
const nameOf = (g: { k: string; l: string }) => PILLAR[g.k] ?? g.l;
const groupsOf = (cat: ExosCat) => EXOS_GROUPS.filter((g) => g.cat === cat);
const inGroup = (k: string) => ANIMS.filter((x) => x.grp === k);
const labelOf = (x: ExosEx) => { const g = EXOS_GROUPS.find((y) => y.k === x.grp); return `${x.cat} · ${g ? nameOf(g) : x.sub}`; };

function Tile({ name, title, sub, label, onPress, width }: { name: string; title: string; sub?: string; label: string; onPress: () => void; width: `${number}%` }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress}
      style={{ width, borderRadius: 14, borderWidth: 1, borderColor: C.border2, backgroundColor: C.white, overflow: 'hidden' }}>
      <View style={{ width: '100%', aspectRatio: 1.25, backgroundColor: '#EEF2F0', alignItems: 'center', justifyContent: 'center' }}>
        <MoveThumb name={name} />
      </View>
      <View style={{ padding: 10, gap: 3 }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, lineHeight: 19, color: C.text }}>{title}</Text>
        {sub ? <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 18, color: C.text3 }}>{sub}</Text> : null}
      </View>
    </Pressable>
  );
}

const Info = ({ l, children }: { l: string; children: ReactNode }) => (
  <View style={{ gap: 2 }}>
    <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>{l}</Text>
    <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 21, color: C.text }}>{children}</Text>
  </View>
);

export function AnimLibrary() {
  const { width: w } = useWindowDimensions();
  const [cat, setCat] = useState<ExosCat | null>(null);
  const [grp, setGrp] = useState('');
  const [q, setQ] = useState('');
  const [at, setAt] = useState<number | null>(null);
  const col = w >= 700 ? '23.5%' : '48.4%';

  const qq = norm(q), searching = qq.length >= 2;
  const found = searching ? ANIMS.filter((x) => { const t = norm(`${x.en} ${x.tr}`); return qq.split(' ').every((p) => t.includes(p)); }) : cat ? inGroup(grp) : [];
  const list = found.slice(0, LIMIT);
  const x = at == null ? null : list[at] ?? null;
  const open = (c: ExosCat) => { setCat(c); setGrp(groupsOf(c)[0].k); };
  const grid = (children: ReactNode) => <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: '2%', rowGap: 12 }}>{children}</View>;
  const moves = grid(list.map((m, i) => (
    <Tile key={m.id} name={m.en} title={m.en} sub={[m.tr !== m.en ? m.tr : null, searching ? labelOf(m) : roleOf(m)].filter(Boolean).join(' · ')} label={`${m.en}, ${m.tr}. Aç`} width={col} onPress={() => setAt(i)} />
  )));

  return (
    <View style={{ gap: 14 }}>
      <Field label="Hareket ara" value={q} onChangeText={(t) => setQ(t.slice(0, 80))} placeholder="Ör. köprü, squat, armbar" />

      {searching ? (
        <>
          <Sub>{found.length ? `${found.length} hareket${found.length > LIMIT ? ` · ilk ${LIMIT} gösteriliyor, aramayı daralt` : ''}` : 'Aramaya uyan animasyon yok.'}</Sub>
          {moves}
        </>
      ) : !cat ? grid(CATS.map((c) => {
        const all = ANIMS.filter((e) => e.cat === c);
        return <Tile key={c} name={all[0].en} title={c} sub={c === 'Pillar Prep' ? `${all.length} hareket · Soft Tissue, Mobility, Stability` : `${all.length} hareket · ${groupsOf(c).length} grup`} label={`${c}, ${all.length} hareket. Aç`} width={col} onPress={() => open(c)} />;
      })) : (
        <>
          <Btn title="← Bütün bölümler" kind="ghost" onPress={() => setCat(null)} style={{ alignSelf: 'flex-start', minHeight: 44, paddingHorizontal: 14 }} />
          <H2>{cat}</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {groupsOf(cat).map((g) => <Chip key={g.k} text={`${nameOf(g)} · ${inGroup(g.k).length}`} on={grp === g.k} onPress={() => setGrp(g.k)} />)}
          </View>
          {moves}
        </>
      )}

      {x && at != null ? (
        <Sheet open onClose={() => setAt(null)} title={x.en} kicker={labelOf(x)}
          footer={list.length > 1 ? (
            <Row>
              <Btn title="← Önceki" kind="ghost" style={{ flex: 1 }} onPress={() => setAt((at - 1 + list.length) % list.length)} />
              <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text3 }}>{at + 1} / {list.length}</Text>
              <Btn title="Sonraki →" style={{ flex: 1 }} onPress={() => setAt((at + 1) % list.length)} />
            </Row>
          ) : undefined}>
          {x.tr !== x.en ? <Text style={{ fontFamily: F.b, fontSize: 16, lineHeight: 22, color: C.text }}>{x.tr}</Text> : null}
          <MoveAvatar key={x.id} name={x.en} />
          {x.purpose ? <Info l="Amaç ve doz">{x.purpose}</Info> : null}
          {x.pattern ? <Info l="Hareket paterni">{x.pattern}</Info> : null}
          {roleOf(x) ? <Info l="Programdaki rolü">{roleOf(x)}</Info> : null}
          {x.equipment.length ? <Info l="Ekipman">{x.equipment.join(', ')}</Info> : null}
          {x.steps.length ? <Info l="Uygulama">{x.steps.join('\n')}</Info> : null}
        </Sheet>
      ) : null}
    </View>
  );
}
