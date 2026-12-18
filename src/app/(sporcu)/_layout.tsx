import { Redirect } from 'expo-router';

import { Consent } from '@/components/Consent';
import { Pending } from '@/components/Pending';

import { NavItem, Shell } from '@/components/Shell';
import { TEAM_ENABLED } from '@/data/mode';
import { useStore } from '@/data/store';

const ALL_ITEMS: NavItem[] = [
  { href: '/ana', label: 'Ana Sayfa', icon: 'home', tab: true },
  { href: '/program', label: 'Antrenman', icon: 'calendar', tab: true, also: ['/fitness', '/gunluk'] },
  { href: '/mesajlar', label: 'Hocama yaz', short: 'Mesajlar', icon: 'chat', tab: true },
  { href: '/durum', label: 'Durum', icon: 'pulse', tab: true, also: ['/sakatlik', '/sicrama'] },
  { href: '/paketim', label: 'Randevu ve paketim', icon: 'wallet' },
  { href: '/testler', label: 'Testler', icon: 'chart', also: ['/rozetler', '/gelisim'] },
  { href: '/vucut', label: 'Vücut analizim', icon: 'heart' },
  { href: '/takibim', label: 'Takibim', icon: 'pulse' },
  { href: '/kulup', label: 'Kulüp ve maç', icon: 'ball', also: ['/maclarim'] },
  { href: '/saglik', label: 'Sağlığım', icon: 'heart' },
  { href: '/gps', label: 'GPS verilerim', icon: 'gps', mode: 'takim' },
  { href: '/hesabim', label: 'Hesabım', icon: 'user', tab: true },
];
// Takım tarafı kapalıyken GPS menüde görünmez
export const ITEMS = TEAM_ENABLED ? ALL_ITEMS : ALL_ITEMS.filter((i) => i.mode !== 'takim');
// Telefonda alt çubukta olmayan sayfalar Hesabım ekranında listelenir
export const SPORCU_LINKS = ITEMS.filter((i) => !i.tab);

export default function SporcuLayout() {
  const { role, demo, profile } = useStore();
  if (role !== 'sporcu') return <Redirect href="/" />;
  if (!demo && profile?.approved_at === null) return <Pending />;
  if (!demo && profile?.kvkk_consent_at === null) return <Consent />;
  return <Shell items={ITEMS} />;
}
