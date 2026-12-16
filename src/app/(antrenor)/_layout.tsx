import { Redirect } from 'expo-router';

import { NavItem, Shell } from '@/components/Shell';
import { useStore } from '@/data/store';

const ITEMS: NavItem[] = [
  { href: '/sporcular', label: 'Sporcular', icon: 'users', tab: true },
  { href: '/program-yaz', label: 'Program', icon: 'calendar', tab: true, also: ['/dongu'] },
  { href: '/takvim', label: 'Takvim', icon: 'flag', tab: true },
  { href: '/gps-yukle', label: 'GPS', icon: 'gps', tab: true },
  { href: '/yoklama', label: 'Yoklama', icon: 'check' },
  { href: '/takip', label: 'Takip ve rapor', icon: 'pulse' },
  { href: '/gelen-kutusu', label: 'Mesajlar', icon: 'chat' },
  { href: '/danisanlar', label: 'Paket ve randevu', icon: 'wallet' },
  { href: '/test-girisi', label: 'Testler', icon: 'table', also: ['/normlar', '/cmj'] },
  { href: '/fitness-yaz', label: 'Fitness programı', icon: 'dumbbell' },
  { href: '/hesap', label: 'Hesap', icon: 'user', tab: true },
];
// Telefonda alt çubukta olmayan sayfalar Hesap ekranında listelenir
export const ANTRENOR_LINKS = ITEMS.filter((i) => !i.tab);

export default function AntrenorLayout() {
  const { role } = useStore();
  if (role !== 'antrenor') return <Redirect href="/" />;
  return <Shell items={ITEMS} />;
}
