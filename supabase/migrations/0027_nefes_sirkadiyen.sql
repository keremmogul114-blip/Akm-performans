-- EXOS Faz 2: nefes çalışması kayıtları ve günlük sirkadiyen / stres aşılama kontrolü.
-- Pillar Prep hedefleri ve Movement Prep kuralları sabit kural olduğundan tablo gerektirmez;
-- seçilen seans tipi fit_plans.days (jsonb) içinde günün "prep" alanında saklanır.
-- Kimlikler istemcide üretilir (uuid): internetsiz kuyrukla uyumlu.
-- Yetki: sporcu kendi kaydını yazar ve okur; antrenör tam; veli onaylı çocuğunu yalnız okur.

create table if not exists public.breathwork_logs (
  id uuid primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  mode text not null check (mode in ('down', 'up', 'box')),
  pattern text not null check (char_length(pattern) <= 20),   -- ör. 6-4-10
  seconds int not null check (seconds between 0 and 300),      -- en çok 5 dakika
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists breathwork_athlete on public.breathwork_logs (athlete_id, created_at desc);

create table if not exists public.circadian_checkins (
  id uuid primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  day date not null,
  sunlight_within_hour boolean not null default false,
  sunlight_min text check (char_length(sunlight_min) <= 10),   -- girildiği gibi (ör. 7,5)
  caffeine_after_light boolean not null default false,
  stress_practice text[] not null default '{}',
  updated_at timestamptz not null default now(),
  unique (athlete_id, day)
);

alter table public.breathwork_logs enable row level security;
alter table public.circadian_checkins enable row level security;

drop policy if exists "nefes okuma" on public.breathwork_logs;
create policy "nefes okuma" on public.breathwork_logs for select
  using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "nefes sporcu" on public.breathwork_logs;
create policy "nefes sporcu" on public.breathwork_logs for insert with check (athlete_id = auth.uid());
drop policy if exists "nefes antrenör" on public.breathwork_logs;
create policy "nefes antrenör" on public.breathwork_logs for all using (public.is_coach()) with check (public.is_coach());

drop policy if exists "sirkadiyen okuma" on public.circadian_checkins;
create policy "sirkadiyen okuma" on public.circadian_checkins for select
  using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "sirkadiyen sporcu ekle" on public.circadian_checkins;
create policy "sirkadiyen sporcu ekle" on public.circadian_checkins for insert with check (athlete_id = auth.uid());
drop policy if exists "sirkadiyen sporcu güncelle" on public.circadian_checkins;
create policy "sirkadiyen sporcu güncelle" on public.circadian_checkins for update using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());
drop policy if exists "sirkadiyen antrenör" on public.circadian_checkins;
create policy "sirkadiyen antrenör" on public.circadian_checkins for all using (public.is_coach()) with check (public.is_coach());

grant select, insert, update, delete on public.breathwork_logs, public.circadian_checkins to authenticated;
revoke all on public.breathwork_logs, public.circadian_checkins from anon;
