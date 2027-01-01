// Ekran davranışları: sayfaya ulaşma, seçince ayrıntının açılması, eksiksiz listeler ve doğrudan açılan formlar (telefon boyutu).
import { akislar, bak, bekle, cihaz, KISI, oluncaya, sql } from './ortam.mjs';

const { antrenor: A, sporcu1: S1, sporcu2: S2 } = KISI;
const metin = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const gorunur = (p, r, ms = 15000) => oluncaya(async () => r.test(await metin(p)), ms);
const dugme = (p, ad) => p.getByRole('button', { name: ad });
/** Öğe, kaydırmadan ekranda mı */
const ekranda = (k) => oluncaya(() => k.evaluate((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }).catch(() => false), 5000);

// Liste sınırlarını denemek için uydurma 15 sporcu
sql(`insert into auth.users (id, email, raw_user_meta_data) select ('d0000000-0000-0000-0000-0000000000'||lpad(n::text,2,'0'))::uuid, 'liste'||n||'@test.local', jsonb_build_object('full_name','Liste Kişi '||lpad(n::text,2,'0')) from generate_series(1,15) n;
  set session_replication_role = replica; update profiles set role='sporcu', approved_at=now(), kvkk_consent_at=now(), parent_consent_at=now(), team_group='Sporcu', birth_year=2000, sex='E', athlete_no=50+right(id::text,2)::int where id::text like 'd0000000%'`);

await akislar('Ekran davranışları', 8215, {
  async 'günlüğe ulaşma'() {
    const c = await cihaz(A), p = await c.sekme('/antrenman');
    await p.getByRole('tab', { name: 'Antrenman günlüğü' }).click({ timeout: 20000 });
    const son = p.getByRole('button', { name: /Sporcu İki/ }); await son.scrollIntoViewIfNeeded({ timeout: 15000 });
    bak('günlük: listedeki son sporcu da dokunulabilir', await son.evaluate((e) => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }));
    await son.click(); bak('günlük: seçince sporcunun günlüğü ekranda açılır', await ekranda(dugme(p, '+ Seans planla')));
    await dugme(p, 'Listeye dön').click(); bak('günlük: listeye dönülür', await gorunur(p, /Liste Kişi 01/));
    await c.git(p, `/sporcu/${S2}?tab=gunluk`); await dugme(p, 'Antrenman günlüğünü aç').click({ timeout: 20000 });
    bak('günlük: profilden aynı sporcuyla açılır', await gorunur(p, /Sporcu İki Antrenman günlüğü/) && await ekranda(dugme(p, '+ Seans planla')));
    return c;
  },
  async 'seçince ayrıntı'() {
    const c = await cihaz(A), p = await c.sekme('/danisanlar');
    await p.getByRole('tab', { name: 'Danışanlar' }).click({ timeout: 20000 });
    await p.getByRole('button', { name: /Sporcu İki.*Paket/ }).last().click({ timeout: 20000 });
    bak('danışan: ayrıntı kaydırmadan görünür', await ekranda(dugme(p, '+ Paket')));
    await dugme(p, '+ Randevu').click(); await p.getByLabel('Saat').fill('07:15'); await dugme(p, 'Randevuyu kaydet').click();
    bak('danışan: ayrıntıdan randevu kaydedilir', await gorunur(p, /Randevu eklendi/) && sql(`select count(*) from appointments where athlete_id='${S2}'`) === '2');
    await dugme(p, 'Listeye dön').click(); bak('danışan: listeye dönülür', await gorunur(p, /Toplam alacak/));
    await c.git(p, '/cmj'); await p.getByRole('button', { name: /Sporcu İki/ }).click({ timeout: 20000 });
    bak('cmj: ölçüm düğmesi kaydırmadan görünür', await ekranda(p.getByText('Kamerayla çek').first()));
    await dugme(p, 'Listeye dön').click(); bak('cmj: listeye dönülür', await gorunur(p, /Son 7 gün/));
    return c;
  },
  async 'eksiksiz liste'() {
    const c = await cihaz(A), p = await c.sekme('/tanita');
    await dugme(p, 'Tümünü göster (17 sporcu)').click({ timeout: 20000 });
    await p.getByText('Sporcu İki', { exact: true }).click(); bak('tanita: 12. sıradan sonraki sporcu da seçilir', await gorunur(p, /Elle gir · Sporcu İki/));
    await c.git(p, '/program-yaz'); await dugme(p, '+ Program ekle').click({ timeout: 20000 }); await gorunur(p, /Tüm sporcular/);
    const t = await metin(p); bak('program yaz: onaysız sporcu seçilemez, onaylılar listede', !/Onaysız Sporcu/.test(t) && /Sporcu İki/.test(t));
    return c;
  },
  async 'ana sayfa ve sporcular'() {
    const uc = [S2, 'd0000000-0000-0000-0000-000000000001', 'd0000000-0000-0000-0000-000000000002'];
    sql(uc.map((id) => `insert into messages (sender_id, athlete_id, body) values ('${id}', '${id}', 'Soru var ${id.slice(-2)}')`).join(';'));
    const c = await cihaz(A), p = await c.sekme('/panel');
    bak('ana sayfa: okunmamış mesajlar tek satırda toplanır', await gorunur(p, /3 konuşmada 3 okunmamış mesaj/) && !/Soru var 02/.test(await metin(p)), (await metin(p)).slice(0, 600));
    await dugme(p, /3 konuşmada/).click(); await dugme(p, /Sporcu İki.*Soru var/).click(); bak('ana sayfa: açılınca konuşmaya gidilir', await oluncaya(() => c.adres(p) === '/gelen-kutusu') && await gorunur(p, /Soru var/));
    await c.git(p, '/sporcular'); const ara = p.getByLabel('Sporcu ara'); await gorunur(p, /Bugün dikkat/);
    bak('sporcular: arama kutusu ilk ekranda', await ekranda(ara)); await ara.fill('kişi 07');
    bak('sporcular: arama sonucu kaydırmadan görünür', await ekranda(dugme(p, /Liste Kişi 07/)) && !/Bugün dikkat/.test(await metin(p)));
    await ara.fill(''); await dugme(p, /Bugün dikkat/).click(); bak('sporcular: uyarılar açılınca sakat sporcu görünür', await gorunur(p, /Sakat: Diz/i));
    return c;
  },
  async 'antrenman günü'() {
    const gun = sql(`select (now() at time zone 'Europe/Istanbul')::date`);
    sql(`insert into programs (day, title, items, athlete_id) select '${gun}', 'Ortak kuvvet', '[{"id":"y1","name":"Hamle","dose":"3x8"}]', id from profiles where id::text like 'd0000000%' and athlete_no<=54`);
    const c = await cihaz(A), p = await c.sekme(`/antrenman`);
    bak('antrenman: aynı program tek kartta, kişi sayısıyla', await gorunur(p, /Ortak kuvvet.{0,200}4 sporcu/) && !/Hamle/.test(await metin(p)), (await metin(p)).slice(0, 900));
    await dugme(p, /Ortak kuvvet/).click(); await dugme(p, 'Düzenle').nth(3).click(); bak('antrenman: kişinin kendi programı düzenlenir', await gorunur(p, /Programı düzenle/));
    await c.git(p, '/antrenman'); await dugme(p, /Tümünü göster \(\d+ sporcu/).click({ timeout: 20000 }); bak('antrenman: bütün sporcuların durumu açılır', await gorunur(p, /Liste Kişi 15/));
    return c;
  },
  async 'randevu'() {
    const id = sql(`insert into appointments (athlete_id, starts_at, minutes, note) values ('${S1}', now(), 45, 'Deneme randevusu') returning id`), c = await cihaz(A), p = await c.sekme('/danisanlar');
    await gorunur(p, /Deneme randevusu/); const b = p.getByText(/Deneme randevusu/).locator('xpath=ancestor::div[.//*[text()="Yapıldı"]][1]').getByRole('button', { name: 'Yapıldı' }), k = await b.boundingBox(); bak('randevu: durum düğmesi en az 44 px', k.height >= 44, JSON.stringify(k));
    await b.click(); bak('randevu: yapıldı işaretlenir', await oluncaya(() => sql(`select status from appointments where id=${id}`) === 'yapildi'));
    const say = () => +sql('select count(*) from availability_slots where appointment_id is null'), once = say();
    await p.getByRole('tab', { name: 'Boş saatler' }).click(); const x = dugme(p, /saatini sil/).first(); await x.waitFor(); const kx = await x.boundingBox(); await x.click();
    bak('randevu: boş saat büyük düğmeyle silinir', kx.width >= 44 && kx.height >= 44 && await oluncaya(() => say() === once - 1));
    return c;
  },
  async 'profil özeti'() {
    const c = await cihaz(A), p = await c.sekme(`/sporcu/${S1}`);
    bak('profil: program, son test ve paket özette', await gorunur(p, /Test programı.*1,8.*Paket · 10 seans kaldı/i), (await metin(p)).slice(0, 900));
    bak('profil: şifre ve veli kodu kapalı bölümde', !/Veli davet kodu oluştur/.test(await metin(p))); await dugme(p, /Profil ve hesap ayarları/).click();
    bak('profil: ayarlar açılır', await gorunur(p, /Veli davet kodu oluştur/) && /Şifreyi sıfırla/.test(await metin(p)));
    await dugme(p, 'Sedanter').or(p.getByRole('radio', { name: 'Sedanter' })).first().click(); bak('profil: grup ayarlardan değişir', await oluncaya(() => sql(`select team_group from profiles where id='${S1}'`) === 'Sedanter'));
    return c;
  },
  async 'dozaj'() {
    const D = 'd0000000-0000-0000-0000-000000000009', gun = JSON.stringify([{ name: 'Gün 1', items: [{ id: 'q1', muscle: 'x', exercise: 'Hareket Bir', sets: '3', reps: '5', rest: '90', weight: '', note: '' }, { id: 'q2', muscle: 'x', exercise: 'Hareket İki', sets: '', reps: '', rest: '', weight: '', note: '' }] }]);
    sql(`insert into fit_plans (athlete_id, title, weeks, days, active) values ('${D}', 'Dozaj deneme', 4, '${gun}', true)`);
    const c = await cihaz(A), p = await c.sekme(`/program-olustur?a=${D}`); await p.getByRole('tab', { name: /4\. adım: Dozaj/ }).click({ timeout: 20000 });
    bak('dozaj: hareketler kapalı satır, dozu yazılı', await gorunur(p, /1\. Hareket Bir 3 set · 5 tekrar · 90 sn dinlenme.*2\. Hareket İki Doz yazılmadı/) && await p.getByLabel('Tekrar elle').count() === 0, (await metin(p)).slice(0, 900));
    await dugme(p, /Hepsine birden uygula/).click(); await dugme(p, 'Hepsi: Set 4').click(); await dugme(p, '2 harekete uygula').click();
    bak('dozaj: hepsine uygulanır, boş alan değişmez', await gorunur(p, /Hareket Bir 4 set · 5 tekrar · 90 sn.*Hareket İki 4 set Düzenle/), (await metin(p)).slice(0, 900));
    await dugme(p, 'Geri al').click(); bak('dozaj: geri alınır', await gorunur(p, /Hareket Bir 3 set · 5 tekrar.*Hareket İki Doz yazılmadı/));
    await dugme(p, 'Hareket Bir dozunu aç').click(); await p.getByRole('button', { name: 'Set 5', exact: true }).click(); await dugme(p, 'Sonraki: Hareket İki').click(); await p.getByLabel('Tekrar elle', { exact: true }).fill('7');
    bak('dozaj: telefonda yana taşma yok', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await dugme(p, 'Kontrol →').click(); const k = dugme(p, 'Programı güncelle'); await k.waitFor(); bak('kontrol: kaydet düğmesi hep ekranda', await ekranda(k)); await k.click();
    const son = () => sql(`select string_agg((i->>'sets')||'/'||(i->>'reps')||'/'||(i->>'id'), ' ') from fit_plans, jsonb_array_elements(days->0->'items') i where athlete_id='${D}' and active`);
    bak('dozaj: değişen dozlar ve hareket numaraları kaydedilir', await oluncaya(() => son() === '5/5/q1 /7/q2'), son());
    return c;
  },
  async 'salon sırası'() {
    const D = 'd0000000-0000-0000-0000-000000000012', h = (id, ad) => ({ id, muscle: 'x', exercise: ad, sets: '2', reps: '5', rest: '', weight: '20', note: '' });
    sql(`update fit_plans set active=false where athlete_id='${D}'; insert into fit_plans (athlete_id, title, weeks, days, active) values ('${D}', 'Sıra deneme', 4, '${JSON.stringify([{ name: 'Gün 1', items: [h('s1', 'Hareket Bir'), h('s2', 'Hareket İki'), h('s3', 'Hareket Üç')] }])}', true)`);
    const c = await cihaz(D), p = await c.sekme('/fitness'), kutu = (ad) => p.getByRole('checkbox', { name: new RegExp(`${ad} set`) });
    await kutu('Hareket Bir').first().waitFor({ timeout: 20000 });
    bak('salon: yalnız sıradaki hareket açık', await kutu('Hareket Bir').count() === 2 && await kutu('Hareket İki').count() === 0 && await kutu('Hareket Üç').count() === 0);
    bak('salon: günü kaydet hep ekranda', await ekranda(dugme(p, 'Günü kaydet')));
    await kutu('Hareket Bir').nth(0).click(); await kutu('Hareket Bir').nth(1).click();
    bak('salon: biten kapanır, sıradaki açılır', await oluncaya(async () => await kutu('Hareket Bir').count() === 0 && await kutu('Hareket İki').count() === 2) && await gorunur(p, /1\/3 hareket tamam/));
    bak('salon: biten hareket kendiliğinden kaydedilir', await oluncaya(() => sql(`select done||' '||total_reps from fit_logs where athlete_id='${D}' and item_id='s1'`) === 'true 10'));
    await dugme(p, 'Hareket Üç setlerini aç').click(); await kutu('Hareket Üç').first().click(); await dugme(p, 'Günü kaydet').click();
    bak('salon: yarım hareket de elle kaydedilir', await oluncaya(() => sql(`select done||' '||total_reps from fit_logs where athlete_id='${D}' and item_id='s3'`) === 'false 5'));
    return c;
  },
  async 'sporcu ana sayfa'() {
    const c = await cihaz(S1), p = await c.sekme('/ana'); await gorunur(p, /Her şey burada/, 20000); const m = await metin(p);
    bak('sporcu ana: mesajlara tek yer', (m.match(/Hoca(ma|na) yaz/g) ?? []).length === 1, m.slice(0, 900));
    await dugme(p, /Hocana yaz/).click(); bak('sporcu ana: mesaj buradan yazılır', await p.getByPlaceholder(/Sorunu, programla/).isVisible());
    const baglar = await p.getByRole('link').evaluateAll((l) => l.map((x) => x.getAttribute('aria-label') ?? '')), yok = ['Antrenmanım', 'Antrenman günlüğüm', 'Günlük durumum', 'Ağrı', 'Randevu', 'Vücut', 'Testlerim', 'Takibim', 'Salon programım', 'Kulüp|Sağlığım'].filter((x) => !baglar.some((b) => new RegExp(`^(${x})`).test(b)));
    bak('sporcu ana: bütün sayfalara menüden gidilir', !yok.length, yok.join(', '));
    return c;
  },
  async 'veli'() {
    const c = await cihaz(KISI.veli1), p = await c.sekme('/cocugum'), kart = p.getByRole('link', { name: /^Sıradaki randevu/ });
    await kart.waitFor({ timeout: 20000 }); const kalan = p.getByRole('link', { name: /^Kalan seans: 10 seans/ });
    bak('veli: sıradaki randevu ve kalan seans ilk ekranda', await ekranda(kart) && await ekranda(kalan), (await metin(p)).slice(0, 500));
    c.ag.kural = (q) => (/appointments/.test(q.yol) && !q.yaz ? 400 : null); await c.git(p, '/cocugum');
    bak('veli: okunamazsa “randevu yok” denmez', await gorunur(p, /Randevu ve paket bilgisi yüklenemedi/) && !/Randevu yok/.test(await metin(p))); c.ag.kural = null; c.ag.bozuk.length = 0;
    await c.git(p, '/veli-rapor'); bak('veli: yük sözle yazar', await gorunur(p, /Bu haftanın özeti Bu hafta/) && !/ AU|akut|RPE/i.test(await metin(p)));
    const Y = 'd0000000-0000-0000-0000-0000000000e1'; sql(`insert into auth.users (id, email, raw_user_meta_data) values ('${Y}', 'bossveli@test.local', '{"full_name":"Yeni Veli"}'); set session_replication_role = replica; update profiles set role='veli', approved_at=now(), kvkk_consent_at=now() where id='${Y}'`);
    const c2 = await cihaz(Y), p2 = await c2.sekme('/cocugum'); await gorunur(p2, /Henüz bağlı sporcu yok/, 20000);
    for (const y of ['/cocugum', '/veli-rapor', '/odemeler', '/veli-mesaj']) { await c2.git(p2, y); await dugme(p2, 'Kod gir').click({ timeout: 15000 }); bak(`veli: ${y} sayfasından kod girmeye gidilir`, await oluncaya(() => p2.url().includes('/veli-hesap'))); }
    return [c, c2];
  },
  async 'ortak tasarım'() {
    const c = await cihaz(S1), p = await c.sekme('/ana'); await gorunur(p, /Her şey burada/, 20000);
    const vurgu = () => p.evaluate(() => [...document.querySelectorAll('[role=tab][aria-selected=true]')].map((x) => x.innerText.trim()).filter((x) => /^(Ana Sayfa|Antrenman|Mesajlar|Durum|Hesabım)$/.test(x)).join()), eksik = [], bos = [], uzun = [];
    for (const y of ['paketim', 'testler', 'rozetler', 'gelisim', 'takibim', 'vucut', 'fitness', 'gunluk', 'sicrama', 'sakatlik']) {
      await c.git(p, `/${y}`); if (!(await oluncaya(() => p.getByRole('button', { name: 'Geri' }).isVisible().catch(() => false)))) eksik.push(y);
      if (!(await vurgu())) bos.push(y);
      if (!(await p.evaluate(() => [...document.querySelectorAll('[role=tablist]')].every((x) => new Set([...x.children].map((k) => Math.round(k.getBoundingClientRect().top))).size <= 1)))) uzun.push(y);
    }
    bak('ortak: alt sayfaların hepsinde geri düğmesi', !eksik.length, eksik.join()); bak('ortak: alt menüde bölüm hep vurgulu', !bos.length, bos.join()); bak('ortak: sekmeler telefonda tek satır', !uzun.length, uzun.join());
    await c.git(p, '/sakatlik'); const sec = p.getByRole('tab', { name: 'Sakatlık ve ağrı' }); await sec.waitFor({ timeout: 15000 });
    bak('ortak: seçili sekme görünür yere kayar', await oluncaya(() => sec.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })));
    await p.getByRole('button', { name: 'Geri' }).click(); bak('ortak: geri düğmesi çalışır', await oluncaya(() => !p.url().includes('/sakatlik')));
    const c3 = await cihaz(S2), p3 = await c3.sekme('/durum'); const k = dugme(p3, 'Tüm soruları yanıtla'); await k.waitFor({ timeout: 15000 });
    const renk = await k.evaluate((e) => { let t = e; while (t.firstElementChild) t = t.firstElementChild; const s = getComputedStyle(e); return [s.backgroundColor, getComputedStyle(t).color, s.opacity]; });
    const isik = (r) => { const v = (r.match(/[\d.]+/g) ?? [0, 0, 0]).slice(0, 3).map((x) => { const y = x / 255; return y <= 0.03928 ? y / 12.92 : ((y + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    const [a, b] = [isik(renk[0]), isik(renk[1])], oran = renk[2] === '1' ? (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) : 0;
    bak('ortak: pasif düğmenin yazısı okunur (en az 4,5)', oran >= 4.5, `${oran} ${renk}`);
    const c2 = await cihaz(A), p2 = await c2.sekme('/test-girisi'); const ad = p2.getByText('Sporcu İki', { exact: true }).first(); await ad.waitFor({ timeout: 40000 });
    bak('tablo: kaydırma ipucu yazar', await gorunur(p2, /Tablo yana kayar/)); await p2.getByLabel('Sporcu İki 20 m sprint').scrollIntoViewIfNeeded(); await p2.getByLabel(/^Sporcu İki /).last().scrollIntoViewIfNeeded(); await bekle(300);
    bak('tablo: yana kaydırınca sporcu adı sabit kalır', await ad.evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && e.contains(document.elementFromPoint(r.x + 20, r.y + r.height / 2)); }));
    for (const [y, r] of [['/sporcular', /Sporcu İki/], ['/seans-planla', /Sporcu İki/], ['/tanita', /Sporcu İki/], ['/gelen-kutusu', /Sporcu İki/], ['/program-olustur', /Sporcu İki/]]) {
      await c2.git(p2, y); const ara = p2.getByLabel('Sporcu ara', { exact: true }); await ara.fill('SPORCU IKI', { timeout: 20000 });
      bak(`seçici: ${y} Türkçe karaktersiz bulur`, await oluncaya(async () => { const m = await metin(p2); return r.test(m) && !/Liste Kişi 0[1-9]/.test(m); }), (await metin(p2)).slice(0, 300));
    }
    return [c, c2, c3];
  },
  async 'zorluk 30 dakika sonra'() {
    const K = 'd0000000-0000-0000-0000-000000000013', gun = sql(`select (now() at time zone 'Europe/Istanbul')::date`), dun = sql(`select (now() at time zone 'Europe/Istanbul')::date-1`);
    const pid = sql(`insert into programs (day, title, items, athlete_id, place) values ('${gun}', 'Sıçrama günü', '[{"id":"z1","name":"Hamle","dose":"3x8"}]', '${K}', '50 dk') returning id`).split('\n')[0];
    const fit = sql(`insert into fit_plans (athlete_id, title, weeks, days, active) values ('${K}', 'Deneme salon', 2, '[{"name":"Gün A","items":[{"id":"f1","exercise":"Squat","sets":"1","reps":"5"}]}]', true) returning id`).split('\n')[0];
    const c = await cihaz(K), p = await c.sekme('/program'), oku = () => sql(`select coalesce(rpe::text,'yok')||' '||coalesce(minutes::text,'yok') from program_complete where program_id=${pid}`);
    await dugme(p, 'Antrenmanı tamamladım').click({ timeout: 20000 });
    bak('zorluk: bitince hemen sorulmaz, saati yazar', await gorunur(p, /Zorluğunu saat \d\d:\d\d olunca/) && oku() === 'yok yok' && !/ne kadar zordu/.test(await metin(p)), oku());
    sql(`update program_complete set at=now()-interval '31 minutes' where program_id=${pid}`); await c.git(p, '/ana');
    bak('zorluk: 30 dakika sonra ana sayfanın üstünde sorulur', await gorunur(p, /Antrenman ne kadar zordu\?.{0,60}Sıçrama günü/, 20000) && await p.getByLabel(/Kaç dakika/).or(p.locator('input[value="50"]')).first().inputValue() === '50');
    await dugme(p, 'Zorluk: 8').click(); await dugme(p, 'Zorluğu kaydet').click(); bak('zorluk: cevap ve süre yazılır, soru kapanır', await oluncaya(() => oku() === '8 50') && await oluncaya(async () => !/ne kadar zordu/.test(await metin(p))), oku());
    await c.git(p, '/fitness'); await p.getByLabel('Squat tamamlandı').first().click({ timeout: 20000 });
    const salon = () => sql(`select coalesce(rpe::text,'yok')||' '||coalesce(minutes::text,'yok') from fit_sessions where plan_id=${fit}`);
    bak('zorluk: salon günü bitince seans kaydı oluşur', await oluncaya(() => salon() === 'yok yok') && await gorunur(p, /Antrenman bitti/), salon());
    await dugme(p, 'Bitirmedim, geri al').click(); bak('zorluk: bitiş geri alınır', await oluncaya(() => salon() === '')); await dugme(p, 'Antrenmanı bitirdim').click(); await oluncaya(() => salon() === 'yok yok');
    sql(`update fit_sessions set day='${dun}', ended_at=now()-interval '15 hours' where plan_id=${fit}`); await c.git(p, '/durum');
    bak('zorluk: dünkü cevapsız seans sabah durum sayfasında sorulur', await gorunur(p, /Dünkü antrenman ne kadar zordu\?/, 20000) && await p.getByLabel('Dünkü seansın zorluğu (RPE, 1–10)').count() === 0);
    await dugme(p, '60 dk').click(); await dugme(p, 'Zorluk: 6').click(); await dugme(p, 'Zorluğu kaydet').click(); bak('zorluk: salon cevabı yazılır, yeniden sorulmaz', await oluncaya(() => salon() === '6 60') && await gorunur(p, /6\/10 · yazılmış/), salon());
    const c2 = await cihaz(A), p2 = await c2.sekme(`/takip?a=${K}`); bak('zorluk: iki seansın yükü antrenörün takibinde', await gorunur(p2, /(760|400|360) ?AU/, 20000), (await metin(p2)).slice(0, 700));
    return [c, c2];
  },
  async 'günlük durum'() {
    sql(`insert into wellness (athlete_id, day, sleep, energy, soreness, stress, mood, sleep_hours, prev_rpe) values ('${S1}', (now() at time zone 'Europe/Istanbul')::date, 5,4,3,4,5, 8.5, 6)`);
    const c = await cihaz(S1), p = await c.sekme('/durum');
    bak('durum: bugünün kaydı doğrudan açılınca dolu gelir', await gorunur(p, /Kaydedildi · hazır olma puanı 21 \/ 25/) && await p.getByLabel('Uyku süresi (saat)').inputValue() === '8,5');
    await p.getByLabel('Uyku süresi (saat)').fill('7'); await dugme(p, 'Kaydet').first().click();
    const oku = () => sql(`select sleep||' '||energy||' '||soreness||' '||sleep_hours::float||' '||prev_rpe from wellness where athlete_id='${S1}' and day=(now() at time zone 'Europe/Istanbul')::date`);
    bak('durum: tek alan değişince öbür yanıtlar korunur', await oluncaya(() => oku() === '5 4 3 7 6'), oku());
    // Kayıt geç gelirse sporcunun o sırada yazdığı silinmez
    const c2 = await cihaz(S1); let ac; const kapi = new Promise((r) => { ac = r; });
    c2.ag.ozel = async (q) => { if (q.method === 'GET' && q.yol.endsWith('/wellness')) await kapi; return null; };
    const p2 = await c2.sekme('/durum'); await p2.getByLabel('Uyku süresi (saat)').fill('6', { timeout: 20000 }); ac(); await bekle(1500);
    bak('durum: geç gelen kayıt yazılanı ezmez', await p2.getByLabel('Uyku süresi (saat)').inputValue() === '6');
    return [c, c2];
  },
  async 'iki antrenman'() {
    const gun = sql(`select (now() at time zone 'Europe/Istanbul')::date`);
    sql(`insert into programs (day, title, items, athlete_id) values ('${gun}', 'Sahada çeviklik', '[{"id":"x1","name":"Slalom","dose":"4"}]', '${S2}')`);
    const c = await cihaz(S2), p = await c.sekme('/ana');
    bak('ana sayfa: salon programı ve günlük program birlikte görünür', await gorunur(p, /Bugün ayrıca: Sahada çeviklik/) && /Test programı/.test(await metin(p)), (await metin(p)).slice(0, 500));
    await dugme(p, /Bugün ayrıca/).or(p.getByRole('link', { name: /Bugün ayrıca/ })).click(); bak('ana sayfa: dokununca program açılır', await gorunur(p, /Slalom/));
    return c;
  },
});
