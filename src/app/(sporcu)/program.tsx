import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Btn, Card, Pill, Row, Screen, Sub } from '@/components/ui';
import { MD_DAYS, PROGRAM, TODAY_INDEX } from '@/data/mock';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';

export default function Program() {
  const { done, toggleDone, demo } = useStore();
  const [day, setDay] = useState(TODAY_INDEX);
  const [finished, setFinished] = useState(false);
  const isToday = day === TODAY_INDEX;
  const count = PROGRAM.items.filter((e) => done[e.id]).length;

  return (
    <Screen title="Programım" sub={demo ? 'Hafta 6 / 16 · Yüklenme' : 'Örnek program · antrenör programları bir sonraki adımda bağlanacak'}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
        {MD_DAYS.map((d, i) => {
          const on = i === day;
          return (
            <Pressable key={d.md} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setDay(i)}
              style={{ width: 54, paddingVertical: 10, borderRadius: 14, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: on ? C.green : C.border, backgroundColor: on ? C.green : C.white }}>
              <Text style={{ fontFamily: F.b, fontSize: 11, color: on ? C.white : C.text3 }}>{d.md}</Text>
              <Text style={{ fontFamily: F.h, fontSize: 18, color: on ? C.white : C.text }}>{d.d}</Text>
              <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: i < TODAY_INDEX ? (on ? C.white : C.green) : 'transparent' }} />
            </Pressable>
          );
        })}
      </ScrollView>

      {isToday ? (
        <>
          <View style={{ gap: 2 }}>
            <Text style={{ fontFamily: F.b, fontSize: 12, letterSpacing: 0.8, color: C.green }}>{PROGRAM.focus.toUpperCase()}</Text>
            <Text style={{ fontFamily: F.h, fontSize: 20, color: C.text }}>{PROGRAM.title}</Text>
            <Sub style={{ fontSize: 13 }}>{PROGRAM.place} · Horizontal + frontal</Sub>
          </View>
          <Card style={{ paddingVertical: 4, gap: 0 }}>
            {PROGRAM.items.map((e, i) => {
              const on = !!done[e.id];
              return (
                <Pressable key={e.id} accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={() => toggleDone(e.id)}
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
            <Card style={{ flex: 1, gap: 2, padding: 12 }}><Sub>Şiddet (hedef RPE)</Sub><Text style={{ fontFamily: F.b, fontSize: 15 }}>8</Text></Card>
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
