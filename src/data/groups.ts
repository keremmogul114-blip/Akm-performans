// Gruplar tek yerden: takım yaş grupları ve bireysel danışanlar ("Genel üye" veritabanındaki adı).
import { Mode } from '@/data/mode';

export const TEAM_GROUPS = ['U15', 'U17', 'U19'];
export const INDIVIDUAL = 'Genel üye';
export const ALL_GROUPS = [...TEAM_GROUPS, INDIVIDUAL];

/** Ekranda gösterilen ad */
export const groupLabel = (g: string | null | undefined) => (!g ? '—' : g === INDIVIDUAL ? 'Bireysel' : g);
export const groupsOf = (m: Mode) => (m === 'takim' ? TEAM_GROUPS : [INDIVIDUAL]);
export const isTeam = (g: string | null | undefined) => !!g && TEAM_GROUPS.includes(g);
export const ALL = 'Tümü';
/** Bir grup seçimi (Tümü dahil) bu takım grubunu kapsıyor mu */
export const inGroup = (sel: string, g: string | null | undefined, mode: Mode) => (sel === ALL ? groupsOf(mode).includes(g ?? '') : g === sel);
