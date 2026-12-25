# Testler

Testler yalnız yerel PostgreSQL kullanır; canlı veritabanına bağlanmaz. `tests/db/kur.sh` yerel olmayan adreste durur.

- `node tests/icerik.mjs`: 316 hareket, 326 EXOS hareketi, 67 ölçüm alanı ve video dosyaları yerinde mi.
- `tests/db/calistir.sh`: veritabanını migration dosyalarından kurar, rol ve yetki testlerini çalıştırır, 0034'ü geri alıp yeniden uygular.
- `tests/web/calistir.sh`: önce `dist` derlemesi ister. Her rolün sayfaları, bağlantı kopması, 401/500/503, çift gönderim, mesaj sırası ve sayfalama.

Gerekenler: `PGHOST`, `PGPORT`, `PGUSER` ortam değişkenleri, `playwright` ve `POSTGREST` (PostgREST 14.1 dosyasının yolu). Yayın hattı (`.github/workflows/web.yml`) hepsini kendisi kurar.

`supabase/geri/`: migration geri alma dosyaları.
