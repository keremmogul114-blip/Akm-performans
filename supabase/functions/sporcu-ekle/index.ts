// Excel'den toplu sporcu ekleme: yalnız antrenör çağırır. Her satır için onaylı sporcu hesabı açılır
// (e-posta onayı gerekmez), şifre verilmediyse okunaklı bir geçici şifre üretilir ve yalnız antrenöre döner.
// KVKK onayı sporcunun ilk girişinde alınır.
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const out = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

const GROUPS = ['Sporcu', 'Sedanter'];
const ABC = 'abcdefghjkmnpqrstuvwxyz23456789';
function tempPassword() {
  const b = new Uint32Array(8);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => ABC[x % ABC.length]).join('');
}

type Row = { full_name?: string; email?: string; password?: string; team_group?: string; team_name?: string; position?: string; birth_year?: number | string; sex?: string };

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return out({ error: 'POST bekleniyor' }, 405);

  const auth = req.headers.get('Authorization') ?? '';
  const me = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data: u } = await me.auth.getUser();
  if (!u.user) return out({ error: 'Giriş gerekli' }, 401);
  const { data: p } = await me.from('profiles').select('role').eq('id', u.user.id).maybeSingle();
  if (p?.role !== 'antrenor') return out({ error: 'Yalnız antrenör sporcu ekleyebilir' }, 403);

  const { rows } = await req.json().catch(() => ({}));
  if (!Array.isArray(rows) || !rows.length) return out({ error: 'Liste boş' }, 400);
  if (rows.length > 100) return out({ error: 'Bir seferde en çok 100 sporcu eklenebilir' }, 413);

  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const results = [];
  for (const [i, r] of (rows as Row[]).entries()) {
    const name = String(r.full_name ?? '').trim().slice(0, 80);
    const email = String(r.email ?? '').trim().toLowerCase();
    const group = String(r.team_group ?? '').trim();
    const year = r.birth_year ? Number(r.birth_year) : null;
    const sex = String(r.sex ?? '').trim().toUpperCase();
    const given = String(r.password ?? '').trim();
    const fail = (error: string) => results.push({ i, email, name, error });
    if (!name) { fail('Ad soyad eksik'); continue; }
    if (!/^\S+@\S+\.\S+$/.test(email)) { fail('E-posta geçersiz'); continue; }
    if (group && !GROUPS.includes(group)) { fail(`Grup geçersiz (${GROUPS.join(', ')})`); continue; }
    if (year !== null && !(year >= 1940 && year <= new Date().getFullYear())) { fail('Doğum yılı geçersiz'); continue; }
    if (sex && sex !== 'E' && sex !== 'K') { fail('Cinsiyet E ya da K olmalı'); continue; }
    if (given && given.length < 6) { fail('Şifre en az 6 karakter olmalı'); continue; }
    const password = given || tempPassword();
    const { data: c, error } = await admin.auth.admin.createUser({
      email, password, email_confirm: true,
      user_metadata: { full_name: name, team_group: group || null, team_name: String(r.team_name ?? '').trim().slice(0, 60) || null, position: String(r.position ?? '').trim().slice(0, 40) || null, birth_year: year, sex: sex || null },
    });
    if (error || !c.user) {
      fail(/already|registered|exists/i.test(error?.message ?? '') ? 'Bu e-postayla zaten hesap var' : 'Hesap açılamadı');
      continue;
    }
    const { data: no } = await admin.rpc('approve_imported', { target: c.user.id });
    results.push({ i, email, name, password: given ? null : password, athlete_no: no ?? null });
  }
  return out({ results });
});
