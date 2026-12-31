-- 0037: Takım adı kaydedilebilir, uyku süresi yuvarlanmaz
-- Değişen: profiles.team_name için eksik güncelleme izni verildi (kimin hangi profili değiştireceği aynı kuralla sınırlı); wellness.sleep_hours tek basamağa yuvarlamadan, yazıldığı gibi saklanır
-- Etkilenen: profiles sütun izni, wellness.sleep_hours sütun türü. Eski kayıtların değeri değişmez (önceden yuvarlananlar geri gelmez)
-- Veri kaybı riski: yok
-- Geri alma: supabase/geri/0037_geri.sql
grant update (team_name) on public.profiles to authenticated;
alter table public.wellness alter column sleep_hours type numeric;
