-- 0005: Sporcu ve antrenör profil fotoğrafı.
-- Supabase → SQL Editor'da bir kez çalıştır.
-- Fotoğraflar herkese açık DEĞİL (sporcuların çoğu 18 yaş altı): yalnızca giriş yapmış kişiler,
-- izin verilen fotoğrafları süreli bağlantıyla görür.

alter table profiles add column if not exists avatar_path text;
grant update (avatar_path) on profiles to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Klasör adı kullanıcının kimliği: avatars/<kullanıcı-id>/<dosya>.jpg
drop policy if exists "foto görme" on storage.objects;
drop policy if exists "foto yükleme" on storage.objects;
drop policy if exists "foto değiştirme" on storage.objects;
drop policy if exists "foto silme" on storage.objects;

-- Kendi fotoğrafını herkes, sporcu fotoğraflarını antrenör, antrenör fotoğraflarını giriş yapmış herkes görür.
create policy "foto görme" on storage.objects for select to authenticated using (
  bucket_id = 'avatars' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_coach()
    or exists (select 1 from public.profiles p where p.id::text = (storage.foldername(name))[1] and p.role = 'antrenor')
  )
);
-- Herkes kendi fotoğrafını, antrenör ayrıca sporcularının fotoğrafını yükleyip değiştirebilir.
create policy "foto yükleme" on storage.objects for insert to authenticated with check (
  bucket_id = 'avatars' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_coach())
);
create policy "foto değiştirme" on storage.objects for update to authenticated using (
  bucket_id = 'avatars' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_coach())
);
create policy "foto silme" on storage.objects for delete to authenticated using (
  bucket_id = 'avatars' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_coach())
);
