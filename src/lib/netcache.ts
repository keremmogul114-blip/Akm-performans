// Supabase istekleri için ara katman (createClient'a fetch olarak verilir).
// Okuma (GET/HEAD): başarılı cevap kullanıcıya özel olarak saklanır; internet yoksa son kayıtlı cevap döner.
// Yazma: internet yoksa istek kuyruğa alınır (src/lib/offline.ts) ve başarılı sayılır; sonucu beklenen
// yazmalar (dönen satırı kullananlar) ve sunucu işlemleri (rpc; sporcu onayı hariç) kuyruğa alınmaz, hata döner.
// Kayıtlar yalnız web'de tutulur (Cache API). Çıkış yapınca silinir.
import { Platform } from 'react-native';

const CACHE = 'akm-veri-v1';
const web = Platform.OS === 'web' && typeof window !== 'undefined' && typeof caches !== 'undefined';
type Hooks = {
  base: string;
  enqueue: (op: { uid: string; method: string; url: string; body: string | null; prefer: string | null }) => Promise<void>;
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
const timed = async (input: RequestInfo | URL, init: RequestInit | undefined, ms: number) => {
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
  const queueable = rest && (!url.includes('/rest/v1/rpc/') || url.endsWith('/rpc/approve_athlete')) && !(prefer ?? '').includes('return=representation') && uid !== 'anon';
  const queue = async () => {
    const body = typeof init?.body === 'string' ? init.body : init?.body == null ? null : String(init.body);
    await hooks!.enqueue({ uid, method, url, body, prefer });
    hooks!.status(false);
    return new Response(null, { status: method === 'POST' ? 201 : 204 });
  };
  try { return await timed(input, init, 30000); } catch (e) {
    if (queueable && isNet(e) && !(e instanceof Timeout)) return queue(); // zaman aşımında sunucuya ulaşmış olabilir: iki kez yazmasın
    throw e;
  }
};

export async function clearDataCache() {
  if (web) await caches.delete(CACHE).catch(() => {});
}

export async function cacheSize() {
  if (!web) return null;
  try { return (await (await caches.open(CACHE)).keys()).length; } catch { return null; }
}
