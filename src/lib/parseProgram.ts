// Antrenörün yapıştırdığı serbest metni hareket listesine çevirir (kurallı, internetsiz).
// Her satır bir hareket. "Isınma:" gibi iki noktayla biten satırlar bölüm başlığıdır.
// Satırdaki video linki (YouTube vb.) o hareketin videosu olur.
// "Not:" ile başlayan satırlar sporcuya nota gider. Doz (4x5, %80, 60 kg, 6 tekrar, 10 dk…) hareket adından ayrılır.
export type ParsedItem = { name: string; dose?: string; target?: string; video?: string };
export type Parsed = { items: ParsedItem[]; note: string };

const UNIT = '(?:kg|sn|saniye|sec|s|dk|dakika|min|tekrar|tkr|rep|reps|set|tur|kez|adım|m|metre|km|yd)';
// Dozun başladığı yer: "4x5", "3 × 8", "%80", "RPE 7", "6 tekrar", "60 kg", "2 set", "@70%"
const DOSE_START = new RegExp(
  [
    '\\d+(?:[.,]\\d+)?\\s*[x×*]\\s*\\d+',
    '%\\s*\\d+',
    '\\d+\\s*%',
    '@\\s*\\d+',
    'rpe\\s*\\d+',
    `\\d+(?:[.,]\\d+)?\\s*(?:-\\s*\\d+\\s*)?(?:kg|sn|saniye|sec|dk|dakika|min|tekrar|tkr|rep|reps|set|tur|kez)\\b`,
  ].join('|'),
  'i',
);
const BULLET = /^\s*(?:[-–—•*·>]+|\d{1,2}[.)]|[a-zA-Z][.)])\s+/;
const SPLIT = /\s+[-–—|]\s+|\s*:\s+|\t+/; // "Back squat - 4x5", "Back squat: 4x5"

const URL_RE = /(?:https?:\/\/|www\.|youtu\.be\/)[^\s<>"]+/i;
const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const isHeader = (l: string) => /:\s*$/.test(l) && l.length <= 40 && !DOSE_START.test(l);

function splitLine(line: string): ParsedItem {
  const parts = line.split(SPLIT);
  if (parts.length > 1 && parts[0].trim() && parts.slice(1).join(' ').trim()) {
    const rest = clean(parts.slice(1).join(' · '));
    if (DOSE_START.test(rest) || /\d/.test(rest)) return { name: clean(parts[0]), dose: rest };
  }
  // Dozun başladığı ilk yer (baştaki "30 m sprint" gibi sayılar adda kalsın diye 0. konumu atla)
  const re = new RegExp(DOSE_START.source, 'gi');
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m.index === 0) continue;
    const name = clean(line.slice(0, m.index).replace(/[,;(]\s*$/, ''));
    if (!name) break;
    return { name, dose: clean(line.slice(m.index).replace(/^[,;]\s*/, '')) };
  }
  // "30 m sprint 6" gibi: sondaki yalın sayı tekrar sayısıdır
  const tail = line.match(new RegExp(`^(.*\\D)\\s+(\\d+(?:\\s*${UNIT})?)$`, 'i'));
  if (tail && /[a-zçğıöşü]/i.test(tail[1]) && !/\d\s*$/.test(tail[1])) return { name: clean(tail[1]), dose: clean(tail[2]) };
  return { name: clean(line) };
}

export function parseProgram(text: string): Parsed {
  const items: ParsedItem[] = [];
  const notes: string[] = [];
  let section: string | undefined;
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    let l = raw.trim();
    if (!l) continue;
    const note = l.match(/^(?:not|notlar|açıklama|aciklama)\s*[:-]\s*(.*)$/i);
    if (note) { if (note[1].trim()) notes.push(note[1].trim()); continue; }
    if (isHeader(l)) { section = clean(l.replace(/:\s*$/, '')); continue; }
    l = l.replace(BULLET, '').trim();
    // Video linki: satırdan çıkar, harekete bağla; yalnız link olan satır bir önceki harekete gider
    const url = l.match(URL_RE)?.[0];
    let video: string | undefined;
    if (url) {
      video = (/^https?:/i.test(url) ? url : `https://${url}`).replace(/[.,;)]+$/, '').slice(0, 300);
      l = clean(l.replace(url, ' ').replace(/[\s\-–—|:(]+$/, '').replace(/\(\s*\)/g, ''));
      if (!l) { if (items.length) items[items.length - 1].video = video; continue; }
    }
    if (!l) continue;
    const it = splitLine(l);
    if (!it.name) continue;
    items.push({ ...it, name: it.name.slice(0, 80), dose: it.dose?.slice(0, 60), target: section, ...(video ? { video } : {}) });
  }
  return { items, note: notes.join('\n') };
}

// Var olan hareketleri yeniden metne çevirir (düzenlerken kutuya bu yazılır)
export function toText(items: { name: string; dose?: string; target?: string; video?: string }[]) {
  const out: string[] = [];
  let section: string | undefined;
  for (const e of items) {
    if (e.target && e.target !== section) { if (out.length) out.push(''); out.push(`${e.target}:`); }
    section = e.target || section;
    out.push((e.dose ? `${e.name} - ${e.dose}` : e.name) + (e.video ? ` ${e.video}` : ''));
  }
  return out.join('\n');
}
