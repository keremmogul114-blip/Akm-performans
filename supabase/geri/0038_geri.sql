-- 0038 öncesine dönüş: görünüm, fonksiyonlar ve tetikleyiciler kalkar. Önce uygulamanın önceki sürümü yayınlanmalı (yeni sürüm training_loads okur).
-- Antrenörün düzeltmeleri kaybolmasın diye load_edits tablosu ve kind sütunları yerinde bırakılır; önceki sürüm bunları kullanmaz.
drop trigger if exists yuk_gecmisi on public.club_logs;
drop trigger if exists yuk_gecmisi on public.program_complete;
drop trigger if exists yuk_gecmisi on public.train_sessions;
drop trigger if exists yuk_gecmisi on public.fit_sessions;
drop function if exists public.load_correct(text, text, int, int, text);
drop function if exists public.load_same(text, text, text, text, boolean);
drop function if exists public.load_edit_log();
drop view if exists public.training_loads;
revoke select on public.programs, public.fit_logs, public.fit_plans from service_role;
