// İnternetsiz kayıt kuyruğu: bağlantı yokken yapılan kayıtlar cihazda bekler, bağlantı gelince sırayla gönderilir.
// Yalnız ağ hatalarında kuyruğa alınır; sunucu reddederse (yetki, geçersiz değer) kullanıcıya hemen hata döner.
// Kuyruk hesaba bağlıdır: başka hesapla giriş yapılırsa o hesabın kayıtları gönderilmez.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

type Op = { id: string; uid: string; table: string; kind: 'insert' | 'upsert'; rows: Record<string, unknown>[]; onConflict?: string; label: string; at: string };
type State = { ops: Op[]; failed: { label: string; msg: string }[]; online: boolean };

const KEY = 'akm-offline-queue';
let state: State = { ops: [], failed: [], online: true };
let loaded: Promise<void> | null = null;
const subs = new Set<(s: State) => void>();
const emit = () => subs.forEach((f) => f(state));
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(state.ops)).catch(() => {});
const load = () => (loaded ??= AsyncStorage.getItem(KEY).then((v) => { try { state = { ...state, ops: v ? JSON.parse(v) : [] }; } catch { /* bozuk kayıt */ } emit(); }).catch(() => {}));

export const isNetErr = (e: { message?: string } | null | undefined) =>
  !!e && (/failed to fetch|network ?error|network request failed|load failed|fetch failed|timeout/i.test(e.message ?? '')
    || (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.onLine === false));

async function send(op: Pick<Op, 'table' | 'kind' | 'rows' | 'onConflict'>) {
  const t = supabase.from(op.table);
  const { error } = op.kind === 'upsert' ? await t.upsert(op.rows, { onConflict: op.onConflict }) : await t.insert(op.rows);
  return error;
}

/** Kaydı gönder; ağ yoksa kuyruğa al. queued=true ise kayıt cihazda bekliyor demektir. */
export async function write(table: string, kind: Op['kind'], rows: Record<string, unknown>[], opts: { onConflict?: string; label: string }) {
  const error = await send({ table, kind, rows, onConflict: opts.onConflict });
  if (!error) { setOnline(true); return { error: null, queued: false }; }
  if (!isNetErr(error)) return { error, queued: false };
  const { data } = await supabase.auth.getSession();
  const uid = data.session?.user.id;
  if (!uid) return { error, queued: false };
  await load();
  state = { ...state, online: false, ops: [...state.ops, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, uid, table, kind, rows, onConflict: opts.onConflict, label: opts.label, at: new Date().toISOString() }] };
  persist(); emit();
  return { error: null, queued: true };
}

const setOnline = (v: boolean) => { if (state.online !== v) { state = { ...state, online: v }; emit(); } };

let flushing = false;
export async function flush() {
  if (flushing) return;
  await load();
  if (!state.ops.length) return;
  flushing = true;
  try {
    const { data } = await supabase.auth.getSession();
    const uid = data.session?.user.id;
    for (const op of [...state.ops]) {
      if (op.uid !== uid) continue;
      const error = await send(op);
      if (error && isNetErr(error)) { setOnline(false); break; }
      state = { ...state, online: true, ops: state.ops.filter((x) => x.id !== op.id), failed: error ? [...state.failed, { label: op.label, msg: error.message }] : state.failed };
      persist(); emit();
    }
  } finally { flushing = false; }
}

export const clearFailed = () => { state = { ...state, failed: [] }; emit(); };

let started = false;
export function startOfflineSync() {
  if (started) return;
  started = true;
  load().then(flush);
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    window.addEventListener('online', () => { setOnline(true); flush(); });
    window.addEventListener('offline', () => setOnline(false));
  }
  AppState.addEventListener('change', (s) => { if (s === 'active') flush(); });
  setInterval(() => { if (state.ops.length) flush(); }, 30000);
}

export function subscribe(f: (s: State) => void) {
  subs.add(f); f(state);
  return () => { subs.delete(f); };
}
