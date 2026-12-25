# Eski ekran betikleri (t2–t70)

Bunlar her özellik eklenirken bir kez yazılmış deneme betikleriydi. Depoda hiç yer almadılar. Bellekte sahte bir sunucu kullanırlar: yetki kurallarını denemezler, çoğu geç/kal sonucu vermez, yalnız ekran görüntüsü alıp yazı basar. Faz 0'da 80 betiğin 33'ü geçti, 47'si ekranlar değiştiği için eskimişti.

Karar: eskiler onarılmadı. Hâlâ geçerli olan akışlar gerçek PostgreSQL ve gerçek yetki kurallarıyla yeniden yazıldı. Aşağıdaki tablo betiklerin tümünü kapsar.

| Betik | Konu | Karşılığı |
|---|---|---|
| t2, t47 | Giriş, kayıt | `akis` giriş; `staging.mjs` gerçek giriş |
| t10, t11 | İnternetsiz kayıt, çıkış | `kuyruk` 33 test |
| t9 | Randevu | `akis` randevu; yetki testleri |
| t15, t15b | Sakatlık bildirme | `akis` sakatlık |
| t19, t20, t21 | Tanita raporu | `akis` Tanita; birim testleri |
| t43, t51 | Veli ve sporcu mesajı | `mesaj` 16 test; `akis` veli mesajı |
| t44, t5, t6 | Test sonucu girişi | `akis` test girişi |
| t45, t48, t49 | Veli davet kodu | `akis` veli kodu; yetki testleri |
| t22, t34, t38, t42 | Program oluşturma ve taslak | `akis` program |
| t60, t24, t25 | Sporcunun salon programı, set, video | `akis` salon |
| t64 | Kayıt onayı | `akis` onay; yetki testleri |
| t14, t37, t39–t41, t46, t52, t53, t62 | Sayfalar her rolde açılıyor mu | `roller` 66 test |
| t24–t33, t63 | EXOS hareketleri listede mi | `icerik.mjs` 326 hareketi tek tek sayar |
| t62, t63, t68, t69, t70 | Son regresyon betikleri | 25.12.2026 tarihinde bu dalda elle çalıştırıldı, geçti (t68 için sahte sunucuya yeni `insert_once` çağrısı eklendi) |

## Gereksiz bulunanlar

| Betik | Neden |
|---|---|
| t3, t4, t9b, t16, t18 (takım bölümleri), t23 | Takım tarafı kapalı; ekran menüde yok |
| t7, t22 (saha), t28, t29 (saha) | Saha programı kapalı |
| t50 | Tek seferlik "Yeni sürüm hazır" denemesi |
| t52, t53 | Tanıtım görseli çekimi, test değil |
| t66, t67 | Animasyon görüntüsü; doğruluğu gözle bakılıyor |

## Faz 2 · Aşama 2'de eklenenler

| Eski betik | Konu | Şimdiki karşılığı |
|---|---|---|
| t12 | Antrenman günlüğü | `gunluk` |
| t13, t8 | Excel'den toplu sporcu, KVKK indirme ve silme | `kisi` (sunucu fonksiyonunun kendi kodu çalışır) |
| t9, t15, t17, t61 | Sezon planı, metinden program, birden çok sporcuya atama | `program` |
| t35, t36, t65, t68, t69 | EXOS karar destek, nefes, hareket kütüphanesi | `program` |
