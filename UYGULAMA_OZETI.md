# AKM Atletik Performans – Uygulama Özeti

Bir performans antrenörünün (futbol odaklı, bireysel sporcular) sporcularını, velilerini ve antrenmanlarını yönettiği uygulama. Telefon, tablet ve web'de çalışır; masaüstüne/telefona uygulama olarak kurulabilir (PWA) ve internetsiz de kullanılabilir.

**Teknik altyapı:** Expo (React Native + web), Expo Router, TypeScript. Veritabanı ve giriş: Supabase (PostgreSQL, satır bazlı yetki/RLS, 30 migration). Yayın: GitHub Actions → GitHub Pages.

**Öncelik:** Erişilebilirlik ve kullanım kolaylığı (büyük dokunma alanları, ekran okuyucu etiketleri, her sayfada "i" yardım düğmesi). Şu an odak Bireysel sporcular; Takım tarafı sonra.

**Gizlilik:** T.C. kimlik no toplanmaz. Sporcuların çoğu reşit değil → KVKK onayı ve veli onayı var. Profil fotoğrafları gizli. CMJ videoları cihazdan çıkmaz. Veriler yuvarlanmaz, kaynakta ne yazıyorsa o saklanır/gösterilir.

---

## 3 rol

### 1. Antrenör
- **Sporcular:** Liste, arama (forma numarası ya da ad), sporcu detay sayfası, Excel'den toplu sporcu ekleme. Sporcular "Sporcu" ve "Sedanter" diye ayrılır, takım adı profilde görünür.
- **Program oluştur:** Sporcu seçilir (numara/ad ile arama) → Salon programı yazılır (Saha kısmı şimdilik kapalı). Yanında sporcunun son 21 gündeki takım (kulüp) antrenmanı raporları görünür.
  - Egzersizler yalnız **EXOS** listesinden eklenir (Fitness listesi ve elle yazma kaldırıldı). Arama EXOS'ta İngilizce/Türkçe adla; EXOS dallarında ilerleme ve ekipman süzgeci.
  - Her harekette set, tekrar, dinlenme, süperset (A1…C2), tempo, yük/şiddet, not.
  - EXOS 3 günlük bölünme (Mixed A/B, Total Body A), faz akışı ve sıralama, seans şablonu (ivmelenme, maks. sürat, çok yönlü), stresöre göre toparlanma önerisi.
  - Kaydedilen program PDF olarak yazdırılır, WhatsApp'ta ya da paylaş ile gönderilir (sporcu da yazdırabilir).
- **Antrenman merkezi:** Gün / Hafta / Ay / Yıl görünümü, saha programı yazma, metinden program okuma (yapıştırılan metni kurallı okur, video linklerini hareketin yanına koyar), program şablonları, seans planlama, sezon planı, döngü (periyotlama).
- **Testler:** Test girişi, norm tabloları, CMJ (kamerayla sıçrama ölçümü), gelişim takibi.
- **GPS:** Maç/antrenman GPS dosyası yükleme.
- **Tanita (vücut analizi):** Tablo, PDF/dosyadan aktarma, değerler yuvarlanmadan saklanır.
- **Maç takvimi ve MD:** Antrenör maç verisi girerse MD (maç günü) mantığı devreye girer (MD-3 vb.).
- **Takip ve rapor:** Yük (AU = süre × RPE), katılım, yorgunluk, haftalık otomatik özet, aylık veli raporu, Excel'e aktarma, gelişim kartı paylaşımı.
- **Yoklama.**
- **Paket ve randevu:** Paket takibi, paket bitiş hatırlatması, online randevu (boş saat açılır, sporcu/veli seçer).
- **Mesajlar (gelen kutusu)**, yeni seans bildirimi.
- **Hareket kütüphanesi:** 2883 hareket, her biri YouTube linkiyle.
- **Hesap:** Şifre, profil, KVKK veri indirme/silme talepleri.

### 2. Sporcu
- **Ana sayfa:** Hızlı erişim düğmeleri, "Hocana yaz".
- **Antrenman / Fitness programım:** Hocanın yazdığı programı görür, sonuç girer (kilo, tekrar, işaretleme + sonuç yazma).
- **Antrenman günlüğü:** Takım/kulüp antrenmanında ne yaptığını, süre, RPE, ağrı bilgisini hocaya gönderir.
- **Kulüp ve maç:** Maçlarım, dakika vs.
- **Durum / Takibim:** Günlük iyi oluş (uyku, ağrı, yorgunluk), yük grafiği.
- **Testlerim, Gelişim, Sıçrama (CMJ), Rozetler.**
- **GPS verilerim:** Kendisi de GPS dosyası yükleyebilir.
- **Vücut analizim:** Kendi Tanita raporunu yükler (yalnız kendi ölçümü kabul edilir, değerler yuvarlanmaz).
- **Sakatlık:** Birden çok vücut bölgesi seçerek bildirim.
- **Sağlığım** (Sedanter üyeler için sağlık takibi), **Randevu ve paketim**, **Hesabım**.

### 3. Veli
- **Çocuğum:** Çocuğun antrenman, test, gelişim bilgileri.
- **Paket ve ödeme**, aylık veli raporu.
- KVKK / veli onayı ile kayıt.

---

## EXOS egzersiz kütüphanesi (program editöründe)
EXOS eğitim kitapçıklarından alınmış hareketler. Yalnız kaynakta yazan bilgi tutulur; "Kaynakta belirtilmemiş" alanlar alınmaz. Kaynakta doz varsa tekrar alanına aynen gelir (ör. "2x5 tekrar", "4 x 10 m/yds").

| Dal | Hareket | Gruplar |
|---|---|---|
| Pillar Prep | 23 | Yumuşak doku, Mobilite, Stabilizasyon |
| Movement Prep | 76 | Genel hareket, Kalça aktivasyonu, Dinamik esneklik, Hareket becerisi entegrasyonu, Nöral aktivasyon |
| Plyometrics | 56 | Doğrusal/yanal · dikey/yatay, Yanal-medial, 45°, Doğrusal odak, Çok yönlü odak, Maksimum sürat, Mentorluk pratikleri |
| Movement Skills | 44 | İvmelenme, Maksimum sürat, Çok yönlü (shuffle/cut, crossover, kapalı beceriler) – reaktif / reaktif değil |
| Movement Based Program Design (kuvvet) | 85 | Üst gövde itiş/çekiş · yatay/dikey, Alt gövde itiş/çekiş, Rotasyonel stabilite/itici. Primary / Secondary / Complementary / Accessory rol etiketi |
| Medicine Ball | 30 | Doğrusal, Rotasyonel |
| ESD (enerji sistemleri) | 5 | Yeşil bölge, Kırmızı bölge, Anaerobik alaktik (protokol seçenekleriyle) |
| Regeneration | 7 | Nöral, Mekanik, Metabolik |
| **Toplam** | **326** | |

---

## EXOS karar destek (0026)
- Program oluştur: faz seçimi (Temel / Hipertrofi / Kuvvet / Güç) → reçete (egzersiz sayısı, set, tekrar, %1RM, TUT, dinlenme); bölünme teması Total / Mixed / Upper-Lower; %1RM → tahmini 1RM'e göre kg; ters orantı uyarısı (şiddet yüksekken hacim/yoğunluk fazla).
- ESD hesaplayıcı: Red Zone seçiliyken kaynaktaki Red Zone protokollerinin yoğunluk/süre sınırı aşılırsa uyarı.
- Sporcu detay: Analiz kartı (antrenman yaşı, nitelikler, değerlendirme, yaşam/takvim + 21 gün kulüp yükü ve maç yoğunluğu uyarısı), 3P (Position–Pattern–Power) kartı, Step 1 → Step 2 beceri onayı.
- Sporcu: dinlenme sayacı, uyku/beslenme hatırlatması, ağrı/sakatlıkta Pillar Prep sırası (yumuşak doku → mobilite → stabilite).

## EXOS Faz 2 (0027)
- Program oluştur: seans tipi (Üst gövde kuvvet, Ağırlık, Doğrusal / Çok yönlü sürat, ESD, Kardiyo) → Pillar Prep eklem hedefleri ve Movement Prep adım etiketleri.
- ESD: iş < 20 sn ise ATP / PCr dinlenme sayacı; 100 / 200 / 400 m aerobik katkı rozeti.
- Sporcu Durum ve Sağlığım: nefes zamanlayıcısı (6-4-10, 4-2-X, 4-4-4-4; en çok 5 dk, kayıtlı), sirkadiyen / stres aşılama günlük kontrolü; yük ya da stres yüksekse beslenme kartı.

## Kullanılabilirlik yeniden tasarımı (Aralık 2026, 0028)
- **Antrenör menüsü 5 bölüm:** Ana Sayfa, Sporcular, Antrenman, Performans, İletişim ve Yönetim. Bölüm alt sayfaları başlığın altında sekme.
- **Ana Sayfa:** günlük özet, hızlı işlemler, işlem merkezi (onay, ağrı, paket, programsız sporcu, eksik profil, okunmamış mesaj, durum bildirmeyenler), son işlemler.
- **Sporcu profili 5 sekme:** Özet, Program, Günlük & Yük, Ölçümler (Testler / CMJ / Tanita), Rapor & Paket (`?tab=` ile açılır; eski 9 sekmenin bağlantıları yeni yerlerine gider).
- **Program oluştur 5 adım:** Sporcu → Program → Egzersiz → Dozaj → Kontrol; taslak cihazda sporcu başına otomatik saklanır.
- **Sporcu:** ana sayfada 4 büyük düğme; salon programında egzersiz bazında "Tamamlandı" işareti (fit_logs.done).
- **Veli 4 alan:** Çocuğum, Gelişim raporları, Paket ve ödemeler, İletişim. Veli ↔ antrenör yazışması ayrı kanal (messages.parent_id); sporcu görmez.
- **Test ve Tanita girişi aynı akış:** Seç → Gir/yükle → Önizle → Kaydet. Test girişinde kaydetmeden önce önizleme.
- **Erişilebilirlik:** denetlenen ekranlarda tüm dokunma alanları en az 44 pt.

## Diğer özellikler
- İnternetsiz çalışma: uygulama kabuğu önbellekte, kayıtlar internet gelince gönderilir (kayıt kuyruğu).
- Kuvvet takibi: 1RM tahmini ve grafik.
- AI destekli rapor altyapısı (sporcu adı gönderilmez) – API anahtarı henüz eklenmedi.
- Her sayfada "i" yardım metni.

## Henüz yapılmayan / bekleyenler
- Takım (Saha) tarafı kapalı, ileride açılacak.
- AI rapor için API anahtarı eklenmedi.
- KVKK aydınlatma metni avukat kontrolünde.
- Maç gününe (MD) göre hareket süzgeci: başlandı, yarıda kaldı.
- Veli ekranında EXOS kartları (3P, beceri onayı, nefes) yok; veri izni hazır.
- Saha/Sprint ekranında ATP/PCr ve aerobik katkı yok (saha kapalı).

## Akış ve etkileşim iyileştirmeleri (Aralık 2026, 0029)

- **Bugünün antrenmanı tek kaynaktan** (`todayFit`, `src/data/fitness.ts`): ana sayfadaki sayaç, yeşil kart, durum kartı ve salon ekranı aynı sonucu kullanır. Program günlerine isteğe bağlı haftanın günü atanır.
- **Set kutucukları:** her set tek dokunuşla tamamlanır, tek setin tekrarı ve ağırlığı ayrıca değiştirilir (`fit_logs.sets`). Yapışkan dinlenme sayacı, sayfadan çıkmadan video ve antrenör notu.
- **Koç:** üç öncelikli işlem merkezi, hızlı müdahale çekmecesi, bildirmeyenlere hatırlatma, hazır paket mesajı, toplu program atama, salon şablonları (`fit_templates`), program öncesi sağlık ve CMJ uyarısı.
- **Veli:** öne çıkan gelişim kartı, akut/kronik oran ve monotoni yorumları, devam eden haftada yanıltıcı yüzde yok.
- **Ortak:** küçük çevrimdışı rozeti, ekrana özel 3 maddelik kavram kartı, web'de seçili/işaretli durum ekran okuyucuya iletilir.
- **Koç akışı 2 (0030):** acil satırda CMJ + program yan yana, "Değerlendirildi" işareti (`coach_reviews`), ana sayfada satır içi onay/ret, antrenöre özel sporcu notu (`coach_notes`), grup süzgeci + tümünü seç, şablonu tek sporcuya yükleme, CMJ %5 "Dikkat" uyarısı, veli kaydında doğum yılı. Çevrimdışı kuyruğun aynı kaydı iki kez gönderebilmesi düzeltildi.
