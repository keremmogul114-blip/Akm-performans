// tam-prova.sh'nin API adımları: ekle (uydurma kişiler) · yaz (kayıt, fotoğraf) · sina (geri yüklemeden sonra)
const U = process.env.SUPABASE_URL, G = process.env.SUPABASE_GIZLI, A = process.env.ACIK_ANAHTAR, SIFRE = process.env.SIFRE;
if (!/^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(U ?? '')) { console.error('Yalnız yerel sunucu'); process.exit(1); }
const is = process.argv[2], GUN = new Date().toISOString().slice(0, 10);
const cagir = (yol, jeton, o = {}) => fetch(U + yol, { ...o, headers: { apikey: jeton === G ? G : A, authorization: `Bearer ${jeton ?? A}`, 'content-type': 'application/json', prefer: 'return=representation', ...o.headers } });
const gonder = (yol, jeton, b, o = {}) => cagir(yol, jeton, { method: 'POST', body: JSON.stringify(b), ...o });
const gir = async (kim, sifre = SIFRE) => { const s = await (await gonder('/auth/v1/token?grant_type=password', null, { email: `${kim}@akm.test`, password: sifre })).json(); return { j: s.access_token, id: s.user?.id }; };
const bekle = (ad, olan, beklenen) => { if (olan !== beklenen) { console.error(`✗ ${ad}: ${olan} (beklenen ${beklenen})`); process.exitCode = 1; } else console.log(`✓ ${ad}`); };
const durum = (id, gun) => ({ athlete_id: id, day: gun, sleep: 4, energy: 4, soreness: 4, stress: 4, mood: 4 });
const foto = (s, ad, tur) => cagir(`/storage/v1/object/avatars/${s.id}/${ad}`, s.j, { method: 'POST', headers: { 'content-type': tur }, body: Buffer.from('uydurma fotograf') });

if (is === 'ekle') {
  for (const kim of ['antrenor', 'sporcu', 'sporcu2', 'veli']) bekle(`${kim} hesabı`, (await gonder('/auth/v1/admin/users', G, { email: `${kim}@akm.test`, password: SIFRE, email_confirm: true, user_metadata: { full_name: `Prova ${kim}` } })).status, 200);
} else if (is === 'yaz') {
  for (const kim of ['sporcu', 'sporcu2']) {
    const s = await gir(kim);
    bekle(`${kim} durum kaydı`, (await gonder('/rest/v1/wellness', s.j, durum(s.id, '2026-01-05'))).status, 201);
    bekle(`${kim} fotoğrafı`, (await foto(s, 'prova 1.jpg', 'image/jpeg')).status, 200);
  }
} else {
  const s = await gir('sporcu'), s2 = await gir('sporcu2');
  bekle('eski şifreyle giriş', Boolean(s.j && s2.j && (await gir('antrenor')).j && (await gir('veli')).j), true);
  bekle('yanlış şifre reddi', Boolean((await gir('sporcu', `${SIFRE}x`)).j), false);
  bekle('yeni kayıt ekleme (numara çakışmıyor)', (await gonder('/rest/v1/wellness', s.j, durum(s.id, GUN))).status, 201);
  bekle('başkası adına kayıt reddi', (await gonder('/rest/v1/wellness', s.j, durum(s2.id, GUN))).status, 403);
  bekle('kendini antrenör yapma reddi', (await cagir(`/rest/v1/profiles?id=eq.${s.id}`, s.j, { method: 'PATCH', body: JSON.stringify({ role: 'antrenor' }) })).status, 403);
  bekle('yeni fotoğraf', (await foto(s, 'yeni.png', 'image/png')).status, 200);
  bekle('izinsiz dosya türü reddi', (await foto(s, 'x.pdf', 'application/pdf')).status, 400);
  bekle('başkasının klasörüne yazma reddi', (await foto({ id: s2.id, j: s.j }, 'x.png', 'image/png')).ok, false);
}
