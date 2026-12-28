import { BackBtn } from '@/components/Shell';
import { InjuryPanel } from '@/components/Injuries';
import { Card, Screen, Sub, SubTabs } from '@/components/ui';
import { DURUM_TABS } from '@/data/tabs';
import { useStore } from '@/data/store';

export default function Sakatlik() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Sakatlık ve ağrı" back={<BackBtn to="/durum" />} sub="Bildir, antrenörün takip etsin, sahaya dönüşünü adım adım gör">
      <SubTabs items={DURUM_TABS} />
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca ağrı ve sakatlık bildirebilirsin.</Sub></Card> : <InjuryPanel athleteId={profile.id} />}
    </Screen>
  );
}
