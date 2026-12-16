// Haftalık antrenman mikro döngüsü (haftada 1 maça göre). Varsayılanlar
// "Haftalık Antrenman Süklüsü" çalışma dosyasından; antrenör grup başına düzenler.
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

export const CYCLE_DAYS = ['MD', 'MD+1', 'MD+2', 'MD+3', 'MD-3', 'MD-2', 'MD-1'];

export const CYCLE_ROWS: { k: string; l: string; sec: string; short?: boolean }[] = [
  { k: 'tur', l: 'Antrenman türü', sec: 'GÜN' },
  { k: 'odak', l: 'Odak', sec: 'GÜN' },
  { k: 'sure', l: 'Süre (dk)', sec: 'KUVVET KONDİSYON', short: true },
  { k: 'saha', l: 'Saha (+/−)', sec: 'KUVVET KONDİSYON', short: true },
  { k: 'salon', l: 'Salon (+/−)', sec: 'KUVVET KONDİSYON', short: true },
  { k: 'gelisim', l: 'Fiziksel gelişim alanı', sec: 'KUVVET KONDİSYON' },
  { k: 'mobilite', l: 'Mobilite ve yaralanma önleme', sec: 'KUVVET KONDİSYON' },
  { k: 'bolge', l: 'Hedeflenen vücut bölümü', sec: 'KUVVET KONDİSYON' },
  { k: 'beceri', l: 'Beceri odaklı', sec: 'ISINMA' },
  { k: 'plio', l: 'Pliometrik', sec: 'ISINMA' },
  { k: 'ozellik', l: 'Odaklanılan fiziksel özellik', sec: 'ISINMA' },
  { k: 'taktik', l: 'Taktiksel hedef', sec: 'ANA BÖLÜM' },
  { k: 'alan', l: 'Saha kullanımı', sec: 'ANA BÖLÜM' },
  { k: 'oyun', l: 'Oyun türü', sec: 'ANA BÖLÜM' },
  { k: 'intermitent', l: 'Planlanan intermitent', sec: 'ANA BÖLÜM' },
  { k: 'siddet', l: 'Şiddet', sec: 'ANA BÖLÜM' },
  { k: 'azd', l: 'Beklenen AZD', sec: 'ANA BÖLÜM' },
  { k: 'mesafe', l: 'Toplam mesafe (% maç)', sec: 'DIŞSAL YÜKLER', short: true },
  { k: 'hsr', l: 'Yüksek şiddetli koşu (% maç)', sec: 'DIŞSAL YÜKLER', short: true },
  { k: 'sprint', l: 'Sprint (% maç)', sec: 'DIŞSAL YÜKLER', short: true },
  { k: 'plan', l: 'Plan', sec: 'PLAN' },
  { k: 'not', l: 'Hatırlatma ve notlar', sec: 'NOTLAR' },
];

export type CycleFields = Record<string, string>;

const D = (tur: string, odak: string, sure: string, saha: string, salon: string, gelisim: string, mobilite: string, bolge: string, plan: string): CycleFields =>
  ({ tur, odak, sure, saha, salon, gelisim, mobilite, bolge, plan });

export const CYCLE_DEFAULTS: Record<string, CycleFields> = {
  MD: D('MAÇ', '', '90', '+', '−', '', 'Kalça + diz mobilizasyon', '', 'PERFORMANS'),
  'MD+1': D('AKTİF TOPARLANMA', 'Rejenerasyon', '60', '−', '−', '', '', '', 'TOPARLANMA'),
  'MD+2': D('DİNLENME', 'OFF', '60', '+', '+', 'Üst vücut kuvvet', 'Bilek', 'Üst', 'TOPARLANMA'),
  'MD+3': D('INTERVAL', 'Kuvvet', '80', '+', '+', 'Alt vücut kuvvet (lateral + horizontal)', 'Kalça + bilek', 'Alt', 'YÜKLENME'),
  'MD-3': D('YAYGIN', 'Dayanıklılık', '90', '+', '−', 'Alt vücut kuvvet + güç (horizontal + frontal)', 'Hamstring', 'Alt', 'YÜKLENME'),
  'MD-2': D('YOĞUN', 'Sürat', '70', '+', '+', 'Güç', 'Hamstring', 'Alt + üst', 'TAPER'),
  'MD-1': D('PRİMİNG', 'Reaksiyon', '50', '+', '+', 'Opsiyonel', 'Bireysel seçim', 'Alt', 'TAPER'),
};

// Grubun döngüsü: kaydedilen alanlar varsayılanların üzerine yazılır
export function useCycle(group: string | null | undefined) {
  const [rows, setRows] = useState<Record<string, CycleFields>>(CYCLE_DEFAULTS);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    if (!group) return;
    supabase.from('cycle_days').select('md_label, fields').eq('team_group', group).then(({ data }) => {
      const out: Record<string, CycleFields> = {};
      for (const d of CYCLE_DAYS) out[d] = { ...CYCLE_DEFAULTS[d] };
      for (const r of (data ?? []) as { md_label: string; fields: CycleFields }[]) out[r.md_label] = { ...out[r.md_label], ...r.fields };
      setRows(out); setSaved((data ?? []).length > 0);
    });
  }, [group]);
  return { rows, setRows, saved };
}
