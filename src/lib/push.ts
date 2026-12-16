// Web anlık bildirim aboneliği. Android/masaüstü tarayıcılarda çalışır; iPhone'da yalnız ana ekrana eklenmiş uygulamada (iOS 16.4+).
import Constants from 'expo-constants';
import { Platform } from 'react-native';

import { supabase } from '@/lib/supabase';

const VAPID_PUBLIC = 'BGqhsC-tYb3i13V5cSXwoJ7rRt_altpJVD2L2V9CWRG22aWDZoxjYijxcKiwez9sOQuUGbeR7EVkaNBoPGS4zQ8';
const base = () => String((Constants.expoConfig?.experiments as { baseUrl?: string } | undefined)?.baseUrl ?? '').replace(/\/$/, '');

export type PushState = 'yok' | 'ios-ekle' | 'kapali' | 'acik' | 'engelli';

export function pushSupported() {
  return Platform.OS === 'web' && typeof window !== 'undefined' && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

function isIosBrowser() {
  if (typeof navigator === 'undefined') return false;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone;
  return ios && !standalone;
}

async function reg() {
  return navigator.serviceWorker.register(`${base()}/sw.js`, { scope: `${base()}/` });
}

export async function pushState(): Promise<PushState> {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return 'yok';
  if (!pushSupported()) return isIosBrowser() ? 'ios-ekle' : 'yok';
  if (Notification.permission === 'denied') return 'engelli';
  const r = await navigator.serviceWorker.getRegistration(`${base()}/`);
  const sub = await r?.pushManager.getSubscription();
  return sub && Notification.permission === 'granted' ? 'acik' : 'kapali';
}

const b64 = (s: string) => {
  const p = '='.repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
};

export async function enablePush(): Promise<string | null> {
  if (!pushSupported()) return 'Bu tarayıcı bildirim desteklemiyor.';
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') return 'Bildirim izni verilmedi. Tarayıcı ayarlarından izin verebilirsin.';
  const r = await reg();
  await navigator.serviceWorker.ready;
  const sub = (await r.pushManager.getSubscription()) ?? (await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID_PUBLIC) }));
  const j = sub.toJSON();
  const { error } = await supabase.from('push_subscriptions')
    .upsert({ endpoint: sub.endpoint, p256dh: j.keys?.p256dh, auth: j.keys?.auth }, { onConflict: 'endpoint' });
  return error ? 'Abonelik kaydedilemedi: ' + error.message : null;
}

export async function disablePush() {
  const r = await navigator.serviceWorker.getRegistration(`${base()}/`);
  const sub = await r?.pushManager.getSubscription();
  if (!sub) return;
  await supabase.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
  await sub.unsubscribe();
}
