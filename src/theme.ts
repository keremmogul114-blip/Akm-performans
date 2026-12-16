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
  border: '#D5DCD8',
  border2: '#E3E8E5',
  border3: '#EEF1EF',
  bg: '#F5F7F6',
  white: '#FFFFFF',
  onDark: '#B8C2BD',
};

export const F = {
  h: 'Montserrat_800ExtraBold',
  hBlack: 'Montserrat_900Black',
  hBold: 'Montserrat_700Bold',
  r: 'Inter_400Regular',
  m: 'Inter_500Medium',
  s: 'Inter_600SemiBold',
  b: 'Inter_700Bold',
};

// Geniş ekran (tablet / web) eşiği
export const WIDE = 768;

// Sayıyı 7 412 biçiminde yazar
export const fmt = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// Ondalığı virgülle yazar
export const dec = (n: number, d = 1) => n.toFixed(d).replace('.', ',');
