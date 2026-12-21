// Antrenör ana sayfası: günlük özet, hızlı işlemler, işlem merkezi ve son işlemler. Tüm sayılar veritabanından gelir.
import { Href, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { EmptyState, ListRow, Notice, QuickAction, StatTile, SyncBadge, Tone } from '@/components/kit';
import { Card, H2, Screen, Sub } from '@/components/ui';
import { useMessages } from '@/data/messages';
import { useStore } from '@/data/store';
import { addDays, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C } from '@/theme';

type P = { id: string; full_name: string | null; athlete_no: number | null; approved_at: string | null; birth_year: number | null; sex: string | null; team_name: string | null; team_group: string | null };
type Task = { key: string; title: string; sub: string; tone: Tone; href: string };
type Act = { at: string; title: string; sub: string; href?: string };
type Data = {
  athletes: P[]; pending: P[]; wellToday: Set<string>; apptsToday: number; tasks: Task[]; recent: Act[];
};

const nameOf = (ps: P[], id: string) => { const p = ps.find((x) => x.id === id); return p ? `${p.athlete_no ? `#${p.athlete_no} ` : ''}${p.full_name ?? 'Sporcu'}` : 'Sporcu'; };
const when = (iso: string) => {
  const d = iso.slice(0, 10);
  const t = today();
  const h = new Date(iso).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  return d === t ? `bugün ${h}` : d === addDays(t, -1) ? `dün ${h}` : trDate(d);
};

async function load(me: string): Promise<Data> {
  const t = today();
  const [pr, we, inj, ap, pk, fp, cl, tr, bc, ms, ea] = await Promise.all([
    supabase.from('profiles').select('id, full_name, athlete_no, approved_at, birth_year, sex, team_name, team_group').eq('role', 'sporcu').order('full_name'),
    supabase.from('wellness').select('athlete_id').eq('day', t),
    supabase.from('injuries').select('id, athlete_id, region, status, created_at').neq('status', 'iyilesti'),
    supabase.from('appointments').select('id, athlete_id, starts_at, status').gte('starts_at', `${t}T00:00:00`).lt('starts_at', `${addDays(t, 1)}T00:00:00`),
    supabase.from('packages').select('athlete_id, name, ends_on, created_at').order('created_at', { ascending: false }),
    supabase.from('fit_plans').select('athlete_id, title, updated_at, active').eq('active', true),
    supabase.from('club_logs').select('athlete_id, day, pain, note').gte('day', addDays(t, -2)).eq('pain', true),
    supabase.from('test_results').select('athlete_id, test_key, created_at').eq('entered_by', me).order('created_at', { ascending: false }).limit(20),
    supabase.from('body_comp').select('athlete_id, measured_on, created_at').eq('entered_by', me).order('created_at', { ascending: false }).limit(5),
    supabase.from('messages').select('athlete_id, body, created_at').eq('sender_id', me).order('created_at', { ascending: false }).limit(5),
    supabase.from('exos_assessments').select('athlete_id, assessed_on, created_at').eq('coach_id', me).order('created_at', { ascending: false }).limit(5),
  ]);
  const all = (pr.data ?? []) as P[];
  const athletes = all.filter((p) => p.approved_at);
  const pending = all.filter((p) => !p.approved_at);
  const ids = new Set(athletes.map((a) => a.id));
  const wellToday = new Set(((we.data ?? []) as { athlete_id: string }[]).map((w) => w.athlete_id));
  const tasks: Task[] = [];

  pending.forEach((p) => tasks.push({ key: `onay-${p.id}`, title: `${p.full_name ?? 'Yeni sporcu'} onay bekliyor`, sub: 'Kaydı onayla ya da reddet', tone: 'warn', href: '/sporcular' }));
  ((inj.data ?? []) as { id: number; athlete_id: string; region: string; status: string }[]).filter((i) => i.status === 'bildirildi' && ids.has(i.athlete_id))
    .forEach((i) => tasks.push({ key: `inj-${i.id}`, title: `${nameOf(athletes, i.athlete_id)}: yeni ağrı / sakatlık bildirimi`, sub: 'Değerlendirip durumunu güncelle', tone: 'bad', href: `/sporcu/${i.athlete_id}?tab=saglik` }));
  const painSeen = new Set<string>();
  ((cl.data ?? []) as { athlete_id: string; day: string; note: string | null }[]).filter((c) => ids.has(c.athlete_id) && !painSeen.has(c.athlete_id) && painSeen.add(c.athlete_id))
    .forEach((c) => tasks.push({ key: `pain-${c.athlete_id}`, title: `${nameOf(athletes, c.athlete_id)}: kulüp raporunda ağrı`, sub: `${trDate(c.day)}${c.note ? ` · ${c.note}` : ''}`, tone: 'warn', href: `/sporcu/${c.athlete_id}?tab=gunluk` }));
  // Her sporcunun en son paketi: 7 gün içinde bitiyor ya da bitmiş
  const lastPkg = new Map<string, { name: string; ends_on: string | null }>();
  ((pk.data ?? []) as { athlete_id: string; name: string; ends_on: string | null }[]).forEach((p) => { if (!lastPkg.has(p.athlete_id)) lastPkg.set(p.athlete_id, p); });
  lastPkg.forEach((p, id) => {
    if (!ids.has(id) || !p.ends_on || p.ends_on > addDays(t, 7)) return;
    tasks.push({ key: `pkg-${id}`, title: `${nameOf(athletes, id)}: paket ${p.ends_on < t ? 'bitti' : 'bitiyor'}`, sub: `${p.name} · bitiş ${trDate(p.ends_on)}`, tone: p.ends_on < t ? 'bad' : 'warn', href: '/danisanlar' });
  });
  const withPlan = new Set(((fp.data ?? []) as { athlete_id: string }[]).map((f) => f.athlete_id));
  const noPlan = athletes.filter((a) => !withPlan.has(a.id));
  if (noPlan.length) tasks.push({ key: 'noplan', title: `${noPlan.length} sporcunun salon programı yok`, sub: noPlan.slice(0, 4).map((a) => a.full_name).join(', ') + (noPlan.length > 4 ? '…' : ''), tone: 'info', href: `/program-olustur?a=${noPlan[0].id}` });
  const missing = athletes.filter((a) => !a.birth_year || !a.sex);
  if (missing.length) tasks.push({ key: 'missing', title: `${missing.length} sporcunun profil bilgisi eksik`, sub: 'Doğum yılı ya da cinsiyet yok (norm karşılaştırması için gerekli)', tone: 'info', href: `/sporcu/${missing[0].id}` });

  const recent: Act[] = [
    ...((fp.data ?? []) as { athlete_id: string; title: string; updated_at: string }[]).map((f) => ({ at: f.updated_at, title: `Salon programı: ${f.title}`, sub: nameOf(athletes, f.athlete_id), href: `/sporcu/${f.athlete_id}?tab=program` })),
    ...((tr.data ?? []) as { athlete_id: string; test_key: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: 'Test sonucu girildi', sub: nameOf(athletes, x.athlete_id), href: `/sporcu/${x.athlete_id}?tab=test` })),
    ...((bc.data ?? []) as { athlete_id: string; measured_on: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: 'Tanita ölçümü eklendi', sub: `${nameOf(athletes, x.athlete_id)} · ${trDate(x.measured_on)}`, href: `/sporcu/${x.athlete_id}?tab=vucut` })),
    ...((ms.data ?? []) as { athlete_id: string | null; body: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: 'Mesaj gönderildi', sub: `${x.athlete_id ? nameOf(athletes, x.athlete_id) : 'Grup'} · ${x.body.slice(0, 50)}`, href: '/gelen-kutusu' })),
    ...((ea.data ?? []) as { athlete_id: string; assessed_on: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: '3P değerlendirmesi', sub: nameOf(athletes, x.athlete_id), href: `/sporcu/${x.athlete_id}?tab=analiz` })),
  ].filter((x) => x.at).sort((a, b) => b.at.localeCompare(a.at))
    // aynı anda girilen test sonuçlarını tek satırda topla
    .filter((x, i, arr) => !(i > 0 && arr[i - 1].title === x.title && arr[i - 1].sub === x.sub && arr[i - 1].at.slice(0, 16) === x.at.slice(0, 16)))
    .slice(0, 8);

  return { athletes, pending, wellToday, apptsToday: ((ap.data ?? []) as { status: string }[]).filter((a) => a.status !== 'iptal').length, tasks, recent };
}

export default function Panel() {
  const { profile, demo } = useStore();
  const [d, setD] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);
  const inbox = useMessages(demo ? undefined : profile?.id, { coach: true });
  const reload = useCallback(async () => {
    if (!profile?.id || demo) return;
    setBusy(true);
    try { setD(await load(profile.id)); } finally { setBusy(false); }
  }, [profile?.id, demo]);
  useEffect(() => { reload(); }, [reload]);

  const date = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
  const go = (h: string) => router.push(h as Href);
  if (demo) return <Screen title="Ana Sayfa" sub={date}><Notice>Örnek modda günlük özet yok; giriş yapınca gerçek verilerle dolar.</Notice></Screen>;

  const noWell = d ? d.athletes.filter((a) => !d.wellToday.has(a.id)) : [];
  const tasks = d ? [
    ...(inbox.unread.length ? [{ key: 'msg', title: `${inbox.unread.length} okunmamış mesaj`, sub: 'Gelen kutusunu aç', tone: 'info' as Tone, href: '/gelen-kutusu' }] : []),
    ...d.tasks,
  ] : [];
  const urgent = tasks.filter((x) => x.tone === 'bad' || x.tone === 'warn').length;

  return (
    <Screen title="Ana Sayfa" sub={date} maxWidth={1000} right={
      <Pressable onPress={reload} disabled={busy} accessibilityRole="button" accessibilityLabel="Özeti yenile" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
        <Text style={{ color: C.green, fontWeight: '700' }}>{busy ? 'Yenileniyor…' : 'Yenile'}</Text>
      </Pressable>}>
      <SyncBadge />
      {!d ? <ActivityIndicator color={C.green} /> : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <StatTile label="Aktif sporcu" value={String(d.athletes.length)} sub={d.pending.length ? `${d.pending.length} onay bekliyor` : undefined} tone={d.pending.length ? 'warn' : undefined} onPress={() => go('/sporcular')} />
            <StatTile label="Bugün durum bildiren" value={`${d.athletes.length - noWell.length} / ${d.athletes.length}`} sub={noWell.length ? `${noWell.length} sporcu bildirmedi` : 'herkes bildirdi'} tone={noWell.length ? 'warn' : 'ok'} onPress={() => go('/antrenman')} />
            <StatTile label="Bugünkü randevu" value={String(d.apptsToday)} onPress={() => go('/danisanlar')} />
            <StatTile label="Takip gerektiren" value={String(urgent)} sub={urgent ? 'aşağıdaki işlem merkezinde' : 'acil iş yok'} tone={urgent ? 'bad' : 'ok'} />
          </View>

          <Card>
            <H2>Hızlı işlemler</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <QuickAction icon="plus" label="Program oluştur" href="/program-olustur" />
              <QuickAction icon="users" label="Sporcu ekle" href="/sporcular" />
              <QuickAction icon="table" label="Test sonucu gir" href="/test-girisi" />
              <QuickAction icon="heart" label="Tanita verisi ekle" href="/tanita" />
              <QuickAction icon="chat" label="Mesaj yaz" href="/gelen-kutusu" />
              <QuickAction icon="wallet" label="Randevu ve paket" href="/danisanlar" />
            </View>
          </Card>

          <Card style={{ gap: 0 }}>
            <H2 style={{ marginBottom: 6 }}>İşlem merkezi</H2>
            {tasks.length ? tasks.map((x) => <ListRow key={x.key} title={x.title} sub={x.sub} tone={x.tone} onPress={() => go(x.href)} />)
              : <EmptyState text="Bekleyen iş yok." />}
            {noWell.length ? (
              <ListRow title={`Bugün durum bildirmeyenler (${noWell.length})`} sub={noWell.slice(0, 6).map((a) => a.full_name).join(', ') + (noWell.length > 6 ? '…' : '')} tone="info" onPress={() => go('/sporcular')} />
            ) : null}
          </Card>

          <Card style={{ gap: 0 }}>
            <H2 style={{ marginBottom: 6 }}>Son işlemlerin</H2>
            {d.recent.length ? d.recent.map((x, i) => <ListRow key={i} title={x.title} sub={x.sub} right={when(x.at)} onPress={x.href ? () => go(x.href!) : undefined} />)
              : <EmptyState text="Henüz işlem yok." />}
            <Sub style={{ marginTop: 8 }}>Program, test, Tanita, mesaj ve 3P kayıtlarından.</Sub>
          </Card>
        </>
      )}
    </Screen>
  );
}
