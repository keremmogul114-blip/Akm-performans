-- 0032: LTAD (uzun dönemli sporcu gelişimi) denemesi. Yalnız ekleme yapar; mevcut veri değişmez.
-- Geri almak için: drop table public.ltad_profiles, public.ltad_screens; alter table public.season_phases drop column ltad, drop column block;

-- (1) Gelişim grubu ve olgunlaşma evresi. grp boşsa uygulama doğum yılı ve cinsiyetten önerir.
create table if not exists public.ltad_profiles (
  athlete_id uuid primary key references public.profiles(id) on delete cascade,
  grp smallint check (grp between 1 and 3),
  stage text check (stage in ('once', 'baslangic', 'zirve', 'sonra')),
  phv_on date,                             -- doruk boy hızının yaklaşık tarihi (erkeklerde maksimal kuvvet kuralı için)
  shared boolean not null default false,   -- sporcu ve veli ekranında evre kartı görünsün mü
  updated_at timestamptz not null default now()
);

-- (2) 3 aylık postür, eklem hizası ve kas dengesi taraması
create table if not exists public.ltad_screens (
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  items jsonb not null default '{}'::jsonb check (jsonb_typeof(items) = 'object'),  -- { "diz": "ok" | "sorun", ... }
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  primary key (athlete_id, day)
);

alter table public.ltad_profiles enable row level security;
alter table public.ltad_screens enable row level security;
drop policy if exists "ltad antrenor" on public.ltad_profiles;
create policy "ltad antrenor" on public.ltad_profiles for all using (is_coach()) with check (is_coach());
drop policy if exists "ltad okuma" on public.ltad_profiles;
create policy "ltad okuma" on public.ltad_profiles for select using (athlete_id = auth.uid() or is_parent_of(athlete_id));
drop policy if exists "ltad tarama antrenor" on public.ltad_screens;
create policy "ltad tarama antrenor" on public.ltad_screens for all using (is_coach()) with check (is_coach());
drop policy if exists "ltad tarama okuma" on public.ltad_screens;
create policy "ltad tarama okuma" on public.ltad_screens for select using (athlete_id = auth.uid() or is_parent_of(athlete_id));
revoke all on public.ltad_profiles, public.ltad_screens from anon;
grant select, insert, update, delete on public.ltad_profiles, public.ltad_screens to authenticated;

-- (3) Yıllık plan: gelişim grubuna özel plan ve dönem alt türü. Boş = genel plan, mevcut kayıtlar aynen kalır.
alter table public.season_phases add column if not exists ltad smallint check (ltad between 1 and 3);
alter table public.season_phases add column if not exists block text check (block in ('GPP', 'SPP', 'PCP', 'CP', 'TP'));
