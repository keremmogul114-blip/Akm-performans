import { Redirect } from 'expo-router';

import { linksFor, NavItem, Shell } from '@/components/Shell';
import { Mode } from '@/data/mode';
import { useStore } from '@/data/store';

// Takım: döngü, maç, yoklama, GPS. Bireysel: paket-randevu, fitness. Diğerleri ikisinde de.
export const ITEMS: NavItem[] = [
  { href: '/antrenman', label: 'Antrenman', icon: 'calendar', tab: true, also: ['/program-yaz', '/dongu', '/fitness-yaz', '/seans-planla', '/sezon'] },
  { href: '/sporcular', label: 'Sporcular', icon: 'users', tab: true },
  { href: '/hareketler', label: 'Hareket kütüphanesi', icon: 'dumbbell' },
  { href: '/takvim', label: 'Maç takvimi', short: 'Maçlar', icon: 'flag', mode: 'takim', tab: 'takim' },
  { href: '/yoklama', label: 'Yoklama', icon: 'check', mode: 'takim', tab: 'takim' },
  { href: '/gps-yukle', label: 'GPS', icon: 'gps', mode: 'takim' },
  { href: '/danisanlar', label: 'Paket ve randevu', short: 'Randevu', icon: 'wallet', mode: 'bireysel', tab: 'bireysel' },
  { href: '/test-girisi', label: 'Testler', icon: 'table', tab: 'bireysel', also: ['/normlar', '/cmj'] },
  { href: '/takip', label: 'Takip ve rapor', icon: 'pulse' },
  { href: '/gelen-kutusu', label: 'Mesajlar', icon: 'chat' },
  { href: '/hesap', label: 'Hesap', icon: 'user', tab: true },
];
// Telefonda alt çubukta olmayan sayfalar Hesap ekranında listelenir
export const antrenorLinks = (m: Mode) => linksFor(ITEMS, m);

export default function AntrenorLayout() {
  const { role } = useStore();
  if (role !== 'antrenor') return <Redirect href="/" />;
  return <Shell items={ITEMS} modes />;
}
