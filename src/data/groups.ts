// Gruplar tek yerden: takım yaş grupları ve bireysel danışanlar (Atlet, Sedanter).
import { Mode } from '@/data/mode';

export const TEAM_GROUPS = ['U15', 'U17', 'U19'];
export const INDIVIDUAL_GROUPS = ['Atlet', 'Sedanter'];
export const ALL_GROUPS = [...TEAM_GROUPS, ...INDIVIDUAL_GROUPS];
export const ALL = 'Tümü';

/** Ekranda gösterilen ad */
export const groupLabel = (g: string | null | undefined) => g || '—';
/** "Tüm …" yazımı: Tüm U17, Tüm atletler, Tüm sedanter üyeler */
export const allOf = (g: string | null | undefined) => (g === 'Atlet' ? 'Tüm atletler' : g === 'Sedanter' ? 'Tüm sedanter üyeler' : `Tüm ${g ?? ''}`);
export const groupsOf = (m: Mode) => (m === 'takim' ? TEAM_GROUPS : INDIVIDUAL_GROUPS);
export const isTeam = (g: string | null | undefined) => !!g && TEAM_GROUPS.includes(g);
/** Bir grup seçimi (Tümü dahil) bu grubu kapsıyor mu */
export const inGroup = (sel: string, g: string | null | undefined, mode: Mode) => (sel === ALL ? groupsOf(mode).includes(g ?? '') : g === sel);
