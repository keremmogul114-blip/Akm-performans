-- Gruplar sadeleşti: U15/U17/U19 ve Atlet → Sporcu; Sedanter kalır.
-- A/B alt takım kalktı; yerine sporcunun takımının adı (serbest metin) gelir.

alter table public.profiles add column if not exists team_name text check (char_length(team_name) <= 60);

-- Koruma yalnız oturum açmış kullanıcılar için (yönetici SQL'i ve sunucu işlevleri etkilenmesin)
create or replace function public.profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_coach() then
    new.team_group := old.team_group;
    new.squad := old.squad;
  end if;
  return new;
end $$;

alter table public.season_phases drop constraint if exists season_phases_team_group_check;

update public.profiles      set team_group = 'Sporcu' where team_group in ('U15', 'U17', 'U19', 'Atlet', 'Genel üye');
update public.programs      set team_group = 'Sporcu' where team_group in ('U15', 'U17', 'U19', 'Atlet', 'Genel üye');
update public.cycle_days    set team_group = 'Sporcu' where team_group in ('U15', 'U17', 'U19', 'Atlet', 'Genel üye');
update public.messages      set team_group = 'Sporcu' where team_group in ('U15', 'U17', 'U19', 'Atlet', 'Genel üye');
update public.matches       set team_group = 'Sporcu' where team_group in ('U15', 'U17', 'U19', 'Atlet', 'Genel üye');
update public.gps_documents set team_group = 'Sporcu' where team_group in ('U15', 'U17', 'U19', 'Atlet', 'Genel üye');
update public.season_phases set team_group = 'Sporcu' where team_group in ('U15', 'U17', 'U19', 'Atlet');

alter table public.season_phases add constraint season_phases_team_group_check check (team_group in ('Sporcu', 'Sedanter'));

-- Alt takım artık kullanılmıyor (sütunlar eski sürümler bozulmasın diye kalır)
update public.profiles set squad = null where squad is not null;

-- Kayıtta takım adı da alınır
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
declare veli boolean := m->>'role' = 'veli';
begin
  insert into profiles (id, role, full_name, team_group, team_name, position, birth_year, sex, kvkk_consent_at, parent_consent_at, approved_at)
  values (
    new.id,
    case when veli then 'veli' else 'sporcu' end,
    coalesce(m->>'full_name', ''),
    case when veli then null else nullif(m->>'team_group', '') end,
    case when veli then null else left(nullif(trim(m->>'team_name'), ''), 60) end,
    case when veli then null else nullif(m->>'position', '') end,
    case when veli then null else nullif(m->>'birth_year', '')::int end,
    case when veli then null else nullif(m->>'sex', '') end,
    case when (m->>'kvkk_consent')::boolean then now() end,
    case when (m->>'parent_consent')::boolean then now() end,
    case when veli then now() end
  );
  return new;
end $$;
