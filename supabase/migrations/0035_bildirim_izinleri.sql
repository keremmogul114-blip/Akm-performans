-- 0035: Bildirim servisinin okuma izinleri
-- Değişen: bildirim servisi (push) sunucu anahtarıyla (service_role) çalışır ama tabloları okuma izni yoktu; mesaj, günlük hatırlatma ve paket bildirimleri sessizce gitmiyordu. Yalnız servisin kullandığı tablo ve işlemler açılır.
-- Etkilenen: 14 tabloda service_role izni; sporcu, veli ve antrenör yetkileri değişmez
-- Veri kaybı riski: yok
-- Geri alma: supabase/geri/0035_geri.sql
grant select on public.profiles, public.messages, public.guardians, public.push_subscriptions, public.wellness,
  public.club_logs, public.cmj_checks, public.injuries, public.program_complete, public.train_sessions,
  public.packages, public.package_notices, public.appointments, public.payments to service_role;
grant delete on public.push_subscriptions to service_role;  -- süresi bitmiş cihaz aboneliği silinir
grant insert on public.package_notices to service_role;     -- aynı paket uyarısı iki kez gitmesin
