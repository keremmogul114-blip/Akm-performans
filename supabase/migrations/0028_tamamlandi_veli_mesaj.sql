-- 0028: (1) Salon programında egzersiz bazında "Tamamlandı" işareti; (2) veli ↔ antrenör mesaj kanalı.
-- Veli kanalı ayrı tutulur: mesajda parent_id dolu ise o yazışmayı yalnız o veli ve antrenör görür; sporcu görmez.

-- (1) Tamamlandı işareti: sporcunun girdiği ağırlık/tekrardan bağımsız, ayrı alan
alter table public.fit_logs add column if not exists done boolean not null default false;

-- (2) Veli kanalı
alter table public.messages add column if not exists parent_id uuid references public.profiles(id) on delete cascade;
create index if not exists messages_veli on public.messages (parent_id, created_at) where parent_id is not null;

-- Okuma: antrenör hepsi; sporcu kendi yazışması (veli kanalı hariç); veli yalnız kendi kanalı (kendi çocuğu); duyurular eskisi gibi
drop policy if exists "mesaj okuma" on public.messages;
create policy "mesaj okuma" on public.messages for select using (
  is_coach()
  or (athlete_id = auth.uid() and parent_id is null)
  or (parent_id = auth.uid() and is_parent_of(athlete_id))
  or (athlete_id is null and parent_id is null and ((team_group = my_group()) or ((team_group = 'Herkes') and is_approved())))
);

-- Yazma: antrenör; sporcu kendi yazışmasına; veli yalnız kendi çocuğu için kendi kanalına (duyuru/hatırlatma yazamaz)
drop policy if exists "mesaj yazma" on public.messages;
create policy "mesaj yazma" on public.messages for insert with check (
  sender_id = auth.uid() and (
    is_coach()
    or (athlete_id = auth.uid() and parent_id is null and team_group is null and kind = 'mesaj')
    or (parent_id = auth.uid() and is_parent_of(athlete_id) and team_group is null and kind = 'mesaj')
  )
);
