-- AKM Performans: 2. kurulum
-- 1) Giriş yapmış kullanıcılara tablo izni (satır bazlı kurallar yine geçerli)
-- 2) Kayıt formundaki bilgiler profile yazılır (rol her zaman sporcu)
-- 3) Antrenör atama komutu

grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_coach() to authenticated;
grant execute on function public.my_role() to authenticated;

-- Sporcu, kendi profilinde rolünü ve numarasını değiştiremez
revoke update on public.profiles from authenticated;
grant update (full_name, team_group, position, birth_year, sex) on public.profiles to authenticated;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  insert into profiles (id, full_name, team_group, position, birth_year, sex, kvkk_consent_at, parent_consent_at)
  values (
    new.id,
    coalesce(m->>'full_name', ''),
    nullif(m->>'team_group', ''),
    nullif(m->>'position', ''),
    nullif(m->>'birth_year', '')::int,
    nullif(m->>'sex', ''),
    case when (m->>'kvkk_consent')::boolean then now() end,
    case when (m->>'parent_consent')::boolean then now() end
  );
  return new;
end $$;

-- Antrenör yapma: SQL Editor'de çalıştırılır, uygulamadan çağrılamaz.
-- Antrenörün sporcu numarası silinir; henüz numaralı sporcu yoksa sayaç 1'e döner.
create or replace function public.make_coach(user_email text) returns text
language plpgsql security definer set search_path = public as $$
declare uid uuid;
begin
  select id into uid from auth.users where lower(email) = lower(user_email);
  if uid is null then return 'Bu e-postayla kayıtlı kullanıcı yok'; end if;
  update profiles set role = 'antrenor', athlete_no = null where id = uid;
  if not exists (select 1 from profiles where athlete_no is not null) then
    perform setval('athlete_no_seq', 1, false);
  end if;
  return 'Antrenör yapıldı';
end $$;
revoke execute on function public.make_coach(text) from public, anon, authenticated;
