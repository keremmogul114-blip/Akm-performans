// Tanita vücut analizi ölçümleri: okuma ve kaydetme
import { useCallback, useEffect, useState } from 'react';

import { BodyRow, BodyVals } from '@/lib/parseTanita';
import { supabase } from '@/lib/supabase';

export type BodyComp = BodyVals & {
  id: number; athlete_id: string; measured_on: string; measured_at: string; device: string | null;
  segments: Record<string, number> | null; raw: Record<string, string> | null; note: string | null; created_at: string;
};

export function useBodyComp(athleteId: string | undefined) {
  const [list, setList] = useState<BodyComp[] | null>(null);
  const load = useCallback(async () => {
    if (!athleteId) { setList([]); return; }
    const { data } = await supabase.from('body_comp').select('*').eq('athlete_id', athleteId).order('measured_on', { ascending: false }).order('measured_at', { ascending: false }).limit(100);
    // En yeni ölçüm başta (tarih, sonra saat)
    setList(((data as BodyComp[]) ?? []).sort((x, y) => (y.measured_on + y.measured_at).localeCompare(x.measured_on + x.measured_at)));
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  return { list, reload: load };
}

const COLS = ['weight', 'bmi', 'fat_pct', 'fat_mass', 'ffm', 'muscle_mass', 'bone_mass', 'water_pct', 'water_kg', 'visceral', 'bmr_kcal', 'metabolic_age', 'physique'] as const;

/** Satırları kaydeder; aynı sporcu + gün + saat varsa üzerine yazar */
export async function saveBodyRows(rows: (BodyRow & { athlete_id: string })[]) {
  const body = rows.map((r) => {
    const o: Record<string, unknown> = {
      athlete_id: r.athlete_id, measured_on: r.measured_on, measured_at: r.measured_at || '', device: r.device ?? null,
      segments: r.segments ?? null, raw: r.raw ?? null,
    };
    for (const k of COLS) o[k] = r[k] ?? null;
    return o;
  });
  const { error } = await supabase.from('body_comp').upsert(body, { onConflict: 'athlete_id,measured_on,measured_at' });
  return error ? (error.message.includes('check') ? 'Bir değer izin verilen aralığın dışında.' : 'Kaydedilemedi. İnternet bağlantını kontrol et.') : null;
}

export async function deleteBody(id: number) {
  const { error } = await supabase.from('body_comp').delete().eq('id', id);
  return error ? 'Silinemedi.' : null;
}

/** Ad eşleştirme için sadeleştirme: küçük harf, Türkçe karakterler, boşluklar */
export const normName = (s: string) => s.toLocaleLowerCase('tr-TR').replace(/[ıi̇]/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/ç/g, 'c').replace(/[^a-z0-9]+/g, ' ').trim();
