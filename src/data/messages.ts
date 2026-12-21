// Mesajlar: antrenör ↔ sporcu birebir, gruba duyuru, otomatik hatırlatma.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type Msg = { id: number; sender_id: string; athlete_id: string | null; team_group: string | null; kind: 'mesaj' | 'duyuru' | 'hatirlatma'; body: string; created_at: string; parent_id?: string | null };
export const ANNOUNCE_GROUPS = ['Herkes', 'Sporcu', 'Sedanter'];

export function useMessages(me: string | undefined, opts: { coach?: boolean } = {}) {
  const [list, setList] = useState<Msg[] | null>(null);
  const [read, setRead] = useState<Set<number>>(new Set());
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    if (!me) return;
    const [m, r] = await Promise.all([
      supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(opts.coach ? 1000 : 300),
      supabase.from('message_reads').select('message_id').eq('user_id', me),
    ]);
    if (m.error) { setErr('Mesajlar açılamadı. 0009 dosyasının çalıştırıldığından emin ol.'); setList([]); return; }
    setErr(''); setList((m.data as Msg[]) ?? []);
    setRead(new Set(((r.data ?? []) as { message_id: number }[]).map((x) => x.message_id)));
  }, [me, opts.coach]);
  useEffect(() => { load(); }, [load]);

  const unread = (list ?? []).filter((x) => x.sender_id !== me && !read.has(x.id));
  const markRead = async (ids: number[]) => {
    const fresh = ids.filter((id) => !read.has(id));
    if (!me || !fresh.length) return;
    setRead(new Set([...read, ...fresh]));
    await supabase.from('message_reads').upsert(fresh.map((id) => ({ user_id: me, message_id: id })), { onConflict: 'user_id,message_id', ignoreDuplicates: true });
  };
  const send = async (body: { athlete_id?: string | null; parent_id?: string | null; team_group?: string | null; kind?: Msg['kind']; text: string }) => {
    const { data, error } = await supabase.from('messages')
      .insert({ athlete_id: body.athlete_id ?? null, ...(body.parent_id ? { parent_id: body.parent_id } : {}), team_group: body.team_group ?? null, kind: body.kind ?? 'mesaj', body: body.text, sender_id: me })
      .select('*').single();
    if (error) return error.message;
    setList([...(list ?? []), data as Msg]);
    return null;
  };
  return { list, unread, read, markRead, send, err, reload: load };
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
