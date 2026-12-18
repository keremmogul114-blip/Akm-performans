-- 0019: Güvenlik turu.
-- 1) Sporcu kendi grubunu / kadrosunu değiştiremez (başka grubun programını ve mesajlarını görmesin).
-- 2) "Herkes" duyurularını yalnız onaylı hesaplar okur.
-- 3) Veli kodu deneme sınırı: saatte 10 yanlış deneme.
-- 4) API rollerinden gereksiz TRUNCATE yetkisi kaldırılır.

-- 1
create or replace function public.profiles_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_coach() then
    new.team_group := old.team_group;
    new.squad := old.squad;
  end if;
  return new;
end $$;
drop trigger if exists profiles_guard on profiles;
create trigger profiles_guard before update on profiles for each row execute function profiles_guard();

-- 2
create or replace function public.is_approved() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and (approved_at is not null or role = 'antrenor'));
$$;
revoke execute on function public.is_approved() from public, anon;
grant execute on function public.is_approved() to authenticated;

drop policy if exists "mesaj okuma" on messages;
create policy "mesaj okuma" on messages for select using (
  is_coach() or athlete_id = auth.uid()
  or (athlete_id is null and (team_group = my_group() or (team_group = 'Herkes' and is_approved())))
);

-- 3
create table if not exists parent_code_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists parent_code_attempts_user on parent_code_attempts (user_id, at);
alter table parent_code_attempts enable row level security;   -- politika yok: yalnız fonksiyon yazar

-- Hata yerine "!" ile başlayan metin döner; böylece yanlış deneme kaydı geri alınmaz.
create or replace function public.redeem_parent_code(p_code text, p_relation text default null) returns text
language plpgsql security definer set search_path = public as $$
declare a uuid; n text;
begin
  if (select role from profiles where id = auth.uid()) is distinct from 'veli' then return '!Bu kod yalnız veli hesabıyla kullanılır'; end if;
  delete from parent_code_attempts where at < now() - interval '1 day';
  if (select count(*) from parent_code_attempts where user_id = auth.uid() and at > now() - interval '1 hour') >= 10 then
    return '!Çok fazla yanlış deneme. Bir saat sonra tekrar dene.';
  end if;
  select athlete_id into a from parent_invites where code = upper(trim(p_code)) and expires_at > now();
  if a is null then
    insert into parent_code_attempts (user_id) values (auth.uid());
    return '!Kod geçersiz ya da süresi dolmuş';
  end if;
  insert into guardians (parent_id, athlete_id, relation) values (auth.uid(), a, nullif(trim(p_relation), ''))
    on conflict (parent_id, athlete_id) do update set consent_at = now();
  update profiles set parent_consent_at = coalesce(parent_consent_at, now()) where id = a;
  select full_name into n from profiles where id = a;
  return coalesce(n, '');
end $$;
revoke execute on function public.redeem_parent_code(text, text) from public, anon;
grant execute on function public.redeem_parent_code(text, text) to authenticated;

-- 4
revoke truncate on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke truncate on tables from anon, authenticated;
