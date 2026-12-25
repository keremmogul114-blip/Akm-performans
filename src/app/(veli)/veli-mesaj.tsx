// Veli ↔ antrenör yazışması. Her çocuk için ayrı kanal; sporcu bu yazışmayı görmez (0028).
import { useEffect } from 'react';
import { ActivityIndicator } from 'react-native';

import { Bubbles, Compose } from '@/components/Chat';
import { ChildPicker } from '@/components/ChildPicker';
import { EmptyState, Notice } from '@/components/kit';
import { Card, H2, Screen } from '@/components/ui';
import { useChildren } from '@/data/guardian';
import { useMessages } from '@/data/messages';
import { useStore } from '@/data/store';
import { C } from '@/theme';

export default function VeliMesaj() {
  const { profile } = useStore();
  const me = profile?.id;
  const { kids, sel, child, setSel } = useChildren(me);
  const m = useMessages(me);
  const list = m.list ?? [];
  const thread = child ? list.filter((x) => x.parent_id === me && x.athlete_id === child.id) : [];
  const news = list.filter((x) => !x.athlete_id && x.kind === 'duyuru').slice(-5);
  useEffect(() => { if (thread.length) m.markRead(thread.filter((x) => x.sender_id !== me).map((x) => x.id)); }, [sel, m.list]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!kids || !m.list) return <Screen title="İletişim"><ActivityIndicator color={C.green} /></Screen>;
  if (!child || !me) return <Screen title="İletişim"><Card><EmptyState text="Henüz bağlı sporcu yok. Hesap sayfasından davet kodunu girin." /></Card></Screen>;
  return (
    <Screen title="İletişim" sub={`Antrenörle yazışma · ${child.full_name}`}>
      <ChildPicker kids={kids} sel={sel} onSel={setSel} />
      {m.err ? <Notice tone="bad">{m.err}</Notice> : null}
      <Notice>Bu yazışmayı yalnız siz ve antrenör görürsünüz.</Notice>
      <Card>
        <Bubbles msgs={thread} me={me} name={() => 'Antrenör'}
          older={{ more: m.hasOlder({ athlete: child.id, parent: me }), busy: m.busy, load: () => m.older({ athlete: child.id, parent: me }) }} />
        <Compose placeholder="Antrenöre yazın…" onSend={(text) => m.send({ athlete_id: child.id, parent_id: me, text })} />
      </Card>
      {news.length ? (
        <Card>
          <H2>Duyurular</H2>
          <Bubbles msgs={news} me={me} name={() => 'Antrenör'} />
        </Card>
      ) : null}
    </Screen>
  );
}
