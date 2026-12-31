-- 0036: Antrenman zorluğu (RPE) bitişten 30 dakika sonra sorulur
-- Değişen: salon programında biten gün için kayıt (bitiş saati, zorluk, süre) tutulur; zorluğu yazılmamış seans için 5 dakikada bir bakılır ve sporcuya bir kez bildirim gider
-- Etkilenen: yeni tablo fit_sessions ve rpe_notices; yeni fonksiyon rpe_hatirlat; yeni zamanlanmış görev zorluk-hatirlatma. Var olan kayıtlar değişmez
-- Veri kaybı riski: yok
-- Geri alma: supabase/geri/0036_geri.sql
create table if not exists public.fit_sessions (
  id bigint generated always as identity primary key,
  athlete_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  plan_id bigint references public.fit_plans(id) on delete set null,   -- plan silinse de yük geçmişi kalır
  week int not null check (week between 1 and 60),
  day_idx int not null check (day_idx between 0 and 13),
  day date not null,
  title text not null check (char_length(title) between 1 and 120),
  ended_at timestamptz not null default now(),
  rpe smallint check (rpe between 1 and 10),
  minutes int check (minutes between 1 and 600),
  unique (athlete_id, plan_id, week, day_idx)
);
create index if not exists fit_sessions_sporcu on public.fit_sessions (athlete_id, day);
alter table public.fit_sessions enable row level security;
drop policy if exists "salon seansı okuma" on public.fit_sessions;
create policy "salon seansı okuma" on public.fit_sessions for select using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "salon seansı ekleme" on public.fit_sessions;
create policy "salon seansı ekleme" on public.fit_sessions for insert with check (
  athlete_id = auth.uid() and exists (select 1 from public.fit_plans p where p.id = plan_id and p.athlete_id = auth.uid()));
drop policy if exists "salon seansı güncelleme" on public.fit_sessions;
create policy "salon seansı güncelleme" on public.fit_sessions for update using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());
drop policy if exists "salon seansı silme" on public.fit_sessions;
create policy "salon seansı silme" on public.fit_sessions for delete using (athlete_id = auth.uid());
revoke all on public.fit_sessions from anon, authenticated;
grant select, insert, delete on public.fit_sessions to authenticated;
grant update (rpe, minutes) on public.fit_sessions to authenticated;
grant select on public.fit_sessions to service_role;

-- Hangi seans için bildirim gitti (aynı seans iki kez sorulmaz). Yalnız sunucu kullanır
create table if not exists public.rpe_notices (
  key text primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  at timestamptz not null default now()
);
alter table public.rpe_notices enable row level security;
revoke all on public.rpe_notices from anon, authenticated;

create or replace function public.rpe_hatirlat() returns int
language plpgsql security definer set search_path = public as $$
declare kisiler uuid[];
begin
  with biten as (
    select 'p:' || program_id || ':' || athlete_id || ':' || day as key, athlete_id, at as bitis from program_complete where rpe is null
    union all select 'g:' || id, athlete_id, done_at from train_sessions where rpe is null and done_at is not null
    union all select 's:' || id, athlete_id, ended_at from fit_sessions where rpe is null
  ), yeni as (
    insert into rpe_notices (key, athlete_id)
      select b.key, b.athlete_id from biten b join profiles p on p.id = b.athlete_id and p.role = 'sporcu' and p.approved_at is not null
      where b.bitis between now() - interval '3 hours' and now() - interval '30 minutes'
      on conflict do nothing returning athlete_id
  ) select array_agg(distinct athlete_id) into kisiler from yeni;
  if kisiler is null then return 0; end if;
  perform call_push(jsonb_build_object('type', 'rpe', 'ids', to_jsonb(kisiler)));
  return cardinality(kisiler);
end $$;
revoke all on function public.rpe_hatirlat() from public, anon, authenticated;

select cron.unschedule('zorluk-hatirlatma') where exists (select 1 from cron.job where jobname = 'zorluk-hatirlatma');
select cron.schedule('zorluk-hatirlatma', '*/5 * * * *', $$select public.rpe_hatirlat()$$);
