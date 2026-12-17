-- 0017: online randevu (boş saatler), sezon planı, sedanter sağlık takibi

-- 1) Boş saatler: antrenör açar, onaylı sporcu/veli seçer
create table if not exists public.availability_slots (
  id bigserial primary key,
  starts_at timestamptz not null,
  minutes int not null default 60 check (minutes between 15 and 240),
  appointment_id bigint unique references public.appointments(id) on delete set null,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists availability_slots_zaman on public.availability_slots (starts_at);
alter table public.availability_slots enable row level security;
drop policy if exists "slot okuma" on public.availability_slots;
create policy "slot okuma" on public.availability_slots for select using (
  public.is_coach()
  or (appointment_id is null and exists (select 1 from public.profiles p where p.id = auth.uid() and p.approved_at is not null))
  or exists (select 1 from public.appointments a where a.id = appointment_id and (a.athlete_id = auth.uid() or public.is_parent_of(a.athlete_id)))
);
drop policy if exists "slot antrenör" on public.availability_slots;
create policy "slot antrenör" on public.availability_slots for all using (public.is_coach()) with check (public.is_coach());
grant select, insert, update, delete on public.availability_slots to authenticated;
grant usage, select on sequence public.availability_slots_id_seq to authenticated;

-- Randevu al: kendisi ya da velisi; saat boş ve ileride olmalı; en yeni paketine bağlanır
create or replace function public.book_slot(slot bigint, target uuid) returns bigint
language plpgsql security definer set search_path = public as $$
declare s availability_slots; pkg bigint; aid bigint;
begin
  if not (target = auth.uid() or is_parent_of(target)) then raise exception 'Yetki yok'; end if;
  if exists (select 1 from profiles where id = target and (role <> 'sporcu' or approved_at is null)) then raise exception 'Hesap onaylı değil'; end if;
  select * into s from availability_slots where id = slot for update;
  if not found then raise exception 'Saat bulunamadı'; end if;
  if s.appointment_id is not null then raise exception 'Bu saat dolu'; end if;
  if s.starts_at < now() + interval '1 hour' then raise exception 'Bu saat geçti'; end if;
  if (select count(*) from appointments where athlete_id = target and status = 'planli' and starts_at > now()) >= 3 then
    raise exception 'En çok 3 ileri tarihli randevu alınabilir'; end if;
  select id into pkg from packages where athlete_id = target and (ends_on is null or ends_on >= current_date)
    order by starts_on desc, id desc limit 1;
  insert into appointments (athlete_id, package_id, starts_at, minutes, note)
    values (target, pkg, s.starts_at, s.minutes, 'Online randevu') returning id into aid;
  update availability_slots set appointment_id = aid where id = slot;
  return aid;
end $$;
grant execute on function public.book_slot(bigint, uuid) to authenticated;

-- Randevu iptal: en geç 24 saat önce; saat yeniden boşa çıkar
create or replace function public.cancel_booking(appt bigint) returns void
language plpgsql security definer set search_path = public as $$
declare a appointments;
begin
  select * into a from appointments where id = appt for update;
  if not found then raise exception 'Randevu bulunamadı'; end if;
  if not (a.athlete_id = auth.uid() or is_parent_of(a.athlete_id)) then raise exception 'Yetki yok'; end if;
  if a.status <> 'planli' then raise exception 'Randevu planlı değil'; end if;
  if a.starts_at < now() + interval '24 hours' then raise exception 'İptal en geç 24 saat önce yapılabilir'; end if;
  update appointments set status = 'iptal' where id = appt;
  update availability_slots set appointment_id = null where appointment_id = appt;
end $$;
grant execute on function public.cancel_booking(bigint) to authenticated;

-- 2) Sezon planı (takım grupları)
create table if not exists public.season_phases (
  id bigserial primary key,
  team_group text not null check (team_group in ('U15', 'U17', 'U19')),
  name text not null check (char_length(name) between 1 and 60),
  kind text not null check (kind in ('hazirlik', 'sezon', 'gecis', 'tatil')),
  starts_on date not null,
  ends_on date not null,
  load_target int check (load_target between 0 and 10000),  -- haftalık hedef yük (AU)
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  check (ends_on >= starts_on)
);
create index if not exists season_phases_grup on public.season_phases (team_group, starts_on);
alter table public.season_phases enable row level security;
drop policy if exists "sezon okuma" on public.season_phases;
create policy "sezon okuma" on public.season_phases for select to authenticated using (true);
drop policy if exists "sezon antrenör" on public.season_phases;
create policy "sezon antrenör" on public.season_phases for all using (public.is_coach()) with check (public.is_coach());
grant select, insert, update, delete on public.season_phases to authenticated;
grant usage, select on sequence public.season_phases_id_seq to authenticated;

-- 3) Sağlık takibi (sedanter üyeler; herkes kullanabilir)
create table if not exists public.health_logs (
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  weight numeric check (weight between 20 and 300),
  waist numeric check (waist between 30 and 250),
  bp_sys int check (bp_sys between 60 and 260),
  bp_dia int check (bp_dia between 30 and 160),
  rest_hr int check (rest_hr between 25 and 220),
  steps int check (steps between 0 and 100000),
  note text check (char_length(note) <= 300),
  created_at timestamptz not null default now(),
  primary key (athlete_id, day)
);
create table if not exists public.health_goals (
  athlete_id uuid primary key references public.profiles(id) on delete cascade,
  weight numeric check (weight between 20 and 300),
  waist numeric check (waist between 30 and 250),
  steps int check (steps between 0 and 100000),
  updated_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['health_logs', 'health_goals'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s okuma" on public.%I', t, t);
    execute format('create policy "%s okuma" on public.%I for select using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id))', t, t);
    execute format('drop policy if exists "%s antrenör" on public.%I', t, t);
    execute format('create policy "%s antrenör" on public.%I for all using (public.is_coach()) with check (public.is_coach())', t, t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;
-- Sporcu kendi günlüğünü yazar; hedefleri antrenör koyar
drop policy if exists "health_logs kendi" on public.health_logs;
create policy "health_logs kendi" on public.health_logs for all using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());
