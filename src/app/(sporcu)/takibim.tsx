import { router } from 'expo-router';

import { BackBtn } from '@/components/Shell';
import { Tracking } from '@/components/Tracking';
import { Btn, Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Takibim() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Takibim" back={<BackBtn to="/ana" />} sub="Günlük, haftalık ve aylık yükün ve düzenin">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca antrenman yükün ve düzenin burada görünür.</Sub></Card> : (
        <>
          <Tracking ids={[profile.id]} view="sporcu" />
          <Btn title="Aylık gelişim raporum" kind="ghost" onPress={() => router.push(`/aylik/${profile.id}`)} />
        </>
      )}
    </Screen>
  );
}
