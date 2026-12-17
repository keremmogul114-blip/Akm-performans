-- "Genel üye" grubu kalktı: bireysel üyeler Atlet ve Sedanter olarak ikiye ayrıldı.
-- Mevcut genel üyeler Atlet'e taşınır (antrenör gerekirse sporcu sayfasından Sedanter yapar).
update public.profiles set team_group = null where team_group = 'Genel üye' and role <> 'sporcu';
update public.profiles set team_group = 'Atlet' where team_group = 'Genel üye';
update public.programs set team_group = 'Atlet' where team_group = 'Genel üye';
update public.cycle_days set team_group = 'Atlet' where team_group = 'Genel üye';
update public.messages set team_group = 'Atlet' where team_group = 'Genel üye';
update public.matches set team_group = 'Atlet' where team_group = 'Genel üye';
update public.gps_documents set team_group = 'Atlet' where team_group = 'Genel üye';
