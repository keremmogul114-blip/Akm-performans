-- Yeni Supabase projesinde migration'lardan ÖNCE bir kez çalıştırılır (geri-yukle.sh bunu kendisi yapar): varsayılan tablo ve fonksiyon izinlerini canlıyla aynı yapar.
-- Yapılmazsa oturumsuz kullanıcı yeni tablolarda gereğinden geniş izin alır. Staging bu adımla kuruldu.
alter default privileges for role postgres in schema public revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke all on functions from anon, authenticated, service_role;
alter default privileges for role postgres in schema public revoke select, insert, update, delete, truncate on tables from anon, authenticated;
alter default privileges for role postgres in schema public revoke select, insert, update, delete on tables from service_role;
