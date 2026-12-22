# 3B sporcu animasyonları
Vücut modeli MakeHuman (CC0). Uygulamaya yalnız hazır videolar girer (`public/hareket`).
- `build.py`: modeli kurar → `body.json` (MakeHuman deposunun `mh/` altında olması gerekir)
- `moves.js`: hareket pozları ve süreleri · `spec.js`: kavrama, ekipman, kamera, çalışan kas
- `pose.js` iskelet, `props.js` ekipman · `mk.sh`: hepsini `page2.html` yapar
- `npm i three@0.188.0`, sonra `bash mk.sh && bash rv.sh 0 222 8301` → `out/<sıra>.mp4` ve `.jpg`
Yeni hareket: `moves.js` + `spec.js` + `src/data/moves.ts`.
- 2,6 saniyeden kısa döngüler için sonra `bash short.sh` çalıştırılır (kamera sabit kalır, döngü 3 saniyeyi geçene dek tekrarlanır).
