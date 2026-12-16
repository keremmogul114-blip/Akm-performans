import { InjuryPanel } from '@/components/Injuries';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Sakatlik() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Sakatlık ve ağrı" sub="Bildir, antrenörün takip etsin, sahaya dönüşünü adım adım gör">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca ağrı ve sakatlık bildirebilirsin.</Sub></Card> : <InjuryPanel athleteId={profile.id} />}
    </Screen>
  );
}
