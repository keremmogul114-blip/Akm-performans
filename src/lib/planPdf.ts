// Salon programını gerçek bir A4 PDF dosyası olarak hazırlar (yalnız web) ve paylaşır ya da indirir.
// Sayfalar tuvale çizilip PDF'e gömülür: Türkçe harfler ve uygulamanın yazı tipleri her telefonda aynı görünür.
// Program sığmıyorsa satır bölünmeden sonraki sayfaya geçer; önce 1, olmazsa 2 sayfaya sığacak en büyük yazı seçilir.
import { muscleLabel } from '@/data/exercises';
import { regenOf, SESSIONS, SPLITS } from '@/data/exosRules';
import { FitItem, FitPlan } from '@/data/fitness';
import { trDate } from '@/lib/dates';
import { C } from '@/theme';

// Ölçüler punto (A4 = 595 × 842)
const PW = 595, PH = 842, M = 30, PX = 3, FOOT = 26;
const HEAD = ['#', 'Hareket', 'Doz', 'Tempo', 'Yük / şiddet', 'Dinl.'];
const COLS = [0.5, 4.2, 1.5, 1.3, 1.5, 0.7];
const SUM = COLS.reduce((a, b) => a + b, 0);
const R = 'Inter_400Regular, sans-serif', B = 'Inter_600SemiBold, sans-serif', H = 'Montserrat_600SemiBold, sans-serif';

export const dose = (it: FitItem) => (it.sets && it.reps ? `${it.sets} × ${it.reps}` : it.reps || '');

type G = CanvasRenderingContext2D;
type Block = { h: number; draw: (g: G, y: number) => void; keep?: boolean; day?: number; row?: boolean };

const loadImg = (src: string) => new Promise<HTMLImageElement | null>((res) => {
  const i = new window.Image();
  i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
});

function wrap(g: G, text: string, w: number) {
  const out: string[] = [];
  let line = '';
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const t = line ? `${line} ${word}` : word;
    if (g.measureText(t).width <= w) { line = t; continue; }
    if (line) out.push(line);
    line = word;
    // Tek başına sığmayan uzun sözcük bölünür
    while (g.measureText(line).width > w && line.length > 1) {
      let n = line.length - 1;
      while (n > 1 && g.measureText(line.slice(0, n)).width > w) n--;
      out.push(line.slice(0, n)); line = line.slice(n);
    }
  }
  if (line) out.push(line);
  return out;
}

function layout(g: G, plan: FitPlan, k: number) {
  const W = PW - 2 * M, blocks: Block[] = [];
  const colW = COLS.map((c) => (c / SUM) * W), colX = colW.map((_, i) => M + colW.slice(0, i).reduce((a, b) => a + b, 0));
  const set = (gg: G, size: number, f: string, color: string) => { gg.font = `${size * k}px ${f}`; gg.fillStyle = color; };
  const para = (text: string, size: number, f: string, color: string, after = 3): Block => {
    set(g, size, f, color);
    const ls = wrap(g, text, W), lh = size * 1.3 * k;
    return { h: ls.length * lh + after * k, draw: (gg, y) => { set(gg, size, f, color); ls.forEach((l, i) => gg.fillText(l, M, y + i * lh + size * k)); } };
  };

  const bar = (t: string, day: number): Block => ({
    h: 23 * k, keep: true, day,
    draw: (gg, y) => { gg.fillStyle = C.green; gg.fillRect(M, y, W, 19 * k); set(gg, 10.5, B, C.white); gg.fillText(wrap(gg, t, W - 16)[0] ?? '', M + 8, y + 13.2 * k); },
  });
  const head = (day: number): Block => ({
    h: 14 * k, keep: true, day,
    draw: (gg, y) => { set(gg, 7.5, B, C.text3); HEAD.forEach((h, i) => gg.fillText(h, colX[i], y + 9 * k)); gg.fillStyle = C.border; gg.fillRect(M, y + 12.5 * k, W, 0.8); },
  });

  plan.days.forEach((d, di) => {
    const sp = SPLITS.find((x) => x.k === d.split), ses = SESSIONS.find((x) => x.k === d.session), r = regenOf(d.stressor);
    if (di) blocks.push({ h: 8 * k, draw: () => {} });
    blocks.push(bar(d.name || `${di + 1}. gün`, di));
    const sub = [sp?.name, ses ? `${ses.l} · ${ses.min}` : null].filter(Boolean).join(' · ');
    if (sub) blocks.push({ ...para(sub, 8, R, C.text3), keep: true });
    blocks.push(head(di));
    d.items.forEach((it, i) => {
      const cells = [it.group || String(i + 1), it.exercise, dose(it) || '—', it.tempo || '—', [it.load, it.weight ? `${it.weight} kg` : null].filter(Boolean).join(' · ') || '—', it.rest ? `${it.rest} sn` : '—'];
      const ls = cells.map((c, j) => { set(g, 8.5, j < 2 ? B : R, C.text); return wrap(g, c, colW[j] - 6); });
      set(g, 7.5, R, C.text3);
      const note = wrap(g, [muscleLabel(it.muscle), it.note].filter(Boolean).join(' · '), M + W - colX[1]); // not, satırın altında tam genişlikte: yer kazandırır
      const lh = 10.6 * k, nh = 9.4 * k;
      const main = Math.max(...ls.map((x) => x.length)) * lh, body = main + note.length * nh;
      blocks.push({
        h: body + 5 * k, day: di, row: true,
        draw: (gg, y) => {
          ls.forEach((x, j) => { set(gg, 8.5, j < 2 ? B : R, C.text); x.forEach((l, n) => gg.fillText(l, colX[j], y + 2 * k + n * lh + 8 * k)); });
          set(gg, 7.5, R, C.text3);
          note.forEach((l, n) => gg.fillText(l, colX[1], y + 2 * k + main + n * nh + 7 * k));
          gg.fillStyle = C.border3; gg.fillRect(M, y + body + 4 * k, W, 0.6);
        },
      });
    });
    if (r) blocks.push({ h: 4 * k, draw: () => {} }, para(`Toparlanma (${r.tr}): ${r.methods.map((m) => `${m.m}: ${m.p}`).join(' · ')}`, 7.5, R, C.text2));
  });
  blocks.push({ h: 6 * k, draw: () => {} }, para('Süperset: aynı harfli hareketler (A1, A2) art arda yapılır, dinlenme grubun sonunda verilir.', 7.5, R, C.text3));

  // Sayfalara dağıt
  const top0 = 104, top = M, bottom = PH - FOOT - 6;
  const pages: { b: Block; y: number }[][] = [[]];
  let y = top0;
  blocks.forEach((b, i) => {
    // Başlık, ilk satırıyla birlikte kalır
    let need = b.h;
    for (let j = i; blocks[j]?.keep && blocks[j + 1]; j++) need += blocks[j + 1].h;
    if (y + need > bottom && pages[pages.length - 1].length) {
      pages.push([]); y = top;
      // Gün ortadan bölündüyse yeni sayfada gün adı ve sütun başlıkları yinelenir
      if (b.row && b.day != null) {
        for (const x of [bar(`${plan.days[b.day].name || `${b.day + 1}. gün`} (devam)`, b.day), head(b.day)]) { pages[pages.length - 1].push({ b: x, y }); y += x.h; }
      }
    }
    pages[pages.length - 1].push({ b, y }); y += b.h;
  });
  return pages;
}

export async function drawPlan(plan: FitPlan, name: string, logoSrc?: string) {
  // Yazı tipleri yüklenmeden ölçü alınırsa satırlar kayar
  try { await Promise.all([R, B, H].map((f) => document.fonts.load(`12px ${f}`, 'ğüşıöçİ'))); } catch { /* yedek yazı tipi */ }
  const logo = logoSrc ? await loadImg(logoSrc) : null;
  const mk = () => { const c = document.createElement('canvas'); c.width = PW * PX; c.height = PH * PX; const g = c.getContext('2d')!; g.scale(PX, PX); return { c, g }; };
  const probe = document.createElement('canvas').getContext('2d')!;
  // Okunaklı en küçük boy %82; o boyda da 2 sayfaya sığmıyorsa normal yazıyla gerektiği kadar sayfa
  const tries = [1, 0.96, 0.92, 0.88, 0.85, 0.82].map((k) => ({ k, p: layout(probe, plan, k) }));
  const { k, p: pages } = tries.find((t) => t.p.length === 1) ?? tries.find((t) => t.p.length === 2) ?? tries[0];

  return pages.map((page, pi) => {
    const { c, g } = mk();
    g.fillStyle = C.white; g.fillRect(0, 0, PW, PH);
    if (pi === 0) {
      g.fillStyle = C.black; g.fillRect(0, 0, PW, 56);
      let x = M;
      if (logo) { const h = 26, w = (logo.width / logo.height) * h; g.drawImage(logo, M, 15, w, h); x += w + 14; }
      g.fillStyle = C.white; g.font = `14px ${H}`; g.fillText('Salon programı', x, 26);
      g.fillStyle = C.emerald; g.font = `10px ${B}`; g.fillText(wrap(g, name, PW - M - x)[0] ?? '', x, 41);
      g.fillStyle = C.text; g.font = `13px ${B}`; g.fillText(wrap(g, plan.title, PW - 2 * M)[0] ?? '', M, 77);
      g.fillStyle = C.text3; g.font = `9px ${R}`; g.fillText(`${plan.weeks} hafta · ${plan.days.length} gün · güncelleme ${trDate(plan.updated_at.slice(0, 10))}`, M, 91);
    }
    page.forEach(({ b, y }) => b.draw(g, y));
    g.fillStyle = C.text3; g.font = `8px ${R}`; g.fillText('AKM Atletik Performans', M, PH - 14);
    g.textAlign = 'right'; g.fillText(`${pi + 1} / ${pages.length}`, PW - M, PH - 14); g.textAlign = 'left';
    return { c, k };
  });
}

// Her sayfası bir JPEG olan en yalın PDF
export function jpegsToPdf(imgs: { data: Uint8Array; w: number; h: number }[]) {
  const enc = new TextEncoder(), parts: Uint8Array[] = [], at: number[] = [];
  let len = 0;
  const put = (x: string | Uint8Array) => { const b = typeof x === 'string' ? enc.encode(x) : x; parts.push(b); len += b.length; };
  const obj = (n: number, body: () => void) => { at[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
  put('%PDF-1.4\n');
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => put(`<< /Type /Pages /Count ${imgs.length} /Kids [${imgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ')}] >>`));
  imgs.forEach((im, i) => {
    const n = 3 + i * 3, draw = `q ${PW} 0 0 ${PH} 0 0 cm /I Do Q`;
    obj(n, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /I ${n + 2} 0 R >> >> /Contents ${n + 1} 0 R >>`));
    obj(n + 1, () => put(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
    obj(n + 2, () => {
      put(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.data.length} >>\nstream\n`);
      put(im.data); put('\nendstream');
    });
  });
  const xref = len, count = 3 + imgs.length * 3;
  put(`xref\n0 ${count}\n0000000000 65535 f \n`);
  for (let n = 1; n < count; n++) put(`${String(at[n]).padStart(10, '0')} 00000 n \n`);
  put(`trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  const out = new Uint8Array(len);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}

const TR: Record<string, string> = { ı: 'i', İ: 'I', ğ: 'g', Ğ: 'G', ü: 'u', Ü: 'U', ş: 's', Ş: 'S', ö: 'o', Ö: 'O', ç: 'c', Ç: 'C' };
const slug = (s: string) => s.replace(/[ıİğĞüÜşŞöÖçÇ]/g, (c) => TR[c]).replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export async function planPdf(plan: FitPlan, name: string, who: string, logoSrc?: string) {
  const pages = await drawPlan(plan, name, logoSrc);
  const imgs = await Promise.all(pages.map(async ({ c }) => {
    const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', 0.88));
    if (!b) throw new Error('PDF çizilemedi');
    return { data: new Uint8Array(await b.arrayBuffer()), w: c.width, h: c.height };
  }));
  return new File([jpegsToPdf(imgs)], `${['AKM', slug(who), slug(plan.title)].filter(Boolean).join('-')}.pdf`, { type: 'application/pdf' });
}

export function downloadFile(file: File) {
  const url = URL.createObjectURL(file), a = document.createElement('a');
  a.href = url; a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

// Dokunma anında çağrılmalı (dosya önceden hazır): yoksa telefon paylaş menüsünü açmaz.
// Yalnız dosya gönderilir; yazı eklenirse WhatsApp bunu ayrı mesaj yapar.
export async function shareFile(file: File) {
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  if (typeof nav.share === 'function' && nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file] }); return 'shared' as const; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled' as const; }
  }
  downloadFile(file);
  return 'downloaded' as const;
}
