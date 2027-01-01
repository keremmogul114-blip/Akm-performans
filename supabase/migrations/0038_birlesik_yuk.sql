-- 0038: Bütün antrenmanların yükü tek görünümde (dakika × RPE), düzeltme geçmişi ve çift kayıt kararı
-- Değişen: training_loads görünümü kulüp, program, günlük ve salon kayıtlarını kopyalamadan birleştirir; süre ya da RPE yoksa yük boştur (0 değil). Süre ve RPE değişince eski değer load_edits tablosuna yazılır. programs ve train_sessions tablolarına boş bırakılabilen "kind" (antrenman türü) sütunu gelir
-- Etkilenen: yeni görünüm training_loads; yeni tablo load_edits; yeni fonksiyon load_edit_log, load_correct, load_same; dört kayıt tablosuna birer tetikleyici; service_role için okuma izni. Var olan satırlar değişmez
-- Veri kaybı riski: yok
-- Geri alma: supabase/geri/0038_geri.sql
alter table public.programs add column if not exists kind text check (kind in ('salon','saha','bireysel','takim','mac','kardiyo','diger'));
alter table public.train_sessions add column if not exists kind text check (kind in ('salon','saha','bireysel','takim','mac','kardiyo','diger'));

-- Düzeltme geçmişi: yalnız eklenir; kimse değiştiremez, silemez (sporcunun hesabı silinirse onunla gider)
create table if not exists public.load_edits (
  id bigint generated always as identity primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  source text not null check (source in ('kulup','program','gunluk','salon','salon_eski')),
  source_id text not null,
  field text not null check (field in ('sure','rpe','tur','cift')),
  old_value text,
  new_value text,
  edited_by uuid references public.profiles(id) on delete set null,
  at timestamptz not null default now()
);
create index if not exists load_edits_kayit on public.load_edits (source, source_id, field, id desc);
create index if not exists load_edits_sporcu on public.load_edits (athlete_id, id);
alter table public.load_edits enable row level security;
drop policy if exists "yük geçmişi okuma" on public.load_edits;
create policy "yük geçmişi okuma" on public.load_edits for select using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
revoke all on public.load_edits from anon, authenticated, service_role;
grant select on public.load_edits to authenticated, service_role;

-- Görünüm okuyanın yetkisiyle çalışır: kaynak tabloların erişim kuralları aynen geçerlidir
create or replace view public.training_loads with (security_invoker = true) as
with kayit as (
  select 'kulup'::text as source, id::text as source_id, athlete_id, day,
    case kind when 'Maç' then 'mac' when 'Bireysel' then 'bireysel' else 'takim' end as kind,
    case kind when 'Maç' then 'Maç' when 'Bireysel' then 'Bireysel antrenman' else 'Kulüp antrenmanı' end as title,
    minutes, rpe::int as rpe, created_at, athlete_id as created_by
  from public.club_logs
  union all
  select 'program', c.program_id || ':' || c.day || ':' || c.athlete_id, c.athlete_id, c.day, p.kind, coalesce(p.title, 'Program'), c.minutes, c.rpe::int, c.at, c.athlete_id
  from public.program_complete c left join public.programs p on p.id = c.program_id
  union all
  select 'gunluk', id::text, athlete_id, day, kind, title, minutes, rpe::int, done_at, created_by
  from public.train_sessions where done_at is not null
  union all
  select 'salon', id::text, athlete_id, day, 'salon', title, minutes, rpe::int, ended_at, athlete_id
  from public.fit_sessions
  union all
  -- 30 dakika kuralından önce yapılan salon günleri: süre ve RPE hiç sorulmamıştı
  select 'salon_eski', l.plan_id || ':' || l.week || ':' || l.day_idx, l.athlete_id, (min(l.updated_at) at time zone 'Europe/Istanbul')::date, 'salon',
    coalesce(max(p.days -> l.day_idx ->> 'name'), 'Salon antrenmanı'), null, null, min(l.updated_at), l.athlete_id
  from public.fit_logs l left join public.fit_plans p on p.id = l.plan_id
  where (l.done or l.total_reps is not null or l.sets is not null)
    and not exists (select 1 from public.fit_sessions f where f.athlete_id = l.athlete_id and f.plan_id = l.plan_id and f.week = l.week and f.day_idx = l.day_idx)
  group by l.plan_id, l.week, l.day_idx, l.athlete_id
  having min(l.updated_at) < timestamptz '2026-12-31 00:00+03'
)
select k.source, k.source_id, k.athlete_id, k.day,
  coalesce((select e.new_value from public.load_edits e where e.source = k.source and e.source_id = k.source_id and e.field = 'tur' order by e.id desc limit 1), k.kind, 'diger') as kind,
  k.title, k.minutes, k.rpe, k.minutes * k.rpe as load_au,
  case when k.minutes is not null and k.rpe is not null then 'tam' when k.minutes is not null then 'rpe_eksik' when k.rpe is not null then 'sure_eksik' else 'ikisi_eksik' end as status,
  k.created_at, k.created_by,
  case when k.created_at < timestamptz '2026-12-31 00:00+03' then 'eski' else 'yeni' end as scope,
  -- antrenör "aynı antrenman" dediyse yükü sayılan öteki kayıt (kaynak:numara)
  (select case when e.new_value like 'ayni:%' then substr(e.new_value, 6) end from public.load_edits e where e.source = k.source and e.source_id = k.source_id and e.field = 'cift' order by e.id desc limit 1) as same_as
from kayit k;
revoke all on public.training_loads from public, anon, authenticated, service_role;
grant select on public.training_loads to authenticated, service_role;
grant select on public.programs, public.fit_logs, public.fit_plans to service_role;   -- haftalık özet aynı görünümü okur

-- Süre ya da RPE değişince eski değer saklanır. Sporcunun ilk girişi düzeltme sayılmaz
create or replace function public.load_edit_log() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := to_jsonb(old); n jsonb := to_jsonb(new); f record;
begin
  for f in select * from (values ('sure', 'minutes'), ('rpe', 'rpe')) x(ad, sutun) loop
    if o ->> f.sutun is distinct from n ->> f.sutun and (o ->> f.sutun is not null or auth.uid() is distinct from new.athlete_id) then
      insert into load_edits (athlete_id, source, source_id, field, old_value, new_value, edited_by)
      values (new.athlete_id, tg_argv[0], case tg_argv[0] when 'program' then (n ->> 'program_id') || ':' || (n ->> 'day') || ':' || (n ->> 'athlete_id') else n ->> 'id' end,
        f.ad, o ->> f.sutun, n ->> f.sutun, (select id from profiles where id = auth.uid()));
    end if;
  end loop;
  return null;
end $$;
revoke all on function public.load_edit_log() from public, anon, authenticated;
create or replace trigger yuk_gecmisi after update on public.club_logs for each row execute function public.load_edit_log('kulup');
create or replace trigger yuk_gecmisi after update on public.program_complete for each row execute function public.load_edit_log('program');
create or replace trigger yuk_gecmisi after update on public.train_sessions for each row execute function public.load_edit_log('gunluk');
create or replace trigger yuk_gecmisi after update on public.fit_sessions for each row execute function public.load_edit_log('salon');

-- Antrenör düzeltmesi: yalnız süre, RPE ve tür. Boş verilen alan olduğu gibi kalır
create or replace function public.load_correct(p_source text, p_id text, p_minutes int default null, p_rpe int default null, p_kind text default null) returns void
language plpgsql security definer set search_path = public as $$
declare k training_loads; yeni bigint;
begin
  if not is_coach() then raise exception 'Yetki yok' using errcode = '42501'; end if;
  if p_minutes not between 1 and 600 or p_rpe not between 1 and 10 then raise exception 'Süre 1–600 dakika, zorluk 1–10 olmalı'; end if;
  if p_kind not in ('salon','saha','bireysel','takim','mac','kardiyo','diger') then raise exception 'Bilinmeyen tür'; end if;
  select * into k from training_loads where source = p_source and source_id = p_id;
  if k.source is null then raise exception 'Kayıt bulunamadı'; end if;
  if p_minutes is not null or p_rpe is not null then
    if p_source = 'kulup' then
      update club_logs set minutes = coalesce(p_minutes, minutes), rpe = coalesce(p_rpe, rpe) where id = p_id::bigint;
    elsif p_source = 'program' then
      update program_complete set minutes = coalesce(p_minutes, minutes), rpe = coalesce(p_rpe, rpe)
        where athlete_id = k.athlete_id and program_id = split_part(p_id, ':', 1)::bigint and day = k.day;
    elsif p_source = 'gunluk' then
      update train_sessions set minutes = coalesce(p_minutes, minutes), rpe = coalesce(p_rpe, rpe) where id = p_id::uuid;
    elsif p_source = 'salon' then
      update fit_sessions set minutes = coalesce(p_minutes, minutes), rpe = coalesce(p_rpe, rpe) where id = p_id::bigint;
    else
      -- Eski salon gününün kaydı yoktu: gerçek değer yazılınca oluşur
      insert into fit_sessions (athlete_id, plan_id, week, day_idx, day, title, ended_at, rpe, minutes)
        values (k.athlete_id, split_part(p_id, ':', 1)::bigint, split_part(p_id, ':', 2)::int, split_part(p_id, ':', 3)::int, k.day, left(k.title, 120), k.created_at, p_rpe, p_minutes)
        returning id into yeni;
      insert into load_edits (athlete_id, source, source_id, field, new_value, edited_by)
        select k.athlete_id, 'salon', yeni::text, x.f, x.v, auth.uid() from (values ('sure', p_minutes::text), ('rpe', p_rpe::text)) x(f, v) where x.v is not null;
      p_source := 'salon'; p_id := yeni::text;
    end if;
  end if;
  if p_kind is not null and p_kind <> k.kind then
    insert into load_edits (athlete_id, source, source_id, field, old_value, new_value, edited_by) values (k.athlete_id, p_source, p_id, 'tur', k.kind, p_kind, auth.uid());
  end if;
end $$;

-- Çift kayıt kararı: "aynı" denirse p_id toplamdan çıkar, kayıt durur. "farklı" denirse ikisi de sayılır
create or replace function public.load_same(p_source text, p_id text, p_other_source text, p_other_id text, p_same boolean) returns void
language plpgsql security definer set search_path = public as $$
declare k training_loads; d training_loads;
begin
  if not is_coach() then raise exception 'Yetki yok' using errcode = '42501'; end if;
  select * into k from training_loads where source = p_source and source_id = p_id;
  select * into d from training_loads where source = p_other_source and source_id = p_other_id;
  if k.source is null or d.source is null or (p_source = p_other_source and p_id = p_other_id) then raise exception 'Kayıt bulunamadı'; end if;
  if k.athlete_id <> d.athlete_id or k.day <> d.day then raise exception 'Kayıtlar aynı sporcunun aynı gününe ait olmalı'; end if;
  if p_same and d.same_as is not null then raise exception 'Öteki kayıt zaten toplamdan çıkarılmış'; end if;
  insert into load_edits (athlete_id, source, source_id, field, old_value, new_value, edited_by)
    values (k.athlete_id, p_source, p_id, 'cift', k.same_as, case when p_same then 'ayni:' else 'farkli:' end || p_other_source || ':' || p_other_id, auth.uid());
end $$;
revoke all on function public.load_correct(text, text, int, int, text), public.load_same(text, text, text, text, boolean) from public, anon;
grant execute on function public.load_correct(text, text, int, int, text), public.load_same(text, text, text, text, boolean) to authenticated;
