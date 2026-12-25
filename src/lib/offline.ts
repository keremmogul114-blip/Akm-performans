// Kayıt kuyruğu: internet yokken, sunucu geçici hata verdiğinde ya da oturum düştüğünde yapılan kayıtlar cihazda bekler ve sırayla gönderilir.
// Kuyruğa alma src/lib/netcache.ts içinde, tüm Supabase yazmaları için kendiliğinden olur.
// Hiçbir kayıt kendiliğinden silinmez: sunucunun kabul etmediği kayıt "gönderilemedi" olarak içeriğiyle birlikte saklanır;
// kullanıcı yeniden dener ya da kendisi siler. Kuyruk hesaba bağlıdır: başka hesapla girilirse o hesabın kayıtları gönderilmez.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';

import { holdFor, newOp, Raw, sendRaw, setNetHooks, tableOf, Why } from '@/lib/netcache';
import { supabase, SUPABASE_KEY, SUPABASE_URL } from '@/lib/supabase';

/** tries: sunucu hatasıyla dönen deneme sayısı · err: sunucunun kabul etmeme nedeni (doluysa kendiliğinden yeniden gönderilmez) */
export type Op = Raw & { id: string; label: string; at: string; tries?: number; err?: string };
type State = { ops: Op[]; failed: Op[]; online: boolean; why: Why | null; cachedAt: string | null; sending: boolean };

const KEY = 'akm-offline-queue';
const MAX_500 = 4;             // aynı kayıt 4 kez 500 alırsa sorun kayıttadır: arkadakiler beklemesin diye ayrılır (silinmez)
const WAIT = [15, 30, 60, 120, 300, 600]; // saniye: denemeler arası bekleme
const web = Platform.OS === 'web' && typeof window !== 'undefined';

let all: Op[] = [];
let uidNow: string | null = null;
let state: State = { ops: [], failed: [], online: true, why: null, cachedAt: null, sending: false };
const subs = new Set<(s: State) => void>();
const set = (p: Partial<State> = {}) => {
  // Şerit yalnız giriş yapan hesabın kayıtlarını gösterir
  const mine = all.filter((o) => !uidNow || o.uid === uidNow);
  state = { ...state, ...p, ops: mine.filter((o) => !o.err), failed: mine.filter((o) => o.err) };
  subs.forEach((f) => f(state));
};

const LABELS: Record<string, string> = {
  attendance: 'Yoklama', test_results: 'Test sonuçları', measurement_notes: 'Ölçüm notları', wellness: 'Günlük durum', fit_logs: 'Salon programı kaydı',
  health_logs: 'Sağlık ölçümü', club_logs: 'Kulüp antrenmanı', program_done: 'Program', program_complete: 'Program', messages: 'Mesaj',
  appointments: 'Randevu', payments: 'Ödeme', packages: 'Paket', programs: 'Program', cmj_checks: 'Sıçrama testi', injuries: 'Sakatlık',
  matches: 'Maç', cycle_days: 'Haftalık döngü', fit_plans: 'Salon programı', season_phases: 'Sezon planı', exercises: 'Hareket',
  'rpc/approve_athlete': 'Sporcu onayı', coach_reviews: 'Değerlendirildi işareti', coach_notes: 'Antrenör notu', fit_templates: 'Salon şablonu',
  exos_assessments: '3P değerlendirme', exos_skill_approvals: 'Beceri onayı', exos_analysis: 'Analiz', breathwork_logs: 'Nefes çalışması', circadian_checkins: 'Sirkadiyen kontrol',
  body_comp: 'Vücut analizi', train_sessions: 'Antrenman günlüğü', train_blocks: 'Antrenman günlüğü', train_sets: 'Antrenman günlüğü', message_reads: 'Okundu bilgisi', profiles: 'Profil',
};

// Eski sürümlerin kayıtları (table/kind/rows ya da işlem numarasız ham istek) yeni biçime çevrilir
type Old = Partial<Op> & { table?: string; kind?: 'insert' | 'upsert'; rows?: unknown[]; onConflict?: string };
function upgrade(o: Old): Op {
  const base = { id: o.id ?? newOp(), uid: o.uid ?? '', label: o.label ?? 'Kayıt', at: o.at ?? new Date().toISOString(), op: o.op ?? newOp(), tries: o.tries, err: o.err };
  if (o.url) return { ...base, method: o.method ?? 'POST', url: o.url, body: o.body ?? null, prefer: o.prefer ?? null };
  const up = o.kind === 'upsert';
  return { ...base, method: 'POST', url: `${SUPABASE_URL}/rest/v1/${o.table}${up && o.onConflict ? `?on_conflict=${encodeURIComponent(o.onConflict)}` : ''}`,
    body: JSON.stringify(o.rows ?? []), prefer: up ? 'resolution=merge-duplicates' : null };
}
async function read(): Promise<Op[]> {
  const v = await AsyncStorage.getItem(KEY);
  if (!v) return [];
  try {
    const list = (JSON.parse(v) as Old[]).map(upgrade);
    // Numarasız eski kayıt: numara gönderimden önce kalıcı olmalı
    if (!v.includes('"op":')) await AsyncStorage.setItem(KEY, JSON.stringify(list));
    return list;
  } catch {
    await AsyncStorage.setItem(`${KEY}-bozuk`, v).catch(() => {}); // okunamayan kuyruk silinmez, kenara alınır
    return [];
  }
}

// Tek yazar: değişiklikler sırayla ve depodaki son hâlin üstüne yapılır. Web'de ikinci sekme de aynı kilidi bekler.
type Locks = { request: <T>(name: string, o: { ifAvailable?: boolean }, f: (l: unknown) => Promise<T>) => Promise<T> };
const locks = web ? (navigator as unknown as { locks?: Locks }).locks : undefined;
let chain: Promise<unknown> = Promise.resolve();
function mutate(f: (ops: Op[]) => Op[]): Promise<void> {
  const run = async () => {
    const next = f(await read());
    await AsyncStorage.setItem(KEY, JSON.stringify(next));
    all = next; set();
  };
  const p = chain.then(() => (locks ? locks.request('akm-kuyruk', {}, run) : run()));
  chain = p.catch(() => {});
  return p;
}
let loaded: Promise<void> | null = null;
const load = () => (loaded ??= chain.then(read).then((l) => { all = l; set(); }).catch(() => {}));
const patch = (id: string, p: Partial<Op>) => mutate((l) => l.map((o) => (o.id === id ? { ...o, ...p } : o)));

export const isNetErr = (e: { message?: string } | null | undefined) =>
  !!e && (/failed to fetch|network ?error|network request failed|load failed|fetch failed|timeout/i.test(e.message ?? '')
    || (web && navigator.onLine === false));

const setStatus = (online: boolean, cachedAt?: string) => {
  const back = online && !state.online;
  const c = online ? null : cachedAt ?? state.cachedAt;
  if (state.online !== online || state.cachedAt !== c) set({ online, cachedAt: c, why: online && state.why === 'ag' ? null : state.why });
  if (online && state.ops.length) flush(back);
};

let queued = 0; // bu oturumda kuyruğa giren kayıt sayısı
setNetHooks({
  base: SUPABASE_URL,
  status: setStatus,
  waiting: async (uid) => { await load(); return all.some((o) => o.uid === uid && !o.err); },
  enqueue: async (op, why) => {
    await load();
    uidNow ??= op.uid;
    try { await mutate((l) => [...l, { ...op, id: newOp(), at: new Date().toISOString(), label: LABELS[tableOf(op.url)] ?? 'Kayıt' }]); } catch {
      throw new TypeError('Cihaz hafızası dolu, kayıt saklanamadı (fetch)');
    }
    queued++;
    if (why === 'ag') setStatus(false);
    if (why) { set({ why }); later(); } else flush(true);
  },
});

/** Kaydı gönder; gönderilemezse kendiliğinden kuyruğa alınır. queued=true ise kayıt cihazda bekliyor demektir. */
export async function write(table: string, kind: 'insert' | 'upsert', rows: Record<string, unknown>[], opts: { onConflict?: string; label: string }) {
  await load();
  const before = queued;
  const t = supabase.from(table);
  const { error } = kind === 'upsert' ? await t.upsert(rows, { onConflict: opts.onConflict }) : await t.insert(rows);
  return { error, queued: !error && queued > before };
}

let step = 0, nextAt = 0;
const later = () => { nextAt = Date.now() + WAIT[Math.min(step++, WAIT.length - 1)] * 1000; };

let flushing = false;
/** Bekleyenleri sırayla gönderir. force: bekleme süresini atla ("Şimdi dene") */
export async function flush(force = false) {
  if (flushing || (!force && Date.now() < nextAt)) return;
  flushing = true; // ilk beklemeden önce: aynı anda iki tetikleme kaydı iki kez göndermesin
  try {
    await load();
    // Başka sekme gönderiyorsa bırak o bitirsin
    if (locks) await locks.request('akm-gonderim', { ifAvailable: true }, async (l) => { if (l) await sendAll(); });
    else await sendAll();
  } catch { later(); } finally { flushing = false; set({ sending: false }); }
}

async function sendAll() {
  const session = async () => (await supabase.auth.getSession()).data.session;
  let s = await session();
  uidNow = s?.user.id ?? null;
  await chain; all = await read(); set(); // diğer sekmede gönderilmiş olabilir
  if (!all.some((o) => !o.err)) return;
  if (!s) return set({ why: 'oturum' });
  let refreshed = false;
  set({ sending: true });
  for (;;) {
    const op = all.find((o) => o.uid === s!.user.id && !o.err);
    if (!op) break;
    const h = new Headers({ apikey: SUPABASE_KEY, Authorization: `Bearer ${s.access_token}`, 'Content-Type': 'application/json' });
    if (op.prefer) h.set('Prefer', op.prefer);
    let res: Response;
    try { res = await sendRaw(op, h, 30000); } catch { setStatus(false); set({ why: 'ag' }); return later(); }
    if (res.ok) { await mutate((l) => l.filter((o) => o.id !== op.id)); step = 0; nextAt = 0; set({ online: true, cachedAt: null, why: null }); continue; }
    const why = holdFor(res.status);
    if (why === 'oturum') {
      // Süresi dolmuş oturumu bir kez yenile; olmazsa kayıt bekler, giriş yapılınca gönderilir
      if (!refreshed) { refreshed = true; const r = await supabase.auth.refreshSession().catch(() => null); if (r?.data.session) { s = r.data.session; continue; } }
      set({ online: true, cachedAt: null, why }); return later();
    }
    const msg = ((await res.json().catch(() => ({}))) as { message?: string }).message || `HTTP ${res.status}`;
    if (why === 'sunucu') {
      const tries = (op.tries ?? 0) + (res.status === 500 ? 1 : 0);
      if (tries < MAX_500) { await patch(op.id, { tries }); set({ online: true, cachedAt: null, why }); return later(); }
    }
    await patch(op.id, { err: msg, tries: 0 }); // kabul edilmedi: içerik cihazda kalır
  }
}

/** Kabul edilmeyen kayıtları yeniden sıraya koy (id verilmezse hepsi) */
export async function retryFailed(id?: string) {
  await mutate((l) => l.map((o) => (o.err && (id ? o.id === id : o.uid === uidNow) ? { ...o, err: undefined, tries: 0 } : o)));
  await flush(true);
}
/** Kullanıcı kabul edilmeyen kaydı kendisi siler; bekleyen kayıt silinmez */
export const removeFailed = (id: string) => mutate((l) => l.filter((o) => o.id !== id || !o.err));
export const pendingCount = () => state.ops.length;

let started = false;
export function startOfflineSync() {
  if (started) return;
  started = true;
  load().then(() => flush(true));
  if (web) {
    window.addEventListener('online', () => { setStatus(true); flush(true); });
    window.addEventListener('offline', () => setStatus(false));
    window.addEventListener('storage', (e) => { if (e.key?.endsWith(KEY)) read().then((l) => { all = l; set(); }).catch(() => {}); });
  }
  // Yeniden giriş yapılınca bekleyenler gider
  supabase.auth.onAuthStateChange((e, s) => {
    uidNow = s?.user.id ?? null; set();
    if (e === 'SIGNED_IN' || e === 'TOKEN_REFRESHED') setTimeout(() => flush(true), 0);
  });
  AppState.addEventListener('change', (s) => { if (s === 'active') flush(); });
  setInterval(() => { if (state.ops.length) flush(); }, 15000);
}

export function subscribe(f: (s: State) => void) {
  subs.add(f); f(state);
  return () => { subs.delete(f); };
}
