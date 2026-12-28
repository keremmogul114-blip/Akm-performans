import { BackBtn } from '@/components/Shell';
import { Card, Screen, Sub, SubTabs } from '@/components/ui';
import { TEST_TABS } from '@/data/tabs';
import { DevProfileForm } from '@/components/DevProfile';
import { useStore } from '@/data/store';

export default function Gelisim() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Gelişim profilim" back={<BackBtn to="/ana" />} sub="Teknik · taktiksel · fiziksel · psikolojik · sosyal">
      <SubTabs items={TEST_TABS} />
      {demo || !profile ? (
        <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca güçlü ve zayıf yanlarını, sahadaki görevlerini buraya yazarsın; antrenörün okuyup yorum ekler.</Sub></Card>
      ) : <DevProfileForm athleteId={profile.id} />}
    </Screen>
  );
}
