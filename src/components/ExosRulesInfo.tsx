// EXOS program tasarım kuralları (bilgi): 4 adım, hareket rolleri, seans blokları, Movement Prep sırası, ilerleme ilkeleri
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Sub } from '@/components/ui';
import { BLOCKS, MP_ORDER, MP_ORDER_TITLE, PROG_STEPS, PROGRESSION_NOTE, PROGRESSION_PRINCIPLES, PROGRESSION_VARS, ROLES } from '@/data/exosRules';
import { C, F } from '@/theme';

const T = ({ b, t }: { b: string; t: string }) => (
  <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text }}><Text style={{ fontFamily: F.b }}>{b}: </Text>{t}</Text>
);
const H = ({ t }: { t: string }) => <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text, marginTop: 6 }}>{t}</Text>;

export function ExosRulesInfo() {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <Btn title={open ? 'EXOS kurallarını gizle' : 'EXOS program tasarım kuralları'} kind="ghost" onPress={() => setOpen(!open)} />
      {open ? (
        <View style={{ gap: 4 }}>
          <H t="Dört adımlı programlama" />
          {PROG_STEPS.map((s) => <T key={s.n} b={`${s.n}. ${s.en} (${s.tr})`} t={s.inputs} />)}
          <H t="Hareket rolleri (Pieces of the Puzzle)" />
          {ROLES.map((r) => <T key={r.en} b={`${r.en} (${r.tr})`} t={r.def} />)}
          <H t="Seans blokları" />
          {BLOCKS.map((b) => <T key={b.en} b={b.en} t={b.focus} />)}
          <H t={`Movement Prep sırası (${MP_ORDER_TITLE})`} />
          {MP_ORDER.map((m) => <T key={m.n} b={`${m.n}. ${m.en}`} t={m.d} />)}
          <H t="İlerleme değişkenleri" />
          {PROGRESSION_VARS.map((v) => <T key={v.g} b={v.g} t={v.o.join(', ')} />)}
          <Sub>{PROGRESSION_NOTE}</Sub>
          {PROGRESSION_PRINCIPLES.map((p) => <T key={p.l} b={p.l} t={p.v} />)}
        </View>
      ) : null}
    </View>
  );
}
