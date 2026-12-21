# AKM Atletik Performans – UX/UI analizi ve uygulama planı (Faz 1: analiz)

Bu belge kod değiştirmeden hazırlandı. Amaç: mevcut yapı ile istenen yapı arasındaki farkı göstermek ve onay alınacak uygulama planını sunmak.

## 1. Mevcut yapı

**Ekranlar (src/app):** 54 dosya.
- **Antrenör:** 21 ekran.
- **Sporcu:** 21 ekran.
- **Veli:** 4 ekran.
- **Ortak:** 8 ekran (giriş, kayıt, KVKK, aylık rapor, salon PDF, rapor).

**Menü düzeni (`_layout.tsx` + `components/Shell.tsx`):**
- Web ve tablette sol menü, telefonda alt çubuk.
- Alt çubukta olmayan sayfalar Hesap ekranında liste olarak duruyor.

| Rol | Telefon alt çubuğu | Alt çubukta olmayanlar (Hesap'ta liste) |
|---|---|---|
| Antrenör | Antrenman, Sporcular, Paket ve randevu, Testler, Hesap | Program oluştur, Tanita, Takip ve rapor, Mesajlar |
| Sporcu | Ana Sayfa, Antrenman, Hocama yaz, Durum, Hesabım | Randevu ve paketim, Testler, Vücut analizim, Takibim, Kulüp ve maç, Sağlığım |
| Veli | Çocuğum, Paket ve ödeme, Hesap | — |

**Takım tarafı kapalı:** Yoklama, maç takvimi ve GPS menüde görünmüyor; sayfaları duruyor.

**Ortak bileşenler (`components/ui.tsx`):**
- Kullanıma hazır olanlar: `Screen`, `Card`, `H2`, `Sub`, `Btn`, `Pill`, `Chip`, `Field`, `Row`, `Grid`, `SubTabs`, `Segmented`, `Scale`, `Choice`.
- Her sayfada `HelpButton` ("i") var. Kart düzeyindeki "i" (`InfoDot`) yalnız EXOS kartlarında var.

## 2. Tespit edilen kullanım sorunları

1. **Antrenörün ana sayfası yok.** Uygulama Antrenman ekranıyla açılıyor; günün özeti, bekleyen işler ve hızlı işlemler tek yerde değil.
2. **Telefonda önemli sayfalar gizli.** Program oluştur, Mesajlar, Takip ve Tanita alt çubukta yok; Hesap listesinden açılıyor.
3. **Sporcu detayı tek uzun sayfa.** Yaklaşık 15 kart (yük, Tanita, şifre, analiz, 3P, beceri, sakatlık, CMJ, paylaşım, sağlık, veli daveti, gelişim profili, rozetler, kulüp, test, GPS, program) alt alta diziliyor. Sekme ya da bölüm yok.
4. **Program oluştur tek ve çok uzun sayfa:**
   - Gün kartının içinde EXOS rehberi, faz paneli ve hazırlık rehberi var; altında hareket seçici ve ESD hesaplayıcı.
   - Hareket seçerken yazılan program ekrandan kayıyor.
   - Taslak otomatik kaydedilmiyor; sayfadan çıkınca kaydedilmemiş değişiklik kayboluyor.
   - Kaynak (EXOS) bilgisi ile antrenörün girdiği değer görsel olarak ayrılmıyor.
   - Kaydetmeden önce kontrol ekranı yok.
5. **Veri giriş ekranları farklı mantıkta.** Test, GPS ve Tanita'nın adım sırası, önizlemesi ve onayı birbirinden farklı. Sporcu eşleştirme kontrolü her birinde ayrı yazılmış.
6. **Sporcu tarafında ad karışıklığı.** "Antrenman" sekmesinin altında Program, Fitness programım ve Antrenman günlüğü ayrı ekranlar. "Fitness" adı hâlâ duruyor.
7. **Velinin iletişim ekranı yok.** Mevcut mesaj yetkisi (RLS) yalnız antrenör ve sporcuya açık.
8. **Kartların görünümü tutarsız.** Uyarı (⚠), bilgi ve başarı mesajları her bileşende ayrı stille yazılmış; ortak bir bildirim bileşeni yok.

## 3. Önerilen yapı (fark tablosu)

### Antrenör: 5 ana bölüm = telefonda 5 alt sekme

| Yeni bölüm | İçine gelen mevcut ekranlar | Değişiklik |
|---|---|---|
| **Ana Sayfa** (yeni) | — | Yeni ekran. Günlük özet, işlem merkezi, hızlı işlemler, son işlemler. Gerçek verilerden: bugün durum bildirmeyenler, yeni ağrı/sakatlık, onay bekleyen sporcu, biten paket, gönderilmeyi bekleyen kayıtlar, son 21 gün kulüp raporları. |
| **Sporcular** | sporcular, sporcu/[id], Excel'den ekleme | Sporcu profili sekmelere ayrılır: Genel Bakış, Programlar, Günlük, Testler, Analiz ve Gelişim, GPS ve Maç, Vücut analizi, Sağlık ve Durum, Raporlar. |
| **Antrenman** | antrenman, program-oluştur, program-yaz, seans-planla, sezon, döngü, şablonlar | Üç alt sekme: Takvim ve seanslar / Programlar ve şablonlar / Sezon planlama. Program oluştur 5 adımlı akışa dönüşür. |
| **Performans** | test-girişi, normlar, cmj, tanita, gps-yükle, takip | Test, GPS ve Tanita aynı giriş akışını kullanır: seç → gir/yükle → önizle → onayla → kaydet. |
| **İletişim ve Yönetim** | gelen-kutusu, yoklama, danışanlar (paket/randevu), hesap | Alt sekmeler; veli listesi buraya gelir. |

Saha ve takım ekranları kapalı kalır; menüye "yakında" diye bile koymuyorum (çalışmayan düğme olmasın).

### Program oluştur: 5 adım (aynı sayfa, aynı veri)
1. **Sporcu:** Arama ve 21 günlük kulüp yükü. Sporcu profilinden gelince bu adım atlanır.
2. **Program özellikleri:** Ad, süre, faz, bölünme, seans tipi, gün sayısı.
3. **EXOS egzersiz seçimi:** Dal, grup, arama, ekipman ve ilerleme süzgeçleri.
   - Telefonda seçilenler alttaki sabit bir şeritte sayılır.
   - Tablet ve web'de sağ sütunda program hep görünür.
4. **Dozaj:** Set, tekrar, dinlenme, süperset, tempo, yük ve not. Kaynak dozu "EXOS kaynağı" etiketiyle ayrı gösterilir; antrenörün yazdığı değerle karışmaz.
5. **Kontrol ve paylaşım:**
   - Reçete ve ters orantı uyarıları, kulüp yükü uyarıları, önizleme.
   - Kaydet, ardından PDF ve paylaş.

Adımlar arasında serbestçe geçilir; hiçbir veri kaybolmaz. Taslak sporcu başına cihazda otomatik saklanır (yalnız cihazda, veritabanı değişmez). Taslak varsa "Kaldığın yerden devam et" çıkar.

### Sporcu
- **Ana Sayfa'da 4 büyük düğme:** Bugünkü Antrenmanım, Antrenman Günlüğüm, Hocama Yaz, Gelişimimi Gör.
- **Program uygulama ekranı:** Her egzersizde video, planlanan doz, dinlenme sayacı, yapılan yük ve tekrar, "Tamamlandı" işareti. Sporcunun girdiği değer antrenörün reçetesini değiştirmez; bu bugün de böyle.
- **Antrenman günlüğü:** Tarih otomatik; süre → RPE → ağrı bölgesi → not → gönder. AU = süre × RPE zaten hesaplanıyor.
- "Fitness programım" adı "Salon programım" olur.

### Veli
- **4 alan:** Çocuğum, Gelişim raporları, Paket ve ödemeler, İletişim.
- Teknik ayrıntılar (GPS, ham Tanita, EXOS parametreleri) gösterilmez.
- Sağlık ve sakatlık bilgisi mevcut onay kurallarıyla sınırlı kalır.

### Ortak tasarım sistemi
- **Yeni ortak bileşenler:**
  - `Notice`: bilgi / uyarı / başarı / hata mesajı; ikon ve metinle, yalnız renge dayanmaz.
  - `Stepper`: adım çubuğu.
  - `SectionTabs`: profil sekmeleri.
  - `StatTile`: sayı kartı.
  - `QuickAction`: büyük hızlı işlem düğmesi.
  - `EmptyState`.
  - `SyncBadge`: gönderilmeyi bekleyen kayıt sayısı.
- Mevcut renk ve yazı tipleri korunur; dağınık stiller bu bileşenlere taşınır.
- **Dokunma alanı en az 44 pt.** Ekran okuyucu etiketleri ve büyük yazı desteği her yeni bileşende test edilir.

## 4. Uygulama planı (her faz sonunda rapor + test, onaysız sonraki faza geçilmez)

| Faz | İş | Veritabanı |
|---|---|---|
| 1 | Bu analiz | yok |
| 2 | Ortak tasarım sistemi: yeni bileşenler; mevcut ekranlarda görünüm bozulmadan uyarı ve bilgi mesajlarını `Notice`'e taşımak | yok |
| 3 | Antrenör: 5 bölümlü menü ve Ana Sayfa → sporcu profili sekmeleri → Program oluştur 5 adımlı akış + taslak | yok |
| 4 | Sporcu ana sayfası, program uygulama ekranı, günlük; veli ana sayfası ve raporlar | İletişim seçilirse 1 migration (veli mesaj yetkisi) |
| 5 | Test, GPS ve Tanita ortak giriş akışı; işlem merkezinin tamamı; internetsiz kullanım testleri | yok |
| 6 | Telefon, tablet ve web; erişilebilirlik; yetki (her rolün başka rol verisine erişemediği); mevcut özelliklerin çalışırlık testleri | yok |

**Testler:** Mevcut Playwright testleri (sahte veritabanıyla) her fazda yeniden çalıştırılır; yeni akışlar için test eklenir. Ekran görüntüleri 3 boyutta alınır: 400 px telefon, 834 px tablet, 1280 px web.

## 5. Onay gereken kararlar
1. **Son işlemler:**
   - (a) Mevcut kayıtların oluşturma zamanlarından türetilir; migration gerekmez, önerilen budur.
   - (b) Yeni işlem günlüğü tablosu kurulur.
2. **Veli iletişimi:** Veli antrenöre mesaj yazabilsin mi? Mesaj yetkisinde (RLS) veliye dar bir yazma izni gerekir, yani 1 migration.
3. **Egzersiz "Tamamlandı" işareti:**
   - (a) Sporcu tekrar girdiyse tamamlandı sayılır; migration gerekmez, önerilen budur.
   - (b) Ayrı bir işaret alanı eklenir.
4. **Başlangıç:** Faz 2 (tasarım sistemi) ile mi başlanacak, yoksa doğrudan Faz 3'teki antrenör Ana Sayfası ve menüyle mi?
