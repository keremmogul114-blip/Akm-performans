// Her rolün bütün sayfaları açılır; hata ve reddedilen istek olmamalı. Rol kendi alanı dışına çıkamamalı.
import { readdirSync } from 'node:fs';
import { bak, bekle, calistir, cihaz, KISI, KOK } from './ortam.mjs';

const sayfalar = (g) => readdirSync(`${KOK}/src/app/(${g})`).filter((f) => f.endsWith('.tsx') && f !== '_layout.tsx').map((f) => '/' + f.slice(0, -4));
const metin = (p) => p.evaluate(() => document.body.innerText.trim());
await calistir('Roller', 8191, async () => {
  const ROL = [
    ['antrenör', KISI.antrenor, [...sayfalar('antrenor'), `/sporcu/${KISI.sporcu1}`, `/rapor/${KISI.sporcu1}`, `/aylik/${KISI.sporcu1}`, `/salon/${KISI.sporcu1}`], ['/ana', '/cocugum']],
    ['sporcu', KISI.sporcu1, [...sayfalar('sporcu'), `/rapor/${KISI.sporcu1}`, `/salon/${KISI.sporcu1}`], ['/panel', '/sporcular', '/danisanlar', '/cocugum']],
    ['veli', KISI.veli1, [...sayfalar('veli'), `/aylik/${KISI.sporcu1}`], ['/panel', '/sporcular', '/ana', '/test-girisi']],
  ];
  await Promise.all(ROL.map(async ([ad, id, acik, kapali]) => {
    const c = await cihaz(id);
    const p = await c.sekme('/');
    await bekle(2500);
    for (const y of acik) {
      c.hatalar.length = 0; c.ag.bozuk.length = 0;
      await c.git(p, y); await p.waitForFunction(() => document.body.innerText.trim().length > 40, null, { timeout: 15000 }).catch(() => {}); await bekle(700);
      const m = await metin(p);
      bak(`${ad}: ${y.replace(/[0-9a-f-]{36}/, ':id')}`, m.length > 40 && !c.hatalar.length && !c.ag.bozuk.length, `${m.length} harf · ${c.hatalar[0] ?? ''} · ${c.ag.bozuk[0] ?? ''}`);
    }
    for (const y of kapali) { await c.git(p, y); await bekle(1500); bak(`${ad}: ${y} sayfasına giremez`, c.adres(p) !== y, c.adres(p)); }
    await c.kapat();
  }));
  // Başka sporcunun raporunun adresini elle yazan sporcu veri görmemeli
  const s = await cihaz(KISI.sporcu1); const p = await s.sekme(`/rapor/${KISI.sporcu2}`); await bekle(2500);
  bak('sporcu: başka sporcunun raporu veri göstermez', !(await metin(p)).includes('Sporcu İki')); await s.kapat();
  const v = await cihaz(KISI.veli1); const p2 = await v.sekme(`/aylik/${KISI.sporcu2}`); await bekle(2500);
  bak('veli: başka çocuğun aylık raporu veri göstermez', !(await metin(p2)).includes('Sporcu İki')); await v.kapat();
  const o = await cihaz(KISI.onaysiz); const p3 = await o.sekme('/ana'); await bekle(2500);
  bak('onaysız sporcu: bekleme ekranı', /onay/i.test(await metin(p3))); await o.kapat();
  const a = await cihaz(null); const p4 = await a.sekme('/panel'); await bekle(2000);
  bak('oturumsuz: giriş ekranına döner', a.adres(p4) === '/' && /giriş yap/i.test(await metin(p4)), a.adres(p4)); await a.kapat();
});
