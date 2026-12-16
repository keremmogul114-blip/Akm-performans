import { useState } from 'react';
import { Text } from 'react-native';

import { AccountScreen } from '@/components/Account';
import { Btn, Card, Chip, Field, H2, Row, Sub } from '@/components/ui';
import { redeemCode, RELATIONS, useChildren } from '@/data/guardian';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';
import { VELI_LINKS } from './_layout';

function AddChild() {
  const { profile } = useStore();
  const { kids, reload } = useChildren(profile?.id);
  const [code, setCode] = useState('');
  const [rel, setRel] = useState('Anne');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true); setMsg(null);
    const r = await redeemCode(code, rel);
    setBusy(false);
    if ('error' in r) return setMsg({ ok: false, t: r.error });
    setCode(''); setMsg({ ok: true, t: `${r.name} hesabınıza bağlandı.` }); reload();
  };
  return (
    <Card style={{ gap: 10 }}>
      <H2>Bağlı sporcular</H2>
      <Sub style={{ fontSize: 14 }}>{kids?.length ? kids.map((k) => k.full_name).join(', ') : 'Henüz yok.'}</Sub>
      <Field label="Davet kodu ile sporcu ekle" value={code} onChangeText={(t) => setCode(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} placeholder="6 haneli kod" autoCapitalize="characters" />
      <Row>{RELATIONS.map((r) => <Chip key={r} text={r} on={rel === r} onPress={() => setRel(r)} />)}</Row>
      <Sub>Kodu girerek bu sporcunun verilerinin işlenmesine ve görüntülenmesine KVKK kapsamında açık rıza vermiş olursunuz.</Sub>
      <Btn title={busy ? 'Bağlanıyor…' : 'Bağla'} onPress={go} disabled={busy || code.length !== 6} />
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
    </Card>
  );
}

export default function VeliHesap() {
  return <AccountScreen links={VELI_LINKS} extra={<AddChild />} />;
}
