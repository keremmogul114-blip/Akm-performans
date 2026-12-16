// Yoklama durumları
import { C } from '@/theme';

export type Att = 'geldi' | 'gelmedi' | 'sakat' | 'izinli';
export const ATT: { k: Att; l: string; c: string }[] = [
  { k: 'geldi', l: 'Geldi', c: C.green }, { k: 'gelmedi', l: 'Gelmedi', c: C.bad }, { k: 'sakat', l: 'Sakat', c: C.warn }, { k: 'izinli', l: 'İzinli', c: C.text3 },
];
export const ATT_LABEL: Record<string, string> = Object.fromEntries(ATT.map((a) => [a.k, a.l]));
