// Sporcu: antrenörle mesajlar + grup duyuruları
import { useEffect } from 'react';
import { ActivityIndicator } from 'react-native';

import { Bubbles, Compose } from '@/components/Chat';
import { Card, Screen, Sub } from '@/components/ui';
import { useMessages } from '@/data/messages';
import { useStore } from '@/data/store';
import { C } from '@/theme';

export default function Mesajlar() {
  const { demo, profile } = useStore();
  const me = demo ? undefined : profile?.id;
  const m = useMessages(me);
  useEffect(() => { if (m.list?.length) m.markRead(m.list.filter((x) => x.sender_id !== me).map((x) => x.id)); }, [m.list]); // eslint-disable-line react-hooks/exhaustive-deps

  if (demo || !profile) return <Screen title="Mesajlar"><Card><Sub style={{ fontSize: 14 }}>Giriş yapınca antrenörünle buradan yazışırsın.</Sub></Card></Screen>;
  return (
    <Screen title="Mesajlar" sub="Antrenörünle yazışma ve grup duyuruları">
      {m.err ? <Sub style={{ color: C.bad }}>{m.err}</Sub> : null}
      {!m.list ? <ActivityIndicator color={C.green} /> : (
        <Card style={{ backgroundColor: C.bg, borderWidth: 0 }}>
          <Bubbles msgs={m.list} me={profile.id} name={() => 'Antrenör'} older={{ more: m.hasOlder(), busy: m.busy, load: () => m.older() }} />
        </Card>
      )}
      <Compose placeholder="Antrenörüne yaz…" onSend={(text) => m.send({ athlete_id: profile.id, text })} />
      <Sub>Acil sağlık durumlarında mesaj yerine telefonla ulaş.</Sub>
    </Screen>
  );
}
