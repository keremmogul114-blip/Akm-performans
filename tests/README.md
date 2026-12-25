# Testler

Testler yerel PostgreSQL kullanır, canlı veritabanına bağlanmaz. Yalnız `staging.mjs` ağdaki staging projesine gider. `tests/db/kur.sh` yerel olmayan adreste durur.

- `node tests/icerik.mjs`: 316 hareket, 326 EXOS hareketi, 67 ölçüm alanı ve video dosyaları yerinde mi.
- `tests/db/calistir.sh`: veritabanını migration dosyalarından kurar, rol ve yetki testlerini çalıştırır, 0034'ü geri alıp yeniden uygular.
- `node --test tests/birim/*.test.mjs`: hesaplar, kuyruk kararları, yedek saklama kuralı.
- `node tests/db/migration-denetle.mjs`: migration sırası, uygulanmış dosyanın değişmediği, yeni dosyada zorunlu bilgiler.
- `tests/db/yedek.sh`: yedekle, şifrele, aç, geri yükle, satır satır karşılaştır.
- `tests/yayin.sh`: yayın ve geri dönüş betiği, geçici bir depoda.
- `node tests/web/staging.mjs`: test derlemesi gerçek staging projesinde (`dist-staging` ister).
- `tests/web/calistir.sh`: önce `dist` derlemesi ister. Her rolün sayfaları, bağlantı kopması, 401/500/503, çift gönderim, mesaj sırası ve sayfalama.

Gerekenler: `PGHOST`, `PGPORT`, `PGUSER` ortam değişkenleri, `playwright` ve `POSTGREST` (PostgREST 14.1 dosyasının yolu). Yayın hattı (`.github/workflows/web.yml`) hepsini kendisi kurar.

`supabase/geri/`: migration geri alma dosyaları.

Eski betikler: `tests/ESKI_BETIKLER.md`. Ortamlar ve yayın: `docs/ORTAMLAR_VE_YAYIN.md`.
