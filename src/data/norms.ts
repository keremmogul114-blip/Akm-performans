// Test normları: yaş + cinsiyete göre 4 eşik → "Çok iyi / İyi / Ortalama / Ort. altı / Zayıf".
import { useEffect, useState } from 'react';

import { Norm } from '@/data/mock';
import { testByKey } from '@/data/tests';
import { supabase } from '@/lib/supabase';

export type NormRow = { id?: number; test_key: string; sex: 'E' | 'K' | 'H'; age_min: number; age_max: number; t1: number; t2: number; t3: number; t4: number; source?: string | null };
export const LEVELS: Norm[] = ['Çok iyi', 'İyi', 'Ortalama', 'Ort. altı', 'Zayıf'];

// En uygun norm satırı: önce cinsiyeti tutan, sonra en dar yaş aralığı
export function normFor(rows: NormRow[], key: string, sex?: string | null, age?: number | null) {
  const c = rows.filter((r) => r.test_key === key && (r.sex === 'H' || r.sex === sex) && (age == null ? r.age_min === 0 && r.age_max >= 99 : age >= r.age_min && age <= r.age_max));
  c.sort((a, b) => (a.sex === 'H' ? 1 : 0) - (b.sex === 'H' ? 1 : 0) || (a.age_max - a.age_min) - (b.age_max - b.age_min));
  return c[0] ?? null;
}

export function grade(value: number, r: NormRow, lowBetter?: boolean): Norm {
  const t = [r.t1, r.t2, r.t3, r.t4].map(Number);
  for (let i = 0; i < 4; i++) if (lowBetter ? value <= t[i] : value >= t[i]) return LEVELS[i];
  return LEVELS[4];
}

export function gradeOf(rows: NormRow[], key: string, value: number, sex?: string | null, age?: number | null): Norm | null {
  const r = normFor(rows, key, sex, age);
  return r ? grade(value, r, testByKey(key)?.lowBetter) : null;
}

// Takım verisinden öneri: %80 / %60 / %40 / %20'lik dilimler
export function suggest(values: number[], lowBetter?: boolean) {
  const v = [...values].sort((a, b) => a - b);
  const q = (p: number) => {
    const i = (v.length - 1) * p, lo = Math.floor(i), hi = Math.ceil(i);
    return v[lo] + (v[hi] - v[lo]) * (i - lo);
  };
  const ps = lowBetter ? [0.2, 0.4, 0.6, 0.8] : [0.8, 0.6, 0.4, 0.2];
  return ps.map((p) => Math.round(q(p) * 100) / 100) as [number, number, number, number];
}

let cache: NormRow[] | null = null;
export const clearNormCache = () => { cache = null; };
export function useNorms() {
  const [rows, setRows] = useState<NormRow[]>(cache ?? []);
  useEffect(() => {
    if (cache) return;
    supabase.from('test_norms').select('*').then(({ data, error }) => {
      cache = error ? [] : ((data as NormRow[]) ?? []);
      setRows(cache);
    });
  }, []);
  return rows;
}
