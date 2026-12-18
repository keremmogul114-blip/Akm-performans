-- Tanita (biyoelektrik empedans) vücut analizi ölçümleri.
-- Antrenör dosyadan aktarır ya da elle girer; sporcu ve velisi yalnız okur.
create table if not exists public.body_comp (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  measured_on date not null,
  measured_at text not null default '' check (char_length(measured_at) <= 8),   -- saat (SS:DD), yoksa boş
  device text check (char_length(device) <= 40),
  weight numeric check (weight between 10 and 300),          -- kg
  bmi numeric check (bmi between 5 and 80),
  fat_pct numeric check (fat_pct between 1 and 75),          -- %
  fat_mass numeric check (fat_mass between 0 and 200),       -- kg
  ffm numeric check (ffm between 5 and 200),                 -- yağsız kütle kg
  muscle_mass numeric check (muscle_mass between 5 and 150), -- kg
  bone_mass numeric check (bone_mass between 0.5 and 10),    -- kg
  water_pct numeric check (water_pct between 20 and 85),     -- %
  water_kg numeric check (water_kg between 5 and 120),
  visceral numeric check (visceral between 1 and 59),
  bmr_kcal int check (bmr_kcal between 500 and 6000),
  metabolic_age int check (metabolic_age between 5 and 100),
  physique int check (physique between 1 and 9),
  segments jsonb,       -- bölgesel yağ % / kas kg (kol, bacak, gövde)
  raw jsonb,            -- dosyadaki satırın tamamı (kontrol için)
  note text check (char_length(note) <= 300),
  entered_by uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (athlete_id, measured_on, measured_at)
);
create index if not exists body_comp_athlete on public.body_comp (athlete_id, measured_on desc);

alter table public.body_comp enable row level security;
drop policy if exists "tanita okuma" on public.body_comp;
create policy "tanita okuma" on public.body_comp for select
  using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "tanita antrenör" on public.body_comp;
create policy "tanita antrenör" on public.body_comp for all using (public.is_coach()) with check (public.is_coach());
grant select, insert, update, delete on public.body_comp to authenticated;
revoke all on public.body_comp from anon;
