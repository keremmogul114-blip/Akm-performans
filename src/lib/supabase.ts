// Supabase bağlantısı. Bu anahtar herkese açık (publishable); verileri veritabanındaki kurallar korur.
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, processLock } from '@supabase/supabase-js';
import { Platform } from 'react-native';

import { netFetch } from '@/lib/netcache';

export const SUPABASE_URL = 'https://dnormylfnhyefgbtouwx.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_P9eW1weaBCp-TKlI-eNqFA_ol2x_TNH';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
    // Tarayıcı kilidi (navigator.locks) Safari'de takılınca istekler oturumsuz gidiyordu (401); uygulama içi kilit kullan
    lock: processLock,
  },
  // İnternetsiz kullanım: okumalar saklanır, yazmalar kuyruğa alınır (netcache.ts, offline.ts)
  global: { fetch: netFetch },
});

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
  if (m.includes('network') || m.includes('fetch')) return 'İnternet bağlantısı yok gibi görünüyor.';
  return 'Bir sorun oluştu: ' + msg;
}
