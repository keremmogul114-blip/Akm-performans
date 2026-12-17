// Hareket kütüphanesi: antrenörün kendi hareketleri, video bağlantısı ve uygulama ipuçları.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type Exercise = { id: number; name: string; category: string | null; video_url: string | null; cues: string | null };
export const EX_CATS = ['Isınma · mobilite', 'Sürat', 'Çeviklik', 'Pliometrik', 'Kuvvet', 'Sakatlık önleme', 'Kondisyon', 'Esneme', 'Fitness'];

const norm = (s: string) => s.trim().toLocaleLowerCase('tr').replace(/\s+/g, ' ');

// Tüm ekranlar aynı listeyi paylaşır; bir kez yüklenir
let cache: Exercise[] | null = null;
const subs = new Set<(l: Exercise[]) => void>();
async function fetchAll() {
  // Sunucu tek seferde en fazla 1000 satır verir: parça parça al
  const all: Exercise[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase.from('exercises').select('id, name, category, video_url, cues').order('name').range(from, from + 999);
    if (error || !data?.length) break;
    all.push(...(data as Exercise[]));
    if (data.length < 1000) break;
  }
  cache = all;
  subs.forEach((f) => f(cache!));
  return cache;
}

export function useLibrary() {
  const [list, setList] = useState<Exercise[] | null>(cache);
  useEffect(() => { subs.add(setList); if (!cache) fetchAll(); return () => { subs.delete(setList); }; }, []);
  const reload = useCallback(() => fetchAll(), []);
  return { list, reload };
}

/** Programdaki hareket adına karşılık gelen kütüphane kaydı */
export const findEx = (list: Exercise[] | null, name: string | null | undefined) => (list && name ? list.find((e) => norm(e.name) === norm(name)) ?? null : null);
/** Yazılan metne uyan öneriler */
export const suggest = (list: Exercise[] | null, q: string, n = 5) => {
  const t = norm(q);
  if (!list || t.length < 2) return [];
  return list.filter((e) => norm(e.name).includes(t) && norm(e.name) !== t).slice(0, n);
};
