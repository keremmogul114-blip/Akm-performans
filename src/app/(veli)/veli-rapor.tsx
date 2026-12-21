// Veli: gelişim raporları. Aylık rapor, test ve ölçüm raporu, yük ve katılım takibi, vücut analizi.
import { ActivityIndicator, View } from 'react-native';

import { BodyCompCard } from '@/components/BodyCompCard';
import { ChildPicker } from '@/components/ChildPicker';
import { EmptyState, QuickAction } from '@/components/kit';
import { Tracking } from '@/components/Tracking';
import { Card, H2, Screen } from '@/components/ui';
import { useChildren } from '@/data/guardian';
import { useStore } from '@/data/store';
import { C } from '@/theme';

export default function VeliRapor() {
  const { profile } = useStore();
  const { kids, sel, child, setSel } = useChildren(profile?.id);
  if (!kids) return <Screen title="Gelişim raporları"><ActivityIndicator color={C.green} /></Screen>;
  if (!child) return <Screen title="Gelişim raporları"><Card><EmptyState text="Henüz bağlı sporcu yok. Hesap sayfasından davet kodunu girin." /></Card></Screen>;
  return (
    <Screen title="Gelişim raporları" sub={child.full_name}>
      <ChildPicker kids={kids} sel={sel} onSel={setSel} />
      <Card>
        <H2>Raporlar</H2>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <QuickAction icon="calendar" label="Aylık gelişim raporu" href={`/aylik/${child.id}`} />
          <QuickAction icon="file" label="Test ve ölçüm raporu" href={`/rapor/${child.id}`} />
        </View>
      </Card>
      <Tracking key={`t-${child.id}`} ids={[child.id]} />
      <BodyCompCard key={`b-${child.id}`} athleteId={child.id} title="Vücut analizi (Tanita)" />
    </Screen>
  );
}
