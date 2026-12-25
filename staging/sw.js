// AKM servis çalışanı:
// 1) Uygulama dosyalarını saklar; internet yokken de uygulama açılır (sayfa: önce ağ, yoksa kayıtlı kopya; dosyalar: önce kayıtlı kopya).
// 2) Gelen bildirimi gösterir, dokununca uygulamayı ilgili sayfada açar.
// Veriler burada değil, uygulamanın içinde (src/lib/netcache.ts) kullanıcıya göre saklanır.
const VERSION = '58449bcc884d'; // yayında derleme kimliğiyle değişir (tools/add-pwa.py)
// Test sürümü canlının alt klasöründedir (…/staging/). İki sürüm birbirinin dosyalarına dokunmaz.
const TEST = self.registration.scope + 'staging/';
const PREFIX = self.registration.scope.endsWith('/staging/') ? 'akm-test-kabuk-' : 'akm-kabuk-';
const SHELL = PREFIX + VERSION;

self.addEventListener('install', (e) => {
  self.skipWaiting();
  const base = self.registration.scope;
  e.waitUntil(caches.open(SHELL).then(async (c) => {
    // Derlemedeki tüm dosyalar (add-pwa.py yazar); yoksa yalnız giriş sayfası
    let list = [];
    try { list = await (await fetch(base + 'precache.json', { cache: 'no-store' })).json(); } catch { /* geliştirme */ }
    await Promise.all(['', ...list].map((u) => c.add(new Request(base + u, { cache: 'reload' })).catch(() => {})));
  }));
});
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== SHELL) await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin) return; // Supabase vb. burada saklanmaz
  if (r.url.startsWith(TEST)) return; // test sürümünü canlının servis çalışanı saklamasın
  if (url.pathname.endsWith('.mp4')) return; // video parça parça istenir; tarayıcı kendisi yönetsin (iPhone için şart)
  if (r.mode === 'navigate') {
    // Sayfa: önce ağ (güncel sürüm), internet yoksa kayıtlı giriş sayfası
    e.respondWith(fetch(r).then((res) => {
      if (res.ok) { const cp = res.clone(); caches.open(SHELL).then((c) => c.put(self.registration.scope, cp)); }
      return res;
    }).catch(async () => (await (await caches.open(SHELL)).match(self.registration.scope)) || Response.error()));
    return;
  }
  // Dosyalar (js, yazı tipi, görsel): adları içeriğe göre değiştiği için önce kayıtlı kopya
  e.respondWith(caches.open(SHELL).then((c) => c.match(r)).then((hit) => hit || fetch(r).then((res) => {
    if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(SHELL).then((c) => c.put(r, cp)); }
    return res;
  })));
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  const base = self.registration.scope;
  e.waitUntil(self.registration.showNotification(d.title || 'AKM Performans', {
    body: d.body || '',
    icon: base + 'icons/icon-192.png',
    badge: base + 'icons/icon-192.png',
    data: { url: base + String(d.url || '').replace(/^\//, '') },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) {
      if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.navigate(url); return c.focus(); }
    }
    return self.clients.openWindow(url);
  }));
});
