// Raporları yazdırma / PDF: uygulamanın kaydırma kutuları kâğıtta tek sayfadan sonrasını kestiği için
// yazdırırken açılır; içerik gereken kadar A4 sayfasına bölünür. Rapor kutusunun nativeID'si "rapor" olmalı.
export const PRINT_CSS = `@media print {
  #noprint { display: none !important; }
  @page { size: A4; margin: 12mm; }
  html, body, #root, #root *:has(#rapor) { display: block !important; position: static !important; height: auto !important; min-height: 0 !important; max-height: none !important; overflow: visible !important; transform: none !important; background: #fff !important; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  #rapor { display: block !important; overflow: visible !important; }
  #rapor > *, #rapor > * > * { break-inside: avoid; }
}`;
