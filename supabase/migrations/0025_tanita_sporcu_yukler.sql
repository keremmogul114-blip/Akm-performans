-- Sporcu kendi Tanita raporunu yükler (GPS'te olduğu gibi). Yalnız kendi satırlarını yazar / siler; başkasınınkine dokunamaz.
drop policy if exists "tanita sporcu" on public.body_comp;
create policy "tanita sporcu" on public.body_comp for all
  using (athlete_id = auth.uid())
  with check (athlete_id = auth.uid() and entered_by = auth.uid());
