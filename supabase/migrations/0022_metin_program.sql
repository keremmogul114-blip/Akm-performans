-- 0022: Metinden program + sporcu sonuç girişi + yıllık plan bireysel gruplarda da.
alter table program_done add column if not exists result text check (char_length(result) <= 60);
alter table program_complete add column if not exists minutes int check (minutes between 1 and 600);

-- Sporcu kendi işaretinin sonucunu güncelleyebilir
drop policy if exists "işaret güncelleme" on program_done;
create policy "işaret güncelleme" on program_done for update using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());
grant update (result) on program_done to authenticated;
-- Antrenör ve veli sonuçları görür
drop policy if exists "işaret okuma" on program_done;
create policy "işaret okuma" on program_done for select using (athlete_id = auth.uid() or is_coach() or is_parent_of(athlete_id));

-- Yıllık dönem planı tüm gruplar için
alter table season_phases drop constraint if exists season_phases_team_group_check;
alter table season_phases add constraint season_phases_team_group_check check (team_group in ('U15', 'U17', 'U19', 'Atlet', 'Sedanter'));
