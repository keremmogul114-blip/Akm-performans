-- 1) Paket hatırlatması: aynı paket için aynı uyarı bir kez gider
create table if not exists public.package_notices (
  package_id bigint not null references public.packages(id) on delete cascade,
  kind text not null check (kind in ('az_seans', 'bitiyor', 'bitti')),
  sent_at timestamptz not null default now(),
  primary key (package_id, kind)
);
alter table public.package_notices enable row level security;
drop policy if exists package_notices_coach on public.package_notices;
create policy package_notices_coach on public.package_notices for select using (public.is_coach());
grant select on public.package_notices to authenticated;

-- Her gün 10:12 (İstanbul): paketi bitmek üzere olan sporcu ve velisine bildirim
select cron.unschedule('paket-hatirlatma') where exists (select 1 from cron.job where jobname = 'paket-hatirlatma');
select cron.schedule('paket-hatirlatma', '12 7 * * *', $$select public.call_push('{"type":"packages"}'::jsonb)$$);

-- 2) KVKK: silme talebi. Kişi kendisi ya da velisi ister; antrenör onaylayınca hesap ve tüm verisi silinir.
create table if not exists public.deletion_requests (
  id bigserial primary key,
  target_id uuid not null references public.profiles(id) on delete cascade,
  requested_by uuid references public.profiles(id) on delete set null,
  reason text check (length(reason) <= 500),
  created_at timestamptz not null default now(),
  unique (target_id)
);
alter table public.deletion_requests enable row level security;
drop policy if exists del_read on public.deletion_requests;
create policy del_read on public.deletion_requests for select using (requested_by = auth.uid() or target_id = auth.uid() or public.is_coach());
drop policy if exists del_insert on public.deletion_requests;
create policy del_insert on public.deletion_requests for insert with check (
  requested_by = auth.uid() and (target_id = auth.uid() or public.is_parent_of(target_id))
  and not exists (select 1 from public.profiles p where p.id = target_id and p.role = 'antrenor'));
drop policy if exists del_cancel on public.deletion_requests;
create policy del_cancel on public.deletion_requests for delete using (requested_by = auth.uid() or public.is_coach());
grant select, insert, delete on public.deletion_requests to authenticated;
grant usage, select on sequence public.deletion_requests_id_seq to authenticated;

-- Kişisel veri içermeyen işlem kaydı (KVKK'ya uyduğunu gösterebilmek için)
create table if not exists public.kvkk_log (
  id bigserial primary key,
  requested_at timestamptz,
  done_at timestamptz not null default now(),
  kind text not null
);
alter table public.kvkk_log enable row level security;
drop policy if exists kvkk_log_coach on public.kvkk_log;
create policy kvkk_log_coach on public.kvkk_log for select using (public.is_coach());
grant select on public.kvkk_log to authenticated;

-- Silmeyi engelleyen bağlar: kayıt kalsın, kişi bağı kopsun
alter table public.test_results drop constraint if exists test_results_entered_by_fkey;
alter table public.test_results add constraint test_results_entered_by_fkey foreign key (entered_by) references public.profiles(id) on delete set null;
alter table public.gps_audit drop constraint if exists gps_audit_actor_fkey;
alter table public.gps_audit add constraint gps_audit_actor_fkey foreign key (actor) references public.profiles(id) on delete set null;
alter table public.gps_draft_rows drop constraint if exists gps_draft_rows_athlete_id_fkey;
alter table public.gps_draft_rows add constraint gps_draft_rows_athlete_id_fkey foreign key (athlete_id) references public.profiles(id) on delete cascade;

-- Antrenör onayı: yalnız talep varsa, antrenör hesabı silinemez
create or replace function public.delete_account(target uuid)
returns void language plpgsql security definer set search_path = public, auth as $$
declare r timestamptz;
begin
  if not public.is_coach() then raise exception 'Yetki yok'; end if;
  select created_at into r from public.deletion_requests where target_id = target;
  if r is null then raise exception 'Bu kişi için silme talebi yok'; end if;
  if exists (select 1 from public.profiles where id = target and role = 'antrenor') then raise exception 'Antrenör hesabı silinemez'; end if;
  delete from auth.users where id = target;   -- profil ve bağlı tüm kayıtlar zincirleme silinir
  insert into public.kvkk_log (requested_at, kind) values (r, 'hesap_silindi');
end $$;
revoke all on function public.delete_account(uuid) from public;
grant execute on function public.delete_account(uuid) to authenticated;

-- 3) Hareket kütüphanesi: ad, kategori, video bağlantısı, uygulama ipuçları
create table if not exists public.exercises (
  id bigserial primary key,
  name text not null check (length(name) between 1 and 120),
  category text,
  video_url text check (video_url is null or video_url ~* '^https?://'),
  cues text check (length(cues) <= 1000),
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists exercises_ad on public.exercises (lower(name));
alter table public.exercises enable row level security;
drop policy if exists exercises_read on public.exercises;
create policy exercises_read on public.exercises for select to authenticated using (true);
drop policy if exists exercises_coach on public.exercises;
create policy exercises_coach on public.exercises for all using (public.is_coach()) with check (public.is_coach());
grant select, insert, update, delete on public.exercises to authenticated;
grant usage, select on sequence public.exercises_id_seq to authenticated;
