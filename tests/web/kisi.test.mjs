// Kişi işlemleri baştan sona: Excel'den toplu sporcu ekleme, KVKK veri indirme, hesap ve veri silme.
import { readFileSync } from 'node:fs';

import writeXlsx from 'write-excel-file/node';
import { readSheet } from 'read-excel-file/node';

import { fonksiyon } from './fonksiyon.mjs';
import { akislar, api, bak, cihaz, KISI, oluncaya, sql } from './ortam.mjs';

const { antrenor: A, sporcu1: S1, sporcu2: S2, veli1: V1 } = KISI;
const V2 = 'c0000000-0000-0000-0000-000000000002';
const metin = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const gorunur = (p, r, ms = 10000) => oluncaya(async () => r.test(await metin(p)), ms);
const xlsx = async (satirlar) => ({ name: 'liste.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: await (await writeXlsx(satirlar.map((s) => s.map((value) => ({ value: value === '' ? null : value }))))).toBuffer() });
const indir = async (p, dugme) => { const w = p.waitForEvent('download', { timeout: 15000 }); await p.getByRole('button', { name: dugme }).click(); return readFileSync(await (await w).path()); };
/** Dosya deposu: storage.objects üzerinden liste ve silme */
const depo = (hata = () => false) => ({ yol, method, body }) => {
  if (!yol.startsWith('/storage/v1/')) return null;
  if (hata(yol, method)) return { status: 500, json: { message: 'depo hatası' } };
  if (yol.includes('/object/list/')) return { json: JSON.parse(sql(`select coalesce(json_agg(json_build_object('name', split_part(name,'/',2), 'id', id)), '[]') from storage.objects where name like '${JSON.parse(body).prefix.replace(/\/$/, '')}/%'`)) };
  if (method === 'DELETE') { const l = JSON.parse(body).prefixes; return { json: JSON.parse(sql(`with x as (delete from storage.objects where name in (${l.map((n) => `'${n}'`).join()}) returning name) select coalesce(json_agg(json_build_object('name', name)), '[]') from x`)) }; }
  return { status: 404, json: { message: 'yok' } };
};
/** Kişinin kimliği herhangi bir tabloda kaldı mı (metin ve json sütunları dahil) */
const izler = (id) => sql(`select string_agg(t||':'||n, ' ') from (select c.relname t, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I x where x::text like %L', c.relname, '%${id}%'), false, true, '')))[1]::text::int n from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r') y where n > 0`);

let fn;
await akislar('Kişi işlemleri', 8206, {
  async 'excel'() {
    fn = await fonksiyon('sporcu-ekle', 8209);
    const c = await cihaz(A, { w: 1280, h: 900 }), p = await c.sekme('/sporcular');
    c.ag.ozel = (q) => (q.yol === '/functions/v1/sporcu-ekle' ? (q.method === 'OPTIONS' ? {} : fn.cagir(A, q.body)) : null);
    await p.getByRole('button', { name: 'Sporcu ekle' }).click({ timeout: 20000 });
    const sec = async (f) => { const w = p.waitForEvent('filechooser'); await p.getByRole('button', { name: /Excel dosyası seç|Başka dosya seç/ }).click(); await (await w).setFiles(f); };
    await sec(await xlsx([['İsimsiz', 'Bir şey'], ['a', 'b']])); bak('excel: başlıksız dosya anlaşılır hata verir', await gorunur(p, /başlıkları bulunamadı/));
    await sec({ name: 'bozuk.xlsx', mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', buffer: Buffer.from('excel degil') }); bak('excel: bozuk dosya anlaşılır hata verir', await gorunur(p, /Dosya okunamadı/));
    // Gerçek hayattaki dosya: numara sütunu, büyük harf başlık ve e-posta
    const bas = ['SPORCU NO', 'AD SOYAD', 'E-MAIL', 'GRUP', 'TAKIM', 'MEVKİ', 'DOĞUM YILI', 'CİNSİYET', 'ŞİFRE'];
    await sec(await xlsx([bas,
      [1, 'Irmak Işık', 'IRMAK.ISIK@TEST.LOCAL', 'Sporcu', 'Deneme SK', 'Kanat', 2008, 'K', ''], [2, 'İlker Şen', 'ilker@test.local', 'Sedanter', '', '', 1990, 'erkek', 'Sifre123'],
      [3, '', 'adsiz@test.local', '', '', '', '', '', ''], [4, 'Yanlış Posta', 'posta', '', '', '', '', '', ''], [5, 'İkinci Irmak', 'irmak.isik@test.local', '', '', '', '', '', ''],
      [6, 'Yıl Hatalı', 'yil@test.local', '', '', '', 'iki bin', '', ''], [7, 'Kısa Şifre', 'kisa@test.local', '', '', '', '', '', '123'], [8, 'Eski Hesap', 'sporcu1@test.local', '', '', '', '', '', '']]));
    bak('excel: 3 satır hazır, 5 satırda sorun', await gorunur(p, /3 sporcu eklenmeye hazır · 5 satırda sorun var/), (await metin(p)).slice(300, 900));
    bak('excel: onaylamadan hesap açılmaz', sql(`select count(*) from auth.users where email like '%irmak%'`) === '0');
    await p.getByRole('button', { name: '3 sporcuyu ekle' }).dblclick({ timeout: 5000 });
    bak('excel: sonuç satır satır yazılır', await gorunur(p, /2 sporcu eklendi · 1 eklenemedi/) && /zaten hesap var/.test(await metin(p)), (await metin(p)).slice(300, 900));
    const kayit = sql(`select string_agg(p.full_name||'|'||u.email||'|'||p.role||'|'||p.team_group||'|'||coalesce(p.birth_year::text,'')||'|'||coalesce(p.sex,'')||'|'||(p.approved_at is not null)||'|'||(p.athlete_no is not null)||'|'||(p.kvkk_consent_at is null), ' / ' order by u.email desc) from profiles p join auth.users u using (id) where u.email in ('irmak.isik@test.local','ilker@test.local')`);
    bak('excel: bilgiler doğru, hesap onaylı, KVKK onayı sporcuya kalır', kayit === 'Irmak Işık|irmak.isik@test.local|sporcu|Sporcu|2008|K|true|true|true / İlker Şen|ilker@test.local|sporcu|Sedanter|1990|E|true|true|true', kayit);
    const g = await readSheet(await indir(p, 'Giriş bilgilerini indir (Excel)'));
    bak('excel: giriş dosyasında geçici şifre var, verilen şifre açık yazılmaz', g.length === 3 && g[1][1] === 'Irmak Işık' && /^\w{8}$/.test(g[1][3]) && !JSON.stringify(g).includes('Sifre123'), JSON.stringify(g));
    bak('excel: var olan hesap değişmez', sql(`select full_name from profiles where id='${S1}'`) === 'Sporcu Bir');
    // Eklenen sporcu ilk girişte KVKK onayı verir
    const id = sql(`select id from auth.users where email='irmak.isik@test.local'`), c2 = await cihaz(id), p2 = await c2.sekme('/');
    bak('excel: eklenen sporcu önce KVKK onayını görür', await gorunur(p2, /açık rıza veriyorum/, 20000), (await metin(p2)).slice(0, 200));
    // Yanıt kaybolursa: hesap açılmış olabilir, antrenöre ne yapacağı söylenir
    c.ag.ozel = async (q) => { if (q.yol !== '/functions/v1/sporcu-ekle') return null; if (q.method === 'OPTIONS') return {}; await fn.cagir(A, q.body); return { status: 504, json: {} }; };
    await sec(await xlsx([bas, [9, 'Yanıtı Kayıp', 'kayip@test.local', '', '', '', '', '', '']])); await p.getByRole('button', { name: '1 sporcuyu ekle' }).click();
    bak('excel: yanıt gelmezse hesapların açılmış olabileceği söylenir', await gorunur(p, /açılmış olabilir/), (await metin(p)).slice(300, 800));
    return [c, c2];
  },
  async 'excel yetki'() {
    const f = await oluncaya(() => fn, 20000), satir = { rows: [{ full_name: 'Kaçak', email: 'kacak@test.local' }] };
    for (const [ad, k, s] of [['oturumsuz', null, 401], ['sporcu', S2, 403], ['veli', V2, 403]]) { const r = await f.cagir(k, satir); bak(`excel yetki: ${ad} ekleyemez`, r.status === s, `${r.status} ${JSON.stringify(r.json)}`); }
    bak('excel yetki: boş ve bozuk istek reddedilir', (await f.cagir(A, { rows: [] })).status === 400 && (await f.cagir(A, 'bozuk')).status === 400);
    bak('excel yetki: 100 üstü reddedilir', (await f.cagir(A, { rows: Array(101).fill(satir.rows[0]) })).status === 413);
    bak('excel yetki: hiçbir hesap açılmadı', sql(`select count(*) from auth.users where email='kacak@test.local'`) === '0');
    bak('excel yetki: sporcu kendini onaylayamaz', (await api(KISI.onaysiz, 'rpc/approve_imported', 'POST', { target: KISI.onaysiz })).s >= 400);
    return [];
  },
  async 'kvkk indirme'() {
    sql(`insert into wellness (athlete_id, day, sleep, energy, soreness, stress, mood) select '${S2}', current_date - g, 3,3,3,3,3 from generate_series(10,1209) g`);
    sql(`with s as (insert into train_sessions (athlete_id, day, title, source) values ('${S2}', current_date, 'İndirilecek seans', 'antrenor') returning id) insert into train_blocks (session_id, name, metrics) select s.id, name, metrics from s, metric_types limit 1`);
    sql(`insert into messages (sender_id, athlete_id, body) values ('${A}', '${S2}', 'İki numaraya mesaj'), ('${A}', '${S1}', 'Bir numaraya mesaj')`);
    const c = await cihaz(S2), p = await c.sekme('/hesabim'), v = JSON.parse(await indir(p, 'Verilerimi indir')), t = JSON.stringify(v);
    bak('kvkk indirme: profil, günlük durum, ölçüm, program, seans ve mesaj var', v.ben.profil.full_name === 'Sporcu İki' && v.ben.test_results.length === 3 && v.ben.fit_plans.length >= 1 && /İndirilecek seans/.test(t) && /İki numaraya mesaj/.test(t), Object.keys(v.ben).join());
    bak('kvkk indirme: 1000 satırdan uzun kayıt eksiksiz', v.ben.wellness.length === 1201, String(v.ben.wellness.length));
    bak('kvkk indirme: başkasının verisi ve antrenörün özel notu yok', !t.includes(S1) && !/Bir numaraya mesaj/.test(t) && !/gizli not/.test(t));
    // Dosyada olmayan ama sporcunun görebildiği kendi kayıtları
    const eksik = sql(`select string_agg(c.relname, ' ') from pg_class c join pg_attribute a on a.attrelid=c.oid and a.attname='athlete_id' where c.relnamespace='public'::regnamespace and c.relkind='r' and has_table_privilege('authenticated', c.oid, 'select')`).split(' ')
      .filter((x) => !readFileSync(new URL('../../src/data/kvkk.ts', import.meta.url), 'utf8').includes(`'${x}'`) && !['train_sessions', 'messages', 'coach_notes', 'coach_reviews', 'gps_draft_rows'].includes(x));
    bak('kvkk indirme: sporcuya bağlı her tablo kapsamda', !eksik.length, eksik.join());
    c.ag.kural = (q) => (/\/injuries/.test(q.yol) ? 500 : null);
    let indi = false; p.once('download', () => { indi = true; }); await p.getByRole('button', { name: 'Verilerimi indir' }).click();
    bak('kvkk indirme: bir bölüm okunamazsa eksik dosya verilmez', await gorunur(p, /İndirilemedi/) && !indi, `indi=${indi}`);
    c.ag.bozuk.length = 0;
    const c2 = await cihaz(V2), p2 = await c2.sekme('/veli-hesap'); if (!await gorunur(p2, /Verilerimi indir/, 6000)) await c2.git(p2, '/hesabim');
    const w = JSON.parse(await indir(p2, 'Verilerimi indir')), ck = Object.keys(w).find((k) => k.startsWith('cocuk_'));
    bak('kvkk indirme: veli kendi ve çocuğunun verisini alır', w.ben.profil.full_name === 'Veli İki' && w[ck]?.profil.full_name === 'Sporcu İki' && !JSON.stringify(w).includes(S1), Object.keys(w).join());
    return [c, c2];
  },
  async 'kvkk silme'() {
    sql(`insert into storage.objects (bucket_id, name) values ('avatars','${S1}/1.jpg'), ('avatars','${S1}/2.jpg'), ('avatars','${S2}/9.jpg')`); sql(`update profiles set avatar_path='${S1}/2.jpg' where id='${S1}'`);
    sql(`insert into train_sessions (athlete_id, day, title, source) values ('${S1}', current_date, 'Silinecek', 'sporcu')`); await api(S1, 'rpc/insert_once', 'POST', { p_op: crypto.randomUUID(), p_table: 'club_logs', p_rows: [{ athlete_id: S1, day: '2026-01-02', kind: 'Antrenman', minutes: 60, rpe: 5, load_au: 300 }] });
    for (const [ad, k] of [['sporcu', S2], ['başka veli', V2], ['oturumsuz', null]]) bak(`kvkk silme: ${ad} başkasının silinmesini isteyemez`, (await api(k, 'deletion_requests', 'POST', { target_id: S1, requested_by: k ?? S1 })).s >= 400);
    bak('kvkk silme: talep yokken antrenör de silemez', (await api(A, 'rpc/delete_account', 'POST', { target: S1 })).s >= 400);
    const c = await cihaz(V1), p = await c.sekme('/veli-hesap'); if (!await gorunur(p, /çocuğum\): hesabı sil/, 6000)) await c.git(p, '/hesabim');
    const talep = () => sql(`select count(*) from deletion_requests where target_id='${S1}' and requested_by='${V1}'`);
    const iste = async () => { await p.getByRole('button', { name: /Sporcu Bir.*hesabı sil/ }).click({ timeout: 10000 }); await p.getByRole('button', { name: 'Evet, silme talebi gönder' }).dblclick(); };
    await iste(); bak('kvkk silme: veli çocuğu için talep açar', await oluncaya(() => talep() === '1') && await gorunur(p, /silme talebi .* tarihinde alındı/));
    await p.getByRole('button', { name: 'Talebi geri al' }).click(); bak('kvkk silme: talep geri alınabilir', await oluncaya(() => talep() === '0')); await iste(); await oluncaya(() => talep() === '1');
    bak('kvkk silme: sporcu ve veli kendisi silemez', (await api(S1, 'rpc/delete_account', 'POST', { target: S1 })).s >= 400 && (await api(V1, 'rpc/delete_account', 'POST', { target: S1 })).s >= 400 && sql(`select count(*) from profiles where id='${S1}'`) === '1');
    const c2 = await cihaz(A, { w: 1280, h: 900 }), p2 = await c2.sekme('/sporcular'), foto = () => sql(`select count(*) from storage.objects where name like '${S1}/%'`);
    c2.ag.ozel = depo((yol, m) => m === 'DELETE'); await p2.getByRole('button', { name: 'Talebi uygula' }).click({ timeout: 20000 }); await p2.getByRole('button', { name: 'Kalıcı olarak sil' }).click();
    bak('kvkk silme: fotoğraf silinemezse hesap da silinmez, antrenöre söylenir', await gorunur(p2, /Silinemedi/) && sql(`select count(*) from profiles where id='${S1}'`) === '1' && foto() === '2', `${(await metin(p2)).slice(0, 300)} foto=${foto()}`);
    c2.ag.ozel = depo(); if (sql(`select count(*) from profiles where id='${S1}'`) === '1') { await p2.getByRole('button', { name: 'Talebi uygula' }).click({ timeout: 5000 }); await p2.getByRole('button', { name: 'Kalıcı olarak sil' }).click(); }
    bak('kvkk silme: antrenör onaylayınca hesap silinir', await oluncaya(() => sql(`select count(*) from auth.users where id='${S1}'`) === '0') && await gorunur(p2, /tüm verileri silindi/));
    bak('kvkk silme: hiçbir tabloda iz kalmaz', izler(S1) === '', izler(S1)); bak('kvkk silme: eski ve yeni bütün fotoğraflar silinir', foto() === '0', foto());
    bak('kvkk silme: başka sporcunun verisi ve fotoğrafı durur', sql(`select count(*) from test_results where athlete_id='${S2}'`) === '3' && sql(`select count(*) from storage.objects where name like '${S2}/%'`) === '1');
    bak('kvkk silme: işlem kişi bilgisi olmadan kaydedilir', sql(`select count(*) from kvkk_log where kind='hesap_silindi'`) === '1');
    // Silinen sporcunun açık kalmış telefonu
    const c3 = await cihaz(S1), p3 = await c3.sekme('/ana'); await oluncaya(async () => (await metin(p3)).length > 40, 15000);
    bak('kvkk silme: silinen hesabın açık telefonu kayıtları göstermez, sayfa çökmez', !/Sporcu Bir/.test(await metin(p3)) && !c3.hatalar.length && (await metin(p3)).length > 40, `${(await metin(p3)).slice(0, 200)} ${c3.hatalar[0] ?? ''}`); c3.ag.bozuk.length = 0;
    return [c, c2, c3];
  },
}, 4);
fn?.kapat(); process.exit();
