// Kaynak dosyayı (TypeScript) testte çalıştırır. '@/…' yolları çözülür; telefon ve ağ kitaplıkları boş yerine geçenlerle değişir.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const kok = resolve(import.meta.dirname, '../..');
const req = createRequire(import.meta.url);
const ts = req('typescript');
const onbellek = new Map();
export const cihaz = new Map(); // sahte cihaz hafızası
const bos = new Proxy(function () {}, { get: (_t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'then' ? undefined : bos), apply: () => bos, construct: () => bos });
const YERINE = {
  'react-native': { Platform: { OS: 'node' }, AppState: { addEventListener() {} }, Alert: {}, Share: {} },
  '@react-native-async-storage/async-storage': { __esModule: true, default: { getItem: async (k) => cihaz.get(k) ?? null, setItem: async (k, v) => { cihaz.set(k, v); }, removeItem: async (k) => { cihaz.delete(k); } } },
};
export function yukle(yol) {
  const f = [yol, `${yol}.ts`, `${yol}.tsx`].map((x) => resolve(kok, x)).find((x) => existsSync(x) && /\.tsx?$/.test(x));
  if (!f) throw new Error(`Bulunamadı: ${yol}`);
  if (onbellek.has(f)) return onbellek.get(f).exports;
  const m = { exports: {} }; onbellek.set(f, m);
  const js = ts.transpileModule(readFileSync(f, 'utf8'), { compilerOptions: { module: 'CommonJS', target: 'ES2022', jsx: 'react-jsx', esModuleInterop: true } }).outputText;
  const cagir = (n) => (YERINE[n] ?? (n.startsWith('@/') ? yukle(`src/${n.slice(2)}`) : n.startsWith('.') ? yukle(resolve(dirname(f), n)) : bos));
  new Function('module', 'exports', 'require', js)(m, m.exports, cagir);
  return m.exports;
}
