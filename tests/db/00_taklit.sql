-- Boş bir PostgreSQL'i Supabase'e benzetir: roller, auth/storage/vault/cron/net şemalarının testte gereken kadarı.
-- YALNIZ test veritabanında çalışır; canlıda çalıştırılmaz.
do $$ begin
  if exists (select 1 from pg_namespace where nspname in ('supabase_migrations','vault')) then
    raise exception 'Bu dosya yalnız boş test veritabanı içindir'; end if;
  if not exists (select 1 from pg_roles where rolname='anon') then create role anon nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname='authenticated') then create role authenticated nologin noinherit; end if;
  if not exists (select 1 from pg_roles where rolname='service_role') then create role service_role nologin noinherit bypassrls; end if;
end $$;
create schema auth; create schema storage; create schema vault; create schema cron; create schema net; create schema extensions;
create extension pgcrypto with schema extensions;
create extension "uuid-ossp" with schema extensions;
grant usage on schema public, auth, storage, extensions to anon, authenticated, service_role;
-- Canlıda yeni tabloya okuma/yazma izni kendiliğinden verilmez; her migration kendi iznini yazar
alter default privileges in schema public grant references, trigger on tables to anon, authenticated;
alter default privileges in schema public grant references, trigger, truncate on tables to service_role; -- canlıdaki gibi: okuma/yazma ayrıca verilir
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;

create table auth.users (
  instance_id uuid, id uuid primary key, aud text, role text, email text, encrypted_password text, email_confirmed_at timestamptz,
  raw_app_meta_data jsonb, raw_user_meta_data jsonb, created_at timestamptz default now(), updated_at timestamptz default now());
create function auth.uid() returns uuid language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.sub', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub'))::uuid $$;
create function auth.role() returns text language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claim.role', true), ''), (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')) $$;
create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;

create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text references storage.buckets, name text, owner uuid, metadata jsonb, created_at timestamptz default now());
alter table storage.objects enable row level security;
grant all on storage.objects to authenticated, anon, service_role;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1] $$;

create table vault.secrets (id uuid primary key default gen_random_uuid(), name text, decrypted_secret text);
create view vault.decrypted_secrets as select * from vault.secrets;
create table cron.job (jobid bigserial primary key, jobname text unique, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns bigint language sql as $$ insert into cron.job (jobname, schedule, command) values (n, s, c) returning jobid $$;
create function cron.unschedule(n text) returns boolean language sql as $$ delete from cron.job where jobname = n returning true $$;
-- Bildirim çağrıları gönderilmez, sayılır
create table net.calls (id bigserial primary key, url text, body jsonb);
create function net.http_post(url text, body jsonb default '{}', params jsonb default '{}', headers jsonb default '{}', timeout_milliseconds int default 5000)
  returns bigint language sql security definer as $$ insert into net.calls (url, body) values (url, body) returning id $$;
