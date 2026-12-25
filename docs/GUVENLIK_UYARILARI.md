# Güvenlik uyarılarının değerlendirmesi (25.12.2026)

## Supabase

| Uyarı | Gerçek risk | Karar |
|---|---|---|
| Sızmış şifre koruması kapalı | Orta: başka sitede çalınmış şifreyle giriş denenebilir | Özellik yalnız Pro planda. Ücretsiz planda yapılabilecek: en az şifre uzunluğunu 8+ yapmak (panel ayarı, onay bekliyor) |
| Oturumsuz çağrılabilen 15 fonksiyon | Düşük: 7'si tetikleyici, doğrudan çağrılamaz; 8'i yalnız "sen kimsin / bu senin mi" sorusuna cevap verir, oturumsuz kişiye boş ya da hayır döner (`train_session_of_block` yalnız rastgele üretilmiş bir numarayı başka bir numaraya çevirir) | Erişim kuralları bu fonksiyonları kullanıyor. Şimdi değiştirilmedi |
| Oturum açanın çağırabildiği 25 fonksiyon | Düşük: onaylama, silme, şifre, randevu fonksiyonları yetkiyi kendi içinde denetler; 175 yetki testiyle sınanıyor | Bilerek böyle |
| `valid_metrics` arama yolu sabit değil | Çok düşük: yetki yükseltmeyen, yalnız biçim denetleyen fonksiyon | Sonraki migration'a eklenebilir |
| `pg_net` public şemasında | Düşük | Taşımak bildirimleri bozabilir, dokunulmadı |
| `parent_code_attempts` kuralsız | Yok: kural olmaması kimsenin okuyamaması demek, bilerek böyle | Değişiklik gerekmez |

## Paketler

11 uyarıdan 7'si kaldı. Kritik açık yok; kritik açık çıkarsa yayın durur (`tools/paket-denetle.mjs`).

| Paket | Risk | Yapılan | Uyum ve etki | Geri alma |
|---|---|---|---|---|
| pdfjs-dist (yüksek) | **Gerçek**: hazırlanmış kötü bir PDF, Tanita raporu diye yüklenirse uygulama içinde kod çalıştırabilirdi | 6.5.438'e güncellendi | Uydurma PDF ile ekran testi ve gerçek bir raporla yerel deneme aynı değerleri verdi | `package.json` ve `public/pdfjs` eski sürüme alınır |
| read-excel-file, write-excel-file | Düşük: dolaylı paket | Güncellendi | Derleme ve tür denetimi geçti | `package.json` |
| css-select, css-what, domutils, react-native-svg | Kullanıcıya ulaşmıyor: sorunlu kod uygulama paketinde yok | Dokunulmadı | Önerilen "düzeltme" react-native-svg'yi 10'a düşürüyor, ekranları bozar | – |
| minimatch, @expo/fingerprint, expo | Yalnız derleme aracı | Dokunulmadı | Önerilen "düzeltme" Expo'yu 52'ye düşürüyor | – |
