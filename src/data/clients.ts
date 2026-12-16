// Bireysel danışan işleri: paket (seans sayılı ya da süreli), randevu, ödeme.
import { useCallback, useEffect, useState } from 'react';

import { today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { fmt } from '@/theme';

export type Pkg = { id: number; athlete_id: string; name: string; sessions_total: number | null; price: number; starts_on: string; ends_on: string | null; note: string | null; created_at: string };
export type Appt = { id: number; athlete_id: string; package_id: number | null; starts_at: string; minutes: number; status: 'planli' | 'yapildi' | 'iptal' | 'gelmedi'; note: string | null };
export type Pay = { id: number; athlete_id: string; package_id: number | null; amount: number; paid_on: string; method: string | null; note: string | null };

export const APPT_STATUS: Record<Appt['status'], { l: string; tone: 'ok' | 'warn' | 'bad' | 'mute' | 'run' }> = {
  planli: { l: 'Planlı', tone: 'run' }, yapildi: { l: 'Yapıldı', tone: 'ok' }, gelmedi: { l: 'Gelmedi', tone: 'bad' }, iptal: { l: 'İptal', tone: 'mute' },
};
export const METHODS = ['Nakit', 'Havale / EFT', 'Kart'];
export const tl = (n: number) => `${fmt(Math.round(n))} ₺`;

// Yapılan ve gelinmeyen seanslar paketten düşer
export const used = (p: Pkg, appts: Appt[]) => appts.filter((a) => a.package_id === p.id && (a.status === 'yapildi' || a.status === 'gelmedi')).length;
export const paidFor = (p: Pkg, pays: Pay[]) => pays.filter((x) => x.package_id === p.id).reduce((s, x) => s + Number(x.amount), 0);

export function pkgState(p: Pkg, appts: Appt[], pays: Pay[]) {
  const u = used(p, appts);
  const left = p.sessions_total != null ? p.sessions_total - u : null;
  const debt = Number(p.price) - paidFor(p, pays);
  const expired = !!p.ends_on && p.ends_on < today();
  const done = expired || (left != null && left <= 0);
  const daysLeft = p.ends_on ? Math.round((new Date(p.ends_on).getTime() - new Date(today()).getTime()) / 86400000) : null;
  const warn = !done && ((left != null && left <= 2) || (daysLeft != null && daysLeft <= 7));
  return { used: u, left, debt, expired, done, warn, daysLeft };
}

export function useClients(athleteId?: string) {
  const [data, setData] = useState<{ pkgs: Pkg[]; appts: Appt[]; pays: Pay[] } | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    const q = <T,>(t: string, order: string) => {
      let b = supabase.from(t).select('*').order(order, { ascending: false });
      if (athleteId) b = b.eq('athlete_id', athleteId);
      return b.then(({ data: d, error }) => ({ d: (d ?? []) as T[], error }));
    };
    const [a, b, c] = await Promise.all([q<Pkg>('packages', 'starts_on'), q<Appt>('appointments', 'starts_at'), q<Pay>('payments', 'paid_on')]);
    if (a.error || b.error || c.error) { setErr('Paket bilgileri açılamadı. 0009 dosyasının çalıştırıldığından emin ol.'); setData({ pkgs: [], appts: [], pays: [] }); return; }
    setErr(''); setData({ pkgs: a.d, appts: b.d, pays: c.d });
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  return { data, err, reload: load };
}

// "GG.AA.YYYY" + "SS:DD" → ISO
export function toIsoTime(date: string, time: string) {
  const d = date.trim().match(/^(\d{1,2})[./](\d{1,2})[./](\d{4})$/), t = time.trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!d || !t) return null;
  const x = new Date(Number(d[3]), Number(d[2]) - 1, Number(d[1]), Number(t[1]), Number(t[2]));
  return Number.isNaN(x.getTime()) ? null : x.toISOString();
}
export const apptTime = (iso: string) => new Date(iso).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
export const localDay = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
