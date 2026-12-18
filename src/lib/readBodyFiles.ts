// Tanita dosyalarını seçtirir ve okur (PDF raporu, CSV, Excel). Antrenör ve sporcu ekranı ortak kullanır.
import * as DocumentPicker from 'expo-document-picker';

import { BodyRow, parseTanitaPdfText, parseTanitaRows, parseTanitaText } from '@/lib/parseTanita';
import { pdfText } from '@/lib/pdfText';

export type ReadResult = { rows: BodyRow[]; errs: string[]; label: string } | null;

export async function pickBodyFiles(multiple = true): Promise<ReadResult> {
  const r = await DocumentPicker.getDocumentAsync({
    multiple,
    type: ['application/pdf', 'text/csv', 'text/plain', 'text/comma-separated-values', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', '*/*'],
    copyToCacheDirectory: true,
  });
  if (r.canceled || !r.assets?.length) return null;
  const rows: BodyRow[] = [];
  const errs: string[] = [];
  for (const a of r.assets) {
    try {
      const blob: Blob = a.file ?? (await (await fetch(a.uri)).blob());
      let p: BodyRow[] | string;
      if (/\.pdf$/i.test(a.name) || a.mimeType === 'application/pdf') {
        p = parseTanitaPdfText(await pdfText(await blob.arrayBuffer()));
      } else if (/\.xlsx$/i.test(a.name)) {
        const { readSheet } = await import('read-excel-file/browser');
        p = parseTanitaRows((await readSheet(blob)) as unknown[][]);
      } else {
        const buf = await blob.arrayBuffer();
        let text = new TextDecoder('utf-8').decode(buf);
        if (text.includes('\uFFFD')) text = new TextDecoder('windows-1254').decode(buf); // Türkçe Windows CSV
        p = parseTanitaText(text);
      }
      if (typeof p === 'string') errs.push(`${a.name}: ${p}`); else rows.push(...p);
    } catch {
      errs.push(`${a.name}: okunamadı. Tanita PDF raporu, CSV ya da Excel (.xlsx) dosyası seç.`);
    }
  }
  return { rows, errs, label: r.assets.length > 1 ? `${r.assets.length} dosya` : r.assets[0].name };
}

/** Kaydedilemeyecek satır: tarih ya da ölçüm değeri yok */
export const fatal = (r: BodyRow) => !!r.problem && /tarih|değeri yok/.test(r.problem);
