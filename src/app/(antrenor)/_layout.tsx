import { Redirect } from 'expo-router';

import { NavItem, Shell } from '@/components/Shell';
import { useStore } from '@/data/store';

const ITEMS: NavItem[] = [
  { href: '/sporcular', label: 'Sporcular', icon: 'users', tab: true },
  { href: '/program-yaz', label: 'Program', icon: 'calendar', tab: true },
  { href: '/takvim', label: 'Takvim', icon: 'ball', tab: true },
  { href: '/test-girisi', label: 'Test girişi', icon: 'table', tab: true },
  { href: '/gps-yukle', label: 'GPS', icon: 'gps', tab: true },
];

export default function AntrenorLayout() {
  const { role } = useStore();
  if (role !== 'antrenor') return <Redirect href="/" />;
  return <Shell items={ITEMS} />;
}
