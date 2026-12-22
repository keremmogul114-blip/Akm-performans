// AKM Atletik Performans marka renkleri ve yazı tipleri
export const C = {
  black: '#0B0D0C',
  emerald: '#00B078', // yalnızca koyu zeminde
  green: '#00805A', // yazı ve buton yeşili (beyaz zeminde okunaklı)
  greenDark: '#00694A',
  greenLight: '#E6F6EF',
  greenLine: '#BFE7D5',
  text: '#111413',
  text2: '#2B3330',
  text3: '#4A5550',
  text4: '#5C6762',
  warnBg: '#FDEBD8',
  warn: '#8A4A00',
  badBg: '#FBE1E1',
  bad: '#9B1C1C',
  urgent: '#DC2626', // acil şerit
  urgentBg: '#FEF2F2',
  amberLine: '#D97706',
  coral: '#C8402F', // seçili 1–2 (beyaz yazı)
  amber: '#F2B544', // seçili 3 (koyu yazı)
  border: '#D5DCD8',
  border2: '#E3E8E5',
  border3: '#EEF1EF',
  bg: '#F5F7F6',
  white: '#FFFFFF',
  onDark: '#B8C2BD',
};

// Ağırlık en çok 600: sıralamayı kalınlık değil boyut ve renk kurar
export const F = {
  h: 'Montserrat_600SemiBold',
  hBlack: 'Montserrat_600SemiBold',
  hBold: 'Montserrat_600SemiBold',
  r: 'Inter_400Regular',
  m: 'Inter_500Medium',
  s: 'Inter_500Medium',
  b: 'Inter_600SemiBold',
};

// Geniş ekran (tablet / web) eşiği
export const WIDE = 768;

// Sayıyı 7 412 biçiminde yazar
export const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// Ondalığı virgülle yazar
export const dec = (n: number, d = 1) => n.toFixed(d).replace('.', ',');

// Sayıyı yuvarlamadan yazar: en çok 2 ondalık (fazlası kesilir; pad: en az bu kadar ondalık, 4,3 → 4,30), binlik boşluk, ondalık virgül. Kayan nokta artığı atılır.
export const num2 = (n: number, pad = 0) => {
  const t = Math.trunc(Number((Math.abs(n) * 100).toFixed(6))) / 100;
  const [a, b0 = ''] = String(t).split('.');
  const b = b0.padEnd(Math.min(pad, 2), '0');
  return `${n < 0 && t ? '−' : ''}${a.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}${b ? `,${b}` : ''}`;
};
