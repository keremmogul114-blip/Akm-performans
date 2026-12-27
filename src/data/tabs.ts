import { TEAM_ENABLED } from '@/data/mode';

// Birleştirilmiş menülerin alt sekmeleri
export const TEST_TABS = [{ label: 'Testlerim', href: '/testler' }, { label: 'Rekor ve rozetler', href: '/rozetler' }, { label: 'Gelişim profilim', href: '/gelisim' }];
export const DURUM_TABS = [{ label: 'Günlük durum', href: '/durum' }, { label: 'Sıçrama (CMJ)', href: '/sicrama' }, { label: 'Sakatlık ve ağrı', href: '/sakatlik' }];
export const KULUP_TABS = [{ label: 'Kulüp antrenmanı', href: '/kulup' }, { label: 'Maçlarım', href: '/maclarim' }];

// Antrenör menüsünün 5 bölümü ve alt sayfaları (UX yeniden tasarım). Takım sayfaları yalnız takım açıkken eklenir.
const team = <T,>(x: T[]) => (TEAM_ENABLED ? x : []);
export const COACH_SECTIONS: { k: string; items: { label: string; href: string }[] }[] = [
  { k: 'antrenman', items: [
    { label: 'Takvim ve seanslar', href: '/antrenman' },
    { label: 'Program oluştur', href: '/program-olustur' },
    { label: 'Antrenman günlüğü', href: '/seans-planla' },
    { label: 'Hareket kütüphanesi', href: '/hareketler' },
  ] },
  { k: 'performans', items: [
    { label: 'Test sonuçları', href: '/test-girisi' },
    { label: 'CMJ', href: '/cmj' },
    { label: 'Normlar', href: '/normlar' },
    { label: 'Tanita', href: '/tanita' },
    { label: 'Yük takibi ve rapor', href: '/takip' },
    ...team([{ label: 'GPS', href: '/gps-yukle' }]),
  ] },
  { k: 'yonetim', items: [
    { label: 'Mesajlar', href: '/gelen-kutusu' },
    { label: 'Paket ve randevu', href: '/danisanlar' },
    ...team([{ label: 'Yoklama', href: '/yoklama' }, { label: 'Maç takvimi', href: '/takvim' }]),
    { label: 'Hesap ve ayarlar', href: '/hesap' },
  ] },
];
export const sectionOf = (path: string) => COACH_SECTIONS.find((s) => s.items.some((i) => i.href === path)) ?? null;
