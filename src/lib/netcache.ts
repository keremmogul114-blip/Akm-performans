// Supabase istekleri için ara katman (createClient'a fetch olarak verilir).
// Okuma (GET/HEAD): başarılı cevap kullanıcıya özel olarak saklanır; internet yoksa son kayıtlı cevap döner.
// Yazma: internet yoksa, sunucu geçici hata verirse (5xx, 429) ya da oturum düştüyse (401) istek kuyruğa alınır
// (src/lib/offline.ts) ve başarılı sayılır; sonucu beklenen yazmalar (dönen satırı kullananlar) ve sunucu işlemleri
// (rpc; sporcu onayı hariç) kuyruğa alınmaz, hata döner.
// Yeni kayıtlar (insert) işlem numarasıyla insert_once fonksiyonuna gider: cevap kaybolup yeniden gönderilse de tek kez yazılır.
// Kayıtlar yalnız web'de tutulur (Cache API). Çıkış yapınca silinir.
import { Platform } from 'react-native';

import { ad } from '@/lib/ortam';

const CACHE = ad('akm-veri-v1');
const web = Platform.OS === 'web' && typeof window !== 'undefined' && typeof caches !== 'undefined';
/** Neden beklediği: ag = internet yok, sunucu = geçici sunucu hatası, oturum = yeniden giriş gerekli */
export type Why = 'ag' | 'sunucu' | 'oturum';
export type Raw = { uid: string; method: string; url: string; body: string | null; prefer: string | null; op: string };
type Hooks = {
  base: string;
  enqueue: (op: Raw, why: Why | null) => Promise<void>;
  /** Bekleyen kayıt varsa yenisi de sıraya girmeli: eski kayıt sonradan yenisinin üstüne yazmasın, seansın setleri seanstan önce gitmesin */
  waiting: (uid: string) => Promise<boolean>;
  status: (online: boolean, cachedAt?: string) => void;
};
let hooks: Hooks | null = null;
export const setNetHooks = (h: Hooks) => { hooks = h; };

const subOf = (auth: string | null) => {
  const t = auth?.replace(/^Bearer\s+/i, '').split('.')[1];
  if (!t) return null;
  try { return (JSON.parse(atob(t.replace(/-/g, '+').replace(/_/g, '/'))) as { sub?: string }).sub ?? null; } catch { return null; }
};
const isNet = (e: unknown) => e instanceof TypeError || /fetch|network/i.test(String((e as Error)?.message ?? ''));
// İstek takılırsa sonsuza dek beklemesin: okumada süre dolunca kayıtlı kopya döner, yazmada hata gösterilir.
class Timeout extends TypeError { constructor() { super('Failed to fetch (zaman aşımı)'); } }
export const timed = async (input: RequestInfo | URL, init: RequestInit | undefined, ms: number) => {
  const ac = new AbortController();
  const outer = init?.signal;
  if (outer) { if (outer.aborted) ac.abort(); else outer.addEventListener('abort', () => ac.abort(), { once: true }); }
  let late = false;
  const t = setTimeout(() => { late = true; ac.abort(); }, ms);
  try { return await fetch(input, { ...(init ?? {}), signal: ac.signal }); } catch (e) {
    if (late) throw new Timeout();
    throw e;
  } finally { clearTimeout(t); }
};
const keyOf = (method: string, url: string, uid: string, h: Headers) =>
  `https://akm-veri.local/${encodeURIComponent([uid, method, url, h.get('prefer') ?? '', h.get('range') ?? '', h.get('accept') ?? ''].join('|'))}`;

export const netFetch: typeof fetch = async (input, init) => {
  const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const method = (init?.method ?? (typeof input === 'object' && 'method' in input ? input.method : 'GET')).toUpperCase();
  const h = new Headers(init?.headers ?? (typeof input === 'object' && 'headers' in input ? input.headers : undefined));
  const rest = !!hooks && url.startsWith(hooks.base + '/rest/v1/');
  const authUser = !!hooks && url.startsWith(hooks.base + '/auth/v1/user') && method === 'GET';
  if (!rest && !authUser) return fetch(input, init);
  const uid = subOf(h.get('authorization')) ?? 'anon';

  if (method === 'GET' || method === 'HEAD') {
    if (!web) return fetch(input, init);
    const key = keyOf(method, url, uid, h);
    const fromCache = async (err: unknown) => {
      const hit = await (await caches.open(CACHE)).match(key);
      if (!hit) throw err;
      hooks?.status(false, hit.headers.get('x-akm-at') ?? undefined);
      return hit;
    };
    let res: Response;
    try { res = await timed(input, init, 20000); } catch (e) {
      if ((e as Error)?.name === 'AbortError') throw e;
      return fromCache(e);
    }
    if (res.ok) {
      hooks?.status(true);
      const body = method === 'HEAD' ? null : await res.clone().blob();
      const hs = new Headers(res.headers); hs.set('x-akm-at', new Date().toISOString());
      caches.open(CACHE).then((c) => c.put(key, new Response(body, { status: res.status, statusText: res.statusText, headers: hs }))).catch(() => {});
    }
    return res;
  }

  // Yazma
  const prefer = h.get('prefer');
  // Sporcu onayı tekrar çalışsa da aynı sonucu verir; kuyruğa alınabilen tek sunucu işlemi odur
  const queueable = rest && (!url.includes('/rest/v1/rpc/') || url.endsWith('/rpc/approve_athlete')) && !(prefer ?? '').includes('return=representation') && uid !== 'anon'
    && (init?.body == null || typeof init.body === 'string');
  if (!queueable) return timed(input, init, 30000);
  const op: Raw = { uid, method, url, body: (init?.body as string | null | undefined) ?? null, prefer, op: newOp() };
  const queue = async (why: Why | null) => {
    await hooks!.enqueue(op, why); // cihaza yazılamazsa hata verir; "kaydedildi" denmez
    return new Response(null, { status: method === 'POST' ? 201 : 204 });
  };
  if (await hooks!.waiting(uid)) return queue(null);
  let res: Response;
  try { res = await sendRaw(op, h, 30000, init?.signal); } catch (e) {
    if (isNet(e)) return queue('ag'); // zaman aşımı dahil: yeniden gönderim iki kez yazmaz
    throw e;
  }
  const why = holdFor(res.status);
  return why ? queue(why) : res;
};

/** Bu cevapta kayıt silinmemeli, beklemeli */
export const holdFor = (status: number): Why | null => (status === 401 ? 'oturum' : status >= 500 || status === 429 || status === 408 ? 'sunucu' : null);

export const newOp = (): string => globalThis.crypto?.randomUUID?.() ?? 'xxxxxxxx-xxxx-4xxx-8xxx-xxxxxxxxxxxx'.replace(/x/g, () => Math.floor(Math.random() * 16).toString(16));
export const tableOf = (url: string) => url.split('/rest/v1/')[1]?.split('?')[0] ?? '';

/** Düz ekleme: işlem numarasıyla tek kez yazılabilen kayıt */
export const isPlainInsert = (op: { method: string; url: string; body: string | null; prefer: string | null }) =>
  op.method === 'POST' && !tableOf(op.url).startsWith('rpc/') && !/[?&]on_conflict=/.test(op.url) && !(op.prefer ?? '').includes('resolution=') && !!op.body;

/** İsteği gönderir. Düz ekleme (insert) ise insert_once ile, işlem numarasına bağlı olarak gönderilir. */
export async function sendRaw(op: Omit<Raw, 'uid'>, headers: Headers, ms: number, signal?: AbortSignal | null): Promise<Response> {
  const direct = () => timed(op.url, { method: op.method, headers, body: op.body ?? undefined, signal }, ms);
  const table = tableOf(op.url);
  if (!isPlainInsert(op)) return direct();
  const rows: unknown = JSON.parse(op.body!);
  const hs = new Headers(headers); hs.delete('prefer');
  const res = await timed(`${op.url.split('/rest/v1/')[0]}/rest/v1/rpc/insert_once`, {
    method: 'POST', headers: hs, signal, body: JSON.stringify({ p_op: op.op, p_table: table, p_rows: Array.isArray(rows) ? rows : [rows] }),
  }, ms);
  if (res.ok) return new Response(null, { status: 201 });
  // Fonksiyon sunucuda yoksa (0034 geri alındıysa) eski yol
  if (res.status === 404 && (await res.clone().text()).includes('PGRST202')) return direct();
  return res;
}

export async function clearDataCache() {
  if (web) await caches.delete(CACHE).catch(() => {});
}

export async function cacheSize() {
  if (!web) return null;
  try { return (await (await caches.open(CACHE)).keys()).length; } catch { return null; }
}
