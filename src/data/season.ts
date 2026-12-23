// Sezon planı: takım grupları için dönemler (hazırlık / sezon / geçiş / tatil) ve haftalık hedef yük.
import { useCallback, useEffect, useState } from 'react';

import { today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

export type PhaseKind = 'hazirlik' | 'sezon' | 'gecis' | 'tatil';
export type Phase = { id: number; team_group: string; name: string; kind: PhaseKind; starts_on: string; ends_on: string; load_target: number | null; note: string | null; ltad?: number | null; block?: Block | null };
export type Block = 'GPP' | 'SPP' | 'PCP' | 'CP' | 'TP';
/** Dönem alt türleri: hangi dönem türünde seçilebilir */
export const BLOCKS: { k: Block; l: string; kind: PhaseKind }[] = [
  { k: 'GPP', l: 'Genel hazırlık (GPP)', kind: 'hazirlik' }, { k: 'SPP', l: 'Özel hazırlık (SPP)', kind: 'hazirlik' }, { k: 'PCP', l: 'Müsabaka öncesi (PCP)', kind: 'sezon' },
  { k: 'CP', l: 'Müsabaka (CP)', kind: 'sezon' }, { k: 'TP', l: 'Geçiş (TP)', kind: 'gecis' },
];
/** Periyotlama modeli: plandaki ayrı müsabaka dönemlerinin sayısı (art arda gelen müsabaka dönemleri tek sayılır, PCP sayılmaz) */
export function periodization(ps: Phase[]): string | null {
  const isC = (p?: Phase) => !!p && p.kind === 'sezon' && p.block !== 'PCP';
  const n = ps.filter((p, i) => isC(p) && !isC(ps[i - 1])).length;
  return n === 0 ? null : n === 1 ? 'Tekli periyotlama (1 müsabaka dönemi)' : n === 2 ? 'Çift periyotlama (2 müsabaka dönemi)' : `Çoklu periyotlama (${n} müsabaka dönemi)`;
}
export const KINDS: Record<PhaseKind, { l: string; c: string }> = {
  hazirlik: { l: 'Hazırlık', c: '#E8A33D' },
  sezon: { l: 'Müsabaka', c: '#1F7A4D' },
  gecis: { l: 'Geçiş', c: '#7A8B84' },
  tatil: { l: 'Tatil', c: '#B9C4BF' },
};

/** ltad boşsa genel plan gelir; gelişim grubuna özel planlar yalnız o grup istenince görünür */
export function usePhases(group?: string, ltad: number | null = null) {
  const [list, setList] = useState<Phase[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    let q = supabase.from('season_phases').select('*').order('starts_on');
    if (group) q = q.eq('team_group', group);
    const { data, error } = await q;
    setErr(error ? 'Sezon planı açılamadı. 0017 dosyası çalıştırılmış olmalı.' : '');
    setList(((data ?? []) as Phase[]).filter((p) => (p.ltad ?? null) === ltad));
  }, [group, ltad]);
  useEffect(() => { load(); }, [load]);
  return { list, err, reload: load };
}

export const phaseOn = (list: Phase[] | null, day = today()) => list?.find((p) => p.starts_on <= day && p.ends_on >= day) ?? null;
export const nextPhase = (list: Phase[] | null, day = today()) => list?.find((p) => p.starts_on > day) ?? null;
