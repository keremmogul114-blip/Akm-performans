-- 0034 öncesine dönüş. DİKKAT: randevu fonksiyonlarının eski hali oturumsuz çağrıya karşı zayıftı;
-- bu yüzden eski gövde geri gelse bile oturumsuz (anon) çağrı izni kapalı bırakılır.
-- Uygulama insert_once bulunamazsa kayıtları kendiliğinden eski yolla yazar.
begin;
create or replace function public.book_slot(slot bigint, target uuid) returns bigint
language plpgsql security definer set search_path = public as $$
declare s availability_slots; pkg bigint; aid bigint;
begin
  if not (target = auth.uid() or is_parent_of(target)) then raise exception 'Yetki yok'; end if;
  if exists (select 1 from profiles where id = target and (role <> 'sporcu' or approved_at is null)) then raise exception 'Hesap onaylı değil'; end if;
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
grant execute on function public.book_slot(bigint, uuid) to authenticated;

-- Randevu iptal: en geç 24 saat önce; saat yeniden boşa çıkar
create or replace function public.cancel_booking(appt bigint) returns void
language plpgsql security definer set search_path = public as $$
declare a appointments;
begin
  select * into a from appointments where id = appt for update;
  if not found then raise exception 'Randevu bulunamadı'; end if;
  if not (a.athlete_id = auth.uid() or is_parent_of(a.athlete_id)) then raise exception 'Yetki yok'; end if;
  if a.status <> 'planli' then raise exception 'Randevu planlı değil'; end if;
  if a.starts_at < now() + interval '24 hours' then raise exception 'İptal en geç 24 saat önce yapılabilir'; end if;
  update appointments set status = 'iptal' where id = appt;
  update availability_slots set appointment_id = null where appointment_id = appt;
end $$;
grant execute on function public.cancel_booking(bigint) to authenticated;
revoke execute on function public.book_slot(bigint, uuid) from public, anon;
revoke execute on function public.cancel_booking(bigint) from public, anon;
drop function if exists public.insert_once(uuid, text, jsonb);
drop table if exists public.client_ops; -- yalnız işlem numaraları; sporcu verisi içermez
commit;
