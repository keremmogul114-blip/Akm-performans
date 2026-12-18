// EXOS hareketleri: antrenörün verdiği listelerden (Pillar Prep EXOS-PP-001…024, Movement Prep EXOS-MP-001…070, Plyometrics EXOS-PLY-001…014,
// Medicine Ball EXOS-MB-001…030, Energy Systems Development EXOS-ESD-001…005, Regeneration EXOS-REG-001…007).
// steps: kaynakta yazan uygulama/protokol satırları (ESD, Regeneration)..
// Yalnız kaynakta yazan bilgi tutulur: "Kaynakta belirtilmemiş" / "Doğrulanamıyor" olan alanlar alınmadı.
// inferred: kaynakta alt kategori etiketi yok, listede içeriğine göre sınıflandırılmış.

export type ExosCat = 'Pillar Prep' | 'Movement Prep' | 'Plyometrics' | 'Medicine Ball' | 'ESD' | 'Regeneration';
export type ExosEx = { id: string; cat: ExosCat; sub: string; en: string; tr: string; purpose: string; pattern: string | null; equipment: string[]; sources: string[]; inferred: boolean; steps: string[]; grp: string };

const PP1 = 'Pillar Prep Presentation-EXOS 1.pdf', MP4 = 'Movement Prep Presentation EXOS 4.pdf', ACC = 'Accleration 13.pdf', ABS = 'Absolute Speed Presentation 20.pdf',
  MDS = 'Multidirectional Speed Presentation 25.pdf', MDP = 'Multidirectional Speed  Sample Programs 26.pdf', PERF = 'PERFORMANCE 31.pdf';
type Row = [string, string, string, string, string, string, string[], string[], (0 | 1)?, string[]?];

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

const MBP = 'Med Ball Practicals 12.pdf', PH1 = 'Phase 1 Practicals 32.pdf', PMB = 'Plyometrics and Med Ball Presentation 7.pdf';
const BALL = ['Medicine Ball'];
const MEDBALL: Row[] = [
  ['001', 'Rotational / Perpendicular', 'Medicine Ball Perpendicular Rotational Throw - Standing', 'Ayakta Sağlık Topu Dik (Perpendicular) Rotasyonel Atış', 'Ayakta dik açılı rotasyonel sağlık topu atışı', 'Rotational / Perpendicular / Standing', BALL, [MBP]],
  ['002', 'Rotational / Perpendicular', 'Medicine Ball Perpendicular Shot - Standing', 'Ayakta Sağlık Topu Dik (Perpendicular) İtme/Atış (Shot)', 'Ayakta dik açılı rotasyonel sağlık topu itişi', 'Rotational / Perpendicular / Standing', BALL, [MBP]],
  ['003', 'Rotational / Perpendicular', 'Medicine Ball Perpendicular Shot To Base', 'Base Pozisyonuna Sağlık Topu Dik (Perpendicular) İtme/Atış', 'Base pozisyonuna geçişli dik açılı sağlık topu itişi', 'Rotational / Perpendicular / Base Position', BALL, [MBP]],
  ['004', 'Rotational / Parallel', 'Medicine Ball Parallel Rotational Throw - Half Kneeling Contralateral', 'Yarım Diz Çökmüş Kontralateral Paralel Rotasyonel Sağlık Topu Atışı', 'Yarım diz çökmüş kontralateral duruşta paralel rotasyonel atış', 'Rotational / Parallel / Half Kneeling Contralateral', BALL, [MBP]],
  ['005', 'Rotational / Parallel', 'Medicine Ball Parallel Rotational Throw - Half Kneeling Ipsilateral', 'Yarım Diz Çökmüş İpsilateral Paralel Rotasyonel Sağlık Topu Atışı', 'Yarım diz çökmüş ipsilateral duruşta paralel rotasyonel atış', 'Rotational / Parallel / Half Kneeling Ipsilateral', BALL, [MBP]],
  ['006', 'Rotational / Parallel', 'Medicine Ball Parallel Rotational Throw - Standing Non-Counter Movement', 'Ayakta Karşı Hareketsiz Paralel Rotasyonel Sağlık Topu Atışı', 'Ayakta karşı hareketsiz (NCM) paralel rotasyonel atış', 'Rotational / Parallel / Standing / Non-countermovement', BALL, [MBP]],
  ['007', 'Rotational / Parallel', 'Medicine Ball Parallel Rotational Throw - Standing', 'Ayakta Paralel Rotasyonel Sağlık Topu Atışı', 'Ayakta paralel rotasyonel sağlık topu atışı', 'Rotational / Parallel / Standing', BALL, [MBP]],
  ['008', 'Mentorship Practicals - Med Ball', 'Medicine Ball Overhead Rotational Slam - Staggered Stance', 'Asimetrik Duruşta (Staggered Stance) Baş Üstü Rotasyonel Sağlık Topu Çarpma', 'Asimetrik duruşta baş üstü rotasyonel sağlık topu çarpma', 'Rotational / Staggered Stance', BALL, [PH1]],
  ['009', 'Mentorship Practicals - Med Ball', 'Medicine Ball Chest Pass - Staggered Stance', 'Asimetrik Duruşta Sağlık Topu Göğüs Pası', 'Asimetrik duruşta doğrusal göğüs pası', 'Linear / Staggered Stance', BALL, [PH1]],
  ['010', 'Linear Focus (Advanced Early Off-Season)', 'Single Leg Chest Pass / Medicine Ball Chest Pass - Single Leg', 'Tek Bacak Üzerinde Sağlık Topu Göğüs Pası', 'Tek bacak duruşta doğrusal göğüs pası (2x6-8 tekrar)', 'Linear / Single Leg', BALL, [PERF, PMB, PH1]],
  ['011', 'Mentorship Practicals - Med Ball', 'Medicine Ball Chest Pass - Base to Step', 'Base Pozisyonundan Adımlayarak Sağlık Topu Göğüs Pası', 'Base pozisyonundan öne adımlayarak göğüs pası', 'Linear / Base to Step', BALL, [PH1]],
  ['012', 'Mentorship Practicals - Med Ball', 'Medicine Ball Overhead Pass - Staggered Stance', 'Asimetrik Duruşta Baş Üstü Sağlık Topu Pası', 'Asimetrik duruşta baş üstü sağlık topu pası', 'Linear / Staggered Stance', BALL, [PH1]],
  ['013', 'Linear Focus (General Novice)', 'Half Kneeling Chest Pass', 'Yarım Diz Çökmüş Sağlık Topu Göğüs Pası', 'Yeterlilik (Competence) odaklı yarım diz çökmüş doğrusal göğüs pası (2x6-8 tekrar)', 'Linear / Half Kneeling', BALL, [PERF, PMB]],
  ['014', 'Linear Focus (General Novice)', 'Base Position Parallel Hip Throw', 'Base Pozisyonunda Paralel Kalça Atışı', 'Yeterlilik odaklı base pozisyonunda paralel kalça atışı (2x6-8 tekrar)', 'Rotational / Parallel / Base Position', BALL, [PERF, PMB]],
  ['015', 'Linear Focus (Advanced Early Off-Season)', 'High Split Chest Pass', 'Yüksek Split Pozisyonunda Göğüs Pası', 'Yüksek split duruşta doğrusal göğüs pası (2x6-8 tekrar)', 'Linear / High Split', BALL, [PERF, PMB]],
  ['016', 'Linear Focus (Advanced Early Off-Season)', 'Granny Toss Vertical', 'Dikey Alttan Atış (Granny Toss Vertical)', 'Dikey düzlemde sağlık topu fırlatma (2x3-5 tekrar)', 'Linear / Vertical', BALL, [PERF, PMB]],
  ['017', 'Multi Focus (General Novice & Advanced Early Off-Season)', 'High Split Perpendicular Throw', 'Yüksek Split Pozisyonunda Dik (Perpendicular) Atış', 'Yüksek split duruşta dik açılı rotasyonel atış (2x6-8 veya 2x8-10 tekrar)', 'Rotational / Perpendicular / High Split', BALL, [PERF, PMB]],
  ['018', 'Multi Focus (General Novice)', 'Base Position Perpendicular Hip Throw', 'Base Pozisyonunda Dik (Perpendicular) Kalça Atışı', 'Base pozisyonunda dik açılı kalça atışı (2x6-8 tekrar)', 'Rotational / Perpendicular / Base Position', BALL, [PERF, PMB]],
  ['019', 'Multi Focus (Advanced Early Off-Season)', 'Perpendicular Shoulder Throw', 'Dik (Perpendicular) Omuz Atışı', 'Dik açılı omuz hizasından atış (2x6-8 tekrar)', 'Rotational / Perpendicular', BALL, [PERF, PMB]],
  ['020', 'Multi Focus (Advanced Early Off-Season)', 'Shuffle to Perpendicular Shoulder Throw', 'Yanal Adımlama (Shuffle) ile Dik (Perpendicular) Omuz Atışı', 'Yanal adımlama sonrası dik açılı omuz atışı (2x6-8 tekrar)', 'Rotational / Perpendicular / Shuffle', BALL, [PERF, PMB]],
  ['021', 'Absolute Speed (Advanced Early Off-Season)', 'High Split Linear Throw', 'Yüksek Split Pozisyonunda Doğrusal Atış', 'Yüksek split duruşta doğrusal atış (2x6-8 tekrar)', 'Linear / High Split', BALL, [PERF, PMB]],
  ['022', 'Absolute Speed (Advanced Early Off-Season)', 'Single Leg Linear Throw', 'Tek Bacak Üzerinde Doğrusal Atış', 'Tek bacak duruşta doğrusal atış (2x6-8 tekrar)', 'Linear / Single Leg', BALL, [PERF, PMB]],
  ['023', 'Absolute Speed (Advanced Early Off-Season)', 'Low to High Split Linear Throw', 'Alçaktan Yükseğe Split Pozisyonunda Doğrusal Atış', 'Alçaktan yükseğe geçişli doğrusal atış (2x6-8 tekrar)', 'Linear / Low to High Split', BALL, [PERF, PMB]],
  ['024', 'Linear Focus (General Novice - Capacity)', 'Base Position Chest Pass', 'Base Pozisyonunda Göğüs Pası', 'Kapasite odaklı base pozisyonunda göğüs pası (2x6-8 tekrar)', 'Linear / Base Position', BALL, [PERF]],
  ['025', 'Linear Focus (General Novice - Capacity)', 'High Split Parallel Throw', 'Yüksek Split Pozisyonunda Paralel Atış', 'Kapasite odaklı yüksek split duruşta paralel atış (2x6-8 tekrar)', 'Rotational / Parallel / High Split', BALL, [PERF]],
  ['026', 'Linear Focus (Advanced Early Off-Season - Capacity)', 'High Split Perpendicular Throw (Inside Leg Forward)', 'Yüksek Split Pozisyonunda Dik Atış (İç Bacak Önde)', 'İç bacak önde yüksek split duruşta dik açılı atış (2x6-8 tekrar)', 'Rotational / Perpendicular / High Split', BALL, [PERF]],
  ['027', 'Linear Focus (Advanced Early Off-Season - Capacity)', 'Granny Toss Horizontal', 'Yatay Alttan Atış (Granny Toss Horizontal)', 'Yatay düzlemde sağlık topu fırlatma (2x3-5 tekrar)', 'Linear / Horizontal', BALL, [PERF]],
  ['028', 'Multi Focus (General Novice - Capacity)', 'Base Position Perpendicular Shoulder Throw Countermovement', 'Base Pozisyonunda Karşı Hareketli Dik Omuz Atışı', 'Base pozisyonunda karşı hareketli dik açılı omuz atışı (2x3-4 tekrar)', 'Rotational / Perpendicular / Base Position / Countermovement', BALL, [PERF]],
  ['029', 'Multi Focus (General Novice - Capacity)', 'Base Position Perpendicular Shoulder Throw Continuous', 'Base Pozisyonunda Sürekli Dik Omuz Atışı', 'Base pozisyonunda sürekli dik açılı omuz atışı (2x6-8 tekrar)', 'Rotational / Perpendicular / Base Position / Continuous', BALL, [PERF]],
  ['030', 'Multi Focus (Advanced Early Off-Season - Capacity)', 'Jump to Perpendicular Shoulder Throw', 'Sıçramalı Dik (Perpendicular) Omuz Atışı', 'Sıçrama ile birleştirilmiş dik açılı omuz atışı (2x6-8 tekrar)', 'Rotational / Perpendicular / Jump', BALL, [PERF]],
];

const ESP = 'ESD Sample Programs 24.pdf', E63 = '6323dd23e0cb2d1ca50ee55b.pdf', ESDP = 'Energy Systems Development Presentation 21.pdf';
const ESD_EQ = ['Treadmill (Incline/Speed)', 'Bike (Gear/RPM)', 'Elliptical (Gear-Level/RPM)', 'Field Based'];
const GREEN_STEPS = (d: string) => [
  `Seçenek 1: 2 dk çalışma / 2 dk dinlenme x 5 tekrar (Toplam: 20 dk, ${d}: %50)`,
  `Seçenek 2: 2 dk çalışma / 1 dk dinlenme x 6 tekrar (Toplam: 18 dk, ${d}: %67)`,
  `Seçenek 3: 3 dk çalışma / 2 dk dinlenme x 4 tekrar (Toplam: 20 dk, ${d}: %60)`,
  `Seçenek 4: 3 dk çalışma / 1 dk dinlenme x 5 tekrar (Toplam: 20 dk, ${d}: %75)`,
  `Seçenek 5: 3 dk çalışma / 2 dk dinlenme x 3 tekrar (Toplam: 15 dk, ${d}: %67)`,
  `Seçenek 6: 4 dk çalışma / 1 dk dinlenme x 4 tekrar (Toplam: 20 dk, ${d}: %80)`,
];
const ESD: Row[] = [
  ['001', 'Green Zone / Capacity', 'ESD Green Zone – Capacity Session', 'ESD Yeşil Bölge – Kapasite Seansı', 'Yüksek hacim ve düşük yoğunluk manipülasyonu ile aerobik/metabolik kapasite gelişimi', 'Machine based (no/reduced/impact) veya Field based (linear/multi)', ESD_EQ, [ESP, E63, ESDP], 0, GREEN_STEPS('Yoğunluk/Density')],
  ['002', 'Green Zone / Intensity', 'ESD Green Zone – Intensity Session', 'ESD Yeşil Bölge – Yoğunluk (Şiddet) Seansı', 'Hacim ve yoğunluk (density) değişkenlerini kullanarak Yeşil Bölge şiddet adaptasyonu sağlamak', 'Machine based (no/reduced/impact) veya Field based (linear/multi)', ESD_EQ, [ESP, E63, ESDP], 0, GREEN_STEPS('Density')],
  ['003', 'Red Zone / Capacity', 'ESD Red Zone – Capacity Session', 'ESD Kırmızı Bölge – Kapasite Seansı', 'Kısa süreli yüksek şiddetli intervallerde tekrarlanabilir kapasite gelişimi', 'Machine based veya Field based (linear/multi)', ESD_EQ, [ESP, E63, ESDP], 0, [
    '8 sn çalışma / 52 sn dinlenme x 8, 10 veya 12 tekrar (Toplam: 8-12 dk)',
    '10 sn çalışma / 50 sn dinlenme x 8, 10 veya 12 tekrar (Toplam: 8-12 dk)',
    '12 sn çalışma / 48 sn dinlenme x 8, 10 veya 12 tekrar (Toplam: 8-12 dk)']],
  ['004', 'Red Zone / Intensity', 'ESD Red Zone – Intensity Session', 'ESD Kırmızı Bölge – Yoğunluk (Şiddet) Seansı', 'Kısa süreli yüksek şiddetli enerji sistemlerinde maksimum çıktı ve şiddet gelişimi', 'Machine based veya Field based (linear/multi)', ESD_EQ, [ESP], 0, ['8 sn çalışma / 52 sn dinlenme protokolü ile uygulanır (tam tablo devamı kaynak kesitinde sınırlı)']],
  ['005', 'Anaerobic - Alactic (ATP / ADP+PCr)', 'Anaerobic Alactic ESD Session', 'Anaerobik Alaktik ESD Seansı', 'ATP ve fosfokreatin (PCr) depolarının tam yenilenmesini hedefleyen kısa süreli yüksek şiddetli çalışma', 'Short duration / High intensity', [], [E63, ESDP], 0, ['<20 sn çalışma / 7-10 dk dinlenme (PCr %100 yenilenmesi için)']],
];

const REG: Row[] = [
  ['001', 'Neural Session', 'Recovery Application Guidelines – Neural Session: Cold Tub', 'Nöral Toparlanma Seansı: Soğuk Su Havuzu (Cold Tub)', 'Ağır yükler veya yüksek sürat içeren antrenmanlar sonrası sinir sisteminin duyusal uyaranları algılama ve yanıt verme yeteneğini geri kazandırmak', '', ['Cold tub'], [PERF], 0, ['Sıcaklık: 51°F / 11°C', 'Süre: 10-15 dk']],
  ['002', 'Neural Session', 'Recovery Application Guidelines – Neural Session: Static Stretching', 'Nöral Toparlanma Seansı: Statik Esnetme', 'Ağır yükler veya yüksek sürat içeren antrenmanlar sonrası sinir sistemi toparlanmasını desteklemek', 'Static Stretching', [], [PERF], 0, ['30 sn x 1-2 set']],
  ['003', 'Mechanical Session', 'Recovery Application Guidelines – Mechanical Session: Soft Tissue', 'Mekanik Toparlanma Seansı: Yumuşak Doku Uygulaması (Foam Rolling / SMR)', 'Orta-ağır yükler ve orta dinlenmeli antrenmanlar sonrası sinir sisteminin duyusal uyaranları algılama ve yanıt verme yeteneğini geri kazandırmak', 'Self-myofascial release', ['Foam Roller'], [PERF], 0, ['Foam rolling veya self-myofascial release (SMR) yöntemiyle 3-4 vücut bölgesine uygulanır']],
  ['004', 'Mechanical Session', 'Recovery Application Guidelines – Mechanical Session: Static Stretching', 'Mekanik Toparlanma Seansı: Statik Esnetme', 'Orta-ağır yükler ve orta dinlenmeli antrenmanlar sonrası mekanik toparlanma sağlamak', 'Static Stretching', [], [PERF], 0, ['30-60 sn x 1-2 set']],
  ['005', 'Mechanical Session', 'Recovery Application Guidelines – Mechanical Session: Dynamic Stretching (AIS, PNF)', 'Mekanik Toparlanma Seansı: Dinamik Esnetme (AIS, PNF)', 'Orta-ağır yükler ve orta dinlenmeli antrenmanlar sonrası mekanik toparlanma sağlamak', 'Dynamic Stretching (AIS / PNF)', [], [PERF], 0, ['3-4 hareket, her hareket 6-8 tekrar x 1-2 set']],
  ['006', 'Mechanical Session', 'Recovery Application Guidelines – Mechanical Session: Compression', 'Mekanik Toparlanma Seansı: Kompresyon Uygulaması', 'Orta-ağır yükler ve orta dinlenmeli antrenmanlar sonrası toparlanmayı desteklemek', '', ['Pneumatic or clothing-based compression'], [PERF], 0, ['Pnömatik veya giysi bazlı kompresyon, 120 mmHg basınç']],
  ['007', 'Metabolic Session', 'Recovery Application Guidelines – Metabolic Session', 'Metabolik Toparlanma Seansı Protokolü', 'Yüksek hacimli veya uzun süreli antrenmanlar sonrası kardiyovasküler ve kas-iskelet sistemlerinin glikojen depolarını yenilemesini ve lokal yumuşak dokuları onarmasını desteklemek', '', [], [PERF], 0, []],
];

// Editör grubu: PP/MP/PLY alt kategoriye göre; Medicine Ball kaynaktaki hareket tipinin ilk kelimesine (Linear / Rotational) göre;
// ESD bölgeye göre; Regeneration seans tipine göre
const SUB_KEY: Record<string, string> = {
  'Soft Tissue': 'PP_Soft', Mobility: 'PP_Mob', Stability: 'PP_Stab',
  [GM]: 'MP_Gen', [GA]: 'MP_Glute', [DF]: 'MP_Dyn', [MS]: 'MP_Skill', [NA]: 'MP_Neural',
  [LV]: 'PLY_LinV', [LH]: 'PLY_LinH', [TV]: 'PLY_LatV', [TH]: 'PLY_LatH',
  'Neural Session': 'REG_Neural', 'Mechanical Session': 'REG_Mech', 'Metabolic Session': 'REG_Meta',
};
const grpOf = (cat: ExosCat, sub: string, pattern: string) =>
  cat === 'Medicine Ball' ? (pattern.startsWith('Rotational') ? 'MB_Rot' : 'MB_Lin')
    : cat === 'ESD' ? (sub.startsWith('Green') ? 'ESD_Green' : sub.startsWith('Red') ? 'ESD_Red' : 'ESD_Ana')
      : SUB_KEY[sub];

const build = (cat: ExosCat, pre: string, rows: Row[]): ExosEx[] => rows.map(([n, sub, en, tr, purpose, pattern, equipment, sources, inf, steps]) =>
  ({ id: `EXOS-${pre}-${n}`, cat, sub, en, tr, purpose, pattern: pattern || null, equipment, sources, inferred: !!inf, steps: steps ?? [], grp: grpOf(cat, sub, pattern) }));

export const EXOS: ExosEx[] = [
  ...build('Pillar Prep', 'PP', PP), ...build('Movement Prep', 'MP', MP), ...build('Plyometrics', 'PLY', PLY),
  ...build('Medicine Ball', 'MB', MEDBALL), ...build('ESD', 'ESD', ESD), ...build('Regeneration', 'REG', REG),
];

// Program editöründeki gruplar. k: programda saklanan grup anahtarı
export const EXOS_GROUPS: { k: string; cat: ExosCat; l: string }[] = [
  { k: 'PP_Soft', cat: 'Pillar Prep', l: 'Yumuşak doku' },
  { k: 'PP_Mob', cat: 'Pillar Prep', l: 'Mobilite' },
  { k: 'PP_Stab', cat: 'Pillar Prep', l: 'Stabilizasyon' },
  { k: 'MP_Gen', cat: 'Movement Prep', l: 'Genel hareket' },
  { k: 'MP_Glute', cat: 'Movement Prep', l: 'Kalça aktivasyonu' },
  { k: 'MP_Dyn', cat: 'Movement Prep', l: 'Dinamik esneklik' },
  { k: 'MP_Skill', cat: 'Movement Prep', l: 'Hareket becerisi entegrasyonu' },
  { k: 'MP_Neural', cat: 'Movement Prep', l: 'Nöral aktivasyon' },
  { k: 'PLY_LinV', cat: 'Plyometrics', l: 'Doğrusal · dikey' },
  { k: 'PLY_LinH', cat: 'Plyometrics', l: 'Doğrusal · yatay' },
  { k: 'PLY_LatV', cat: 'Plyometrics', l: 'Yanal · dikey' },
  { k: 'PLY_LatH', cat: 'Plyometrics', l: 'Yanal · yatay' },
  { k: 'MB_Lin', cat: 'Medicine Ball', l: 'Doğrusal' },
  { k: 'MB_Rot', cat: 'Medicine Ball', l: 'Rotasyonel' },
  { k: 'ESD_Green', cat: 'ESD', l: 'Yeşil bölge' },
  { k: 'ESD_Red', cat: 'ESD', l: 'Kırmızı bölge' },
  { k: 'ESD_Ana', cat: 'ESD', l: 'Anaerobik alaktik' },
  { k: 'REG_Neural', cat: 'Regeneration', l: 'Nöral' },
  { k: 'REG_Mech', cat: 'Regeneration', l: 'Mekanik' },
  { k: 'REG_Meta', cat: 'Regeneration', l: 'Metabolik' },
];
export const EXOS_CATS: ExosCat[] = ['Pillar Prep', 'Movement Prep', 'Plyometrics', 'Medicine Ball', 'ESD', 'Regeneration'];
export const isExosGroup = (k: string) => EXOS_GROUPS.some((g) => g.k === k);

/** Gruptaki hareket (aynı ad iki modülde olabilir: Glute Bridge Marching) */
export const exosOf = (name: string, groupKey: string) => EXOS.find((x) => x.grp === groupKey && x.en === name);
/** Doz: amaç metni ")" ile bitiyorsa son parantez; yoksa kaynakta tek-iki satırlık protokol varsa o; yoksa boş */
export const doseOf = (p: ExosEx) =>
  p.purpose.endsWith(')') ? p.purpose.slice(p.purpose.lastIndexOf('(') + 1, -1) : p.steps.length && p.steps.length <= 2 ? p.steps.join(' · ') : '';
