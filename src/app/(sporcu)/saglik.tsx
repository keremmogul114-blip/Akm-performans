// Üye: sağlık takibi (kilo, bel, tansiyon, nabız, adım).
import { HealthPanel } from '@/components/HealthPanel';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Saglik() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Sağlığım" sub="Kilo, bel çevresi, tansiyon, nabız ve adım">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca sağlık ölçümlerini burada takip edersin.</Sub></Card> : <HealthPanel athleteId={profile.id} mode="self" />}
    </Screen>
  );
}
