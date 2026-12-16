import { Redirect } from 'expo-router';

import { NavItem, Shell } from '@/components/Shell';
import { useStore } from '@/data/store';

const ITEMS: NavItem[] = [
  { href: '/sporcular', label: 'Sporcular', icon: 'users', tab: true },
  { href: '/test-girisi', label: 'Test girişi', icon: 'table', tab: true },
  { href: '/gps-yukle', label: 'GPS yükle', icon: 'upload', tab: true },
];

export default function AntrenorLayout() {
  const { role } = useStore();
  if (role !== 'antrenor') return <Redirect href="/" />;
  return <Shell items={ITEMS} who="Kerem M." whoSub="Performans antrenörü" />;
}
