// Günlük / haftalık / aylık takip: antrenman yükü (dakika × zorluk) ve katılım-uyum.
import { addDays, dateOf, diffDays, keyOf, mondayOf, today } from '@/lib/dates';
import { supabase } from '@/lib/supabase';

export type Period = 'gun' | 'hafta' | 'ay';
export const PERIODS: { k: Period; label: string; n: number }[] = [
  { k: 'gun', label: 'Günlük', n: 14 }, { k: 'hafta', label: 'Haftalık', n: 8 }, { k: 'ay', label: 'Aylık', n: 6 },
];
const AY = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const PROG_MIN = 60; // programda süre yazmıyorsa varsayılan dakika

export type Raw = {
  athletes: { id: string; since: string }[];
  club: { athlete_id: string; day: string; kind: string; minutes: number; load_au: number }[];
  prog: { athlete_id: string; day: string; rpe: number | null; min: number }[];
  well: { athlete_id: string; day: string }[];
  appt: { athlete_id: string; day: string; status: string }[];
  att: { athlete_id: string; day: string; status: string }[];
};

export type Bucket = {
  key: string; label: string; from: string; to: string;
  club: number; match: number; prog: number; load: number;   // yük (AU), sporcu başına ortalama
  sessions: number; minutes: number;
  wellDays: number; possibleDays: number;                    // durum girilen gün / girilebilecek gün
  progDone: number; apptDone: number; apptMissed: number;
  attIn: number; attOut: number;                             // yoklama: geldi / gelmedi
  monotony: number | null; strain: number | null;           // yalnız haftalıkta
};

export const minutesOf = (place: string | null | undefined) => {
  const m = (place ?? '').match(/(\d{2,3})\s*dk/i);
  return m ? Number(m[1]) : PROG_MIN;
};

export async function loadRaw(ids: string[], from: string, to: string): Promise<Raw> {
  if (!ids.length) return { athletes: [], club: [], prog: [], well: [], appt: [], att: [] };
  const [p, c, pc, w, a, at, ts, fs] = await Promise.all([
    supabase.from('profiles').select('id, created_at').in('id', ids),
    supabase.from('club_logs').select('athlete_id, day, kind, minutes, load_au').in('athlete_id', ids).gte('day', from).lte('day', to),
    supabase.from('program_complete').select('athlete_id, day, rpe, minutes, at, programs(place)').in('athlete_id', ids).gte('day', from).lte('day', to),
    supabase.from('wellness').select('athlete_id, day').in('athlete_id', ids).gte('day', from).lte('day', to),
    supabase.from('appointments').select('athlete_id, starts_at, status').in('athlete_id', ids).gte('starts_at', from).lte('starts_at', to + 'T23:59:59'),
    supabase.from('attendance').select('athlete_id, day, status').in('athlete_id', ids).gte('day', from).lte('day', to),
    // Antrenman günlüğü: tamamlanan seanslar (süre × RPE) AKM programı yüküne eklenir
    supabase.from('train_sessions').select('athlete_id, day, rpe, minutes').in('athlete_id', ids).gte('day', from).lte('day', to).not('done_at', 'is', null),
    supabase.from('fit_sessions').select('athlete_id, day, rpe, minutes').in('athlete_id', ids).gte('day', from).lte('day', to), // salon programı
  ]);
  type TS = { athlete_id: string; day: string; rpe: number | null; minutes: number | null };
  type PC = { athlete_id: string; day: string | null; rpe: number | null; minutes?: number | null; at: string; programs: { place: string | null } | null };
  return {
    athletes: ((p.data ?? []) as { id: string; created_at?: string }[]).map((x) => ({ id: x.id, since: (x.created_at ?? '2000-01-01').slice(0, 10) })),
    club: (c.data ?? []) as Raw['club'],
    prog: [
      ...((pc.data ?? []) as unknown as PC[]).map((x) => ({ athlete_id: x.athlete_id, day: x.day ?? x.at.slice(0, 10), rpe: x.rpe, min: x.minutes || minutesOf(x.programs?.place) })),
      ...([...(ts.data ?? []), ...(fs.data ?? [])] as TS[]).map((x) => ({ athlete_id: x.athlete_id, day: x.day, rpe: x.rpe, min: x.minutes ?? 0 })),
    ],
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

export const dailyLoad = (r: Raw, id: string, day: string) =>
  r.club.filter((c) => c.athlete_id === id && c.day === day).reduce((s, c) => s + (c.load_au ?? 0), 0)
  + r.prog.filter((p) => p.athlete_id === id && p.day === day).reduce((s, p) => s + (p.rpe ?? 0) * p.min, 0);

/** Kovalar; birden fazla sporcu varsa yük ve sayılar sporcu başına ortalama, katılım toplam üzerinden */
export function aggregate(r: Raw, period: Period, n: number, end = today()): Bucket[] {
  const ids = r.athletes.map((a) => a.id);
  const k = Math.max(1, ids.length);
  return buckets(period, n, end).map((b) => {
    const inB = (d: string) => d >= b.from && d <= b.to;
    const club = r.club.filter((c) => inB(c.day));
    const prog = r.prog.filter((p) => inB(p.day));
    const appt = r.appt.filter((a) => inB(a.day));
    const clubL = club.filter((c) => c.kind !== 'Maç').reduce((s, c) => s + (c.load_au ?? 0), 0);
    const matchL = club.filter((c) => c.kind === 'Maç').reduce((s, c) => s + (c.load_au ?? 0), 0);
    const progL = prog.reduce((s, p) => s + (p.rpe ?? 0) * p.min, 0);
    let possible = 0;
    for (const a of r.athletes) {
      const f = a.since > b.from ? a.since : b.from; const t = b.to < end ? b.to : end;
      if (t >= f) possible += diffDays(f, t) + 1;
    }
    let monotony: number | null = null, strain: number | null = null;
    if (period === 'hafta') {
      const per = ids.map((id) => {
        const days = Array.from({ length: 7 }, (_, i) => dailyLoad(r, id, addDays(b.from, i)));
        const m = days.reduce((s, x) => s + x, 0) / 7;
        const sd = Math.sqrt(days.reduce((s, x) => s + (x - m) ** 2, 0) / 7);
        return m > 0 && sd > 0 ? { mono: m / sd, strain: m * 7 * (m / sd) } : null;
      }).filter(Boolean) as { mono: number; strain: number }[];
      if (per.length) { monotony = per.reduce((s, x) => s + x.mono, 0) / per.length; strain = per.reduce((s, x) => s + x.strain, 0) / per.length; }
    }
    return {
      ...b, club: clubL / k, match: matchL / k, prog: progL / k, load: (clubL + matchL + progL) / k,
      sessions: (club.length + prog.length) / k, minutes: (club.reduce((s, c) => s + (c.minutes ?? 0), 0) + prog.reduce((s, p) => s + p.min, 0)) / k,
      wellDays: r.well.filter((w) => inB(w.day) && w.day <= end).length, possibleDays: possible,
      attIn: r.att.filter((a) => inB(a.day) && a.status === 'geldi').length, attOut: r.att.filter((a) => inB(a.day) && a.status === 'gelmedi').length,
      progDone: prog.length / k, apptDone: appt.filter((a) => a.status === 'yapildi').length, apptMissed: appt.filter((a) => a.status === 'gelmedi').length,
      monotony, strain,
    };
  });
}

/** Akut:kronik yük oranı (son 7 gün / son 28 günün haftalık ortalaması), sporcu başına */
export function acwr(r: Raw, id: string, end = today()) {
  let a = 0, c = 0; const weeks = new Set<number>();
  for (let i = 0; i < 28; i++) { const l = dailyLoad(r, id, addDays(end, -i)); c += l; if (i < 7) a += l; if (l > 0) weeks.add(Math.floor(i / 7)); }
  // Kronik yük için 4 haftanın en az 3'ünde kayıt olmalı; yoksa oran yanıltıcı olur
  return c > 0 && weeks.size >= 3 ? { acute: a, chronic: c / 4, ratio: a / (c / 4) } : null;
}

/** Akut/kronik oranın yorumu. Eşikler antrenörün belirlediği yorum aralıklarıdır; tıbbi değerlendirme değildir. */
export type AcwrBand = { k: 'dusuk' | 'dengeli' | 'artan' | 'yogun'; text: string };
export const acwrBand = (r: number): AcwrBand =>
  r >= 1.5 ? { k: 'yogun', text: 'Yoğun yük haftası · Dinlenme önemli' }
    : r > 1.3 ? { k: 'artan', text: 'Artan yük · Yakın takip' }
      : r >= 0.8 ? { k: 'dengeli', text: 'Dengeli yüklenme · Sakatlık riski düşük' }
        : { k: 'dusuk', text: 'Düşük yük / Toparlanma dönemi' };

/** Takım listesi için: seçili kovadaki sporcu bazlı satırlar */
export function perAthlete(r: Raw, from: string, to: string, end = today()) {
  return r.athletes.map((a) => {
    const one: Raw = {
      athletes: [a], club: r.club.filter((x) => x.athlete_id === a.id), prog: r.prog.filter((x) => x.athlete_id === a.id),
      well: r.well.filter((x) => x.athlete_id === a.id), appt: r.appt.filter((x) => x.athlete_id === a.id), att: r.att.filter((x) => x.athlete_id === a.id),
    };
    const inB = (d: string) => d >= from && d <= to;
    const load = one.club.filter((c) => inB(c.day)).reduce((s, c) => s + (c.load_au ?? 0), 0) + one.prog.filter((p) => inB(p.day)).reduce((s, p) => s + (p.rpe ?? 0) * p.min, 0);
    const f = a.since > from ? a.since : from; const t = to < end ? to : end;
    const possible = t >= f ? diffDays(f, t) + 1 : 0;
    return {
      id: a.id, load, sessions: one.club.filter((c) => inB(c.day)).length + one.prog.filter((p) => inB(p.day)).length,
      wellPct: possible ? one.well.filter((w) => inB(w.day)).length / possible : null,
      progDone: one.prog.filter((p) => inB(p.day)).length,
      attPct: (() => { const i = one.att.filter((x) => inB(x.day) && x.status === 'geldi').length, o = one.att.filter((x) => inB(x.day) && x.status === 'gelmedi').length; return i + o ? i / (i + o) : null; })(),
      acwr: acwr(one, a.id, end)?.ratio ?? null,
    };
  });
}
