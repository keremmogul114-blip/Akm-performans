import { Card, Screen, Sub } from '@/components/ui';
import { DevProfileForm } from '@/components/DevProfile';
import { useStore } from '@/data/store';

export default function Gelisim() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Gelişim profilim" sub="Teknik · taktiksel · fiziksel · psikolojik · sosyal">
      {demo || !profile ? (
        <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca güçlü ve zayıf yanlarını, sahadaki görevlerini buraya yazarsın; antrenörün okuyup yorum ekler.</Sub></Card>
      ) : <DevProfileForm athleteId={profile.id} />}
    </Screen>
  );
}
