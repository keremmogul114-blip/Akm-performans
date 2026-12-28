import { BackBtn } from '@/components/Shell';
import { Achievements } from '@/components/Achievements';
import { Card, Screen, Sub, SubTabs } from '@/components/ui';
import { TEST_TABS } from '@/data/tabs';
import { useStore } from '@/data/store';

export default function Rozetler() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Rekorlar ve rozetler" back={<BackBtn to="/ana" />} sub="Düzenli kayıt ve gelişimin ödüllendirilir">
      <SubTabs items={TEST_TABS} />
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca rekorların ve rozetlerin burada görünür.</Sub></Card> : <Achievements athleteId={profile.id} />}
    </Screen>
  );
}
