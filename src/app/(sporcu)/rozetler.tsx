import { Achievements } from '@/components/Achievements';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Rozetler() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Rekorlar ve rozetler" sub="Düzenli kayıt ve gelişimin ödüllendirilir">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca rekorların ve rozetlerin burada görünür.</Sub></Card> : <Achievements athleteId={profile.id} />}
    </Screen>
  );
}
