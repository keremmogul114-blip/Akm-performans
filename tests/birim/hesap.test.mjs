import assert from 'node:assert/strict';
import { test } from 'node:test';
import { yukle } from './yukle.mjs';

const D = yukle('src/lib/dates'), F = yukle('src/data/fitness'), R = yukle('src/data/exosRules'), X = yukle('src/data/exosDecision');
const P = yukle('src/lib/parseProgram'), T = yukle('src/lib/parseTanita'), M = yukle('src/data/messages'), N = yukle('src/theme'), K = yukle('src/data/tests'), C = yukle('src/data/fatigue');

test('tarih: gün ekleme, ay ve yıl geçişi, fark, pazartesi', () => {
  assert.equal(D.addDays('2026-12-31', 1), '2027-01-01'); assert.equal(D.addDays('2028-02-28', 1), '2028-02-29');
  assert.equal(D.diffDays('2026-12-25', '2027-01-01'), 7); assert.equal(D.mondayOf('2026-12-27'), '2026-12-21');
  assert.equal(D.trDate('2026-12-05'), '05.12.2026'); assert.equal(D.parseTr('05.12.2026'), '2026-12-05');
});
test('tarih: yaz saati değişimi gün kaydırmaz', () => { for (let i = 0, k = '2026-01-01'; i < 366; i++) { const n = D.addDays(k, 1); assert.equal(D.diffDays(k, n), 1); k = n; } });
test('maç gününe göre etiket', () => { assert.equal(D.mdLabel('2026-12-25', ['2026-12-25']), 'MD'); assert.equal(D.mdLabel('2026-12-23', ['2026-12-25']), 'MD-2'); assert.equal(D.mdLabel('2026-12-26', ['2026-12-25']), 'MD+1'); });
test('sayı: virgülden sonra en çok 2 hane, yuvarlanmaz', () => { assert.equal(N.num2(1.999), '1,99'); assert.equal(X.dec2(4.567), '4,56'); assert.equal(T.showVal(69.75), '69,75'); assert.equal(T.showVal(2.5), '2,5'); assert.equal(T.diffOf(69.75, 70.1), -0.35); });
test('salon: hacim setlerden hesaplanır', () => { assert.equal(F.volumeOf({ sets: [{ r: 5, w: 70, d: true }, { r: 3, w: 72.5, d: true }, { r: 9, w: 99, d: false }] }), 567.5); assert.equal(F.itemDone({ done: true }), true); assert.equal(F.itemDone(null), false); });
test('salon: program yeniden kaydedilince aynı hareketin numarası korunur', () => {
  const g = (...x) => ({ name: 'G', items: x.map(([id, exercise]) => ({ id, exercise })) }), no = (d) => d.map((x) => x.items.map((i) => i.id).join());
  assert.deepEqual(no(F.keepIds([g(['a', 'Squat'], ['b', 'Row']), g(['c', 'Squat'])], [g(['x', 'Row'], ['y', 'squat '], ['z', 'Press']), g(['w', 'Squat'])])), ['b,a,z', 'c']); // sıra değişse de; günler karışmaz
  assert.deepEqual(no(F.keepIds([g(['a', 'Squat'], ['b', 'Squat'])], [g(['a', 'Squat'], ['y', 'Squat'], ['z', 'Squat'])])), ['a,b,z']); // aynı hareket iki kez: numara tekrarlanmaz
  assert.deepEqual(no(F.keepIds([g(['a', 'Squat'])], [g(['a', 'Front Squat'], ['y', 'Squat'])])), ['a,y']); // elle değiştirilen hareketin numarası alınmaz
  assert.deepEqual(no(F.keepIds([], [g(['x', 'Row'])])), ['x']);
});
test('ESD: süre ve yoğunluk (kaynaktaki örnek)', () => { assert.equal(R.esdDuration(120, 120, 5), 1200); assert.equal(R.esdDensity(30, 30), 50); assert.equal(R.esdDensity(0, 0), null); });
test('sıçrama: uçuş süresinden yükseklik', () => { assert.ok(Math.abs(C.heightFromFlight(0.5) - 30.65) < 0.05); });
test('program metni: hareket, doz, bölüm, video, not', () => {
  const p = P.parseProgram('Isınma:\n- A-skip 2x20 m\n\nKuvvet:\n1. Back squat 4x5 %80\n2. Nordic hamstring: 3x5 https://youtu.be/test123\nNot: Dizler içe kaçmasın.');
  assert.equal(p.items.length, 3); assert.equal(p.items[1].target, 'Kuvvet'); assert.match(p.items[1].dose, /4x5/); assert.equal(p.items[2].video, 'https://youtu.be/test123'); assert.equal(p.note, 'Dizler içe kaçmasın.');
});
test('Tanita: cihaz ve tablo dosyası, değerler aynen', () => {
  const a = T.parseTanitaText('{0,16,~0,1,MO,"MC-780",ID,"0000000000000001",DT,"10/12/2026",Ti,"08:05",GE,1,AG,17,Hm,176.0,Wk,69.4,MI,22.4,FW,13.1,mW,57.1,bW,3.0,IF,3,ww,61.8}');
  assert.ok(Array.isArray(a), String(a)); assert.equal(a[0].weight, 69.4); assert.equal(a[0].fat_pct, 13.1); assert.equal(a[0].measured_on, '2026-12-10');
  const b = T.parseTanitaText('Tarih;Ad Soyad;Kilo (kg);Yağ %\n18.12.2026;Örnek Kişi;72,45;14,8');
  assert.equal(b[0].weight, 72.45); assert.equal(b[0].fat_pct, 14.8);
  assert.equal(typeof T.parseTanitaText('rastgele metin'), 'string');
});
test('mesaj: yazışmalar birbirine karışmaz', () => {
  const m = (athlete_id, parent_id) => ({ athlete_id, parent_id });
  assert.equal(M.inThread(m('a', null), { athlete: 'a' }), true); assert.equal(M.inThread(m('a', 'v'), { athlete: 'a' }), false);
  assert.equal(M.inThread(m('a', 'v'), { athlete: 'a', parent: 'v' }), true); assert.equal(M.inThread(m(null, null), 'duyuru'), true); assert.equal(M.inThread(m('a', null), 'duyuru'), false);
});
test('ölçüm alanları: anahtarlar tekil', () => { const k = K.TEST_CATALOG.map((x) => x.key); assert.equal(new Set(k).size, k.length); assert.equal(K.testByKey(k[0]).key, k[0]); });
