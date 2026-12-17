// Gelişim kartı: en çok gelişen testler (ilk → son ölçüm), sosyal medyada paylaşılabilir görsel.
import { useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { Btn, Card, H2, Row, Sub } from '@/components/ui';
import { Gain, gainsOf } from '@/data/progress';
import { supabase } from '@/lib/supabase';
import { shareCard } from '@/lib/shareCard';
import { C, dec, F } from '@/theme';

const LOGO = require('@/assets/brand/akm_white.png');
const logoUri = () => (typeof LOGO === 'string' ? LOGO : LOGO?.uri ?? LOGO?.default ?? undefined);

export function ProgressShare({ athleteId, name, group }: { athleteId: string; name?: string | null; group?: string | null }) {
  const [gains, setGains] = useState<Gain[] | null>(null);
  const [pick, setPick] = useState<string[]>([]);
  const [showName, setShowName] = useState(false);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.from('test_results').select('test_key, value, tested_on').eq('athlete_id', athleteId).then(({ data }) => {
      const g = gainsOf((data ?? []) as { test_key: string; value: number; tested_on: string }[]);
      setGains(g);
      setPick(g.filter((x) => x.pct > 0).slice(0, 3).map((x) => x.key));
    });
  }, [athleteId]);

  if (!gains || gains.length === 0) return null;
  const chosen = gains.filter((x) => pick.includes(x.key));
  const toggle = (k: string) => setPick((p) => (p.includes(k) ? p.filter((x) => x !== k) : p.length >= 4 ? p : [...p, k]));
  const first = (name ?? '').trim().split(/\s+/)[0];

  const go = async () => {
    if (!chosen.length) return setMsg('En az bir test seç.');
    setBusy(true); setMsg('');
    const r = await shareCard(chosen, { name: showName && first ? first : undefined, group, logo: logoUri() });
    setBusy(false);
    setMsg(r === 'downloaded' ? 'Kart indirildi (gelisim-karti.png).' : r === 'shared' ? 'Paylaşıldı.' : r === 'unsupported' ? 'Kart şimdilik web sürümünde oluşturulabiliyor.' : '');
  };

  return (
    <Card>
      <H2>Gelişim kartı</H2>
      <Sub>Paylaşmak istediğin testleri seç (en çok 4). Kartta yalnız ilk ve son ölçüm ile yüzde değişim görünür.</Sub>
      <View style={{ gap: 6 }}>
        {gains.slice(0, 12).map((x) => {
          const on = pick.includes(x.key);
          return (
            <Pressable key={x.key} onPress={() => toggle(x.key)} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, borderWidth: 1.5, borderColor: on ? C.green : C.border2, backgroundColor: on ? C.greenLight : C.white }}>
              <Text style={{ width: 20, fontFamily: F.b, fontSize: 16, color: C.green }}>{on ? '✓' : ''}</Text>
              <Text style={{ flex: 1, fontFamily: F.s, fontSize: 14, color: C.text }}>{x.name}</Text>
              <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>{dec(x.first, x.dp)} → {dec(x.last, x.dp)} {x.unit}</Text>
              <Text style={{ width: 64, textAlign: 'right', fontFamily: F.h, fontSize: 15, color: x.pct >= 0 ? C.green : C.warn }}>{x.pct >= 0 ? '+' : ''}{dec(x.pct, Math.abs(x.pct) < 10 ? 1 : 0)}%</Text>
            </Pressable>
          );
        })}
      </View>
      {first ? (
        <Pressable onPress={() => setShowName(!showName)} accessibilityRole="checkbox" accessibilityState={{ checked: showName }} style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: showName ? C.green : C.border, backgroundColor: showName ? C.green : C.white, alignItems: 'center', justifyContent: 'center' }}>
            {showName && <Text style={{ color: C.white, fontFamily: F.b, fontSize: 13 }}>✓</Text>}
          </View>
          <Text style={{ fontFamily: F.s, fontSize: 14, color: C.text }}>Kartta adım görünsün ({first})</Text>
        </Pressable>
      ) : null}
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Hazırlanıyor…' : Platform.OS === 'web' ? 'Kartı paylaş / indir' : 'Kartı oluştur'} onPress={go} disabled={busy || !chosen.length} />
        {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{msg}</Text> : null}
      </Row>
      <Sub>18 yaşından küçük sporcuların kartını paylaşmadan önce veli onayı alın; ad varsayılan olarak gizlidir.</Sub>
    </Card>
  );
}
