// Mesajlar: antrenör ↔ sporcu birebir, gruba duyuru, otomatik hatırlatma.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type Msg = { id: number; sender_id: string; athlete_id: string | null; team_group: string | null; kind: 'mesaj' | 'duyuru' | 'hatirlatma'; body: string; created_at: string; parent_id?: string | null };
export const ANNOUNCE_GROUPS = ['Herkes', 'Sporcu', 'Sedanter'];

/** Bir yazışma: sporcu, veli kanalı (athlete + parent) ya da duyurular. Boş bırakılırsa kişinin gördüğü bütün mesajlar. */
export type Thread = { athlete: string; parent?: string } | 'duyuru';
const FIRST = 200, FIRST_COACH = 500; // açılışta gelen en yeni mesaj sayısı
const PAGE = 50;                      // "Eski mesajları göster" ile gelen
const threadKey = (t?: Thread) => (!t ? 'hepsi' : t === 'duyuru' ? t : `${t.athlete}:${t.parent ?? ''}`);
export const inThread = (m: Msg, t?: Thread) => !t || (t === 'duyuru' ? !m.athlete_id : m.athlete_id === t.athlete && (m.parent_id ?? null) === (t.parent ?? null));
const byId = (a: Msg, b: Msg) => a.id - b.id;
const merge = (a: Msg[], b: Msg[]) => [...new Map([...a, ...b].map((m) => [m.id, m])).values()].sort(byId);

export function useMessages(me: string | undefined, opts: { coach?: boolean } = {}) {
  const [list, setList] = useState<Msg[] | null>(null);
  const [read, setRead] = useState<Set<number>>(new Set());
  const [err, setErr] = useState('');
  const [full, setFull] = useState(false);                 // açılış sayfası doldu: daha eski mesaj olabilir
  const [ended, setEnded] = useState<Set<string>>(new Set()); // başına kadar yüklenen yazışmalar
  const [busy, setBusy] = useState(false);
  // Okundu bilgisi yalnız yüklenen mesajlar için istenir (sunucu bir seferde en çok 1000 satır verir)
  const readOf = useCallback(async (ids: number[]) => {
    const out: number[] = [];
    for (let i = 0; i < ids.length; i += 200) {
      const { data } = await supabase.from('message_reads').select('message_id').eq('user_id', me!).in('message_id', ids.slice(i, i + 200));
      out.push(...((data ?? []) as { message_id: number }[]).map((x) => x.message_id));
    }
    return out;
  }, [me]);
  const load = useCallback(async () => {
    if (!me) return;
    const n = opts.coach ? FIRST_COACH : FIRST;
    // En yeniden eskiye al, ekranda eskiden yeniye göster. Sıra numaraya göre: toplu mesajların saati aynıdır.
    const m = await supabase.from('messages').select('*').order('id', { ascending: false }).limit(n);
    if (m.error) { setErr('Mesajlar açılamadı. İnternet bağlantını kontrol edip sayfayı yenile.'); setList((p) => p ?? []); return; }
    const rows = ((m.data as Msg[]) ?? []).sort(byId);
    const r = await readOf(rows.filter((x) => x.sender_id !== me).map((x) => x.id));
    setErr(''); setFull(rows.length === n);
    // Yenilemede daha önce açılmış eski sayfalar korunur
    setList((p) => (rows.length === n && p ? merge(p.filter((x) => x.id < rows[0].id), rows) : rows));
    setRead((p) => new Set([...p, ...r]));
  }, [me, opts.coach, readOf]);
  useEffect(() => { load(); }, [load]);

  const hasOlder = (t?: Thread) => full && !ended.has(threadKey(t));
  /** Yazışmanın yüklü en eski mesajından öncekileri getirir */
  const older = async (t?: Thread) => {
    if (!me || !list || busy || !hasOlder(t)) return;
    setBusy(true);
    const first = list.find((x) => inThread(x, t));
    let q = supabase.from('messages').select('*').order('id', { ascending: false }).limit(PAGE);
    if (first) q = q.lt('id', first.id);
    if (t === 'duyuru') q = q.is('athlete_id', null);
    else if (t) { q = q.eq('athlete_id', t.athlete); q = t.parent ? q.eq('parent_id', t.parent) : q.is('parent_id', null); }
    const { data, error } = await q;
    if (error) { setBusy(false); setErr('Eski mesajlar açılamadı. Tekrar dene.'); return; }
    const rows = (data as Msg[]) ?? [];
    const r = await readOf(rows.filter((x) => x.sender_id !== me).map((x) => x.id));
    setErr(''); setRead((p) => new Set([...p, ...r])); setList((p) => merge(p ?? [], rows));
    if (rows.length < PAGE) setEnded((p) => new Set([...p, threadKey(t)]));
    setBusy(false);
  };

  const unread = (list ?? []).filter((x) => x.sender_id !== me && !read.has(x.id));
  const markRead = async (ids: number[]) => {
    const fresh = ids.filter((id) => !read.has(id));
    if (!me || !fresh.length) return;
    setRead((p) => new Set([...p, ...fresh]));
    await supabase.from('message_reads').upsert(fresh.map((id) => ({ user_id: me, message_id: id })), { onConflict: 'user_id,message_id', ignoreDuplicates: true });
  };
  const send = async (body: { athlete_id?: string | null; parent_id?: string | null; team_group?: string | null; kind?: Msg['kind']; text: string }) => {
    const { data, error } = await supabase.from('messages')
      .insert({ athlete_id: body.athlete_id ?? null, ...(body.parent_id ? { parent_id: body.parent_id } : {}), team_group: body.team_group ?? null, kind: body.kind ?? 'mesaj', body: body.text, sender_id: me })
      .select('*').single();
    if (error) return error.message;
    setList((p) => merge(p ?? [], [data as Msg]));
    return null;
  };
  return { list, unread, read, markRead, send, err, reload: load, hasOlder, older, busy };
}

// Toplu hatırlatma (antrenör): her sporcuya ayrı mesaj
export async function sendReminders(me: string, ids: string[], text: string) {
  if (!ids.length) return null;
  const { error } = await supabase.from('messages').insert(ids.map((id) => ({ sender_id: me, athlete_id: id, kind: 'hatirlatma', body: text })));
  return error?.message ?? null;
}

export const timeLabel = (iso: string) => {
  const d = new Date(iso);
  const now = new Date();
  const same = d.toDateString() === now.toDateString();
  return same ? d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
};
