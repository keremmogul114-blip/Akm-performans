import { Redirect } from 'expo-router';

import { linksFor, NavItem, Shell } from '@/components/Shell';
import { Mode } from '@/data/mode';
import { useStore } from '@/data/store';

// Takım: döngü, maç, yoklama, GPS. Bireysel: paket-randevu, fitness. Diğerleri ikisinde de.
export const ITEMS: NavItem[] = [
  { href: '/sporcular', label: 'Sporcular', icon: 'users', tab: true },
  { href: '/dongu', label: 'Haftalık döngü', short: 'Döngü', icon: 'calendar', mode: 'takim', tab: 'takim' },
  { href: '/program-yaz', label: 'Program', icon: 'file', tab: 'bireysel' },
  { href: '/seans-planla', label: 'Antrenman günlüğü', short: 'Günlük', icon: 'table' },
  { href: '/hareketler', label: 'Hareket kütüphanesi', icon: 'dumbbell' },
  { href: '/sezon', label: 'Sezon planı', icon: 'flag', mode: 'takim' },
  { href: '/takvim', label: 'Maç takvimi', short: 'Maçlar', icon: 'flag', mode: 'takim', tab: 'takim' },
  { href: '/yoklama', label: 'Yoklama', icon: 'check', mode: 'takim', tab: 'takim' },
  { href: '/gps-yukle', label: 'GPS', icon: 'gps', mode: 'takim' },
  { href: '/danisanlar', label: 'Paket ve randevu', short: 'Randevu', icon: 'wallet', mode: 'bireysel', tab: 'bireysel' },
  { href: '/fitness-yaz', label: 'Fitness programı', icon: 'dumbbell', mode: 'bireysel' },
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
