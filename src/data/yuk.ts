// Antrenman yükünün TEK hesap yeri: iç yük = dakika × RPE (AU). Ekranlar, raporlar, Excel ve haftalık bildirim bunu kullanır.
// Kaynak: training_loads görünümü (0038). Süre ya da RPE eksikse yük bilinmiyor demektir; 0 sayılmaz, tahmin edilmez.
// GPS gibi dış yük (mesafe, hız) burada toplanmaz. Dosyanın hiçbir bağımlılığı yoktur: supabase/functions/push/yuk.ts birebir kopyasıdır.
export type Tur = 'salon' | 'saha' | 'bireysel' | 'takim' | 'mac' | 'kardiyo' | 'diger';
export const TURLER: { k: Tur; l: string }[] = [
  { k: 'salon', l: 'Salon' }, { k: 'saha', l: 'Saha' }, { k: 'bireysel', l: 'Bireysel' }, { k: 'takim', l: 'Takım' }, { k: 'mac', l: 'Maç' }, { k: 'kardiyo', l: 'Kardiyo' }, { k: 'diger', l: 'Diğer' },
];
export type Yuk = {
  source: 'kulup' | 'program' | 'gunluk' | 'salon' | 'salon_eski'; source_id: string; athlete_id: string; day: string; kind: Tur; title: string;
  minutes: number | null; rpe: number | null; load_au: number | null; status: 'tam' | 'rpe_eksik' | 'sure_eksik' | 'ikisi_eksik';
  created_at: string; created_by: string | null; scope: 'eski' | 'yeni'; same_as: string | null;
};
export type Cift = { source: string; source_id: string; new_value: string | null };

export const YUK_COLS = 'source, source_id, athlete_id, day, kind, title, minutes, rpe, load_au, status, created_at, created_by, scope, same_as';
export const icYuk = (minutes: number | null | undefined, rpe: number | null | undefined) => (minutes && rpe ? minutes * rpe : null);
export const kimlik = (x: { source: string; source_id: string }) => `${x.source}:${x.source_id}`;

const GUN = 86400000;
const ekle = (k: string, n: number) => new Date(Date.parse(`${k}T00:00:00Z`) + n * GUN).toISOString().slice(0, 10);
const fark = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / GUN);
const pazartesi = (k: string) => ekle(k, -((new Date(`${k}T00:00:00Z`).getUTCDay() + 6) % 7));

/** Antrenörün "aynı antrenman" dediği ikinci kayıt toplama girmez. Öteki kayıt silinmişse yeniden sayılır */
export function sayilan(rows: Yuk[]): Yuk[] {
  const var_ = new Set(rows.map(kimlik));
  return rows.filter((r) => !r.same_as || !var_.has(r.same_as));
}

export type Toplam = { n: number; load: number; minutes: number; rpe: number | null; eksik: number; suresiz: number; rpesiz: number };
/** Seans sayısı, yazılan dakikalar, bilinen yük ve kaç kaydın eksik olduğu. Ortalama RPE yalnız RPE'si yazılanlardan */
export function topla(rows: Yuk[]): Toplam {
  const s = sayilan(rows), r = s.filter((x) => x.rpe != null);
  return {
    n: s.length, load: s.reduce((t, x) => t + (x.load_au ?? 0), 0), minutes: s.reduce((t, x) => t + (x.minutes ?? 0), 0),
    rpe: r.length ? r.reduce((t, x) => t + x.rpe!, 0) / r.length : null,
    eksik: s.filter((x) => x.load_au == null).length, suresiz: s.filter((x) => x.minutes == null).length, rpesiz: s.filter((x) => x.rpe == null).length,
  };
}
export const arasi = (rows: Yuk[], from: string, to: string) => rows.filter((r) => r.day >= from && r.day <= to);
export const turDagilimi = (rows: Yuk[]) => TURLER.map((t) => ({ ...t, ...topla(rows.filter((r) => r.kind === t.k)) })).filter((t) => t.n);

/** Bu hafta (pazartesiden bugüne) ve geçen haftanın aynı gününe kadarki kısmı */
export function haftaKiyas(rows: Yuk[], end: string) {
  const p = pazartesi(end), bu = topla(arasi(rows, p, end)), gecen = topla(arasi(rows, ekle(p, -7), ekle(end, -7)));
  // Eksik kayıt varken yüzde vermek yanıltır
  return { bu, gecen, degisim: gecen.load > 0 && !bu.eksik && !gecen.eksik ? bu.load / gecen.load - 1 : null };
}

/** Veliye sade cümle: AU ve oran geçmez */
export function haftaCumlesi(rows: Yuk[], end: string): string {
  const { bu, gecen, degisim } = haftaKiyas(rows, end);
  if (!bu.n) return 'Bu hafta henüz kayıtlı antrenman yok.';
  const ilk = `Bu hafta ${bu.n} antrenman${bu.minutes ? `, toplam ${bu.minutes} dakika${bu.suresiz ? ' (bazılarının süresi yazılmadı)' : ''}` : ''}.`;
  if (degisim == null) return bu.eksik || gecen.eksik ? `${ilk} Bazı antrenmanların bilgisi eksik olduğu için geçen haftayla karşılaştırılmadı.` : ilk;
  const d = degisim > 0.3 ? 'Geçen haftanın aynı günlerinden belirgin biçimde daha yoğun.' : degisim > 0.1 ? 'Geçen haftanın aynı günlerinden biraz daha yoğun.'
    : degisim < -0.3 ? 'Geçen haftanın aynı günlerinden belirgin biçimde daha hafif.' : degisim < -0.1 ? 'Geçen haftanın aynı günlerinden biraz daha hafif.' : 'Geçen haftanın aynı günlerine benzer yoğunlukta.';
  return `${ilk} ${d}`;
}

/** Oran için bitişten kaç gün geriye okunmalı: 28 günlük pencere + geçmişin yeterli olup olmadığını görmek için bir 28 gün daha */
export const ORAN_GUN = 55;
export type Oran = { ratio: number | null; acute: number; chronic: number; eksik: number; neden: '' | 'gecmis' | 'haftalar' };
/** Son 7 günün yükü ÷ son 4 haftanın haftalık ortalaması. 28 günlük geçmiş ve 4 haftanın en az 3'ünde yük yoksa oran verilmez. Sakatlık tahmini değildir */
export function yukOrani(rows: Yuk[], end: string): Oran {
  const mine = sayilan(rows).filter((r) => r.day <= end), pencere = mine.filter((r) => fark(r.day, end) < 28);
  const au = (x: Yuk[]) => x.reduce((s, r) => s + (r.load_au ?? 0), 0);
  const acute = au(pencere.filter((r) => fark(r.day, end) < 7)), chronic = au(pencere) / 4, eksik = pencere.filter((r) => r.load_au == null).length;
  const hafta = new Set(pencere.filter((r) => r.load_au).map((r) => Math.floor(fark(r.day, end) / 7))).size;
  const neden = !mine.some((r) => fark(r.day, end) >= 27) ? 'gecmis' : hafta < 3 ? 'haftalar' : '';
  return { ratio: neden ? null : acute / chronic, acute, chronic, eksik, neden };
}
/** Antrenöre "yük arttı" uyarısı: oran 1,5 üstü, geçmiş yeterli ve eksik kayıt yok. Karar antrenörün */
export const YUK_ARTIS = 1.5;
export function yukArtti(rows: Yuk[], end: string): number | null {
  const o = yukOrani(rows, end);
  return o.ratio != null && !o.eksik && o.ratio > YUK_ARTIS ? o.ratio : null;
}

/** Aynı antrenman iki yere yazılmış olabilir mi? Yalnız aday bulur; kararı antrenör verir. Kulüp antrenmanı ile kişisel program aynı güne düşebilir, sorulmaz */
export function ciftAdaylari(rows: Yuk[], kararlar: Cift[] = []): [Yuk, Yuk][] {
  const sorulan = new Set(kararlar.flatMap((k) => { const o = (k.new_value ?? '').replace(/^(ayni|farkli):/, ''), b = kimlik(k); return [`${b}|${o}`, `${o}|${b}`]; }));
  const s = sayilan(rows), out: [Yuk, Yuk][] = [];
  const genel = (t: Tur) => t === 'bireysel' || t === 'diger', ortak = (t: Tur) => t === 'takim' || t === 'mac';
  for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) {
    const a = s[i], b = s[j];
    if (a.athlete_id !== b.athlete_id || a.day !== b.day || sorulan.has(`${kimlik(a)}|${kimlik(b)}`)) continue;
    const ayni = a.source === b.source
      ? a.source === 'kulup' && a.kind === b.kind && a.minutes === b.minutes && a.rpe === b.rpe // iki kez gönderilmiş form
      : a.kind === b.kind || (!ortak(a.kind) && !ortak(b.kind) && (genel(a.kind) || genel(b.kind)));
    if (ayni) out.push(a.load_au == null && b.load_au != null ? [b, a] : [a, b]); // ilk kayıt sayılmaya devam eder: bilgisi tam olan
  }
  return out;
}
