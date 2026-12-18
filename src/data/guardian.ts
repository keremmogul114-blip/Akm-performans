// Veli bağlantısı: davet kodu, kodu kullanma, velinin çocukları, sporcunun bağlı velileri.
import { useCallback, useEffect, useState } from 'react';

import { Profile, supabase } from '@/lib/supabase';

export const RELATIONS = ['Anne', 'Baba', 'Diğer'];
let selected: string | null = null; // velinin son seçtiği çocuk (sayfalar arasında)

export function useChildren(parentId?: string) {
  const [kids, setKids] = useState<Profile[] | null>(null);
  const [sel, setSelState] = useState<string | null>(selected);
  const load = useCallback(async () => {
    if (!parentId) return setKids([]);
    const { data: g } = await supabase.from('guardians').select('athlete_id').eq('parent_id', parentId);
    const ids = (g ?? []).map((x) => x.athlete_id as string);
    if (!ids.length) return setKids([]);
    const { data } = await supabase.from('profiles').select('*').in('id', ids).order('full_name');
    const list = (data as Profile[]) ?? [];
    setKids(list);
    if (!selected || !ids.includes(selected)) { selected = list[0]?.id ?? null; setSelState(selected); }
  }, [parentId]);
  useEffect(() => { load(); }, [load]);
  const setSel = (id: string) => { selected = id; setSelState(id); };
  return { kids, sel, child: kids?.find((k) => k.id === sel) ?? null, setSel, reload: load };
}

export async function createCode(athleteId: string): Promise<{ code: string } | { error: string }> {
  const { data, error } = await supabase.rpc('create_parent_code', { target: athleteId });
  return error ? { error: 'Kod oluşturulamadı: ' + error.message } : { code: String(data) };
}

export async function redeemCode(code: string, relation?: string | null): Promise<{ name: string } | { error: string }> {
  const { data, error } = await supabase.rpc('redeem_parent_code', { p_code: code.trim().toUpperCase(), p_relation: relation ?? null });
  if (error) return { error: error.message.replace(/^.*?: /, '') };
  const t = String(data ?? '');
  return t.startsWith('!') ? { error: t.slice(1) } : { name: t };
}

export type Link = { parent_id: string; relation: string | null; consent_at: string; name?: string };
export function useParents(athleteId?: string) {
  const [list, setList] = useState<Link[] | null>(null);
  const load = useCallback(async () => {
    if (!athleteId) return setList([]);
    const { data } = await supabase.from('guardians').select('parent_id, relation, consent_at').eq('athlete_id', athleteId);
    const ls = (data as Link[]) ?? [];
    if (ls.length) {
      const { data: ps } = await supabase.from('profiles').select('id, full_name').in('id', ls.map((l) => l.parent_id));
      for (const l of ls) l.name = (ps ?? []).find((p) => p.id === l.parent_id)?.full_name;
    }
    setList(ls);
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  const remove = async (parentId: string) => { await supabase.from('guardians').delete().eq('parent_id', parentId).eq('athlete_id', athleteId!); await load(); };
  return { list, reload: load, remove };
}
