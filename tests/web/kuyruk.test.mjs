// Kayıt kaybı ve çift kayıt testleri: bağlantı kopması, 401 / 500 / 503, kaybolan cevap, ret, iki sekme, eski sürüm kuyruğu.
import { readFileSync } from 'node:fs';
import { bak, bekle, calistir, cihaz, KISI, kuyruk, oluncaya, sql } from './ortam.mjs';

const say = (not) => Number(sql(`select count(*) from club_logs where note='${not}'`));
const yazma = (f) => ({ yaz, yol }) => (yaz && !yol.includes('message_reads') ? f : null);
async function kaydet(p, not) {
  await p.getByLabel('Süre (dk)').first().fill('60');
  await p.getByRole('button', { name: '6', exact: true }).first().click();
  await p.getByRole('button', { name: /^4/ }).last().click();
  await p.getByPlaceholder(/son 20 dk/).fill(not);
  await p.getByRole('button', { name: 'Kaydet', exact: true }).click();
}
const yazi = (p, r) => oluncaya(async () => r.test(await p.evaluate(() => document.body.innerText)), 8000);
const simdi = (p) => p.getByRole('button', { name: 'Şimdi dene' }).click();

const TEST = {
  async 'bağlantı kopması'(c, p) {
    c.ag.kural = yazma('kopuk'); await kaydet(p, 'kopma');
    bak('kopma: ekranda bekleyen kayıt yazar', await yazi(p, /1 kayıt bu cihazda bekliyor/));
    bak('kopma: "iletildi" denmez', await yazi(p, /bağlantı gelince antrenörüne iletilecek/));
    await p.reload(); await bekle(1500);
    bak('kopma: sayfa yenilenince kayıt duruyor', (await kuyruk(p)).length === 1 && say('kopma') === 0);
    c.ag.kural = null; await p.evaluate(() => window.dispatchEvent(new Event('online')));
    bak('kopma: bağlantı gelince bir kez yazılır', await oluncaya(async () => say('kopma') === 1 && !(await kuyruk(p)).length), `${say('kopma')} satır`);
  },
  async 'gönderim sürerken bağlantı'(c, p) {
    c.ag.kural = yazma('kopuk'); await kaydet(p, 'yarida'); await yazi(p, /1 kayıt bu cihazda bekliyor/);
    let ac, deneme = 0; const kapi = new Promise((r) => { ac = r; }), internet = () => p.evaluate(() => window.dispatchEvent(new Event('online')));
    c.ag.ozel = async (q) => { if (q.method === 'POST' && q.yol.includes('club_logs') && ++deneme === 1) await kapi; return null; };
    c.ag.kural = (q) => (q.yaz && q.yol.includes('club_logs') && deneme === 1 ? 'kopuk' : null);
    await internet(); await oluncaya(() => deneme === 1); await internet(); await bekle(2000); ac(); // sayfanın öbür okumaları bitsin: kuyruğu yalnız bu bağlantı haberi uyandırsın
    bak('yarıda: deneme sürerken gelen bağlantı kaçırılmaz, kayıt hemen ve bir kez yazılır', await oluncaya(async () => say('yarida') === 1 && !(await kuyruk(p)).length, 8000), `${say('yarida')} satır, ${deneme} deneme`);
  },
  async '503'(c, p) {
    c.ag.kural = yazma(503); await kaydet(p, 'k503');
    bak('503: kayıt saklanır, neden yazılır', await yazi(p, /Sunucu cevap vermiyor · 1 kayıt/));
    for (let i = 0; i < 6; i++) { await simdi(p); await bekle(350); }
    bak('503: 6 başarısız denemeden sonra hâlâ sırada', (await kuyruk(p)).filter((o) => !o.err).length === 1);
    c.ag.kural = null; await simdi(p);
    bak('503: sunucu düzelince bir kez yazılır', await oluncaya(async () => say('k503') === 1 && !(await kuyruk(p)).length));
  },
  async '500'(c, p) {
    c.ag.kural = yazma(500); await kaydet(p, 'k500');
    await yazi(p, /1 kayıt/);
    for (let i = 0; i < 5; i++) { await p.getByRole('button', { name: 'Şimdi dene' }).click({ timeout: 800 }).catch(() => {}); await bekle(350); }
    bak('500: üst üste hatada ayrılır ama silinmez', await yazi(p, /1 kayıt gönderilemedi, bu cihazda saklanıyor/) && (await kuyruk(p))[0]?.body.includes('k500'));
    await p.reload(); await bekle(1500);
    bak('500: yenilemeden sonra da içeriğiyle duruyor', (await kuyruk(p))[0]?.body.includes('k500') && await yazi(p, /gönderilemedi/));
    c.ag.kural = null; await p.getByRole('button', { name: 'Tekrar dene' }).first().click();
    bak('500: Tekrar dene ile bir kez yazılır', await oluncaya(async () => say('k500') === 1 && !(await kuyruk(p)).length));
  },
  async '401'(c, p) {
    let n = 0; c.ag.kural = ({ yaz, yol }) => (yaz && !yol.includes('message_reads') && n++ < 2 ? 401 : null);
    await kaydet(p, 'k401'); await yazi(p, /1 kayıt/);
    await simdi(p).catch(() => {});
    bak('401: oturum yenilenir, kayıt bir kez yazılır', await oluncaya(async () => say('k401') === 1 && !(await kuyruk(p)).length), JSON.stringify(c.ag.yazma));
  },
  async '401 kalıcı'(c, p) {
    c.ag.kural = yazma(401); c.ag.yenileme = false; await kaydet(p, 'k401b');
    await bekle(800); await p.getByRole('button', { name: 'Şimdi dene' }).click({ timeout: 1000 }).catch(() => {}); await bekle(1500);
    bak('401 kalıcı: oturum açılamasa da kayıt cihazda', (await kuyruk(p)).length === 1 && say('k401b') === 0);
  },
  async 'kaybolan cevap'(c, p) {
    let n = 0; c.ag.kural = ({ yaz, yol }) => (yaz && !yol.includes('message_reads') && n++ === 0 ? 'cevap-kayip' : null);
    await kaydet(p, 'kayip'); await yazi(p, /1 kayıt|eşitlendi/);
    bak('kaybolan cevap: sunucu ilkinde yazmıştı', say('kayip') === 1);
    await p.evaluate(() => window.dispatchEvent(new Event('online')));
    bak('kaybolan cevap: yeniden gönderim ikinci satır açmaz', await oluncaya(async () => !(await kuyruk(p)).length) && c.ag.yazma.length >= 2 && say('kayip') === 1, `${say('kayip')} satır, ${c.ag.yazma.length} gönderim`);
  },
  async 'ret'(c, p) {
    c.ag.kural = yazma('kopuk'); await kaydet(p, 'ret'); await yazi(p, /1 kayıt/);
    // Sunucunun kabul etmeyeceği değer: başka sporcunun kimliği
    await p.evaluate((b) => { const k = Object.keys(localStorage).find((x) => x.endsWith('akm-offline-queue')); localStorage.setItem(k, localStorage.getItem(k).replaceAll(...b)); }, [KISI.sporcu1, KISI.sporcu2].map((x) => x));
    await p.evaluate((b) => { const k = Object.keys(localStorage).find((x) => x.endsWith('akm-offline-queue')); const l = JSON.parse(localStorage.getItem(k)); l[0].uid = b; localStorage.setItem(k, JSON.stringify(l)); }, KISI.sporcu1);
    c.ag.kural = null; await p.reload();
    bak('ret: kabul edilmeyen kayıt listede kalır', await yazi(p, /1 kayıt gönderilemedi/) && (await kuyruk(p)).length === 1 && say('ret') === 0);
    await p.getByRole('button', { name: 'Göster' }).click();
    await p.getByRole('button', { name: 'Sil', exact: true }).click();
    bak('ret: silmeden önce sorar', (await kuyruk(p)).length === 1);
    await p.getByRole('button', { name: 'Evet, kalıcı olarak sil' }).click();
    bak('ret: onaylayınca silinir', await oluncaya(async () => !(await kuyruk(p)).length));
  },
  async 'eski sürüm kuyruğu'(c, p) {
    const satir = (not) => ({ athlete_id: KISI.sporcu1, day: '2026-02-01', kind: 'Antrenman', minutes: 30, rpe: 5, feel: 3, content: [], pain: false, note: not });
    await p.evaluate(([u, a, b]) => localStorage.setItem('akm-offline-queue', JSON.stringify([
      { id: '1', uid: u, label: 'Kulüp antrenmanı', at: '2026-02-01T10:00:00Z', table: 'club_logs', kind: 'insert', rows: [a] },
      { id: '2', uid: u, label: 'Kulüp antrenmanı', at: '2026-02-01T10:01:00Z', method: 'POST', url: 'https://dnormylfnhyefgbtouwx.supabase.co/rest/v1/club_logs', body: JSON.stringify(b), prefer: null },
      { id: '3', uid: u, label: 'Günlük durum', at: '2026-02-01T10:02:00Z', table: 'wellness', kind: 'upsert', onConflict: 'athlete_id,day', rows: [{ athlete_id: u, day: '2026-02-01', sleep: 5 }] },
    ])), [KISI.sporcu1, satir('eski1'), satir('eski2')]);
    await p.reload();
    bak('eski sürüm kuyruğu: üç kayıt da gider', await oluncaya(async () => say('eski1') === 1 && say('eski2') === 1 && sql("select sleep from wellness where day='2026-02-01'") === '5' && !(await kuyruk(p)).length), JSON.stringify(await kuyruk(p)).slice(0, 400));
  },
  async 'iki sekme'(c, p) {
    const p2 = await c.sekme('/kulup'); await bekle(1500);
    c.ag.kural = yazma('kopuk'); await kaydet(p, 'sekme1'); await yazi(p, /1 kayıt/); await kaydet(p2, 'sekme2'); await yazi(p2, /2 kayıt/);
    bak('iki sekme: birbirinin kaydını ezmez', (await kuyruk(p)).length === 2);
    c.ag.kural = null; for (const x of [p, p2]) x.evaluate(() => window.dispatchEvent(new Event('online'))).catch(() => {});
    bak('iki sekme: her kayıt bir kez yazılır', await oluncaya(async () => !(await kuyruk(p)).length && say('sekme1') === 1 && say('sekme2') === 1), `${say('sekme1')}/${say('sekme2')}`);
  },
  async 'çıkış'(c, p) {
    c.ag.kural = yazma(503); await kaydet(p, 'cikis'); await yazi(p, /1 kayıt/);
    await c.git(p, '/hesabim'); await p.getByText('Gönderilmeyi bekleyen kayıtlar').waitFor({ timeout: 15000 });
    bak('çıkış: hesap sayfası bekleyen sayısını yazar', await yazi(p, /1 kayıt yalnız bu cihazda/));
    let soru = ''; p.once('dialog', (d) => { soru = d.message(); d.dismiss(); });
    const cik = () => p.getByRole('button', { name: /Çıkış yap/ }).last().click();
    await cik(); await oluncaya(() => soru);
    bak('çıkış: gönderilmemiş kayıt varken sorar', /1 kayıt henüz gönderilmedi/.test(soru), soru);
    await bekle(500); bak('çıkış: vazgeçince oturum açık kalır', c.adres(p) === '/hesabim', c.adres(p));
    p.once('dialog', (d) => d.accept()); await cik();
    bak('çıkış: onaylayınca çıkar, kayıt cihazda kalır', await oluncaya(() => c.adres(p) === '/') && (await kuyruk(p)).length === 1 && say('cikis') === 0);
    // Başka hesap aynı cihazda girerse bu kayıt gönderilmez
    c.ag.kural = null; await c.gir(p, KISI.sporcu2); await c.git(p, '/ana'); await bekle(2500);
    bak('çıkış: başka hesap bu kaydı göndermez ve görmez', (await kuyruk(p)).length === 1 && say('cikis') === 0 && !/1 kayıt/.test(await p.evaluate(() => document.body.innerText)));
    await c.gir(p, KISI.sporcu1); await c.git(p, '/ana');
    bak('çıkış: aynı hesap girince bir kez yazılır', await oluncaya(async () => say('cikis') === 1 && !(await kuyruk(p)).length), `${say('cikis')}`);
  },
  async 'dosya'(c, p) {
    c.ag.kural = yazma('kopuk'); await kaydet(p, 'dosya'); await yazi(p, /1 kayıt/);
    await c.git(p, '/hesabim'); const bek = p.waitForEvent('download'); await p.getByRole('button', { name: 'Dosyaya indir' }).click();
    const yol = await (await bek).path(); const ic = JSON.parse(readFileSync(yol, 'utf8'));
    bak('dosya: bekleyen kayıt içeriğiyle iner', ic.kayitlar.length === 1 && ic.kayitlar[0].body.includes('dosya'));
    // Tarayıcı verisi silinmiş gibi: kuyruk yok. Dosyaya bir de "değiştiren" kayıt eklenir.
    await p.evaluate(() => localStorage.removeItem('akm-offline-queue'));
    ic.kayitlar.push({ ...ic.kayitlar[0], op: '33333333-3333-4333-8333-333333333333', label: 'Günlük durum', url: ic.kayitlar[0].url.replace('club_logs', 'wellness?on_conflict=athlete_id,day'), prefer: 'resolution=merge-duplicates', body: JSON.stringify([{ athlete_id: KISI.sporcu1, day: '2026-03-01', sleep: 2 }]) });
    c.ag.kural = null; await c.git(p, '/hesabim');
    const yukle = async (icerik) => { const f = p.waitForEvent('filechooser'); await p.getByRole('button', { name: 'Dosyadan geri al' }).click(); await (await f).setFiles({ name: 'k.json', mimeType: 'application/json', buffer: Buffer.from(icerik) }); };
    await yukle(JSON.stringify(ic));
    bak('dosya: geri alınan yeni kayıt gönderilir', await oluncaya(() => say('dosya') === 1), `${say('dosya')}`);
    bak('dosya: değiştiren kayıt onay bekler', await yazi(p, /1 kayıt için onayın gerekiyor/) && sql("select count(*) from wellness where day='2026-03-01'") === '0');
    await yukle(JSON.stringify(ic)); await bekle(1500);
    bak('dosya: ikinci kez yüklemek çift kayıt açmaz', say('dosya') === 1, `${say('dosya')}`);
    await yukle(JSON.stringify({ ...ic, kullanici: KISI.sporcu2 }));
    bak('dosya: başka hesabın dosyası kabul edilmez', await yazi(p, /başka bir hesabın/));
    await yukle('bozuk'); bak('dosya: bozuk dosya uyarı verir', await yazi(p, /Dosya okunamadı/));
  },
  async 'sıra'(c, p) {
    c.ag.kural = yazma(503); await kaydet(p, 'sira1'); await yazi(p, /1 kayıt/);
    c.ag.kural = null;
    await p.getByText('Yeni kayıt ekle').click(); await kaydet(p, 'sira2');
    bak('sıra: bekleyen varken yeni kayıt da sıraya girer, eski önce gider', await oluncaya(() => sql("select string_agg(note,',' order by id) from club_logs where note like 'sira%'") === 'sira1,sira2'), sql("select string_agg(note,',' order by id) from club_logs where note like 'sira%'"));
  },
};
await calistir('Kuyruk', 8193, async () => {
  const secim = process.argv.slice(2);
  const is = Object.entries(TEST).filter(([k]) => !secim.length || secim.includes(k));
  // Dörder dörder, her biri ayrı cihazda
  const sira = [...is];
  await Promise.all([0, 1, 2, 3].map(async () => {
    for (let t; (t = sira.shift());) {
      const c = await cihaz(KISI.sporcu1);
      try { const p = await c.sekme('/kulup'); await p.getByPlaceholder(/son 20 dk/).waitFor({ timeout: 20000 }); await bekle(800); await t[1](c, p); if (c.hatalar.length) bak(`${t[0]}: sayfa hatası`, false, c.hatalar[0]); } catch (e) { bak(`${t[0]}: tamamlandı`, false, e.message.slice(0, 400)); }
      await c.kapat();
    }
  }));
});
