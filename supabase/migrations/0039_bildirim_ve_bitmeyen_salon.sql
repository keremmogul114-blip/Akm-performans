-- 0039: Bildirim çağrısı yarıda kesilmez, zamanlanmış bildirimin sonucu yazılır; bitirilmeyen salon günü "eksik" görünür
-- Değişen: call_push 5 yerine 60 saniye bekler. push_runs her zamanlanmış gönderimi bir kez yazar (ikinci çağrı gönderilmez, hata görünür). training_loads, bitirilmeyen salon gününü ertesi gün süresi ve zorluğu eksik diye gösterir
-- Etkilenen: fonksiyon call_push; yeni tablo push_runs; görünüm training_loads. Var olan satırlar değişmez
-- Veri kaybı riski: yok
-- Geri alma: supabase/geri/0039_geri.sql
create or replace function public.call_push(payload jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare s text;
begin
  select decrypted_secret into s from vault.decrypted_secrets where name = 'hook_secret';
  if s is null then return; end if;
  perform net.http_post(
    url := 'https://dnormylfnhyefgbtouwx.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', s),
    body := payload,
    timeout_milliseconds := 60000);
end $$;
revoke all on function public.call_push(jsonb) from public, anon, authenticated;

-- Zamanlanmış gönderim kaydı. Kişisel veri içermez; yalnız bildirim servisi yazar, antrenör okur
create table if not exists public.push_runs (
  key text primary key,              -- örnek: weekly:2027-01-04
  type text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  sent int,
  error text
);
alter table public.push_runs enable row level security;
drop policy if exists "gönderim kaydı okuma" on public.push_runs;
create policy "gönderim kaydı okuma" on public.push_runs for select using (public.is_coach());
revoke all on public.push_runs from anon, authenticated, service_role;
grant select on public.push_runs to authenticated;
grant select, insert, update on public.push_runs to service_role;

create or replace view public.training_loads with (security_invoker = true) as
with kayit as (
  select 'kulup'::text as source, id::text as source_id, athlete_id, day,
    case kind when 'Maç' then 'mac' when 'Bireysel' then 'bireysel' else 'takim' end as kind,
    case kind when 'Maç' then 'Maç' when 'Bireysel' then 'Bireysel antrenman' else 'Kulüp antrenmanı' end as title,
    minutes, rpe::int as rpe, created_at, athlete_id as created_by
  from public.club_logs
  union all
  select 'program', c.program_id || ':' || c.day || ':' || c.athlete_id, c.athlete_id, c.day, p.kind, coalesce(p.title, 'Program'), c.minutes, c.rpe::int, c.at, c.athlete_id
  from public.program_complete c left join public.programs p on p.id = c.program_id
  union all
  select 'gunluk', id::text, athlete_id, day, kind, title, minutes, rpe::int, done_at, created_by
  from public.train_sessions where done_at is not null
  union all
  select 'salon', id::text, athlete_id, day, 'salon', title, minutes, rpe::int, ended_at, athlete_id
  from public.fit_sessions
  union all
  -- "Antrenmanı bitirdim" denmeden kalan salon günleri (30 dakika kuralından öncekiler dahil): süre ve RPE bilinmiyor. Bugünkü gün sürüyor olabilir, ertesi gün görünür
  select 'salon_eski', l.plan_id || ':' || l.week || ':' || l.day_idx, l.athlete_id, (min(l.updated_at) at time zone 'Europe/Istanbul')::date, 'salon',
    coalesce(max(p.days -> l.day_idx ->> 'name'), 'Salon antrenmanı'), null, null, min(l.updated_at), l.athlete_id
  from public.fit_logs l left join public.fit_plans p on p.id = l.plan_id
  where (l.done or l.total_reps is not null or l.sets is not null)
    and not exists (select 1 from public.fit_sessions f where f.athlete_id = l.athlete_id and f.plan_id = l.plan_id and f.week = l.week and f.day_idx = l.day_idx)
  group by l.plan_id, l.week, l.day_idx, l.athlete_id
  having (max(l.updated_at) at time zone 'Europe/Istanbul')::date < (now() at time zone 'Europe/Istanbul')::date
)
select k.source, k.source_id, k.athlete_id, k.day,
  coalesce((select e.new_value from public.load_edits e where e.source = k.source and e.source_id = k.source_id and e.field = 'tur' order by e.id desc limit 1), k.kind, 'diger') as kind,
  k.title, k.minutes, k.rpe, k.minutes * k.rpe as load_au,
  case when k.minutes is not null and k.rpe is not null then 'tam' when k.minutes is not null then 'rpe_eksik' when k.rpe is not null then 'sure_eksik' else 'ikisi_eksik' end as status,
  k.created_at, k.created_by,
  case when k.created_at < timestamptz '2026-12-31 00:00+03' then 'eski' else 'yeni' end as scope,
  -- antrenör "aynı antrenman" dediyse yükü sayılan öteki kayıt (kaynak:numara)
  (select case when e.new_value like 'ayni:%' then substr(e.new_value, 6) end from public.load_edits e where e.source = k.source and e.source_id = k.source_id and e.field = 'cift' order by e.id desc limit 1) as same_as
from kayit k;
