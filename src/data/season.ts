// Sezon planı: takım grupları için dönemler (hazırlık / sezon / geçiş / tatil) ve haftalık hedef yük.
import { useCallback, useEffect, useState } from 'react';

import { today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

export type PhaseKind = 'hazirlik' | 'sezon' | 'gecis' | 'tatil';
export type Phase = { id: number; team_group: string; name: string; kind: PhaseKind; starts_on: string; ends_on: string; load_target: number | null; note: string | null };
export const KINDS: Record<PhaseKind, { l: string; c: string }> = {
  hazirlik: { l: 'Hazırlık', c: '#E8A33D' },
  sezon: { l: 'Müsabaka', c: '#1F7A4D' },
  gecis: { l: 'Geçiş', c: '#7A8B84' },
  tatil: { l: 'Tatil', c: '#B9C4BF' },
};

export function usePhases(group?: string) {
  const [list, setList] = useState<Phase[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    let q = supabase.from('season_phases').select('*').order('starts_on');
    if (group) q = q.eq('team_group', group);
    const { data, error } = await q;
    setErr(error ? 'Sezon planı açılamadı. 0017 dosyası çalıştırılmış olmalı.' : '');
    setList((data ?? []) as Phase[]);
  }, [group]);
  useEffect(() => { load(); }, [load]);
  return { list, err, reload: load };
}

export const phaseOn = (list: Phase[] | null, day = today()) => list?.find((p) => p.starts_on <= day && p.ends_on >= day) ?? null;
export const nextPhase = (list: Phase[] | null, day = today()) => list?.find((p) => p.starts_on > day) ?? null;
