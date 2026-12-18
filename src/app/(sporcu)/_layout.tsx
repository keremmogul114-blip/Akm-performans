import { Redirect } from 'expo-router';

import { Consent } from '@/components/Consent';
import { Pending } from '@/components/Pending';

import { NavItem, Shell } from '@/components/Shell';
import { useStore } from '@/data/store';

export const ITEMS: NavItem[] = [
  { href: '/ana', label: 'Ana Sayfa', icon: 'home', tab: true },
  { href: '/program', label: 'Program', icon: 'calendar', tab: true },
  { href: '/testler', label: 'Testler', icon: 'chart', tab: true, also: ['/rozetler', '/gelisim'] },
  { href: '/durum', label: 'Durum', icon: 'pulse', tab: true, also: ['/sakatlik', '/sicrama'] },
  { href: '/gunluk', label: 'Antrenman günlüğü', icon: 'table' },
  { href: '/takibim', label: 'Takibim', icon: 'pulse' },
  { href: '/mesajlar', label: 'Mesajlar', icon: 'chat' },
  { href: '/kulup', label: 'Kulüp ve maç', icon: 'ball', also: ['/maclarim'] },
  { href: '/gps', label: 'GPS verilerim', icon: 'gps' },
  { href: '/fitness', label: 'Fitness programım', icon: 'dumbbell' },
  { href: '/saglik', label: 'Sağlığım', icon: 'heart' },
  { href: '/paketim', label: 'Paketim', icon: 'wallet' },
  { href: '/hesabim', label: 'Hesabım', icon: 'user', tab: true },
];
// Telefonda alt çubukta olmayan sayfalar Hesabım ekranında listelenir
export const SPORCU_LINKS = ITEMS.filter((i) => !i.tab);

export default function SporcuLayout() {
  const { role, demo, profile } = useStore();
  if (role !== 'sporcu') return <Redirect href="/" />;
  if (!demo && profile?.approved_at === null) return <Pending />;
  if (!demo && profile?.kvkk_consent_at === null) return <Consent />;
  return <Shell items={ITEMS} />;
}
