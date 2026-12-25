-- 0035: Bildirim servisi (push) sunucu anahtarıyla (service_role) çalışır ama tabloları okuma izni yoktu;
-- bu yüzden mesaj, günlük hatırlatma ve paket bildirimleri sessizce gönderilmiyordu.
-- Yalnız servisin kullandığı tablolar ve işlemler açılır. Sporcu, veli ve antrenör yetkileri değişmez.
grant select on public.profiles, public.messages, public.guardians, public.push_subscriptions, public.wellness,
  public.club_logs, public.cmj_checks, public.injuries, public.program_complete, public.train_sessions,
  public.packages, public.package_notices, public.appointments, public.payments to service_role;
grant delete on public.push_subscriptions to service_role;  -- süresi bitmiş cihaz aboneliği silinir
grant insert on public.package_notices to service_role;     -- aynı paket uyarısı iki kez gitmesin
