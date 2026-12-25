-- 0035 öncesine dönüş: bildirim servisinin tablo izinleri kaldırılır. Bildirimler yeniden durur; veri değişmez.
revoke select on public.profiles, public.messages, public.guardians, public.push_subscriptions, public.wellness,
  public.club_logs, public.cmj_checks, public.injuries, public.program_complete, public.train_sessions,
  public.packages, public.package_notices, public.appointments, public.payments from service_role;
revoke delete on public.push_subscriptions from service_role;
revoke insert on public.package_notices from service_role;
