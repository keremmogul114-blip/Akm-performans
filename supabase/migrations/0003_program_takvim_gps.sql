-- 0003: Antrenman programı, maç takvimi, GPS elle giriş ve sporcu detayı için gerekenler.
-- Supabase → SQL Editor'da bir kez çalıştır. Tekrar çalıştırmak zarar vermez.

-- Sporcunun kendi grubu (politikalarda kullanılır)
create or replace function public.my_group() returns text
language sql stable security definer set search_path = public as $$
  select team_group from profiles where id = auth.uid();
$$;

-- MAÇ TAKVİMİ ---------------------------------------------------------------
create table if not exists public.matches (
  id bigint generated always as identity primary key,
  team_group text not null,
  match_date date not null,
  opponent text,
  home boolean,                 -- true iç saha, false deplasman, boş bilinmiyor
  created_by uuid references profiles default auth.uid(),
  created_at timestamptz not null default now(),
  unique (team_group, match_date)
);

-- ANTRENMAN PROGRAMI --------------------------------------------------------
-- Bir program bir güne aittir; ya bir gruba ya da tek bir sporcuya yazılır.
create table if not exists public.programs (
  id bigint generated always as identity primary key,
  day date not null,
  team_group text,
  athlete_id uuid references profiles on delete cascade,
  title text not null,
  focus text,                   -- ör. Kuvvet + Güç
  place text,                   -- ör. Salon · 75 dk
  target_rpe smallint check (target_rpe between 1 and 10),
  note text,                    -- antrenörden not
  items jsonb not null default '[]', -- [{id, name, target, dose}]
  created_by uuid references profiles default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (team_group is not null or athlete_id is not null)
);
create index if not exists programs_day on programs (day);

-- Sporcunun işaretlediği hareketler
create table if not exists public.program_done (
  athlete_id uuid not null references profiles on delete cascade default auth.uid(),
  program_id bigint not null references programs on delete cascade,
  item_id text not null,
  at timestamptz not null default now(),
  primary key (athlete_id, program_id, item_id)
);

-- Sporcunun "antrenmanı tamamladım" kaydı ve hissettiği zorluk
create table if not exists public.program_complete (
  athlete_id uuid not null references profiles on delete cascade default auth.uid(),
  program_id bigint not null references programs on delete cascade,
  rpe smallint check (rpe between 1 and 10),
  at timestamptz not null default now(),
  primary key (athlete_id, program_id)
);

alter table matches enable row level security;
alter table programs enable row level security;
alter table program_done enable row level security;
alter table program_complete enable row level security;

drop policy if exists "maç okuma" on matches;
drop policy if exists "maç antrenör" on matches;
create policy "maç okuma" on matches for select to authenticated using (true);
create policy "maç antrenör" on matches for all using (is_coach()) with check (is_coach());

drop policy if exists "program okuma" on programs;
drop policy if exists "program antrenör" on programs;
create policy "program okuma" on programs for select using (
  is_coach() or athlete_id = auth.uid() or (athlete_id is null and team_group = my_group())
);
create policy "program antrenör" on programs for all using (is_coach()) with check (is_coach());

drop policy if exists "işaret okuma" on program_done;
drop policy if exists "işaret yazma" on program_done;
drop policy if exists "işaret silme" on program_done;
create policy "işaret okuma" on program_done for select using (athlete_id = auth.uid() or is_coach());
create policy "işaret yazma" on program_done for insert with check (athlete_id = auth.uid());
create policy "işaret silme" on program_done for delete using (athlete_id = auth.uid());

drop policy if exists "tamamlama okuma" on program_complete;
drop policy if exists "tamamlama yazma" on program_complete;
drop policy if exists "tamamlama güncelleme" on program_complete;
create policy "tamamlama okuma" on program_complete for select using (athlete_id = auth.uid() or is_coach());
create policy "tamamlama yazma" on program_complete for insert with check (athlete_id = auth.uid());
create policy "tamamlama güncelleme" on program_complete for update using (athlete_id = auth.uid());

-- GPS ------------------------------------------------------------------------
-- Sporcu, kendi verisinin bağlı olduğu seans bilgisini (tarih, MD günü) görebilsin.
drop policy if exists "gps belge sporcu" on gps_documents;
create policy "gps belge sporcu" on gps_documents for select using (
  exists (select 1 from gps_data d where d.document_id = gps_documents.id and d.athlete_id = auth.uid())
);
-- Antrenör yanlış girilen GPS değerini düzeltebilsin / silebilsin.
drop policy if exists "gps veri düzeltme" on gps_data;
drop policy if exists "gps veri silme" on gps_data;
create policy "gps veri düzeltme" on gps_data for update using (is_coach()) with check (is_coach());
create policy "gps veri silme" on gps_data for delete using (is_coach());
-- Belge silinince verileri de silinsin (elle girilen seansı silmek için).
alter table gps_data drop constraint if exists gps_data_document_id_fkey;
alter table gps_data add constraint gps_data_document_id_fkey
  foreign key (document_id) references gps_documents on delete cascade;

-- İZİNLER --------------------------------------------------------------------
grant select, insert, update, delete on matches, programs, program_done, program_complete to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.my_group() to authenticated;
