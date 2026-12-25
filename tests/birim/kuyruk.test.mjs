import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cihaz, yukle } from './yukle.mjs';

const N = yukle('src/lib/netcache');
const U = 'https://ornek.supabase.co/rest/v1/';
test('hangi cevapta kayıt bekler', () => {
  assert.equal(N.holdFor(401), 'oturum'); for (const s of [408, 429, 500, 502, 503, 504]) assert.equal(N.holdFor(s), 'sunucu'); for (const s of [200, 201, 400, 403, 404, 409, 422]) assert.equal(N.holdFor(s), null);
});
test('yalnız düz ekleme insert_once ile gider', () => {
  const op = (o) => ({ method: 'POST', url: `${U}club_logs`, body: '[{}]', prefer: null, ...o });
  assert.equal(N.isPlainInsert(op({})), true); assert.equal(N.isPlainInsert(op({ method: 'PATCH' })), false); assert.equal(N.isPlainInsert(op({ url: `${U}wellness?on_conflict=athlete_id` })), false);
  assert.equal(N.isPlainInsert(op({ prefer: 'resolution=merge-duplicates' })), false); assert.equal(N.isPlainInsert(op({ url: `${U}rpc/approve_athlete` })), false);
});
test('işlem numarası her seferinde farklı', () => { const s = new Set(Array.from({ length: 500 }, N.newOp)); assert.equal(s.size, 500); assert.match([...s][0], /^[0-9a-f-]{36}$/); });
test('insert_once isteği ve eski yola dönüş', async () => {
  const giden = []; const eski = globalThis.fetch;
  globalThis.fetch = async (u, i) => { giden.push([String(u), i.body]); return String(u).includes('insert_once') && giden.length > 1 ? new Response('{"code":"PGRST202"}', { status: 404 }) : new Response(null, { status: 200 }); };
  try {
    const op = { method: 'POST', url: `${U}club_logs`, body: '{"a":1}', prefer: null, op: 'n1' };
    assert.equal((await N.sendRaw(op, new Headers(), 1000)).status, 201);
    assert.deepEqual(JSON.parse(giden[0][1]), { p_op: 'n1', p_table: 'club_logs', p_rows: [{ a: 1 }] });
    await N.sendRaw(op, new Headers(), 1000); assert.equal(giden.at(-1)[0], `${U}club_logs`);
  } finally { globalThis.fetch = eski; }
});
test('ortam: derleme değeri yoksa canlıya bağlanmaz, cihaz hafızası ayrı ad alır', async () => {
  const O = yukle('src/lib/ortam'); assert.equal(O.PROD, false); assert.ok(!O.SUPABASE_URL.includes('dnormyl'));
  await yukle('src/lib/depo').default.setItem('akm-offline-queue', 'x'); assert.deepEqual([...cihaz.keys()], ['test:akm-offline-queue']);
});
