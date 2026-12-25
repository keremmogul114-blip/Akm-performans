-- 0034: Faz 1A. Randevu fonksiyonlarında kesin yetki denetimi + yarım kalan kayıtların iki kez yazılmaması.
-- Var olan tablolara ve verilere dokunmaz; yalnız iki fonksiyonu yeniler, bir tablo ve bir fonksiyon ekler.
-- Geri alma: supabase/geri/0034_geri.sql · Tekrar çalıştırmak güvenli.

-- 1) Randevu al
-- Eski denetim "not (target = auth.uid() or …)" oturum yokken NULL veriyor ve engel çalışmıyordu.
create or replace function public.book_slot(slot bigint, target uuid) returns bigint
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); s availability_slots; pkg bigint; aid bigint;
begin
  if me is null or target is null then raise exception 'Yetki yok' using errcode = '42501'; end if;
  if not coalesce((target = me and my_role() = 'sporcu') or (my_role() = 'veli' and is_parent_of(target)), false) then
    raise exception 'Yetki yok' using errcode = '42501'; end if;
  if not exists (select 1 from profiles where id = target and role = 'sporcu' and approved_at is not null) then raise exception 'Hesap onaylı değil'; end if;
  select * into s from availability_slots where id = slot for update;
  if not found then raise exception 'Saat bulunamadı'; end if;
  if s.appointment_id is not null then raise exception 'Bu saat dolu'; end if;
  if s.starts_at < now() + interval '1 hour' then raise exception 'Bu saat geçti'; end if;
  if (select count(*) from appointments where athlete_id = target and status = 'planli' and starts_at > now()) >= 3 then
    raise exception 'En çok 3 ileri tarihli randevu alınabilir'; end if;
  select id into pkg from packages where athlete_id = target and (ends_on is null or ends_on >= current_date)
    order by starts_on desc, id desc limit 1;
  insert into appointments (athlete_id, package_id, starts_at, minutes, note)
    values (target, pkg, s.starts_at, s.minutes, 'Online randevu') returning id into aid;
  update availability_slots set appointment_id = aid where id = slot;
  return aid;
end $$;

-- 2) Randevu iptal: başkasının randevusu ile olmayan randevu aynı cevabı verir (numara denenerek bilgi alınamaz)
create or replace function public.cancel_booking(appt bigint) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); a appointments;
begin
  if me is null then raise exception 'Yetki yok' using errcode = '42501'; end if;
  select * into a from appointments where id = appt for update;
  if not found or not coalesce((a.athlete_id = me and my_role() = 'sporcu') or (my_role() = 'veli' and is_parent_of(a.athlete_id)), false) then
    raise exception 'Yetki yok' using errcode = '42501'; end if;
  if a.status <> 'planli' then raise exception 'Randevu planlı değil'; end if;
  if a.starts_at < now() + interval '24 hours' then raise exception 'İptal en geç 24 saat önce yapılabilir'; end if;
  update appointments set status = 'iptal' where id = appt;
  update availability_slots set appointment_id = null where appointment_id = appt;
end $$;

revoke execute on function public.book_slot(bigint, uuid) from public, anon;
revoke execute on function public.cancel_booking(bigint) from public, anon;
grant execute on function public.book_slot(bigint, uuid) to authenticated;
grant execute on function public.cancel_booking(bigint) to authenticated;
-- Canlıda zaten kapalıydı; migration dosyaları da aynı sonucu versin
revoke execute on function public.delete_account(uuid) from public, anon;

-- 3) Aynı kaydın iki kez yazılmaması
-- Cihaz her yeni kayda bir işlem numarası verir. Bağlantı cevap gelmeden koparsa kayıt aynı numarayla yeniden gönderilir;
-- numara daha önce yazıldıysa hiçbir şey eklenmez.
create table if not exists public.client_ops (
  op uuid primary key,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  at timestamptz not null default now()
);
create index if not exists client_ops_user on public.client_ops (user_id);
alter table public.client_ops enable row level security;
drop policy if exists "işlem kendi ekler" on public.client_ops;
create policy "işlem kendi ekler" on public.client_ops for insert to authenticated with check (user_id = (select auth.uid()));
grant insert on public.client_ops to authenticated;

-- SECURITY INVOKER: satırlar çağıran kişinin kendi izinleri ve erişim kurallarıyla yazılır; ek yetki vermez.
-- İşlem numarası ile satırlar aynı anda yazılır: satırlar reddedilirse numara da yazılmamış olur.
create or replace function public.insert_once(p_op uuid, p_table text, p_rows jsonb) returns boolean
language plpgsql security invoker set search_path = public as $$
declare cols text;
begin
  if auth.uid() is null then raise exception 'Yetki yok' using errcode = '42501'; end if;
  if p_op is null or jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) = 0 then
    raise exception 'Geçersiz kayıt' using errcode = '22023'; end if;
  if p_table = 'client_ops' or not exists (select 1 from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and c.relname = p_table) then
    raise exception 'Bilinmeyen tablo' using errcode = '42P01'; end if;
  insert into client_ops (op) values (p_op) on conflict do nothing;
  if not found then return false; end if; -- daha önce yazılmış
  select string_agg(quote_ident(k), ', ' order by k) into cols
    from (select distinct jsonb_object_keys(r) k from jsonb_array_elements(p_rows) r) x;
  if cols is null then raise exception 'Geçersiz kayıt' using errcode = '22023'; end if;
  execute format('insert into public.%I (%s) select %s from jsonb_populate_recordset(null::public.%I, $1)', p_table, cols, cols, p_table) using p_rows;
  return true;
end $$;
revoke execute on function public.insert_once(uuid, text, jsonb) from public, anon;
grant execute on function public.insert_once(uuid, text, jsonb) to authenticated;
