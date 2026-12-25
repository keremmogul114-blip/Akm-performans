// Günlük kullanımın ana akışları, baştan sona. Eski tek kullanımlık betiklerin (t2–t70) hâlâ geçerli olan bölümlerinin karşılığı: tests/ESKI_BETIKLER.md
import { bak, bekle, calistir, cihaz, KISI, oluncaya, pdfYap, sql } from './ortam.mjs';

const { antrenor: A, sporcu1: S1, sporcu2: S2, onaysiz: S3, veli1: V1 } = KISI;
const metin = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const gorunur = (p, r, ms = 8000) => oluncaya(async () => r.test(await metin(p)), ms);
const AKIS = {
  async 'giriş'() {
    const c = await cihaz(null), p = await c.sekme('/'); await gorunur(p, /giriş yap/i);
    bak('giriş: e-posta ve şifre alanı var', await p.locator('input').count() >= 2);
    return c;
  },
  async 'salon'() {
    const c = await cihaz(S1), p = await c.sekme('/fitness');
    const set = (n) => p.getByRole('checkbox', { name: new RegExp(`Back Squat set ${n}`) });
    await set(1).waitFor({ timeout: 20000 });
    bak('salon: programdaki her set için kutu', await p.getByRole('checkbox', { name: /Back Squat set/ }).count() === 3);
    for (const n of [1, 2, 3]) { await set(n).click(); await bekle(150); }
    bak('salon: setler bitince kayıt yazılır', await oluncaya(() => sql(`select done and total_reps=15 from fit_logs where athlete_id='${S1}'`) === 't'), sql(`select * from fit_logs where athlete_id='${S1}'`));
    await c.git(p, '/fitness'); await set(1).waitFor({ timeout: 20000 });
    bak('salon: yeniden açınca işaretler duruyor', await oluncaya(async () => await set(3).getAttribute('aria-checked') === 'true' || /✓/.test(await metin(p))));
    const v = p.getByRole('button', { name: /Back Squat: video/ }).first();
    if (await v.count()) { await v.click(); bak('salon: hareketin videosu açılır', !!(await oluncaya(async () => await p.locator('video, iframe').count() > 0, 5000))); }
    return c;
  },
  async 'program'() {
    const c = await cihaz(A, { w: 1280, h: 900 }), p = await c.sekme(`/program-olustur?a=${S2}`);
    p.on('dialog', (d) => d.accept());
    await p.getByLabel('Program adı').waitFor({ timeout: 20000 }); await p.getByLabel('Program adı').fill('Akış testi');
    await p.getByRole('button', { name: /Egzersiz →/ }).click(); await p.getByLabel('Hareket ara').first().fill('deadlift');
    await p.getByRole('button', { name: /^Trap Bar Deadlift ekle/ }).first().click(); await bekle(1200);
    await c.git(p, `/program-olustur?a=${S2}`);
    bak('program: kaydedilmeyen taslak geri gelir', await gorunur(p, /Kaydedilmemiş taslak var/, 15000));
    await p.getByRole('button', { name: 'Kaldığın yerden devam et' }).click(); await bekle(400);
    await p.getByRole('button', { name: /Dozaj →/ }).first().click(); await p.getByRole('button', { name: /Kontrol →/ }).click();
    await p.getByRole('button', { name: /^Programı (kaydet|güncelle)/ }).first().click();
    bak('program: sporcuya kaydedilir', await oluncaya(() => sql(`select count(*) from fit_plans where athlete_id='${S2}' and title='Akış testi' and active and days::text like '%Trap Bar%'`) === '1'));
    // Aynı hareket çıkarılıp yeniden eklenirse (hazır programı yeniden yüklemek gibi) numarası değişmez: sporcunun tikleri kaybolmaz
    const kayit = () => sql(`select (select string_agg(i->>'id', ',') from jsonb_array_elements(days) g, jsonb_array_elements(g->'items') i where i->>'exercise' like '%Trap Bar%')||'|'||updated_at from fit_plans where athlete_id='${S2}' and active`);
    const ilk = kayit();
    await c.git(p, `/program-olustur?a=${S2}`); await p.getByRole('button', { name: /Egzersiz →/ }).click({ timeout: 20000 });
    await p.getByRole('button', { name: /Trap Bar.* sil$/ }).first().click(); await p.getByLabel('Hareket ara').first().fill('deadlift');
    await p.getByRole('button', { name: /^Trap Bar Deadlift ekle/ }).first().click();
    await p.getByRole('button', { name: /Dozaj →/ }).first().click(); await p.getByRole('button', { name: /Kontrol →/ }).click();
    await p.getByRole('button', { name: /^Programı (kaydet|güncelle)/ }).first().click();
    await oluncaya(() => kayit() !== ilk);
    bak('program: yeniden kaydedince hareketin numarası korunur', kayit() !== ilk && kayit().split('|')[0] === ilk.split('|')[0], `${ilk} → ${kayit()}`);
    bak('program: başka sporcunun programı değişmez', sql(`select title from fit_plans where athlete_id='${S1}' and active`) === 'Test programı');
    return c;
  },
  async 'test girişi'() {
    const c = await cihaz(A, { w: 1280, h: 900 }), p = await c.sekme(`/test-girisi?a=${S2}`);
    const alan = p.getByLabel('Sporcu İki 10 m sprint'); await alan.waitFor({ timeout: 20000 }); await alan.fill('1,92');
    await p.getByRole('button', { name: /^Önizle/ }).click();
    bak('test girişi: önizlemede kayıt yazılmaz', sql("select count(*) from test_results where value=1.92") === '0');
    await p.getByRole('button', { name: /Onayla ve kaydet/ }).click();
    bak('test girişi: değer aynen kaydedilir', await oluncaya(() => sql("select value||athlete_id::text from test_results where value=1.92") === `1.92${S2}`));
    return c;
  },
  async 'Tanita'() {
    const c = await cihaz(S2), p = await c.sekme('/vucut');
    const sec = async (f) => { const w = p.waitForEvent('filechooser'); await p.getByRole('button', { name: /Rapor seç|Başka/ }).first().click(); await (await w).setFiles(f); };
    await p.getByRole('button', { name: /Rapor seç/ }).waitFor({ timeout: 20000 });
    const satir = ['TANITA Vücut Analiz Raporu', '2026-12-20 11:35:29', 'Deneme Kisi Bay Standart 21 69.75 175 22.8', 'Yağsız Kütle 60.1 kg', 'Kas 57.1 kg', 'Yağ 9.65 kg / 13.8 %', 'Sıvı 42.3 kg / 60.6 %', 'Metabolik Yaş 18', 'İç Yağlanma 2.5'];
    await sec({ name: 'rapor.pdf', mimeType: 'application/pdf', buffer: await pdfYap(satir.map((x) => `<p>${x}</p>`).join('')) });
    bak('Tanita: PDF raporu okunur, değer yuvarlanmaz', await gorunur(p, /69,75/, 15000), (await metin(p)).slice(0, 400));
    await p.getByRole('button', { name: /^Kaydet$/ }).click();
    bak('Tanita: ölçüm aynen kaydedilir', await oluncaya(() => sql(`select weight||' '||fat_pct||' '||visceral from body_comp where athlete_id='${S2}'`) === '69.75 13.8 2.5'), sql(`select weight,fat_pct,visceral from body_comp where athlete_id='${S2}'`));
    return c;
  },
  async 'randevu'() {
    const c = await cihaz(S1), p = await c.sekme('/paketim');
    const say = () => Number(sql(`select count(*) from appointments where athlete_id='${S1}' and status='planli'`)), once = say();
    await p.getByRole('button', { name: /^\d\d:\d\d/ }).first().click({ timeout: 20000 }); await p.getByRole('button', { name: 'Randevuyu al' }).click();
    bak('randevu: sporcu boş saati alır', await oluncaya(() => say() === once + 1));
    bak('randevu: saat dolu görünür', sql('select count(*) from availability_slots where appointment_id is not null') === '1');
    return c;
  },
  async 'onay'() {
    const c = await cihaz(A, { w: 1280, h: 900 }), p = await c.sekme('/panel'); await gorunur(p, /Onaysız Sporcu/, 20000);
    await p.getByRole('button', { name: /^Onayla|Onaysız Sporcu.*[Oo]nayla/ }).first().click();
    bak('onay: bekleyen sporcu onaylanır', await oluncaya(() => sql(`select approved_at is not null from profiles where id='${S3}'`) === 't'));
    return c;
  },
  async 'veli mesajı'() {
    const c = await cihaz(V1), p = await c.sekme('/veli-mesaj'); const k = p.getByLabel('Mesaj', { exact: true }); await k.waitFor({ timeout: 20000 });
    await k.fill('Yarın gelemeyecek'); await p.getByRole('button', { name: 'Gönder' }).click();
    bak('veli mesajı: antrenöre kendi kanalından gider', await oluncaya(() => sql("select athlete_id||' '||parent_id from messages where body='Yarın gelemeyecek'") === `${S1} ${V1}`));
    return c;
  },
  async 'veli kodu'() {
    const c = await cihaz(S2), p = await c.sekme('/hesabim'); await p.getByRole('button', { name: 'Veli davet kodu oluştur' }).first().click({ timeout: 20000 });
    const kod = await oluncaya(() => sql(`select code from parent_invites where athlete_id='${S2}'`));
    bak('veli kodu: sporcu 6 haneli kod oluşturur ve görür', /^\w{6}$/.test(kod) && await gorunur(p, new RegExp(kod)), kod);
    return c;
  },
  async 'sakatlık'() {
    const c = await cihaz(S2), p = await c.sekme('/sakatlik'); await p.getByRole('button', { name: /Ağrı \/ sakatlık bildir/ }).click({ timeout: 20000 });
    await p.locator('circle[r="14"]').last().click({ force: true, timeout: 15000 }); await p.getByRole('button', { name: '6', exact: true }).first().click(); await p.getByRole('button', { name: 'Antrenörüme gönder' }).click();
    bak('sakatlık: bildirim yazılır', await oluncaya(() => sql(`select count(*) from injuries where athlete_id='${S2}' and pain=6`) === '1'), sql(`select region,pain from injuries where athlete_id='${S2}'`));
    return c;
  },
  async 'günlük durum'() {
    const c = await cihaz(S1), p = await c.sekme('/durum'); await p.getByRole('button', { name: 'Kaydet' }).first().waitFor({ timeout: 20000 });
    for (const n of ['Uyku', 'Zindelik', 'Kas', 'Stres', 'Ruh']) await p.getByRole('button', { name: new RegExp(`^${n}.*: 4$`) }).first().click();
    await p.getByRole('button', { name: 'Kaydet' }).first().click();
    bak('günlük durum: beş puan kaydedilir', await oluncaya(() => sql(`select sleep+energy+soreness+stress+mood from wellness where athlete_id='${S1}' and day > current_date - 1`) === '20'), sql(`select day,sleep,energy,soreness,stress,mood from wellness where athlete_id='${S1}'`));
    return c;
  },
};
await calistir('Akışlar', 8197, async () => {
  const sira = Object.entries(AKIS).filter(([k]) => process.argv.length < 3 || process.argv.includes(k));
  await Promise.all([0, 1, 2, 3].map(async () => {
    for (let t; (t = sira.shift());) {
      try { const c = await t[1](); bak(`${t[0]}: sayfa hatası ve reddedilen istek yok`, !c.hatalar.length && !c.ag.bozuk.length, `${c.hatalar[0] ?? ''} ${c.ag.bozuk[0] ?? ''}`); await c.kapat(); } catch (e) { bak(`${t[0]}: tamamlandı`, false, e.message.slice(0, 500)); }
    }
  }));
});
