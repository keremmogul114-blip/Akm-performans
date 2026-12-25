# Ortamlar ve yayın

| | Geliştirme | Staging (test) | Canlı |
|---|---|---|---|
| Adres | bilgisayarda `npm run web` | …/Akm-performans/staging/ | …/Akm-performans/ |
| Veritabanı | staging projesi | `Akm-staging` (syrch…) | `Akm-performans` (dnorm…) |
| Veri | uydurma | uydurma | gerçek |
| Görünüm | "TEST SÜRÜMÜ" şeridi | "TEST SÜRÜMÜ" şeridi | şerit yok |

## Karışmayı önleyen önlemler

- Adres ve anahtar tek dosyada seçilir: `src/lib/ortam.ts`. Ortam yazılmamışsa **staging** seçilir; canlı yalnız `EXPO_PUBLIC_ORTAM=production` ile bağlanır.
- `tools/ortam-denetle.mjs` derlenmiş dosyalara bakar. Diğer ortamın adresi ya da gizli anahtar bulunursa derleme reddedilir.
- Cihaz hafızası, bekleyen kayıtlar ve önbellek ayrı adlarla tutulur (`test:` ön eki); aynı tarayıcıda iki sürüm birbirini görmez.
- Staging'de bildirim ve yapay zekâ fonksiyonları kurulu değildir, dışarı mesaj gitmez. Staging'deki `call_push` yalnız staging adresini çağırır; `hook_secret` de tanımlı olmadığından hiç istek atmaz. `0010` dosyasındaki `call_push` canlı adresi içerir: staging yeniden kurulursa adres staging projesine çevrilmeli, canlının `hook_secret` değeri staging'e konmamalı.
- Staging'e gerçek kişi verisi konmaz. Canlı yedek staging'e yüklenmez.

## Test kullanıcıları (staging)

`antrenor@test.local`, `sporcu1@test.local`, `sporcu2@test.local`, `bekleyen@test.local` (onaysız), `veli1@test.local`, `veli2@test.local`. Şifre depoda yazmaz; GitHub'da `STAGING_SIFRE` adlı gizli değerdir. Tanımlı değilse 8. adım kalır ve yayınlanacak derleme oluşmaz.

Ücretsiz staging projesi uzun süre kullanılmazsa Supabase tarafından duraklatılır. O zaman 8. adım kalır; Supabase panelinden "Restore" ile açılır.

## Yayın sırası

1. Değişiklik ayrı bir dala gönderilir (`faz-…`). "Test ve staging" akışı çalışır: bağımlılıklar → TypeScript → lint → birim → migration, yedek, yayın betiği → rol ve yetki → iki ayrı derleme → ekran akışları → staging doğrulaması.
2. `main` dalına alınınca aynı testler yeniden çalışır; hepsi geçerse yalnız test sürümü yayınlanır. **Canlı değişmez.**
3. Test sürümü telefonda denenir.
4. Canlı: GitHub → Actions → **Canlıya yayınla** → Run workflow → onay kutusuna `CANLI` yaz. Testi geçen derlemenin aynısı çıkar, yeniden derlenmez.

Bir adım kalırsa sonrası çalışmaz ve yayınlanacak derleme oluşmaz.

## Geri dönüş

Actions → **Canlıya yayınla** → `önceki sürüme dön` → `CANLI`. Bir önceki sürüm geri gelir. Daha eskisi için sürüm numarası (commit) yazılır. Bu işlem veritabanını geri almaz: migration geri alma için `docs/MIGRATION_KAYDI.md`.

## İsteğe bağlı ikinci onay

GitHub → Settings → Environments → `production` → Required reviewers. Açılırsa `CANLI` yazmaya ek olarak GitHub da onay ister.
