-- 0018: Yapılandırılmış antrenman günlüğü (pist ve teknik branşlar)
-- metric_types   : branş/egzersiz tipi ve sütunları (esnek: sütun adı, birim, plan mı sonuç mu)
-- train_sessions : seans (antrenör atar ya da sporcu kendisi oluşturur)
-- train_blocks   : seanstaki egzersiz blokları; sütunların kopyası blokta durur (tip değişse de geçmiş bozulmaz)
-- train_sets     : her satır bir set; target = antrenörün hedefi, actual = gerçekleşen
-- train_templates: antrenörün seans şablonları
-- Kimlikler istemcide üretilebilir (uuid): internetsiz kuyrukla uyumlu yazma için.

-- Sütun tanımı: [{ "key": "distance", "label": "Distance", "unit": "m", "role": "plan" | "result", "dec": 0 }]
create or replace function public.valid_metrics(m jsonb) returns boolean
language sql immutable as $$
  select jsonb_typeof(m) = 'array' and jsonb_array_length(m) between 1 and 10
    and not exists (
      select 1 from jsonb_array_elements(m) e
      where jsonb_typeof(e) <> 'object'
         or coalesce(e->>'key', '') !~ '^[a-z][a-z0-9_]{0,23}$'
         or char_length(coalesce(e->>'label', '')) not between 1 and 30
         or char_length(coalesce(e->>'unit', '')) > 8
         or coalesce(e->>'role', '') not in ('plan', 'result')
    );
$$;

create table if not exists public.metric_types (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 60),
  branch text check (char_length(branch) <= 40),
  metrics jsonb not null check (public.valid_metrics(metrics)),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists metric_types_ad on public.metric_types (lower(name));

create table if not exists public.train_sessions (
  id uuid primary key default gen_random_uuid(),
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  title text not null check (char_length(title) between 1 and 80),
  source text not null check (source in ('antrenor', 'sporcu')),
  note text check (char_length(note) <= 2000),        -- sporcunun notu (his, teknik odak)
  coach_note text check (char_length(coach_note) <= 1000),
  done_at timestamptz,
  rpe smallint check (rpe between 1 and 10),
  minutes int check (minutes between 1 and 600),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists train_sessions_sporcu on public.train_sessions (athlete_id, day);

create table if not exists public.train_blocks (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.train_sessions(id) on delete cascade,
  position int not null default 0,
  type_id uuid references public.metric_types(id) on delete set null,
  name text not null check (char_length(name) between 1 and 80),
  metrics jsonb not null check (public.valid_metrics(metrics)),
  note text check (char_length(note) <= 500)
);
create index if not exists train_blocks_seans on public.train_blocks (session_id);

create table if not exists public.train_sets (
  id uuid primary key default gen_random_uuid(),
  block_id uuid not null references public.train_blocks(id) on delete cascade,
  position int not null default 0,
  target jsonb not null default '{}' check (jsonb_typeof(target) = 'object'),
  actual jsonb not null default '{}' check (jsonb_typeof(actual) = 'object'),
  done boolean not null default false,
  added_by text not null check (added_by in ('antrenor', 'sporcu')),
  updated_at timestamptz not null default now()
);
create index if not exists train_sets_blok on public.train_sets (block_id);

create table if not exists public.train_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  title text not null check (char_length(title) between 1 and 80),
  blocks jsonb not null check (jsonb_typeof(blocks) = 'array'),  -- [{name, type_id, metrics, sets:[{target}]}]
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);

-- Yardımcılar (RLS içinde tekrar RLS'e takılmasın diye security definer)
create or replace function public.train_session_of_block(b uuid) returns uuid
language sql stable security definer set search_path = public as $$
  select session_id from train_blocks where id = b;
$$;
create or replace function public.train_own(s uuid) returns boolean  -- seans benim mi
language sql stable security definer set search_path = public as $$
  select exists (select 1 from train_sessions where id = s and athlete_id = auth.uid());
$$;
create or replace function public.train_own_self(s uuid) returns boolean  -- kendi oluşturduğum seans mı
language sql stable security definer set search_path = public as $$
  select exists (select 1 from train_sessions where id = s and athlete_id = auth.uid() and source = 'sporcu');
$$;
create or replace function public.train_visible(s uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from train_sessions t where t.id = s and (t.athlete_id = auth.uid() or is_coach() or is_parent_of(t.athlete_id)));
$$;
grant execute on function public.train_session_of_block(uuid), public.train_own(uuid), public.train_own_self(uuid), public.train_visible(uuid) to authenticated;

alter table public.metric_types enable row level security;
alter table public.train_sessions enable row level security;
alter table public.train_blocks enable row level security;
alter table public.train_sets enable row level security;
alter table public.train_templates enable row level security;

drop policy if exists "tip okuma" on public.metric_types;
create policy "tip okuma" on public.metric_types for select to authenticated using (true);
drop policy if exists "tip antrenör" on public.metric_types;
create policy "tip antrenör" on public.metric_types for all using (public.is_coach()) with check (public.is_coach());

drop policy if exists "seans okuma" on public.train_sessions;
create policy "seans okuma" on public.train_sessions for select using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "seans ekleme" on public.train_sessions;
create policy "seans ekleme" on public.train_sessions for insert with check (public.is_coach() or (athlete_id = auth.uid() and source = 'sporcu'));
drop policy if exists "seans güncelleme" on public.train_sessions;
create policy "seans güncelleme" on public.train_sessions for update using (public.is_coach() or athlete_id = auth.uid()) with check (public.is_coach() or athlete_id = auth.uid());
drop policy if exists "seans silme" on public.train_sessions;
create policy "seans silme" on public.train_sessions for delete using (public.is_coach() or (athlete_id = auth.uid() and source = 'sporcu'));

drop policy if exists "blok okuma" on public.train_blocks;
create policy "blok okuma" on public.train_blocks for select using (public.train_visible(session_id));
drop policy if exists "blok yazma" on public.train_blocks;
create policy "blok yazma" on public.train_blocks for all using (public.is_coach() or public.train_own_self(session_id)) with check (public.is_coach() or public.train_own_self(session_id));

drop policy if exists "set okuma" on public.train_sets;
create policy "set okuma" on public.train_sets for select using (public.train_visible(public.train_session_of_block(block_id)));
drop policy if exists "set ekleme" on public.train_sets;
create policy "set ekleme" on public.train_sets for insert with check (
  public.is_coach() or (public.train_own(public.train_session_of_block(block_id)) and added_by = 'sporcu'));
drop policy if exists "set güncelleme" on public.train_sets;
create policy "set güncelleme" on public.train_sets for update
  using (public.is_coach() or public.train_own(public.train_session_of_block(block_id)))
  with check (public.is_coach() or public.train_own(public.train_session_of_block(block_id)));
drop policy if exists "set silme" on public.train_sets;
create policy "set silme" on public.train_sets for delete using (
  public.is_coach() or (public.train_own(public.train_session_of_block(block_id)) and added_by = 'sporcu'));

drop policy if exists "şablon antrenör" on public.train_templates;
create policy "şablon antrenör" on public.train_templates for all using (public.is_coach()) with check (public.is_coach());

-- Sporcu, antrenörün koyduğu hedefleri ve seans bilgilerini değiştiremez (yalnız gerçekleşen, not, tamamlama)
create or replace function public.train_session_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if is_coach() then return new; end if;
  if new.athlete_id <> old.athlete_id or new.source <> old.source or new.coach_note is distinct from old.coach_note
     or new.created_by is distinct from old.created_by then
    raise exception 'Bu alan değiştirilemez';
  end if;
  if old.source = 'antrenor' and (new.title <> old.title or new.day <> old.day) then
    raise exception 'Antrenörün atadığı seansın adı ve tarihi değiştirilemez';
  end if;
  return new;
end $$;
drop trigger if exists train_session_guard on public.train_sessions;
create trigger train_session_guard before update on public.train_sessions for each row execute function public.train_session_guard();

create or replace function public.train_set_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if is_coach() then return new; end if;
  if new.block_id <> old.block_id or new.added_by <> old.added_by then raise exception 'Bu alan değiştirilemez'; end if;
  if old.added_by = 'antrenor' and (new.target is distinct from old.target or new.position <> old.position) then
    raise exception 'Antrenörün hedef değerleri değiştirilemez';
  end if;
  return new;
end $$;
drop trigger if exists train_set_guard on public.train_sets;
create trigger train_set_guard before update on public.train_sets for each row execute function public.train_set_guard();

grant select, insert, update, delete on public.metric_types, public.train_sessions, public.train_blocks, public.train_sets, public.train_templates to authenticated;

-- Hazır branş tipleri
insert into public.metric_types (name, branch, metrics) values
  ('Track / Speed Endurance', 'Sprint / Pist', '[{"key":"distance","label":"Distance","unit":"m","role":"plan","dec":0},{"key":"intensity","label":"Intensity","unit":"%","role":"plan","dec":0},{"key":"time","label":"Time","unit":"sec","role":"result","dec":2},{"key":"rest","label":"Rest","unit":"min","role":"plan","dec":1}]'),
  ('Hurdle starts', 'Engelli', '[{"key":"hurdles","label":"Number of Hurdles","unit":"#","role":"plan","dec":0},{"key":"intensity","label":"Intensity","unit":"%","role":"plan","dec":0},{"key":"distance","label":"Distance","unit":"m","role":"plan","dec":0},{"key":"time","label":"Time","unit":"sec","role":"result","dec":2}]'),
  ('Acceleration', 'Sprint / Pist', '[{"key":"distance","label":"Distance","unit":"m","role":"plan","dec":0},{"key":"intensity","label":"Intensity","unit":"%","role":"plan","dec":0},{"key":"time","label":"Time","unit":"sec","role":"result","dec":2},{"key":"rest","label":"Rest","unit":"min","role":"plan","dec":1}]'),
  ('Tempo Run', 'Sprint / Pist', '[{"key":"distance","label":"Distance","unit":"m","role":"plan","dec":0},{"key":"intensity","label":"Intensity","unit":"%","role":"plan","dec":0},{"key":"time","label":"Time","unit":"sec","role":"result","dec":1},{"key":"rest","label":"Rest","unit":"sec","role":"plan","dec":0}]'),
  ('Jumps', 'Atlamalar', '[{"key":"approach","label":"Approach Steps","unit":"#","role":"plan","dec":0},{"key":"intensity","label":"Intensity","unit":"%","role":"plan","dec":0},{"key":"result","label":"Result","unit":"m","role":"result","dec":2}]'),
  ('Throws', 'Atmalar', '[{"key":"implement","label":"Implement","unit":"kg","role":"plan","dec":1},{"key":"intensity","label":"Intensity","unit":"%","role":"plan","dec":0},{"key":"result","label":"Result","unit":"m","role":"result","dec":2}]'),
  ('Bounds / Plyometrics', 'Sıçramalar', '[{"key":"contacts","label":"Contacts","unit":"#","role":"plan","dec":0},{"key":"distance","label":"Distance","unit":"m","role":"result","dec":1},{"key":"time","label":"Time","unit":"sec","role":"result","dec":2}]')
on conflict do nothing;
