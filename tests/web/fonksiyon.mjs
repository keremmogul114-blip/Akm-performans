// Sunucu fonksiyonunun (supabase/functions/…/index.ts) kendi kodunu Node'da çalıştırır. Hesap sunucusunun gereken iki ucu
// (/user ve /admin/users) test veritabanına yazar; tablo istekleri gerçek PostgREST'e gider.
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire, stripTypeScriptTypes } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { apiAdresi, jeton, KOK, sql } from './ortam.mjs';

const t = (x) => `'${String(x).replaceAll("'", "''")}'`;
export async function fonksiyon(ad, port) {
  const srv = createServer(async (q, r) => {
    let b = ''; for await (const x of q) b += x;
    const son = (s, j) => { r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(j)); };
    const kim = JSON.parse(Buffer.from((q.headers.authorization ?? '').split('.')[1] ?? 'e30', 'base64url').toString() || '{}');
    if (q.url === '/auth/v1/user') return kim.sub ? son(200, { id: kim.sub, aud: 'authenticated', email: 'x@test.local' }) : son(401, { message: 'oturum yok' });
    if (q.url === '/auth/v1/admin/users' && q.method === 'POST') {
      if (kim.role !== 'service_role') return son(403, { message: 'yetki yok' });
      const u = JSON.parse(b), id = randomUUID();
      if (sql(`select count(*) from auth.users where lower(email)=lower(${t(u.email)})`) !== '0') return son(422, { code: 'email_exists', message: 'A user with this email address has already been registered' });
      sql(`insert into auth.users (id, email, raw_user_meta_data, email_confirmed_at) values ('${id}', ${t(u.email)}, ${t(JSON.stringify(u.user_metadata))}, now())`);
      return son(200, { id, email: u.email, aud: 'authenticated' });
    }
    if (q.url.startsWith('/rest/v1/')) {
      const h = { ...q.headers }; delete h.host; delete h['content-length']; delete h.connection; delete h['accept-encoding'];
      const y = await fetch(apiAdresi() + q.url.slice(8), { method: q.method, headers: h, body: b || undefined });
      r.writeHead(y.status, { 'content-type': 'application/json' }); return r.end(await y.text());
    }
    son(404, {});
  }).listen(port, '127.0.0.1');
  const env = { SUPABASE_URL: `http://127.0.0.1:${port}`, SUPABASE_ANON_KEY: 'acik', SUPABASE_SERVICE_ROLE_KEY: jeton(null, 36000, 'service_role') };
  let isle; globalThis.Deno = { env: { get: (k) => env[k] }, serve: (f) => { isle = f; } };
  const paket = pathToFileURL(createRequire(join(KOK, 'package.json')).resolve('@supabase/supabase-js')).href;
  const yol = join(mkdtempSync(join(tmpdir(), 'fn-')), 'index.mjs');
  writeFileSync(yol, stripTypeScriptTypes(readFileSync(join(KOK, 'supabase/functions', ad, 'index.ts'), 'utf8')).replaceAll('npm:@supabase/supabase-js@2', paket));
  await import(pathToFileURL(yol).href);
  return {
    kapat: () => srv.close(),
    cagir: async (kisi, govde, method = 'POST') => { const r = await isle(new Request('http://x/', { method, headers: kisi ? { authorization: `Bearer ${jeton(kisi)}` } : {}, body: method === 'POST' ? (typeof govde === 'string' ? govde : JSON.stringify(govde)) : undefined })); return { status: r.status, json: await r.json() }; },
  };
}
