// Gelişim kartını 1080×1350 PNG olarak çizer (yalnız web) ve paylaşır ya da indirir.
import { Platform } from 'react-native';

import { Gain } from '@/data/progress';
import { trDate } from '@/lib/dates';

const W = 1080, H = 1350;
const num = (v: number, dp: number) => v.toLocaleString('tr-TR', { minimumFractionDigits: dp, maximumFractionDigits: dp });

function loadImg(src: string) {
  return new Promise<HTMLImageElement | null>((res) => {
    const i = new window.Image();
    i.onload = () => res(i); i.onerror = () => res(null); i.src = src;
  });
}

export async function drawCard(gains: Gain[], opts: { name?: string; group?: string | null; logo?: string }) {
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!;
  try { await document.fonts?.ready; } catch { /* yoksay */ }
  // Arka plan
  const bg = g.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#0B0D0C'); bg.addColorStop(1, '#10261C');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(0,176,120,0.10)';
  g.beginPath(); g.arc(W - 80, 120, 360, 0, Math.PI * 2); g.fill();

  // Logo ya da yazı
  const logo = opts.logo ? await loadImg(opts.logo) : null;
  if (logo) { const h = 110, w = (logo.width / logo.height) * h; g.drawImage(logo, 72, 64, w, h); }
  else { g.fillStyle = '#FFFFFF'; g.font = '600 44px Montserrat_600SemiBold, sans-serif'; g.fillText('AKM', 72, 130); }

  g.fillStyle = '#00B078'; g.font = '600 30px Inter_600SemiBold, sans-serif';
  g.fillText('GELİŞİM KARTI', 72, 250);
  g.fillStyle = '#FFFFFF'; g.font = '600 76px Montserrat_600SemiBold, sans-serif';
  g.fillText(opts.name ? opts.name.toLocaleUpperCase('tr') : 'GELİŞİMİM', 72, 340);
  const from = gains.reduce((m, x) => (x.firstOn < m ? x.firstOn : m), gains[0].firstOn);
  const to = gains.reduce((m, x) => (x.lastOn > m ? x.lastOn : m), gains[0].lastOn);
  g.fillStyle = 'rgba(255,255,255,0.65)'; g.font = '500 30px Inter_500Medium, sans-serif';
  g.fillText([opts.group, `${trDate(from)} → ${trDate(to)}`].filter(Boolean).join('  ·  '), 72, 395);

  // Satırlar
  const top = 470, rowH = Math.min(190, (H - top - 150) / Math.max(gains.length, 1));
  gains.forEach((x, i) => {
    const y = top + i * rowH;
    g.fillStyle = 'rgba(255,255,255,0.06)';
    roundRect(g, 60, y, W - 120, rowH - 22, 28); g.fill();
    g.fillStyle = '#FFFFFF'; g.font = '600 36px Inter_600SemiBold, sans-serif';
    g.fillText(x.name, 100, y + 62);
    g.fillStyle = 'rgba(255,255,255,0.7)'; g.font = '500 32px Inter_500Medium, sans-serif';
    g.fillText(`${num(x.first, x.dp)} → ${num(x.last, x.dp)} ${x.unit}`, 100, y + 115);
    const up = x.pct >= 0;
    g.fillStyle = up ? '#00B078' : '#E8A33D'; g.font = '600 64px Montserrat_600SemiBold, sans-serif';
    g.textAlign = 'right';
    g.fillText(`${up ? '+' : ''}${num(x.pct, Math.abs(x.pct) < 10 ? 1 : 0)}%`, W - 100, y + 100);
    g.textAlign = 'left';
  });

  g.fillStyle = 'rgba(255,255,255,0.5)'; g.font = '500 26px Inter_500Medium, sans-serif';
  g.fillText('AKM Atletik Performans · Kerem 4 Performance', 72, H - 70);
  return cv;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// Paylaş (destekleniyorsa) yoksa indir. Dönen değer: 'shared' | 'downloaded' | 'cancelled' | 'unsupported'
export async function shareCard(gains: Gain[], opts: { name?: string; group?: string | null; logo?: string }) {
  if (Platform.OS !== 'web' || typeof document === 'undefined') return 'unsupported' as const;
  const cv = await drawCard(gains, opts);
  const blob: Blob | null = await new Promise((r) => cv.toBlob(r, 'image/png'));
  if (!blob) return 'unsupported' as const;
  const file = new File([blob], 'gelisim-karti.png', { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  if (nav.share && nav.canShare?.({ files: [file] })) {
    try { await nav.share({ files: [file], title: 'Gelişim kartım' }); return 'shared' as const; }
    catch (e) { if ((e as Error).name === 'AbortError') return 'cancelled' as const; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'gelisim-karti.png';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return 'downloaded' as const;
}
