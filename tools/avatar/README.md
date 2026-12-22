# 3B sporcu animasyonları
Vücut modeli MakeHuman (CC0). Uygulamaya yalnız hazır videolar girer (`public/hareket`).
- `build.py`: modeli kurar → `body.json` (MakeHuman deposunun `mh/` altında olması gerekir)
- `moves.js`: hareket pozları ve süreleri · `spec.js`: kavrama, ekipman, kamera, çalışan kas
- `pose.js` iskelet, `props.js` ekipman · `mk.sh`: hepsini `page2.html` yapar
- `npm i three@0.188.0`, sonra `bash mk.sh && bash rv.sh 0 290 8301` → `out/<sıra>.mp4` ve `.jpg`
Yeni hareket: `moves.js` + `spec.js` + `src/data/moves.ts`.
- `fin.py` (`rv.sh` kendisi çağırır): döngü başa sararken atlıyorsa yumuşak geçiş ekler, kısa döngüyü en az 3 saniyeye tamamlar, mp4 ve jpg üretir.
- `comp.py`: `_` ile başlayan duraklardan iki karma yumuşak doku videosunu birleştirir (bu duraklar uygulamaya ayrı eklenmez).
