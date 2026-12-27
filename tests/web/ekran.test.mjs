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
