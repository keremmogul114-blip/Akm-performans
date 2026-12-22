-- 0029: (1) Salon programında set bazlı kayıt; (2) salon programı şablonları. Yalnız ekleme yapar, mevcut veri değişmez.

-- (1) Her set: [{ "r": tekrar|null, "w": kg|null, "d": tamamlandı }]. Eski kayıtlarda boş kalır; toplam tekrar ve ağırlık alanları korunur.
alter table public.fit_logs add column if not exists sets jsonb;
alter table public.fit_logs drop constraint if exists fit_logs_sets_dizi;
alter table public.fit_logs add constraint fit_logs_sets_dizi check (sets is null or (jsonb_typeof(sets) = 'array' and jsonb_array_length(sets) <= 20));

-- (2) Kayıtlı salon şablonları: yalnız antrenör görür ve yazar
create table if not exists public.fit_templates (
  id bigserial primary key,
  name text not null check (length(trim(name)) between 1 and 120),
  weeks int not null default 4 check (weeks between 1 and 52),
  days jsonb not null default '[]'::jsonb,
  created_by uuid default auth.uid() references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
alter table public.fit_templates enable row level security;
drop policy if exists "salon sablon antrenor" on public.fit_templates;
create policy "salon sablon antrenor" on public.fit_templates for all using (is_coach()) with check (is_coach());
revoke all on public.fit_templates from anon;
grant select, insert, update, delete on public.fit_templates to authenticated;
grant usage, select on sequence public.fit_templates_id_seq to authenticated;
