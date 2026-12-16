-- 0013: Yoklama ve program şablonları

create table if not exists public.attendance (
  athlete_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  session text not null default 'Antrenman',
  status text not null check (status in ('geldi', 'gelmedi', 'sakat', 'izinli')),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (athlete_id, day, session)
);
alter table public.attendance enable row level security;
drop policy if exists yoklama_antrenor on public.attendance;
create policy yoklama_antrenor on public.attendance for all using (public.is_coach()) with check (public.is_coach());
drop policy if exists yoklama_okuma on public.attendance;
create policy yoklama_okuma on public.attendance for select using (athlete_id = auth.uid() or public.is_parent_of(athlete_id));
grant select, insert, update, delete on public.attendance to authenticated;

create table if not exists public.program_templates (
  id bigint generated always as identity primary key,
  name text not null,
  title text not null,
  focus text, place text, target_rpe smallint, note text,
  items jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.program_templates enable row level security;
drop policy if exists sablon_antrenor on public.program_templates;
create policy sablon_antrenor on public.program_templates for all using (public.is_coach()) with check (public.is_coach());
grant select, insert, update, delete on public.program_templates to authenticated;
