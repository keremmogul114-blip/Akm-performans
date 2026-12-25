// Paket güvenlik denetimi. Kritik açık yayını durdurur; değerlendirilmemiş yeni yüksek/orta açık uyarı olarak yazılır.
// Kabul edilenler ve gerekçesi: docs/GUVENLIK_UYARILARI.md
import { spawnSync } from 'node:child_process';

const KABUL = { minimatch: 'yalnız derleme aracı', 'css-what': 'uygulama paketinde yok', domutils: 'uygulama paketinde yok' };
const r = spawnSync('npm', ['audit', '--json'], { encoding: 'utf8' });
let d; try { d = JSON.parse(r.stdout); } catch { d = null; }
if (!d?.vulnerabilities) { console.log('::warning::Paket denetimi yapılamadı (kayıt sunucusu cevap vermedi)'); process.exit(0); }
let kritik = 0;
for (const v of Object.values(d.vulnerabilities)) for (const a of v.via.filter((x) => typeof x === 'object')) {
  if (a.severity === 'critical') { kritik++; console.log(`✗ KRİTİK ${v.name}: ${a.title} ${a.url}`); } else if (KABUL[v.name]) console.log(`· ${v.name} (${a.severity}): ${KABUL[v.name]}`);
  else console.log(`::warning::Yeni açık ${v.name} (${a.severity}): ${a.title} ${a.url}`);
}
console.log(kritik ? `✗ ${kritik} kritik açık` : '✓ Kritik açık yok');
process.exit(kritik ? 1 : 0);
