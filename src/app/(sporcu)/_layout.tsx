import { Redirect } from 'expo-router';

import { NavItem, Shell } from '@/components/Shell';
import { ME } from '@/data/mock';
import { useStore } from '@/data/store';

const ITEMS: NavItem[] = [
  { href: '/ana', label: 'Ana Sayfa', icon: 'home', tab: true },
  { href: '/program', label: 'Program', icon: 'calendar', tab: true },
  { href: '/testler', label: 'Testler', icon: 'chart', tab: true },
  { href: '/durum', label: 'Durum', icon: 'pulse', tab: true },
  { href: '/gps', label: 'GPS verilerim', icon: 'gps' },
  { href: '/kulup', label: 'Kulüp antrenmanı', icon: 'ball' },
];

export default function SporcuLayout() {
  const { role } = useStore();
  if (role !== 'sporcu') return <Redirect href="/" />;
  return <Shell items={ITEMS} who={ME.name} whoSub={`Sporcu No ${ME.no} · ${ME.group}`} />;
}
