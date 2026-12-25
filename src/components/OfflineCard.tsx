// Hesap sayfası: bilgisayara / telefona uygulama olarak yükleme ve internetsiz kullanım için hazırlık.
import { useEffect, useRef, useState } from 'react';
import { Platform, Text } from 'react-native';

import { Btn, Card, H2, Row, Sub } from '@/components/ui';
import { useStore } from '@/data/store';
import { cacheSize } from '@/lib/netcache';
import { ad } from '@/lib/ortam';
import { canInstall, install, installed, onInstallChange, prewarm, storageInfo } from '@/lib/pwa';
import { supabase } from '@/lib/supabase';
import { C, dec, F } from '@/theme';

const PAGES: Record<string, string[]> = {
  antrenor: ['/panel', '/sporcular', '/antrenman', '/program-olustur', '/tanita', '/dongu', '/program-yaz', '/hareketler', '/sezon', '/takvim', '/yoklama', '/gps-yukle', '/danisanlar', '/fitness-yaz',
    '/test-girisi', '/normlar', '/cmj', '/takip', '/gelen-kutusu'],
  sporcu: ['/ana', '/program', '/testler', '/durum', '/takibim', '/mesajlar', '/kulup', '/gps', '/fitness', '/saglik', '/paketim'],
  veli: ['/cocugum', '/odemeler'],
};
const LAST = ad('akm-prewarm-at');

export function OfflineCard() {
  const { profile } = useStore();
  const [, tick] = useState(0);
  const [info, setInfo] = useState<{ usedMb: number; persisted: boolean } | null>(null);
  const [n, setN] = useState<number | null>(null);
  const [prog, setProg] = useState<{ i: number; total: number } | null>(null);
  const [msg, setMsg] = useState('');
  const stop = useRef(false);
  const refresh = () => { storageInfo().then(setInfo); cacheSize().then(setN); };
  useEffect(() => { refresh(); return onInstallChange(() => tick((x) => x + 1)); }, []);
  if (Platform.OS !== 'web' || !profile) return null;
  const last = typeof localStorage !== 'undefined' ? localStorage.getItem(LAST) : null;

  const run = async () => {
    let paths = PAGES[profile.role] ?? [];
    if (profile.role === 'antrenor') {
      const { data } = await supabase.from('profiles').select('id').eq('role', 'sporcu').not('approved_at', 'is', null);
      paths = [...paths, ...(data ?? []).map((x) => `/sporcu/${x.id}`)];
    }
    stop.current = false; setMsg('');
    setProg({ i: 0, total: paths.length });
    const done = await prewarm(paths, (i) => setProg({ i, total: paths.length }), () => stop.current);
    setProg(null);
    localStorage.setItem(LAST, new Date().toISOString());
    setMsg(stop.current ? `Durduruldu: ${done} sayfa hazırlandı.` : `${done} sayfa internetsiz kullanım için hazır.`);
    refresh();
  };

  return (
    <Card style={{ gap: 8 }}>
      <H2>Bilgisayar uygulaması ve internetsiz kullanım</H2>
      {installed() ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>✓ Uygulama olarak yüklü</Text>
        : canInstall() ? <Btn title="Bilgisayara / telefona yükle" onPress={async () => { await install(); tick((x) => x + 1); }} />
        : <Sub style={{ fontSize: 14, lineHeight: 20 }}>Yüklemek için Chrome ya da Edge'de adres çubuğunun sağındaki "Uygulamayı yükle" simgesine bas (iPhone'da Safari → Paylaş → Ana Ekrana Ekle).</Sub>}
      <Sub style={{ fontSize: 14, lineHeight: 20 }}>
        İnternet yokken uygulama açılır; daha önce açtığın sayfaların verileri görünür ve yaptığın kayıtlar cihazda bekleyip internet gelince gönderilir.
        Tüm sayfaları bir kerede hazırlamak için aşağıdaki düğmeyi kullan (internet varken, birkaç dakika sürer).
      </Sub>
      <Row style={{ flexWrap: 'wrap' }}>
        {prog ? (
          <>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>Hazırlanıyor: {prog.i + 1} / {prog.total}</Text>
            <Btn title="Durdur" kind="ghost" onPress={() => { stop.current = true; }} />
          </>
        ) : <Btn title="İnternetsiz kullanım için hazırla" kind="ghost" onPress={run} />}
        {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{msg}</Text> : null}
      </Row>
      <Sub>
        {[last ? `Son hazırlık: ${new Date(last).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}` : 'Henüz hazırlanmadı',
          n != null ? `${n} kayıtlı veri` : null, info ? `${dec(info.usedMb, 1)} MB` : null,
          info && !info.persisted ? 'tarayıcı yer açarken silebilir' : null].filter(Boolean).join(' · ')}
      </Sub>
      <Sub>Çıkış yapınca bu cihazdaki kayıtlı veriler silinir. Ortak kullanılan bilgisayarda çıkış yapmayı unutma.</Sub>
    </Card>
  );
}
