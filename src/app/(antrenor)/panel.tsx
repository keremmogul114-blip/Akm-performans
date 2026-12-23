// Antrenör ana sayfası: günlük özet, hızlı işlemler, işlem merkezi ve son işlemler. Tüm sayılar veritabanından gelir.
import { Href, router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { EmptyState, ListRow, Notice, QuickAction, StatTile } from '@/components/kit';
import { Health, InterventionSheet } from '@/components/InterventionSheet';
import { Sheet } from '@/components/Sheet';
import { Icon } from '@/components/Icon';
import { Btn, Card, H2, Row, Screen, Sub } from '@/components/ui';
import { Injury, injuryTitle } from '@/data/injury';
import { sendReminders, useMessages } from '@/data/messages';
import { GROWTH_KEYS, growthEvery, Grp, infoOf, lastGrowth, LTAD_ENABLED, LtadRow, SCREEN_EVERY } from '@/data/ltad';
import { useStore } from '@/data/store';
import { addDays, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type P = { id: string; full_name: string | null; athlete_no: number | null; approved_at: string | null; birth_year: number | null; sex: string | null; team_name: string | null; team_group: string | null };
// Öncelik: health (acil sağlık) → comm (onay ve iletişim) → admin (planlama, satır içi düğmeli)
type Task = { key: string; title: string; sub: string; href: string; act?: string };
type Tasks = { health: Health[]; admin: Task[] };
type Act = { at: string; title: string; sub: string; href?: string };
type Data = {
  athletes: P[]; pending: P[]; wellToday: Set<string>; apptsToday: number; tasks: Tasks; recent: Act[];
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
  const [pr, we, inj, ap, pk, fp, cl, tr, bc, ms, ea, gu, rv] = await Promise.all([
    supabase.from('profiles').select('id, full_name, athlete_no, approved_at, birth_year, sex, team_name, team_group').eq('role', 'sporcu').order('full_name'),
    supabase.from('wellness').select('athlete_id').eq('day', t),
    supabase.from('injuries').select('*').eq('status', 'bildirildi'),
    supabase.from('appointments').select('id, athlete_id, starts_at, status').gte('starts_at', `${t}T00:00:00`).lt('starts_at', `${addDays(t, 1)}T00:00:00`),
    supabase.from('packages').select('athlete_id, name, ends_on, created_at').order('created_at', { ascending: false }),
    supabase.from('fit_plans').select('athlete_id, title, updated_at, active').eq('active', true),
    supabase.from('club_logs').select('id, athlete_id, day, pain, note').gte('day', addDays(t, -2)).eq('pain', true),
    supabase.from('test_results').select('athlete_id, test_key, created_at').eq('entered_by', me).order('created_at', { ascending: false }).limit(20),
    supabase.from('body_comp').select('athlete_id, measured_on, created_at').eq('entered_by', me).order('created_at', { ascending: false }).limit(5),
    supabase.from('messages').select('athlete_id, body, created_at').eq('sender_id', me).order('created_at', { ascending: false }).limit(5),
    supabase.from('exos_assessments').select('athlete_id, assessed_on, created_at').eq('coach_id', me).order('created_at', { ascending: false }).limit(5),
    supabase.from('guardians').select('parent_id, athlete_id'),
    supabase.from('coach_reviews').select('kind, ref_id'),
  ]);
  const all = (pr.data ?? []) as P[];
  const athletes = all.filter((p) => p.approved_at);
  const waiting = all.filter((p) => !p.approved_at);
  const pending = waiting.filter((p) => p.full_name?.trim()); // adı olmayan kayıt onay sırasına girmez
  const ids = new Set(athletes.map((a) => a.id));
  const wellToday = new Set(((we.data ?? []) as { athlete_id: string }[]).map((w) => w.athlete_id));
  const tasks: Tasks = { health: [], admin: [] };

  // 1) Acil sağlık: yeni bildirimler ve son 3 günün kulüp raporlarındaki ağrı, sporcu başına tek satır
  const seen = new Set(((rv.data ?? []) as { kind: string; ref_id: number }[]).map((x) => `${x.kind}:${x.ref_id}`));
  const injs = ((inj.data ?? []) as Injury[]).filter((i) => ids.has(i.athlete_id) && !seen.has(`injury:${i.id}`));
  const club = ((cl.data ?? []) as { id: number; athlete_id: string; day: string; note: string | null }[]).filter((c) => ids.has(c.athlete_id) && !seen.has(`club:${c.id}`));
  for (const id of new Set([...injs.map((i) => i.athlete_id), ...club.map((c) => c.athlete_id)])) {
    tasks.health.push({ athlete: id, name: nameOf(athletes, id), injuries: injs.filter((i) => i.athlete_id === id), club: club.filter((c) => c.athlete_id === id).sort((x, y) => y.day.localeCompare(x.day)) });
  }
  // 2) Onay satırları doğrudan pending listesinden çizilir
  // 3) Planlama. Her sporcunun en son paketi: 7 gün içinde bitiyor ya da bitmiş
  const parentOf = new Map(((gu.data ?? []) as { parent_id: string; athlete_id: string }[]).map((g) => [g.athlete_id, g.parent_id]));
  const lastPkg = new Map<string, { name: string; ends_on: string | null }>();
  ((pk.data ?? []) as { athlete_id: string; name: string; ends_on: string | null }[]).forEach((p) => { if (!lastPkg.has(p.athlete_id)) lastPkg.set(p.athlete_id, p); });
  lastPkg.forEach((p, id) => {
    if (!ids.has(id) || !p.ends_on || p.ends_on > addDays(t, 7)) return;
    const past = p.ends_on < t, par = parentOf.get(id), who = athletes.find((a) => a.id === id)?.full_name ?? '';
    const text = `Merhaba, ${par ? `${who} için ` : ''}“${p.name}” paketi ${trDate(p.ends_on)} tarihinde ${past ? 'bitti' : 'bitiyor'}. Yenilemek isterseniz uygun gün ve saatleri birlikte planlayalım.`;
    tasks.admin.push({ key: `pkg-${id}`, title: `${nameOf(athletes, id)}: paket ${past ? 'bitti' : 'bitiyor'}`, sub: `${p.name} · bitiş ${trDate(p.ends_on)} · mesaj ${par ? 'veliye' : 'sporcuya (veli bağlı değil)'}`,
      act: 'Hatırlat', href: `/gelen-kutusu?a=${id}${par ? `&v=${par}` : ''}&taslak=${encodeURIComponent(text)}` });
  });
  const withPlan = new Set(((fp.data ?? []) as { athlete_id: string }[]).map((f) => f.athlete_id));
  const noPlan = athletes.filter((a) => !withPlan.has(a.id));
  if (noPlan.length) tasks.admin.push({ key: 'noplan', title: `${noPlan.length} sporcunun salon programı yok`, sub: noPlan.slice(0, 4).map((a) => a.full_name).join(', ') + (noPlan.length > 4 ? '…' : ''), act: 'Toplu ata', href: '/program-olustur?m=grup' });
  const missing = athletes.filter((a) => !a.birth_year || !a.sex);
  if (missing.length) tasks.admin.push({ key: 'missing', title: `${missing.length} sporcunun profil bilgisi eksik`, sub: 'Doğum yılı ya da cinsiyet yok (norm karşılaştırması için gerekli)', act: 'Aç', href: `/sporcu/${missing[0].id}` });
  // LTAD: büyüme ölçümü (2. grup 90 gün, 1. grup 365 gün) ve postür taraması (2. grup 90 gün)
  if (LTAD_ENABLED) {
    const [lp, gr, sc] = await Promise.all([
      supabase.from('ltad_profiles').select('athlete_id, grp, stage, phv_on, shared'),
      supabase.from('test_results').select('athlete_id, test_key, tested_on').in('test_key', GROWTH_KEYS).gte('tested_on', addDays(t, -365)).order('tested_on', { ascending: false }),
      supabase.from('ltad_screens').select('athlete_id').gte('day', addDays(t, -SCREEN_EVERY)),
    ]);
    const rows = new Map(((lp.data ?? []) as LtadRow[]).map((r) => [r.athlete_id, r]));
    const inf = athletes.map((a) => ({ a, g: infoOf(a, rows.get(a.id)).grp }));
    const list = (xs: P[]) => xs.slice(0, 4).map((a) => a.full_name).join(', ') + (xs.length > 4 ? '…' : '');
    const gt = (gr.data ?? []) as { athlete_id: string; test_key: string; tested_on: string }[];
    if (!gr.error) for (const g of [2, 1] as Grp[]) {
      const due = inf.filter((x) => x.g === g).map((x) => x.a).filter((a) => { const l = lastGrowth(gt.filter((x) => x.athlete_id === a.id)); return !l || l <= addDays(t, -growthEvery(g)!); });
      if (due.length) tasks.admin.push({ key: `grow-${g}`, title: `${due.length} sporcunun ${g === 2 ? '3 aylık' : 'yıllık'} büyüme ölçümü zamanı`, sub: `Boy, oturma boyu, kol açıklığı: ${list(due)}`, act: 'Ölçüm gir', href: due.length === 1 ? `/test-girisi?sec=vucut&a=${due[0].id}` : `/test-girisi?sec=vucut&g=${g}` });
    }
    if (!sc.error) {
      const seenS = new Set(((sc.data ?? []) as { athlete_id: string }[]).map((x) => x.athlete_id));
      const due = inf.filter((x) => x.g === 2 && !seenS.has(x.a.id)).map((x) => x.a);
      if (due.length) tasks.admin.push({ key: 'screen', title: `${due.length} sporcunun 3 aylık postür taraması zamanı`, sub: list(due), act: 'Aç', href: `/sporcu/${due[0].id}` });
    }
  }
  const noName = waiting.length - pending.length;
  if (noName) tasks.admin.push({ key: 'noname', title: `${noName} kaydın adı yok`, sub: 'Onay sırasına alınmadı; sporcunun adıyla yeniden kayıt olması gerekir', href: '/sporcular' });

  const recent: Act[] = [
    ...((fp.data ?? []) as { athlete_id: string; title: string; updated_at: string }[]).map((f) => ({ at: f.updated_at, title: `Salon programı: ${f.title}`, sub: nameOf(athletes, f.athlete_id), href: `/sporcu/${f.athlete_id}?tab=program` })),
    ...((tr.data ?? []) as { athlete_id: string; test_key: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: 'Test sonucu girildi', sub: nameOf(athletes, x.athlete_id), href: `/sporcu/${x.athlete_id}?tab=olcum&alt=test` })),
    ...((bc.data ?? []) as { athlete_id: string; measured_on: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: 'Tanita ölçümü eklendi', sub: `${nameOf(athletes, x.athlete_id)} · ${trDate(x.measured_on)}`, href: `/sporcu/${x.athlete_id}?tab=olcum&alt=tanita` })),
    ...((ms.data ?? []) as { athlete_id: string | null; body: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: 'Mesaj gönderildi', sub: `${x.athlete_id ? nameOf(athletes, x.athlete_id) : 'Grup'} · ${x.body.slice(0, 50)}`, href: '/gelen-kutusu' })),
    ...((ea.data ?? []) as { athlete_id: string; assessed_on: string; created_at: string }[]).map((x) => ({ at: x.created_at, title: '3P değerlendirmesi', sub: nameOf(athletes, x.athlete_id), href: `/sporcu/${x.athlete_id}?tab=program` })),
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
  const [health, setHealth] = useState<Health | null>(null);
  const [list, setList] = useState(false);
  const [note, setNote] = useState<{ ok: boolean; t: string } | null>(null);
  const [remind, setRemind] = useState<{ ok: boolean; t: string } | null>(null);
  const [sending, setSending] = useState(false);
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
  const tk = d?.tasks ?? { health: [], admin: [] };
  // Okunmamış mesajlar konuşma başına bir satır; dokununca o konuşma açılır
  const chats = new Map<string, { a: string; v?: string | null; n: number; last: string }>();
  inbox.unread.filter((m) => m.athlete_id).forEach((m) => { const k = `${m.athlete_id}:${m.parent_id ?? ''}`; chats.set(k, { a: m.athlete_id!, v: m.parent_id, n: (chats.get(k)?.n ?? 0) + 1, last: m.body }); });
  const comm: Task[] = d ? [...chats].map(([k, c]) => ({ key: `msg-${k}`, title: `${nameOf(d.athletes, c.a)}${c.v ? ' · velisi' : ''}: ${c.n} okunmamış mesaj`, sub: c.last.slice(0, 80), href: `/gelen-kutusu?a=${c.a}${c.v ? `&v=${c.v}` : ''}` })) : [];
  const pend = d?.pending ?? [];
  const urgent = tk.health.length + comm.length + pend.length;
  const decide = async (p: P, yes: boolean) => {
    setNote(null);
    const { data, error } = yes ? await supabase.rpc('approve_athlete', { target: p.id }) : await supabase.rpc('reject_athlete', { target: p.id });
    if (error) return setNote({ ok: false, t: yes ? 'Onaylanamadı. Tekrar dene.' : 'Reddedilemedi. Bu işlem internet ister; bağlantıyı kontrol edip tekrar dene.' });
    setD((x) => x && { ...x, pending: x.pending.filter((q) => q.id !== p.id) });
    setNote({ ok: true, t: !yes ? `${p.full_name} kaydı silindi.` : data ? `${p.full_name} onaylandı · Sporcu No ${data}` : `${p.full_name} onayı cihazda bekliyor; internet gelince gönderilecek.` });
    if (yes && data) reload();
  };
  const remindAll = async () => {
    if (!profile || !noWell.length) return;
    setSending(true);
    const e = await sendReminders(profile.id, noWell.map((a) => a.id), 'Bugünkü günlük durumunu henüz girmedin. 30 saniye sürüyor');
    setSending(false);
    setRemind(e ? { ok: false, t: 'Gönderilemedi. İnterneti kontrol edip tekrar dene.' } : { ok: true, t: `${noWell.length} sporcuya hatırlatma gönderildi.` });
  };

  return (
    <Screen title="Ana Sayfa" sub={date} maxWidth={1000} right={
      <Pressable onPress={reload} disabled={busy} accessibilityRole="button" accessibilityLabel="Özeti yenile" style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 12 }}>
        <Text style={{ color: C.green, fontFamily: F.b, fontSize: 14 }}>{busy ? 'Yenileniyor…' : 'Yenile'}</Text>
      </Pressable>}>
      {!d ? <ActivityIndicator color={C.green} /> : (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <StatTile label="Aktif sporcu" value={String(d.athletes.length)} sub={d.pending.length ? `${d.pending.length} onay bekliyor` : undefined} tone={d.pending.length ? 'warn' : undefined} onPress={() => go('/sporcular')} />
            <StatTile label="Bugün durum bildiren" value={`${d.athletes.length - noWell.length} / ${d.athletes.length}`} sub={noWell.length ? `${noWell.length} sporcu bildirmedi` : 'herkes bildirdi'} tone={noWell.length ? 'warn' : 'ok'} onPress={() => setList(true)} />
            <StatTile label="Bugünkü randevu" value={String(d.apptsToday)} onPress={() => go('/danisanlar')} />
            <StatTile label="Takip gerektiren" value={String(urgent)} sub={urgent ? 'aşağıdaki işlem merkezinde' : 'acil iş yok'} tone={tk.health.length ? 'bad' : urgent ? 'warn' : 'ok'} />
          </View>

          <Card>
            <H2>İşlem merkezi</H2>
            {note ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 14, color: note.ok ? C.greenDark : C.bad }}>{note.t}</Text> : null}
            {!urgent && !tk.admin.length ? <EmptyState text="Bekleyen iş yok." /> : null}
            {tk.health.length ? <Tier title="Acil sağlık" n={tk.health.length} color={C.bad} /> : null}
            {tk.health.map((h) => (
              <Item key={h.athlete} tier="bad" title={h.name} onPress={() => setHealth(h)}
                sub={[...h.injuries.map((i) => `${injuryTitle(i)}${i.pain != null ? ` · ağrı ${i.pain}/10` : ''}`), h.club[0] ? `kulüp raporunda ağrı (${trDate(h.club[0].day)})${h.club[0].note ? `: ${h.club[0].note}` : ''}` : null].filter(Boolean).join(' · ')} />
            ))}
            {comm.length + pend.length ? <Tier title="Onay ve iletişim" n={comm.length + pend.length} color={C.warn} /> : null}
            {pend.map((p) => <PendItem key={p.id} p={p} onDecide={(yes) => decide(p, yes)} />)}
            {comm.map((x) => <Item key={x.key} tier="warn" title={x.title} sub={x.sub} onPress={() => go(x.href)} />)}
            {tk.admin.length ? <Tier title="Planlama" n={tk.admin.length} color={C.text2} /> : null}
            {tk.admin.map((x) => <Item key={x.key} title={x.title} sub={x.sub} act={x.act} onPress={() => go(x.href)} />)}
          </Card>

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
            <H2 style={{ marginBottom: 6 }}>Son işlemlerin</H2>
            {d.recent.length ? d.recent.map((x, i) => <ListRow key={i} title={x.title} sub={x.sub} right={when(x.at)} onPress={x.href ? () => go(x.href!) : undefined} />)
              : <EmptyState text="Henüz işlem yok." />}
            <Sub style={{ marginTop: 8 }}>Program, test, Tanita, mesaj ve 3P kayıtlarından.</Sub>
          </Card>
          <InterventionSheet h={health} onClose={() => setHealth(null)} onReviewed={(id, queued) => {
            setHealth(null);
            setD((x) => x && { ...x, tasks: { ...x.tasks, health: x.tasks.health.filter((h) => h.athlete !== id) } });
            setNote({ ok: true, t: queued ? 'İşaret cihazda bekliyor; internet gelince gönderilecek.' : 'Değerlendirildi olarak işaretlendi.' });
          }} />
          <Sheet open={list} onClose={() => { setList(false); setRemind(null); }} kicker={`${d.athletes.length - noWell.length} / ${d.athletes.length} bildirdi`} title={noWell.length ? `Bugün bildirmeyenler (${noWell.length})` : 'Herkes bildirdi'}
            footer={noWell.length ? <>
              {remind ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 14, color: remind.ok ? C.greenDark : C.bad }}>{remind.t}</Text> : null}
              <Btn title={sending ? 'Gönderiliyor…' : 'Bildirmeyenlere hatırlatma gönder'} onPress={remindAll} disabled={sending || !!remind?.ok} />
            </> : undefined}>
            {noWell.map((a) => (
              <Row key={a.id} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingTop: 10 }}>
                <View style={{ flex: 1 }}><Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{nameOf(d.athletes, a.id)}</Text><Sub>{[a.team_group, a.team_name].filter(Boolean).join(' · ')}</Sub></View>
                <Btn title="Aç" kind="ghost" style={{ minHeight: 44 }} onPress={() => { setList(false); go(`/sporcu/${a.id}?tab=gunluk`); }} />
              </Row>
            ))}
            {!noWell.length ? <Sub style={{ fontSize: 14 }}>Bugün tüm sporcular günlük durumunu girdi.</Sub> : null}
          </Sheet>
        </>
      )}
    </Screen>
  );
}

function Tier({ title, n, color }: { title: string; n: number; color: string }) {
  return <Text accessibilityRole="header" style={{ fontFamily: F.b, fontSize: 13, color, marginTop: 4 }}>{title} · {n}</Text>;
}

// Onay satırı: onay tek dokunuş; ret hesabı kalıcı sildiği için bir kez daha sorulur
function PendItem({ p, onDecide }: { p: P; onDecide: (yes: boolean) => Promise<void> }) {
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const run = async (yes: boolean) => { setBusy(true); await onDecide(yes); setBusy(false); setAsk(false); };
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: C.border2 }}>
      <View style={{ flexGrow: 1, flexShrink: 1, flexBasis: 130, gap: 2 }}>
        <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{p.full_name}</Text>
        <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 18, color: C.text2 }}>{ask ? 'Kayıt ve hesap kalıcı olarak silinecek.' : ['onay bekliyor', p.team_group, p.birth_year ? `${p.birth_year} doğumlu` : null].filter(Boolean).join(' · ')}</Text>
      </View>
      {ask ? <Row><Btn title={busy ? 'Siliniyor…' : 'Evet, sil'} kind="dark" onPress={() => run(false)} disabled={busy} style={{ minHeight: 44, paddingHorizontal: 12 }} /><Btn title="Vazgeç" kind="ghost" onPress={() => setAsk(false)} style={{ minHeight: 44, paddingHorizontal: 12, backgroundColor: C.white }} /></Row>
        : <Row><Btn title={busy ? '…' : 'Onayla'} onPress={() => run(true)} disabled={busy} style={{ minHeight: 44, paddingHorizontal: 12 }} /><Btn title="Reddet" kind="ghost" onPress={() => setAsk(true)} disabled={busy} style={{ minHeight: 44, paddingHorizontal: 12, backgroundColor: C.white }} /></Row>}
    </View>
  );
}

// Öncelik satırı: yalnız acil olan renkli zemin alır; önceliği grup başlığı da yazar
function Item({ title, sub, tier, act, onPress }: { title: string; sub: string; tier?: 'bad' | 'warn'; act?: string; onPress: () => void }) {
  const urgent = tier === 'bad';
  const text = (
    <View style={{ flex: 1, gap: 2 }}>
      <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{title}</Text>
      {sub ? <Text style={{ fontFamily: F.r, fontSize: 13, lineHeight: 18, color: C.text2 }}>{sub}</Text> : null}
    </View>
  );
  const st = { flexDirection: 'row' as const, alignItems: 'center' as const, gap: 10, minHeight: 56, paddingVertical: 10, paddingHorizontal: 12, borderRadius: 10, borderWidth: 1, borderColor: urgent ? C.badBg : C.border2, backgroundColor: urgent ? C.urgentBg : C.white };
  if (act) return <View style={st}>{text}<Btn title={act} kind="ghost" onPress={onPress} style={{ minHeight: 44, paddingHorizontal: 14, backgroundColor: C.white }} /></View>;
  return <Pressable accessibilityRole="button" accessibilityLabel={`${title}, ${sub}`} onPress={onPress} style={({ pressed }) => [st, { opacity: pressed ? 0.7 : 1 }]}>{text}<Icon name="chevron" size={16} color={C.text4} /></Pressable>;
}
