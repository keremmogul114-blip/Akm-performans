// EXOS hazır programları: basamağa göre 3'er program, içine bakma ve sporcuya / gruba yükleme.
import { useState } from 'react';
import { Text, View } from 'react-native';

import { FitTemplate } from '@/components/BulkAssign';
import { Btn, Card, Chip, H2, Row, Sub } from '@/components/ui';
import { muscleLabel } from '@/data/exercises';
import { EXOS_STAGES, StageKey } from '@/data/exosStages';
import { READY_PROGRAMS, readyDays, readyName, ReadyProgram } from '@/data/readyPrograms';
import { C, F } from '@/theme';

/** Dosyada program süresi yazmıyor; antrenör Program adımında değiştirir */
const WEEKS = 4;

export function ReadyPrograms({ who, onUse }: { who?: string; onUse: (t: FitTemplate, mode: 'tek' | 'grup') => void }) {
  const [stage, setStage] = useState<StageKey>('1');
  const [open, setOpen] = useState<string | null>(null);
  const [day, setDay] = useState(0);
  // Eksi kimlik: veritabanındaki şablonlarla karışmaz
  const use = (p: ReadyProgram, mode: 'tek' | 'grup') =>
    onUse({ id: -1 - READY_PROGRAMS.indexOf(p), name: readyName(p), weeks: WEEKS, days: readyDays(p), created_at: '' }, mode);
  const st = EXOS_STAGES.find((s) => s.k === stage)!;
  return (
    <Card>
      <H2>EXOS hazır programları</H2>
      <View accessibilityLabel="Hazır program basamağı" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {EXOS_STAGES.map((s) => <Chip key={s.k} text={s.l} on={stage === s.k} onPress={() => { setStage(s.k); setOpen(null); }} />)}
      </View>
      <Sub style={{ fontSize: 14 }}>{st.who}. Yükledikten sonra her şeyi değiştirebilirsin; kaydedene kadar sporcunun programı değişmez.</Sub>
      {READY_PROGRAMS.filter((p) => p.stage === stage).map((p) => {
        const on = open === p.code, d = p.days[Math.min(day, p.days.length - 1)];
        return (
          <View key={p.code} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 12, gap: 8 }}>
            <Text style={{ fontFamily: F.b, fontSize: 16, color: C.text }}>{p.code} · {p.level}</Text>
            <View style={{ gap: 2 }}>
              {p.days.map((x, i) => <Sub key={i} style={{ fontSize: 14 }}>{i + 1}. gün: {x.name} · {x.rows.length} satır</Sub>)}
            </View>
            <Row style={{ flexWrap: 'wrap' }}>
              <Btn title={who ? `${who} için yükle` : 'Tek sporcuya yükle'} label={`${p.code} programını tek sporcuya yükle`} onPress={() => use(p, 'tek')} />
              <Btn title="Gruba yükle" kind="ghost" label={`${p.code} programını gruba yükle`} onPress={() => use(p, 'grup')} />
              <Btn title={on ? 'Kapat' : 'İçine bak'} kind="ghost" label={`${p.code} programı: ${on ? 'kapat' : 'içine bak'}`} onPress={() => { setOpen(on ? null : p.code); setDay(0); }} />
            </Row>
            {on ? (
              <View style={{ gap: 8 }}>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {p.days.map((_, i) => <Chip key={i} text={`${i + 1}. gün`} on={day === i} onPress={() => setDay(i)} />)}
                </View>
                {d.rows.map(([g, name, sets, reps, rest, tempo, load, note], i) => (
                  <View key={i} style={{ gap: 2 }}>
                    {i === 0 || d.rows[i - 1][0] !== g ? <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green, marginTop: i ? 8 : 0 }}>{muscleLabel(g)}</Text> : null}
                    <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>{i + 1}. {name}</Text>
                    <Sub>{[`${sets} × ${reps}`, load, tempo ? `tempo ${tempo}` : '', rest ? `${rest} sn dinlenme` : ''].filter(Boolean).join(' · ')}</Sub>
                    <Sub>{note}</Sub>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        );
      })}
    </Card>
  );
}
