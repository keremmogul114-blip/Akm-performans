import { Image } from 'expo-image';
import { Href, router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ZorlukCard } from '@/components/ZorlukCard';
import { useZorluk } from '@/data/zorluk';
import { HelpButton } from '@/components/Help';
import { Avatar } from '@/components/Avatar';
import { Icon, IconName } from '@/components/Icon';
import { Fold } from '@/components/kit';
import { Btn, Card, H2, Pill, Row, Sub, useWide } from '@/components/ui';
import { PROGRAM } from '@/data/mock';
import { useAchievements } from '@/data/badges';
import { injuryTitle, RTP, useInjuries } from '@/data/injury';
import { timeLabel, useMessages } from '@/data/messages';
import { todayFit, useFitPlan } from '@/data/fitness';
import { Compose } from '@/components/Chat';
import { useAthleteDays } from '@/data/program';
import { todayKey, useStore } from '@/data/store';
import { addDays, daysToMatch, today } from '@/lib/dates';
import { C, F, num2 } from '@/theme';

function Stat({ v, l }: { v: string; l: string }) {
  return (
    <View style={{ flex: 1, borderRadius: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', paddingVertical: 12, paddingHorizontal: 10, gap: 2 }}>
      <Text style={{ fontFamily: F.h, fontSize: v.length > 6 ? 14 : 20, lineHeight: 24, color: C.white }}>{v}</Text>
      <Text style={{ fontFamily: F.m, fontSize: 12, color: C.onDark }}>{l}</Text>
    </View>
  );
}

function Quick({ icon, title, sub, href, accent }: { icon: IconName; title: string; sub: string; href: string; accent?: boolean }) {
  const wide = useWide();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${title}. ${sub}`} onPress={() => router.push(href as Href)}
      style={({ pressed }) => ({
        flexGrow: 1, flexBasis: wide ? '30%' : '45%', minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: wide ? 12 : 10, padding: wide ? 12 : 10, borderRadius: 14, opacity: pressed ? 0.85 : 1,
        backgroundColor: accent ? C.greenLight : C.white, borderWidth: 1, borderColor: accent ? C.greenLine : C.border2,
      })}>
      <View style={{ width: 38, height: 38, borderRadius: 10, backgroundColor: accent ? C.green : C.greenLight, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={19} color={accent ? C.white : C.green} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontFamily: F.b, fontSize: wide ? 17 : 15, color: C.text }}>{title}</Text>
        {wide || accent ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>{sub}</Text> : null}
      </View>
      {wide ? <Icon name="chevron" size={18} color={C.text4} /> : null}
    </Pressable>
  );
}

// Ana sayfadaki 4 büyük düğme: telefonda 2×2, geniş ekranda tek sıra
function Big({ icon, title, sub, href, accent }: { icon: IconName; title: string; sub: string; href: string; accent?: boolean }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${title}. ${sub}`} onPress={() => router.push(href as Href)}
      style={({ pressed }) => ({ flexGrow: 1, flexBasis: '40%', minHeight: 112, padding: 14, gap: 8, borderRadius: 14, opacity: pressed ? 0.85 : 1,
        backgroundColor: accent ? C.green : C.white, borderWidth: 1, borderColor: accent ? C.green : C.border2 })}>
      <View style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: accent ? 'rgba(255,255,255,0.18)' : C.greenLight, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name={icon} size={22} color={accent ? C.white : C.green} />
      </View>
      <Text style={{ fontFamily: F.h, fontSize: 17, lineHeight: 21, color: accent ? C.white : C.text }}>{title}</Text>
      <Text style={{ fontFamily: F.r, fontSize: 13, color: accent ? C.white : C.text3 }} numberOfLines={2}>{sub}</Text>
    </Pressable>
  );
}

export default function Ana() {
  const wide = useWide();
  const insets = useSafeAreaInsets();
  const { wellness, clubLogs, done, profile, demo } = useStore();
  const hour = new Date().getHours();
  const hello = hour < 12 ? 'Günaydın,' : hour < 18 ? 'İyi günler,' : 'İyi akşamlar,';
  const filled = wellness.some((w) => w.date === todayKey());
  const doneCount = PROGRAM.items.filter((e) => done[e.id]).length;
  const w = useAthleteDays(demo ? undefined : profile?.id, profile?.team_group, today(), 1);
  const t = today();
  const md = w.mdOf(t);
  const toMatch = daysToMatch(t, w.matchDays);
  const progs = w.dayPrograms(t);
  const prog = progs[0];
  const me = demo ? undefined : profile?.id;
  const inbox = useMessages(me);
  const ach = useAchievements(me);
  const inj = useInjuries(me);
  const fit = useFitPlan(me);
  const lastCoach = [...(inbox.list ?? [])].reverse().find((x) => x.sender_id !== me && x.kind !== 'hatirlatma');

  // Bugünün antrenmanı: üst kutu, yeşil kart ve alttaki durum kartı bu tek kaynaktan beslenir
  const salon = todayFit(fit.plan, fit.logs, toMatch === 0, t);
  const workout = salon ? { title: fit.plan!.title || 'Salon programı', name: salon.name, done: salon.done, total: salon.total, href: '/fitness' }
    : prog ? { title: prog.title, name: prog.place ?? '', done: prog.items.filter((e) => w.done.has(`${prog.id}:${t}:${e.id}`)).length, total: prog.items.length, href: '/program' } : null;
  // Salon programıyla aynı güne yazılmış öbür programlar da görünür
  const others = salon ? progs : progs.slice(1);
  const loading = !demo && !!me && (fit.plan === undefined || w.loading);
  const hasPlan = !!fit.plan || !!prog;
  const restLabel = toMatch === 0 ? 'Maç günü' : toMatch != null && toMatch <= 2 ? 'Maç öncesi' : hasPlan ? 'Dinlenme' : 'Serbest';
  const mine = wellness.find((x) => x.date === t);
  const score = mine ? mine.sleep + mine.energy + mine.soreness + mine.stress + mine.mood : null;

  // Uygulama içi hatırlatmalar
  const y = addDays(t, -1);
  const todo: { icon: IconName; t: string; s: string; href: string }[] = [];
  if (!demo) {
    for (const p of others) todo.push({ icon: 'dumbbell', t: `Bugün ayrıca: ${p.title}`, s: [`${p.items.filter((e) => w.done.has(`${p.id}:${t}:${e.id}`)).length}/${p.items.length} hareket`, p.place].filter(Boolean).join(' · '), href: '/program' });
    if (!filled && !workout && !loading) todo.push({ icon: 'pulse', t: 'Günlük durumunu gir', s: '30 saniye · antrenörün bugünkü hazır olma durumunu görsün', href: '/durum' });
    if (w.matchDays.includes(y) && !clubLogs.some((l) => l.date === y)) todo.push({ icon: 'ball', t: 'Dünkü maçını kaydet', s: 'Süre ve zorluk · yük hesabı için gerekli', href: '/kulup' });
    for (const i of (inj.list ?? []).filter((x) => x.status === 'aktif' || x.status === 'rehab')) {
      todo.push({ icon: 'plus', t: `${injuryTitle(i)} · dönüş ${i.rtp_stage}/6`, s: RTP[i.rtp_stage] + (i.coach_note ? ` · ${i.coach_note}` : ''), href: '/sakatlik' });
    }
  }
  const zorluk = useZorluk(me);
  const fresh = ach?.prs.filter((p) => p.isNew) ?? [];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ paddingBottom: 32 }}>
      <View style={{ backgroundColor: C.black, paddingTop: (wide ? 28 : 16) + insets.top, paddingBottom: 22, paddingHorizontal: wide ? 32 : 20 }}>
        <View style={{ maxWidth: 720, width: '100%', gap: 16 }}>
          {!wide && (
            <Row style={{ justifyContent: 'space-between' }}>
              <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 110, height: 40 }} contentFit="contain" accessibilityLabel="AKM" />
              <Pressable accessibilityRole="link" accessibilityLabel="Hesabım" onPress={() => router.push('/hesabim')}>
                <Avatar path={profile?.avatar_path} name={profile?.full_name} size={44} dark />
              </Pressable>
            </Row>
          )}
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}><View style={{ flex: 1 }}>
            <Text style={{ fontFamily: F.m, fontSize: 14, color: C.onDark }}>{hello}</Text>
            <Text style={{ fontFamily: F.h, fontSize: 28, color: C.white }}>{profile?.full_name}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 13, color: C.onDark, marginTop: 2 }}>{[`Sporcu No: ${profile?.athlete_no ?? '—'}`, profile?.team_name, profile?.team_group, profile?.position].filter(Boolean).join(' · ')}</Text>
          </View><HelpButton dark /></View>
          {demo ? (
            <Row>
              <Stat v="%92" l="Katılım" />
              <Stat v="3/4" l="Bu hafta" />
              <Stat v="MD-3" l="Maça 3 gün" />
            </Row>
          ) : (
            <Row>
              <Stat v={toMatch === 0 ? 'Bugün' : toMatch != null ? `${toMatch} gün` : '—'} l={toMatch === 0 ? 'Maç günü (MD)' : toMatch != null ? `Maça kaldı${md ? ` (${md})` : ''}` : 'Maç girilmedi'} />
              <Stat v={loading ? '…' : workout ? `${workout.done}/${workout.total}` : restLabel} l={workout || loading ? 'hareket' : 'Bugün'} />
              <Stat v={ach ? String(ach.streak) : filled ? '✓' : '—'} l={ach ? 'Gün üst üste' : 'Bugün durum'} />
            </Row>
          )}
        </View>
      </View>

      <View style={{ maxWidth: 784, width: '100%', paddingHorizontal: wide ? 32 : 20, paddingTop: 16, gap: 12 }}>
        {demo ? null : <ZorlukCard z={zorluk} />}
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          {workout || loading || demo
            ? <Big icon="dumbbell" title="Bugünkü antrenmanım" sub={workout ? `${[workout.title, workout.name].filter(Boolean).join(' · ')} (${workout.total} hareket)` : demo ? 'Programını aç' : 'Yükleniyor…'} href={workout?.href ?? '/program'} accent />
            : <Big icon="dumbbell" title="Haftalık programım" sub={hasPlan ? 'Tüm günlere ve bloklara göz at' : 'Antrenörün yazınca burada açılır'} href={fit.plan ? '/fitness' : '/program'} />}
        </View>
        {loading || demo ? null : workout ? (
              filled ? (
                <Card style={{ backgroundColor: C.greenLight }}>
                  <Text style={{ fontFamily: F.b, fontSize: 15, color: C.greenDark }}>Günlük durumun kaydedildi · {score! >= 18 ? 'Hazır ✓' : `${score} / 25`}</Text>
                </Card>
              ) : (
                <Card>
                  <H2 style={{ fontSize: 17 }}>Bugünkü durumunu bildir (30 sn)</H2>
                  <Sub style={{ fontSize: 14 }}>Antrenörün antrenmanı bugünkü haline göre ayarlasın.</Sub>
                  <Btn title="Durumumu bildir" onPress={() => router.push('/durum')} />
                </Card>
              )
            ) : (
              <Card>
                <H2 style={{ fontSize: 17 }}>{toMatch === 0 ? 'Bugün maç günü'
                  : toMatch != null && toMatch <= 7 ? `Maça ${toMatch} gün kaldı${md ? ` (${md})` : ''}` : hasPlan ? 'Bugün aktif dinlenme günü' : 'Bugün serbest günün'}</H2>
                <Sub style={{ fontSize: 14 }}>{toMatch === 0 ? 'Maçtan sonra süreni ve zorluğunu kaydetmeyi unutma.' : hasPlan || toMatch != null ? 'Toparlanma ve uyku odağı.' : 'Programın yazılınca bugünkü antrenmanın burada görünür.'}</Sub>
              </Card>
            )}
        {todo.length > 0 && (
          <Card style={{ gap: 0, paddingVertical: 4, borderWidth: 1, borderColor: C.border2 }}>
            {todo.map((x, i) => (
              <Pressable key={`${i}${x.t}`} accessibilityRole="link" onPress={() => router.push(x.href as Href)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderTopWidth: i ? 1 : 0, borderColor: C.border3 }}>
                <Icon name={x.icon} size={20} color={C.green} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{x.t}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }} numberOfLines={1}>{x.s}</Text>
                </View>
                <Icon name="chevron" size={16} color={C.text4} />
              </Pressable>
            ))}
          </Card>
        )}
        {!demo && me && (
          <Fold key={inbox.unread.length ? 'yeni' : 'bos'} open={inbox.unread.length > 0} title="Hocana yaz" sub={inbox.unread.length ? `${inbox.unread.length} yeni mesaj` : 'Soru, not ya da randevu isteği'}>
            <Row style={{ justifyContent: 'flex-end' }}>
              <Pressable accessibilityRole="link" onPress={() => router.push('/mesajlar')} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>Tüm mesajlar{inbox.unread.length ? ` (${inbox.unread.length} yeni)` : ''} ›</Text>
              </Pressable>
            </Row>
            {lastCoach ? (
              <View style={{ backgroundColor: C.bg, borderRadius: 10, padding: 12, gap: 2 }}>
                <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>Hocandan · {timeLabel(lastCoach.created_at)}</Text>
                <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 21, color: C.text }} numberOfLines={4}>{lastCoach.body}</Text>
              </View>
            ) : null}
            <Compose placeholder="Sorunu, programla ilgili notunu ya da randevu isteğini yaz…" onSend={(text) => inbox.send({ athlete_id: me, text })} />
          </Fold>
        )}
        {fresh.length > 0 && (
          <Pressable accessibilityRole="link" onPress={() => router.push('/rozetler')}>
            <Card style={{ backgroundColor: C.black }}>
              <Text style={{ fontFamily: F.b, fontSize: 12, color: C.emerald }}>Yeni rekor</Text>
              <Text style={{ fontFamily: F.h, fontSize: 17, color: C.white }}>{fresh[0].name}: {num2(fresh[0].best, fresh[0].dp)} {fresh[0].unit}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 13, color: C.onDark }}>Önceki en iyin {num2(fresh[0].prev!, fresh[0].dp)} · rozetlerini gör →</Text>
            </Card>
          </Pressable>
        )}

        {demo ? (
          <>
            <Card>
              <Row style={{ justifyContent: 'space-between' }}>
                <H2 style={{ fontSize: 17 }}>Bugünkü antrenman</H2>
                <Pill text={PROGRAM.place} />
              </Row>
              {PROGRAM.items.slice(0, 3).map((e) => (
                <Row key={e.id} style={{ justifyContent: 'space-between', paddingVertical: 4 }}>
                  <Text style={{ fontFamily: F.m, fontSize: 14, color: C.text, flex: 1 }}>{e.name}</Text>
                  <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text3 }}>{e.dose}</Text>
                </Row>
              ))}
              <Sub>{doneCount} / {PROGRAM.items.length} hareket tamamlandı</Sub>
              <Btn title="Antrenmana başla" onPress={() => router.push('/program')} />
            </Card>
            <Card>
              <H2 style={{ fontSize: 17 }}>Antrenörden not</H2>
              <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text2 }}>Sprint çıkışların gelişiyor. Bu hafta hamstring esnetmelerini ihmal etme.</Text>
            </Card>
          </>
        ) : (
          <>
            {prog?.note ? (
              <Card>
                <H2 style={{ fontSize: 17 }}>Antrenörden not</H2>
                <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text2 }}>{prog.note}</Text>
              </Card>
            ) : null}
          </>
        )}

        <H2 style={{ fontSize: 17, marginTop: 4 }}>Her şey burada</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
          <Quick icon="calendar" title="Antrenmanım" sub="Bugünkü ve haftalık program, videolar" href="/program" />
          <Quick icon="calendar" title="Antrenman günlüğüm" sub="Seanslarını ve notlarını gir" href="/gunluk" />
          <Quick icon="pulse" title="Günlük durumum" sub={filled ? 'Bugün gönderildi ✓' : '30 sn · henüz girilmedi'} href="/durum" accent={!filled} />
          <Quick icon="plus" title="Ağrı / sakatlık bildir" sub="Nerede, ne kadar ağrıyor" href="/sakatlik" />
          <Quick icon="wallet" title="Randevu ve paketim" sub="Boş saat seç, kalan seansını gör" href="/paketim" />
          <Quick icon="heart" title="Vücut analizim" sub="Tanita: kilo, yağ, kas, su" href="/vucut" />
          <Quick icon="chart" title="Testlerim ve gelişimim" sub="Sonuçların, rekorların" href="/testler" />
          <Quick icon="pulse" title="Takibim" sub="Yük, katılım, haftalık özet" href="/takibim" />
          {fit.plan ? <Quick icon="dumbbell" title="Salon programım" sub={fit.plan.title || 'Ağırlıklarını gir'} href="/fitness" /> : null}
          {profile?.team_group === 'Sedanter'
            ? <Quick icon="heart" title="Sağlığım" sub="Kilo, tansiyon, adım" href="/saglik" />
            : <Quick icon="ball" title="Kulüp antrenmanı / maç" sub="Takımındaki antrenman ve maçını kaydet" href="/kulup" />}
        </View>
      </View>
    </ScrollView>
  );
}
