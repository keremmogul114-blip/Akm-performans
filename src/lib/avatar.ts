// Profil fotoğrafı: seç → kare kırp → 400 px'e küçült → yükle. Gösterirken süreli bağlantı kullanılır
// (fotoğraflar herkese açık değil).
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';

import { supabase } from '@/lib/supabase';

const BUCKET = 'avatars';
const TTL = 60 * 60; // bağlantı 1 saat geçerli

// base64 → bayt dizisi (ek paket gerektirmeden, web ve telefonda çalışır)
function fromBase64(b64: string) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = b64.replace(/[^A-Za-z0-9+/]/g, '');
  const out = new Uint8Array(Math.floor((clean.length * 3) / 4));
  let o = 0;
  for (let i = 0; i < clean.length; i += 4) {
    const n = (chars.indexOf(clean[i]) << 18) | (chars.indexOf(clean[i + 1]) << 12)
      | ((chars.indexOf(clean[i + 2]) & 63) << 6) | (chars.indexOf(clean[i + 3]) & 63);
    out[o++] = (n >> 16) & 255;
    if (i + 2 < clean.length) out[o++] = (n >> 8) & 255;
    if (i + 3 < clean.length) out[o++] = n & 255;
  }
  return out.slice(0, o);
}

export type AvatarResult = { path: string } | { error: string } | null; // null: vazgeçildi

// targetId: fotoğrafı değişecek kişi (kendisi ya da antrenörse sporcusu)
export async function pickAndUploadAvatar(targetId: string, oldPath?: string | null): Promise<AvatarResult> {
  const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 });
  if (r.canceled || !r.assets?.[0]) return null;
  const a = r.assets[0];
  try {
    const side = Math.min(a.width || 0, a.height || 0);
    let ctx = ImageManipulator.manipulate(a.uri);
    if (side > 0 && a.width !== a.height) {
      ctx = ctx.crop({ originX: Math.floor((a.width - side) / 2), originY: Math.floor((a.height - side) / 2), width: side, height: side });
    }
    if (side === 0 || side > 400) ctx = ctx.resize({ width: 400, height: 400 });
    const img = await ctx.renderAsync();
    const out = await img.saveAsync({ compress: 0.8, format: SaveFormat.JPEG, base64: true });
    if (!out.base64) return { error: 'Fotoğraf işlenemedi. Başka bir fotoğraf dene.' };
    const path = `${targetId}/${Date.now()}.jpg`;
    const up = await supabase.storage.from(BUCKET).upload(path, fromBase64(out.base64), { contentType: 'image/jpeg', upsert: false });
    if (up.error) return { error: 'Fotoğraf yüklenemedi. İnternet bağlantını kontrol et; sorun sürerse 0005 dosyasının çalıştırıldığından emin ol.' };
    const { error } = await supabase.from('profiles').update({ avatar_path: path }).eq('id', targetId);
    if (error) { await supabase.storage.from(BUCKET).remove([path]); return { error: 'Fotoğraf kaydedilemedi. Tekrar dene.' }; }
    if (oldPath) await supabase.storage.from(BUCKET).remove([oldPath]);
    return { path };
  } catch {
    return { error: 'Fotoğraf işlenemedi. Başka bir fotoğraf dene.' };
  }
}

export async function removeAvatar(targetId: string, path: string) {
  const { error } = await supabase.from('profiles').update({ avatar_path: null }).eq('id', targetId);
  if (error) return 'Fotoğraf kaldırılamadı.';
  await supabase.storage.from(BUCKET).remove([path]);
  return null;
}

// Süreli bağlantılar bellekte tutulur; aynı fotoğraf için tekrar istek atılmaz.
const cache = new Map<string, { url: string; until: number }>();
const pending = new Map<string, Promise<string | null>>();

export function avatarUrl(path: string): Promise<string | null> {
  const c = cache.get(path);
  if (c && c.until > Date.now()) return Promise.resolve(c.url);
  const p = pending.get(path);
  if (p) return p;
  const req = supabase.storage.from(BUCKET).createSignedUrl(path, TTL).then(({ data }) => {
    pending.delete(path);
    if (!data?.signedUrl) return null;
    cache.set(path, { url: data.signedUrl, until: Date.now() + (TTL - 120) * 1000 });
    return data.signedUrl;
  });
  pending.set(path, req);
  return req;
}
