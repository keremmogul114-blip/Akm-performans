// Ortam ayrımı: canlı veritabanına yalnız EXPO_PUBLIC_ORTAM=production ile yapılan derleme bağlanır.
// Değer verilmezse (kendi bilgisayarında "expo start") test projesi kullanılır; canlıya yanlışlıkla bağlanılamaz.
// Anahtarlar herkese açık (publishable) anahtarlardır; gizli anahtar bu dosyaya yazılmaz. Derleme sonrası denetim: tools/ortam-denetle.mjs
export const PROD = process.env.EXPO_PUBLIC_ORTAM === 'production';
export const ORTAM: 'production' | 'staging' | 'development' = PROD ? 'production' : process.env.EXPO_PUBLIC_ORTAM === 'staging' ? 'staging' : 'development';

export const SUPABASE_URL = process.env.EXPO_PUBLIC_ORTAM === 'production' ? 'https://dnormylfnhyefgbtouwx.supabase.co' : 'https://syrchbmzstaehboxbodl.supabase.co';
export const SUPABASE_KEY = process.env.EXPO_PUBLIC_ORTAM === 'production' ? 'sb_publishable_P9eW1weaBCp-TKlI-eNqFA_ol2x_TNH' : 'sb_publishable_EauXryXzfiIAvKPKoryWnQ_ksbxkh3d';

/** Canlı ve test sürümü aynı adreste (github.io) durduğundan tarayıcı hafızaları da aynıdır; test sürümünün bütün anahtarları ayrı ad alır */
export const ad = (k: string) => (PROD ? k : `test:${k}`);
