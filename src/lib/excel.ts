// Seçilen dönemin verilerini Excel dosyası olarak indirir (web). Kütüphane yalnız tıklanınca yüklenir.
import { ATT_LABEL } from '@/data/attendance';
import { testByKey } from '@/data/tests';
import { loadRaw, perAthlete } from '@/data/tracking';
import { addDays, trDate } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';

type Cell = string | number | null;
const B = (v: string) => ({ value: v, fontWeight: 'bold' as const, backgroundColor: '#E6F5EF' });
const num = (x: unknown) => (x == null || x === '' ? null : Number(x));
const r1 = (x: number | null) => (x == null ? null : Math.round(x * 100) / 100);

export async function exportExcel(people: Profile[], from: string, to: string) {
  const ids = people.map((p) => p.id);
  const who = new Map(people.map((p) => [p.id, p]));
  const name = (id: string) => who.get(id)?.full_name ?? '—';
  const base = (id: string): Cell[] => [who.get(id)?.athlete_no ?? null, name(id), who.get(id)?.team_group ?? ''];

  const [raw, w, logs, pc, tr, cmj, gps, appt, att, tl, fs] = await Promise.all([
    loadRaw(ids, addDays(to, -27) < from ? addDays(to, -27) : from, to),
    supabase.from('wellness').select('*').in('athlete_id', ids).gte('day', from).lte('day', to).order('day'),
    supabase.from('club_logs').select('*').in('athlete_id', ids).gte('day', from).lte('day', to).order('day'),
    supabase.from('program_complete').select('athlete_id, day, rpe, at, programs(title, place)').in('athlete_id', ids).gte('day', from).lte('day', to),
    supabase.from('test_results').select('athlete_id, test_key, value, tested_on').in('athlete_id', ids).gte('tested_on', from).lte('tested_on', to).order('tested_on'),
    supabase.from('cmj_checks').select('*').in('athlete_id', ids).gte('day', from).lte('day', to).order('day'),
    supabase.from('gps_data').select('*').in('athlete_id', ids).gte('session_date', from).lte('session_date', to).order('session_date'),
    supabase.from('appointments').select('athlete_id, starts_at, minutes, status, note').in('athlete_id', ids).gte('starts_at', from).lte('starts_at', to + 'T23:59:59').order('starts_at'),
    supabase.from('attendance').select('athlete_id, day, session, status').in('athlete_id', ids).gte('day', from).lte('day', to).order('day'),
    supabase.from('train_sessions').select('athlete_id, day, title, source, note, rpe, minutes, done_at, train_blocks(name, position, metrics, train_sets(position, target, actual, done, added_by))')
      .in('athlete_id', ids).gte('day', from).lte('day', to).order('day'),
    supabase.from('fit_sessions').select('athlete_id, day, title, rpe, minutes').in('athlete_id', ids).gte('day', from).lte('day', to),
  ]);

  const rows = perAthlete(raw, from, to, to);
  const H = (...h: string[]) => h.map(B);
  const ozet = [H('No', 'Sporcu', 'Grup', 'Toplam yük (AU)', 'Seans', 'Akut/kronik oran', 'Katılım %', 'Durum girişi %', 'Tamamlanan program'),
    ...rows.map((r) => [...base(r.id), Math.round(r.load), r.sessions, r1(r.acwr), r.attPct == null ? null : Math.round(r.attPct * 100), r.wellPct == null ? null : Math.round(r.wellPct * 100), r.progDone])];
  type Y = { athlete_id: string; day: string; session: string; status: string };
  const yoklama = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Seans', 'Durum'),
    ...((att.data ?? []) as Y[]).map((x) => [...base(x.athlete_id), trDate(x.day), x.session, ATT_LABEL[x.status] ?? x.status])];

  type W = { athlete_id: string; day: string; sleep: number; energy: number; soreness: number; stress: number; mood: number; sleep_hours: number | null; prev_rpe: number | null };
  const durum = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Uyku', 'Zindelik', 'Kas ağrısı', 'Stres', 'Ruh hali', 'Toplam /25', 'Uyku (saat)', 'Dünkü RPE'),
    ...((w.data ?? []) as W[]).map((x) => [...base(x.athlete_id), trDate(x.day), x.sleep, x.energy, x.soreness, x.stress, x.mood, x.sleep + x.energy + x.soreness + x.stress + x.mood, num(x.sleep_hours), num(x.prev_rpe)])];

  type L = { athlete_id: string; day: string; kind: string; minutes: number; rpe: number; load_au: number; pain: boolean; note: string | null };
  type P = { athlete_id: string; day: string | null; at: string; rpe: number | null; programs: { title: string; place: string | null } | null };
  const progMin = (pl?: string | null) => Number((pl ?? '').match(/(\d{2,3})\s*dk/i)?.[1] ?? 60);
  const yuk = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Tür', 'Dakika', 'Zorluk (RPE)', 'Yük (AU)', 'Ağrı', 'Not'),
    ...((logs.data ?? []) as L[]).map((x) => [...base(x.athlete_id), trDate(x.day), x.kind === 'Maç' ? 'Maç' : x.kind === 'Antrenman' ? 'Kulüp antrenmanı' : x.kind, x.minutes, x.rpe, x.load_au, x.pain ? 'Evet' : '', x.note ?? '']),
    ...((pc.data ?? []) as unknown as P[]).map((x) => {
      const d = x.day ?? x.at.slice(0, 10), m = progMin(x.programs?.place);
      return [...base(x.athlete_id), trDate(d), `AKM programı: ${x.programs?.title ?? ''}`, m, x.rpe, x.rpe ? x.rpe * m : null, '', ''];
    }),
    ...((fs.data ?? []) as { athlete_id: string; day: string; title: string; rpe: number | null; minutes: number | null }[])
      .map((x) => [...base(x.athlete_id), trDate(x.day), x.title, x.minutes, x.rpe, x.rpe && x.minutes ? x.rpe * x.minutes : null, '', ''])];
  yuk.splice(1, yuk.length - 1, ...yuk.slice(1).sort((a, b) => String(a[3]).split('.').reverse().join('').localeCompare(String(b[3]).split('.').reverse().join(''))));

  type T = { athlete_id: string; test_key: string; value: number; tested_on: string };
  const test = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Kategori', 'Test', 'Değer', 'Birim'),
    ...((tr.data ?? []) as T[]).map((x) => { const t = testByKey(x.test_key); return [...base(x.athlete_id), trDate(x.tested_on), t?.cat ?? '', t?.name ?? x.test_key, Number(x.value), t?.unit ?? '']; })];

  type CJ = { athlete_id: string; day: string; height_cm: number; flight_ms: number | null; fps: number | null; method: string };
  const cmjS = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Yükseklik (cm)', 'Havada kalma (ms)', 'Kare hızı', 'Yöntem'),
    ...((cmj.data ?? []) as CJ[]).map((x) => [...base(x.athlete_id), trDate(x.day), Number(x.height_cm), x.flight_ms, x.fps, x.method])];

  type G = Record<string, unknown> & { athlete_id: string; session_date: string };
  const gpsS = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Süre (dk)', 'Toplam mesafe (m)', 'Yüksek hızda koşu (m)', 'Sprint (m)', 'En yüksek hız (km/sa)', 'İvmelenme', 'Yavaşlama', 'Oyuncu yükü'),
    ...((gps.data ?? []) as G[]).map((x) => [...base(x.athlete_id), trDate(x.session_date), num(x.duration_min), num(x.total_distance), num(x.hsr), num(x.sprint_distance), num(x.max_velocity), num(x.accelerations), num(x.decelerations), num(x.player_load)])];

  const ST: Record<string, string> = { planli: 'Planlı', yapildi: 'Geldi', iptal: 'İptal', gelmedi: 'Gelmedi' };
  type A = { athlete_id: string; starts_at: string; minutes: number; status: string; note: string | null };
  const randevu = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Saat', 'Süre (dk)', 'Durum', 'Not'),
    ...((appt.data ?? []) as A[]).map((x) => { const d = new Date(x.starts_at); return [...base(x.athlete_id), trDate(x.starts_at.slice(0, 10)), d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), x.minutes, ST[x.status] ?? x.status, x.note ?? '']; })];

  // Antrenman günlüğü: her satır bir set; değerler "Sütun: hedef → gerçekleşen birim"
  type TM = { key: string; label: string; unit: string };
  type TSx = { position: number; target: Record<string, number>; actual: Record<string, number>; done: boolean; added_by: string };
  type TB = { name: string; position: number; metrics: TM[]; train_sets: TSx[] };
  type TSe = { athlete_id: string; day: string; title: string; source: string; note: string | null; rpe: number | null; minutes: number | null; done_at: string | null; train_blocks: TB[] };
  const fmtSet = (ms: TM[], x: TSx) => ms.map((m) => {
    const t = x.target[m.key], a = x.actual[m.key];
    if (t == null && a == null) return null;
    return `${m.label}: ${t != null && a != null && t !== a ? `${t} → ${a}` : a ?? t}${m.unit ? ' ' + m.unit : ''}`;
  }).filter(Boolean).join(' · ');
  const gunluk = [H('No', 'Sporcu', 'Grup', 'Tarih', 'Seans', 'Kaynak', 'Blok', 'Set', 'Değerler', 'Tamam', 'Ek set', 'RPE', 'Süre (dk)', 'Sporcu notu'),
    ...((tl.data ?? []) as unknown as TSe[]).flatMap((s) => [...(s.train_blocks ?? [])].sort((a, b) => a.position - b.position).flatMap((b) =>
      [...(b.train_sets ?? [])].sort((a, c) => a.position - c.position).map((x, i) => [...base(s.athlete_id), trDate(s.day), s.title, s.source === 'antrenor' ? 'Antrenör' : 'Kendi',
        b.name, i + 1, fmtSet(b.metrics, x), x.done ? 'Evet' : '', x.added_by === 'sporcu' && s.source === 'antrenor' ? 'Evet' : '', s.rpe, s.minutes, i === 0 ? s.note ?? '' : ''])))];

  const sheets = [['Özet', ozet], ['Yoklama', yoklama], ['Günlük durum', durum], ['Antrenman yükü', yuk], ['Testler', test], ['CMJ', cmjS], ['GPS', gpsS], ['Randevular', randevu], ['Antrenman günlüğü', gunluk]] as const;
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const wide = [{ width: 6 }, { width: 22 }, { width: 10 }, { width: 12 }];
  await writeXlsxFile(sheets.map(([sheet, data]) => ({ sheet, data: data as never, columns: [...wide, ...Array(10).fill({ width: 14 })], stickyRowsCount: 1 })))
    .toFile(`AKM_takip_${from}_${to}.xlsx`);
  return sheets.map(([s, d]) => `${s}: ${d.length - 1}`).join(' · ');
}
