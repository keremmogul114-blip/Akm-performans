// Ölçüm raporu için otomatik değerlendirme: güçlü yanlar, gelişim alanları, değişim, öneriler.
// Kurallara dayalı; yalnızca girilen verilerden ve antrenörün normlarından üretilir.
import { Norm } from '@/data/mock';
import { gradeOf, NormRow } from '@/data/norms';
import { fmsTotal, Latest, testByKey } from '@/data/tests';
import { dec } from '@/theme';

type T = { test_key: string; value: number; tested_on: string };

const ADVICE: Record<string, string> = {
  'SÜRAT · ÇEVİKLİK': 'Kısa mesafe hızlanma (10–20 m), yön değiştirme ve tekrarlı sprint çalışmaları',
  'GÜÇ': 'Pliometri (sıçrama-iniş), sağlık topu atışları ve olimpik türev hareketler',
  'MAKSİMAL KUVVET': 'Temel kuvvet hareketlerinde (squat, deadlift, itiş-çekiş) kademeli yüklenme',
  'DAYANIKLILIK': 'MAS’a dayalı interval koşular ve küçük alan oyunları',
  'ESNEKLİK': 'Günlük mobilite rutini ve antrenman sonrası esneme',
  'DENGE': 'Tek ayak denge ve propriosepsiyon çalışmaları',
  'HAREKET KALİTESİ (FMS)': 'Düzeltici egzersizler: kalça-omuz mobilitesi ve gövde stabilitesi',
  'FİZYOLOJİK': 'Aerobik kapasite ve toparlanma (uyku, beslenme) takibi',
};

const RL = [
  ['fms_hs', 'Hurdle step'], ['fms_il', 'Inline lunge'], ['fms_sm', 'Shoulder mobility'], ['fms_aslr', 'Aktif düz bacak kaldırma'], ['fms_rs', 'Rotasyonel stabilite'],
  ['back_scratch', 'Back-scratch'], ['sls', 'Tek ayak duruş'], ['slt', 'Tek ayak üçlü sıçrama'], ['mb_rot', 'Sağlık topu rotasyon atışı'],
] as const;

export function insights(tests: T[], L: Latest, norms: NormRow[], sex?: string | null, birthYear?: number | null, extra: { bmi?: number | null; fat?: number | null } = {}) {
  const strengths: string[] = [], focus: string[] = [], trend: string[] = [], advice = new Set<string>();
  const ageAt = (on: string) => (birthYear ? Number(on.slice(0, 4)) - birthYear : null);

  // Normlara göre
  const graded: { key: string; g: Norm; cat: string; name: string }[] = [];
  for (const [key, v] of Object.entries(L)) {
    if (!v) continue;
    const def = testByKey(key); if (!def) continue;
    const g = gradeOf(norms, key, v.value, sex, ageAt(v.on));
    if (g) graded.push({ key, g, cat: def.cat, name: def.name });
  }
  for (const x of graded.filter((x) => x.g === 'Çok iyi' || x.g === 'İyi')) strengths.push(`${x.name}: ${x.g.toLocaleLowerCase('tr')} seviyede`);
  for (const x of graded.filter((x) => x.g === 'Zayıf' || x.g === 'Ort. altı')) {
    focus.push(`${x.name}: ${x.g === 'Zayıf' ? 'zayıf' : 'ortalamanın altında'}`);
    if (ADVICE[x.cat]) advice.add(ADVICE[x.cat]);
  }

  // İlk ölçümden bu yana değişim (en az 2 ölçüm)
  const by = new Map<string, T[]>();
  for (const t of tests) by.set(t.test_key, [...(by.get(t.test_key) ?? []), t]);
  const changes: { name: string; pct: number; txt: string }[] = [];
  for (const [key, rs] of by) {
    const def = testByKey(key);
    if (!def || rs.length < 2 || ['ANTROPOMETRİ', 'ÇEVRE ÖLÇÜMLERİ', 'DERİ KIVRIMI', 'BİREYSEL', 'HAREKET KALİTESİ (FMS)'].includes(def.cat)) continue;
    const s = [...rs].sort((a, b) => (a.tested_on < b.tested_on ? -1 : 1));
    const a = Number(s[0].value), b = Number(s[s.length - 1].value);
    if (!a) continue;
    const pct = ((b - a) / Math.abs(a)) * 100 * (def.lowBetter ? -1 : 1);
    changes.push({ name: def.name, pct, txt: `${def.name}: ${dec(a, def.dp)} → ${dec(b, def.dp)} ${def.unit}` });
  }
  changes.sort((x, y) => y.pct - x.pct);
  for (const c of changes.filter((c) => c.pct >= 2).slice(0, 4)) trend.push(`${c.txt} (%${dec(c.pct, 1)} gelişim)`);
  for (const c of changes.filter((c) => c.pct <= -3).slice(-3)) {
    trend.push(`${c.txt} (%${dec(-c.pct, 1)} gerileme)`);
    focus.push(`${c.name} ilk ölçüme göre geriledi`);
  }

  // Sağ / sol farkları
  for (const [k, name] of RL) {
    const r = L[`${k}_r`]?.value, l = L[`${k}_l`]?.value;
    if (r == null || l == null) continue;
    const fms = k.startsWith('fms_');
    const diff = fms ? Math.abs(r - l) : (Math.abs(r - l) / Math.max(r, l)) * 100;
    if (fms ? diff >= 1 : diff >= 15) {
      focus.push(`${name}: sağ-sol farkı ${fms ? `${diff} puan` : `%${dec(diff, 0)}`} (${r < l ? 'sağ' : 'sol'} taraf zayıf)`);
      advice.add('Zayıf tarafa ağırlık veren tek taraflı (unilateral) çalışmalar');
    }
  }
  // FMS
  const fms = fmsTotal(L);
  if (fms != null) {
    if (fms <= 14) { focus.push(`FMS toplamı ${fms}/21 (14 ve altı sakatlık riskiyle ilişkilendirilir)`); advice.add(ADVICE['HAREKET KALİTESİ (FMS)']); }
    else strengths.push(`FMS toplamı ${fms}/21`);
  }
  const zeros = Object.entries(L).filter(([k, v]) => k.startsWith('fms_') && v?.value === 0);
  if (zeros.length) focus.push('FMS testlerinde ağrı (0 puan) var: bir sağlık profesyoneline danışılmalı');
  // Vücut kompozisyonu (yetişkin aralıkları yalnızca bilgi amaçlı)
  if (extra.bmi != null && birthYear && Number(new Date().getFullYear()) - birthYear >= 18) {
    if (extra.bmi >= 25) focus.push(`VKİ ${dec(extra.bmi, 1)} (25 üzeri)`);
  }
  if (L.uyku && L.uyku.value < 8 && birthYear && new Date().getFullYear() - birthYear < 18) {
    focus.push(`Günlük uyku ${dec(L.uyku.value, 1)} saat (gençlerde 8–10 saat önerilir)`);
    advice.add('Uyku düzeni: her gün aynı saatte yatıp kalkma, ekran süresini azaltma');
  }

  const parts: string[] = [];
  if (strengths.length) parts.push(`Öne çıkan yönler: ${strengths.slice(0, 3).join('; ')}.`);
  if (trend.length && changes[0]?.pct >= 2) parts.push(`En belirgin gelişim ${changes[0].name.toLocaleLowerCase('tr')} testinde (%${dec(changes[0].pct, 1)}).`);
  if (focus.length) parts.push(`Öncelikli gelişim alanları: ${focus.slice(0, 3).join('; ')}.`);
  if (!parts.length) parts.push(graded.length ? 'Ölçümler genel olarak ortalama seviyede.' : 'Değerlendirme için norm girilmiş test ya da en az iki ölçüm gerekir.');
  return { summary: parts.join(' '), strengths, focus, trend, advice: [...advice] };
}
