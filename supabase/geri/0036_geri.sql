-- 0036 öncesine dönüş: hatırlatma durur. Sporcuların yazdığı zorluklar silinmesin diye fit_sessions tablosu yerinde bırakılır.
select cron.unschedule('zorluk-hatirlatma') where exists (select 1 from cron.job where jobname = 'zorluk-hatirlatma');
drop function if exists public.rpe_hatirlat();
