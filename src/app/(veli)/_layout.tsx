import { Redirect } from 'expo-router';

import { NavItem, Shell } from '@/components/Shell';
import { useStore } from '@/data/store';

const ITEMS: NavItem[] = [
  { href: '/cocugum', label: 'Çocuğum', icon: 'home', tab: true },
  { href: '/odemeler', label: 'Paket ve ödeme', icon: 'wallet', tab: true },
  { href: '/veli-hesap', label: 'Hesap', icon: 'user', tab: true },
];
export const VELI_LINKS = ITEMS.filter((i) => !i.tab);

export default function VeliLayout() {
  const { role } = useStore();
  if (role !== 'veli') return <Redirect href="/" />;
  return <Shell items={ITEMS} />;
}
