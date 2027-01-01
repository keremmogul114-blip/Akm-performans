// Günlük / haftalık / aylık takip: dönemlere bölme ve katılım-uyum. Yük hesabı yalnız yuk.ts içindedir.
import { addDays, dateOf, diffDays, keyOf, mondayOf, today } from '@/lib/dates';
import { readAll } from '@/lib/readAll';
import { supabase } from '@/lib/supabase';

import { arasi, Cift, Oran, topla, Toplam, Yuk, YUK_COLS, yukOrani } from './yuk';

export type Period = 'gun' | 'hafta' | 'ay';
export const PERIODS: { k: Period; label: string; n: number }[] = [
  { k: 'gun', label: 'Günlük', n: 14 }, { k: 'hafta', label: 'Haftalık', n: 8 }, { k: 'ay', label: 'Aylık', n: 6 },
];
const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export type Raw = {
  athletes: { id: string; since: string }[];
  loads: Yuk[];
  well: { athlete_id: string; day: string }[];
  appt: { athlete_id: string; day: string; status: string }[];
  att: { athlete_id: string; day: string; status: string }[];
};

export type Bucket = {
  key: string; label: string; from: string; to: string;
  club: number; match: number; prog: number; load: number;   // yük (AU), sporcu başına ortalama
  sessions: number; minutes: number; sum: Toplam;            // sum: bütün sporcuların toplamı (eksik sayıları dahil)
  wellDays: number; possibleDays: number;                    // durum girilen gün / girilebilecek gün
  progDone: number; apptDone: number; apptMissed: number;
  attIn: number; attOut: number;                             // yoklama: geldi / gelmedi
  monotony: number | null; strain: number | null;           // yalnız haftalıkta
};

/** Bütün kaynaklardan antrenmanlar (kulüp, program, günlük, salon). Okunamazsa hata verir: yarım liste düşük yük sanılmasın */
export const loadYuk = (ids: string[], from: string, to: string) => (ids.length
  ? readAll<Yuk>((a, b) => supabase.from('training_loads').select(YUK_COLS).in('athlete_id', ids).gte('day', from).lte('day', to).order('day').order('source').order('source_id').range(a, b))
  : Promise.resolve([]));

export type Duzeltme = Cift & { id: number; field: 'sure' | 'rpe' | 'tur' | 'cift'; old_value: string | null; edited_by: string | null; at: string };
export const loadDuzeltme = (id: string) => readAll<Duzeltme>((a, b) => supabase.from('load_edits').select('id, source, source_id, field, old_value, new_value, edited_by, at').eq('athlete_id', id).order('id').range(a, b));
type Kayit = Pick<Yuk, 'source' | 'source_id'>;
export const duzelt = async (y: Kayit, v: { minutes?: number; rpe?: number; kind?: string }) =>
  !(await supabase.rpc('load_correct', { p_source: y.source, p_id: y.source_id, p_minutes: v.minutes ?? null, p_rpe: v.rpe ?? null, p_kind: v.kind ?? null })).error;
/** ayni: cikan toplamdan düşer, kalan sayılır. Hiçbir kayıt silinmez */
export const ciftKarar = async (cikan: Kayit, kalan: Kayit, ayni: boolean) =>
  !(await supabase.rpc('load_same', { p_source: cikan.source, p_id: cikan.source_id, p_other_source: kalan.source, p_other_id: kalan.source_id, p_same: ayni })).error;

export async function loadRaw(ids: string[], from: string, to: string): Promise<Raw> {
  if (!ids.length) return { athletes: [], loads: [], well: [], appt: [], att: [] };
  const [p, loads, w, a, at] = await Promise.all([
    supabase.from('profiles').select('id, created_at').in('id', ids),
    loadYuk(ids, from, to),
    supabase.from('wellness').select('athlete_id, day').in('athlete_id', ids).gte('day', from).lte('day', to),
    supabase.from('appointments').select('athlete_id, starts_at, status').in('athlete_id', ids).gte('starts_at', from).lte('starts_at', to + 'T23:59:59'),
    supabase.from('attendance').select('athlete_id, day, status').in('athlete_id', ids).gte('day', from).lte('day', to),
  ]);
  return {
    athletes: ((p.data ?? []) as { id: string; created_at?: string }[]).map((x) => ({ id: x.id, since: (x.created_at ?? '2000-01-01').slice(0, 10) })),
    loads,
    well: (w.data ?? []) as Raw['well'],
    appt: ((a.data ?? []) as { athlete_id: string; starts_at: string; status: string }[]).map((x) => ({ athlete_id: x.athlete_id, day: x.starts_at.slice(0, 10), status: x.status })),
    att: (at.data ?? []) as Raw['att'],
  };
}

/** Dönem başlangıcı (en eski kova) */
export function rangeOf(period: Period, n: number, end = today()) {
  if (period === 'gun') return addDays(end, -(n - 1));
  if (period === 'hafta') return addDays(mondayOf(end), -7 * (n - 1));
  const d = dateOf(end); d.setDate(1); d.setMonth(d.getMonth() - (n - 1));
  return keyOf(d);
}

function buckets(period: Period, n: number, end: string) {
  const out: { key: string; label: string; from: string; to: string }[] = [];
  for (let i = n - 1; i >= 0; i--) {
    if (period === 'gun') {
      const k = addDays(end, -i);
      out.push({ key: k, label: `${k.slice(8)}.${k.slice(5, 7)}`, from: k, to: k });
    } else if (period === 'hafta') {
      const f = addDays(mondayOf(end), -7 * i);
      out.push({ key: f, label: `${f.slice(8)}.${f.slice(5, 7)}`, from: f, to: addDays(f, 6) });
    } else {
      const d = dateOf(end); d.setDate(1); d.setMonth(d.getMonth() - i);
      const f = keyOf(d); const e = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      out.push({ key: f, label: `${AY[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`, from: f, to: keyOf(e) });
    }
  }
  return out;
}

export const dailyLoad = (r: Raw, id: string, day: string) => topla(r.loads.filter((x) => x.athlete_id === id && x.day === day)).load;

/** Kovalar; birden fazla sporcu varsa yük ve sayılar sporcu başına ortalama, katılım toplam üzerinden */
export function aggregate(r: Raw, period: Period, n: number, end = today()): Bucket[] {
  const ids = r.athletes.map((a) => a.id);
  const k = Math.max(1, ids.length);
  return buckets(period, n, end).map((b) => {
    const inB = (d: string) => d >= b.from && d <= b.to;
    const mine = arasi(r.loads, b.from, b.to), sum = topla(mine);
    const of = (f: (y: Yuk) => boolean) => topla(mine.filter(f)).load;
    const appt = r.appt.filter((a) => inB(a.day));
    const clubL = of((y) => y.kind === 'takim'), matchL = of((y) => y.kind === 'mac');
    let possible = 0;
    for (const a of r.athletes) {
      const f = a.since > b.from ? a.since : b.from; const t = b.to < end ? b.to : end;
      if (t >= f) possible += diffDays(f, t) + 1;
    }
    let monotony: number | null = null, strain: number | null = null;
    if (period === 'hafta' && !sum.eksik) { // eksik günle dağılım hesaplanmaz
      const per = ids.map((id) => {
        const days = Array.from({ length: 7 }, (_, i) => dailyLoad(r, id, addDays(b.from, i)));
        const m = days.reduce((s, x) => s + x, 0) / 7;
        const sd = Math.sqrt(days.reduce((s, x) => s + (x - m) ** 2, 0) / 7);
        return m > 0 && sd > 0 ? { mono: m / sd, strain: m * 7 * (m / sd) } : null;
      }).filter(Boolean) as { mono: number; strain: number }[];
      if (per.length) { monotony = per.reduce((s, x) => s + x.mono, 0) / per.length; strain = per.reduce((s, x) => s + x.strain, 0) / per.length; }
    }
    return {
      ...b, club: clubL / k, match: matchL / k, prog: (sum.load - clubL - matchL) / k, load: sum.load / k, sum,
      sessions: sum.n / k, minutes: sum.minutes / k,
      wellDays: r.well.filter((w) => inB(w.day) && w.day <= end).length, possibleDays: possible,
      attIn: r.att.filter((a) => inB(a.day) && a.status === 'geldi').length, attOut: r.att.filter((a) => inB(a.day) && a.status === 'gelmedi').length,
      progDone: topla(mine.filter((y) => y.source !== 'kulup')).n / k, apptDone: appt.filter((a) => a.status === 'yapildi').length, apptMissed: appt.filter((a) => a.status === 'gelmedi').length,
      monotony, strain,
    };
  });
}

/** Akut:kronik yük oranı, sporcu başına (kural ve koşullar yuk.ts) */
export const acwr = (r: Raw, id: string, end = today()): Oran => yukOrani(r.loads.filter((x) => x.athlete_id === id), end);
export const NEDEN: Record<Oran['neden'], string> = { '': '', gecmis: 'Yeterli geçmiş yok: 4 haftalık kayıt gerekir', haftalar: 'Yeterli geçmiş yok: 4 haftanın en az 3’ünde yük kaydı gerekir' };

/** Akut/kronik oranın yorumu. Eşikler antrenörün belirlediği yorum aralıklarıdır; tıbbi değerlendirme değildir. */
export type AcwrBand = { k: 'dusuk' | 'dengeli' | 'artan' | 'yogun'; text: string };
export const acwrBand = (r: number): AcwrBand =>
  r >= 1.5 ? { k: 'yogun', text: 'Son 4 haftanın belirgin üstünde · Dinlenmeyi gözden geçir' }
    : r > 1.3 ? { k: 'artan', text: 'Artan yük · Yakın takip' }
      : r >= 0.8 ? { k: 'dengeli', text: 'Son 4 haftaya yakın yük' }
        : { k: 'dusuk', text: 'Düşük yük / Toparlanma dönemi' };

/** Takım listesi için: seçili kovadaki sporcu bazlı satırlar */
export function perAthlete(r: Raw, from: string, to: string, end = today()) {
  return r.athletes.map((a) => {
    const own = <T extends { athlete_id: string }>(x: T[]) => x.filter((y) => y.athlete_id === a.id);
    const loads = own(r.loads), well = own(r.well), att = own(r.att), mine = arasi(loads, from, to), sum = topla(mine), o = yukOrani(loads, end);
    const inB = (d: string) => d >= from && d <= to;
    const f = a.since > from ? a.since : from; const t = to < end ? to : end;
    const possible = t >= f ? diffDays(f, t) + 1 : 0;
    return {
      id: a.id, load: sum.load, sessions: sum.n, minutes: sum.minutes, rpe: sum.rpe, eksik: sum.eksik,
      wellPct: possible ? well.filter((w) => inB(w.day)).length / possible : null,
      progDone: topla(mine.filter((y) => y.source !== 'kulup')).n,
      attPct: (() => { const i = att.filter((x) => inB(x.day) && x.status === 'geldi').length, o = att.filter((x) => inB(x.day) && x.status === 'gelmedi').length; return i + o ? i / (i + o) : null; })(),
      acwr: o.ratio, acwrEksik: o.eksik,
    };
  });
}
