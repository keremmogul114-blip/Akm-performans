// EXOS hareketleri: antrenörün verdiği listelerden (Pillar Prep EXOS-PP-001…024, Movement Prep EXOS-MP-001…070, Plyometrics EXOS-PLY-001…056, Movement Skills EXOS-MS-001…044, Movement Based Program Design EXOS-MBD-001…044,
// Medicine Ball EXOS-MB-001…030, Energy Systems Development EXOS-ESD-001…005, Regeneration EXOS-REG-001…007).
// steps: kaynakta yazan uygulama/protokol satırları (ESD, Regeneration)..
// Yalnız kaynakta yazan bilgi tutulur: "Kaynakta belirtilmemiş" / "Doğrulanamıyor" olan alanlar alınmadı.
// inferred: kaynakta alt kategori etiketi yok, listede içeriğine göre sınıflandırılmış.

export type ExosCat = 'Pillar Prep' | 'Movement Prep' | 'Plyometrics' | 'Movement Skills' | 'Movement Based Program Design' | 'Medicine Ball' | 'ESD' | 'Regeneration';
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

const MBP = 'Med Ball Practicals 12.pdf', PH1 = 'Phase 1 Practicals 32.pdf', PMB = 'Plyometrics and Med Ball Presentation 7.pdf';
// Plyometrics: 001–019 alt kategorileri kaynakta EXOS değişkenlerine (yön / vurgu) göre yorumlanmış → inferred
const LV = 'Linear / Vertical', LH = 'Linear / Horizontal', TV = 'Lateral / Vertical', TH = 'Lateral / Horizontal', LM = 'Lateral / Medial', D45 = 'Multidirectional / 45 Degree',
  LFN = 'Linear Focus (General Novice)', LFA = 'Linear Focus (Advanced Early Off-Season)', MFN = 'Multi Focus (General Novice)', MFA = 'Multi Focus (Advanced Early Off-Season)',
  ASA = 'Absolute Speed (Advanced Early Off-Season)', MPP = 'Mentorship Practicals - Plyos';
const BALL = ['Medicine Ball'], HU = ['Hurdle'], HU2 = ['Hurdles (2 adet Engel)'], BOX = ['Box (Kutu)'];
const PLY: Row[] = [
  ['001', LV, 'NCM Vertical Jump', 'Karşı Hareketsiz (NCM) Dikey Sıçrama', 'İvmelenme (Acceleration) seansı kapsamında dikey kuvvet üretimi (2x5 tekrar)', 'Jump / Linear / Vertical / Non-countermovement', [], [ACC, PERF], 1],
  ['002', LV, 'CM Vertical Jump', 'Karşı Hareketli (CM) Dikey Sıçrama', 'İvmelenme seansı kapsamında dikey kuvvet üretimi (2x5 tekrar)', 'Jump / Linear / Vertical / Countermovement', [], [ACC, PERF], 1],
  ['003', LH, 'CM Horizontal Jump', 'Karşı Hareketli (CM) Yatay Sıçrama', 'İvmelenme seansı kapsamında yatay kuvvet üretimi (2x5 tekrar)', 'Jump / Linear / Horizontal / Countermovement', [], [ACC, PERF], 1],
  ['004', LH, 'CM Horizontal Broad-Hop / CM Horizontal Broad Hop', 'Karşı Hareketli (CM) Tek Bacak Yatay Uzun Sıçrama', 'İvmelenme seansı kapsamında tek bacak yatay kuvvet üretimi (her iki taraf 2x5 tekrar)', 'Hop / Linear / Horizontal / Countermovement', [], [ACC, PERF], 1],
  ['005', LV, 'CM Vertical Hurdle Jump', 'Karşı Hareketli (CM) Dikey Engel Sıçraması', 'Maksimum Sürat (Absolute Speed) seansı kapsamında dikey kuvvet üretimi (1x6 tekrar)', 'Jump / Linear / Vertical / Countermovement', HU, [PERF], 1],
  ['006', LV, 'Double Contact Vertical Hurdle Jump', 'Çift Temaslı Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında dikey kuvvet üretimi (2x6 tekrar)', 'Jump / Linear / Vertical / Double Contact', HU, [PERF], 1],
  ['007', LV, 'Continuous Vertical Hurdle Jump', 'Sürekli (Continuous) Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında dikey kuvvet üretimi (2x6 tekrar)', 'Jump / Linear / Vertical / Continuous', HU, [PERF], 1],
  ['008', LV, 'CM Vertical Hurdle Hop', 'Karşı Hareketli (CM) Tek Bacak Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında tek bacak dikey kuvvet üretimi (2x6 tekrar)', 'Hop / Linear / Vertical / Countermovement', HU, [PERF], 1],
  ['009', LV, 'Continuous Vertical Hurdle Hop', 'Sürekli (Continuous) Tek Bacak Dikey Engel Sıçraması', 'Maksimum Sürat seansı kapsamında tek bacak dikey kuvvet üretimi (2x6 tekrar)', 'Hop / Linear / Vertical / Continuous', HU, [PERF], 1],
  ['010', TV, 'CM Vertical Lateral Jump', 'Karşı Hareketli Dikey Yanal Sıçrama', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal pliometrik hazırlık (her iki taraf 1x4 tekrar)', 'Jump / Lateral / Vertical / Countermovement', [], [MDP], 1],
  ['011', TH, 'CM Horizontal Lateral Jump', 'Karşı Hareketli Yatay Yanal Sıçrama', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal pliometrik hazırlık (her iki taraf 1x4 tekrar)', 'Jump / Lateral / Horizontal / Countermovement', [], [MDP], 1],
  ['012', TH, 'CM Horizontal Lateral Jump Quick & Stick', 'Karşı Hareketli Yatay Yanal Sıçrama (Hızlı ve Sabitleme)', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal kuvvet üretimi ve sabitleme (her iki taraf 1x4 tekrar)', 'Jump / Lateral / Horizontal / Countermovement', [], [MDP], 1],
  ['013', TV, 'CM Vertical Lateral Bound', 'Karşı Hareketli Dikey Yanal Bound', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yanal bound çalışması (her iki taraf 2x3 tekrar)', 'Bound / Lateral / Vertical / Countermovement', [], [MDP], 1],
  ['014', TH, 'CM Horizontal Lateral Bound', 'Karşı Hareketli Yatay Yanal Bound', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi yatay yanal bound çalışması (her iki taraf 2x3 tekrar)', 'Bound / Lateral / Horizontal / Countermovement', [], [MDP], 1],
  ['015', TH, 'CM Horizontal Lateral Bound Quick & Stick', 'Karşı Hareketli Yatay Yanal Bound (Hızlı ve Sabitleme)', 'Çok Yönlü Sürat (Shuffle/Cut) seansı öncesi hızlı yanal bound ve sabitleme (her iki taraf 2x3 tekrar)', 'Bound / Lateral / Horizontal / Countermovement', [], [MDP], 1],
  ['016', LM, 'Low Hurdle Hop Series: Lateral-Medial and Medial-Lateral (NCM, CM, DC)', 'Alçak Engel Tek Bacak Sıçrama Serisi: Lateral-Medial ve Medial-Lateral', 'Çok Yönlü Sürat (Crossover) seansı öncesi NCM, CM ve DC başlatmalı alçak engel serisi (her iki taraf 1x3 tekrar)', 'Hop / Lateral-Medial / Non-countermovement, Countermovement, Double Contact', ['Low Hurdle (Alçak Engel)'], [MDP, MDS], 1],
  ['017', D45, 'CM 45° Forward Bound', 'Karşı Hareketli 45° İleri Bound', 'Çok Yönlü Sürat (Crossover) seansı öncesi 45° ileri bound serisi (her iki taraf 2x3 tekrar)', 'Bound / 45° Forward / Countermovement', [], [MDP], 1],
  ['018', D45, 'CM 45° Bound to Cut & Stick', "Karşı Hareketli 45° Bound'dan Yön Değiştirme (Cut) ve Sabitleme", 'Çok Yönlü Sürat (Crossover) seansı öncesi 45° bound ve sabitleme (her iki taraf 2x3 tekrar)', 'Bound / 45° / Countermovement', [], [MDP], 1],
  ['019', D45, 'Continuous 45° Bound', 'Sürekli 45° Bound', 'Çok Yönlü Sürat (Crossover) seansı öncesi sürekli 45° bound (her iki taraf 2x4 tekrar)', 'Bound / 45° / Continuous', [], [MDP], 1],
  ['020', LFN, 'Box Jump', 'Kutu Sıçraması (Box Jump)', 'Kapasite ve kuvvet üretimi (Force Expression) odaklı doğrusal sıçrama (2x3 tekrar)', 'Jump / Linear', BOX, [PERF, PMB]],
  ['021', LFN, 'Jump, Hurdles (2)', '2 Engel Üzerinden Çift Bacak Sıçrama', 'Kapasite ve kuvvet üretimi odaklı engel sıçraması (her iki taraf/seri 2x4 tekrar)', 'Jump / Linear', HU2, [PERF, PMB]],
  ['022', LFA, 'Box Blast', 'Box Blast', 'Kapasite ve kuvvet üretimi odaklı ileri düzey kutu sıçraması (2x2-3 tekrar)', 'Jump / Linear', BOX, [PERF, PMB]],
  ['023', LFA, 'Hop, Hurdles (2)', '2 Engel Üzerinden Tek Bacak Sıçrama', 'Kapasite ve kuvvet üretimi odaklı tek bacak engel sıçraması (her iki taraf 2x4 tekrar)', 'Hop / Linear', HU2, [PERF, PMB]],
  ['024', LFA, 'Continuous Linear Bound, Vertical Emphasis', 'Dikey Vurgulu Sürekli Doğrusal Bound', 'Kapasite ve kuvvet üretimi odaklı dikey vurgulu sürekli bound (her iki taraf 2x3 tekrar)', 'Bound / Linear / Vertical / Continuous', [], [PERF, PMB]],
  ['025', MFN, 'CM Lateral Bound', 'Karşı Hareketli Yanal Bound', 'Kapasite ve kuvvet üretimi odaklı çok yönlü yanal bound (2x5 tekrar)', 'Bound / Lateral / Countermovement', [], [PERF, PMB]],
  ['026', MFN, 'CM Lateral Bound Quick Stick', 'Karşı Hareketli Yanal Bound (Hızlı Sabitleme)', 'Kapasite ve kuvvet üretimi odaklı yanal bound ve hızlı sabitleme (2x4 tekrar)', 'Bound / Lateral / Countermovement', [], [PERF, PMB]],
  ['027', MFN, 'CM Rotational Bound', 'Karşı Hareketli Rotasyonel Bound', 'Kapasite ve kuvvet üretimi odaklı rotasyonel bound (2x4 tekrar)', 'Bound / Rotational / Countermovement', [], [PERF, PMB]],
  ['028', MFA, 'CM Lateral Bound to Hop', "Karşı Hareketli Yanal Bound'dan Tek Bacak Sıçramaya (Hop) Geçiş", 'Kapasite ve kuvvet üretimi odaklı yanal bound ve hop kombinasyonu (2x3 tekrar)', 'Bound to Hop / Lateral / Countermovement', [], [PERF, PMB]],
  ['029', MFA, 'Lateral Hurdle Hop', 'Yanal Engel Tek Bacak Sıçraması (Hop)', 'Kapasite ve kuvvet üretimi odaklı yanal engel sıçraması (2x6 tekrar)', 'Hop / Lateral', HU, [PERF, PMB]],
  ['030', MFA, 'CM Rotational Bound to Quick Stick', "Karşı Hareketli Rotasyonel Bound'dan Hızlı Sabitlemeye", 'Kapasite ve kuvvet üretimi odaklı rotasyonel bound ve sabitleme (2x3 tekrar)', 'Bound / Rotational / Countermovement', [], [PERF, PMB]],
  ['031', ASA, 'Continuous Hurdle Hop', 'Sürekli Tek Bacak Engel Sıçraması (Hop)', 'Kapasite ve kuvvet üretimi odaklı sürekli tek bacak engel sıçraması (2x6 tekrar)', 'Hop / Linear / Continuous', HU, [PERF, PMB]],
  ['032', MPP, 'Weight Shift - Lateral to Stabilize (Medicine Ball)', 'Sağlık Topuyla Yanal Ağırlık Aktarımı ve Sabitleme', 'Yanal ağırlık aktarımı ve stabilizasyon', 'Lateral / Weight Shift', BALL, [PH1]],
  ['033', MPP, 'Weight Shift - 45 Degree to Stabilize (Medicine Ball)', 'Sağlık Topuyla 45 Derece Ağırlık Aktarımı ve Sabitleme', '45 derece açıyla ağırlık aktarımı ve stabilizasyon', '45 Degree / Weight Shift', BALL, [PH1]],
  ['034', MPP, 'Lateral Bound - Stabilize (Medicine Ball)', 'Sağlık Topuyla Yanal Bound ve Sabitleme', 'Sağlık topu ile yanal bound ve stabilizasyon', 'Bound / Lateral', BALL, [PH1]],
  ['035', MPP, 'Lateral Bound - Stabilize', 'Yanal Bound ve Sabitleme', 'Yanal bound ve konma stabilizasyonu', 'Bound / Lateral', [], [PH1]],
  ['036', MPP, 'Lateral Bound - Quick/Stabilize', 'Yanal Bound (Hızlı/Sabitleme)', 'Hızlı yanal bound ve stabilizasyon', 'Bound / Lateral', [], [PH1]],
  ['037', MPP, '45 Degree Bound - Stabilize (Medicine Ball)', 'Sağlık Topuyla 45 Derece Bound ve Sabitleme', 'Sağlık topu ile 45 derece bound ve stabilizasyon', 'Bound / 45 Degree', BALL, [PH1]],
  ['038', MPP, '45 Degree Bound - Stabilize', '45 Derece Bound ve Sabitleme', '45 derece bound ve konma stabilizasyonu', 'Bound / 45 Degree', [], [PH1]],
  ['039', MPP, '45 Degree Bound - Quick/Stabilize', '45 Derece Bound (Hızlı/Sabitleme)', 'Hızlı 45 derece bound ve stabilizasyon', 'Bound / 45 Degree', [], [PH1]],
  ['040', MPP, 'Rotational Bound - 90 Degree Countermovement to Stabilize', '90 Derece Karşı Hareketli Rotasyonel Bound ve Sabitleme', '90 derece rotasyonel bound ve stabilizasyon', 'Bound / Rotational / Countermovement', [], [PH1]],
  ['041', MPP, 'Linear Hop - Non-Countermovement to Box', 'Kutuya Karşı Hareketsiz Doğrusal Tek Bacak Sıçrama (Hop)', 'Kutuya doğrusal tek bacak sıçrama (NCM)', 'Hop / Linear / Non-countermovement', BOX, [PH1]],
  ['042', MPP, 'Linear Hop - Countermovement to Box', 'Kutuya Karşı Hareketli Doğrusal Tek Bacak Sıçrama (Hop)', 'Kutuya doğrusal tek bacak sıçrama (CM)', 'Hop / Linear / Countermovement', BOX, [PH1]],
  ['043', MPP, 'Lateral Hop - Countermovement to Box', 'Kutuya Karşı Hareketli Yanal Tek Bacak Sıçrama (Hop)', 'Kutuya yanal tek bacak sıçrama (CM)', 'Hop / Lateral / Countermovement', BOX, [PH1]],
  ['044', MPP, 'Medial Hop - Countermovement to Box', 'Kutuya Karşı Hareketli Medial Tek Bacak Sıçrama (Hop)', 'Kutuya içe doğru (medial) tek bacak sıçrama (CM)', 'Hop / Medial / Countermovement', BOX, [PH1]],
  ['045', MPP, 'Linear Hop - Double Contact Over Hurdle', 'Engel Üzerinden Çift Temaslı Doğrusal Tek Bacak Sıçrama', 'Engel üzerinden çift temaslı doğrusal tek bacak sıçrama', 'Hop / Linear / Double Contact', HU, [PH1]],
  ['046', MPP, 'Linear Hop - Continuous Over Hurdle', 'Engel Üzerinden Sürekli Doğrusal Tek Bacak Sıçrama', 'Engel üzerinden sürekli doğrusal tek bacak sıçrama', 'Hop / Linear / Continuous', HU, [PH1]],
  ['047', MPP, 'Lateral Hop - Continuous Over Hurdle', 'Engel Üzerinden Sürekli Yanal Tek Bacak Sıçrama', 'Engel üzerinden sürekli yanal tek bacak sıçrama', 'Hop / Lateral / Continuous', HU, [PH1]],
  ['048', MPP, 'Medial Hop - Continuous Over Hurdle', 'Engel Üzerinden Sürekli Medial Tek Bacak Sıçrama', 'Engel üzerinden sürekli medial tek bacak sıçrama', 'Hop / Medial / Continuous', HU, [PH1]],
  ['049', MPP, 'Split Squat Jump - Non-Countermovement', 'Karşı Hareketsiz Split Squat Sıçraması', 'Split pozisyonunda karşı hareketsiz sıçrama', 'Jump / Split Squat / Non-countermovement', [], [PH1]],
  ['050', MPP, 'Split Squat Jump - Alternating', 'Değişmeli Split Squat Sıçraması', 'Split pozisyonunda bacak değiştirerek sıçrama', 'Jump / Split Squat / Alternating', [], [PH1]],
  ['051', MPP, 'Drop Squat', 'Drop Squat', 'Eksantrik kuvvet emilimi ve hızlı iniş kontrolü', 'Squat / Eccentric Focus', [], [PH1]],
  ['052', MPP, 'Squat Jump - Countermovement to Box', 'Kutuya Karşı Hareketli Squat Sıçraması', 'Kutuya karşı hareketli squat sıçraması', 'Jump / Squat / Countermovement', BOX, [PH1]],
  ['053', MPP, 'Squat Jump - Countermovement', 'Karşı Hareketli Squat Sıçraması', 'Karşı hareketli squat sıçraması', 'Jump / Squat / Countermovement', [], [PH1]],
  ['054', MPP, 'Depth Jump', 'Derinlik Sıçraması (Depth Jump)', 'Derinlik sıçraması', 'Jump / Depth Jump', BOX, [PH1]],
  ['055', MPP, 'Rotational Jump - 90 Degree Countermovement to Stabilize', '90 Derece Karşı Hareketli Rotasyonel Sıçrama ve Sabitleme', '90 derece rotasyonel sıçrama ve sabitleme', 'Jump / Rotational / Countermovement', [], [PH1]],
  ['056', MPP, 'Rotational Jump - 180 Degree Countermovement to Stabilize', '180 Derece Karşı Hareketli Rotasyonel Sıçrama ve Sabitleme', '180 derece rotasyonel sıçrama ve sabitleme', 'Jump / Rotational / Countermovement', [], [PH1]],
];

// Movement Skills (EXOS-MS-001…044)
const AS21 = 'Absolute Speed  Sample Programs 21.pdf', WALL = ['Wall (Duvar)'], BELT = ['Resistance Belt / Harness (Direnç Kemeri)'];
const APN = 'Acceleration - Pre-Programmed (Non-Reactive)', ARX = 'Acceleration - Random (Reactive)', SPN = 'Absolute Speed - Pre-Programmed (Non-Reactive)',
  SRX = 'Absolute Speed - Random (Reactive)', SAP = 'Absolute Speed - Skill Application', SCN = 'Multidirectional Speed - Non-Reactive (Shuffle/Cut Emphasis)',
  SCR = 'Multidirectional Speed - Reactive (Shuffle/Cut Emphasis)', CRN = 'Multidirectional Speed - Non-Reactive (Crossover Emphasis)',
  CRR = 'Multidirectional Speed - Reactive (Crossover Emphasis)', CLS = 'Multidirectional Speed - Non-Reactive (Closed Skills)';
const ACCS = [ACC, PERF], ABS3 = [AS21, ABS, PERF];
const MSK: Row[] = [
  ['001', APN, 'Acceleration Wall Drills: 1 Leg Iso Hold', 'İvmelenme Duvar Drili: Tek Bacak İzometrik Tutuş', 'Postür, bacak ve kol aksiyonu mekaniklerine odaklanarak ivmelenme tekniğini geliştirmek (2 x 5 sn her iki taraf)', 'Acceleration / Linear', WALL, ACCS],
  ['002', APN, 'Acceleration Wall Drills: Single Leg Exchange', 'İvmelenme Duvar Drili: Tek Bacak Değişim', 'Postür ve bacak aksiyonu mekaniklerine odaklanarak ivmelenme tekniğini geliştirmek (2 x 5 tekrar her iki taraf)', 'Acceleration / Linear', WALL, ACCS],
  ['003', APN, 'Acceleration Wall Drills: Double Leg Exchange', 'İvmelenme Duvar Drili: Çift Bacak Değişim', 'Postür ve bacak aksiyonu mekaniklerine odaklanarak ivmelenme tekniğini geliştirmek (2 x 5 tekrar her iki taraf)', 'Acceleration / Linear', WALL, ACCS],
  ['004', APN, 'Acceleration Wall Drills: 1 Leg Load & Lift', 'İvmelenme Duvar Drili: Tek Bacak Yüklenme ve Kaldırma', 'Postür ve bacak aksiyonu mekaniklerine odaklanarak ivmelenme tekniğini geliştirmek (2 x 5 tekrar her iki taraf)', 'Acceleration / Linear', WALL, ACCS],
  ['005', APN, 'Belt Resisted March', 'Kemer Dirençli Yürüyüş (March)', 'Direnç altında doğrusal ivmelenme mekaniğini geliştirmek (4 x 10 m/yds)', 'Acceleration / Linear / Resisted', BELT, ACCS],
  ['006', APN, 'Belt Resisted Bound', 'Kemer Dirençli Bound', 'Direnç altında doğrusal ivmelenme kuvvet uygulamasını geliştirmek (4 x 10 m/yds)', 'Acceleration / Linear / Resisted', BELT, ACCS],
  ['007', APN, 'Belt Resisted Sprint', 'Kemer Dirençli Sprint', 'Direnç altında doğrusal ivmelenme sprint mekaniğini geliştirmek (4 x 10 m/yds)', 'Acceleration / Linear / Resisted', BELT, ACCS],
  ['008', APN, '2 Point Starts', '2 Nokta Çıkışı', 'Önceden programlanmış başlangıç pozisyonundan ivmelenme (4 x 10 m/yds)', 'Acceleration / Linear', [], ACCS],
  ['009', ARX, 'Falling Starts', 'Düşüş Çıkışı (Falling Starts)', 'Karar verme ve hızlı tepki içeren ivmelenme becerisi uygulaması (2 x 10 m/yds)', 'Acceleration / Linear / Reactive', [], ACCS],
  ['010', ARX, 'Rapid Response Starts', 'Hızlı Tepki Çıkışı (Rapid Response Starts)', 'Karar verme ve hızlı tepki içeren ivmelenme becerisi uygulaması (2 x 10 m/yds)', 'Acceleration / Linear / Reactive', [], ACCS],
  ['011', ARX, 'Partner Walk to Spring Starts', 'Partnerli Yürüyüşten Sprint Çıkışı', 'Partner uyaranına bağlı karar verme ve hızlı ivmelenme becerisi uygulaması (2 x 10 m/yds)', 'Acceleration / Linear / Reactive', [], ACCS],
  ['012', SPN, 'Absolute Speed Wall Drills: Figure 4 Iso-Hold', 'Maksimum Sürat Duvar Drili: Figure 4 İzometrik Tutuş', 'Maksimum sürat postür, bacak ve kol aksiyonu mekaniklerine odaklanmak (2 x 5 sn her iki taraf)', 'Absolute Speed / Linear', WALL, ABS3],
  ['013', SPN, 'Absolute Speed Wall Drills: Cycle 3 Positions', 'Maksimum Sürat Duvar Drili: 3 Pozisyonlu Döngü (Cycle)', 'Maksimum sürat bacak döngüsü mekaniklerini geliştirmek (1 x 5 tekrar her iki taraf)', 'Absolute Speed / Linear', WALL, ABS3],
  ['014', SPN, 'Absolute Speed Wall Drills: Cycle Slow to Fast', 'Maksimum Sürat Duvar Drili: Yavaştan Hızlıya Döngü (Cycle)', 'Maksimum sürat bacak döngüsünü yavaştan hızlıya ilerletmek (2 x 5 tekrar her iki taraf)', 'Absolute Speed / Linear', WALL, ABS3],
  ['015', SPN, 'Dribbles Series: Ankle Dribbles', 'Dribble Serisi: Ayak Bileği Dribble', 'Maksimum sürat bacak aksiyonu mekaniğini motor öğrenme odaklı geliştirmek (4 x 10 m/yds)', 'Absolute Speed / Linear', [], ABS3],
  ['016', SPN, 'Dribbles Series: Shin Dribbles', 'Dribble Serisi: Kaval Kemiği (Shin) Dribble', 'Maksimum sürat bacak aksiyonu mekaniğini motor öğrenme odaklı geliştirmek (4 x 20 m/yds)', 'Absolute Speed / Linear', [], ABS3],
  ['017', SPN, 'Dribbles Series: Knee Dribbles', 'Dribble Serisi: Diz Seviyesi Dribble', 'Maksimum sürat bacak aksiyonu mekaniğini motor öğrenme odaklı geliştirmek (4 x 30 m/yds)', 'Absolute Speed / Linear', [], [AS21, PERF]],
  ['018', SPN, 'Technical Buildups (runs)', 'Teknik Hızlanma Koşuları (Technical Buildups)', 'Postür ve sürat mekaniklerini koruyarak yavaştan hızlıya geçiş koşusu (4 x 40-50 m/yds)', 'Absolute Speed / Linear', [], ABS3],
  ['019', SPN, 'Buildup Runs with Dowel', 'Sopa (Dowel) ile Hızlanma Koşuları', 'Maksimum sürat postür ve kol/gövde kontrolü için kapalı beceri çalışması', 'Absolute Speed / Linear', ['Dowel (Sopa)'], [ABS]],
  ['020', SPN, 'Tall Single/Double/Triple Exchanges', 'Dik Postürde Tek/Çift/Üçlü Bacak Değişimi', 'Motor öğrenme odaklı ilerlemeli maksimum sürat hareket örüntüsü', 'Absolute Speed / Linear', [], [ABS]],
  ['021', SPN, 'Straight Leg March / Skip / Bound', 'Düz Bacak Yürüyüş / Sekme / Bound', 'Motor öğrenme odaklı ilerlemeli maksimum sürat hareket örüntüsü', 'Absolute Speed / Linear', [], [ABS]],
  ['022', SRX, 'Flying Starts (on command)', 'Komutla Uçarak Çıkış (Flying Starts)', 'Dış uyarana göre tempo değiştirme ve maksimum sürat hareketini optimize etme (4 x 20 + 30 m/yds)', 'Absolute Speed / Linear / Reactive', [], [AS21, PERF]],
  ['023', SRX, "Partner Flying Starts (match partner's speed)", 'Partnerli Uçarak Çıkış (Partnerin Hızına Uyum)', 'Partnerin hızına uyum sağlayarak tempo değiştirme ve maksimum sürat uygulaması (4 x 20 + 30 m/yds)', 'Absolute Speed / Linear / Reactive', [], [AS21, PERF]],
  ['024', SAP, 'Flying 10s, 20s, 30s', 'Uçarak 10, 20, 30 Metre/Yard Koşuları', 'Karmaşık hareket örüntülerini birleştirerek maksimum sürat uygulaması', 'Absolute Speed / Linear', [], [ABS]],
  ['025', SCN, 'Shuffle / Cutting Iso-Hold', 'Shuffle / Kesme (Cutting) İzometrik Tutuş', 'Kütle merkezi ve hücum açılarının kontrolüne odaklanan reaktif olmayan çalışma (2 x 5 tekrar/sn her iki taraf)', 'Multidirectional / Shuffle / Cut', [], [MDS]],
  ['026', SCN, 'Shuffle Resisted Drills: Lateral Push to Base-Single', 'Dirençli Shuffle: Yanal İtişle Base Pozisyonuna Geçiş - Tekli', 'Direnç altında kütle merkezi ve hücum açısı kontrolü (2 x 6 tekrar her iki taraf)', 'Multidirectional / Lateral / Shuffle', [], [MDS]],
  ['027', SCN, 'Shuffle Resisted Drills: Lateral Push to Base-Double', 'Dirençli Shuffle: Yanal İtişle Base Pozisyonuna Geçiş - Çiftli', 'Direnç altında kütle merkezi ve hücum açısı kontrolü (2 x 3 tekrar her iki taraf)', 'Multidirectional / Lateral / Shuffle', [], [MDS]],
  ['028', SCN, 'Shuffle Resisted Drills: Lateral Push to Base-Triple', 'Dirençli Shuffle: Yanal İtişle Base Pozisyonuna Geçiş - Üçlü', 'Direnç altında kütle merkezi ve hücum açısı kontrolü (2 x 3 tekrar her iki taraf)', 'Multidirectional / Lateral / Shuffle', [], [MDS]],
  ['029', SCN, 'Shuffle Un-Resisted Drills: Lateral Push to Base-Double to Cut and Back (slow)', 'Dirençsiz Shuffle: Çiftli Yanal İtişten Kesme (Cut) ve Geri Dönüş (Yavaş)', 'Yavaştan hızlıya ilerleyen reaktif olmayan yön değiştirme kontrolü (2 x 3 tekrar her iki taraf)', 'Multidirectional / Lateral / Cut', [], [MDS]],
  ['030', SCN, 'Shuffle Un-Resisted Drills: Lateral Push to Base-Double to Cut and Back (fast)', 'Dirençsiz Shuffle: Çiftli Yanal İtişten Kesme (Cut) ve Geri Dönüş (Hızlı)', 'Yavaştan hızlıya ilerleyen reaktif olmayan yön değiştirme kontrolü (2 x 3 tekrar her iki taraf)', 'Multidirectional / Lateral / Cut', [], [MDS]],
  ['031', SCR, 'Shuffle Focus Reactive Drills: 3 Shuffles to Cut and Back - direction on command', 'Reaktif Shuffle: Komutla Yön Değiştirerek 3 Shuffle Sonrası Kesme ve Geri Dönüş', 'Dış uyarana tepki vererek tüm hareket düzlemlerinde yön değiştirme (1 x 5 tekrar her iki taraf)', 'Multidirectional / Shuffle / Cut / Reactive', [], [MDS]],
  ['032', SCR, 'Shuffle Focus Reactive Drills: 3 Shuffles to Cut to Acceleration (<5m/yds) direction on command', 'Reaktif Shuffle: Komutla 3 Shuffle Sonrası Kesme ve İvmelenme (<5 m/yds)', 'Dış uyarana tepki vererek shuffle, kesme ve ivmelenme geçişi (1 x 5 tekrar her iki taraf)', 'Multidirectional / Shuffle / Cut / Acceleration / Reactive', [], [MDS]],
  ['033', SCR, 'Partner Mirror Drill: Shuffle to Cut to Acceleration (<5m/yds)', "Partner Ayna Drili: Shuffle'dan Kesmeye ve İvmelenmeye (<5 m/yds)", 'Partner hareketine tepki vererek tüm düzlemlerde çok yönlü sürat uygulaması (1 x 4 tekrar her partner)', 'Multidirectional / Shuffle / Cut / Acceleration / Reactive', [], [MDS]],
  ['034', CRN, 'Crossover Wall Drills: Iso-Hold', 'Crossover Duvar Drili: İzometrik Tutuş', 'Crossover hareketinde kütle merkezi ve hücum açısı kontrolü (2 x 5 sn her iki taraf)', 'Multidirectional / Crossover', WALL, [MDS]],
  ['035', CRN, 'Crossover Wall Drills: Load & Lift', 'Crossover Duvar Drili: Yüklenme ve Kaldırma', 'Crossover hareketinde kütle merkezi ve hücum açısı kontrolü (2 x 5 tekrar her iki taraf)', 'Multidirectional / Crossover', WALL, [MDS]],
  ['036', CRN, 'Crossover Resisted Drills: Crossover to Base-Single', "Dirençli Crossover: Tekli Crossover'dan Base Pozisyonuna", 'Direnç altında crossover mekaniği ve kütle merkezi kontrolü (2 x 6 tekrar her iki taraf)', 'Multidirectional / Crossover', [], [MDS]],
  ['037', CRN, 'Crossover Resisted Drills: Crossover to Base & Back', 'Dirençli Crossover: Base Pozisyonuna Crossover ve Geri Dönüş', 'Direnç altında crossover ve geri dönüş kontrolü (2 x 3 tekrar her iki taraf)', 'Multidirectional / Crossover', [], [MDS]],
  ['038', CRN, 'Crossover Continuous (5m/yd)', 'Sürekli Crossover (5 m/yd)', 'Reaktif olmayan sürekli crossover mekaniği uygulaması (2 x 3 tekrar her iki taraf)', 'Multidirectional / Crossover', [], [MDS]],
  ['039', CRN, 'Shuffle to Crossover to Acceleration: 3 Shuffles Back to Crossover to Acceleration', "Geriye 3 Shuffle'dan Crossover ve İvmelenmeye Geçiş", 'Çoklu hareket örüntülerini birleştirme (2 x 3 tekrar her iki yön)', 'Multidirectional / Shuffle / Crossover / Acceleration', [], [MDS]],
  ['040', CRR, 'Crossover Focus Reactive Drills: Shuffle Back to Crossover to Acceleration (3-6m/yd) switching directions on command', 'Reaktif Crossover: Komutla Yön Değiştirerek Geriye Shuffle, Crossover ve İvmelenme (3-6 m/yd)', 'Dış uyarana tepki vererek çok yönlü hareket geçişleri (1 x 5 tekrar her iki taraf)', 'Multidirectional / Shuffle / Crossover / Acceleration / Reactive', [], [MDS]],
  ['041', CRR, 'Crossover Focus Reactive Drills: Crossover Backwards (defending mode) - switching directions on command', 'Reaktif Crossover: Komutla Yön Değiştirerek Geriye Crossover (Savunma Modu)', 'Savunma modunda dış uyarana tepki vererek geriye crossover uygulaması (1 x 3 tekrar her iki taraf)', 'Multidirectional / Crossover / Reactive', [], [MDS]],
  ['042', CRR, 'Partner Mirror Drill: Shuffle to Crossover to Shuffle (5-10m/yd) - offense / defense mode', 'Partner Ayna Drili: Shuffle - Crossover - Shuffle (5-10 m/yd) Hücum / Savunma Modu', 'Hücum/savunma modunda partner hareketine tepki vererek çok yönlü sürat uygulaması (1 x 3 tekrar her iki taraf)', 'Multidirectional / Shuffle / Crossover / Reactive', [], [MDS]],
  ['043', CLS, 'Shuffle to Base', "Shuffle'dan Base Pozisyonuna Geçiş", 'Reaktif olmayan temel çok yönlü hareket örüntüsü öğrenimi', 'Multidirectional / Shuffle', [], [MDS]],
  ['044', CLS, 'Crossover to Base', "Crossover'dan Base Pozisyonuna Geçiş", 'Reaktif olmayan temel çok yönlü hareket örüntüsü öğrenimi', 'Multidirectional / Crossover', [], [MDS]],
];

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

// Movement Based Program Design (EXOS-MBD-…): alt kategorinin rol eki (Primary / Secondary / Complementary / Accessory) sub'da kalır, grup ana örüntüye göre
const MBD17 = 'Movement Based Program Design Practicals 17.pdf', MBD19 = 'Programming within Movement Based Program Design Presentation 19.pdf';
const UPH = 'Upper Body Push - Horizontal', ULH = 'Upper Body Pull - Horizontal', UPV = 'Upper Body Push - Vertical', ULV = 'Upper Body Pull - Vertical', LBP = 'Lower Body Push';
const CAB = ['Cable'], KB = ['Kettlebell'], DB = ['Dumbbell'], P17 = [MBD17, PH1];
const MBD: Row[] = [
  ['001', UPH, 'Chest Press - Reverse Lunge to Single Leg Stance 1 Arm Cable Ipsi', "Geriye Lunge'dan Tek Bacak Duruşa Tek Kol Ipsilateral Cable Chest Press", '', 'Upper Body Push / Horizontal / 1 Arm / Reverse Lunge to Single Leg Stance', CAB, P17],
  ['002', UPH + ' (Primary)', 'Bench Press - BB', 'Barbell Bench Press', 'Ana yatay itiş kuvveti (Primary)', 'Upper Body Push / Horizontal / 2 Arm', ['Barbell', 'Bench'], [MBD19]],
  ['003', UPH + ' (Secondary)', 'Chest Press - 1/2 Kneeling w/ Rotation Cable Contralateral', 'Yarım Diz Çökmüş Rotasyonlu Kontralateral Cable Chest Press', 'İkincil yatay itiş ve rotasyonel kontrol (Secondary)', 'Upper Body Push / Horizontal / 1 Arm / Half Kneeling w/ Rotation', CAB, [MBD19]],
  ['004', UPH + ' (Complementary)', 'Arm Bar - Sidelying w/ Rotation and Press KB', 'Yan Yatışta Rotasyonlu ve Pressli Kettlebell Arm Bar', 'Ana ve ikincil yatay itiş hareketlerini destekleyen mobilite/stabilite (Complementary)', 'Upper Body Stability / Rotation / Press', KB, [MBD19]],
  ['005', UPH + ' (Accessory)', 'Triceps Extension Standing Cable', 'Ayakta Cable Triceps Extension', 'Ana ve ikincil hareketleri destekleyen bölgesel aksesuar çalışma (Accessory)', 'Upper Body Push / Accessory', CAB, [MBD19]],
  ['006', ULH, 'Row - Half Kneeling 1 Arm Cable Contra (anti rotation)', 'Yarım Diz Çökmüş Tek Kol Kontralateral Cable Row (Anti-Rotasyon)', '', 'Upper Body Pull / Horizontal / 1 Arm / Anti-Rotation', CAB, [MBD17]],
  ['007', ULH, 'Row - Half Kneeling 1 Arm Cable Ipsi (anti rotation)', 'Yarım Diz Çökmüş Tek Kol Ipsilateral Cable Row (Anti-Rotasyon)', '', 'Upper Body Pull / Horizontal / 1 Arm / Anti-Rotation', CAB, P17],
  ['008', ULH, 'Row - Half Kneeling 1 Arm Cable Ipsi w/ Rotation Over Lead Leg', 'Yarım Diz Çökmüş Öndeki Bacak Üzerine Rotasyonlu Tek Kol Ipsilateral Cable Row', '', 'Upper Body Pull / Horizontal / 1 Arm / Rotation', CAB, P17],
  ['009', ULH, 'Row - Half Kneeling 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline', 'Yarım Diz Çökmüş Rotasyonlu ve Serbest El Orta Hat Yönlendirmeli Tek Kol Ipsilateral Cable Row', '', 'Upper Body Pull / Horizontal / 1 Arm / Rotation', CAB, P17],
  ['010', ULH, 'Row - Staggered Stance 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline', 'Asimetrik Duruşta Rotasyonlu ve Serbest El Orta Hat Yönlendirmeli Tek Kol Ipsilateral Cable Row', '', 'Upper Body Pull / Horizontal / 1 Arm / Rotation', CAB, P17],
  ['011', ULH, 'Row - Staggered Stance to Step Back 1 Arm Cable Contra to Ipsi', 'Asimetrik Duruştan Geriye Adımlamalı Tek Kol Kontralateralden Ipsilaterale Cable Row', '', 'Upper Body Pull / Horizontal / 1 Arm', CAB, P17],
  ['012', ULH, 'Row - Reverse Lunge to Single Leg Stance 1 Arm Cable Contra', "Geriye Lunge'dan Tek Bacak Duruşa Tek Kol Kontralateral Cable Row", '', 'Upper Body Pull / Horizontal / 1 Arm', CAB, P17],
  ['013', ULH + ' (Primary)', 'Bent Over Row - Staggered Stance DB', 'Asimetrik Duruşta Dumbbell Bent Over Row', 'Ana yatay çekiş kuvveti (Primary)', 'Upper Body Pull / Horizontal / Staggered Stance', DB, [MBD19]],
  ['014', ULH + ' (Secondary)', 'Bent Over Row - 1 Arm 1 Leg DB Ipsilateral', 'Tek Kol Tek Bacak Ipsilateral Dumbbell Bent Over Row', 'İkincil tek taraflı yatay çekiş kuvveti (Secondary)', 'Upper Body Pull / Horizontal / 1 Arm / 1 Leg', DB, [MBD19]],
  ['015', ULH + ' (Complementary)', 'Thoracic Spine Rotation 1/2 Kneeling KB Racked Ipsilateral', 'Yarım Diz Çökmüş Kettlebell Rack Pozisyonunda Torasik Omurga Rotasyonu', 'Yatay çekişi destekleyen torasik mobilite/stabilite (Complementary)', 'Thoracic Rotation', KB, [MBD19]],
  ['016', ULH + ' (Accessory)', 'Bicep Curls', 'Bicep Curls', 'Yatay çekişi destekleyen bölgesel aksesuar çalışma (Accessory)', 'Upper Body Pull / Accessory', [], [MBD19]],
  ['017', UPV, 'Overhead Press - Half Kneeling 1 Arm Cable Contra (anti rotation)', 'Yarım Diz Çökmüş Tek Kol Kontralateral Cable Overhead Press (Anti-Rotasyon)', '', 'Upper Body Push / Vertical / 1 Arm / Anti-Rotation', CAB, P17],
  ['018', UPV, 'Overhead Press - Half Kneeling 1 Arm Cable Contra w/ Rotation & free hand driver', 'Yarım Diz Çökmüş Rotasyonlu ve Serbest El Yönlendirmeli Tek Kol Kontralateral Cable Overhead Press', '', 'Upper Body Push / Vertical / 1 Arm / Rotation', CAB, P17],
  ['019', UPV, 'Overhead Press - Half Kneeling 1 Arm KB Contra w/ Free Hand 1 Arm Row Cable Ipsi', 'Yarım Diz Çökmüş Tek Kol Kontralateral Kettlebell Overhead Press + Serbest El Tek Kol Ipsilateral Cable Row', '', 'Upper Body Push-Pull / Vertical-Horizontal / 1 Arm', ['Kettlebell', 'Cable'], P17],
  ['020', UPV, 'Overhead Press - Staggered Stance 1 Arm Cable (Bar) Ipsi', 'Asimetrik Duruşta Tek Kol Ipsilateral Cable (Bar) Overhead Press', '', 'Upper Body Push / Vertical / 1 Arm', ['Cable', 'Cable Bar'], P17],
  ['021', UPV, 'Overhead Press - Staggered Stance to Step Through 1 Arm Cable (Bar) Ipsi to Contra', 'Asimetrik Duruştan Adımlayarak Tek Kol Ipsilateralden Kontralaterale Cable (Bar) Overhead Press', '', 'Upper Body Push / Vertical / 1 Arm', ['Cable', 'Cable Bar'], P17],
  ['022', UPV, 'Overhead Press - Staggered Stance to FFE KB Ipsi w/ Free Hand Driver', 'Asimetrik Duruştan Önde Ayak Yükseltilmiş Pozisyona Serbest El Yönlendirmeli Ipsilateral Kettlebell Overhead Press', '', 'Upper Body Push / Vertical / 1 Arm', KB, P17],
  ['023', UPV + ' (Primary)', 'OH Press - Staggered Stance DB', 'Asimetrik Duruşta Dumbbell Overhead Press', 'Ana dikey itiş kuvveti (Primary)', 'Upper Body Push / Vertical / Staggered Stance', DB, [MBD19]],
  ['024', UPV + ' (Secondary)', 'OH Press - 1/2 Kneeling w/ FFE Cable Contralateral', 'Yarım Diz Çökmüş (Ön Ayak Yükseltilmiş) Kontralateral Cable Overhead Press', 'İkincil dikey itiş kuvveti (Secondary)', 'Upper Body Push / Vertical / 1 Arm', CAB, [MBD19]],
  ['025', UPV + ' (Complementary)', 'Lat Stretch', 'Latissimus Dorsi Esnetme', 'Dikey itiş hareketini destekleyen mobilite (Complementary)', 'Mobility', [], [MBD19]],
  ['026', UPV + ' (Complementary)', 'Quadruped Rocking', 'Dört Ayak Pozisyonunda Sallanma (Quadruped Rocking)', 'Dikey itiş hareketini destekleyen mobilite/stabilite (Complementary)', 'Mobility / Stability', [], [MBD19]],
  ['027', UPV + ' (Accessory)', 'Curl to OH Press - DB', "Dumbbell Bicep Curl'den Overhead Press'e Geçiş", 'Dikey itişi destekleyen bölgesel aksesuar çalışma (Accessory)', 'Upper Body Push / Accessory', DB, [MBD19]],
  ['028', ULV, 'Pull Down - Half Kneeling 1 Arm Cable Contra (anti rotation)', 'Yarım Diz Çökmüş Tek Kol Kontralateral Cable Pull Down (Anti-Rotasyon)', '', 'Upper Body Pull / Vertical / 1 Arm / Anti-Rotation', CAB, P17],
  ['029', ULV, 'Pull Down - Half Kneeling 1 Arm Cable Ipsi (anti rotation)', 'Yarım Diz Çökmüş Tek Kol Ipsilateral Cable Pull Down (Anti-Rotasyon)', '', 'Upper Body Pull / Vertical / 1 Arm / Anti-Rotation', CAB, P17],
  ['030', ULV, 'Pull Down - Half Kneeling 1 Arm Cable Ipsi w/ Rotation Over Lead Leg', 'Yarım Diz Çökmüş Öndeki Bacak Üzerine Rotasyonlu Tek Kol Ipsilateral Cable Pull Down', '', 'Upper Body Pull / Vertical / 1 Arm / Rotation', CAB, P17],
  ['031', ULV, 'Pull Down - Half Kneeling 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline', 'Yarım Diz Çökmüş Rotasyonlu ve Serbest El Orta Hat Yönlendirmeli Tek Kol Ipsilateral Cable Pull Down', '', 'Upper Body Pull / Vertical / 1 Arm / Rotation', CAB, P17],
  ['032', ULV, 'Pull Down - Staggered Stance 1 Arm Cable Ipsi w/ Rotation + Free Hand Driver Across Midline', 'Asimetrik Duruşta Rotasyonlu ve Serbest El Orta Hat Yönlendirmeli Tek Kol Ipsilateral Cable Pull Down', '', 'Upper Body Pull / Vertical / 1 Arm / Rotation', CAB, P17],
  ['033', ULV, 'Pull Down - Staggered Stance to Step Back 1 Arm Cable Contra to Ipsi', 'Asimetrik Duruştan Geriye Adımlamalı Tek Kol Kontralateralden Ipsilaterale Cable Pull Down', '', 'Upper Body Pull / Vertical / 1 Arm', CAB, P17],
  ['034', ULV + ' (Primary)', 'Pull-Up', 'Barfiks (Pull-Up)', 'Ana dikey çekiş kuvveti (Primary)', 'Upper Body Pull / Vertical / 2 Arm', ['Pull-Up Bar'], [MBD19]],
  ['035', ULV + ' (Secondary)', 'Pull-Down - 1/2 Kneeling w/ Rotation Cable Ipsilateral', 'Yarım Diz Çökmüş Rotasyonlu Ipsilateral Cable Pull-Down', 'İkincil dikey çekiş kuvveti (Secondary)', 'Upper Body Pull / Vertical / 1 Arm / Rotation', CAB, [MBD19]],
  ['036', ULV + ' (Complementary)', 'DNS 8mo Posture', 'DNS 8 Aylık Gelişimsel Postür', 'Dikey çekişi destekleyen stabilite/mobilite (Complementary)', 'Stability', [], [MBD19]],
  ['037', ULV + ' (Accessory)', 'X-Pull Down- Tall Kneeling Cable', 'Tam Diz Çökmüş Pozisyonda Cable X-Pull Down', 'Dikey çekişi destekleyen bölgesel aksesuar çalışma (Accessory)', 'Upper Body Pull / Vertical / Accessory', CAB, [MBD19]],
  ['038', LBP, 'Hip Hinge - 1 Leg (Slide)', 'Tek Bacak Kaydırmalı Kalça Menteşesi (Hip Hinge - Slide)', '', 'Lower Body Push / 1 Leg', ['Slide'], P17],
  ['039', LBP, 'Hip Hinge - 1 Leg (Slide) (**emphasize rotation)', 'Tek Bacak Kaydırmalı Kalça Menteşesi (Rotasyon Vurgulu)', '', 'Lower Body Push / 1 Leg / Rotation', ['Slide'], [MBD17]],
  ['040', LBP, 'Hip Hinge - 1 Leg w/ Crossbody Rotation Medicine Ball Ipsilateral (Slide)', 'Tek Bacak Kaydırmalı Çapraz Vücut Rotasyonlu Ipsilateral Sağlık Topu Kalça Menteşesi', '', 'Lower Body Push / 1 Leg / Rotation', ['Medicine Ball', 'Slide'], [MBD17]],
  ['041', LBP, 'Split Squat - 1 Arm KB Racked Contralateral', 'Tek Kol Kontralateral Kettlebell Rack Split Squat', '', 'Lower Body Push / 1 Leg Emphasis', KB, [MBD17]],
  ['042', LBP, 'Split Squat - 1 Arm KB Racked Ipsilateral w/ Free Arm Driver', 'Serbest Kol Yönlendirmeli Tek Kol Ipsilateral Kettlebell Rack Split Squat', '', 'Lower Body Push / 1 Leg Emphasis', KB, [MBD17]],
  ['043', LBP, 'Split Squat - 1 Arm KB Suitcase Carry Ipsilateral w/ Free Arm Driver', 'Serbest Kol Yönlendirmeli Tek Kol Ipsilateral Kettlebell Suitcase Carry Split Squat', '', 'Lower Body Push / 1 Leg Emphasis', KB, [MBD17]],
  ['044', LBP, 'Split Squat - w/ Crossbody Rotation Medicine Ball Ipsilateral (Can be plate, 1 DB/KB 2 hands, etc.)', 'Çapraz Vücut Rotasyonlu Ipsilateral Sağlık Topu Split Squat', '', 'Lower Body Push / 1 Leg Emphasis / Rotation', ['Medicine Ball', 'Plate', 'Dumbbell', 'Kettlebell'], [MBD17]],
];

// Editör grubu: PP/MP/PLY alt kategoriye göre; Medicine Ball kaynaktaki hareket tipinin ilk kelimesine (Linear / Rotational) göre;
// ESD bölgeye göre; Regeneration seans tipine göre
const SUB_KEY: Record<string, string> = {
  'Soft Tissue': 'PP_Soft', Mobility: 'PP_Mob', Stability: 'PP_Stab',
  [GM]: 'MP_Gen', [GA]: 'MP_Glute', [DF]: 'MP_Dyn', [MS]: 'MP_Skill', [NA]: 'MP_Neural',
  [LV]: 'PLY_LinV', [LH]: 'PLY_LinH', [TV]: 'PLY_LatV', [TH]: 'PLY_LatH', [LM]: 'PLY_LatMed', [D45]: 'PLY_45',
  [LFN]: 'PLY_LinF', [LFA]: 'PLY_LinF', [MFN]: 'PLY_MultiF', [MFA]: 'PLY_MultiF', [ASA]: 'PLY_Abs', [MPP]: 'PLY_Ment',
  [APN]: 'MS_AccPre', [ARX]: 'MS_AccRx', [SPN]: 'MS_AbsPre', [SRX]: 'MS_AbsRx', [SAP]: 'MS_AbsApp',
  [UPH]: 'MBD_PushH', [ULH]: 'MBD_PullH', [UPV]: 'MBD_PushV', [ULV]: 'MBD_PullV', [LBP]: 'MBD_LowPush',
  [SCN]: 'MS_ShNR', [SCR]: 'MS_ShRx', [CRN]: 'MS_CrNR', [CRR]: 'MS_CrRx', [CLS]: 'MS_Closed',
  'Neural Session': 'REG_Neural', 'Mechanical Session': 'REG_Mech', 'Metabolic Session': 'REG_Meta',
};
const grpOf = (cat: ExosCat, sub: string, pattern: string) =>
  cat === 'Medicine Ball' ? (pattern.startsWith('Rotational') ? 'MB_Rot' : 'MB_Lin')
    : cat === 'ESD' ? (sub.startsWith('Green') ? 'ESD_Green' : sub.startsWith('Red') ? 'ESD_Red' : 'ESD_Ana')
      : SUB_KEY[sub.replace(/ \((Primary|Secondary|Complementary|Accessory)\)$/, '')];

const build = (cat: ExosCat, pre: string, rows: Row[]): ExosEx[] => rows.map(([n, sub, en, tr, purpose, pattern, equipment, sources, inf, steps]) =>
  ({ id: `EXOS-${pre}-${n}`, cat, sub, en, tr, purpose, pattern: pattern || null, equipment, sources, inferred: !!inf, steps: steps ?? [], grp: grpOf(cat, sub, pattern) }));

export const EXOS: ExosEx[] = [
  ...build('Pillar Prep', 'PP', PP), ...build('Movement Prep', 'MP', MP), ...build('Plyometrics', 'PLY', PLY), ...build('Movement Skills', 'MS', MSK), ...build('Movement Based Program Design', 'MBD', MBD),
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
  { k: 'PLY_LatMed', cat: 'Plyometrics', l: 'Yanal · medial' },
  { k: 'PLY_45', cat: 'Plyometrics', l: '45 derece' },
  { k: 'PLY_LinF', cat: 'Plyometrics', l: 'Doğrusal odak (başlangıç / ileri)' },
  { k: 'PLY_MultiF', cat: 'Plyometrics', l: 'Çok yönlü odak (başlangıç / ileri)' },
  { k: 'PLY_Abs', cat: 'Plyometrics', l: 'Maksimum sürat (ileri)' },
  { k: 'PLY_Ment', cat: 'Plyometrics', l: 'Mentorluk pratikleri' },
  { k: 'MS_AccPre', cat: 'Movement Skills', l: 'İvmelenme · reaktif değil' },
  { k: 'MS_AccRx', cat: 'Movement Skills', l: 'İvmelenme · reaktif' },
  { k: 'MS_AbsPre', cat: 'Movement Skills', l: 'Maksimum sürat · reaktif değil' },
  { k: 'MS_AbsRx', cat: 'Movement Skills', l: 'Maksimum sürat · reaktif' },
  { k: 'MS_AbsApp', cat: 'Movement Skills', l: 'Maksimum sürat · beceri uygulaması' },
  { k: 'MS_ShNR', cat: 'Movement Skills', l: 'Çok yönlü · shuffle/cut · reaktif değil' },
  { k: 'MS_ShRx', cat: 'Movement Skills', l: 'Çok yönlü · shuffle/cut · reaktif' },
  { k: 'MS_CrNR', cat: 'Movement Skills', l: 'Çok yönlü · crossover · reaktif değil' },
  { k: 'MS_CrRx', cat: 'Movement Skills', l: 'Çok yönlü · crossover · reaktif' },
  { k: 'MS_Closed', cat: 'Movement Skills', l: 'Çok yönlü · kapalı beceriler' },
  { k: 'MBD_PushH', cat: 'Movement Based Program Design', l: 'Üst gövde itiş · yatay' },
  { k: 'MBD_PullH', cat: 'Movement Based Program Design', l: 'Üst gövde çekiş · yatay' },
  { k: 'MBD_PushV', cat: 'Movement Based Program Design', l: 'Üst gövde itiş · dikey' },
  { k: 'MBD_PullV', cat: 'Movement Based Program Design', l: 'Üst gövde çekiş · dikey' },
  { k: 'MBD_LowPush', cat: 'Movement Based Program Design', l: 'Alt gövde itiş' },
  { k: 'MB_Lin', cat: 'Medicine Ball', l: 'Doğrusal' },
  { k: 'MB_Rot', cat: 'Medicine Ball', l: 'Rotasyonel' },
  { k: 'ESD_Green', cat: 'ESD', l: 'Yeşil bölge' },
  { k: 'ESD_Red', cat: 'ESD', l: 'Kırmızı bölge' },
  { k: 'ESD_Ana', cat: 'ESD', l: 'Anaerobik alaktik' },
  { k: 'REG_Neural', cat: 'Regeneration', l: 'Nöral' },
  { k: 'REG_Mech', cat: 'Regeneration', l: 'Mekanik' },
  { k: 'REG_Meta', cat: 'Regeneration', l: 'Metabolik' },
];
export const EXOS_CATS: ExosCat[] = ['Pillar Prep', 'Movement Prep', 'Plyometrics', 'Movement Skills', 'Movement Based Program Design', 'Medicine Ball', 'ESD', 'Regeneration'];
export const isExosGroup = (k: string) => EXOS_GROUPS.some((g) => g.k === k);

/** Gruptaki hareket (aynı ad iki modülde olabilir: Glute Bridge Marching) */
export const exosOf = (name: string, groupKey: string) => EXOS.find((x) => x.grp === groupKey && x.en === name);
/** Doz: amaç metni rakam içeren bir parantezle bitiyorsa o parantez ("(CM)" gibi etiketler doz değil); yoksa kaynakta tek-iki satırlık protokol varsa o; yoksa boş */
const lastParen = (t: string) => (t.endsWith(')') ? t.slice(t.lastIndexOf('(') + 1, -1) : '');
export const doseOf = (p: ExosEx) => {
  const d = lastParen(p.purpose);
  return /\d/.test(d) ? d : p.steps.length && p.steps.length <= 2 ? p.steps.join(' · ') : '';
};

/** Movement Based Program Design: kaynaktaki rol eki (Primary / Secondary / Complementary / Accessory) */
export const roleOf = (p: ExosEx) => p.sub.match(/\((Primary|Secondary|Complementary|Accessory)\)$/)?.[1] ?? '';
