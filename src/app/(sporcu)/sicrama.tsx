import { BackBtn } from '@/components/Shell';
import { CmjPanel } from '@/components/CmjPanel';
import { Card, Screen, Sub, SubTabs } from '@/components/ui';
import { useStore } from '@/data/store';
import { DURUM_TABS } from '@/data/tabs';

export default function Sicrama() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Sıçrama testi (CMJ)" back={<BackBtn to="/durum" />} sub="CMJ: çöküp dikey sıçrama · günlük yorgunluk kontrolü, kendi ortalamana göre">
      <SubTabs items={DURUM_TABS} />
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca telefon kamerasıyla sıçramanı ölçebilirsin.</Sub></Card> : <CmjPanel athleteId={profile.id} />}
    </Screen>
  );
}
