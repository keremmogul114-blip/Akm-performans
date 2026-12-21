import { Redirect } from 'expo-router';

import { linksFor, NavItem, Shell } from '@/components/Shell';
import { Mode } from '@/data/mode';
import { useStore } from '@/data/store';

// 5 ana bölüm (telefonda alt çubuk, web ve tablette sol menü). Bölüm içindeki sayfalar başlığın altında sekme olarak görünür (data/tabs.ts).
// Takım sayfaları (yoklama, maç takvimi, GPS) takım açıkken bölümlere eklenir.
const ALL_ITEMS: NavItem[] = [
  { href: '/panel', label: 'Ana Sayfa', icon: 'home', tab: true },
  { href: '/sporcular', label: 'Sporcular', icon: 'users', tab: true, also: ['/sporcu/', '/rapor/', '/aylik/'] },
  { href: '/antrenman', label: 'Antrenman', icon: 'calendar', tab: true, also: ['/program-olustur', '/hareketler', '/program-yaz', '/dongu', '/fitness-yaz', '/seans-planla', '/sezon'] },
  { href: '/test-girisi', label: 'Performans', icon: 'chart', tab: true, also: ['/cmj', '/normlar', '/tanita', '/takip', '/gps-yukle'] },
  { href: '/gelen-kutusu', label: 'İletişim ve Yönetim', short: 'Yönetim', icon: 'chat', tab: true, also: ['/danisanlar', '/hesap', '/yoklama', '/takvim'] },
];
// Takım sayfaları menüde değil; takım açılınca data/tabs.ts bölümlerine eklenir
export const ITEMS = ALL_ITEMS;
// Alt çubukta olmayan sayfa kalırsa Hesap ekranında listelenir
export const antrenorLinks = (m: Mode) => linksFor(ITEMS, m);

export default function AntrenorLayout() {
  const { role } = useStore();
  if (role !== 'antrenor') return <Redirect href="/" />;
  return <Shell items={ITEMS} />;
}
