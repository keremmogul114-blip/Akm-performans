// İnternetsiz kayıt kuyruğu: bağlantı yokken yapılan kayıtlar cihazda bekler, bağlantı gelince sırayla gönderilir.
// Kuyruğa alma src/lib/netcache.ts içinde, tüm Supabase yazmaları için ağ hatasında kendiliğinden olur.
// Sunucu reddederse (yetki, geçersiz değer) gönderim sırasında "gönderilemedi" listesine düşer.
// Kuyruk hesaba bağlıdır: başka hesapla giriş yapılırsa o hesabın kayıtları gönderilmez.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';

import { setNetHooks } from '@/lib/netcache';
import { supabase, SUPABASE_KEY, SUPABASE_URL } from '@/lib/supabase';

// Eski sürüm kayıtları (table/kind/rows) ve ham istekler (method/url/body) birlikte desteklenir
type OldOp = { table: string; kind: 'insert' | 'upsert'; rows: Record<string, unknown>[]; onConflict?: string };
type RawOp = { method: string; url: string; body: string | null; prefer: string | null };
type Op = { id: string; uid: string; label: string; at: string } & (OldOp | RawOp);
type State = { ops: Op[]; failed: { label: string; msg: string }[]; online: boolean; cachedAt: string | null };

const KEY = 'akm-offline-queue';
let state: State = { ops: [], failed: [], online: true, cachedAt: null };
let loaded: Promise<void> | null = null;
const subs = new Set<(s: State) => void>();
const emit = () => subs.forEach((f) => f(state));
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(state.ops)).catch(() => {});
const load = () => (loaded ??= AsyncStorage.getItem(KEY).then((v) => { try { state = { ...state, ops: v ? JSON.parse(v) : [] }; } catch { /* bozuk kayıt */ } emit(); }).catch(() => {}));

const LABELS: Record<string, string> = {
  attendance: 'Yoklama', test_results: 'Test sonuçları', measurement_notes: 'Ölçüm notları', wellness: 'Günlük durum', fit_logs: 'Salon programı kaydı',
  health_logs: 'Sağlık ölçümü', club_logs: 'Kulüp antrenmanı', program_done: 'Program', program_complete: 'Program', messages: 'Mesaj',
  appointments: 'Randevu', payments: 'Ödeme', packages: 'Paket', programs: 'Program', cmj_checks: 'Sıçrama testi', injuries: 'Sakatlık',
  matches: 'Maç', cycle_days: 'Haftalık döngü', fit_plans: 'Salon programı', season_phases: 'Sezon planı', exercises: 'Hareket',
  'rpc/approve_athlete': 'Sporcu onayı', coach_reviews: 'Değerlendirildi işareti', ltad_profiles: 'Gelişim grubu', ltad_screens: 'Postür taraması', coach_notes: 'Antrenör notu', fit_templates: 'Salon şablonu',
  exos_assessments: '3P değerlendirme', exos_skill_approvals: 'Beceri onayı', exos_analysis: 'Analiz', breathwork_logs: 'Nefes çalışması', circadian_checkins: 'Sirkadiyen kontrol',
};
const tableOf = (url: string) => url.split('/rest/v1/')[1]?.split('?')[0] ?? '';
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const isNetErr = (e: { message?: string } | null | undefined) =>
  !!e && (/failed to fetch|network ?error|network request failed|load failed|fetch failed|timeout/i.test(e.message ?? '')
    || (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.onLine === false));

const setStatus = (online: boolean, cachedAt?: string) => {
  const c = online ? null : cachedAt ?? state.cachedAt;
  if (state.online !== online || state.cachedAt !== c) { state = { ...state, online, cachedAt: c }; emit(); }
  if (online && state.ops.length) flush();
};

setNetHooks({
  base: SUPABASE_URL,
  status: setStatus,
  enqueue: async (op) => {
    await load();
    state = { ...state, ops: [...state.ops, { id: newId(), at: new Date().toISOString(), label: LABELS[tableOf(op.url)] ?? 'Kayıt', ...op }] };
    persist(); emit();
  },
});

/** Kaydı gönder; ağ yoksa kendiliğinden kuyruğa alınır. queued=true ise kayıt cihazda bekliyor demektir. */
export async function write(table: string, kind: OldOp['kind'], rows: Record<string, unknown>[], opts: { onConflict?: string; label: string }) {
  await load();
  const before = state.ops.length;
  const t = supabase.from(table);
  const { error } = kind === 'upsert' ? await t.upsert(rows, { onConflict: opts.onConflict }) : await t.insert(rows);
  return { error, queued: !error && state.ops.length > before };
}

async function send(op: Op, token: string) {
  if ('method' in op) {
    const headers: Record<string, string> = { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
    if (op.prefer) headers.Prefer = op.prefer;
    try {
      const r = await fetch(op.url, { method: op.method, headers, body: op.body ?? undefined });
      if (r.ok) return null;
      const j = await r.json().catch(() => ({}));
      return { message: (j as { message?: string }).message ?? `HTTP ${r.status}`, net: false };
    } catch (e) { return { message: String((e as Error).message), net: true }; }
  }
  const t = supabase.from(op.table);
  const { error } = op.kind === 'upsert' ? await t.upsert(op.rows, { onConflict: op.onConflict }) : await t.insert(op.rows);
  return error ? { message: error.message, net: isNetErr(error) } : null;
}

let flushing = false;
export async function flush() {
  if (flushing) return;
  flushing = true; // ilk beklemeden önce: aynı anda iki tetikleme kaydı iki kez göndermesin
  try {
    await load();
    if (!state.ops.length) return;
    const { data } = await supabase.auth.getSession();
    const uid = data.session?.user.id, token = data.session?.access_token;
    if (!uid || !token) return;
    for (const op of [...state.ops]) {
      if (op.uid !== uid) continue;
      const err = await send(op, token);
      if (err?.net) { setStatus(false); break; }
      state = { ...state, online: true, cachedAt: null, ops: state.ops.filter((x) => x.id !== op.id), failed: err ? [...state.failed, { label: op.label, msg: err.message }] : state.failed };
      persist(); emit();
    }
  } finally { flushing = false; }
}

export const clearFailed = () => { state = { ...state, failed: [] }; emit(); };
export const pendingCount = () => state.ops.length;

let started = false;
export function startOfflineSync() {
  if (started) return;
  started = true;
  load().then(flush);
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.addEventListener('online', () => { setStatus(true); flush(); });
    window.addEventListener('offline', () => setStatus(false));
  }
  AppState.addEventListener('change', (s) => { if (s === 'active') flush(); });
  setInterval(() => { if (state.ops.length) flush(); }, 30000);
}

export function subscribe(f: (s: State) => void) {
  subs.add(f); f(state);
  return () => { subs.delete(f); };
}
