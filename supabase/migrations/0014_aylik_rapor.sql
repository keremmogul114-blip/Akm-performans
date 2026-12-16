-- Ayın 1'i 09:07 (İstanbul): velilere ve sporculara geçen ayın gelişim raporu bildirimi
select cron.unschedule('aylik-rapor') where exists (select 1 from cron.job where jobname = 'aylik-rapor');
select cron.schedule('aylik-rapor', '7 6 1 * *', $$select public.call_push('{"type":"monthly"}'::jsonb)$$);
