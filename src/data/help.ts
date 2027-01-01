// Sayfa yardımı: başlıktaki "i" düğmesi bu metinleri gösterir. Anahtar sayfanın adresi;
// "/sporcu/" gibi "/" ile biten anahtarlar o adresle başlayan tüm sayfalara uyar.
export type Help = { title: string; intro?: string; steps: string[]; tips?: string[] };

const HESAP_ORTAK = [
  'Profil fotoğrafı: fotoğrafına dokun, galeriden seç. Fotoğraflar herkese açık değildir.',
  'Şifre değiştir: yeni şifreni iki kez yaz, "Şifreyi değiştir"e bas.',
  'Bildirimler: "Bildirimleri aç" ile telefonuna ya da bilgisayarına hatırlatma ve mesaj bildirimi gelir. Tarayıcı izin isterse "İzin ver" de.',
  'Bilgisayara / telefona yükle: uygulamayı ana ekrana ya da masaüstüne uygulama gibi kurar.',
  'İnternetsiz kullanım için hazırla: sayfaları ve verileri cihaza kaydeder. İnternet yokken girdiğin kayıtlar saklanır, bağlantı gelince kendiliğinden gönderilir.',
  'KVKK: "Verilerimi indir" ile tüm verilerini dosya olarak alırsın. Hesap silme talebini de buradan gönderirsin.',
];

export const HELP: Record<string, Help> = {
  // ───────── ANTRENÖR ─────────
  '/antrenman': {
    title: 'Antrenman',
    intro: 'Antrenörün ana ekranı: önce sporcuların bugünkü durumu, sonra antrenman. Gün → Hafta → Ay → Yıl.',
    steps: [
      'Üstten grubu seç: Sporcu ya da Sedanter.',
      'Gün: önce "1 · Sporcuların durumu"na bak. Uyku, enerji, ağrı, stres, moral puanları ve ağrı / sakatlık uyarıları burada; sorunlu sporcular en üstte kırmızı. Girmeyenlere tek tuşla hatırlat.',
      'Gün: "2 · Antrenman"da "+ Program yaz"a bas. Programı yaz ya da WhatsApp, Word, Excel gibi bir yerden kopyalayıp yapıştır. Her satır bir hareket olur; altta sporcunun göreceği listeyi kontrol et, "Gönder"e bas.',
      'Programın altındaki "Sonuçlar"a dokununca kim tamamladı, RPE, süre ve sporcuların yazdığı sonuçlar (ör. 65 kg, 4,31 sn) görünür.',
      'Hafta: 7 günü tek listede gör (maç, program, durum ortalaması, tamamlayan). Bir güne dokununca o gün açılır.',
      'Ay: takvimde maç günleri, programlı günler ve dönem renkleri; sağda sporcu başına haftalık yük ve dönemin hedef yükü.',
      'Yıl: yıllık planı gir. Dönem türünü (Hazırlık, Müsabaka, Geçiş, Tatil) seç, ad ve başlangıç-bitiş tarihlerini yaz, "Ekle"ye bas. Dönemler Gün, Hafta ve Ay ekranlarında görünür.',
    ],
    tips: [
      'Yazım örneği: "Isınma:" (bölüm başlığı) · "Back squat 4x5 %80" · "30 m sprint 6 tekrar" · "Not: dizler içe kaçmasın" (sporcuya not).',
      'Video: hareketin yanına YouTube linkini yapıştır (ör. "Nordic hamstring 3x5 https://youtu.be/…"). Sporcu programında o hareketin yanında "▶ Video" düğmesi çıkar.',
      'Tek sporcuya özel program için yazarken üstteki isim düğmesine dokun; varsayılan tüm grup.',
      'Hafta hafta ağırlık takibi gereken salon programları "Salon programı" bağlantısında.',
    ],
  },
  '/sporcular': {
    title: 'Sporcularım',
    intro: 'Tüm sporcuların, bugünün uyarıları ve onay bekleyen kayıtlar burada.',
    steps: [
      'Yeni kayıtları onayla: sporcu kendisi kayıt olunca en üstte "Onay bekleyen kayıtlar"a düşer. "Onayla" deyince sporcu numarası sırayla verilir; tanımadığın kaydı sil.',
      'Toplu sporcu ekle: "Sporcu ekle" → "Excel\'den toplu ekle" → "Şablonu indir". Şablonu doldur, "Excel dosyası seç" ile yükle, kontrol listesine bak, "… sporcuyu ekle"ye bas.',
      'Toplu eklemeden sonra "Giriş bilgilerini indir (Excel)" ile e-posta ve geçici şifreleri al, sporculara ilet. Geçici şifreler bir daha gösterilmez.',
      '"Bugün dikkat" kartı ağrı, düşük durum ya da ani yük artışı olan sporcuları gösterir. Bir sporcuya dokununca sayfası açılır.',
      'Durum girmeyenlere "Hepsine hatırlat" ile tek tuşla mesaj gönder.',
      'Arama kutusuna isim ya da sporcu no yaz; grup düğmeleriyle listeyi süz.',
    ],
    tips: ['Sporcunun şifresini unutursa sporcunun sayfasından yeni geçici şifre verebilirsin.', 'T.C. kimlik numarası hiçbir yerde istenmez.'],
  },
  '/sporcu/': {
    title: 'Sporcu sayfası',
    intro: 'Bir sporcunun tüm verisi tek yerde.',
    steps: [
      'Analiz kartı: antrenman yaşı, hedef nitelikler, değerlendirme ve yaşam/takvim. Son 21 gün kulüp yükü ve maç takvimi yoğunsa uyarı çıkar.',
      '3P kartı: Position (mobilite/stabilite), Pattern (mekanik) ve Power (kuvvet-zaman) gözlemlerini kaydet.',
      'Beceri onayı: 1. adım kapalı beceri onayı; 2. adım reaktif aşama. 1. adım yoksa uyarı çıkar.',
      'Maçları: sporcunun maçını tarihiyle gir. MD günleri (MD-2, MD-1, MD) yalnız bu sporcunun takvimini ve programını değiştirir, diğer sporcular etkilenmez.',
      'Grup ve takım: sporcunun grubunu (Sporcu / Sedanter) seç; "Takımı" kutusuna oynadığı takımın adını yaz, kutudan çıkınca kaydedilir.',
      'Günlük durum, kulüp antrenmanı, CMJ, testler ve GPS kartlarında son değerleri görürsün.',
      '"Ölçüm raporu (yazdır / PDF)" test raporunu açar; oradan yazdırabilir ya da yapay zekâ yorumu ekleyebilirsin.',
      '"Aylık gelişim raporu" veliye gönderilen aylık özeti gösterir.',
      'Şifre: sporcu şifresini unutursa "Geçici şifre" yaz ve kaydet, sporcuya ilet.',
    ],
  },
  '/dongu': {
    title: 'Haftalık antrenman döngüsü',
    intro: 'Haftada bir maça göre MD günlerinin (MD-4 … MD+2) ne içereceğini belirlersin.',
    steps: [
      'Üstten grubu seç.',
      'Her MD gününün içeriğini ve yoğunluğunu düzenle.',
      'MD günleri "Maç takvimi"ndeki maç tarihlerine göre takvime kendiliğinden oturur.',
      'Beğenmezsen "Varsayılana dön" ile başlangıç döngüsüne geri dönersin.',
    ],
    tips: ['Sezon planında dönem tanımladıysan üstteki şerit hangi dönemde olduğunu gösterir.'],
  },
  '/veli-rapor': {
    title: 'Gelişim raporları',
    intro: 'Çocuğunuzun aylık gelişim raporu, test ve ölçüm raporu, antrenman yükü ve vücut analizi.',
    steps: [
      'Birden çok çocuğunuz varsa üstten seçin.',
      'Aylık gelişim raporu: katılım, yük, sıçrama ve testlerin ay özeti; yazdırılabilir.',
      'Test ve ölçüm raporu: son test sonuçları ve norm karşılaştırması.',
    ],
  },
  '/veli-mesaj': {
    title: 'İletişim',
    intro: 'Antrenörle yazışma. Her çocuğunuz için ayrı yazışma tutulur.',
    steps: [
      'Mesajınızı yazıp Gönder\'e basın; antrenöre bildirim gider.',
      'Bu yazışmayı yalnız siz ve antrenör görürsünüz; sporcu görmez.',
      'Antrenörün genel duyuruları sayfanın altında listelenir.',
    ],
  },
  '/panel': {
    title: 'Ana Sayfa',
    intro: 'Günün özeti, hızlı işlemler ve senden bekleyen işler tek ekranda.',
    steps: [
      'Üstteki kutular: aktif sporcu, bugün durum bildiren, bugünkü randevu ve takip gerektiren iş sayısı. Kutuya dokununca ilgili sayfa açılır.',
      'Hızlı işlemler: program oluştur, sporcu ekle, test sonucu gir, Tanita verisi ekle, mesaj yaz, randevu ve paket.',
      'İşlem merkezi üç önceliğe ayrılır: acil sağlık, onay ve iletişim, planlama. Satıra ya da düğmesine dokununca ilgili yere gider.',
      'Son işlemlerin: girdiğin program, test, Tanita, mesaj ve 3P kayıtları; en yenisi üstte.',
    ],
    tips: ['Menü 5 bölümdür: Ana Sayfa, Sporcular, Antrenman, Performans, İletişim ve Yönetim. Bölümün alt sayfaları başlığın altındaki sekmelerdedir.'],
  },
  '/program-olustur': {
    title: 'Antrenman programı oluştur',
    intro: 'Tek sporcuya ya da birden çok sporcuya salon programı yazdığın yer.',
    steps: [
      '"Grup / Çoklu seçim" sekmesinde sporcuları seçip aynı programı hepsine birlikte atarsın; sonra tek tek düzenleyebilirsin. "Hazır programlar"da 9 EXOS programı (3 basamak, her birinde Kolay, Orta, Zor) ve kendi sakladığın şablonlar durur.',
      'Seans tipi seç (Üst gövde kuvvet, Ağırlık, Doğrusal / Çok yönlü sürat, ESD, Kardiyo): Pillar Prep eklem hedefleri ve Movement Prep adım etiketleri (opsiyonel, hafif beceri provası, notlar) gelir.',
      'ESD\'de iş süresi 20 sn altındaysa ATP / PCr dinlenme sayacı çıkar; 100 / 200 / 400 m için aerobik katkı rozeti görünür.',
      'Faz seç (Temel, Hipertrofi, Kuvvet, Güç): reçete görünür; "Reçeteyi boş alanlara uygula" boş set/tekrar/%1RM/TUT/dinlenmeyi doldurur. Bölünme teması: Total, Mixed, Upper/Lower.',
      '%1RM yazınca sporcunun tahmini 1RM\'i varsa kg aralığı çıkar. Şiddet yüksekken tekrar/set fazla ya da dinlenme kısa ise ters orantı uyarısı görünür.',
      '"EXOS basamağı" isteğe bağlıdır: antrenman yaşına göre Temel, Gelişim ya da Performans seç. ESD bölümünde uygun süreler öne çıkar, Kontrol adımı uymayan faz ve hareketleri yazar; kaydetmeni engellemez.',
      'Reaktif beceri eklerken sporcunun 1. adım onayı yoksa uyarı çıkar.',
      '"Sporcu ara"ya sporcunun numarasını (ör. 3) ya da adını yaz, listeden seç. Başka sporcuya geçmek için "Başka sporcu seç"e bas.',
      'Gün gün egzersiz, set, tekrar, dinlenme ve ağırlık gir; "Programı kaydet"e bas. Sporcu salon programında görür, haftalık ağırlıklarını girer; kuvvet takibi altta görünür.',
      'Egzersizler yalnız EXOS listesinden eklenir. "Hareket ara" kutusu EXOS hareketlerini İngilizce ve Türkçe adla arar. EXOS dallarında "Ekipman" süzgeci de vardır.',
      'Her harekette süperset (A1, A2…; aynı harf art arda yapılır), tempo ve yük/şiddet (ör. %70-80 1RM, RPE 8, bant) girebilirsin. Kaydettikten sonra "PDF / paylaş" ile PDF olarak indir ya da WhatsApp\'tan gönder.',
      'EXOS: "EXOS haftalık bölünmesini kur" 3 günde Mixed A, Mixed B, Total Body A; 4 günde Mixed A, B, C, D yuvalarını bağlar. Gün kartındaki "EXOS seans akışı"nda faza ya da yuvaya dokununca ekleme listesi o gruba geçer; boş yuvalar numarayla, dolular ✓ ile görünür.',
      'Seans şablonu (Acceleration, Absolute Speed, Multidirectional) blok odaklarını gösterir; "Hazır seansı göster" ile bütün hareketleri dozuyla tek dokunuşta eklersin. "Pliometri ve sağlık topu reçetesi"nde seviyeyi seçip hazır listeyi ekleyebilirsin. "Seansın stresörü"nü seçersen (Nöral, Mekanik, Metabolik, Psikolojik) toparlanma önerisi sporcunun programında da çıkar.',
      'EXOS → ESD: hazır bölge protokolleri (kaynak ve hesaplanan yüzde birlikte) ya da iş/dinlenme/tekrar girerek seans süresi ve yoğunluk hesaplanır; "programa ekle" ile güne eklenir. Plyometrics, Medicine Ball ve Movement Skills dallarında ilerleme süzgeçleri (başlatma, yön, duruş, reaksiyon) vardır.',
      'Yanda (telefonda altta) "Takım antrenmanında yaptıkları": sporcunun kulübünde yaptığı antrenman ve maçlar, süre, zorluk, ağrı ve notu. Programı buna göre ayarla.',
    ],
  },
  '/program-yaz': {
    title: 'Program yaz',
    intro: 'Tarihe ya da MD gününe göre program. Günlük kullanım için Antrenman ekranı daha hızlıdır.',
    steps: [
      'Grubu seç. Belli bir güne yazmak için "Tarihe göre"de günü seç; her hafta kendiliğinden gelmesi için "MD programları"nda MD gününü seç.',
      '"+ Program ekle"ye bas, programı yaz ya da yapıştır: her satıra bir hareket.',
      'Altta sporcunun göreceği listeyi kontrol et, "Gönder"e bas.',
      'Tarih, süre, hedef RPE, not ve şablonlar "Ayrıntılar" altında.',
    ],
    tips: ['Hareketin yanına YouTube linkini yapıştır (ör. Back squat 4x5 https://youtu.be/…); sporcu o hareketin yanında "▶ Video" düğmesini görür. Önizlemede "▶ video" yazar.', 'Maç tarihi değişince MD programları kendiliğinden kayar.'],
  },
  '/seans-planla': {
    title: 'Antrenman günlüğü',
    intro: 'Sporcu için set set seans planlarsın; sporcu gerçekleşen değerleri ve notunu girer.',
    steps: [
      'Sporcuyu seç (grup düğmeleri ya da arama).',
      '"+ Seans planla" → seans adı, tarih, ilk blok tipi ve set sayısını seç → "Oluştur". Şablonun varsa üstteki şablon düğmesine dokun.',
      'Tablodaki hücrelere hedefleri yaz (mesafe, yoğunluk, dinlenme…). Hücreden çıkınca kaydedilir.',
      '"+ Egzersiz bloğu ekle" ile yeni blok, blok altındaki "+ Add set" ile yeni set eklersin.',
      '"Antrenör notu"na sporcuya açıklamanı yaz.',
      '⋯ menüsü: düzenle, bugüne kopyala, başka sporculara ata, şablon olarak kaydet, sil.',
      'Sporcu sonucu girince değer yeşil görünür; sporcunun eklediği setlerde "EK" yazar.',
    ],
    tips: [
      '"Branş tipleri" sekmesinde kendi sütunlarınla yeni blok tipi oluşturabilirsin (ör. Shot put: Distance, Weight, Attempts).',
      'Seansı planlayınca sporcuya bildirim gider.',
      'Tamamlanan seansların süre × RPE yükü Takip ve aylık rapora eklenir.',
    ],
  },
  '/hareketler': {
    title: 'Hareket kütüphanesi',
    steps: [
      '"Animasyonlar": bölümü seç (ör. Pillar Prep), sonra grubu seç (Soft Tissue, Mobility, Stability). Harekete dokununca animasyonu, amacı ve ekipmanı açılır.',
      'Arama kutusu bütün bölümlerde Türkçe ve İngilizce adla arar.',
      '"Video kütüphanem": önce kategoriyi seç (ör. Mobilite), sonra grubu (ör. Kalça ve bacak). Bir hareket yanlış yerdeyse üstüne dokun, kategorisini değiştir, kaydet.',
      '"Video kütüphanem": "+ Hareket" → ad, kategori, video bağlantısı (YouTube) ve uygulama ipuçlarını yaz, kaydet.',
      'Video kütüphanendeki bir harekete dokunarak düzenle ya da sil.',
      'Programda hareketi aynı adla yazdığında sporcu programında videoyu ve ipuçlarını görür.',
    ],
    tips: ['Video yüklemene gerek yok; bağlantı yeterli.', 'Animasyonları şimdilik yalnız sen görürsün.'],
  },
  '/sezon': {
    title: 'Sezon planı',
    intro: 'Hazırlık, sezon, geçiş ve tatil dönemlerini ve haftalık hedef yükü belirlersin.',
    steps: [
      'Grubu seç.',
      '"Yeni dönem" → ad, tür, başlangıç ve bitiş tarihi, haftalık hedef yük ve not → kaydet.',
      'Zaman çizelgesinde dönemler renkli görünür; bir döneme dokunarak düzenlersin.',
      'Hedef yük, Takip ekranında gerçekleşen yükle karşılaştırılır.',
    ],
  },
  '/takvim': {
    title: 'Maç takvimi',
    intro: 'MD-3, MD-1 gibi günler bu takvime göre hesaplanır.',
    steps: [
      'Grubu seç.',
      '"Maç ekle" kartında tarih, iç saha / deplasman ve rakibi gir, kaydet.',
      'Maçtan sonra oynamayan sporcuları seç ve "Kaydet (… oynamayan)"a bas; oynamayanlar telafi programı alır.',
      'Altta sporcuların kendi girdiği kulüp maçlarını da görürsün.',
    ],
    tips: ['Maç tarihi değişince MD programları ve döngü kendiliğinden kayar.'],
  },
  '/yoklama': {
    title: 'Yoklama',
    steps: [
      'Tarihi ve seansı (Antrenman, Maç, Kuvvet, Bireysel) seç, grubu seç.',
      'Her sporcu için Geldi, Gelmedi, İzinli ya da Sakat düğmesine dokun.',
      'Çoğu geldiyse işaretlemediklerin için "Kalanlar geldi"ye bas.',
      'Kayıtlar anında kaydedilir; katılım yüzdesi Takip ve aylık rapora yansır.',
    ],
  },
  '/gps-yukle': {
    title: 'GPS verileri',
    steps: [
      '"Elle gir"i seç; grubu, tarihi, seans türünü ve MD gününü gir.',
      'Her sporcunun değerlerini (süre, mesafe, HSR, sprint, max hız, ivmelenme…) yaz, kaydet.',
      'Kaydettiğin veriler sporcunun "GPS verilerim" sayfasında görünür.',
      '"Belge yükle" (GPS raporunu dosyadan okuma) yakında açılacak.',
      '"Kayıtlı seanslar" listesinden eski bir seansı açabilir ya da silebilirsin.',
    ],
  },
  '/test-girisi': {
    title: 'Test ve ölçüm girişi',
    steps: [
      'Test tarihini seç, grubu ya da sporcuyu seç.',
      'Üstteki bölümlerden (ör. sürat, sıçrama, antropometri, FMS) birini seç.',
      'Değerleri tabloya yaz; boş bıraktıkların kaydedilmez.',
      'Kaydedince sonuçlar sporcunun "Testlerim" sayfasında ve norm seviyesiyle birlikte görünür.',
    ],
    tips: ['Norm seviyeleri "Test normları" sayfasındaki tablolara göre hesaplanır.'],
  },
  '/normlar': {
    title: 'Test normları',
    intro: 'Her sonuç yaşa ve cinsiyete göre Çok iyi · İyi · Ortalama · Ort. altı · Zayıf olarak değerlendirilir.',
    steps: [
      'Testi seç.',
      '"+ Satır ekle" ile yaş ve cinsiyet için eşik değerlerini yaz.',
      'Yeterli veri varsa "Takım verisinden öner" kendi sporcularından eşik önerir; kontrol edip kaydet.',
    ],
    tips: ['Norm girilmeyen testlerde seviye gösterilmez, sadece gelişim gösterilir.'],
  },
  '/tanita': {
    title: 'Tanita (vücut analizi)',
    intro: 'Tanita ölçümlerini dosyadan aktar ya da elle gir. Sporcu kendi raporunu "Vücut analizim"den kendisi de yükleyebilir; sen burada görürsün. Değerler dosyada nasılsa öyle saklanır, yuvarlanmaz.',
    steps: [
      '"1 · Sporcu"dan sporcuyu seç (dosyada sporcu adı varsa satırlar ada göre kendiliğinden eşleşir).',
      '"2 · Dosyadan aktar"da "Dosya seç"e bas: Tanita\'nın PDF raporunu (birden çok seçebilirsin), SD kart CSV dosyasını ya da Excel tablosunu seç. PDF\'teki ad, uygulamadaki adla eşleşir (ör. "Kerem" ↔ "Ahmet Kerem Mogul"); eşleşmezse seçili sporcuya kaydedilir.',
      'Önizlemede tarih, sporcu ve değerleri kontrol et. Kırmızı satırlar (tarih yok, sporcu bulunamadı) kaydedilmez; olağan dışı değerler (ör. 750 kg) alınmaz.',
      '"… ölçümü kaydet"e bas. Aynı gün ve saatteki ölçüm tekrar aktarılırsa üzerine yazılır, çift kayıt olmaz.',
      'Cihaz yanında değilse "+ Elle gir"den kilo, yağ %, kas, kemik, su, viseral yağ, BMR ve metabolik yaşı yaz.',
    ],
    tips: ['Excel\'de sütun adları Türkçe ya da İngilizce olabilir: Tarih, Ad soyad, Kilo, Yağ %, Kas kütlesi, Kemik, Su %, Viseral, BMR, Metabolik yaş.', 'Ölçümü her seferinde aynı saatte, aç karnına ve antrenmandan önce yaptır; değişimler ancak böyle karşılaştırılabilir.'],
  },
  '/vucut': {
    title: 'Vücut analizim',
    steps: ['"Rapor seç"e bas, Tanita\'nın sana verdiği PDF raporunu (ya da CSV / Excel dosyasını) seç. Önizlemeyi kontrol edip "Kaydet"e bas; antrenörün de hemen görür. Değerler raporda nasılsa öyle kaydedilir.', 'Dosyada birden çok kişinin ölçümü varsa yüklenmez; yalnız kendi raporunu yükle.', 'Tanita ölçümlerini görürsün: kilo, yağ oranı, kas, kemik, su, viseral yağ ve daha fazlası.', 'Her değerin altında bir önceki ölçüme göre değişim yazar: yeşil hedefe doğru, kırmızı tersine.', '"Tüm ölçümler"e dokunarak geçmişi aç.'],
  },
  '/takip': {
    title: 'Takip',
    intro: 'Antrenman yükü ve katılım: günlük, haftalık, aylık.',
    steps: [
      'Grubu ve dönemi (gün / hafta / ay) seç.',
      'Yük: kulüp antrenmanı, program, salon programı ve antrenman günlüğü seanslarından (süre × RPE) hesaplanır.',
      'Kırmızı / sarı işaretler ani yük artışı ya da düşük katılımı gösterir.',
      'Bir sporcuya dokunarak ayrıntısına git.',
      '"Excel\'e aktar" ile özet, yoklama, durum, yük, test, CMJ, GPS, randevu ve günlük sayfalarını tek dosyada indir.',
    ],
  },
  '/gelen-kutusu': {
    title: 'Mesajlar',
    steps: [
      'Soldaki listeden sporcuyu seç ve yaz.',
      '"Duyuru" ile bir gruba ya da herkese toplu mesaj gönder.',
      'Okunmamış mesajlar kalın ve sayılı görünür.',
    ],
  },
  '/cmj': {
    title: 'CMJ yorgunluk kontrolü',
    intro: 'Sıçrama yüksekliği kişisel ortalamanın %5 altı dikkat, %10 altı yorgun sayılır.',
    steps: [
      'Ölçümün altındaki 3P kartıyla sıçrama mekaniğini (Position, Pattern, Power) kaydedebilirsin.',
      'Grubu seç; son 7 günün durumu listede görünür.',
      'Ölçüm yapmak için sporcuyu seç, "Ölç"e bas.',
      'Kamera ile: telefonu yere sabitle, sporcu kadrajda sıçrasın. "◀ 1 kare / 1 kare ▶" ile ayakların yerden kesildiği ve yere değdiği kareyi bul, işaretle; yükseklik hesaplanır.',
      'Ya da yüksekliği cm olarak elle yaz (ör. 38,5).',
      'Sonuç kaydedilir; video cihazdan çıkmaz, sadece sonuç saklanır.',
    ],
  },
  '/danisanlar': {
    title: 'Paket ve randevu',
    intro: 'Bireysel danışanların paketleri, randevuları, ödemeleri ve online randevu saatleri.',
    steps: [
      'Sayfa üç sekmedir: Randevular (gün gün), Danışanlar (paket ve ödeme), Boş saatler (online randevu).',
      '"Danışanlar" sekmesinden danışanı seç; bilgileri açılır.',
      '"+ Paket": paket adı, seans sayısı (süreli paketse boş), başlangıç / bitiş ve ücret → "Paketi kaydet".',
      '"+ Randevu": tarih, saat, süre; tekrar eden randevu için "Kaç hafta tekrar" → "Randevuyu kaydet". Randevu sonrası Yapıldı / Gelmedi işaretle.',
      'Sporcu salon programında bir günün en az yarısını tamamlayınca paketinden 1 seans kendiliğinden düşer; aynı gün randevusu varsa ikinci kez düşmez. Yanlış düşen seansı randevularda "İptal" yaparak geri al.',
      '"+ Ödeme": tutar ve tarih → "Ödemeyi kaydet". Kalan borç kendiliğinden hesaplanır.',
      'Online randevu: "Boş saatler" sekmesinde "Saatleri aç" ile boş saatlerini aç; sporcu ve veli bu saatlerden kendisi randevu alır.',
      '"Yenilenecek paketler" seansı ya da süresi bitmek üzere olanları gösterir.',
    ],
    tips: ['Paketin bitmesine az kalınca sporcuya, veliye ve sana otomatik hatırlatma gider.', 'Sporcu en geç 24 saat önce iptal edebilir.'],
  },
  '/fitness-yaz': {
    title: 'Salon programı',
    intro: 'Salon üyeleri için gün gün program; haftalık hacim ve kuvvet takibi.',
    steps: [
      '"Üye seç" ile sporcuyu seç.',
      'Program adını ve hafta sayısını yaz.',
      'Her gün için gün adını yaz, "Egzersiz ekle" ile kas grubu ve hareketi seç (listede yoksa kendin yaz).',
      'Set, tekrar, dinlenme ve başlangıç ağırlığını gir, kaydet.',
      'Üyenin girdiği ağırlıklardan tahmini 1RM ve haftalık hacim grafiği oluşur.',
      'Yeni blok için "Yeni program olarak başlat"ı kullan.',
    ],
  },
  '/hesap': {
    title: 'Hesabım',
    steps: [...HESAP_ORTAK, 'Silme talepleri Sporcular sayfasında görünür; onaylamadan önce ödemeleri Excel\'e aktar.'],
  },

  // ───────── SPORCU ─────────
  '/ana': {
    title: 'Ana sayfa',
    steps: [
      'Üstteki 4 büyük düğme: Bugünkü antrenmanım, Antrenman günlüğüm, Hocama yaz, Gelişimimi gör.',
      'Bugünün programı, maça kalan gün ve haftalık özetin burada.',
      'Her sabah "Bugün nasılsın?" kartından günlük durumunu gir (30 saniye).',
      'Kartlara dokunarak ilgili sayfaya geç.',
      'Diğer sayfalar telefonda Hesabım ekranında listelenir.',
    ],
  },
  '/durum': {
    title: 'Bugün nasılsın?',
    steps: [
      'Nefes çalışması: sakinleşme 6-4-10, aktivasyon 4-2-X ya da kutu nefesi 4-4-4-4; en çok 5 dakika.',
      'Sirkadiyen kontrol: sabah gün ışığı, kafeini ertele, ölçülü stres pratiği. Yük ya da stres yüksekse beslenme kartı çıkar.',
      'Kas ağrısını 1 ya da 2 işaretlersen Pillar Prep hazırlık sırası (yumuşak doku → mobilite → stabilite) ve uyku/beslenme hatırlatması çıkar.',
      'Uyku, enerji, kas ağrısı, stres ve moral için 1–5 arası seç.',
      'Uyku saatini gir. Dünkü antrenmanın zorluğunu (RPE) yazmadıysan o da burada sorulur.',
      'Kaydet. Antrenörün bugünkü durumunu görür; düşük değerlerde seni uyarır.',
      'Ağrın varsa "Sakatlık ve ağrı" sayfasından bildir.',
    ],
  },
  '/program': {
    title: 'Antrenmanım',
    steps: [
      'Üstteki günlerden birini seç; antrenörünün o güne gönderdiği program açılır. Program maç günlerine göre kendiliğinden ayarlanır.',
      'Yaptığın hareketin kutusunu işaretle. Açılan "Sonuç" kutusuna sonucunu yaz (ör. 4,31 sn · 65 kg · 8 tekrar); kutudan çıkınca kaydedilir.',
      'Hareketin yanındaki "▶ Video" düğmesine dokun, nasıl yapılacağını izle (antrenörün video eklediyse).',
      'Bitince "Antrenmanı tamamladım"a bas. Zorluğu (RPE 1–10) ve süreyi yarım saat sonra ana sayfanda soracağız; bildirim açıksa haber de gelir.',
      'Salon programın varsa "Salon programım" kartından ağırlıklarını gir.',
    ],
    tips: ['Antrenörün sonuçlarını ve zorluk puanını görür; yükün buna göre hesaplanır.', 'Kulüpte maçın varsa "Maçlarım"dan gir; programın ona göre düzenlenir.'],
  },
  '/maclarim': {
    title: 'Maçlarım',
    steps: [
      'Kulüp maçının tarihini ve rakibi gir, kaydet.',
      'MD günlerin ve programın bu maça göre kendiliğinden ayarlanır.',
      'Yanlış girdiğin maçı silebilirsin.',
    ],
  },
  '/testler': {
    title: 'Testlerim',
    steps: [
      'Her testin son değerini, seviyeni (yaş ve cinsiyet normuna göre) ve gelişimini görürsün.',
      'Bir teste dokununca tüm ölçümlerin grafiği açılır.',
      '"Kartı paylaş / indir" ile gelişim kartını resim olarak kaydet ya da paylaş.',
      'Rozetler ve gelişim profili için alttaki bağlantıları kullan.',
    ],
  },
  '/rozetler': { title: 'Rekorlar ve rozetler', steps: ['Düzenli kayıt ve test gelişimiyle rozet kazanırsın.', 'Kilitli rozetin altında nasıl kazanılacağı yazar.'] },
  '/gelisim': { title: 'Gelişim profilim', steps: ['Teknik, taktiksel, fiziksel, psikolojik ve sosyal alanlarda kendini değerlendir ve kaydet.', 'Antrenörünün notunu da burada görürsün.'] },
  '/sicrama': {
    title: 'Sıçrama testi (CMJ)',
    intro: 'Günlük yorgunluk kontrolü: sonucun kişisel ortalamanla karşılaştırılır.',
    steps: [
      'Telefonu yere sabitle, kadrajda ayaklarının göründüğünden emin ol.',
      'Kaydı başlat, ellerin belde sıçra.',
      '"◀ 1 kare / 1 kare ▶" ile ayaklarının yerden kesildiği ve yere değdiği kareyi bul, işaretle; yükseklik hesaplanır. İstersen değeri elle yaz.',
      'Kaydet. Video telefonundan çıkmaz; sadece sonuç kaydedilir.',
    ],
  },
  '/sakatlik': {
    title: 'Sakatlık ve ağrı',
    steps: [
      'Aktif ağrı ya da sakatlık varsa bölgeye göre Pillar Prep hazırlık sırası görünür. Tedavi programı değildir.',
      'Vücut haritasında ağrıyan bölgelere dokun; birden fazla bölge seçebilirsin, tekrar dokununca seçim kalkar. Sonra ağrı şiddetini seç.',
      'Kısa açıklama yaz ve bildir; antrenörün hemen görür.',
      'Antrenörün sahaya dönüş aşamalarını işaretledikçe ilerlemeni burada görürsün.',
    ],
  },
  '/gunluk': {
    title: 'Antrenman günlüğü',
    steps: [
      'Antrenörünün planladığı seanslar "Planlanan" ve "Bugün ve öncesi" başlıklarında listelenir.',
      'Bir seansı aç; hedefler gri, senin dolduracağın sonuç hücreleri (ör. Time) boş görünür.',
      'Her seti yaptıkça sonucu yaz ve satırın sonundaki kutuyu işaretle; satır yeşil olur.',
      'Fazladan set yaptıysan "+ Add set" ile ekle (önceki setin hedefleri kopyalanır).',
      'Seansla ilgili notunu "Seans notu" alanına yaz.',
      'Bitince "Seansı tamamla"ya bas, süreyi yaz. Zorluk (RPE 1–10) yarım saat sonra ana sayfanda sorulur; geçmiş günün seansında hemen yazılır.',
      'Kendi antrenmanını kaydetmek için "+ Kendi seansımı oluştur"a bas.',
    ],
    tips: ['Telefonda tabloyu sağa kaydırabilirsin; set numaraları solda sabit kalır.', '"Collapse all" tüm blokları kapatır.'],
  },
  '/takibim': { title: 'Takibim', steps: ['Günlük, haftalık ve aylık antrenman yükünü ve katılımını görürsün.', 'Yük; kulüp antrenmanı, program ve günlük seanslarından (süre × RPE) hesaplanır.', 'Ani artışlar işaretlenir; yorgunsan antrenörünle konuş.'] },
  '/mesajlar': { title: 'Mesajlar', steps: ['Antrenörüne buradan yaz.', 'Grup duyuruları da burada görünür.', 'Bildirimleri açtıysan yeni mesajda telefonuna bildirim gelir.'] },
  '/kulup': {
    title: 'Kulüp antrenmanım',
    steps: [
      'Kulüpte yaptığın antrenman ya da maçı seç, süresini ve zorluğunu (RPE) gir.',
      'İçeriği (taktik, kondisyon…) ve nasıl hissettiğini işaretle.',
      'Ağrın olduysa işaretle ve not yaz; antrenörün görür.',
    ],
  },
  '/gps': { title: 'GPS verilerim', steps: ['Antrenörünün onayladığı maç ve antrenman GPS verilerini görürsün.', 'Mesafe, yüksek hızda koşu, sprint, max hız ve ivmelenmeler seans seans listelenir.'] },
  '/fitness': {
    title: 'Salon programım',
    steps: [
      'Dinlenme sayacı set tamamlanınca kendiliğinden başlar; süre dolunca ekranda uyarı çıkar, destekleyen telefonlar titrer.',
      'En altta antrenörünün analiz notları ve beceri onayların var; yaşam ve takvim notunu (okul, sınav, yolculuk) kendin yazabilirsin.',
      'Günü seç; hareketler set, tekrar ve dinlenmeyle listelenir.',
      'Bitirdiğin sete dokun; yeşil olur ve dinlenme sayacı altta açılır. Tekrar ya da ağırlık farklıysa kalem düğmesiyle yalnız o seti düzenle.',
      'Tüm setler bitince hareket kendiliğinden kaydedilir. Yarım kalan setler için "Günü kaydet"e bas.',
      'Hareketin yanındaki ▶ videoyu ve antrenörünün notlarını sayfadan çıkmadan açar.',
      'Haftalar ilerledikçe tahmini 1RM ve hacim grafiğin oluşur.',
    ],
  },
  '/saglik': {
    title: 'Sağlığım',
    steps: [
      'Kilo, bel çevresi, tansiyon, dinlenik nabız ve adım sayısını gir, kaydet.',
      'Grafikler zamanla değişimini gösterir.',
      'Antrenörünün koyduğu hedefleri ve hedefe ne kadar kaldığını görürsün.',
    ],
  },
  '/paketim': {
    title: 'Paketim',
    steps: [
      'Paketinde kaç seans ve kaç gün kaldığını, ödemelerini görürsün. Salon programında bir günün en az yarısını tamamlayınca 1 seans düşer.',
      'Online randevu: antrenörünün açtığı boş saatlerden birini seç, "Randevuyu al"a bas.',
      'Randevunu en geç 24 saat önce "İptal et" ile iptal edebilirsin.',
    ],
  },
  '/hesabim': {
    title: 'Hesabım',
    steps: [
      ...HESAP_ORTAK,
      'Veli daveti: velin için kod oluştur ve ona ilet. Velin veli hesabıyla bu kodu girince gelişimini takip eder.',
      'Telefonda alt çubukta olmayan sayfalar da burada listelenir.',
    ],
  },

  // ───────── VELİ ─────────
  '/cocugum': {
    title: 'Çocuğum',
    steps: [
      'Birden fazla çocuğunuz varsa üstten seçin.',
      'Son 7 günün hazır olma ve uyku özeti, yorgunluk (CMJ) ve sakatlık takibini görürsünüz.',
      'Raporlar, ödemeler ve antrenöre yazma alttaki hızlı erişimde ve alt menüde.',
      'Yeni çocuk eklemek için çocuğunuzun hesabında oluşturduğu kodu Hesap sayfasına girin.',
    ],
    tips: ['Veli hesabı sadece görüntüler; kayıtları sporcu ve antrenör girer.'],
  },
  '/odemeler': {
    title: 'Paket ve ödeme',
    steps: [
      'Paketin kalan seansını, bitiş tarihini ve ödemeleri görürsünüz.',
      'Online randevu: açık saatlerden birini seçip "Randevuyu al"a basın.',
      'Randevuyu en geç 24 saat önce iptal edebilirsiniz.',
    ],
  },
  '/veli-hesap': {
    title: 'Hesap',
    steps: [
      'Çocuk ekle: çocuğunuzun Hesabım sayfasında oluşturduğu 6 haneli kodu girin.',
      ...HESAP_ORTAK,
    ],
  },

  // ───────── ORTAK ─────────
  '/aylik/': {
    title: 'Aylık gelişim raporu',
    steps: [
      '"Önceki ay" / "Sonraki ay" ile ayı seçin.',
      'Katılım, antrenman yükü, sıçrama ve test değişimi özetlenir.',
      '"Yazdır / PDF kaydet" ile raporu yazdırın ya da PDF olarak saklayın.',
    ],
  },
  '/salon/': {
    title: 'Salon programı (PDF ve paylaş)',
    steps: [
      'Sporcunun kayıtlı salon programını tablo hâlinde gösterir: süperset etiketi, doz, tempo, yük/şiddet ve dinlenme.',
      '"WhatsApp\'ta PDF gönder" telefonun paylaş menüsünü açar; WhatsApp\'ı ve kişiyi seç, program PDF dosyası olarak gider. "PDF indir" dosyayı cihaza kaydeder.',
      'PDF A4 boyutundadır; program tek sayfaya sığmazsa sonraki sayfadan devam eder.',
      'Kaydedilmemiş değişiklikler burada görünmez: önce programı kaydet.',
    ],
  },
  '/rapor/': {
    title: 'Ölçüm raporu',
    steps: [
      'Rapor sporcunun ölçümlerini norm seviyeleri ve ilk ölçüme göre değişimle gösterir.',
      'Antrenörsen "Yapay zekâ yorumu oluştur" ile rapora Türkçe değerlendirme ekleyebilirsin (sporcu adı gönderilmez).',
      '"Yazdır / PDF kaydet" ile raporu kaydet ya da veliye ver.',
    ],
  },
};

export function helpFor(path: string): Help | undefined {
  const p = path.replace(/\/+$/, '') || '/';
  if (HELP[p]) return HELP[p];
  const k = Object.keys(HELP).find((x) => x.endsWith('/') && p.startsWith(x));
  return k ? HELP[k] : undefined;
}

/** "i" düğmesinde önce açılan 3 maddelik kavram kartı: o ekrandaki terimlerin sade açıklaması */
export type Concept = { t: string; d: string };
const LOAD: Concept[] = [
  { t: 'AU (yük birimi)', d: 'Antrenman süresi (dakika) × zorluk (RPE). Örnek: 60 dakika × 7 = 420 AU.' },
  { t: 'Akut / kronik oran', d: 'Son 7 günün yükü ÷ son 4 haftanın haftalık ortalaması. 0,80–1,30 dengeli, 1,31–1,49 artan yük, 1,50 ve üstü yoğun yük. 4 haftalık geçmiş yoksa gösterilmez. Sakatlık tahmini değildir, tek başına karar verdirmez.' },
  { t: 'Bilgi eksik', d: 'Süresi ya da zorluğu yazılmamış antrenmanın yükü hesaplanmaz ve 0 sayılmaz. Antrenör gerçek değeri Takip ekranındaki Düzelt düğmesiyle yazabilir; eski değer geçmişte kalır.' },
  { t: 'Monotoni', d: 'Haftanın günleri birbirine ne kadar benziyor. 2’nin üstü: her gün aynı zorlukta, kolay gün az.' },
];
const CMJ: Concept[] = [
  { t: 'CMJ', d: 'Yerinde dikey sıçrama. Yüksekliğin kendi ortalamanla karşılaştırılması yorgunluk hakkında fikir verir.' },
  { t: '−%5: Dikkat', d: 'Kişisel ortalamanın %5 ya da daha fazla altı: hafif düşüş, yakından izle.' },
  { t: '−%10: Yorgun', d: 'Kişisel ortalamanın %10 ya da daha fazla altı: belirgin düşüş, yükü gözden geçir. En az 3 günlük ölçüm gerekir.' },
];
export const CONCEPTS: Record<string, Concept[]> = {
  '/veli-rapor': LOAD, '/takip': LOAD, '/takibim': LOAD,
  '/cmj': CMJ, '/sicrama': CMJ,
  '/durum': [
    { t: '1–5 puanlama', d: '1 en kötü, 5 en iyi. Kas ağrısında ve streste de 5 “yok” demektir.' },
    { t: 'RPE (1–10)', d: 'Dünkü antrenmanın sana ne kadar zor geldiği. 1 çok kolay, 10 yapabileceğinin en fazlası.' },
    { t: 'Toplam puan', d: '5 sorunun toplamı, en çok 25. 18 ve üstü “hazır” sayılır.' },
  ],
  '/fitness': [
    { t: 'Set kutucukları', d: 'Dokununca set tamamlanır. Kalem düğmesi ya da uzun basma yalnız o setin tekrarını ve ağırlığını değiştirir.' },
    { t: 'Hacim', d: 'Tamamlanan her setin ağırlığı × tekrarı, hepsinin toplamı. 4 set × 5 tekrar × 60 kg = 1 200 kg.' },
    { t: 'Tempo', d: 'Hareketin saniyeleri: iniş - altta bekleme - kalkış - üstte bekleme. Örnek: 3-1-1-0.' },
  ],
  '/ana': [
    { t: 'MD günleri', d: 'Maç gününe göre sayım. MD maç günü, MD-2 maça 2 gün var, MD+1 maçtan sonraki gün.' },
    { t: 'Bugünkü antrenmanım', d: 'Programında bugüne düşen gün ya da sıradaki bitmemiş gün. 0/4: 4 hareketten 0’ı tamamlandı.' },
    { t: 'Seri', d: 'Günlük durumunu üst üste kaç gün girdiğin.' },
  ],
  '/cocugum': [
    { t: 'Hazır olma', d: 'Uyku, enerji, kas ağrısı, stres ve moral puanlarının toplamı; en çok 25.' },
    { t: 'Yorgunluk (CMJ)', d: 'Yerinde sıçrama yüksekliği, çocuğunuzun kendi ortalamasıyla karşılaştırılır. −%5 dikkat, −%10 yorgun.' },
    { t: 'Öne çıkan gelişim', d: 'Son 30 günde kırılan test rekorları ve Tanita kas / yağ değişimi. Yalnız kayıtlı ölçümlerden hesaplanır.' },
  ],
  '/panel': [
    { t: 'Acil sağlık (kırmızı)', d: 'Yeni ağrı ya da sakatlık bildirimi ve kulüp raporundaki ağrı. Dokununca bildirim, son CMJ ve aktif program birlikte açılır. “Değerlendirildi” satırı listeden düşürür, sakatlık kaydını değiştirmez.' },
    { t: 'Onay ve iletişim (sarı)', d: 'Onay bekleyen kayıtlar ve okunmamış mesajlar.' },
    { t: 'Planlama (gri)', d: 'Biten paketler, programı ya da profil bilgisi eksik sporcular. “Hatırlat” hazır mesaj açar, kendiliğinden göndermez.' },
  ],
  '/sporcu/': [LOAD[0], LOAD[1], { t: 'CMJ uyarısı', d: 'Sıçrama kişisel ortalamanın %5 altındaysa Dikkat, %10 altındaysa Yorgun.' }],
};
export function conceptsFor(path: string): Concept[] | undefined {
  const p = path.replace(/\/+$/, '') || '/';
  return CONCEPTS[p] ?? CONCEPTS[Object.keys(CONCEPTS).find((x) => x.endsWith('/') && p.startsWith(x)) ?? ''];
}
