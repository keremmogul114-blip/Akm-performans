# AKM Performans uygulaması

Tek kod tabanı: iPhone, Android, tablet ve web.
Yapı: Expo (React Native) + Expo Router. Veritabanı için Supabase bağlanacak.

## Çalıştırma

```bash
npm install
npx expo start        # telefonda Expo Go ile QR kodu okut
npx expo start --web  # tarayıcıda aç
```

## Web sürümünü derleme

```bash
npx expo export --platform web --output-dir dist
python3 tools/fix-web-build.py dist   # alt klasörde çalışsın diye adresleri göreli yapar
```

## Klasörler

- `src/app/index.tsx`: giriş ekranı
- `src/app/(sporcu)/`: sporcu ekranları (ana, program, testler, durum, gps, kulup)
- `src/app/(antrenor)/`: antrenör ekranları (sporcular, test-girisi, gps-yukle)
- `src/components/`: ortak parçalar, uyarlanabilir menü (telefonda alt çubuk, tablet ve webde sol menü)
- `src/data/mock.ts`: örnek veriler (gerçek değil). Supabase bağlanınca kaldırılacak.
- `src/data/store.tsx`: cihazda saklanan durum (günlük durum, kulüp kayıtları)
- `src/theme.ts`: AKM renkleri ve yazı tipleri
