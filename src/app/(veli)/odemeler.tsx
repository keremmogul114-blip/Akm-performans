import { ActivityIndicator } from 'react-native';

import { ChildPicker } from '@/components/ChildPicker';
import { PackageView } from '@/components/PackageView';
import { Card, Screen, Sub } from '@/components/ui';
import { useChildren } from '@/data/guardian';
import { useStore } from '@/data/store';
import { C } from '@/theme';

export default function Odemeler() {
  const { profile } = useStore();
  const { kids, sel, child, setSel } = useChildren(profile?.id);
  return (
    <Screen title="Paket ve ödeme" sub={child ? `${child.full_name} · seanslar, randevular, ödemeler` : undefined}>
      {!kids ? <ActivityIndicator color={C.green} /> : !child ? <Card><Sub style={{ fontSize: 14 }}>Bağlı sporcu yok.</Sub></Card> : (
        <>
          <ChildPicker kids={kids} sel={sel} onSel={setSel} />
          <PackageView key={child.id} athleteId={child.id} />
        </>
      )}
    </Screen>
  );
}
