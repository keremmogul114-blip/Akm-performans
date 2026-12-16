-- 0004: Sporcunun kendi maçları ve MD günlerine göre otomatik program (MD şablonu).
-- Supabase → SQL Editor'da bir kez çalıştır (0003'ten sonra).

-- SPORCUNUN KENDİ MAÇI ---------------------------------------------------------
-- Maç ya bir gruba (antrenör girer) ya da tek sporcuya (sporcu kendi kulüp maçını girer) aittir.
alter table matches alter column team_group drop not null;
alter table matches add column if not exists athlete_id uuid references profiles on delete cascade;
alter table matches drop constraint if exists matches_team_group_match_date_key;
alter table matches drop constraint if exists matches_kime;
alter table matches add constraint matches_kime check (team_group is not null or athlete_id is not null);
create unique index if not exists matches_grup_tarih on matches (team_group, match_date) where athlete_id is null;
create unique index if not exists matches_sporcu_tarih on matches (athlete_id, match_date) where athlete_id is not null;

drop policy if exists "maç okuma" on matches;
drop policy if exists "maç sporcu ekleme" on matches;
drop policy if exists "maç sporcu silme" on matches;
drop policy if exists "maç sporcu düzeltme" on matches;
create policy "maç okuma" on matches for select using (athlete_id is null or athlete_id = auth.uid() or is_coach());
create policy "maç sporcu ekleme" on matches for insert with check (athlete_id = auth.uid() and team_group is null);
create policy "maç sporcu düzeltme" on matches for update using (athlete_id = auth.uid()) with check (athlete_id = auth.uid() and team_group is null);
create policy "maç sporcu silme" on matches for delete using (athlete_id = auth.uid());

-- MD ŞABLONU -------------------------------------------------------------------
-- Tarihi boş, md_label'ı dolu program = şablon. Sporcunun o günkü MD gününe göre otomatik gösterilir.
alter table programs alter column day drop not null;
alter table programs add column if not exists md_label text;
alter table programs drop constraint if exists programs_gun_ya_da_md;
alter table programs add constraint programs_gun_ya_da_md check (day is not null or md_label is not null);

-- Şablon her hafta tekrarlandığı için işaretler güne bağlanır.
alter table program_done add column if not exists day date not null default current_date;
alter table program_done drop constraint if exists program_done_pkey;
alter table program_done add primary key (athlete_id, program_id, day, item_id);

alter table program_complete add column if not exists day date not null default current_date;
alter table program_complete drop constraint if exists program_complete_pkey;
alter table program_complete add primary key (athlete_id, program_id, day);
