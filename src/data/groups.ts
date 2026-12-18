// Gruplar tek yerden: Sporcu ve Sedanter. Sporcunun kendi takımı profildeki team_name alanında (serbest metin).
import { Mode } from '@/data/mode';

export const TEAM_GROUPS = ['Sporcu'];
export const INDIVIDUAL_GROUPS = ['Sporcu', 'Sedanter'];
export const ALL_GROUPS = ['Sporcu', 'Sedanter'];
export const ALL = 'Tümü';

/** Ekranda gösterilen ad */
export const groupLabel = (g: string | null | undefined) => g || '—';
/** "Tüm …" yazımı */
export const allOf = (g: string | null | undefined) => (g === 'Sedanter' ? 'Tüm sedanter üyeler' : g === 'Sporcu' ? 'Tüm sporcular' : `Tüm ${g ?? ''}`);
export const groupsOf = (m: Mode) => (m === 'takim' ? TEAM_GROUPS : INDIVIDUAL_GROUPS);
export const isTeam = (g: string | null | undefined) => !!g && TEAM_GROUPS.includes(g);
/** Bir grup seçimi (Tümü dahil) bu grubu kapsıyor mu */
export const inGroup = (sel: string, g: string | null | undefined, mode: Mode) => (sel === ALL ? groupsOf(mode).includes(g ?? '') : g === sel);
/** Excel / eski kayıtlardaki grup yazımını yeni gruba çevirir */
export const normGroup = (v: string | null | undefined) => {
  const s = (v ?? '').trim().toLocaleLowerCase('tr');
  if (!s) return '';
  return s.startsWith('sedanter') ? 'Sedanter' : 'Sporcu';
};
