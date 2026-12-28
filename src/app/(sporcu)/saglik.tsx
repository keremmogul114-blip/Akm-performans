// Üye: sağlık takibi (kilo, bel, tansiyon, nabız, adım).
import { BackBtn } from '@/components/Shell';
import { BreathTimer, CircadianCard } from '@/components/ExosRecovery';
import { HealthPanel } from '@/components/HealthPanel';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Saglik() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Sağlığım" back={<BackBtn to="/ana" />} sub="Kilo, bel çevresi, tansiyon, nabız ve adım">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca sağlık ölçümlerini burada takip edersin.</Sub></Card> : <><HealthPanel athleteId={profile.id} mode="self" /><BreathTimer athleteId={profile.id} /><CircadianCard athleteId={profile.id} /></>}
    </Screen>
  );
}
