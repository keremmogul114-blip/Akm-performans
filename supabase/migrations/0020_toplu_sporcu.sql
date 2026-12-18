-- 0020: Excel'den toplu sporcu ekleme + ilk girişte KVKK onayı.

-- Toplu eklenen sporcuyu onaylar (yalnız sunucudaki sporcu-ekle fonksiyonu çağırır).
create or replace function public.approve_imported(target uuid) returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update profiles set approved_at = now(), athlete_no = coalesce(athlete_no, nextval('athlete_no_seq'))
    where id = target and role = 'sporcu' returning athlete_no into n;
  return n;
end $$;
revoke execute on function public.approve_imported(uuid) from public, anon, authenticated;
grant execute on function public.approve_imported(uuid) to service_role;

-- Sporcu ilk girişte aydınlatma metnini onaylar (antrenörün eklediği hesaplar onaysız gelir).
create or replace function public.give_consent(p_parent boolean default false) returns void
language plpgsql security definer set search_path = public as $$
begin
  update profiles set kvkk_consent_at = coalesce(kvkk_consent_at, now()),
    parent_consent_at = case when p_parent then coalesce(parent_consent_at, now()) else parent_consent_at end
    where id = auth.uid();
end $$;
revoke execute on function public.give_consent(boolean) from public, anon;
grant execute on function public.give_consent(boolean) to authenticated;
