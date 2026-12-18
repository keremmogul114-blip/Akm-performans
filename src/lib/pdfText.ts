// PDF'ten metin çıkarma (yalnız web). pdf.js uygulama paketine girmez; ilk PDF seçildiğinde /pdfjs klasöründen indirilir.
import { webBase } from '@/lib/pwa';

type PdfJs = {
  GlobalWorkerOptions: { workerSrc: string };
  getDocument: (o: { data: Uint8Array }) => { promise: Promise<{ numPages: number; getPage: (i: number) => Promise<{ getTextContent: () => Promise<{ items: { str?: string; hasEOL?: boolean }[] }> }> }> };
};
let lib: Promise<PdfJs> | null = null;
// Paketleyicinin bu içe aktarmaya dokunmaması için çalışma anında kurulur
const importUrl = new Function('u', 'return import(u)') as (u: string) => Promise<PdfJs>;

function load() {
  if (!lib) {
    const base = `${location.origin}${webBase()}/pdfjs`;
    lib = importUrl(`${base}/pdf.min.mjs`).then((m) => { m.GlobalWorkerOptions.workerSrc = `${base}/pdf.worker.min.mjs`; return m; });
    lib.catch(() => { lib = null; });
  }
  return lib;
}

export async function pdfText(data: ArrayBuffer): Promise<string> {
  const pdf = await load();
  const doc = await pdf.getDocument({ data: new Uint8Array(data) }).promise;
  let out = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const c = await (await doc.getPage(i)).getTextContent();
    for (const it of c.items) { out += it.str ?? ''; out += it.hasEOL ? '\n' : ' '; }
    out += '\n';
  }
  return out;
}
