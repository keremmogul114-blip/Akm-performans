-- EXOS karar destek modülleri:
--   exos_assessments      → Position – Pattern – Power (3P) gözlem kartı
--   exos_skill_approvals  → İki aşamalı beceri onayı (Step 1 kapalı → Step 2 açık)
--   exos_analysis         → Analiz parametreleri (antrenman yaşı, nitelikler, değerlendirme, yaşam/takvim)
-- Kimlikler istemcide üretilir (uuid): internetsiz kuyrukta bekleyen kayıt, gönderilince aynı kimlikle yazılır.
-- Yetki: antrenör tam; sporcu kendi kayıtlarını okur (analizde yalnız kendi notunu yazar); veli onaylı çocuğunu yalnız okur.

-- 3P değerlendirme
create table if not exists public.exos_assessments (
  id uuid primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  assessed_on date not null default current_date,
  context text not null default 'genel' check (context in ('genel', 'test', 'cmj', 'video')),
  position jsonb not null default '{}'::jsonb,   -- { omuz_fleks: 'ok' | 'limit', ... }
  pattern jsonb not null default '{}'::jsonb,    -- { acc_lean: 'ok' | 'limit', ... }
  power jsonb not null default '{}'::jsonb,      -- { direction: 'Dikey', contact: '…', ... } (girilen metin olduğu gibi)
  note text check (char_length(note) <= 1000),
  coach_id uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists exos_assessments_athlete on public.exos_assessments (athlete_id, assessed_on desc);

-- Beceri onayı: her beceri ve aşama için tek satır
create table if not exists public.exos_skill_approvals (
  id uuid primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  skill text not null check (skill in ('acc', 'abs', 'shuffle', 'crossover')),
  step smallint not null check (step in (1, 2)),
  approved_on date not null default current_date,
  override boolean not null default false,       -- Step 1 onayı yokken uyarıya rağmen Step 2 verildi
  note text check (char_length(note) <= 500),
  coach_id uuid references public.profiles(id) default auth.uid(),
  created_at timestamptz not null default now(),
  unique (athlete_id, skill, step)
);
create index if not exists exos_skill_athlete on public.exos_skill_approvals (athlete_id);

-- Analiz parametreleri: sporcu başına tek satır
create table if not exists public.exos_analysis (
  id uuid primary key,
  athlete_id uuid not null unique references public.profiles(id) on delete cascade,
  training_age text check (char_length(training_age) <= 200),
  qualities text[] not null default '{}',
  qualities_note text check (char_length(qualities_note) <= 500),
  evaluations text check (char_length(evaluations) <= 1000),
  life_schedule text check (char_length(life_schedule) <= 1000),
  athlete_note text check (char_length(athlete_note) <= 500),   -- sporcunun kendi yazdığı yaşam/takvim notu
  updated_at timestamptz not null default now()
);

-- Sporcu analizde yalnız kendi notunu değiştirebilir
create or replace function public.exos_analysis_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if public.is_coach() then return new; end if;
  if new.athlete_id is distinct from auth.uid() then raise exception 'yetki yok'; end if;
  if tg_op = 'INSERT' then
    if new.training_age is not null or new.qualities <> '{}' or new.qualities_note is not null
       or new.evaluations is not null or new.life_schedule is not null then
      raise exception 'sporcu yalnız kendi notunu yazabilir';
    end if;
  else
    if new.training_age is distinct from old.training_age or new.qualities is distinct from old.qualities
       or new.qualities_note is distinct from old.qualities_note or new.evaluations is distinct from old.evaluations
       or new.life_schedule is distinct from old.life_schedule or new.athlete_id is distinct from old.athlete_id
       or new.id is distinct from old.id then
      raise exception 'sporcu yalnız kendi notunu değiştirebilir';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists exos_analysis_guard on public.exos_analysis;
create trigger exos_analysis_guard before insert or update on public.exos_analysis
  for each row execute function public.exos_analysis_guard();

alter table public.exos_assessments enable row level security;
alter table public.exos_skill_approvals enable row level security;
alter table public.exos_analysis enable row level security;

drop policy if exists "3p okuma" on public.exos_assessments;
create policy "3p okuma" on public.exos_assessments for select
  using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "3p antrenör" on public.exos_assessments;
create policy "3p antrenör" on public.exos_assessments for all using (public.is_coach()) with check (public.is_coach());

drop policy if exists "beceri okuma" on public.exos_skill_approvals;
create policy "beceri okuma" on public.exos_skill_approvals for select
  using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "beceri antrenör" on public.exos_skill_approvals;
create policy "beceri antrenör" on public.exos_skill_approvals for all using (public.is_coach()) with check (public.is_coach());

drop policy if exists "analiz okuma" on public.exos_analysis;
create policy "analiz okuma" on public.exos_analysis for select
  using (athlete_id = auth.uid() or public.is_coach() or public.is_parent_of(athlete_id));
drop policy if exists "analiz antrenör" on public.exos_analysis;
create policy "analiz antrenör" on public.exos_analysis for all using (public.is_coach()) with check (public.is_coach());
drop policy if exists "analiz sporcu ekle" on public.exos_analysis;
create policy "analiz sporcu ekle" on public.exos_analysis for insert with check (athlete_id = auth.uid());
drop policy if exists "analiz sporcu not" on public.exos_analysis;
create policy "analiz sporcu not" on public.exos_analysis for update using (athlete_id = auth.uid()) with check (athlete_id = auth.uid());

grant select, insert, update, delete on public.exos_assessments, public.exos_skill_approvals, public.exos_analysis to authenticated;
revoke all on public.exos_assessments, public.exos_skill_approvals, public.exos_analysis from anon;
