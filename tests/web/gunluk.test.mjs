// Antrenman günlüğü baştan sona: antrenör planlar → sporcu girer → kayıt aynen durur; yetki sınırları, hatalı giriş, internetsiz kullanım.
import { akislar, api, bak, bekle, cihaz, KISI, kuyruk, oluncaya, sql } from './ortam.mjs';

const { antrenor: A, sporcu1: S1, sporcu2: S2, veli1: V1 } = KISI;
const metin = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const gorunur = (p, r, ms = 10000) => oluncaya(async () => r.test(await metin(p)), ms);
const hucre = (p, ad, i = 0) => p.getByLabel(ad, { exact: true }).nth(i);
const yaz = async (k, v) => { await k.fill(v); await k.blur(); };
/** Veritabanında hazır seans: Acceleration bloğu, tek set */
const seansKur = (kisi, ad, hedef = {}, sonuc = {}, kaynak = 'antrenor') => sql(`with s as (insert into train_sessions (athlete_id, day, title, source) values ('${kisi}', current_date, '${ad}', '${kaynak}') returning id),
  b as (insert into train_blocks (session_id, name, metrics, type_id) select s.id, t.name, t.metrics, t.id from s, metric_types t where t.name='Acceleration' returning id)
  insert into train_sets (block_id, target, actual, added_by) select id, '${JSON.stringify(hedef)}', '${JSON.stringify(sonuc)}', '${kaynak}' from b returning id`);
const set = (id, alan) => JSON.parse(sql(`select ${alan} from train_sets where id='${id}'`));

await akislar('Antrenman günlüğü', 8203, {
  async 'plan'() {
    const c = await cihaz(A, { w: 1280, h: 900 }), p = await c.sekme(`/seans-planla?a=${S2}`);
    await p.getByRole('button', { name: '+ Seans planla' }).click({ timeout: 20000 });
    await p.getByRole('button', { name: 'Oluştur', exact: true }).click();
    bak('plan: adsız seans oluşturulmaz', await gorunur(p, /Seans adı yaz/) && sql(`select count(*) from train_sessions where athlete_id='${S2}' and title='Plan testi'`) === '0');
    await p.getByLabel('Seans adı').fill('Plan testi'); await p.getByLabel('Tarih').fill('31.02.2027'); await p.getByRole('button', { name: 'Oluştur', exact: true }).click();
    bak('plan: olmayan tarih reddedilir', await gorunur(p, /Tarihi GG\.AA\.YYYY yaz/));
    await p.getByLabel('Tarih').fill(new Date().toLocaleDateString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Europe/Istanbul' }));
    await p.getByRole('button', { name: 'Acceleration', exact: true }).click(); await p.getByRole('button', { name: '3', exact: true }).click();
    await p.getByRole('button', { name: 'Oluştur', exact: true }).dblclick();
    const say = () => sql(`select count(distinct s.id)||'/'||count(x.id) from train_sessions s left join train_blocks b on b.session_id=s.id left join train_sets x on x.block_id=b.id where s.athlete_id='${S2}' and s.title='Plan testi' and s.source='antrenor'`);
    await oluncaya(() => say() === '1/3'); await bekle(600);
    bak('plan: çift dokunuşta tek seans, 3 set', say() === '1/3', say());
    const d = hucre(p, 'Distance (m)'), oku = () => sql(`select x.target->>'distance' from train_sets x join train_blocks b on b.id=x.block_id join train_sessions s on s.id=b.session_id where s.title='Plan testi' and x.position=0`);
    await yaz(d, '1500'); await oluncaya(() => oku() === '1500');
    await d.focus(); await d.blur(); await bekle(500);
    bak('plan: 1500 m, kutuya yeniden dokununca bozulmaz', oku() === '1500', oku());
    await c.git(p, `/seans-planla?a=${S2}`); await d.waitFor({ timeout: 20000 });
    const kutular = await p.getByLabel('Distance (m)', { exact: true }).all(); for (const k of kutular) { await k.focus(); await k.blur(); } await bekle(500);
    bak('plan: yeniden açınca 1500 m aynı', oku() === '1500' && (await Promise.all(kutular.map((k) => k.inputValue()))).includes('1500'), oku());
    return c;
  },
  async 'sporcu'() {
    const id = seansKur(S1, 'Sprint günü', { distance: 30, intensity: 95 }), c = await cihaz(S1), p = await c.sekme('/gunluk');
    await gorunur(p, /Sprint günü/, 20000);
    const z = hucre(p, 'Time (sec)');
    bak('sporcu: antrenörün hedefi düzenlenemez', await p.getByLabel('Distance (m)', { exact: true }).count() === 0 && /30 m/.test(await metin(p)));
    await yaz(z, '4,126'); await oluncaya(() => set(id, 'actual').time === 4.126);
    bak('sporcu: sonuç aynen kaydedilir', set(id, 'actual').time === 4.126, JSON.stringify(set(id, 'actual')));
    await z.focus(); await z.blur(); await bekle(500);
    bak('sporcu: kutuya yeniden dokununca değer yuvarlanmaz', set(id, 'actual').time === 4.126, JSON.stringify(set(id, 'actual')));
    await yaz(z, '4,1,2'); await bekle(600);
    bak('sporcu: anlaşılmayan yazım eski değeri silmez', set(id, 'actual').time === 4.126, JSON.stringify(set(id, 'actual')));
    await yaz(z, ''); await oluncaya(() => !('time' in set(id, 'actual')));
    bak('sporcu: değeri bilerek silebilir', !('time' in set(id, 'actual'))); await yaz(z, '4,2');
    await p.getByRole('checkbox', { name: '1. set tamamlandı' }).first().click(); await p.getByLabel('Seans notu').first().fill('Isınma iyiydi'); await p.getByLabel('Seans notu').first().blur();
    await p.getByRole('button', { name: 'Seansı tamamla' }).first().click(); await p.getByLabel('Süre (dakika)').fill('60'); await p.getByRole('button', { name: 'Kaydet', exact: true }).click();
    await oluncaya(() => sql(`select (done_at is not null)||' '||coalesce(rpe::text,'yok') from train_sessions where title='Sprint günü'`) === 'true yok');
    bak('sporcu: bugünün zorluğu hemen sorulmaz', sql(`select coalesce(rpe::text,'yok') from train_sessions where title='Sprint günü'`) === 'yok');
    sql(`set session_replication_role = replica; update train_sessions set done_at=now()-interval '31 minutes' where title='Sprint günü'`);
    await c.git(p, '/ana'); await gorunur(p, /ne kadar zordu\?.{0,80}Sprint günü/, 20000); await p.getByRole('button', { name: 'Zorluk: 7' }).click(); await p.getByRole('button', { name: 'Zorluğu kaydet' }).click();
    const son = () => sql(`select rpe||' '||minutes||' '||note||' '||(done_at is not null) from train_sessions where title='Sprint günü'`);
    bak('sporcu: not, zorluk, süre ve tamamlama yazılır', await oluncaya(() => son() === '7 60 Isınma iyiydi true'), son());
    bak('sporcu: set işareti yazılır', sql(`select done from train_sets where id='${id}'`) === 't');
    await c.git(p, '/gunluk'); bak('sporcu: yeniden açınca hepsi duruyor', await gorunur(p, /Tamamlandı · zorluk \(RPE\) 7 · 60 dk/, 20000));
    bak('sporcu: telefonda sayfa yana taşmaz', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    return c;
  },
  async 'kendi seansı'() {
    const c = await cihaz(S2), p = await c.sekme('/gunluk');
    await p.getByRole('button', { name: '+ Kendi seansımı oluştur' }).click({ timeout: 20000 }); await p.getByLabel('Seans adı').fill('Kendi koşum'); await p.getByRole('button', { name: 'Tempo Run', exact: true }).click(); await p.getByRole('button', { name: '2', exact: true }).click(); await p.getByRole('button', { name: 'Oluştur', exact: true }).click();
    const say = () => sql(`select count(*) from train_sets x join train_blocks b on b.id=x.block_id join train_sessions s on s.id=b.session_id where s.title='Kendi koşum' and s.source='sporcu' and s.athlete_id='${S2}' and x.added_by='sporcu'`);
    bak('kendi seansı: 2 setle oluşur', await oluncaya(() => say() === '2'), say());
    await p.getByRole('button', { name: 'Seans menüsü' }).first().click(); await p.getByRole('menuitem', { name: 'Sil' }).click(); await p.getByRole('button', { name: 'Sil', exact: true }).last().click();
    return c;
  },
  async 'internetsiz'() {
    const c = await cihaz(S1), p = await c.sekme('/gunluk'); await p.getByRole('button', { name: '+ Kendi seansımı oluştur' }).waitFor({ timeout: 20000 });
    c.ag.kural = (q) => (q.yaz ? 'kopuk' : null);
    await p.getByRole('button', { name: '+ Kendi seansımı oluştur' }).click(); await p.getByLabel('Seans adı').fill('Metroda yazdım'); await p.getByRole('button', { name: 'Jumps', exact: true }).click(); await p.getByRole('button', { name: '2', exact: true }).click(); await p.getByRole('button', { name: 'Oluştur', exact: true }).click();
    await gorunur(p, /Metroda yazdım/); await yaz(hucre(p, 'Result (m)'), '6,41');
    bak('internetsiz: kayıtlar cihazda bekler', await oluncaya(async () => (await kuyruk(p)).length >= 4) && sql(`select count(*) from train_sessions where title='Metroda yazdım'`) === '0', JSON.stringify((await kuyruk(p)).length));
    c.ag.kural = null; await p.evaluate(() => window.dispatchEvent(new Event('online')));
    const son = () => sql(`select count(distinct s.id)||'/'||count(x.id)||'/'||coalesce(max(x.actual->>'result'),'-') from train_sessions s join train_blocks b on b.session_id=s.id join train_sets x on x.block_id=b.id where s.title='Metroda yazdım'`);
    bak('internetsiz: bağlantı gelince seans, setler ve sonuç bir kez yazılır', await oluncaya(() => son() === '1/2/6.41', 25000), son());
    return c;
  },
  async 'atama'() {
    seansKur(S1, 'Dağıtılacak', { distance: 20 });
    const c = await cihaz(A, { w: 1280, h: 900 }), p = await c.sekme(`/seans-planla?a=${S1}`); await gorunur(p, /Dağıtılacak/, 20000);
    const kart = p.getByText('Dağıtılacak', { exact: true }).locator('xpath=ancestor::div[.//*[@aria-label="Seans menüsü"]][1]');
    await kart.getByLabel('Seans menüsü').click(); await p.getByRole('menuitem', { name: 'Başka sporculara ata' }).click();
    c.ag.kural = (q) => (q.yaz && /insert_once/.test(q.yol) && /train_blocks/.test(q.body) ? 400 : null);
    await p.getByRole('checkbox', { name: 'Sporcu İki' }).click(); await p.getByRole('button', { name: 'Ata (1)' }).click();
    const say = () => sql(`select count(*)||'/'||(select count(*) from train_sets x join train_blocks b on b.id=x.block_id join train_sessions s on s.id=b.session_id where s.title='Dağıtılacak' and s.athlete_id='${S2}') from train_sessions where title='Dağıtılacak' and athlete_id='${S2}'`);
    bak('atama: atanamayınca açıkça söyler', await gorunur(p, /Sporcu İki.{0,40}atanamadı|atanamadı.{0,40}Sporcu İki/), (await metin(p)).slice(-300));
    bak('atama: yarım (setsiz) seans kalmaz', await oluncaya(() => say() === '0/0', 3000), say());
    c.ag.kural = null; await p.getByRole('button', { name: 'Ata (1)' }).click({ timeout: 5000 });
    bak('atama: yeniden deneyince bir kez atanır', await oluncaya(() => say() === '1/1'), say());
    return c;
  },
  async 'yetki'() {
    const id = seansKur(S1, 'Yetki seansı', { distance: 10 }), diger = seansKur(S2, 'İki numaranın seansı', { distance: 10 });
    const s = sql(`select s.id from train_sessions s where title='Yetki seansı'`), b = sql(`select b.id from train_blocks b where session_id='${s}'`), d = sql(`select id from train_sessions where title='İki numaranın seansı'`);
    const red = async (ad, r) => { const x = await r; bak(`yetki: ${ad}`, x.s >= 400 || (Array.isArray(x.g) && !x.g.length), `${x.s} ${JSON.stringify(x.g).slice(0, 160)}`); };
    await red('sporcu hedef değiştiremez', api(S1, `train_sets?id=eq.${id}`, 'PATCH', { target: { distance: 1 } }));
    await red('sporcu antrenör seti ekleyemez', api(S1, 'train_sets', 'POST', { block_id: b, added_by: 'antrenor' }));
    await red('sporcu planın adını değiştiremez', api(S1, `train_sessions?id=eq.${s}`, 'PATCH', { title: 'x' }));
    await red('sporcu planı silemez', api(S1, `train_sessions?id=eq.${s}`, 'DELETE'));
    await red('sporcu kendine antrenör seansı yazamaz', api(S1, 'train_sessions', 'POST', { athlete_id: S1, day: '2026-01-01', title: 'x', source: 'antrenor' }));
    await red('sporcu başkasına seans yazamaz', api(S1, 'train_sessions', 'POST', { athlete_id: S2, day: '2026-01-01', title: 'x', source: 'sporcu' }));
    await red('sporcu başkasının seansını göremez', api(S1, `train_sessions?id=eq.${d}`)); await red('sporcu başkasının setine yazamaz', api(S1, `train_sets?id=eq.${diger}`, 'PATCH', { done: true }));
    bak('yetki: veli çocuğunun seansını görür', (await api(V1, `train_sessions?id=eq.${s}`)).g.length === 1);
    await red('veli başka çocuğunkini göremez', api(V1, `train_sessions?id=eq.${d}`)); await red('veli yazamaz', api(V1, `train_sets?id=eq.${id}`, 'PATCH', { done: true })); await red('oturumsuz göremez', api(null, `train_sessions?id=eq.${s}`));
    await red('sporcu şablonları göremez', api(S1, 'train_templates')); await red('sporcu branş tipi ekleyemez', api(S1, 'metric_types', 'POST', { name: 'x', metrics: [{ key: 'a', label: 'A', unit: '', role: 'plan' }] }));
    return [];
  },
});
