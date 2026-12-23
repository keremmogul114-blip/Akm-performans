// Gün için EXOS rehberi: seans akışı (6 faz), haftalık bölünme yuvaları, seans şablonu, toparlanma stresörü.
// Yuvaya, sürat bloğuna ya da faza dokununca hareket seçme penceresi o yerin grubuyla açılır.
import { useState } from 'react';
import { Text, View, Pressable } from 'react-native';

import { PickTarget } from '@/components/ExercisePicker';
import { ExosRegenCard } from '@/components/ExosRegenCard';
import { Notice } from '@/components/kit';
import { Btn, Chip, Row, Sub } from '@/components/ui';
import { EXOS_GROUPS } from '@/data/exos';
import { PHASES, phaseOf, REGEN, SESSIONS, SPLITS } from '@/data/exosRules';
import { addTemplate, LEVEL_PARTS, LEVELS, missingOf, ODD_DOSE, doseTr, sessionItems, TplItem, tplItems } from '@/data/exosTemplates';
import { MAX_ITEMS } from '@/data/exercises';
import { FitDay, FitItem } from '@/data/fitness';
import { C, F } from '@/theme';

/** Bölünme değişince eski yuva bağları kalkar, hareketler kalır */
export const withSplit = (day: FitDay, k?: string): FitDay => (day.split === k ? day : { ...day, split: k, items: day.items.map(({ slot: _, ...it }) => it) });

const inCat = (...cats: string[]) => EXOS_GROUPS.filter((g) => cats.includes(g.cat)).map((g) => g.k);
// Sürat seansı bloğu → kütüphane grupları (Random / Reactive = reaktif, Pre-Programmed / Non-Reactive = reaktif değil)
const blockGroups = (b: string, ses: string) => {
  const cross = ses === 'MD_CR';
  return b.startsWith('Pillar Prep') ? inCat('Pillar Prep') : b.startsWith('Movement Prep') ? inCat('Movement Prep') : b.startsWith('Plyometrics') ? inCat('Plyometrics')
    : b.startsWith('Acceleration: Pre') ? ['MS_AccPre'] : b.startsWith('Acceleration') ? ['MS_AccRx']
      : b.startsWith('Absolute Speed: Pre') ? ['MS_AbsPre', 'MS_AbsApp'] : b.startsWith('Absolute Speed') ? ['MS_AbsRx']
        : b.startsWith('Multi. Speed: Non') ? [cross ? 'MS_CrNR' : 'MS_ShNR', 'MS_Closed'] : [cross ? 'MS_CrRx' : 'MS_ShRx'];
};

function Place({ no, title, sub, items, onAdd, onRemove }: { no: number; title: string; sub?: string; items: FitItem[]; onAdd: () => void; onRemove: (id: string) => void }) {
  return (
    <View style={{ borderWidth: 1, borderColor: items.length ? C.green : C.border2, borderRadius: 10, padding: 10, gap: 6, backgroundColor: C.white }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <Text style={{ width: 22, fontFamily: F.b, fontSize: 14, color: items.length ? C.green : C.text3 }}>{items.length ? '✓' : `${no}.`}</Text>
        <Text style={{ flexGrow: 1, flexShrink: 1, flexBasis: 140, fontFamily: F.s, fontSize: 14, color: C.text }}>{title}</Text>
        <Btn title={items.length ? '+ Ekle' : '+ Hareket seç'} kind="ghost" onPress={onAdd} label={`${title} için hareket seç`} style={{ minHeight: 44, paddingHorizontal: 12 }} />
      </View>
      {sub ? <Sub>{sub}</Sub> : null}
      {items.map((it) => (
        <View key={it.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 12, borderRadius: 10, backgroundColor: C.greenLight }}>
          <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: C.text }}>{it.exercise}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`${it.exercise} çıkar`} onPress={() => onRemove(it.id)} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.b, fontSize: 18, color: C.bad }}>×</Text>
          </Pressable>
        </View>
      ))}
    </View>
  );
}

// Hazır reçete: hareketler ve dozlar görünür, tek dokunuşla güne eklenir. Günde olanlar ikinci kez eklenmez.
function Ready({ title, list, day, onAdd }: { title: string; list: TplItem[]; day: FitDay; onAdd: (l: TplItem[]) => void }) {
  const left = missingOf(day, list), room = MAX_ITEMS - day.items.length;
  return (
    <View style={{ gap: 6, borderWidth: 1, borderColor: C.border2, borderRadius: 10, padding: 12 }}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{title}</Text>
      {list.map((x) => (
        <View key={x.name} style={{ flexDirection: 'row', gap: 10 }}>
          <Text style={{ flex: 1, fontFamily: F.r, fontSize: 14, lineHeight: 19, color: C.text2 }}>{x.name}</Text>
          <Text style={{ maxWidth: '42%', textAlign: 'right', fontFamily: F.s, fontSize: 14, lineHeight: 19, color: C.text }}>{x.dose}</Text>
        </View>
      ))}
      {list.some((x) => x.dose === doseTr(ODD_DOSE)) ? <Notice tone="warn">{`“${doseTr(ODD_DOSE)}” kaynakta böyle basılı ve hatalı görünüyor. Dozaj adımında kontrol et.`}</Notice> : null}
      {left.length && left.length > room ? <Notice tone="warn">{`Güne en çok ${MAX_ITEMS} hareket sığar; ${room} yer var, ${left.length} hareket eklenecek. Önce yer aç ya da boş bir gün seç.`}</Notice> : null}
      <Btn title={!left.length ? 'Hepsi bu günde' : left.length === list.length ? `${left.length} hareketi dozuyla ekle` : `Eksik ${left.length} hareketi ekle`} label={`${title}: ${left.length} hareketi ekle`}
        disabled={!left.length || left.length > room} onPress={() => onAdd(list)} />
    </View>
  );
}

/** onReady: hazır reçete eklenince eklenen grupları bildirir (reaktif beceri uyarısı için) */
export function ExosDayGuide({ day, onChange, onPick, onReady }: { day: FitDay; onChange: (d: FitDay) => void; onPick: (t: PickTarget) => void; onReady?: (groups: string[]) => void }) {
  const [lvl, setLvl] = useState<string | null>(null);
  const [show, setShow] = useState(false);
  const level = LEVELS.find((x) => x.k === lvl);
  const addReady = (l: TplItem[]) => { onChange(addTemplate(day, l)); onReady?.(l.map((x) => x.grp)); };
  const split = SPLITS.find((s) => s.k === day.split);
  const ses = SESSIONS.find((s) => s.k === day.session);
  // Yuvadaki hareketler: yuvadan eklenenler + eski programlarda grubu uyup yuvası yazılmamış olanlar (ilk boş yuvaya)
  const slots: FitItem[][] = split ? split.slots.map((_, i) => day.items.filter((it) => it.slot === i)) : [];
  if (split) day.items.filter((it) => it.slot == null).forEach((it) => { const i = split.slots.findIndex((s, n) => !slots[n].length && s.groups.includes(it.muscle)); if (i >= 0) slots[i].push(it); });
  const remove = (id: string) => onChange({ ...day, items: day.items.filter((x) => x.id !== id) });
  const sortExos = () => {
    const rank = (m: string) => { const i = phaseOf(m); return i < 0 ? PHASES.length : i; };
    onChange({ ...day, items: day.items.map((it, i) => ({ it, i })).sort((a, b) => rank(a.it.muscle) - rank(b.it.muscle) || a.i - b.i).map((x) => x.it) });
  };

  return (
    <View style={{ gap: 10, borderWidth: 1, borderColor: C.border2, borderRadius: 10, padding: 12 }}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Kuvvet örneği (haftalık bölünme)</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        <Chip text="Yok" on={!split} onPress={() => onChange(withSplit(day))} />
        {SPLITS.map((s) => <Chip key={s.k} text={s.name} on={day.split === s.k} onPress={() => onChange(withSplit(day, s.k))} />)}
      </Row>
      {split ? (
        <View style={{ gap: 8 }}>
          <Sub>Her satır örnekteki bir yer. “Hareket seç”e bas, istediğini ekle; satırı boş da bırakabilirsin.</Sub>
          {split.slots.map((s, i) => (
            <Place key={i} no={i + 1} title={s.l} items={slots[i]} onRemove={remove}
              onAdd={() => onPick({ title: s.l, slot: i, groups: s.groups.length ? s.groups : inCat('Movement Based Program Design') })} />
          ))}
        </View>
      ) : null}

      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Sürat seansı örneği (drill)</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        <Chip text="Yok" on={!ses} onPress={() => onChange({ ...day, session: undefined })} />
        {SESSIONS.map((s) => <Chip key={s.k} text={`${s.l} · ${s.min}`} on={day.session === s.k} onPress={() => onChange({ ...day, session: s.k })} />)}
      </Row>
      {ses ? (
        <View style={{ gap: 8 }}>
          <Btn title={show ? 'Hazır seansı gizle' : 'Hazır seansı göster'} kind="ghost" onPress={() => setShow(!show)} />
          {show ? <Ready title={`${ses.l} · ${ses.min}`} list={sessionItems(ses.k)} day={day} onAdd={addReady} /> : null}
          <Sub>Hareketleri kendin de seçebilirsin:</Sub>
          {ses.blocks.map((b, i) => {
            const at = b.lastIndexOf(': ', b.startsWith('Pillar Prep') ? 12 : b.length), g = blockGroups(b, ses.k), title = b.slice(0, at);
            return <Place key={b} no={i + 1} title={title} sub={b.slice(at + 2)} items={day.items.filter((it) => g.includes(it.muscle))} onRemove={remove} onAdd={() => onPick({ title, groups: g })} />;
          })}
        </View>
      ) : null}

      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Pliometri ve sağlık topu reçetesi</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        <Chip text="Yok" on={!level} onPress={() => setLvl(null)} />
        {LEVELS.map((x) => <Chip key={x.k} text={x.l} on={lvl === x.k} onPress={() => setLvl(x.k)} />)}
      </Row>
      {level ? LEVEL_PARTS.map((p) => <Ready key={p.k} title={p.l} list={tplItems(level[p.k], p.cat)} day={day} onAdd={addReady} />) : null}

      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>EXOS seans akışı</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {PHASES.map((p, i) => {
          const c = day.items.filter((it) => phaseOf(it.muscle) === i).length;
          return (
            <Pressable key={p.l} accessibilityRole="button" accessibilityLabel={`${i + 1}. faz ${p.l}, ${c} egzersiz. Bu fazdan egzersiz ekle`} onPress={() => onPick({ title: p.l, groups: inCat(...p.cats) })}
              style={{ paddingHorizontal: 10, minHeight: 44, justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: c ? C.green : C.border2, backgroundColor: c ? C.greenLight : C.white }}>
              <Text style={{ fontFamily: F.m, fontSize: 13, color: C.text }}>{i + 1}. {p.l} · {c} +</Text>
            </Pressable>
          );
        })}
      </Row>
      <Btn title="Egzersizleri EXOS sırasına diz" kind="ghost" disabled={day.items.length < 2} onPress={sortExos} />

      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Seansın stresörü (toparlanma önerisi sporcuya da görünür)</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        <Chip text="Yok" on={!day.stressor} onPress={() => onChange({ ...day, stressor: undefined })} />
        {REGEN.map((r) => <Chip key={r.k} text={`${r.tr} (${r.k})`} on={day.stressor === r.k} onPress={() => onChange({ ...day, stressor: r.k })} />)}
      </Row>
      <ExosRegenCard stressor={day.stressor} />
    </View>
  );
}
