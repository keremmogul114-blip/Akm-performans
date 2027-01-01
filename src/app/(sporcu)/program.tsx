import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { ZorlukCard } from '@/components/ZorlukCard';
import { useZorluk } from '@/data/zorluk';
import { ExerciseHelp, VideoButton } from '@/components/ExerciseHelp';
import { Icon } from '@/components/Icon';
import { Btn, Card, Choice, Field, H2, Pill, Row, Screen, Sub } from '@/components/ui';
import { MD_DAYS, PROGRAM, TODAY_INDEX } from '@/data/mock';
import { CycleCard } from '@/components/CycleCard';
import { CYCLE_DAYS, resolveCycle, useCycle } from '@/data/cycle';
import { useFitPlan } from '@/data/fitness';
import { Program as P, useAthleteDays } from '@/data/program';
import { useStore } from '@/data/store';
import { WeekNav, WeekStrip } from '@/components/Week';
import { addDays, dayShort, longDate, mondayOf, today } from '@/lib/dates';
import { C, F } from '@/theme';

function DemoProgram() {
  const { done, toggleDone, demo } = useStore();
  const [day, setDay] = useState(TODAY_INDEX);
  const [finished, setFinished] = useState(false);
  const isToday = day === TODAY_INDEX;
  const count = PROGRAM.items.filter((e) => done[e.id]).length;

  return (
    <Screen title="Programım" sub="Hafta 6 / 16 · Yüklenme · örnek">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {MD_DAYS.map((d, i) => {
          const on = i === day;
          return (
            <Pressable key={d.md} accessibilityRole="button" aria-selected={on} onPress={() => setDay(i)}
              style={{ width: 54, paddingVertical: 10, borderRadius: 14, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: on ? C.green : C.border, backgroundColor: on ? C.green : C.white }}>
              <Text style={{ fontFamily: F.b, fontSize: 12, color: on ? C.white : C.text3 }}>{d.md}</Text>
              <Text style={{ fontFamily: F.h, fontSize: 17, color: on ? C.white : C.text }}>{d.d}</Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: i < TODAY_INDEX ? (on ? C.white : C.green) : 'transparent' }} />
            </Pressable>
          );
        })}
      </ScrollView>

      {isToday ? (
        <>
          <View style={{ gap: 2 }}>
            <Text style={{ fontFamily: F.b, fontSize: 12, color: C.green }}>{PROGRAM.focus}</Text>
            <Text style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>{PROGRAM.title}</Text>
            <Sub style={{ fontSize: 13 }}>{PROGRAM.place} · Horizontal + frontal</Sub>
          </View>
          <Card style={{ paddingVertical: 4, gap: 0 }}>
            {PROGRAM.items.map((e, i) => {
              const on = !!done[e.id];
              return (
                <Pressable key={e.id} accessibilityRole="checkbox" aria-checked={on} onPress={() => toggleDone(e.id)}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: i ? 1 : 0, borderColor: C.border3 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: on ? 0 : 1.5, borderColor: C.border, backgroundColor: on ? C.green : C.white, alignItems: 'center', justifyContent: 'center' }}>
                    {on && <Icon name="check" size={16} color={C.white} stroke={3} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text }}>{e.name}</Text>
                    <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{e.target}</Text>
                  </View>
                  <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text2 }}>{e.dose}</Text>
                </Pressable>
              );
            })}
          </Card>
          <Row>
            <Card style={{ flex: 1, gap: 2, padding: 12 }}><Sub>Mobilite</Sub><Text style={{ fontFamily: F.b, fontSize: 15 }}>Hamstring</Text></Card>
            <Card style={{ flex: 1, gap: 2, padding: 12 }}><Sub>Hedef zorluk (RPE, 1–10)</Sub><Text style={{ fontFamily: F.b, fontSize: 15 }}>8</Text></Card>
          </Row>
          {finished ? (
            <View style={{ backgroundColor: C.greenLight, borderColor: C.greenLine, borderWidth: 1, borderRadius: 14, padding: 14 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.greenDark }}>Antrenman işaretlendi · {count} / {PROGRAM.items.length} hareket.</Text>
            </View>
          ) : (
            <Btn title="Antrenmanı tamamladım" onPress={() => setFinished(true)} />
          )}
        </>
      ) : (
        <Card>
          <Row><Pill text={MD_DAYS[day].md} tone="mute" /></Row>
          <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text2 }}>
            {day < TODAY_INDEX ? 'Bu günün antrenmanı tamamlandı.' : 'Bu günün programını antrenörün henüz yayınlamadı.'}
          </Text>
        </Card>
      )}
    </Screen>
  );
}

export default function Program() {
  const { demo } = useStore();
  return demo ? <DemoProgram /> : <RealProgram />;
}

function RealProgram() {
  const { profile } = useStore();
  const [offset, setOffset] = useState(0);
  const start = addDays(mondayOf(today()), offset * 7);
  const [sel, setSel] = useState(today());
  useEffect(() => { setSel(offset === 0 ? today() : start); }, [offset]); // eslint-disable-line react-hooks/exhaustive-deps
  const w = useAthleteDays(profile?.id, profile?.team_group, start, 7);
  const dayPrograms = w.dayPrograms(sel);
  const match = w.matches.find((m) => m.match_date === sel);
  const md = w.mdOf(sel);
  const cyc = useCycle(profile?.team_group);
  const fit = useFitPlan(profile?.id);
  const rc = md && md !== 'MD' && CYCLE_DAYS.includes(md)
    ? resolveCycle(cyc.segs, md, { position: profile?.position, ...w.cycleCtx(sel) }) : null;

  return (
    <Screen title="Antrenmanım" sub="Hareketleri işaretle, sonucunu yaz; zorluğu bitişten 30 dakika sonra sorarız"
      right={<Btn title="Maçlarım" kind="ghost" onPress={() => router.push('/maclarim')} style={{ minHeight: 40, paddingHorizontal: 14 }} />}>
      <WeekNav start={start} offset={offset} setOffset={setOffset} />
      <WeekStrip start={start} sel={sel} onSel={setSel}
        label={(k) => w.mdOf(k) ?? dayShort(k)}
        mark={(k) => {
          if (w.matchDays.includes(k)) return 'match';
          const ps = w.dayPrograms(k);
          if (!ps.length) return null;
          return ps.every((p) => w.complete.has(`${p.id}:${k}`)) ? 'done' : 'has';
        }} />
      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3 }}>{longDate(sel)}{md ? ` · ${md}` : ''}</Text>
      {w.error ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.bad }}>{w.error}</Text> : null}
      {match && (
        <Card style={{ backgroundColor: C.black }}>
          <Text style={{ fontFamily: F.b, fontSize: 12, color: C.emerald }}>Maç günü</Text>
          <Text style={{ fontFamily: F.h, fontSize: 20, color: C.white }}>{match.opponent ? `Rakip: ${match.opponent}` : 'Maç'}</Text>
          <Text style={{ fontFamily: F.r, fontSize: 13, color: C.onDark }}>{[match.athlete_id ? 'Senin girdiğin maç' : 'Takım maçı', match.home == null ? null : match.home ? 'İç saha' : 'Deplasman'].filter(Boolean).join(' · ')}</Text>
        </Card>
      )}
      {rc && <CycleCard md={md!} f={rc.f} used={rc.used} />}
      {w.loading ? <ActivityIndicator color={C.green} /> : dayPrograms.length === 0 ? (
        !match && <Card><Sub style={{ fontSize: 14 }}>{sel > today() ? 'Bu günün programını antrenörün henüz yayınlamadı.' : 'Bu gün için program yok.'}</Sub></Card>
      ) : dayPrograms.map((p) => <ProgramCard key={p.id} p={p} day={sel} w={w} canMark={sel <= today()} />)}
      {fit.plan ? (
        <Pressable accessibilityRole="link" onPress={() => router.push('/fitness')}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Icon name="dumbbell" size={22} color={C.green} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>Salon programım</Text>
              <Sub>{fit.plan.title || 'Salon programı'} · ağırlıklarını gir, gelişimini gör</Sub>
            </View>
            <Icon name="chevron" size={18} color={C.text4} />
          </Card>
        </Pressable>
      ) : null}
      <Sub>Kulüp maçın varsa "Maçlarım"dan ekle; MD günlerin ve programın ona göre kendiliğinden ayarlanır.</Sub>
    </Screen>
  );
}

function ProgramCard({ p, day, w, canMark }: { p: P; day: string; w: ReturnType<typeof useAthleteDays>; canMark: boolean }) {
  const [asking, setAsking] = useState(false);
  const [rpe, setRpe] = useState(0);
  const [mins, setMins] = useState((p.place ?? '').match(/(\d{1,3})\s*dk/i)?.[1] ?? '');
  const [busy, setBusy] = useState(false);
  const count = p.items.filter((e) => w.done.has(`${p.id}:${day}:${e.id}`)).length;
  const completed = w.complete.has(`${p.id}:${day}`), bugun = day === today();
  const { profile } = useStore();
  const z = useZorluk(profile?.id);
  const zor = w.complete.get(`${p.id}:${day}`) ?? z.list?.find((s) => s.k === 'p' && s.id === String(p.id) && s.day === day)?.rpe;
  return (
    <>
      <View style={{ gap: 2 }}>
        {p.focus ? <Text style={{ fontFamily: F.b, fontSize: 12, color: C.green }}>{p.focus}</Text> : null}
        <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text style={{ fontFamily: F.h, fontSize: 20, color: C.text, flex: 1 }}>{p.title}</Text>
          <Row style={{ gap: 6 }}>
            {!p.day && p.md_label ? <Pill text={`${p.md_label} programı`} tone="mute" /> : null}
            {p.athlete_id ? <Pill text="Sana özel" tone="run" /> : null}
          </Row>
        </Row>
        {p.place ? <Sub style={{ fontSize: 13 }}>{p.place}</Sub> : null}
      </View>
      {p.items.length > 0 && (
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {p.items.map((e, i) => {
            const on = w.done.has(`${p.id}:${day}:${e.id}`);
            return (
              <View key={e.id} style={{ borderTopWidth: i ? 1 : 0, borderColor: C.border3 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Pressable accessibilityRole="checkbox" aria-checked={on} aria-disabled={!canMark} disabled={!canMark} onPress={() => w.toggle(p.id, day, e.id)}
                accessibilityLabel={`${e.name}${e.dose ? `, ${e.dose}` : ''}${canMark ? (on ? ', yapıldı' : ', yapıldı olarak işaretle') : ''}`}
                style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, minHeight: 56 }}>
                {canMark && (
                  <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: on ? 0 : 1.5, borderColor: C.border, backgroundColor: on ? C.green : C.white, alignItems: 'center', justifyContent: 'center' }}>
                    {on && <Icon name="check" size={16} color={C.white} stroke={3} />}
                  </View>
                )}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text }}>{e.name}</Text>
                  {e.target ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{e.target}</Text> : null}
                </View>
                {e.dose ? <Text style={{ fontFamily: F.s, fontSize: 15, color: C.text2, maxWidth: '45%', textAlign: 'right' }}>{e.dose}</Text> : null}
              </Pressable>
              <VideoButton name={e.name} url={e.video} />
              </View>
              {canMark && (on || w.results.has(`${p.id}:${day}:${e.id}`)) && (
                <ResultInput initial={w.results.get(`${p.id}:${day}:${e.id}`) ?? ''} onSave={(t) => w.setResult(p.id, day, e.id, t)} />
              )}
              {!canMark && w.results.get(`${p.id}:${day}:${e.id}`) ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.greenDark, paddingBottom: 8 }}>Sonuç: {w.results.get(`${p.id}:${day}:${e.id}`)}</Text> : null}
              <ExerciseHelp name={e.name} cuesOnly />
              </View>
            );
          })}
        </Card>
      )}
      {(p.target_rpe || p.note) && (
        <Card style={{ gap: 6 }}>
          {p.target_rpe ? <Row style={{ justifyContent: 'space-between' }}><Sub style={{ fontSize: 13 }}>Hedef zorluk (RPE)</Sub><Text style={{ fontFamily: F.b, fontSize: 15 }}>{p.target_rpe}</Text></Row> : null}
          {p.note ? <><H2 style={{ fontSize: 15 }}>Antrenörden not</H2><Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text2 }}>{p.note}</Text></> : null}
        </Card>
      )}
      {completed ? (
        <>
        <View style={{ backgroundColor: C.greenLight, borderColor: C.greenLine, borderWidth: 1, borderRadius: 14, padding: 14 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14, color: C.greenDark }}>
            Antrenman tamamlandı · {count} / {p.items.length} hareket{zor ? ` · zorluk ${zor}/10` : ''}
          </Text>
        </View>
        <ZorlukCard z={z} only={(s) => s.k === 'p' && s.id === String(p.id) && s.day === day} />
        </>
      ) : !canMark ? null : asking ? (
        <Card>
          <H2>Antrenman ne kadar zordu?</H2>
          <Sub>1 çok kolay · 10 en zor</Sub>
          <View style={{ gap: 6 }}>
            {[0, 5].map((o) => (
              <View key={o} style={{ flexDirection: 'row', gap: 6 }}>
                {[1, 2, 3, 4, 5].map((n) => <Choice key={n} label={String(n + o)} on={rpe === n + o} onPress={() => setRpe(n + o)} style={{ flex: 1, paddingHorizontal: 2 }} />)}
              </View>
            ))}
          </View>
          <Field label="Süre (dk)" value={mins} onChangeText={(t) => setMins(t.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" placeholder="ör. 60" />
          <Row>
            <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet'} disabled={!rpe || busy} style={{ flex: 1 }}
              onPress={async () => { setBusy(true); await w.finish(p.id, day, rpe, mins ? Number(mins) : null); setBusy(false); }} />
            <Btn title="Vazgeç" kind="ghost" onPress={() => setAsking(false)} style={{ flex: 1 }} />
          </Row>
        </Card>
      ) : (
        // Bugünün zorluğu 30 dakika sonra sorulur; geçmiş gün hemen yazılır
        <Btn title={busy ? 'Kaydediliyor…' : 'Antrenmanı tamamladım'} disabled={busy}
          onPress={async () => { if (!bugun) return setAsking(true); setBusy(true); if (await w.finish(p.id, day, null)) await z.reload(); setBusy(false); }} />
      )}
    </>
  );
}


// Hareketin sonucu: yazılıp kutudan çıkınca kaydedilir
function ResultInput({ initial, onSave }: { initial: string; onSave: (t: string) => void }) {
  const [v, setV] = useState(initial);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingLeft: 36, paddingBottom: 10 }}>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text3 }}>Sonuç</Text>
      <TextInput value={v} onChangeText={setV} onBlur={() => onSave(v)} onSubmitEditing={() => onSave(v)} placeholder="ör. 4,31 sn · 65 kg · 8 tekrar" placeholderTextColor={C.text4}
        accessibilityLabel="Sonuç" maxLength={60} returnKeyType="done"
        style={{ flex: 1, minHeight: 40, borderRadius: 10, borderWidth: 1, borderColor: v ? C.greenLine : C.border, backgroundColor: v ? C.greenLight : C.white, paddingHorizontal: 10, fontFamily: F.m, fontSize: 14, color: C.text }} />
    </View>
  );
}
