import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sakla } from '../../tools/yedek/sakla.mjs';

test('saklama: bir yıl her gün yedek alınınca 7 günlük + 4 haftalık + 6 aylık kalır', () => {
  let l = [];
  for (let i = 0; i < 365; i++) { l.push(new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)); l = [...sakla(l)].sort(); }
  const son = l.at(-1); assert.equal(son, '2026-12-31');
  for (let i = 0; i < 7; i++) assert.ok(l.includes(new Date(Date.UTC(2026, 11, 31 - i)).toISOString().slice(0, 10)), `gün ${i}`);
  for (const h of ['2026-12-28', '2026-12-21', '2026-12-14', '2026-12-07']) assert.ok(l.includes(h), h);
  for (const a of ['2026-12-01', '2026-11-01', '2026-10-01', '2026-09-01', '2026-08-01', '2026-07-01']) assert.ok(l.includes(a), a);
  assert.ok(l.length <= 17, String(l.length));
});
test('saklama: az yedek varken hiçbiri silinmez', () => assert.equal(sakla(['2026-12-01', '2026-12-02', '2026-12-03']).size, 3));
