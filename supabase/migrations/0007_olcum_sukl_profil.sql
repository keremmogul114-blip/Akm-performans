-- 0007: ölçüm notları, haftalık mikro döngü (MD planı), oyuncu gelişim profili.
-- 0003–0006'dan sonra çalıştır. Tekrar çalıştırmak güvenli.

-- 1) Antropometri ölçüm günü notları: sakatlık durumu, gözlem ve yorumlar
create table if not exists public.measurement_notes (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  measured_on date not null,
  injury text,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  unique (athlete_id, measured_on)
);
alter table public.measurement_notes enable row level security;
drop policy if exists "ölçüm notu okuma" on public.measurement_notes;
create policy "ölçüm notu okuma" on public.measurement_notes for select using (athlete_id = auth.uid() or is_coach());
drop policy if exists "ölçüm notu antrenör" on public.measurement_notes;
create policy "ölçüm notu antrenör" on public.measurement_notes for all using (is_coach()) with check (is_coach());
grant select, insert, update, delete on public.measurement_notes to authenticated;

-- 2) Haftalık antrenman mikro döngüsü: grup + MD günü başına plan
create table if not exists public.cycle_days (
  team_group text not null,
  md_label text not null,
  fields jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (team_group, md_label)
);
alter table public.cycle_days enable row level security;
drop policy if exists "döngü okuma" on public.cycle_days;
create policy "döngü okuma" on public.cycle_days for select using (is_coach() or team_group = my_group());
drop policy if exists "döngü antrenör" on public.cycle_days;
create policy "döngü antrenör" on public.cycle_days for all using (is_coach()) with check (is_coach());
grant select, insert, update, delete on public.cycle_days to authenticated;

-- 3) Oyuncu gelişim profili: sporcu doldurur, antrenör yorum ekler
create table if not exists public.dev_profiles (
  athlete_id uuid primary key references public.profiles(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  coach_note text,
  updated_at timestamptz not null default now()
);
alter table public.dev_profiles enable row level security;
drop policy if exists "gelişim okuma" on public.dev_profiles;
create policy "gelişim okuma" on public.dev_profiles for select using (athlete_id = auth.uid() or is_coach());
drop policy if exists "gelişim yazma" on public.dev_profiles;
create policy "gelişim yazma" on public.dev_profiles for insert with check (athlete_id = auth.uid() or is_coach());
drop policy if exists "gelişim güncelleme" on public.dev_profiles;
create policy "gelişim güncelleme" on public.dev_profiles for update
  using (athlete_id = auth.uid() or is_coach()) with check (athlete_id = auth.uid() or is_coach());
grant select, insert, update on public.dev_profiles to authenticated;

-- Sporcu antrenör yorumunu değiştiremez; antrenör sporcunun yazdıklarını değiştiremez
create or replace function public.dev_profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if is_coach() then
    if tg_op = 'UPDATE' then new.data := old.data; else new.data := '{}'::jsonb; end if;
  else
    if tg_op = 'UPDATE' then new.coach_note := old.coach_note; else new.coach_note := null; end if;
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists dev_profiles_guard on public.dev_profiles;
create trigger dev_profiles_guard before insert or update on public.dev_profiles
  for each row execute function public.dev_profiles_guard();
