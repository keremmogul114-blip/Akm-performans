-- 0030: Koç akışı. Yalnız ekleme yapar; mevcut kayıtlar ve sakatlık durumu değişmez.

-- (1) "Değerlendirildi" işareti: ağrı / sakatlık bildirimi ya da kulüp raporu. Yalnız antrenör görür ve yazar.
create table if not exists public.coach_reviews (
  kind text not null check (kind in ('injury', 'club')),
  ref_id bigint not null,
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  reviewed_at timestamptz not null default now(),
  primary key (kind, ref_id)
);
create index if not exists coach_reviews_sporcu on public.coach_reviews (athlete_id);

-- (2) Antrenörün sporcu hakkındaki özel notu. Sporcu ve veli görmez.
create table if not exists public.coach_notes (
  athlete_id uuid primary key references public.profiles(id) on delete cascade,
  note text not null default '' check (char_length(note) <= 2000),
  updated_at timestamptz not null default now()
);

alter table public.coach_reviews enable row level security;
alter table public.coach_notes enable row level security;
drop policy if exists "koc isaret" on public.coach_reviews;
create policy "koc isaret" on public.coach_reviews for all using (is_coach()) with check (is_coach());
drop policy if exists "koc not" on public.coach_notes;
create policy "koc not" on public.coach_notes for all using (is_coach()) with check (is_coach());
revoke all on public.coach_reviews, public.coach_notes from anon;
grant select, insert, update, delete on public.coach_reviews, public.coach_notes to authenticated;

-- (3) Veli kaydında doğum yılı da saklanır (0023 ile aynı işlev, tek fark birth_year satırı)
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
declare veli boolean := m->>'role' = 'veli';
begin
  insert into profiles (id, role, full_name, team_group, team_name, position, birth_year, sex, kvkk_consent_at, parent_consent_at, approved_at)
  values (
    new.id,
    case when veli then 'veli' else 'sporcu' end,
    coalesce(m->>'full_name', ''),
    case when veli then null else nullif(m->>'team_group', '') end,
    case when veli then null else left(nullif(trim(m->>'team_name'), ''), 60) end,
    case when veli then null else nullif(m->>'position', '') end,
    nullif(m->>'birth_year', '')::int,
    case when veli then null else nullif(m->>'sex', '') end,
    case when (m->>'kvkk_consent')::boolean then now() end,
    case when (m->>'parent_consent')::boolean then now() end,
    case when veli then now() end
  );
  return new;
end $$;
