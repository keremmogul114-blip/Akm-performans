-- 0008: haftalık döngüde takım içi bölmeler (oynamayanlar, mevki, alt takım, kulüp maçı olanlar)
-- ve fitness üyeleri için antrenman programı + takip. 0007'den sonra çalıştır. Tekrar çalıştırmak güvenli.

-- 1) Alt takım (A / B): sporcu ve maç bazında
alter table public.profiles add column if not exists squad text check (squad in ('A', 'B'));
grant update (squad) on public.profiles to authenticated;

alter table public.matches add column if not exists squad text check (squad in ('A', 'B'));
-- Maçta az oynayan / hiç oynamayanlar: antrenör işaretler, ertesi gün kompanse döngüsü uygulanır
alter table public.matches add column if not exists low_minutes uuid[] not null default '{}';

-- Aynı gün A ve B takımın ayrı maçı olabilir
drop index if exists public.matches_grup_tarih;
create unique index if not exists matches_grup_tarih2 on public.matches (team_group, coalesce(squad, ''), match_date) where athlete_id is null;

-- 2) Döngü bölmeleri: 'Tümü' temel plan, diğerleri yalnızca farklı alanları tutar
alter table public.cycle_days add column if not exists segment text not null default 'Tümü';
alter table public.cycle_days drop constraint if exists cycle_days_pkey;
alter table public.cycle_days add primary key (team_group, segment, md_label);

-- 3) Fitness programı
create table if not exists public.fit_plans (
  id bigserial primary key,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  title text not null default 'Fitness programı',
  weeks int not null default 16 check (weeks between 1 and 52),
  days jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  start_date date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists fit_plans_sporcu on public.fit_plans (athlete_id, active);
alter table public.fit_plans enable row level security;
drop policy if exists "fitness plan okuma" on public.fit_plans;
create policy "fitness plan okuma" on public.fit_plans for select using (athlete_id = auth.uid() or is_coach());
drop policy if exists "fitness plan antrenör" on public.fit_plans;
create policy "fitness plan antrenör" on public.fit_plans for all using (is_coach()) with check (is_coach());
grant select, insert, update, delete on public.fit_plans to authenticated;
grant usage, select on sequence public.fit_plans_id_seq to authenticated;

-- Haftalık kayıt: her egzersiz için ağırlık ve toplam tekrar; hacim = ağırlık × toplam tekrar
create table if not exists public.fit_logs (
  plan_id bigint not null references public.fit_plans(id) on delete cascade,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  week int not null,
  day_idx int not null,
  item_id text not null,
  weight numeric,
  total_reps int,
  updated_at timestamptz not null default now(),
  primary key (plan_id, week, day_idx, item_id)
);
alter table public.fit_logs enable row level security;
drop policy if exists "fitness kayıt okuma" on public.fit_logs;
create policy "fitness kayıt okuma" on public.fit_logs for select using (athlete_id = auth.uid() or is_coach());
drop policy if exists "fitness kayıt yazma" on public.fit_logs;
create policy "fitness kayıt yazma" on public.fit_logs for insert with check (
  (athlete_id = auth.uid() or is_coach()) and exists (select 1 from fit_plans p where p.id = plan_id and p.athlete_id = fit_logs.athlete_id));
drop policy if exists "fitness kayıt güncelleme" on public.fit_logs;
create policy "fitness kayıt güncelleme" on public.fit_logs for update
  using (athlete_id = auth.uid() or is_coach()) with check (athlete_id = auth.uid() or is_coach());
drop policy if exists "fitness kayıt silme" on public.fit_logs;
create policy "fitness kayıt silme" on public.fit_logs for delete using (athlete_id = auth.uid() or is_coach());
grant select, insert, update, delete on public.fit_logs to authenticated;
