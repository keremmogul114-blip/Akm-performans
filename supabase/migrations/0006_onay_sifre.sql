-- 0006: Kayıt onayı ve antrenörün sporcu şifresini sıfırlaması.
-- Supabase → SQL Editor'da bir kez çalıştır (0005'ten sonra).

-- KAYIT ONAYI ------------------------------------------------------------------
-- Yeni kayıt olan sporcu, antrenör onaylayana kadar "onay bekliyor" durumunda kalır.
-- Sporcu numarası onay anında verilir; reddedilen kayıt numara harcamaz.
alter table profiles add column if not exists approved_at timestamptz;
update profiles set approved_at = coalesce(created_at, now()) where approved_at is null; -- bugüne kadar kayıtlı olanlar onaylı
alter table profiles alter column athlete_no drop default;

-- Onaylanmamış sporcu grup programlarını göremez
create or replace function public.my_group() returns text
language sql stable security definer set search_path = public as $$
  select team_group from profiles where id = auth.uid() and (approved_at is not null or role = 'antrenor');
$$;

create or replace function public.approve_athlete(target uuid) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not is_coach() then raise exception 'Yalnızca antrenör onaylayabilir'; end if;
  update profiles set approved_at = now(), athlete_no = coalesce(athlete_no, nextval('athlete_no_seq'))
    where id = target and role = 'sporcu' returning athlete_no into n;
  return n;
end $$;

-- Onay bekleyen kaydı tamamen siler (hesap dahil)
create or replace function public.reject_athlete(target uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_coach() then raise exception 'Yalnızca antrenör reddedebilir'; end if;
  if not exists (select 1 from public.profiles where id = target and role = 'sporcu' and approved_at is null) then
    raise exception 'Yalnızca onay bekleyen kayıt silinebilir';
  end if;
  delete from auth.users where id = target;
end $$;

-- ŞİFRE SIFIRLAMA --------------------------------------------------------------
-- Antrenör, şifresini unutan sporcuya geçici şifre verir; sporcu girince Hesabım'dan değiştirir.
create or replace function public.coach_set_password(target uuid, new_password text) returns void
language plpgsql security definer set search_path = public, auth, extensions as $$
begin
  if not is_coach() then raise exception 'Yalnızca antrenör şifre sıfırlayabilir'; end if;
  if length(coalesce(new_password, '')) < 6 then raise exception 'Şifre en az 6 karakter olmalı'; end if;
  if not exists (select 1 from public.profiles where id = target and role = 'sporcu') then
    raise exception 'Yalnızca sporcu şifresi sıfırlanabilir';
  end if;
  update auth.users set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')), updated_at = now()
    where id = target;
end $$;

revoke execute on function public.approve_athlete(uuid) from public, anon;
revoke execute on function public.reject_athlete(uuid) from public, anon;
revoke execute on function public.coach_set_password(uuid, text) from public, anon;
grant execute on function public.approve_athlete(uuid) to authenticated;
grant execute on function public.reject_athlete(uuid) to authenticated;
grant execute on function public.coach_set_password(uuid, text) to authenticated;
