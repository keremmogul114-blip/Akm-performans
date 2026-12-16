import { Redirect } from 'expo-router';

import { Pending } from '@/components/Pending';

import { NavItem, Shell } from '@/components/Shell';
import { useStore } from '@/data/store';

const ITEMS: NavItem[] = [
  { href: '/ana', label: 'Ana Sayfa', icon: 'home', tab: true },
  { href: '/program', label: 'Program', icon: 'calendar', tab: true },
  { href: '/testler', label: 'Testler', icon: 'chart', tab: true },
  { href: '/durum', label: 'Durum', icon: 'pulse', tab: true },
  { href: '/mesajlar', label: 'Mesajlar', icon: 'chat' },
  { href: '/maclarim', label: 'Maçlarım', icon: 'flag' },
  { href: '/kulup', label: 'Kulüp antrenmanı', icon: 'ball' },
  { href: '/gps', label: 'GPS verilerim', icon: 'gps' },
  { href: '/rozetler', label: 'Rekor ve rozetler', icon: 'trophy' },
  { href: '/sakatlik', label: 'Sakatlık ve ağrı', icon: 'plus' },
  { href: '/gelisim', label: 'Gelişim profilim', icon: 'sparkle' },
  { href: '/fitness', label: 'Fitness programım', icon: 'dumbbell' },
  { href: '/paketim', label: 'Paketim', icon: 'wallet' },
  { href: '/hesabim', label: 'Hesabım', icon: 'user', tab: true },
];
// Telefonda alt çubukta olmayan sayfalar Hesabım ekranında listelenir
export const SPORCU_LINKS = ITEMS.filter((i) => !i.tab);

export default function SporcuLayout() {
  const { role, demo, profile } = useStore();
  if (role !== 'sporcu') return <Redirect href="/" />;
  if (!demo && profile?.approved_at === null) return <Pending />;
  return <Shell items={ITEMS} />;
}
