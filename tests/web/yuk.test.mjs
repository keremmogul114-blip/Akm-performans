// Birleşik antrenman yükü: antrenör, sporcu ve veli ekranları aynı kayıtlardan aynı sonucu gösterir; eksik bilgi 0 görünmez.
import { execFileSync } from 'node:child_process';

import { akislar, bak, cihaz, KISI, oluncaya, sql } from './ortam.mjs';
import { fonksiyon } from './fonksiyon.mjs';

const { antrenor: A, sporcu1: S1, sporcu2: S2, veli1: V1 } = KISI;
const metin = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const gorunur = (p, r, ms = 20000) => oluncaya(async () => r.test(await metin(p)), ms);
const dugme = (p, ad) => p.getByRole('button', { name: ad });
const gun = sql(`select (now() at time zone 'Europe/Istanbul')::date`);
const g = (n) => `date '${gun}' - ${n}`;
const kulup = (id, n, tur, dk, rpe) => `insert into club_logs (athlete_id, day, kind, minutes, rpe, feel, created_at) values ('${id}', ${g(n)}, '${tur}', ${dk}, ${rpe}, 3, now());`;
const gunluk = (id, n, ad, dk, rpe) => `insert into train_sessions (athlete_id, day, title, source, done_at, minutes, rpe) values ('${id}', ${g(n)}, '${ad}', 'sporcu', now(), ${dk}, ${rpe});`;

await akislar('Antrenman yükü', 8231, {
  async 'antrenör düzeltir'() {
    sql(`set session_replication_role = replica; ${kulup(S2, 0, 'Bireysel', 60, 7)} ${gunluk(S2, 0, 'Sprint çalışması', 'null', 'null')} ${kulup(S2, 0, 'Maç', 90, 8)}`);
    const c = await cihaz(A), p = await c.sekme(`/takip?a=${S2}`), oku = () => sql(`select coalesce(minutes::text,'-')||' '||coalesce(rpe::text,'-') from train_sessions where title='Sprint çalışması'`);
    bak('eksik kayıt toplamda 0 değil, eksik diye yazar', await gorunur(p, /Toplam yük 1 ?140 AU 1 seansın süresi ya da zorluğu eksik/) && /Süre ve zorluk yazılmadı/.test(await metin(p)), (await metin(p)).slice(0, 900));
    bak('türler ayrı: maç ve bireysel', /Bireysel 1 seans · 60 dk · 420 AU/.test(await metin(p)) && /Maç 1 seans · 90 dk · 720 AU/.test(await metin(p)));
    bak('kısa geçmişte oran verilmez', /Yeterli geçmiş yok/.test(await metin(p)) && !/Sakatlık riski/i.test(await metin(p)));
    await dugme(p, /Sprint çalışması: düzelt/).click(); await p.getByLabel('Süre (dakika)').fill('50'); await dugme(p, 'Zorluk 6').click(); await p.getByRole('button', { name: 'Saha', exact: true }).click();
    bak('düzeltme yükü önceden gösterir', await gorunur(p, /50 × 6 = 300 AU/)); await dugme(p, 'Düzeltmeyi kaydet').click();
    bak('antrenör süre, zorluk ve türü düzeltir', await oluncaya(() => oku() === '50 6') && await gorunur(p, /Toplam yük 1 ?440 AU/) && /Saha 1 seans · 50 dk · 300 AU/.test(await metin(p)), oku());
    bak('eski değer geçmişte görünür', await gorunur(p, /Antrenör · Zorluk: boş → 6/) && /Tür: Diğer → Saha/.test(await metin(p)));
    // Aynı antrenman iki yere yazılmış
    bak('çift kayıt antrenöre sorulur', await gorunur(p, /Bu iki kayıt aynı antrenman mı\?/)); await dugme(p, /Evet, aynı/).click();
    bak('aynı denince bir kez sayılır, kayıt silinmez', await gorunur(p, /Toplam yük 1 ?(140|020) AU/) && await gorunur(p, /toplama girmiyor/) && oku() === '50 6' && !/aynı antrenman mı/.test(await metin(p)), (await metin(p)).slice(0, 600));
    const [ind] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), dugme(p, 'Excel dosyasını indir').click()]);
    const xl = execFileSync('python3', ['-c', 'import zipfile,sys,re;z=zipfile.ZipFile(sys.argv[1]);print(" ".join(z.read(n).decode() for n in z.namelist() if n.endswith(".xml")))', await ind.path()], { encoding: 'utf8', maxBuffer: 5e7 });
    bak('Excel: aynı kayıtlar, aynı antrenman notuyla', /Sprint çalışması/.test(xl) && /toplama girmez/.test(xl) && /Bilgisi eksik seans/.test(xl) && />1020<|>1140</.test(xl));
    const once = sql(`select count(*) from load_edits`); c.ag.kural = (q) => (/load_correct/.test(q.yol) ? 500 : null);
    await dugme(p, /Maç: düzelt/).click(); await dugme(p, 'Zorluk 9').click(); await dugme(p, 'Düzeltmeyi kaydet').click();
    bak('kaydedilemezse söyler, değer değişmez', await gorunur(p, /Kaydedilemedi/) && sql(`select count(*) from load_edits`) === once); c.ag.kural = null; c.ag.bozuk.length = 0; c.hatalar.length = 0;
    c.ag.kural = (q) => (/training_loads/.test(q.yol) ? 500 : null); await c.git(p, `/takip?a=${S1}`); bak('okunamazsa 0 değil hata gösterir', await gorunur(p, /Antrenman kayıtları yüklenemedi|internet/i), (await metin(p)).slice(0, 300)); c.ag.kural = null; c.ag.bozuk.length = 0; c.hatalar.length = 0;
    return c;
  },
  async 'sporcu ve veli'() {
    sql(`set session_replication_role = replica; ${kulup(S1, 0, 'Antrenman', 60, 7)} ${kulup(S1, 7, 'Antrenman', 60, 5)}`);
    const [c, v, a] = await Promise.all([cihaz(S1), cihaz(V1), cihaz(A)]), [p, pv, pa] = await Promise.all([c.sekme('/takibim'), v.sekme('/veli-rapor'), a.sekme(`/sporcu/${S1}`)]);
    bak('sporcu: seans, süre, günlük ve haftalık yük, değişim', await gorunur(p, /Toplam yük 420 AU/) && /Geçen haftaya göre \+%40/.test(await metin(p)) && /Bugünün yükü 420 AU/.test(await metin(p)) && /Seans 1 60 dk/.test(await metin(p)), (await metin(p)).slice(0, 700));
    bak('sporcu: akut/kronik oran ve düzeltme görmez', !/Akut|Düzelt|Monotoni/.test(await metin(p)));
    bak('veli: sade cümle', await gorunur(pv, /Bu hafta 1 antrenman, toplam 60 dakika\. Geçen haftanın aynı günlerinden belirgin biçimde daha yoğun\./), (await metin(pv)).slice(0, 500));
    bak('veli: AU, RPE, akut geçmez', !/\bAU\b|RPE|akut|monotoni/i.test(await metin(pv)));
    await v.git(pv, `/aylik/${S1}`); bak('veli: aylık raporda da AU yok', await gorunur(pv, /Toplam süre/) && !/\bAU\b/.test(await metin(pv)));
    bak('antrenör: profil özeti aynı yükü gösterir', await gorunur(pa, /420 AU Son 7 gün yük/), (await metin(pa)).slice(0, 500));
    return [c, v, a];
  },
  async 'internetsiz kayıt'() {
    const K = 'e0000000-0000-0000-0000-000000000003'; sql(`insert into auth.users (id, email, raw_user_meta_data) values ('${K}', 'metro@test.local', '{"full_name":"Metro Kişi"}'); set session_replication_role = replica; update profiles set role='sporcu', approved_at=now(), kvkk_consent_at=now(), parent_consent_at=now(), team_group='Sporcu', birth_year=2000, sex='E' where id='${K}'`);
    const c = await cihaz(K), p = await c.sekme('/kulup'), say = () => sql(`select count(*)||' '||coalesce(max(load_au),0) from training_loads where athlete_id='${K}' and source='kulup' and minutes=95`);
    await p.getByLabel('Süre (dk)').fill('95', { timeout: 20000 }); c.ag.kural = (q) => (q.yaz ? 'kopuk' : null);
    await p.getByRole('button', { name: 'Maç', exact: true }).click(); await p.getByRole('button', { name: '8', exact: true }).first().click(); await p.getByRole('button', { name: /^4 ?İyi/ }).click(); await dugme(p, 'Kaydet').click();
    bak('internetsiz: cihazda bekler', await gorunur(p, /bağlantı gelince/) && say() === '0 0', (await metin(p)).slice(-400));
    c.ag.kural = null; await p.evaluate(() => window.dispatchEvent(new Event('online'))); bak('internetsiz: bağlanınca yük görünümüne bir kez girer', await oluncaya(() => say() === '1 760', 40000), say());
    c.ag.bozuk.length = 0; c.hatalar.length = 0; return c;
  },
  async 'haftalık bildirim'() {
    const K = 'e0000000-0000-0000-0000-000000000001', L = 'e0000000-0000-0000-0000-000000000002';
    sql(`insert into auth.users (id, email, raw_user_meta_data) values ('${K}', 'artan@test.local', '{"full_name":"Artan Kişi"}'), ('${L}', 'yeni@test.local', '{"full_name":"Başlayan Kişi"}'); set session_replication_role = replica;
      update profiles set role='sporcu', approved_at=now() where id in ('${K}', '${L}'); insert into push_subscriptions (user_id, endpoint, p256dh, auth) values ('${A}', 'https://deneme/antrenor', 'x', 'y');
      ${kulup(K, 2, 'Antrenman', 120, 9)} ${kulup(K, 10, 'Antrenman', 40, 3)} ${kulup(K, 17, 'Antrenman', 40, 3)} ${kulup(K, 29, 'Antrenman', 40, 3)} ${kulup(L, 2, 'Antrenman', 120, 9)}`);
    const f = await fonksiyon('push', 8239), kayit = () => sql(`select coalesce(sent::text,'-')||' '||(finished_at is not null)||' '||(error is not null) from push_runs where type='weekly'`);
    sql('revoke select on wellness from service_role'); const h = await f.istek({ type: 'weekly' }, { 'x-hook-secret': 'deneme' }); sql('grant select on wellness to service_role');
    bak('bildirim: veri okunamazsa yanlış özet gitmez, hata kaydedilir', h.s === 500 && !globalThis.bildirimler.length && kayit() === '- true true', `${h.s} ${kayit()}`); sql(`delete from push_runs`);
    const r = await f.istek({ type: 'weekly' }, { 'x-hook-secret': 'deneme' }), b = globalThis.bildirimler[0]?.body ?? '';
    bak('bildirim: yükü artan yazılır, yeni başlayan için yanlış uyarı yok', r.s === 200 && /Yükü son 4 haftanın üstünde: Artan(?!.*Başlayan.*·)/.test(b.split(' · ').find((x) => /Yükü/.test(x)) ?? ''), `${r.s} ${b}`);
    const i = await f.istek({ type: 'weekly' }, { 'x-hook-secret': 'deneme' }); bak('bildirim: aynı gün ikinci çağrı yeniden göndermez', i.g.tekrar === true && globalThis.bildirimler.length === 1 && kayit() === '1 true false', `${JSON.stringify(i)} ${kayit()}`);
    const c = await cihaz(A), p = await c.sekme('/hesap'); bak('bildirim: antrenör son özetin sonucunu Hesap sayfasında görür', await gorunur(p, /Son haftalık özet: .{5,20} · gönderildi/), (await metin(p)).slice(0, 500)); f.kapat(); return c;
  },
});
