-- AKM Performans: ilk veritabanı kurulumu
-- Kurallar: sporcu yalnızca kendi verisini görür, antrenör hepsini görür.
-- Sporcu numarası ilk kayıttan başlayarak sırayla verilir. T.C. kimlik numarası tutulmaz.

create sequence if not exists athlete_no_seq start 1;

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'sporcu' check (role in ('sporcu', 'antrenor')),
  athlete_no int unique default nextval('athlete_no_seq'),
  full_name text not null,
  sport text not null default 'Futbol',
  team_group text,            -- U15, U17, U19, Genel üye
  position text,
  birth_year int,
  sex text check (sex in ('E', 'K')),
  kvkk_consent_at timestamptz, -- açık rıza
  parent_consent_at timestamptz, -- 18 yaş altı için veli onayı
  created_at timestamptz not null default now()
);

-- Antrenör mü?
create or replace function public.is_coach() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'antrenor');
$$;

-- Kendi rolü (kural içinde profiles tablosunu tekrar okumamak için)
create or replace function public.my_role() returns text
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid();
$$;

-- Yeni kullanıcı kaydolunca profil oluştur (rol her zaman sporcu; antrenörü elle atarız)
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create table public.wellness (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references profiles on delete cascade default auth.uid(),
  day date not null default current_date,
  sleep smallint check (sleep between 1 and 5),
  energy smallint check (energy between 1 and 5),
  soreness smallint check (soreness between 1 and 5),
  stress smallint check (stress between 1 and 5),
  mood smallint check (mood between 1 and 5),
  sleep_hours numeric(3,1),
  prev_rpe smallint check (prev_rpe between 1 and 10),
  created_at timestamptz not null default now(),
  unique (athlete_id, day)
);

create table public.club_logs (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references profiles on delete cascade default auth.uid(),
  day date not null default current_date,
  kind text not null check (kind in ('Antrenman', 'Maç', 'Bireysel')),
  minutes int not null check (minutes > 0),
  rpe smallint not null check (rpe between 1 and 10),
  feel smallint not null check (feel between 1 and 5),
  content text[] not null default '{}',
  pain boolean not null default false,
  note text,
  load_au int generated always as (minutes * rpe) stored,
  created_at timestamptz not null default now()
);

create table public.test_results (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references profiles on delete cascade,
  test_key text not null,   -- sprint30, cmj, ift ...
  value numeric not null,
  unit text not null,
  tested_on date not null,
  entered_by uuid references profiles default auth.uid(),
  created_at timestamptz not null default now()
);

-- GPS: belge -> taslak satırlar (yapay zekâ okur) -> onaylı veriler
create table public.gps_documents (
  id bigint generated always as identity primary key,
  file_path text not null,
  file_name text not null,
  file_hash text not null unique, -- aynı dosya ikinci kez yüklenemez
  team_group text not null,
  session_kind text not null check (session_kind in ('Antrenman', 'Maç')),
  session_date date not null,
  md_label text,
  status text not null default 'yuklendi'
    check (status in ('yuklendi', 'okunuyor', 'kontrol', 'onaylandi', 'okunamadi')),
  uploaded_by uuid references profiles default auth.uid(),
  approved_by uuid references profiles,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  unique (team_group, session_date, md_label, session_kind)
);

create table public.gps_draft_rows (
  id bigint generated always as identity primary key,
  document_id bigint not null references gps_documents on delete cascade,
  source_name text not null,          -- belgedeki ad
  athlete_id uuid references profiles, -- eşleşen sporcu (boş olabilir)
  match_status text not null check (match_status in ('eslesti', 'benzer', 'ayni_isim', 'eslesmedi', 'yoksay')),
  read_values jsonb not null,         -- yapay zekânın okuduğu değerler; belgede olmayan alan hiç yazılmaz
  source_values jsonb not null,       -- belgedeki ham değerler
  flags jsonb not null default '{}',  -- şüpheli değerler
  edited_values jsonb not null default '{}'
);

create table public.gps_data (
  id bigint generated always as identity primary key,
  document_id bigint not null references gps_documents on delete restrict,
  athlete_id uuid not null references profiles on delete cascade,
  session_date date not null,
  duration_min numeric, total_distance numeric, hsr numeric, sprint_distance numeric,
  max_velocity numeric, accelerations int, decelerations int, player_load numeric,
  high_metabolic_load numeric,  -- belgede yoksa boş kalır
  extra jsonb not null default '{}',
  unique (document_id, athlete_id)
);

create table public.gps_audit (
  id bigint generated always as identity primary key,
  document_id bigint not null references gps_documents on delete cascade,
  actor uuid references profiles default auth.uid(),
  action text not null,   -- yukledi, okudu, duzeltti, esledi, onayladi
  detail jsonb not null default '{}',
  at timestamptz not null default now()
);

-- Güvenlik kuralları
alter table profiles enable row level security;
alter table wellness enable row level security;
alter table club_logs enable row level security;
alter table test_results enable row level security;
alter table gps_documents enable row level security;
alter table gps_draft_rows enable row level security;
alter table gps_data enable row level security;
alter table gps_audit enable row level security;

create policy "profil okuma" on profiles for select using (id = auth.uid() or is_coach());
create policy "profil güncelleme" on profiles for update using (id = auth.uid() or is_coach())
  with check (is_coach() or role = my_role());  -- sporcu kendini antrenör yapamaz

create policy "durum okuma" on wellness for select using (athlete_id = auth.uid() or is_coach());
create policy "durum yazma" on wellness for insert with check (athlete_id = auth.uid());
create policy "durum güncelleme" on wellness for update using (athlete_id = auth.uid());

create policy "kulüp okuma" on club_logs for select using (athlete_id = auth.uid() or is_coach());
create policy "kulüp yazma" on club_logs for insert with check (athlete_id = auth.uid());

create policy "test okuma" on test_results for select using (athlete_id = auth.uid() or is_coach());
create policy "test yazma" on test_results for all using (is_coach()) with check (is_coach());

create policy "gps belge antrenör" on gps_documents for all using (is_coach()) with check (is_coach());
create policy "gps taslak antrenör" on gps_draft_rows for all using (is_coach()) with check (is_coach());
create policy "gps iz antrenör" on gps_audit for all using (is_coach()) with check (is_coach());
create policy "gps veri okuma" on gps_data for select using (athlete_id = auth.uid() or is_coach());
create policy "gps veri yazma" on gps_data for insert with check (is_coach());
