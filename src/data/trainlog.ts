// Yapılandırılmış antrenman günlüğü (pist ve teknik branşlar) — veri katmanı.
// Tablolar: metric_types, train_sessions, train_blocks, train_sets, train_templates (0018).
// Kimlikler istemcide üretilir ve yazmalar sonuç beklemez: internet yokken kuyruğa alınır (lib/netcache.ts).
// Yetki veritabanında: sporcu antrenörün hedeflerini değiştiremez, yalnız gerçekleşen değer, not ve tamamlama girer.
import { useCallback, useEffect, useState } from 'react';

import { Tur } from '@/data/yuk';
import { supabase } from '@/lib/supabase';
import { num2 } from '@/theme';

export type Metric = { key: string; label: string; unit: string; role: 'plan' | 'result'; dec?: number };
export type MetricType = { id: string; name: string; branch: string | null; metrics: Metric[] };
export type TSet = { id: string; block_id: string; position: number; target: Record<string, number>; actual: Record<string, number>; done: boolean; added_by: 'antrenor' | 'sporcu' };
export type TBlock = { id: string; session_id: string; position: number; type_id: string | null; name: string; metrics: Metric[]; note: string | null; sets: TSet[] };
export type TSession = {
  id: string; athlete_id: string; day: string; title: string; source: 'antrenor' | 'sporcu'; note: string | null; coach_note: string | null;
  done_at: string | null; rpe: number | null; minutes: number | null; created_at: string; blocks: TBlock[];
  kind?: Tur | null; // antrenman türü (0038)
};
export type Template = { id: string; name: string; title: string; blocks: { name: string; type_id: string | null; metrics: Metric[]; sets: { target: Record<string, number> }[] }[] };

// RFC 4122 v4 (crypto.randomUUID her ortamda yok)
export const uuid = () => {
  const c = (globalThis as { crypto?: Crypto }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
};

export const num = (s: string | number | null | undefined) => {
  if (s == null || s === '') return null;
  const n = Number(String(s).replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};
/** Ekranda: yuvarlanmaz, en çok 2 ondalık */
export const show = (v: number | null | undefined) => (v == null ? '' : num2(v));
/** Düzenlenen kutuda: değerin tamamı, binlik ayırıcı olmadan (yoksa "1.500" geri okunurken 1,5 olur) */
export const editText = (v: number | null | undefined) => (v == null ? '' : String(v).replace('.', ','));
/** Hücrede gösterilecek değer: gerçekleşen varsa o, yoksa hedef */
export const cellVal = (s: TSet, m: Metric) => s.actual[m.key] ?? s.target[m.key] ?? null;
/** Setin "girilmiş" sayılması: tamamlandı işaretli ya da bir sonuç girilmiş */
export const setEntered = (s: TSet, ms: Metric[]) => s.done || ms.some((m) => m.role === 'result' && s.actual[m.key] != null && s.actual[m.key] !== 0);

const SEL = '*, train_blocks(*, train_sets(*))';
type Raw = Omit<TSession, 'blocks'> & { train_blocks: (Omit<TBlock, 'sets'> & { train_sets: TSet[] })[] };
const shape = (r: Raw): TSession => {
  const { train_blocks, ...s } = r;
  return {
    ...s,
    blocks: (train_blocks ?? []).map(({ train_sets, ...b }) => ({ ...b, sets: (train_sets ?? []).sort((x, y) => x.position - y.position) }))
      .sort((x, y) => x.position - y.position),
  };
};

export function useMetricTypes() {
  const [types, setTypes] = useState<MetricType[] | null>(null);
  const load = useCallback(async () => {
    const { data } = await supabase.from('metric_types').select('id, name, branch, metrics').order('name');
    setTypes((data ?? []) as MetricType[]);
  }, []);
  useEffect(() => { load(); }, [load]);
  return { types, reload: load };
}

/** Bir sporcunun seansları (tarih aralığı) */
export function useSessions(athleteId: string | undefined, from: string, to: string) {
  const [list, setList] = useState<TSession[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    if (!athleteId) return;
    const { data, error } = await supabase.from('train_sessions').select(SEL).eq('athlete_id', athleteId)
      .gte('day', from).lte('day', to).order('day', { ascending: false }).order('created_at', { ascending: false });
    setErr(error ? 'Antrenman günlüğü açılamadı. 0018 dosyası çalıştırılmış olmalı.' : '');
    setList(((data ?? []) as Raw[]).map(shape).sort((a, b) => b.day.localeCompare(a.day) || (b.created_at ?? '').localeCompare(a.created_at ?? '')));
  }, [athleteId, from, to]);
  useEffect(() => { load(); }, [load]);
  return { list, setList, err, reload: load };
}

export function useTemplates(enabled: boolean) {
  const [list, setList] = useState<Template[]>([]);
  const load = useCallback(async () => {
    if (!enabled) return;
    const { data } = await supabase.from('train_templates').select('id, name, title, blocks').order('name');
    setList((data ?? []) as Template[]);
  }, [enabled]);
  useEffect(() => { load(); }, [load]);
  return { list, reload: load };
}

// ——— Yazmalar (sonuç beklemez; internetsiz kuyruğa uygun) ———
type Res = { error: { message: string } | null };
const ok = (r: { error: { message: string } | null }): Res => ({ error: r.error });

/** Seansı blok ve setleriyle birlikte oluşturur (sırayla: seans → bloklar → setler) */
export async function createSession(s: TSession): Promise<Res> {
  const { blocks, ...row } = s;
  const a = await supabase.from('train_sessions').insert({
    id: row.id, athlete_id: row.athlete_id, day: row.day, title: row.title, source: row.source, note: row.note, coach_note: row.coach_note, kind: row.kind ?? null,
  });
  if (a.error) return ok(a);
  if (blocks.length) {
    let r: Res = await supabase.from('train_blocks').insert(blocks.map(({ sets: _s, ...x }) => x));
    const sets = blocks.flatMap((x) => x.sets);
    if (!r.error && sets.length) r = await supabase.from('train_sets').insert(sets);
    // Yarım (setsiz) seans kalmasın: yeniden denenince iki kez oluşur
    if (r.error) { await supabase.from('train_sessions').delete().eq('id', row.id); return ok(r); }
  }
  return { error: null };
}
export const updateSession = async (id: string, patch: Partial<Pick<TSession, 'title' | 'day' | 'note' | 'coach_note' | 'done_at' | 'rpe' | 'minutes'>>) =>
  ok(await supabase.from('train_sessions').update(patch).eq('id', id));
export const deleteSession = async (id: string) => ok(await supabase.from('train_sessions').delete().eq('id', id));

export const addBlock = async (b: TBlock) => {
  const { sets, ...row } = b;
  const r = await supabase.from('train_blocks').insert(row);
  if (r.error || !sets.length) return ok(r);
  return ok(await supabase.from('train_sets').insert(sets));
};
export const updateBlock = async (id: string, patch: Partial<Pick<TBlock, 'name' | 'note' | 'position'>>) => ok(await supabase.from('train_blocks').update(patch).eq('id', id));
export const deleteBlock = async (id: string) => ok(await supabase.from('train_blocks').delete().eq('id', id));

export const addSet = async (s: TSet) => ok(await supabase.from('train_sets').insert(s));
export const updateSet = async (id: string, patch: Partial<Pick<TSet, 'target' | 'actual' | 'done'>>) => ok(await supabase.from('train_sets').update(patch).eq('id', id));
export const deleteSet = async (id: string) => ok(await supabase.from('train_sets').delete().eq('id', id));

/** Yeni boş blok: istenen sayıda set, hedefler boş */
export function newBlock(sessionId: string, t: MetricType, position: number, n: number, by: TSet['added_by']): TBlock {
  const id = uuid();
  return {
    id, session_id: sessionId, position, type_id: t.id, name: t.name, metrics: t.metrics, note: null,
    sets: Array.from({ length: n }, (_, i) => ({ id: uuid(), block_id: id, position: i, target: {}, actual: {}, done: false, added_by: by })),
  };
}

/** "+ Add set": son setin hedeflerini kopyalar (sporcu eklerse sporcu etiketiyle) */
export function nextSet(b: TBlock, by: TSet['added_by']): TSet {
  const last = b.sets[b.sets.length - 1];
  return { id: uuid(), block_id: b.id, position: (last?.position ?? -1) + 1, target: last ? { ...last.target } : {}, actual: {}, done: false, added_by: by };
}

/** Şablondan ya da başka seanstan kopya (yeni kimliklerle, sonuçlar boş) */
export function cloneSession(src: Pick<TSession, 'title' | 'blocks'> | Template, athleteId: string, day: string, source: TSession['source']): TSession {
  const id = uuid();
  const by: TSet['added_by'] = source === 'antrenor' ? 'antrenor' : 'sporcu';
  return {
    id, athlete_id: athleteId, day, title: src.title, source, note: null, coach_note: null, done_at: null, rpe: null, minutes: null, kind: (src as Partial<TSession>).kind ?? null,
    created_at: new Date().toISOString(),
    blocks: src.blocks.map((b, i) => {
      const bid = uuid();
      return {
        id: bid, session_id: id, position: i, type_id: b.type_id, name: b.name, metrics: b.metrics, note: null,
        sets: b.sets.map((s, k) => ({ id: uuid(), block_id: bid, position: k, target: { ...s.target }, actual: {}, done: false, added_by: by })),
      };
    }),
  };
}

export async function saveTemplate(s: TSession, name: string) {
  return ok(await supabase.from('train_templates').insert({
    id: uuid(), name, title: s.title,
    blocks: s.blocks.map((b) => ({ name: b.name, type_id: b.type_id, metrics: b.metrics, sets: b.sets.filter((x) => x.added_by === 'antrenor' || s.source === 'sporcu').map((x) => ({ target: x.target })) })),
  }));
}
export const deleteTemplate = async (id: string) => ok(await supabase.from('train_templates').delete().eq('id', id));

export const createType = async (t: Omit<MetricType, 'id'>) => ok(await supabase.from('metric_types').insert({ id: uuid(), ...t }));

/** Özet: "Track • 5 sets" */
export const blockSummary = (b: TBlock) => `${b.name} • ${b.sets.length} ${b.sets.length === 1 ? 'set' : 'sets'}`;
export const sessionProgress = (s: TSession) => {
  const all = s.blocks.flatMap((b) => b.sets.map((x) => setEntered(x, b.metrics)));
  return { done: all.filter(Boolean).length, total: all.length };
};
