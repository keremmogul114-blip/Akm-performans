// Masaüstü / ana ekran uygulaması: servis çalışanı kaydı, "Yükle" istemi ve çevrimdışı hazırlık.
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { ad } from '@/lib/ortam';

export const webBase = () => String((Constants.expoConfig?.experiments as { baseUrl?: string } | undefined)?.baseUrl ?? '').replace(/\/$/, '');
const isWeb = Platform.OS === 'web' && typeof window !== 'undefined';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
let deferred: InstallEvent | null = null;
const listeners = new Set<() => void>();

let fresh = false;
const updateSubs = new Set<() => void>();
export const updateReady = () => fresh;
export const onUpdate = (f: () => void) => { updateSubs.add(f); return () => { updateSubs.delete(f); }; };

export function startPwa() {
  if (!isWeb) return;
  if ('serviceWorker' in navigator && location.hostname !== 'localhost') {
    navigator.serviceWorker.register(`${webBase()}/sw.js`, { scope: `${webBase()}/` }).then((reg) => {
      // Uzun süre açık kalan sayfa eski sürümde kalmasın: öne gelince yeni sürüm aranır, bulununca "Yenile" uyarısı çıkar
      document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
      setInterval(() => reg.update().catch(() => {}), 600000);
    }).catch(() => {});
    let had = !!navigator.serviceWorker.controller; // ilk kurulum güncelleme sayılmaz
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) { fresh = true; updateSubs.forEach((f) => f()); } had = true; });
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as InstallEvent; listeners.forEach((f) => f()); });
  window.addEventListener('appinstalled', () => { deferred = null; listeners.forEach((f) => f()); });
  // Tarayıcı yer açarken bu sitenin verilerini silmesin
  navigator.storage?.persist?.().catch(() => {});
}

export const installed = () => isWeb && (window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true);
export const canInstall = () => !!deferred;
export const onInstallChange = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export async function install() {
  if (!deferred) return false;
  await deferred.prompt();
  const { outcome } = await deferred.userChoice;
  deferred = null; listeners.forEach((f) => f());
  return outcome === 'accepted';
}

export async function storageInfo() {
  if (!isWeb || !navigator.storage?.estimate) return null;
  const [e, p] = await Promise.all([navigator.storage.estimate(), navigator.storage.persisted?.() ?? Promise.resolve(false)]);
  return { usedMb: (e.usage ?? 0) / 1048576, persisted: p };
}

// Sayfaları görünmez bir çerçevede sırayla açar; her sayfanın verisi bu sırada cihaza kaydedilir.
export async function prewarm(paths: string[], onStep: (i: number, path: string) => void, stop: () => boolean, waitMs = 3500) {
  if (!isWeb) return 0;
  const modeKey = ad('akm-mode'), mode = localStorage.getItem(modeKey);
  const f = document.createElement('iframe');
  f.setAttribute('aria-hidden', 'true');
  f.style.cssText = 'position:fixed;left:-10000px;top:0;width:1280px;height:900px;border:0;visibility:hidden';
  document.body.appendChild(f);
  let done = 0;
  try {
    for (let i = 0; i < paths.length && !stop(); i++) {
      onStep(i, paths[i]);
      await new Promise<void>((res) => {
        const t = setTimeout(res, waitMs + 4000);
        f.onload = () => setTimeout(() => { clearTimeout(t); res(); }, waitMs);
        f.src = `${webBase()}${paths[i]}`;
      });
      done++;
    }
  } finally {
    f.remove();
    if (mode != null) localStorage.setItem(modeKey, mode); // çerçevedeki sayfa geçişleri çalışma alanını değiştirmesin
  }
  return done;
}
