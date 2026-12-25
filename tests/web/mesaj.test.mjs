// Mesaj sırası ve sayfalama: sınırdan çok mesaj varken en yeniler görünür, eskilere sayfa sayfa ulaşılır, kimse başkasınınkini görmez.
import { bak, bekle, calistir, cihaz, KISI, oluncaya, sql } from './ortam.mjs';

const { antrenor: A, sporcu1: S1, sporcu2: S2, veli1: V1 } = KISI;
await calistir('Mesajlar', 8195, async () => {
  sql(`delete from messages;
    insert into messages (sender_id, athlete_id, kind, body) select '${A}', '${S2}', 'mesaj', 'ikinci-'||lpad(g::text,4,'0') from generate_series(1,60) g;
    insert into messages (sender_id, athlete_id, parent_id, kind, body) select '${V1}', '${S1}', '${V1}', 'mesaj', 'veli-'||lpad(g::text,4,'0') from generate_series(1,70) g;
    insert into messages (sender_id, athlete_id, kind, body, created_at) select case when g%2=0 then '${A}'::uuid else '${S1}'::uuid end, '${S1}', 'mesaj', 'mesaj-'||lpad(g::text,4,'0'), now()-(1300-g)*interval '1 minute' from generate_series(1,1300) g;`);
  const say = (p, on) => p.evaluate((o) => [...document.body.innerText.matchAll(new RegExp(`${o}-(\\d{4})`, 'g'))].map((m) => +m[1]), on);
  const sirali = (l) => l.every((x, i) => !i || x > l[i - 1]);
  const eski = (p) => p.getByRole('button', { name: 'Eski mesajları göster' });

  await Promise.all([
    (async () => {
      const c = await cihaz(S1), p = await c.sekme('/mesajlar');
      let l = await oluncaya(async () => { const x = await say(p, 'mesaj'); return x.length && x; });
      bak('sporcu: en yeni mesaj görünür', l.at(-1) === 1300, `son ${l.at(-1)}`);
      bak('sporcu: eskiden yeniye sıralı 200 mesaj', l.length === 200 && sirali(l), `${l.length}`);
      await eski(p).click(); l = await oluncaya(async () => { const x = await say(p, 'mesaj'); return x.length > 200 && x; });
      bak('sporcu: eski sayfa başa eklenir, atlama ve tekrar yok', l.length === 250 && l[0] === 1051 && sirali(l), `${l.length} ${l[0]}`);
      const hazir = () => oluncaya(async () => !(await p.getByText('Yükleniyor…').count()), 6000);
      for (let i = 0; i < 25; i++) { await hazir(); if (!(await eski(p).count())) break; await eski(p).click(); await bekle(100); }
      await hazir();
      l = await say(p, 'mesaj');
      bak('sporcu: ilk mesaja kadar ulaşılır (1300)', l.length === 1300 && l[0] === 1 && sirali(l), `${l.length} ${l[0]}`);
      bak('sporcu: sona gelince düğme kalkar', !(await eski(p).count()));
      bak('sporcu: başkasının ve velinin mesajı görünmez', !(await say(p, 'ikinci')).length && !(await say(p, 'veli')).length);
      await p.getByLabel('Mesaj', { exact: true }).fill('mesaj-9999'); await p.getByRole('button', { name: 'Gönder' }).click();
      bak('sporcu: gönderilen mesaj en altta', await oluncaya(async () => (await say(p, 'mesaj')).at(-1) === 9999));
      await bekle(1500);
      bak('sporcu: görünen mesajlar okundu olur', Number(sql(`select count(*) from message_reads where user_id='${S1}'`)) === 650, sql(`select count(*) from message_reads where user_id='${S1}'`));
      await p.reload(); await oluncaya(async () => (await say(p, 'mesaj')).length);
      await c.git(p, '/ana'); await bekle(2000);
      bak('sporcu: okunanlar yeniden okunmamış görünmez', !/okunmamış|yeni mesaj/i.test(await p.evaluate(() => document.body.innerText)));
      if (c.hatalar.length) bak('sporcu: sayfa hatası', false, c.hatalar[0]);
      await c.kapat();
    })(),
    (async () => {
      const c = await cihaz(A, { w: 1280, h: 900 }), p = await c.sekme('/gelen-kutusu');
      await p.getByRole('button', { name: /Sporcu Bir ile mesajlar/ }).waitFor({ timeout: 20000 }); await bekle(1000);
      bak('antrenör: sessiz sporcuda "Mesaj yok" yerine eski yazışma', await p.getByText('Eski yazışmayı aç').count() >= 1);
      await p.getByRole('button', { name: /Sporcu Bir ile mesajlar/ }).click();
      let l = await oluncaya(async () => { const x = await say(p, 'mesaj'); return x.length > 5 && x; });
      bak('antrenör: en yeni mesaj görünür', Math.max(...l) >= 1300);
      await p.getByRole('button', { name: /Sporcu İki ile mesajlar/ }).click();
      l = await oluncaya(async () => { const x = [...new Set(await say(p, 'ikinci'))]; return x.length >= 50 && x; });
      bak('antrenör: eski yazışma açılınca kendiliğinden yüklenir', l && Math.max(...l) === 60, JSON.stringify(l)?.slice(0, 80));
      await oluncaya(() => eski(p).count()); await eski(p).click(); l = await oluncaya(async () => { const x = [...new Set(await say(p, 'ikinci'))]; return x.length === 60 && x; });
      bak('antrenör: eski yazışmanın başına ulaşılır', !!l && Math.min(...l) === 1);
      await p.getByRole('button', { name: /Veli Bir, .* ile mesajlar/ }).click();
      bak('antrenör: veli kanalı ayrı yüklenir', !!(await oluncaya(async () => new Set(await say(p, 'veli')).size >= 50)));
      if (c.hatalar.length) bak('antrenör: sayfa hatası', false, c.hatalar[0]);
      await c.kapat();
    })(),
    (async () => {
      const c = await cihaz(V1), p = await c.sekme('/veli-mesaj');
      const l = await oluncaya(async () => { const x = await say(p, 'veli'); return x.length && x; });
      bak('veli: kendi yazışması, sıralı, en yeni altta', l.length === 70 && sirali(l) && l.at(-1) === 70, `${l.length}`);
      bak('veli: sporcu yazışması görünmez', !(await say(p, 'mesaj')).length && !(await say(p, 'ikinci')).length);
      await c.kapat();
    })(),
  ]);
});
