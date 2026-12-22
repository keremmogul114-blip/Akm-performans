// Supabase bağlantısı. Bu anahtar herkese açık (publishable); verileri veritabanındaki kurallar korur.
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { netFetch } from '@/lib/netcache';

export const SUPABASE_URL = 'https://dnormylfnhyefgbtouwx.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_P9eW1weaBCp-TKlI-eNqFA_ol2x_TNH';

// Oturum kaydı: cihaz hafızası + bellekteki kopya. Bazı tarayıcılarda (Safari'de görüldü) kayıt girişten hemen sonra
// okunamaz oluyor; o zaman istekler oturumsuz gidip "permission denied" (401) alıyordu. Kayıt kaybolursa bellekteki kopya kullanılır.
// Çıkışta (removeItem) ve başka sekmede çıkış yapıldığında (SIGNED_OUT) kopya da silinir.
const mem = new Map<string, string>();
const sessionStore = {
  getItem: async (k: string) => {
    const v = await AsyncStorage.getItem(k).catch(() => null);
    if (v != null) { mem.set(k, v); return v; }
    return mem.get(k) ?? null;
  },
  setItem: async (k: string, v: string) => { mem.set(k, v); await AsyncStorage.setItem(k, v).catch(() => {}); },
  removeItem: async (k: string) => { mem.delete(k); await AsyncStorage.removeItem(k).catch(() => {}); },
};

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: sessionStore,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
  // İnternetsiz kullanım: okumalar saklanır, yazmalar kuyruğa alınır (netcache.ts, offline.ts)
  global: { fetch: netFetch },
});

supabase.auth.onAuthStateChange((e) => { if (e === 'SIGNED_OUT') mem.clear(); });

export type Profile = {
  id: string;
  avatar_path?: string | null;
  approved_at?: string | null; // null: antrenör onayı bekleniyor
  role: 'sporcu' | 'antrenor' | 'veli';
  athlete_no: number | null;
  full_name: string;
  team_group: string | null;
  position: string | null;
  birth_year: number | null;
  sex: 'E' | 'K' | null;
  squad?: 'A' | 'B' | null; // eski alt takım (0008), artık kullanılmıyor
  team_name?: string | null; // sporcunun takımı (0023)
  kvkk_consent_at?: string | null; // null: KVKK onayı henüz verilmedi (antrenörün eklediği hesap)
  parent_consent_at?: string | null;
};

// Supabase hata mesajlarını Türkçeleştir
export function trError(msg: string) {
  const m = msg.toLowerCase();
  if (m.includes('invalid login')) return 'E-posta veya şifre hatalı.';
  if (m.includes('email not confirmed')) return 'E-postanı henüz onaylamadın. Gelen kutuna gönderilen bağlantıya tıkla.';
  if (m.includes('already registered')) return 'Bu e-postayla zaten kayıt var. Giriş yapmayı dene.';
  if (m.includes('different from the old')) return 'Yeni şifre eskisiyle aynı olamaz.';
  if (m.includes('reauthentication') || m.includes('recent login')) return 'Güvenlik için çıkış yapıp tekrar giriş yap, sonra şifreni değiştir.';
  if (m.includes('password should be')) return 'Şifre en az 6 karakter olmalı.';
  if (m.includes('rate limit')) return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.';
  if (m.includes('invalid') && m.includes('email')) return 'E-posta adresi geçerli değil.';
  if (m.includes('permission denied') || m.includes('jwt')) return 'Oturumun düşmüş, kayıt yapılmadı. Çıkış yapıp tekrar giriş yap.';
  if (m.includes('zaman aşımı')) return 'Sunucu cevap vermedi. Kayıt yapılmamış olabilir; sayfayı yenileyip kontrol et.';
  if (m.includes('network') || m.includes('fetch')) return 'İnternet bağlantısı yok gibi görünüyor.';
  return 'Bir sorun oluştu: ' + msg;
}
