// Hareket kütüphanesi: antrenörün kendi hareketleri, video bağlantısı ve uygulama ipuçları.
import { useCallback, useEffect, useState } from 'react';

import { readAll } from '@/lib/readAll';
import { supabase } from '@/lib/supabase';

export type Exercise = { id: number; name: string; category: string | null; video_url: string | null; cues: string | null };
/** "Ana · alt" biçiminde: ana kategori çipinin altında alt gruplar açılır */
export const EX_CATS = [
  'Mobilite · kalça ve bacak', 'Mobilite · torakal ve omuz', 'Mobilite · omurga ve tüm vücut', 'Mobilite · ayak bileği ve baldır', 'Mobilite · boyun ve el bileği',
  'Kalça aktivasyonu', 'Core ve stabilite', 'Nefes', 'Sakatlık önleme',
  'Kuvvet · alt gövde', 'Kuvvet · üst gövde', 'Kuvvet · tüm vücut', 'Patlayıcı kuvvet',
  'Pliometrik', 'Sürat', 'Çeviklik', 'Kondisyon', 'Diğer',
];
export const mainCat = (c: string) => c.split(' · ')[0];
export const subCat = (c: string) => { const s = c.split(' · ')[1]; return s ? s[0].toLocaleUpperCase('tr') + s.slice(1) : ''; };
export const EX_MAINS = [...new Set(EX_CATS.map(mainCat))];
/** Arama: Türkçe karaktersiz yazılan da bulunsun */
export const fold = (s: string) => s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i');

const norm = (s: string) => s.trim().toLocaleLowerCase('tr').replace(/\s+/g, ' ');

// Tüm ekranlar aynı listeyi paylaşır; bir kez yüklenir
let cache: Exercise[] | null = null;
const subs = new Set<(l: Exercise[]) => void>();
async function fetchAll() {
  try {
    cache = await readAll<Exercise>((from, to) => supabase.from('exercises').select('id, name, category, video_url, cues').order('name').range(from, to));
  } catch { return false; } // eldeki liste durur; hiç yoksa sonraki açılışta yeniden denenir
  subs.forEach((f) => f(cache!));
  return true;
}

export function useLibrary() {
  const [list, setList] = useState<Exercise[] | null>(cache);
  const [err, setErr] = useState(false);
  const reload = useCallback(async () => { setErr(false); setErr(!(await fetchAll())); }, []);
  useEffect(() => { subs.add(setList); if (!cache) fetchAll().then((ok) => setErr(!ok)); return () => { subs.delete(setList); }; }, []);
  return { list, err, reload };
}

/** Programdaki hareket adına karşılık gelen kütüphane kaydı */
export const findEx = (list: Exercise[] | null, name: string | null | undefined) => (list && name ? list.find((e) => norm(e.name) === norm(name)) ?? null : null);
/** Yazılan metne uyan öneriler */
export const suggest = (list: Exercise[] | null, q: string, n = 5) => {
  const t = norm(q);
  if (!list || t.length < 2) return [];
  return list.filter((e) => norm(e.name).includes(t) && norm(e.name) !== t).slice(0, n);
};
