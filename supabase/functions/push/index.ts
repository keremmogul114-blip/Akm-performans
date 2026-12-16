// Anlık bildirim gönderici. Yalnız veritabanı tetikleyicisi ve zamanlanmış görev çağırır (x-hook-secret).
// { type: 'message', id } → mesajın alıcılarına; { type: 'daily' } → bugün günlük durumunu girmeyen sporculara.
import { createClient } from 'npm:@supabase/supabase-js@2';
import webpush from 'npm:web-push@3.6.7';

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

const short = (t: string) => (t.length > 120 ? t.slice(0, 117) + '…' : t);

async function onMessage(id: number) {
  const { data: m } = await db.from('messages').select('*').eq('id', id).maybeSingle();
  if (!m) return 0;
  const { data: sender } = await db.from('profiles').select('full_name, role').eq('id', m.sender_id).maybeSingle();
  let to: string[] = [];
  if (m.athlete_id) {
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
  return sendTo(to, (role) => ({ title: head, body: short(m.body), url: role === 'antrenor' ? '/gelen-kutusu' : '/mesajlar' }));
}

async function daily() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date());
  const { data: ath } = await db.from('profiles').select('id').eq('role', 'sporcu').not('approved_at', 'is', null);
  const { data: done } = await db.from('wellness').select('athlete_id').eq('day', today);
  const filled = new Set((done ?? []).map((d) => d.athlete_id));
  const to = (ath ?? []).map((a) => a.id).filter((x) => !filled.has(x));
  return sendTo(to, () => ({ title: 'Günaydın 💪', body: 'Bugünkü durumunu 30 saniyede gir: uyku, enerji, ağrı.', url: '/durum' }));
}

Deno.serve(async (req) => {
  if (req.headers.get('x-hook-secret') !== Deno.env.get('HOOK_SECRET')) return new Response('yetkisiz', { status: 401 });
  const p = await req.json().catch(() => ({}));
  const sent = p.type === 'message' ? await onMessage(Number(p.id)) : p.type === 'daily' ? await daily() : 0;
  return Response.json({ sent });
});
