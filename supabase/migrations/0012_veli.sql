-- 0012: Veli görünümü. Veli yalnız bağlı olduğu çocuğun verisini OKUR; hiçbir şey yazamaz.
-- Bağlama: sporcu ya da antrenör 7 gün geçerli davet kodu üretir, veli kayıt olurken kodu girer ve açık rıza verir.

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('sporcu', 'antrenor', 'veli'));

-- Kayıtta veli rolü seçilebilir (yetkisi yok; bağlanınca yalnız çocuğunu okur). Antrenör rolü yine yalnız SQL ile verilir.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
declare veli boolean := m->>'role' = 'veli';
begin
  insert into profiles (id, role, full_name, team_group, position, birth_year, sex, kvkk_consent_at, parent_consent_at, approved_at)
  values (
    new.id,
    case when veli then 'veli' else 'sporcu' end,
    coalesce(m->>'full_name', ''),
    case when veli then null else nullif(m->>'team_group', '') end,
    case when veli then null else nullif(m->>'position', '') end,
    case when veli then null else nullif(m->>'birth_year', '')::int end,
    case when veli then null else nullif(m->>'sex', '') end,
    case when (m->>'kvkk_consent')::boolean then now() end,
    case when (m->>'parent_consent')::boolean then now() end,
    case when veli then now() end
  );
  return new;
end $$;

create table if not exists public.guardians (
  parent_id uuid not null references public.profiles(id) on delete cascade,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  relation text,
  consent_at timestamptz not null default now(),   -- velinin açık rızası (KVKK)
  created_at timestamptz not null default now(),
  primary key (parent_id, athlete_id)
);
alter table public.guardians enable row level security;
drop policy if exists guardians_read on public.guardians;
create policy guardians_read on public.guardians for select using (parent_id = auth.uid() or athlete_id = auth.uid() or public.is_coach());
drop policy if exists guardians_coach_delete on public.guardians;
create policy guardians_coach_delete on public.guardians for delete using (public.is_coach() or parent_id = auth.uid());
grant select, delete on public.guardians to authenticated;

create table if not exists public.parent_invites (
  code text primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  created_by uuid default auth.uid(),
  expires_at timestamptz not null default now() + interval '7 days'
);
alter table public.parent_invites enable row level security;
drop policy if exists invites_read on public.parent_invites;
create policy invites_read on public.parent_invites for select using (athlete_id = auth.uid() or public.is_coach());
grant select on public.parent_invites to authenticated;

create or replace function public.is_parent_of(a uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from guardians where parent_id = auth.uid() and athlete_id = a);
$$;
grant execute on function public.is_parent_of(uuid) to authenticated;

-- Davet kodu: sporcu kendisi için, antrenör herhangi bir sporcu için
create or replace function public.create_parent_code(target uuid) returns text
language plpgsql security definer set search_path = public as $$
declare c text; abc text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if not (target = auth.uid() or is_coach()) then raise exception 'yetki yok'; end if;
  if not exists (select 1 from profiles where id = target and role = 'sporcu') then raise exception 'sporcu bulunamadı'; end if;
  delete from parent_invites where expires_at < now();
  loop
    c := '';
    for i in 1..6 loop c := c || substr(abc, 1 + floor(random() * length(abc))::int, 1); end loop;
    exit when not exists (select 1 from parent_invites where code = c);
  end loop;
  insert into parent_invites (code, athlete_id) values (c, target);
  return c;
end $$;
revoke execute on function public.create_parent_code(uuid) from public, anon;
grant execute on function public.create_parent_code(uuid) to authenticated;

-- Veli kodu kullanır: bağ kurulur, rıza kaydedilir, sporcunun veli onayı işaretlenir
create or replace function public.redeem_parent_code(p_code text, p_relation text default null) returns text
language plpgsql security definer set search_path = public as $$
declare a uuid; n text;
begin
  if (select role from profiles where id = auth.uid()) is distinct from 'veli' then raise exception 'Bu kod yalnız veli hesabıyla kullanılır'; end if;
  select athlete_id into a from parent_invites where code = upper(trim(p_code)) and expires_at > now();
  if a is null then raise exception 'Kod geçersiz ya da süresi dolmuş'; end if;
  insert into guardians (parent_id, athlete_id, relation) values (auth.uid(), a, nullif(trim(p_relation), ''))
    on conflict (parent_id, athlete_id) do update set consent_at = now();
  update profiles set parent_consent_at = coalesce(parent_consent_at, now()) where id = a;
  select full_name into n from profiles where id = a;
  return n;
end $$;
revoke execute on function public.redeem_parent_code(text, text) from public, anon;
grant execute on function public.redeem_parent_code(text, text) to authenticated;

-- Velinin okuma izinleri (yalnız SELECT)
do $$
declare t text;
begin
  foreach t in array array['wellness','club_logs','test_results','cmj_checks','injuries','appointments','packages','payments',
                           'ai_reports','gps_data','program_complete','measurement_notes','matches'] loop
    execute format('drop policy if exists veli_okuma on public.%I', t);
    execute format('create policy veli_okuma on public.%I for select using (public.is_parent_of(athlete_id))', t);
  end loop;
end $$;
drop policy if exists veli_okuma on public.profiles;
create policy veli_okuma on public.profiles for select using (public.is_parent_of(id));

-- Çocuğun fotoğrafı
drop policy if exists "veli foto görme" on storage.objects;
create policy "veli foto görme" on storage.objects for select to authenticated using (
  bucket_id = 'avatars' and exists (select 1 from public.guardians g where g.parent_id = auth.uid() and g.athlete_id::text = (storage.foldername(name))[1])
);
