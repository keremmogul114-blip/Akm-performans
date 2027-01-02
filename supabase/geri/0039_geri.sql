-- 0039 öncesine dönüş. push_runs tablosu yerinde bırakılır (kayıtlar kaybolmasın); önceki sürüm kullanmaz.
create or replace function public.call_push(payload jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare s text;
begin
  select decrypted_secret into s from vault.decrypted_secrets where name = 'hook_secret';
  if s is null then return; end if;
  perform net.http_post(
    url := 'https://dnormylfnhyefgbtouwx.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', s),
    body := payload);
end $$;
revoke all on function public.call_push(jsonb) from public, anon, authenticated;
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
  -- 30 dakika kuralından önce yapılan salon günleri: süre ve RPE hiç sorulmamıştı
  select 'salon_eski', l.plan_id || ':' || l.week || ':' || l.day_idx, l.athlete_id, (min(l.updated_at) at time zone 'Europe/Istanbul')::date, 'salon',
    coalesce(max(p.days -> l.day_idx ->> 'name'), 'Salon antrenmanı'), null, null, min(l.updated_at), l.athlete_id
  from public.fit_logs l left join public.fit_plans p on p.id = l.plan_id
  where (l.done or l.total_reps is not null or l.sets is not null)
    and not exists (select 1 from public.fit_sessions f where f.athlete_id = l.athlete_id and f.plan_id = l.plan_id and f.week = l.week and f.day_idx = l.day_idx)
  group by l.plan_id, l.week, l.day_idx, l.athlete_id
  having min(l.updated_at) < timestamptz '2026-12-31 00:00+03'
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
