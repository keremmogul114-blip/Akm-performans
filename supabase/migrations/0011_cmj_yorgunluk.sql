-- 0011: CMJ ile yorgunluk takibi. Video cihazda kalır; yalnız ölçüm kaydedilir.
create table if not exists public.cmj_checks (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  day date not null default ((now() at time zone 'Europe/Istanbul')::date),
  height_cm numeric(5,1) not null check (height_cm > 0 and height_cm < 120),
  flight_ms integer check (flight_ms between 100 and 1200),
  fps integer,
  method text not null default 'kamera' check (method in ('kamera', 'elle')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists cmj_checks_athlete_day on public.cmj_checks (athlete_id, day desc);
alter table public.cmj_checks enable row level security;
drop policy if exists cmj_read on public.cmj_checks;
create policy cmj_read on public.cmj_checks for select using (athlete_id = auth.uid() or public.is_coach());
drop policy if exists cmj_insert on public.cmj_checks;
create policy cmj_insert on public.cmj_checks for insert with check (athlete_id = auth.uid() or public.is_coach());
drop policy if exists cmj_delete on public.cmj_checks;
create policy cmj_delete on public.cmj_checks for delete using (created_by = auth.uid() or public.is_coach());
grant select, insert, delete on public.cmj_checks to authenticated;

-- Pazartesi 09:27 (İstanbul): antrenörlere haftalık özet bildirimi
select cron.unschedule('haftalik-ozet') where exists (select 1 from cron.job where jobname = 'haftalik-ozet');
select cron.schedule('haftalik-ozet', '27 6 * * 1', $$select public.call_push('{"type":"weekly"}'::jsonb)$$);
