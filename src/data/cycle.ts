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

// Takım içi bölmeler. "Tümü" temel plan; diğerleri yalnızca farklı olan alanları tutar.
// Sporcuya uygulanma sırası: Tümü → alt takım → mevki → kulüp maçı → oynamayan (sonraki öncekini ezer).
export const BASE = 'Tümü';
export const SEGMENTS: { k: string; l: string; hint: string }[] = [
  { k: BASE, l: 'Tümü', hint: 'Takımın temel haftalık planı.' },
  { k: 'oynamayan', l: 'Oynamayanlar (kompanse)', hint: 'Son maçta 45 dakikadan az oynayan ya da oynamayanlar. Antrenör Takvim’de işaretler; sporcunun kulüp formundaki maç süresi de sayılır. MD+1 ve MD+2’de uygulanır.' },
  { k: 'poz:Kaleci', l: 'Kaleci', hint: 'Mevkisi kaleci olanlar.' },
  { k: 'poz:Savunma', l: 'Savunma', hint: 'Stoper, bek, libero.' },
  { k: 'poz:Orta saha', l: 'Orta saha', hint: 'Orta saha, ön libero, 6-8-10 numaralar.' },
  { k: 'poz:Hücum', l: 'Hücum', hint: 'Kanat ve forvetler.' },
  { k: 'kulup', l: 'Kulüp maçı olanlar', hint: 'Kendi kulüp maçını giren sporcular. MD günleri zaten kendi maçlarına göre kayar; burada o hafta için farklı bir şey yazabilirsin (ör. takım yoğun antrenmanından muaf).' },
  { k: 'takim:A', l: 'A takım', hint: 'Profilinde A takım seçili olanlar.' },
  { k: 'takim:B', l: 'B takım', hint: 'Profilinde B takım seçili olanlar.' },
];
export const segLabel = (k: string) => SEGMENTS.find((x) => x.k === k)?.l ?? k;

// Mevki metninden bölme (kayıtta serbest yazılıyor)
export function posGroup(pos?: string | null) {
  const p = (pos ?? '').toLocaleLowerCase('tr');
  if (!p.trim()) return null;
  if (/kaleci|kale|gk/.test(p)) return 'Kaleci';
  if (/stoper|bek|savun|libero|defans|cb|lb|rb/.test(p)) return 'Savunma';
  if (/orta|6 numara|8 numara|10 numara|ön libero|cm|dm|am/.test(p)) return 'Orta saha';
  if (/kanat|forvet|santrfor|hücum|golcü|fw|st|lw|rw/.test(p)) return 'Hücum';
  return null;
}

// Varsayılan bölme farkları
export const SEGMENT_DEFAULTS: Record<string, Record<string, CycleFields>> = {
  oynamayan: {
    'MD+1': { tur: 'KOMPANSE', odak: 'Maç yükünü telafi', sure: '60', saha: '+', salon: '+', gelisim: 'Kondisyon + sürat (oynanmayan maç yükü)', mesafe: '60', hsr: '70', sprint: '70', plan: 'YÜKLENME', not: 'Maçta 45 dk’dan az oynayanlar toparlanma yerine telafi yüklemesi yapar.' },
    'MD+2': { not: 'Kompanse grubunda dinlenme günü korunur.' },
  },
  'poz:Kaleci': {
    'MD-3': { gelisim: 'Lateral güç + dikey sıçrama (kaleciye özel)' },
    'MD-2': { gelisim: 'Reaksiyon + kısa mesafe patlayıcılık' },
  },
};

export type CycleSegs = Record<string, Record<string, CycleFields>>; // segment → md → alanlar (yalnız farklar)

const clean = (f: CycleFields) => Object.fromEntries(Object.entries(f).filter(([, v]) => v != null && String(v).trim() !== ''));

// Grubun bütün bölmeleri
export function useCycle(group: string | null | undefined) {
  const [segs, setSegs] = useState<CycleSegs>(() => defaultsAll());
  const [savedSegs, setSaved] = useState<string[]>([]);
  useEffect(() => {
    if (!group) return;
    supabase.from('cycle_days').select('*').eq('team_group', group).then(({ data }) => {
      const out = defaultsAll();
      const rows = (data ?? []) as { segment?: string; md_label: string; fields: CycleFields }[];
      const seen = [...new Set(rows.map((r) => r.segment ?? BASE))];
      // Kaydedilmiş bölme varsayılanların yerine geçer
      for (const seg of seen) if (seg !== BASE) out[seg] = {};
      for (const r of rows) {
        const seg = r.segment ?? BASE;
        out[seg][r.md_label] = seg === BASE ? { ...CYCLE_DEFAULTS[r.md_label], ...r.fields } : clean(r.fields);
      }
      setSegs(out); setSaved(seen);
    });
  }, [group]);
  return { segs, setSegs, savedSegs, rows: segs[BASE] };
}

export function defaultsAll(): CycleSegs {
  const out: CycleSegs = {};
  for (const s of SEGMENTS) out[s.k] = {};
  for (const d of CYCLE_DAYS) out[BASE][d] = { ...CYCLE_DEFAULTS[d] };
  for (const [k, v] of Object.entries(SEGMENT_DEFAULTS)) out[k] = JSON.parse(JSON.stringify(v));
  return out;
}

export type CycleCtx = { position?: string | null; squad?: string | null; clubMatch?: boolean; lowMinutes?: boolean };

// Sporcuya o MD günü uygulanacak plan ve devreye giren bölmeler
export function resolveCycle(segs: CycleSegs, md: string, ctx: CycleCtx) {
  const order = [BASE];
  if (ctx.squad) order.push(`takim:${ctx.squad}`);
  const pg = posGroup(ctx.position); if (pg) order.push(`poz:${pg}`);
  if (ctx.clubMatch) order.push('kulup');
  if (ctx.lowMinutes && (md === 'MD+1' || md === 'MD+2')) order.push('oynamayan');
  let f: CycleFields = {}; const used: string[] = [];
  for (const k of order) {
    const add = segs[k]?.[md];
    if (!add) continue;
    const c = k === BASE ? add : clean(add);
    if (k !== BASE && Object.keys(c).length) used.push(k);
    f = { ...f, ...c };
  }
  return { f, used };
}
