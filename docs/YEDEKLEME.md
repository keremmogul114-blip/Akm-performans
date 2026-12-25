# Yedekleme ve geri yükleme

## Supabase ücretsiz planının sınırları

- Otomatik günlük yedek yok; Pro plandan başlıyor. Ücretsiz planda indirilebilir hazır yedek de yok.
- Hiçbir planda veritabanı yedeği yüklenen dosyaları (profil fotoğraflarını) içermez.

Bu yüzden yedek dışarıda, ücretsiz GitHub Actions ile alınır. Gizli `akm-yedek` deposunda 25.12.2026'da kuruldu; her gece 02:43'e (İstanbul) zamanlı. GitHub yoğun saatlerde geç başlatabilir.

## Yedeğin içinde ne var

| İçerik | Var mı |
|---|---|
| Bütün tablolar | Evet |
| Hesaplar, e-postalar, şifre özetleri (kişiler aynı şifreyle girer) | Evet |
| Profil fotoğrafları | Evet (`SUPABASE_GIZLI` ile) |
| Şema, zamanlanmış görevler | Evet, bilgi için; asıl kaynak migration dosyaları |
| Açık oturumlar | Hayır, herkes bir kez yeniden giriş yapar |
| Supabase panel ayarları, fonksiyonların ve bildirimlerin gizli değerleri | **Hayır**, elle girilir (aşağıda 6 ve 7. adım) |

Yedek alındığı anda boş bir veritabanına geri yüklenip satır sayıları karşılaştırılır. Tutmazsa yedek kaydedilmez ve uyarı açılır. Dosya açık anahtarla şifrelenir; yalnız sende olan özel anahtar açar. **Özel anahtar kaybolursa yedekler açılamaz**; iki ayrı yerde sakla.

Saklama: son 7 gün, son 4 hafta, son 6 ay. Uyarı: başarısız yedekte depoda "Yedek alınamadı" konusu açılır, GitHub e-posta gönderir. Akış hiç başlamazsa uyarı gelmez; ayda bir son yedeğin tarihine bak.

## Kurulum (bir kez)

1. **Gizli (private)** bir depo aç. Kod deposu herkese açık olduğu için yedek orada tutulmaz; akış herkese açık depoda çalışmayı reddeder.
2. `tools/yedek/is-akisi.yml` dosyasını o depoda `.github/workflows/yedek.yml` olarak koy.
3. Settings → Secrets → Actions:
   - `DB_URL`: Supabase → Connect → **Session pooler** adresi, veritabanı şifresiyle.
   - `SUPABASE_URL`: projenin adresi.
   - `SUPABASE_GIZLI`: Supabase → API Keys → secret key.
4. Actions → Günlük yedek → Run workflow. İlk yedeğin "geri yükleme denemesi: tuttu" yazdığını gör.

Bu üç değer canlı veritabanına tam erişim verir. Yalnız GitHub'ın gizli değer kutusuna yazılır; sohbete, koda ya da e-postaya yazılmaz.

## Canlıya geri yükleme (gerçek bir kayıpta)

Var olan canlı projenin üstüne yazılmaz: betik canlı adresi ve içinde kullanıcı olan veritabanını reddeder.

1. Yeni kayıt girişini durdur, canlıyı silme. Mümkünse o andaki halin de yedeğini al.
2. Yeni ve boş bir Supabase projesi aç (bölge: eu-west-1, PostgreSQL 17). Ücretsiz planda en çok 2 etkin proje var; önce staging'i duraklat.
3. Yedeği indir ve aç:
   ```
   gpg --import ozel-anahtar.asc
   mkdir ac && gpg -d akm-yedek-TARIH.tar.gz.pgp | tar -C ac -xz
   ```
4. Geri yükle. Betik varsayılan izinleri daraltır, şemayı kurar, verileri ve fotoğrafları yükler, sahipsiz satır arar:
   ```
   HEDEF_URL='yeni projenin session pooler adresi' SUPABASE_URL=… SUPABASE_GIZLI=… tools/yedek/geri-yukle.sh --supabase ac
   ```
   PostgreSQL 17 istemcisi gerekir (`pg_restore --version`); 16, yedeği açamayabilir.
5. Doğrula. Her hesabın girişini, rolleri, yetkileri, satır sayılarını ve fotoğrafları uygulamanın kullandığı yoldan sınar; bir ✗ varsa uygulamayı bu projeye geçirme:
   ```
   SUPABASE_URL=… SUPABASE_GIZLI=… ACIK_ANAHTAR=… node tools/yedek/dogrula.mjs ac
   ```
6. **Giriş ayarı:** Authentication → Sign In / Providers → Email → "Confirm email" **kapalı** olmalı. Yeni projede açık gelir; kapatılmazsa yeni kaydolanlar giriş yapamaz.
7. **Fonksiyonlar ve bildirimler.** Yapılmazsa uygulama çalışır, ama bildirimler **hata vermeden** durur:
   - `supabase/functions` içindeki `push`, `sporcu-ekle` ve `ai-rapor` kurulur; üçünde de "Verify JWT" kapalıdır, yetkiyi kendileri denetler.
   - Edge Functions → Secrets: `HOOK_SECRET` (yeni, uzun ve rastgele bir değer), `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`, isteğe bağlı `ANTHROPIC_API_KEY`.
   - SQL Editor: `select vault.create_secret('<HOOK_SECRET ile aynı değer>', 'hook_secret');`
   - Supabase, kayıtlı gizli değerleri sonradan göstermez. `VAPID_PRIVATE_KEY` başka yerde saklı değilse yeni bir çift üretilir, açık olanı `src/lib/push.ts` içine yazılır ve herkes bildirimi bir kez yeniden açar.
8. `src/lib/ortam.ts` içindeki canlı adresi ve açık anahtarı değiştir, testlerden geçir, onayla yayınla. Akm-yedek deposundaki üç gizli değeri de yeni projeye göre güncelle.

## Provalar

| Tarih | Ne denendi | Sonuç |
|---|---|---|
| 25.12.2026 | Gerçek yedek, yalıtılmış ve boş bir yerel Supabase sunucusuna (Docker, PostgreSQL 17.12) | 13 hesap, 59 tablo canlıyla satır satır aynı; şema, kurallar ve izinler aynı; 5/5 fotoğraf bayt bayt aynı; 13/13 giriş; kopya sonra silindi |

`tests/db/tam-prova.sh` aynı turu uydurma kişilerle yapar: kur, yedekle, sunucuyu sil, geri yükle, eski şifreyle gir. GitHub'da "Geri yükleme provası" adıyla her pazartesi ve yedek araçları ya da migration değişince çalışır.

Supabase'in bulutunda yeni açılan bir projeye geri yükleme henüz denenmedi.
