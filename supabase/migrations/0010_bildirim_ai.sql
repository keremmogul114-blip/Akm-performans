-- 0010: Anlık bildirim (web push) ve yapay zekâ rapor yorumu.
-- Ön koşul: Vault'ta 'hook_secret' adlı gizli değer (edge function HOOK_SECRET ile aynı) bulunmalı:
--   select vault.create_secret('<değer>', 'hook_secret');

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- Cihaz abonelikleri: her kullanıcı yalnız kendininkini görür/yönetir.
create table if not exists public.push_subscriptions (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz not null default now()
);
alter table public.push_subscriptions enable row level security;
drop policy if exists push_own on public.push_subscriptions;
create policy push_own on public.push_subscriptions for all
  using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.push_subscriptions to authenticated;

-- Yapay zekâ rapor yorumları: antrenör üretir (edge function), sporcu kendi yorumunu okur.
create table if not exists public.ai_reports (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.ai_reports enable row level security;
drop policy if exists ai_coach on public.ai_reports;
create policy ai_coach on public.ai_reports for all using (public.is_coach()) with check (public.is_coach());
drop policy if exists ai_own on public.ai_reports;
create policy ai_own on public.ai_reports for select using (athlete_id = auth.uid());
grant select, insert, delete on public.ai_reports to authenticated;

-- Edge function çağrısı (gizli değer Vault'tan okunur)
create or replace function public.call_push(payload jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare s text;
begin
  select decrypted_secret into s from vault.decrypted_secrets where name = 'hook_secret';
  if s is null then return; end if;
  perform net.http_post(
    url := 'https://dnormylfnhyefgbtouwx.supabase.co/functions/v1/push',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-hook-secret', s),
    body := payload);
end $$;
revoke all on function public.call_push(jsonb) from public, anon, authenticated;

-- Yeni mesaj/duyuru → bildirim
create or replace function public.messages_push() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform public.call_push(jsonb_build_object('type', 'message', 'id', new.id));
  return new;
end $$;
drop trigger if exists messages_push on public.messages;
create trigger messages_push after insert on public.messages
  for each row execute function public.messages_push();

-- Her sabah 09:00 (İstanbul = 06:00 UTC): günlük durumunu girmeyenlere hatırlatma
select cron.unschedule('gunluk-hatirlatma') where exists (select 1 from cron.job where jobname = 'gunluk-hatirlatma');
select cron.schedule('gunluk-hatirlatma', '0 6 * * *', $$select public.call_push('{"type":"daily"}'::jsonb)$$);
