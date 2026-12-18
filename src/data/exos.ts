// EXOS hareketleri: antrenörün verdiği listelerden (Pillar Prep EXOS-PP-001…024, Movement Prep EXOS-MP-001…070, Plyometrics EXOS-PLY-001…014).
// Yalnız kaynakta yazan bilgi tutulur: "Kaynakta belirtilmemiş" / "Doğrulanamıyor" olan alanlar alınmadı.
// inferred: kaynakta alt kategori etiketi yok, listede içeriğine göre sınıflandırılmış.

export type ExosCat = 'Pillar Prep' | 'Movement Prep' | 'Plyometrics';
export type ExosEx = { id: string; cat: ExosCat; sub: string; en: string; tr: string; purpose: string; pattern: string | null; equipment: string[]; sources: string[]; inferred: boolean };

const PP1 = 'Pillar Prep Presentation-EXOS 1.pdf', MP4 = 'Movement Prep Presentation EXOS 4.pdf', ACC = 'Accleration 13.pdf', ABS = 'Absolute Speed Presentation 20.pdf',
  MDS = 'Multidirectional Speed Presentation 25.pdf', MDP = 'Multidirectional Speed  Sample Programs 26.pdf', PERF = 'PERFORMANCE 31.pdf';
type Row = [string, string, string, string, string, string, string[], string[], (0 | 1)?];

const PP: Row[] = [
  ['001', 'Soft Tissue', 'Soft Tissue: Latissimus Dorsi', 'Yumuşak Doku Uygulaması: Latissimus Dorsi (Geniş Sırt Kası)', 'Üst gövde (Upper Quarter - Option A) için yumuşak doku hazırlığı (25-60 sn)', '', [], [PP1, PERF]],
  ['002', 'Soft Tissue', 'Soft Tissue: Pec Minor', 'Yumuşak Doku Uygulaması: Pectoralis Minor (Küçük Göğüs Kası)', 'Üst gövde (Upper Quarter - Option B) için yumuşak doku hazırlığı (25-60 sn)', '', [], [PP1, PERF]],
  ['003', 'Soft Tissue', 'Soft Tissue: Lateral Quad', 'Yumuşak Doku Uygulaması: Lateral Kuadriseps (Dış Ön Uyluk)', 'Alt gövde (Lower Quarter - Option A) için yumuşak doku hazırlığı (25-60 sn)', '', [], [PP1, PERF]],
  ['004', 'Soft Tissue', 'Soft Tissue: Posterior Hip', 'Yumuşak Doku Uygulaması: Arka Kalça', 'Alt gövde (Lower Quarter - Option B) için yumuşak doku hazırlığı (25-60 sn)', '', [], [PP1, PERF]],
  ['005', 'Soft Tissue', 'Soft Tissue: Calves, Quads, Glutes, Thoracic Spine, Pecs', 'Yumuşak Doku Uygulaması: Baldırlar, Kuadriseps, Kalça, Torasik Omurga, Göğüs', 'İvmelenme (Acceleration) seansı öncesi yumuşak doku hazırlığı (her bölge 1x20 sn)', '', [], [ACC, PERF]],
  ['006', 'Soft Tissue', 'Soft Tissue: Calves, Quads, Glutes, Thoracic Spine, Lats', 'Yumuşak Doku Uygulaması: Baldırlar, Kuadriseps, Kalça, Torasik Omurga, Geniş Sırt Kası', 'Maksimum Sürat (Absolute Speed) ve Çok Yönlü Sürat (Multidirectional Speed) seansları öncesi yumuşak doku hazırlığı (her bölge 1x20 sn)', '', [], [ABS, MDS, MDP, PERF]],
  ['007', 'Mobility', 'T-Spine Variations', 'Torasik Omurga Mobilite Varyasyonları', 'Üst gövde (Upper Quarter - Option A) için torasik omurga mobilitesi (6-8 tekrar)', 'Torasik omurga mobilitesi', [], [PP1, PERF]],
  ['008', 'Mobility', 'Bench Lat/T-Spine Stretch', 'Sehpada Latissimus Dorsi / Torasik Omurga Esnetme', 'Üst gövde (Upper Quarter - Option B) için latissimus dorsi ve torasik omurga mobilitesi (45-90 sn)', '', ['Bench (Sehpa)'], [PP1, PERF]],
  ['009', 'Mobility', 'RFE QHF Stretch / Quad-Hip-Flexor Stretch w/ Rear Foot Elevated', 'Arka Ayak Yükseltilmiş Kuadriseps ve Kalça Fleksörü Esnetme', 'Alt gövde (Lower Quarter - Option A) ve Maksimum Sürat (Absolute Speed) seansı için kalça/uyluk mobilitesi (45-90 sn veya her iki taraf 1x6 tekrar)', 'Kalça ve ayak bileği mobilitesi', [], [PP1, PERF]],
  ['010', 'Mobility', 'Adductor Stretch', 'Adduktor (İç Bacak) Esnetme', 'Alt gövde (Lower Quarter - Option B) için kalça/adduktor mobilitesi (45-90 sn)', '', [], [PP1, PERF]],
  ['011', 'Mobility', 'Closed Chain Ankle Dorsiflexion', 'Kapalı Kinetik Zincir Ayak Bileği Dorsifleksiyonu', 'İvmelenme seansı öncesi ayak bileği mobilitesi (her iki taraf 1x8 tekrar)', 'Ayak bileği dorsifleksiyonu', [], [ACC, PERF]],
  ['012', 'Mobility', 'Quad-Hip-Flexor Stretch', 'Kuadriseps ve Kalça Fleksörü Esnetme', 'İvmelenme seansı öncesi kalça mobilitesi (her iki taraf 1x6 tekrar)', 'Kalça mobilitesi', [], [ACC, PERF]],
  ['013', 'Mobility', 'Quad-Hip-Flexor Stretch @ Different Angles', 'Farklı Açılarda Kuadriseps ve Kalça Fleksörü Esnetme', 'Çok Yönlü Sürat (Multidirectional Speed) seansları öncesi farklı açılarda kalça mobilitesi (her iki taraf 1x6 tekrar)', 'Kalça mobilitesi', [], [MDS, MDP]],
  ['014', 'Mobility', '90/90 Thoracic Mobility', '90/90 Torasik Mobilite', 'İvmelenme, Maksimum Sürat ve Çok Yönlü Sürat seansları öncesi torasik omurga mobilitesi (her iki taraf 1x6 tekrar)', 'Torasik omurga rotasyonu / mobilitesi', [], [ACC, MDP, PERF]],
  ['015', 'Mobility', 'Quadruped + Adductor Stretch w/ Thoracic Rotation', 'Dört Ayak Pozisyonunda Torasik Rotasyonlu Adduktor Esnetme', 'Çok Yönlü Sürat (Crossover odaklı) seansı öncesi kalça ve torasik omurga mobilitesi (her iki taraf 1x6 tekrar)', 'Kalça ve torasik rotasyon mobilitesi', [], [MDS, MDP]],
  ['016', 'Stability', 'Kettlebell Armbar', 'Kettlebell Armbar', 'Üst gövde (Upper Quarter - Option A) için stabilizasyon (20-35 sn tutuş)', 'Omuz ve gövde stabilizasyonu', ['Kettlebell'], [PP1, PERF]],
  ['017', 'Stability', 'Side Sit/8-Month Posture', 'Yan Oturuş / 8 Aylık Gelişimsel Postür', 'Üst gövde (Upper Quarter - Option B) için stabilizasyon (6-8 tekrar x 2-3 sn tutuş)', 'Gövde ve omuz stabilizasyonu', [], [PP1, PERF]],
  ['018', 'Stability', 'Turkish Get Up Bridge', 'Turkish Get Up Köprüsü', 'Alt gövde (Lower Quarter - Option A) için stabilizasyon (6-8 tekrar x 2-3 sn tutuş)', 'Kalça ve gövde stabilizasyonu', [], [PP1, PERF]],
  ['019', 'Stability', 'DNS Star', 'DNS Yıldız Stabilizasyonu', 'Alt gövde (Lower Quarter - Option B) için stabilizasyon (15-30 sn veya 6-8 tekrar)', 'Gövde ve kalça stabilizasyonu', [], [PP1, PERF]],
  ['020', 'Stability', 'Glute Bridge Marching', 'Kalça Köprüsünde Yürüyüş (Glute Bridge Marching)', 'İvmelenme seansı öncesi gövde ve kalça stabilizasyonu (her iki taraf 1x10 tekrar)', 'Kalça ve gövde stabilizasyonu', [], [ACC, PERF]],
  ['021', 'Stability', 'Long Lever 1 Leg Glute Bridge', 'Uzun Kaldıraçlı Tek Bacak Kalça Köprüsü', 'Maksimum Sürat (Absolute Speed) seansı öncesi gövde ve kalça stabilizasyonu (her iki taraf 1x10 tekrar)', 'Kalça ve gövde stabilizasyonu', [], [PERF]],
  ['022', 'Stability', 'Pillar Bridge with Arm Lift', 'Kol Kaldırmalı Pillar Köprüsü', 'İvmelenme seansı öncesi gövde ve kalça stabilizasyonu (her iki taraf 1x5 tekrar)', 'Gövde stabilizasyonu', [], [ACC, PERF]],
  ['023', 'Stability', 'Plank w/ Arm Lift', 'Kol Kaldırmalı Plank', 'Maksimum Sürat (1x6 tekrar) ve Çok Yönlü Sürat (1x8 tekrar) seansları öncesi gövde stabilizasyonu', 'Gövde stabilizasyonu', [], [MDS, MDP, PERF]],
  ['024', 'Stability', 'Star Pattern w/ Reach', 'Uzanmalı Yıldız Paterni', 'Çok Yönlü Sürat (Multidirectional Speed) seansları öncesi gövde ve kalça hazırlığı (her iki taraf 1x8 tekrar)', 'Çok yönlü stabilizasyon ve uzanma', [], [MDS, MDP], 1],
];

const GM = 'General Movement', GA = 'Glute Activation', DF = 'Dynamic Flexibility', MS = 'Movement Skill Integration', NA = 'Neural Activation';
const MB = ['Mini Band'];
const MP: Row[] = [
  ['001', GM, 'Light Jog / Jog (slow pace)', 'Hafif Tempo Koşu', 'Vücut ısısını yükseltmek ve seans için zihinsel hazırlık yapmak (2 dk)', '', [], [MP4]],
  ['002', GM, 'Jumping Jacks', 'Jumping Jacks (Sıçrayarak Kol ve Bacak Açma)', 'Kardiyo ve ağırlık antrenmanı öncesi vücut ısısını yükseltmek (1x30 sn)', '', [], [MP4]],
  ['003', GM, 'Jumping Rope / Jump Rope', 'İp Atlama', 'Kardiyo ve ağırlık antrenmanı öncesi vücut ısısını yükseltmek (1x1-2 dk)', '', ['Jump Rope (Atlama İpi)'], [MP4]],
  ['004', GM, 'Body Weight Squat / Squat (body weight)', 'Vücut Ağırlığıyla Squat', 'Vücut ısısını yükseltmek ve ağırlık antrenmanı öncesi genel hareket hazırlığı (1x30 sn)', 'Squat', [], [MP4]],
  ['005', GM, 'Elliptical, Stationary Bike, Treadmill, Rower, or Versaclimber', 'Eliptik, Sabit Bisiklet, Koşu Bandı, Kürek veya Versaclimber', 'Ağırlık antrenmanı öncesi yük bindirmeyen ESD ekipmanı ile genel ısınma (2-3 dk)', '', ['Elliptical', 'Stationary Bike', 'Treadmill', 'Rower', 'Versaclimber'], [MP4]],
  ['006', GM, 'Easy Skip - Forward', 'Hafif İleri Sekme (Skip)', 'Sürat antrenmanı öncesi doğrusal vücut ağırlığı hareketi ile ısınma', 'Linear', [], [MP4]],
  ['007', GM, 'Easy Skip - Backwards', 'Hafif Geriye Sekme (Skip)', 'Sürat antrenmanı öncesi vücut ağırlığı hareketi ile ısınma', '', [], [MP4]],
  ['008', GM, 'Carioca', 'Carioca (Çapraz Adımlama)', 'Sürat antrenmanı öncesi çok yönlü vücut ağırlığı hareketi ile ısınma', 'Multidirectional', [], [MP4]],
  ['009', GA, 'Glute Bridge - 1 Leg w/ Hip Flexion-Extension', 'Kalça Fleksiyon-Ekstansiyonlu Tek Bacak Kalça Köprüsü', 'Proksimal kalça stabilitesini hedeflemek ve kinetik bağlantıyı desteklemek', 'Hip flexion/extension', [], [MP4]],
  ['010', GA, 'Glute Bridge Marching', 'Kalça Köprüsünde Yürüyüş', 'Proksimal kalça stabilitesini hedeflemek ve kinetik bağlantıyı desteklemek', '', [], [MP4]],
  ['011', GA, 'Hip Flexion', 'Kalça Fleksiyonu', 'Proksimal kalça stabilitesini hedeflemek ve kinetik bağlantıyı desteklemek', 'Hip flexion', [], [MP4]],
  ['012', GA, 'Mini Band – Straight Leg Walk', 'Mini Bant ile Düz Bacak Yürüyüşü', 'Proksimal kalça stabilitesini hedeflemek ve kinetik bağlantıyı desteklemek', '', MB, [MP4]],
  ['013', GA, 'Glute Bridge w/ Mini Band', 'Mini Bantlı Kalça Köprüsü', 'Ağırlık antrenmanı öncesi kalça aktivasyonu ve proksimal kalça stabilitesi', '', MB, [MP4]],
  ['014', GA, 'Glute Bridge – 1 Leg w/ Activation', 'Aktivasyonlu Tek Bacak Kalça Köprüsü', 'Ağırlık antrenmanı öncesi tek bacak kalça aktivasyonu', '', [], [MP4]],
  ['015', GA, 'Mini Band - External Rotation', 'Mini Bant ile Eksternal Rotasyon', 'Ağırlık antrenmanı öncesi kalça aktivasyonu', 'External rotation', MB, [MP4]],
  ['016', GA, 'Glute Bridge - 1 Leg w/ Leg Lock', 'Bacak Kilitlemeli Tek Bacak Kalça Köprüsü', 'Sürat antrenmanı öncesi kalça aktivasyonu', '', [], [MP4]],
  ['017', GA, 'Mini Band – 3 Way Hlp', 'Mini Bant ile 3 Yönlü Kalça Aktivasyonu', 'Sürat antrenmanı öncesi kalça aktivasyonu', '', MB, [MP4]],
  ['018', GA, 'Glute Bridge – Supine Straight Leg Marching w/ Hip Flexion', 'Sırtüstü Kalça Fleksiyonlu Düz Bacak Köprü Yürüyüşü', 'Sürat antrenmanı öncesi kalça aktivasyonu', 'Hip flexion', [], [MP4]],
  ['019', GA, 'Linear March - Tall w/o Mini-band', 'Mini Bantsız Yüksek Doğrusal Yürüyüş', 'Kalça aktivasyonu (her iki taraf 1x10 tekrar)', 'Linear', [], [MP4]],
  ['020', GA, '1 Leg Hip-Abduction: Standing w/o mini-band', 'Mini Bantsız Ayakta Tek Bacak Kalça Abdüksiyonu', 'Kalça aktivasyonu (her iki taraf 1x10 tekrar)', 'Hip abduction', [], [MP4]],
  ['021', GA, 'Int./Ext. Rotation - 2 Legs w/ Mini-band', 'Mini Bantlı Çift Bacak İnternal/Eksternal Rotasyon', 'Ağırlık antrenmanı öncesi bilateral kalça aktivasyonu (1x12 tekrar)', 'Hip internal/external rotation', MB, [MP4]],
  ['022', GA, 'Low Lateral March w/ Mini-band / Lateral Low March with mini-band', 'Mini Bantlı Alçak Yanal Yürüyüş', 'Ağırlık ve Çok Yönlü Sürat antrenmanları öncesi kalça aktivasyonu (her iki taraf 1x10-12 tekrar)', 'Lateral', MB, [MP4, MDS, MDP]],
  ['023', GA, 'Low March w/ Mini-band', 'Mini Bantlı Alçak Yürüyüş', 'İvmelenme (1x10m/yds) ve Çok Yönlü Sürat (1x10 tekrar) öncesi doğrusal kalça aktivasyonu', 'Linear', MB, [ACC, MDS, MDP, PERF], 1],
  ['024', GA, 'Lateral March w/ Mini-band', 'Mini Bantlı Yanal Yürüyüş', 'İvmelenme seansı öncesi yanal kalça aktivasyonu (1x10m/yds)', 'Lateral', MB, [ACC, PERF], 1],
  ['025', GA, 'Tall Walk with mini-band', 'Mini Bantlı Yüksek Yürüyüş', 'Maksimum Sürat (Absolute Speed) seansı öncesi kalça aktivasyonu (her iki taraf 1x10 tekrar)', 'Linear', MB, [PERF], 1],
  ['026', GA, 'Lateral Talk Walk with mini-band', 'Mini Bantlı Yanal Yüksek Yürüyüş', 'Maksimum Sürat (Absolute Speed) seansı öncesi yanal kalça aktivasyonu (her iki taraf 1x10 tekrar)', 'Lateral', MB, [PERF], 1],
  ['027', GA, '1 Leg Abduction with mini-band', 'Mini Bantlı Tek Bacak Abdüksiyon', 'Çok Yönlü Sürat (Crossover odaklı) seansı öncesi kalça aktivasyonu (her iki taraf 1x10 tekrar)', 'Hip abduction', MB, [MDS, MDP], 1],
  ['028', DF, 'Knee Hug - Alternating in Place', 'Yerinde Değişmeli Diz Çekme (Knee Hug)', 'Mevcut eklem hareket açıklığında hareket etmek ve hareket şekillerini prova etmek', 'Hip flexion', [], [MP4]],
  ['029', DF, 'Heel to Glute - Moving forward w/ Arm Reach', 'Kol Uzanmalı İleri Yürüyerek Topuk Kalçaya Esnetme', 'Mevcut eklem hareket açıklığında hareket etmek ve hareket şekillerini prova etmek', 'Linear', [], [MP4]],
  ['030', DF, 'Inverted Hamstring - w/ Diagonal Arm Reach / Inverted Hamstring Stretch + Diagonal Reach', 'Çapraz Kol Uzanmalı Ters Hamstring Esnetme', 'Dinamik esneklik ve çok yönlü sürat seansı öncesi kalça fleksiyon/ekstansiyon hazırlığı (her iki taraf 1x4 tekrar)', 'Hip flexion/extension', [], [MP4, MDS, MDP]],
  ['031', DF, 'Toe Touch, Squat and Reach', 'Parmak Ucuna Dokunma, Squat ve Uzanma', 'Ağırlık antrenmanı öncesi dinamik esneklik', 'Squat / Hip flexion', [], [MP4]],
  ['032', DF, 'Knee Hug to Lunge w/ Twist', "Diz Çekmeden Rotasyonlu Lunge'a Geçiş", 'Ağırlık antrenmanı öncesi dinamik esneklik', 'Lunge / Rotation', [], [MP4]],
  ['033', DF, 'Leg Cradle to Drop Lunge', "Bacak Beşiğinden (Leg Cradle) Drop Lunge'a Geçiş", 'Ağırlık antrenmanı öncesi dinamik esneklik', 'Lunge / Hip rotation', [], [MP4]],
  ['034', DF, "World's Greatest Stretch", "World's Greatest Stretch", 'Sürat antrenmanı öncesi dinamik esneklik', '', [], [MP4]],
  ['035', DF, 'Inverted Hamstring w/ Arm Reach', 'Kol Uzanmalı Ters Hamstring Esnetme', 'Sürat antrenmanı öncesi dinamik esneklik', 'Hip flexion/extension', [], [MP4]],
  ['036', DF, 'Lateral Lunge to Drop Lunge', "Yanal Lunge'dan Drop Lunge'a Geçiş", 'Sürat antrenmanı öncesi dinamik esneklik', 'Lateral / Multidirectional', [], [MP4]],
  ['037', DF, 'Forward Lunge + Side Reach', 'İleri Lunge + Yan Uzanma', 'Dinamik esneklik ve ivmelenme öncesi kalça hazırlığı (her iki taraf 1x5 tekrar)', 'Lunge', [], [MP4, ACC, PERF]],
  ['038', DF, 'Quad Stretch + Reach', 'Kuadriseps Esnetme + Uzanma', 'Dinamik esneklik, ivmelenme ve maksimum sürat öncesi hazırlık (her iki taraf 1x3-5 tekrar)', 'Hip extension', [], [MP4, ACC, PERF]],
  ['039', DF, 'Inverted Hamstring Stretch + Knee Hug / Inverted Hamstring Stretch Knee Hugs', 'Ters Hamstring Esnetme + Diz Çekme', 'Dinamik esneklik, ivmelenme, maksimum sürat ve çok yönlü sürat öncesi kalça hazırlığı (1x5 tekrar)', 'Hip flexion/extension', [], [MP4, ACC, MDP, PERF]],
  ['040', DF, 'Deep Squat + Hamstring Stretch', 'Derin Squat + Hamstring Esnetme', 'Ağırlık antrenmanı öncesi kalça fleksiyon ve ekstansiyon odaklı dinamik esneklik (1x5 tekrar)', 'Squat / Hip flexion', [], [MP4]],
  ['041', DF, 'Hand Walks', 'El Yürüyüşü (Hand Walks)', 'Ağırlık antrenmanı öncesi dinamik esneklik (1x5 tekrar)', '', [], [MP4]],
  ['042', DF, 'Reverse Lunge + Side Reach', 'Geriye Lunge + Yan Uzanma', 'Ağırlık antrenmanı öncesi dinamik esneklik (her iki taraf 1x5 tekrar)', 'Lunge', [], [MP4]],
  ['043', DF, "Inverted Hamstring Stretch + Arms (T's)", 'Kollar T Pozisyonunda Ters Hamstring Esnetme', 'Ağırlık antrenmanı öncesi dinamik esneklik (her iki taraf 1x5 tekrar)', 'Hip flexion/extension', [], [MP4]],
  ['044', DF, 'Forward Lunge + Side Reach + Knee Hug', 'İleri Lunge + Yan Uzanma + Diz Çekme', 'Maksimum Sürat seansı öncesi doğrusal kalça hazırlığı (her iki taraf 1x5 tekrar)', 'Lunge / Hip flexion', [], [PERF], 1],
  ['045', DF, 'Forward Lunge + Thoracic Rotation', 'İleri Lunge + Torasik Rotasyon', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi torasik rotasyon ve kalça hazırlığı (her iki taraf 1x5 tekrar)', 'Lunge / Thoracic rotation', [], [MDS, MDP], 1],
  ['046', DF, 'Leg Cradle', 'Bacak Beşiği (Leg Cradle)', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi kalça rotasyon hazırlığı (her iki taraf 1x5 tekrar)', 'Hip rotation', [], [MDS, MDP], 1],
  ['047', DF, 'Forward Lunge with Reach', 'Uzanmalı İleri Lunge', 'Çok Yönlü Sürat (Crossover) seansı öncesi hazırlık (her iki taraf 1x4 tekrar)', 'Lunge', [], [MDS, MDP], 1],
  ['048', DF, 'Lateral Lunge - Alternating', 'Değişmeli Yanal Lunge', 'Çok Yönlü Sürat (Crossover) seansı öncesi hazırlık (her iki taraf 1x4 tekrar)', 'Lateral lunge', [], [MDS, MDP], 1],
  ['049', MS, 'Ankle Skip', 'Ayak Bileği Sekmesi (Ankle Skip)', 'Kardiyo öncesi beceri provası ve hız/kuvvet maruziyetini artırma', 'Skipping', [], [MP4]],
  ['050', MS, 'Pillar Skip – Linear Acceleration', 'Pillar Sekme – Doğrusal İvmelenme', 'Kardiyo öncesi beceri provası ve hız/kuvvet maruziyetini artırma', 'Linear', [], [MP4]],
  ['051', MS, 'Power Skip – Vertical', 'Dikey Güç Sekmesi (Power Skip)', 'Kardiyo öncesi beceri provası ve hız/kuvvet maruziyetini artırma', 'Vertical', [], [MP4]],
  ['052', MS, 'Pillar March - in Place / Marching (in place)', 'Yerinde Pillar Yürüyüşü (Marching)', 'Ağırlık antrenmanı öncesi yerinde yürüyüş beceri entegrasyonu (1x10 sn)', 'Marching', [], [MP4]],
  ['053', MS, 'Skipping (in place)', 'Yerinde Sekme (Skipping)', 'Ağırlık antrenmanı öncesi yerinde sekme beceri entegrasyonu (1x15 sn)', 'Skipping', [], [MP4]],
  ['054', MS, 'Light load repetitions of primary movement (warm up sets)', 'Ana Hareketin Hafif Yüklü Tekrarları (Isınma Setleri)', 'Ağırlık antrenmanı öncesi ana hareketin düşükten yükseğe doğru ısınma tekrarları', '', [], [MP4]],
  ['055', MS, 'Linear Marching', 'Doğrusal Yürüyüş (Linear Marching)', 'Doğrusal yürüyüş beceri entegrasyonu (1-2x15m/yds)', 'Linear', [], [MP4, PERF]],
  ['056', MS, 'Linear Skipping', 'Doğrusal Sekme (Linear Skipping)', 'Doğrusal sekme beceri entegrasyonu (1x15m/yds)', 'Linear', [], [MP4]],
  ['057', MS, 'Linear Marching + Skipping', 'Doğrusal Yürüyüş + Sekme', 'İvmelenme seansı öncesi doğrusal yürüyüş ve sekme geçişi (1x5+10m/yds)', 'Linear', [], [ACC, PERF], 1],
  ['058', MS, 'Pop-Float-Skip', 'Pop-Float-Skip', 'Maksimum Sürat (Absolute Speed) seansı öncesi doğrusal sekme entegrasyonu (4x15m/yds)', 'Linear', [], [PERF], 1],
  ['059', MS, 'Lateral Marching', 'Yanal Yürüyüş (Lateral Marching)', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal yürüyüş entegrasyonu (2x10m/yds)', 'Lateral', [], [MDP], 1],
  ['060', MS, 'Lateral Skipping', 'Yanal Sekme (Lateral Skipping)', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal sekme entegrasyonu (2x10m/yds)', 'Lateral', [], [MDP], 1],
  ['061', MS, 'Crossover Marching', 'Çapraz Yürüyüş (Crossover Marching)', 'Çok Yönlü Sürat (Crossover) seansı öncesi çapraz yürüyüş entegrasyonu (2x10m/yds)', 'Crossover / Multidirectional', [], [MDS, MDP], 1],
  ['062', MS, 'Crossover Skipping', 'Çapraz Sekme (Crossover Skipping)', 'Çok Yönlü Sürat (Crossover) seansı öncesi çapraz sekme entegrasyonu (2x15m/yds)', 'Crossover / Multidirectional', [], [MDS, MDP], 1],
  ['063', NA, 'Tall Pogos - bilateral', 'Çift Bacak Yüksek Pogo Sıçraması', 'Hızlı tepkili hareketler ve düşük seviyeli pliometrik nöral aktivasyon (1x10 sn)', 'Vertical / Bilateral', [], [MP4]],
  ['064', NA, 'Tall Pogos - unilateral', 'Tek Bacak Yüksek Pogo Sıçraması', 'Hızlı tepkili hareketler ve düşük seviyeli pliometrik nöral aktivasyon (her bacak 1x5 sn)', 'Vertical / Unilateral', [], [MP4]],
  ['065', NA, 'Drop Squat', 'Drop Squat', 'İvmelenme seansı öncesi hızlı tepkili nöral aktivasyon (1x5 tekrar)', 'Squat', [], [ACC, PERF], 1],
  ['066', NA, 'Drop Squat to 2" Runs', "Drop Squat'tan 2 İnç Koşuya Geçiş", 'İvmelenme seansı öncesi hızlı tepkili nöral aktivasyon (1x3 tekrar)', 'Linear', [], [ACC, PERF], 1],
  ['067', NA, 'Pogos-Straight Leg', 'Düz Bacak Pogo Sıçraması', 'Maksimum Sürat (Absolute Speed) seansı öncesi nöral aktivasyon (2x10 sn)', 'Linear / Vertical', [], [PERF], 1],
  ['068', NA, 'Drop Squat - 2 to 1 Leg', 'Çift Bacaktan Tek Bacağa Drop Squat', 'Çok Yönlü Sürat seansları öncesi nöral aktivasyon (her iki taraf 1x4 tekrar)', 'Multidirectional', [], [MDS, MDP], 1],
  ['069', NA, 'Drop Squat to Lateral Pogos', "Drop Squat'tan Yanal Pogo Sıçramasına Geçiş", 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal nöral aktivasyon (1x3 tekrar)', 'Lateral', [], [MDP], 1],
  ['070', NA, 'Drop Squat to Rot. Pogos', "Drop Squat'tan Rotasyonel Pogo Sıçramasına Geçiş", 'Çok Yönlü Sürat (Crossover) seansı öncesi rotasyonel nöral aktivasyon (1x3 tekrar)', 'Rotational', [], [MDS, MDP], 1],
];

// Plyometrics: alt kategoriler kaynakta EXOS değişkenlerine (yön / vurgu) göre yorumlanmış → hepsi inferred
const LV = 'Linear / Vertical', LH = 'Linear / Horizontal', TV = 'Lateral / Vertical', TH = 'Lateral / Horizontal';
const HU = ['Hurdle'];
const PLY: Row[] = [
  ['001', LV, 'NCM Vertical Jump', 'Karşı Hareketsiz Dikey Sıçrama', 'İvmelenme seansı kapsamında dikey kuvvet üretimi (2x5 tekrar)', 'Jump / Linear / Vertical / Non-countermovement', [], [ACC, PERF], 1],
  ['002', LV, 'CM Vertical Jump', 'Karşı Hareketli Dikey Sıçrama', 'İvmelenme seansı kapsamında dikey kuvvet üretimi (2x5 tekrar)', 'Jump / Linear / Vertical / Countermovement', [], [ACC, PERF], 1],
  ['003', LH, 'CM Horizontal Jump', 'Karşı Hareketli Yatay Sıçrama', 'İvmelenme seansı kapsamında yatay kuvvet üretimi (2x5 tekrar)', 'Jump / Linear / Horizontal / Countermovement', [], [ACC, PERF], 1],
  ['004', LH, 'CM Horizontal Broad-Hop / CM Horizontal Broad Hop', 'Karşı Hareketli Tek Bacak Yatay Uzun Sıçrama', 'İvmelenme seansı kapsamında tek bacak yatay kuvvet üretimi (her iki taraf 2x5 tekrar)', 'Hop / Linear / Horizontal / Countermovement', [], [ACC, PERF], 1],
  ['005', LV, 'CM Vertical Hurdle Jump', 'Karşı Hareketli Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında dikey kuvvet üretimi (1x6 tekrar)', 'Jump / Linear / Vertical / Countermovement', HU, [PERF], 1],
  ['006', LV, 'Double Contact Vertical Hurdle Jump', 'Çift Temaslı Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında dikey kuvvet üretimi (2x6 tekrar)', 'Jump / Linear / Vertical / Double Contact', HU, [PERF], 1],
  ['007', LV, 'Continuous Vertical Hurdle Jump', 'Sürekli Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında dikey kuvvet üretimi (2x6 tekrar)', 'Jump / Linear / Vertical / Continuous', HU, [PERF], 1],
  ['008', LV, 'CM Vertical Hurdle Hop', 'Karşı Hareketli Tek Bacak Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında tek bacak dikey kuvvet üretimi (2x6 tekrar)', 'Hop / Linear / Vertical / Countermovement', HU, [PERF], 1],
  ['009', LV, 'Continuous Vertical Hurdle Hop', 'Sürekli Tek Bacak Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında tek bacak dikey kuvvet üretimi (2x6 tekrar)', 'Hop / Linear / Vertical / Continuous', HU, [PERF], 1],
  ['010', TV, 'CM Vertical Lateral Jump', 'Karşı Hareketli Dikey Yanal Sıçrama', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal pliometrik hazırlık (her iki taraf 1x4 tekrar)', 'Jump / Lateral / Vertical / Countermovement', [], [MDP], 1],
  ['011', TH, 'CM Horizontal Lateral Jump', 'Karşı Hareketli Yatay Yanal Sıçrama', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal pliometrik hazırlık (her iki taraf 1x4 tekrar)', 'Jump / Lateral / Horizontal / Countermovement', [], [MDP], 1],
  ['012', TH, 'CM Horizontal Lateral Jump Quick & Stick', 'Karşı Hareketli Yatay Yanal Sıçrama (Hızlı ve Sabitleme)', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal kuvvet üretimi ve sabitleme (her iki taraf 1x4 tekrar)', 'Jump / Lateral / Horizontal / Countermovement', [], [MDP], 1],
  ['013', TV, 'CM Vertical Lateral Bound', 'Karşı Hareketli Dikey Yanal Bound', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal bound çalışması (her iki taraf 2x3 tekrar)', 'Bound / Lateral / Vertical / Countermovement', [], [MDP], 1],
  ['014', TH, 'CM Horizontal Lateral Bound', 'Karşı Hareketli Yatay Yanal Bound', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yatay yanal bound çalışması (her iki taraf 2x3 tekrar)', 'Bound / Lateral / Horizontal / Countermovement', [], [MDP], 1],
];

const build = (cat: ExosCat, pre: string, rows: Row[]): ExosEx[] => rows.map(([n, sub, en, tr, purpose, pattern, equipment, sources, inf]) =>
  ({ id: `EXOS-${pre}-${n}`, cat, sub, en, tr, purpose, pattern: pattern || null, equipment, sources, inferred: !!inf }));

export const EXOS: ExosEx[] = [...build('Pillar Prep', 'PP', PP), ...build('Movement Prep', 'MP', MP), ...build('Plyometrics', 'PLY', PLY)];

// Program editöründeki gruplar. k: programda saklanan grup anahtarı (önceden kaydedilenler PP_* ile uyumlu)
export const EXOS_GROUPS: { k: string; cat: ExosCat; sub: string; l: string }[] = [
  { k: 'PP_Soft', cat: 'Pillar Prep', sub: 'Soft Tissue', l: 'Yumuşak doku' },
  { k: 'PP_Mob', cat: 'Pillar Prep', sub: 'Mobility', l: 'Mobilite' },
  { k: 'PP_Stab', cat: 'Pillar Prep', sub: 'Stability', l: 'Stabilizasyon' },
  { k: 'MP_Gen', cat: 'Movement Prep', sub: GM, l: 'Genel hareket' },
  { k: 'MP_Glute', cat: 'Movement Prep', sub: GA, l: 'Kalça aktivasyonu' },
  { k: 'MP_Dyn', cat: 'Movement Prep', sub: DF, l: 'Dinamik esneklik' },
  { k: 'MP_Skill', cat: 'Movement Prep', sub: MS, l: 'Hareket becerisi entegrasyonu' },
  { k: 'MP_Neural', cat: 'Movement Prep', sub: NA, l: 'Nöral aktivasyon' },
  { k: 'PLY_LinV', cat: 'Plyometrics', sub: LV, l: 'Doğrusal · dikey' },
  { k: 'PLY_LinH', cat: 'Plyometrics', sub: LH, l: 'Doğrusal · yatay' },
  { k: 'PLY_LatV', cat: 'Plyometrics', sub: TV, l: 'Yanal · dikey' },
  { k: 'PLY_LatH', cat: 'Plyometrics', sub: TH, l: 'Yanal · yatay' },
];
export const EXOS_CATS: ExosCat[] = ['Pillar Prep', 'Movement Prep', 'Plyometrics'];
export const isExosGroup = (k: string) => EXOS_GROUPS.some((g) => g.k === k);

/** Gruptaki hareket (aynı ad iki modülde olabilir: Glute Bridge Marching) */
export const exosOf = (name: string, groupKey: string) => {
  const g = EXOS_GROUPS.find((x) => x.k === groupKey);
  return g ? EXOS.find((x) => x.cat === g.cat && x.sub === g.sub && x.en === name) : undefined;
};
/** Amaç metni ")" ile bitiyorsa son parantezdeki doz (kaynaktaki gibi); yoksa boş */
export const doseOf = (p: ExosEx) => (p.purpose.endsWith(')') ? p.purpose.slice(p.purpose.lastIndexOf('(') + 1, -1) : '');
