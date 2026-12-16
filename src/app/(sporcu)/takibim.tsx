import { Tracking } from '@/components/Tracking';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Takibim() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Takibim" sub="Günlük, haftalık ve aylık yükün ve düzenin">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca antrenman yükün ve düzenin burada görünür.</Sub></Card> : <Tracking ids={[profile.id]} />}
    </Screen>
  );
}
