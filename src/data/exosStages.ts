// EXOS ilerleme basamakları (antrenman yaşı): faz, hareket becerisi, pliometri / sağlık topu ve ESD için basamağa uygun sınırlar.
// Kaynak: antrenörün verdiği exosProgressionConfig. Faz reçeteleri exosDecision.ts'te, ESD tabloları exosRules.ts'te durur; burada tekrar yazılmaz.
// Basamağı antrenör seçer; takvim yaşından atanmaz. Uyarılar kaydetmeyi engellemez.
import { exosOf } from '@/data/exos';
import { Phase, phaseRx } from '@/data/exosDecision';
import { ESD_PROTOS, EsdProto } from '@/data/exosRules';
import { FitDay, FitItem } from '@/data/fitness';

export type StageKey = '1' | '2' | '3';
export type ExosStage = { k: StageKey; l: string; who: string; phases: Phase[]; skill: string; plyo: string; stance: string; esd: string; green: [number, number]; redWork: number[] };
export const EXOS_STAGES: ExosStage[] = [
  { k: '1', l: '1. Temel', who: 'Antrenman yaşı düşük ya da spora yeni başlayan', phases: ['Foundational'],
    skill: 'Kapalı beceri (1. adım), önceden bilinen drill. Pozisyon → örüntü, yavaştan hızlıya, uzun yer teması',
    plyo: 'Non-countermovement → stabilize. Öncelik: ağırlık merkezinin kontrolü', stance: 'Diz üstü, yarım diz, base position',
    esd: 'Darbesiz ya da az darbeli makine; sahada doğrusal, reaktif olmayan', green: [0, 60], redWork: [] },
  { k: '2', l: '2. Gelişim', who: 'Orta antrenman yaşı, temel mekaniği oturmuş', phases: ['Hypertrophy', 'Strength'],
    skill: 'Kapalı beceri (1. adım), önceden bilinenden reaktife geçiş. Örüntü → güç, uzundan kısaya yer teması',
    plyo: 'Countermovement → quick stick. Kontrol ve kuvvet üretimi birlikte', stance: 'High split ya da base position → tek bacak',
    esd: 'Darbeli makine; sahada doğrusal ve çok yönlü, reaktif olmayan', green: [60, 75], redWork: [8] },
  { k: '3', l: '3. Performans', who: 'Antrenman yaşı yüksek, ileri düzey', phases: ['Strength', 'Power'],
    skill: 'Açık beceri (2. adım), reaktif drill. Hızlı, kısa yer teması',
    plyo: 'Double contact → continuous. Öncelik: kuvvet üretim kapasitesi', stance: 'Tek bacak → base position (rotasyonel → doğrusal)',
    esd: 'Sahada doğrusal ve çok yönlü, reaktif dahil', green: [66, 100], redWork: [8, 10, 12] },
];
export const stageOf = (days: FitDay[]): ExosStage | null => { const k = days.find((d) => d.stage)?.stage; return EXOS_STAGES.find((s) => s.k === k) ?? null; };
export const phaseNames = (s: ExosStage) => s.phases.map((p) => phaseRx(p)!.l.replace(/ \(.*/, '')).join(' ya da ');

/** Basamağa uyan Green Zone tabloları. Yoğunluk iş / (iş + dinlenme) ile hesaplanan değerdir (GZ-5 kaynakta %67 basılı, hesabı %60). */
export const greenFor = (s: ExosStage): EsdProto[] => ESD_PROTOS.filter((p) => {
  if (!p.calcPct || p.zone !== 'Green Zone') return false;
  const v = Number(p.calcPct.replace('%', ''));
  return v >= s.green[0] && v <= s.green[1];
});
/** Red Zone: iş 8 / 10 / 12 sn, dakikaya tamamlayan dinlenme, 8 / 10 / 12 tekrar */
export const redFor = (s: ExosStage) => s.redWork.flatMap((w) => [8, 10, 12].map((k) => ({ w, r: 60 - w, k })));

const text = (it: FitItem) => { const x = exosOf(it.exercise, it.muscle); return `${it.exercise} | ${x?.pattern ?? ''} | ${x?.sub ?? ''}`.replace(/Non-countermovement/gi, 'NCM'); };
/** Programın basamakla çelişen yerleri */
export function stageWarnings(s: ExosStage, days: FitDay[]): string[] {
  const out: string[] = [], items = days.flatMap((d) => d.items);
  const add = (why: string, xs: FitItem[]) => { const n = [...new Set(xs.map((x) => x.exercise))]; if (n.length) out.push(`${why}: ${n.slice(0, 5).join(', ')}${n.length > 5 ? ` ve ${n.length - 5} hareket daha` : ''}`); };
  days.forEach((d, i) => { const p = phaseRx(d.phase); if (p && !s.phases.includes(p.k)) out.push(`${d.name || `${i + 1}. gün`}: ${p.l} fazı seçili, bu basamakta önerilen ${phaseNames(s)}`); });
  if (s.k === '3') return out;
  const ply = items.filter((x) => /^PLY_/.test(x.muscle)), late = ply.filter((x) => /Double Contact|\bDC\b|Continuous|Advanced Early/i.test(text(x)));
  add('İleri düzey pliometri', late);
  if (s.k === '1') {
    add('Countermovement ile başlayan pliometri (bu basamakta non-countermovement önerilir)', ply.filter((x) => !late.includes(x) && /\bCM\b|Countermovement/i.test(text(x))));
    add('Reaktif (açık) beceri', items.filter((x) => /^MS_\w+Rx$/.test(x.muscle)));
    add('Sağlık topunda ileri duruş', items.filter((x) => /^MB_/.test(x.muscle) && /High Split|Single Leg/i.test(x.exercise)));
    add('Red Zone ESD', items.filter((x) => x.muscle === 'ESD_Red' || /Red Zone/.test(x.exercise)));
  }
  return out;
}
