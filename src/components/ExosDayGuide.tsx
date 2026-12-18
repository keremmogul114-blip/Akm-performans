// Gün için EXOS rehberi: seans akışı (6 faz), haftalık bölünme yuvaları, seans şablonu, toparlanma stresörü.
// Yuvaya / faza dokununca aşağıdaki "Egzersiz ekle" listesi ilgili gruba geçer.
import { Text, View, Pressable } from 'react-native';

import { ExosRegenCard } from '@/components/ExosRegenCard';
import { Btn, Chip, Row, Sub } from '@/components/ui';
import { EXOS_GROUPS } from '@/data/exos';
import { PHASES, REGEN, SESSIONS, SPLITS } from '@/data/exosRules';
import { FitDay } from '@/data/fitness';
import { C, F } from '@/theme';

/** Programdaki grubun EXOS dalı (ESD hesaplayıcı grupları ESD sayılır) */
export const catOfGroup = (g: string) => (g === 'ESD_Yellow' || g === 'ESD_Custom' ? 'ESD' : EXOS_GROUPS.find((x) => x.k === g)?.cat);
export const phaseOf = (g: string) => { const c = catOfGroup(g); return c ? PHASES.findIndex((p) => p.cats.includes(c)) : -1; };

export function ExosDayGuide({ day, onChange, onJump }: { day: FitDay; onChange: (d: FitDay) => void; onJump: (groupKey: string) => void }) {
  const split = SPLITS.find((s) => s.k === day.split);
  const ses = SESSIONS.find((s) => s.k === day.session);
  // Yuva doluluğu: aynı grup kümesindeki egzersizler sırayla yuvalara dağıtılır
  const used = new Map<string, number>();
  const slotDone = split?.slots.map((s) => {
    const key = s.groups.join(',');
    if (!s.groups.length) return null;
    const have = day.items.filter((it) => s.groups.includes(it.muscle)).length;
    const n = (used.get(key) ?? 0) + 1; used.set(key, n);
    return have >= n;
  });
  const sortExos = () => {
    const rank = (m: string) => { const i = phaseOf(m); return i < 0 ? PHASES.length : i; };
    onChange({ ...day, items: day.items.map((it, i) => ({ it, i })).sort((a, b) => rank(a.it.muscle) - rank(b.it.muscle) || a.i - b.i).map((x) => x.it) });
  };

  return (
    <View style={{ gap: 10, borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 12 }}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>EXOS seans akışı</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        {PHASES.map((p, i) => {
          const c = day.items.filter((it) => phaseOf(it.muscle) === i).length;
          const g = EXOS_GROUPS.find((x) => x.cat === p.cats[0])!.k;
          return (
            <Pressable key={p.l} accessibilityRole="button" accessibilityLabel={`${i + 1}. faz ${p.l}, ${c} egzersiz. Bu fazdan egzersiz ekle`} onPress={() => onJump(g)}
              style={{ paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: c ? C.green : C.border2, backgroundColor: c ? C.greenLight : C.white }}>
              <Text style={{ fontFamily: F.m, fontSize: 12, color: C.text }}>{i + 1}. {p.l} · {c}</Text>
            </Pressable>
          );
        })}
      </Row>
      <Btn title="Egzersizleri EXOS sırasına diz" kind="ghost" disabled={day.items.length < 2} onPress={sortExos} />

      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Haftalık bölünme (kuvvet)</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        <Chip text="Yok" on={!split} onPress={() => onChange({ ...day, split: undefined })} />
        {SPLITS.map((s) => <Chip key={s.k} text={s.name} on={day.split === s.k} onPress={() => onChange({ ...day, split: s.k })} />)}
      </Row>
      {split ? (
        <View style={{ gap: 4 }}>
          <Sub>{split.day} · {split.name}. Yuvaya dokun, uygun kuvvet grubundan ekle (Primary / Secondary rolü hareketin altında yazar).</Sub>
          {split.slots.map((s, i) => (
            <Pressable key={i} accessibilityRole="button" disabled={!s.groups.length}
              accessibilityLabel={`${i + 1}. yuva ${s.l}${slotDone?.[i] ? ', dolu' : s.groups.length ? ', boş. Egzersiz ekle' : ''}`}
              onPress={() => s.groups.length && onJump(s.groups[0])}
              style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 32 }}>
              <Text style={{ width: 22, fontFamily: F.b, fontSize: 14, color: slotDone?.[i] ? C.green : C.text3 }}>{slotDone?.[i] ? '✓' : `${i + 1}.`}</Text>
              <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13, color: C.text }}>{s.l}{s.groups.length ? '' : ' (kütüphanede ayrı grup yok; kendin yaz)'}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}

      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Seans şablonu (sürat)</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        <Chip text="Yok" on={!ses} onPress={() => onChange({ ...day, session: undefined })} />
        {SESSIONS.map((s) => <Chip key={s.k} text={`${s.l} · ${s.min}`} on={day.session === s.k} onPress={() => onChange({ ...day, session: s.k })} />)}
      </Row>
      {ses ? ses.blocks.map((b) => <Text key={b} style={{ fontFamily: F.r, fontSize: 13, color: C.text }}>• {b}</Text>) : null}

      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Seansın stresörü (toparlanma önerisi sporcuya da görünür)</Text>
      <Row style={{ flexWrap: 'wrap', gap: 6 }}>
        <Chip text="Yok" on={!day.stressor} onPress={() => onChange({ ...day, stressor: undefined })} />
        {REGEN.map((r) => <Chip key={r.k} text={`${r.tr} (${r.k})`} on={day.stressor === r.k} onPress={() => onChange({ ...day, stressor: r.k })} />)}
      </Row>
      <ExosRegenCard stressor={day.stressor} />
    </View>
  );
}
