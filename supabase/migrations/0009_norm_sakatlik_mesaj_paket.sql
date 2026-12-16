-- 0009: test normları, sakatlık takibi, mesajlar / duyurular, paket-randevu-ödeme.
-- 0008'den sonra çalıştır. Tekrar çalıştırmak güvenli.

-- 1) Test normları: yaş aralığı + cinsiyet için sınır değerler.
-- t1..t4: "Çok iyi | İyi | Ortalama | Ort. altı | Zayıf" ayrımındaki 4 eşik (yüksek iyi testte azalan sırada).
create table if not exists public.test_norms (
  id bigserial primary key,
  test_key text not null,
  sex text not null check (sex in ('E', 'K', 'H')), -- H: herkes
  age_min int not null default 0,
  age_max int not null default 99,
  t1 numeric not null, t2 numeric not null, t3 numeric not null, t4 numeric not null,
  source text,
  unique (test_key, sex, age_min, age_max)
);
alter table public.test_norms enable row level security;
drop policy if exists "norm okuma" on public.test_norms;
create policy "norm okuma" on public.test_norms for select using (auth.uid() is not null);
drop policy if exists "norm antrenör" on public.test_norms;
create policy "norm antrenör" on public.test_norms for all using (is_coach()) with check (is_coach());
grant select, insert, update, delete on public.test_norms to authenticated;
grant usage, select on sequence public.test_norms_id_seq to authenticated;

-- 2) Sakatlık takibi ve sahaya dönüş aşamaları
create table if not exists public.injuries (
  id bigserial primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  region text not null,          -- vücut haritasındaki bölge anahtarı
  side text check (side in ('Sağ', 'Sol', 'İki taraf', 'Orta')),
  kind text,                     -- kas, bağ, kemik, tendon, darbe, ağrı…
  pain int check (pain between 0 and 10),
  started_on date not null default current_date,
  status text not null default 'bildirildi' check (status in ('bildirildi', 'aktif', 'rehab', 'iyilesti')),
  rtp_stage int not null default 0 check (rtp_stage between 0 and 6),
  expected_return date,
  note text,
  coach_note text,
  reported_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists injuries_sporcu on public.injuries (athlete_id, status);
alter table public.injuries enable row level security;
drop policy if exists "sakatlık okuma" on public.injuries;
create policy "sakatlık okuma" on public.injuries for select using (athlete_id = auth.uid() or is_coach());
drop policy if exists "sakatlık bildirme" on public.injuries;
create policy "sakatlık bildirme" on public.injuries for insert with check (
  is_coach() or (athlete_id = auth.uid() and status = 'bildirildi' and rtp_stage = 0));
drop policy if exists "sakatlık antrenör" on public.injuries;
create policy "sakatlık antrenör" on public.injuries for update using (is_coach()) with check (is_coach());
drop policy if exists "sakatlık silme" on public.injuries;
create policy "sakatlık silme" on public.injuries for delete using (is_coach());
grant select, insert, update, delete on public.injuries to authenticated;
grant usage, select on sequence public.injuries_id_seq to authenticated;

-- 3) Mesajlar: athlete_id doluysa o sporcuyla birebir konuşma; team_group doluysa gruba duyuru
create table if not exists public.messages (
  id bigserial primary key,
  sender_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  athlete_id uuid references public.profiles(id) on delete cascade,
  team_group text,
  kind text not null default 'mesaj' check (kind in ('mesaj', 'duyuru', 'hatirlatma')),
  body text not null check (length(body) between 1 and 2000),
  created_at timestamptz not null default now(),
  check (athlete_id is not null or team_group is not null)
);
create index if not exists messages_sporcu on public.messages (athlete_id, created_at desc);
create index if not exists messages_grup on public.messages (team_group, created_at desc);
alter table public.messages enable row level security;
drop policy if exists "mesaj okuma" on public.messages;
create policy "mesaj okuma" on public.messages for select using (
  is_coach() or athlete_id = auth.uid() or (athlete_id is null and (team_group = my_group() or team_group = 'Herkes')));
drop policy if exists "mesaj yazma" on public.messages;
create policy "mesaj yazma" on public.messages for insert with check (
  sender_id = auth.uid() and (is_coach() or (athlete_id = auth.uid() and team_group is null and kind = 'mesaj')));
drop policy if exists "mesaj silme" on public.messages;
create policy "mesaj silme" on public.messages for delete using (is_coach() or sender_id = auth.uid());
grant select, insert, delete on public.messages to authenticated;
grant usage, select on sequence public.messages_id_seq to authenticated;

create table if not exists public.message_reads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  message_id bigint not null references public.messages(id) on delete cascade,
  read_at timestamptz not null default now(),
  primary key (user_id, message_id)
);
alter table public.message_reads enable row level security;
drop policy if exists "okundu kendi" on public.message_reads;
create policy "okundu kendi" on public.message_reads for all using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, delete on public.message_reads to authenticated;

-- 4) Paket, randevu, ödeme (bireysel danışanlar)
create table if not exists public.packages (
  id bigserial primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  name text not null,
  sessions_total int check (sessions_total > 0),  -- boşsa süreli üyelik
  price numeric not null default 0,
  starts_on date not null default current_date,
  ends_on date,
  note text,
  created_at timestamptz not null default now()
);
create table if not exists public.appointments (
  id bigserial primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  package_id bigint references public.packages(id) on delete set null,
  starts_at timestamptz not null,
  minutes int not null default 60,
  status text not null default 'planli' check (status in ('planli', 'yapildi', 'iptal', 'gelmedi')),
  note text,
  created_at timestamptz not null default now()
);
create index if not exists appointments_zaman on public.appointments (starts_at);
create table if not exists public.payments (
  id bigserial primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  package_id bigint references public.packages(id) on delete set null,
  amount numeric not null check (amount > 0),
  paid_on date not null default current_date,
  method text,
  note text,
  created_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['packages', 'appointments', 'payments'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "%s okuma" on public.%I', t, t);
    execute format('create policy "%s okuma" on public.%I for select using (athlete_id = auth.uid() or is_coach())', t, t);
    execute format('drop policy if exists "%s antrenör" on public.%I', t, t);
    execute format('create policy "%s antrenör" on public.%I for all using (is_coach()) with check (is_coach())', t, t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant usage, select on sequence public.%I to authenticated', t || '_id_seq');
  end loop;
end $$;
