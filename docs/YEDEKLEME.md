# Yedekleme ve geri yükleme

## Supabase ücretsiz planının sınırları

- Otomatik günlük yedek yok; Pro plandan başlıyor. Ücretsiz planda indirilebilir hazır yedek de yok.
- Hiçbir planda veritabanı yedeği yüklenen dosyaları (profil fotoğraflarını) içermez.

Bu yüzden yedek dışarıda, ücretsiz GitHub Actions ile alınır. **Kurulum onay bekliyor; bugün otomatik yedek çalışmıyor.**

## Yedeğin içinde ne var

| İçerik | Var mı |
|---|---|
| Bütün tablolar | Evet |
| Hesaplar, e-postalar, şifre özetleri (kişiler aynı şifreyle girer) | Evet |
| Profil fotoğrafları | Evet (`SUPABASE_GIZLI` ile) |
| Şema, zamanlanmış görevler | Evet, bilgi için; asıl kaynak migration dosyaları |
| Açık oturumlar | Hayır, herkes bir kez yeniden giriş yapar |
| Supabase panel ayarları, fonksiyonların gizli değerleri (bildirim, yapay zekâ) | Hayır, elle girilir |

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
2. Yeni ve boş bir Supabase projesi aç. Ücretsiz planda en çok 2 etkin proje var; önce staging'i duraklat.
3. Yedeği indir ve aç:
   ```
   gpg --import ozel-anahtar.asc
   mkdir ac && gpg -d akm-yedek-TARIH.tar.gz.pgp | tar -C ac -xz
   ```
4. Yeni projede tabloların varsayılan izinlerini canlıdaki gibi yap (`docs/yeni-proje.sql`), sonra:
   ```
   HEDEF_URL='yeni projenin session pooler adresi' SUPABASE_URL=… SUPABASE_GIZLI=… tools/yedek/geri-yukle.sh --supabase ac
   ```
5. Şema karşılaştırması: `tests/db/parmak_izi.sql`. Satır sayıları: `ac/sayilar`.
6. Fonksiyonları (`supabase/functions`) ve gizli değerleri yeni projeye kur.
7. `src/lib/ortam.ts` içindeki canlı adresi ve açık anahtarı değiştir, testlerden geçir, onayla yayınla.
