// Sakatlık takibi: vücut bölgeleri, durumlar, sahaya dönüş (RTP) aşamaları.
import { useCallback, useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export type Injury = {
  id: number; athlete_id: string; region: string; side: string | null; kind: string | null; pain: number | null;
  started_on: string; status: 'bildirildi' | 'aktif' | 'rehab' | 'iyilesti'; rtp_stage: number; expected_return: string | null;
  note: string | null; coach_note: string | null; updated_at: string; created_at: string;
};

export const REGIONS: Record<string, string> = {
  bas: 'Baş / boyun', omuz: 'Omuz', gogus: 'Göğüs', karin: 'Karın', kol: 'Kol / dirsek', el: 'El / el bileği',
  kasik: 'Kasık (adduktor)', on_uyluk: 'Ön uyluk (quadriceps)', diz: 'Diz', kaval: 'Kaval kemiği', ayak_bilegi: 'Ayak bileği', ayak: 'Ayak',
  sirt: 'Sırt', bel: 'Bel', kalca: 'Kalça (gluteal)', hamstring: 'Arka uyluk (hamstring)', baldir: 'Baldır', asil: 'Aşil tendonu',
};
export const KINDS = ['Kas', 'Bağ', 'Tendon', 'Kemik', 'Eklem', 'Darbe / ezilme', 'Ağrı (tanı yok)'];
export const STATUS: Record<Injury['status'], { l: string; tone: 'bad' | 'warn' | 'run' | 'ok' }> = {
  bildirildi: { l: 'Bildirildi', tone: 'warn' }, aktif: { l: 'Aktif sakatlık', tone: 'bad' },
  rehab: { l: 'Rehabilitasyon', tone: 'run' }, iyilesti: { l: 'İyileşti', tone: 'ok' },
};
// Aşamalı sahaya dönüş
export const RTP = [
  'Değerlendirme',
  'Dinlenme · semptom kontrolü',
  'Hafif aerobik çalışma',
  'Spora özgü bireysel çalışma',
  'Temassız takım antrenmanı',
  'Tam temaslı antrenman',
  'Maça dönüş',
];

export const injuryTitle = (i: Pick<Injury, 'region' | 'side'>) => `${REGIONS[i.region] ?? i.region}${i.side && i.side !== 'Orta' ? ` · ${i.side}` : ''}`;

export function useInjuries(athleteId: string | undefined) {
  const [list, setList] = useState<Injury[] | null>(null);
  const [err, setErr] = useState('');
  const load = useCallback(async () => {
    if (!athleteId) return;
    const { data, error } = await supabase.from('injuries').select('*').eq('athlete_id', athleteId).order('started_on', { ascending: false });
    if (error) { setErr('Sakatlık kayıtları açılamadı. 0009 dosyasının çalıştırıldığından emin ol.'); setList([]); return; }
    setErr(''); setList((data as Injury[]) ?? []);
  }, [athleteId]);
  useEffect(() => { load(); }, [load]);
  return { list, err, reload: load };
}
