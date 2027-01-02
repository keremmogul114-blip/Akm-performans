// Anlık bildirim gönderici. Yalnız veritabanı tetikleyicisi ve zamanlanmış görev çağırır (x-hook-secret).
// { type: 'message', id } → mesajın alıcılarına; { type: 'daily' } → bugün günlük durumunu girmeyen sporculara;
// { type: 'weekly' } → pazartesi antrenörlere haftalık özet; { type: 'monthly' } → ayın 1'i velilere ve sporculara aylık rapor;
// { type: 'rpe', ids } → biten antrenmanın zorluğunu yazmayanlara; { type: 'packages' } → her gün: paketi bitmek üzere/biten sporcu ve velisine, özet antrenörlere.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

import { ORAN_GUN, type Yuk, YUK_COLS, yukArtti } from './yuk.ts';

const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
webpush.setVapidDetails(Deno.env.get('VAPID_SUBJECT')!, Deno.env.get('VAPID_PUBLIC_KEY')!, Deno.env.get('VAPID_PRIVATE_KEY')!);

type Note = { title: string; body: string; url: string };

async function sendTo(userIds: string[], note: (role: string) => Note) {
  if (!userIds.length) return 0;
  const { data: subs } = await db.from('push_subscriptions').select('id, user_id, endpoint, p256dh, auth').in('user_id', userIds);
  if (!subs?.length) return 0;
  const { data: roles } = await db.from('profiles').select('id, role').in('id', [...new Set(subs.map((s) => s.user_id))]);
  const roleOf = new Map((roles ?? []).map((r) => [r.id, r.role]));
  let sent = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
        JSON.stringify(note(roleOf.get(s.user_id) ?? 'sporcu')), { TTL: 60 * 60 * 12 });
      sent++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.from('push_subscriptions').delete().eq('id', s.id); // cihaz aboneliği bitmiş
      else console.error('push hata', code, (e as Error).message);
    }
  }));
  return sent;
}

// Okunamayan veriyle bildirim gönderilmez: eksik bilgi "veri girmedi" gibi görünürdü
function oku<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error || r.data == null) throw new Error(`okunamadı: ${r.error?.message ?? 'boş cevap'}`);
  return r.data;
}

const short = (t: string) => (t.length > 120 ? t.slice(0, 117) + '…' : t);

async function onMessage(id: number) {
  const { data: m } = await db.from('messages').select('*').eq('id', id).maybeSingle();
  if (!m) return 0;
  const { data: sender } = await db.from('profiles').select('full_name, role').eq('id', m.sender_id).maybeSingle();
  let to: string[] = [];
  if (m.parent_id) {
    // Veli kanalı: veli yazdıysa antrenörlere, antrenör yazdıysa yalnız o veliye (sporcuya gitmez)
    if (m.parent_id === m.sender_id) {
      const { data } = await db.from('profiles').select('id').eq('role', 'antrenor');
      to = (data ?? []).map((r) => r.id);
    } else to = [m.parent_id];
  } else if (m.athlete_id) {
    if (m.athlete_id === m.sender_id) {
      const { data } = await db.from('profiles').select('id').eq('role', 'antrenor');
      to = (data ?? []).map((r) => r.id);
    } else to = [m.athlete_id];
  } else if (m.team_group) {
    let q = db.from('profiles').select('id').eq('role', 'sporcu').not('approved_at', 'is', null);
    if (m.team_group !== 'Herkes') q = q.eq('team_group', m.team_group);
    const { data } = await q;
    to = (data ?? []).map((r) => r.id);
  }
  to = to.filter((x) => x !== m.sender_id);
  const head = m.kind === 'duyuru' ? 'Duyuru' : m.kind === 'hatirlatma' ? 'Hatırlatma' : `Mesaj · ${sender?.full_name ?? 'AKM'}`;
  return sendTo(to, (role) => ({ title: head, body: short(m.body), url: role === 'antrenor' ? '/gelen-kutusu' : role === 'veli' ? '/veli-mesaj' : '/mesajlar' }));
}

// Antrenör yeni seans planladı → sporcuya
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
async function onSession(id: string) {
  const { data: s } = await db.from('train_sessions').select('athlete_id, day, title, source').eq('id', id).maybeSingle();
  if (!s || s.source !== 'antrenor') return 0;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  if (s.day < today) return 0; // geçmiş güne girilen kayıt için bildirim yok
  const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(Date.now() + 86400000));
  const d = new Date(s.day + 'T12:00:00Z');
  const when = s.day === today ? 'bugün' : s.day === tomorrow ? 'yarın' : `${d.getUTCDate()} ${AYLAR[d.getUTCMonth()]} ${GUNLER[d.getUTCDay()]}`;
  return sendTo([s.athlete_id], () => ({ title: 'Yeni antrenman seansı', body: `${s.title} · ${when}. Hedefleri gör, sonuçlarını gir.`, url: '/gunluk' }));
}

// Seansı 30 dakika önce biten ama zorluğunu yazmayan sporculara (kimlere gideceğini veritabanı seçer, seans başına bir kez)
const onRpe = (ids: unknown) => sendTo(Array.isArray(ids) ? ids.map(String) : [], () => ({ title: 'Antrenman ne kadar zordu?', body: '1–10 arası bir sayı seç, 10 saniye sürer.', url: '/ana' }));

async function daily() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const ath = oku(await db.from('profiles').select('id').eq('role', 'sporcu').not('approved_at', 'is', null));
  const filled = new Set(oku(await db.from('wellness').select('athlete_id').eq('day', today)).map((d) => d.athlete_id));
  const to = ath.map((a) => a.id).filter((x) => !filled.has(x));
  return sendTo(to, () => ({ title: 'Günaydın 💪', body: 'Bugünkü durumunu 30 saniyede gir: uyku, enerji, ağrı.', url: '/durum' }));
}

// Yük kayıtları: uygulamayla aynı görünüm ve aynı hesap (yuk.ts, src/data/yuk.ts'nin birebir kopyası)
async function yukler(ids: string[], from: string, to: string): Promise<Yuk[]> {
  const out: Yuk[] = [];
  for (;;) {
    const { data, error } = await db.from('training_loads').select(YUK_COLS).in('athlete_id', ids).gte('day', from).lte('day', to).order('day').order('source').order('source_id').range(out.length, out.length + 999);
    const d = oku({ data, error });
    out.push(...(d as unknown as Yuk[]));
    if (d.length < 1000) return out;
  }
}

// Pazartesi özeti: geçen 7 gün; yorgunluk, yük artışı, veri girmeyenler → antrenörlere
async function weekly() {
  const day = (n: number) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(Date.now() - n * 86400000));
  const from7 = day(7), end = day(1);
  const A = oku(await db.from('profiles').select('id, full_name').eq('role', 'sporcu').not('approved_at', 'is', null));
  if (!A.length) return 0;
  const ids = A.map((a) => a.id);
  const [w, l, cj, inj] = await Promise.all([
    db.from('wellness').select('athlete_id, day, sleep, energy, soreness, stress, mood').in('athlete_id', ids).gte('day', from7).lte('day', end),
    yukler(ids, day(1 + ORAN_GUN), end),
    db.from('cmj_checks').select('athlete_id, day, height_cm').in('athlete_id', ids).gte('day', day(49)).lte('day', end),
    db.from('injuries').select('athlete_id').in('athlete_id', ids).neq('status', 'iyilesti'),
  ]);
  const W = oku(w), CJ = oku(cj), INJ = oku(inj);
  const first = (n: string) => n.split(' ')[0];
  const tired = new Set<string>(), load = new Set<string>(), quiet: string[] = [];
  for (const a of A) {
    const ws = W.filter((x) => x.athlete_id === a.id);
    if (ws.length <= 2) quiet.push(first(a.full_name));
    const low = ws.filter((x) => x.sleep + x.energy + x.soreness + x.stress + x.mood < 13).length;
    if (low >= 2) tired.add(first(a.full_name));
    // CMJ: son 7 günün en iyisi, önceki günlerin ortalamasının %10 altındaysa
    const c = CJ.filter((x) => x.athlete_id === a.id);
    const best = Math.max(0, ...c.filter((x) => x.day >= from7).map((x) => Number(x.height_cm)));
    const byDay = new Map<string, number>();
    for (const x of c.filter((x) => x.day < from7)) byDay.set(x.day, Math.max(byDay.get(x.day) ?? 0, Number(x.height_cm)));
    const prev = [...byDay.values()].slice(-6);
    if (best && prev.length >= 3 && best < 0.9 * (prev.reduce((s, x) => s + x, 0) / prev.length)) tired.add(first(a.full_name));
    if (yukArtti(l.filter((x) => x.athlete_id === a.id), end) != null) load.add(first(a.full_name));
  }
  const injured = new Set(INJ.map((x) => x.athlete_id)).size;
  const list = (s: Iterable<string>) => { const a = [...s]; return a.slice(0, 4).join(', ') + (a.length > 4 ? ` +${a.length - 4}` : ''); };
  const parts = [
    tired.size ? `Yorgun: ${list(tired)}` : 'Yorgun sporcu yok',
    load.size ? `Yükü son 4 haftanın üstünde: ${list(load)}` : '',
    quiet.length ? `Veri girmeyen: ${list(quiet)}` : '',
    injured ? `${injured} aktif sakatlık` : '',
  ].filter(Boolean);
  const { data: coaches } = await db.from('profiles').select('id').eq('role', 'antrenor');
  return sendTo((coaches ?? []).map((c) => c.id), () => ({ title: 'Haftalık özet', body: parts.join(' · '), url: '/takip' }));
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

// Ayın 1'i: geçen ayın raporu hazır → veliye (çocuğun adıyla) ve sporcuya
async function monthly() {
  const now = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const [y, m] = now.split('-').map(Number);
  const py = m === 1 ? y - 1 : y, pm = m === 1 ? 12 : m - 1;
  const ay = `${py}-${String(pm).padStart(2, '0')}`, label = `${AYLAR[pm - 1]} ${py}`;
  const { data: links } = await db.from('guardians').select('parent_id, athlete_id, profiles!guardians_athlete_id_fkey(full_name)');
  const { data: ath } = await db.from('profiles').select('id').eq('role', 'sporcu').not('approved_at', 'is', null);
  let sent = 0;
  for (const g of (links ?? []) as unknown as { parent_id: string; athlete_id: string; profiles: { full_name: string } | null }[]) {
    const name = g.profiles?.full_name?.split(' ')[0] ?? 'Çocuğunuzun';
    sent += await sendTo([g.parent_id], () => ({ title: `${label} raporu hazır`, body: `${name} için aylık gelişim raporu: katılım, yük, sıçrama ve testler.`, url: `/aylik/${g.athlete_id}?ay=${ay}` }));
  }
  for (const a of ath ?? []) sent += await sendTo([a.id], () => ({ title: `${label} raporun hazır`, body: 'Bu ay ne kadar çalıştın, nerede geliştin? Aylık raporuna bak.', url: `/aylik/${a.id}?ay=${ay}` }));
  return sent;
}

// Paket: 2 seans kaldı / 7 gün kaldı / bitti. Her uyarı paket başına bir kez (package_notices).
async function packages() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const days = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
  const [{ data: pk }, { data: ap }, { data: pay }, { data: sent }, { data: gs }] = await Promise.all([
    db.from('packages').select('id, athlete_id, name, sessions_total, price, starts_on, ends_on, profiles(full_name)'),
    db.from('appointments').select('package_id, status').in('status', ['yapildi', 'gelmedi']),
    db.from('payments').select('package_id, amount'),
    db.from('package_notices').select('package_id, kind'),
    db.from('guardians').select('parent_id, athlete_id'),
  ]);
  const done = new Set((sent ?? []).map((x) => `${x.package_id}:${x.kind}`));
  // Sporcunun daha yeni bir paketi varsa eskisi için uyarı yok
  const newest = new Map<string, string>();
  for (const p of pk ?? []) if ((newest.get(p.athlete_id) ?? '') < p.starts_on) newest.set(p.athlete_id, p.starts_on);
  let sentN = 0; const forCoach: string[] = [];
  for (const p of (pk ?? []) as unknown as { id: number; athlete_id: string; name: string; sessions_total: number | null; price: number; starts_on: string; ends_on: string | null; profiles: { full_name: string } | null }[]) {
    if (newest.get(p.athlete_id) !== p.starts_on) continue;
    const used = (ap ?? []).filter((a) => a.package_id === p.id).length;
    const left = p.sessions_total != null ? p.sessions_total - used : null;
    const dLeft = p.ends_on ? days(today, p.ends_on) : null;
    const debt = Number(p.price) - (pay ?? []).filter((x) => x.package_id === p.id).reduce((s, x) => s + Number(x.amount), 0);
    const ended = (left != null && left <= 0) || (dLeft != null && dLeft < 0);
    const kind = ended ? 'bitti' : left != null && left <= 2 ? 'az_seans' : dLeft != null && dLeft <= 7 ? 'bitiyor' : null;
    if (!kind || done.has(`${p.id}:${kind}`)) continue;
    if (ended && dLeft != null && dLeft < -14) continue; // çok eski bitmiş paket için geç uyarı yok
    const first = p.profiles?.full_name?.split(' ')[0] ?? '';
    const what = kind === 'bitti' ? 'paketi bitti' : kind === 'az_seans' ? `paketinde ${left} seans kaldı` : `paketi ${dLeft} gün sonra bitiyor`;
    const borc = debt > 0 ? ` Kalan ödeme ${Math.round(debt).toLocaleString('tr-TR')} ₺.` : '';
    await db.from('package_notices').insert({ package_id: p.id, kind });
    sentN += await sendTo([p.athlete_id], () => ({ title: 'Paket hatırlatması', body: `${p.name}: ${kind === 'bitti' ? 'paketin bitti' : kind === 'az_seans' ? `${left} seansın kaldı` : `paketin ${dLeft} gün sonra bitiyor`}. Yenilemek için antrenörünle konuş.${borc}`, url: '/paketim' }));
    const parents = (gs ?? []).filter((g) => g.athlete_id === p.athlete_id).map((g) => g.parent_id);
    sentN += await sendTo(parents, () => ({ title: 'Paket hatırlatması', body: `${first} için ${p.name} ${what}.${borc}`, url: '/odemeler' }));
    forCoach.push(`${first} (${kind === 'bitti' ? 'bitti' : kind === 'az_seans' ? `${left} seans` : `${dLeft} gün`})`);
  }
  if (forCoach.length) {
    const { data: coaches } = await db.from('profiles').select('id').eq('role', 'antrenor');
    sentN += await sendTo((coaches ?? []).map((c) => c.id), () => ({ title: 'Yenilenecek paketler', body: forCoach.slice(0, 6).join(', ') + (forCoach.length > 6 ? ` +${forCoach.length - 6}` : ''), url: '/danisanlar' }));
  }
  return sentN;
}

// Zamanlanmış gönderim günde bir kez çalışır: ikinci çağrı gönderilmez, sonuç push_runs tablosuna yazılır
const ZAMANLI: Record<string, () => Promise<number>> = { daily, weekly, monthly, packages };
async function zamanli(type: string) {
  const key = `${type}:${new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date())}`;
  const { error } = await db.from('push_runs').insert({ key, type });
  if (error?.code === '23505') return Response.json({ sent: 0, tekrar: true });
  if (error) console.error('push_runs', error.message); // kayıt tutulamasa da bildirim gider
  const bitir = (v: { sent?: number; error?: string }) => db.from('push_runs').update({ ...v, finished_at: new Date().toISOString() }).eq('key', key);
  try {
    const sent = await ZAMANLI[type]();
    await bitir({ sent });
    return Response.json({ sent });
  } catch (e) {
    console.error(type, (e as Error).message);
    await bitir({ error: (e as Error).message.slice(0, 300) });
    return Response.json({ hata: true }, { status: 500 });
  }
}

Deno.serve(async (req) => {
  if (req.headers.get('x-hook-secret') !== Deno.env.get('HOOK_SECRET')) return new Response('yetkisiz', { status: 401 });
  const p = await req.json().catch(() => ({}));
  if (Object.hasOwn(ZAMANLI, String(p.type))) return zamanli(p.type);
  const sent = p.type === 'message' ? await onMessage(Number(p.id)) : p.type === 'session' ? await onSession(String(p.id)) : p.type === 'rpe' ? await onRpe(p.ids) : 0;
  return Response.json({ sent });
});
