// Sporcu: yapılandırılmış antrenman günlüğü (antrenörün atadığı ve kendi seansları).
import { BackBtn } from '@/components/Shell';
import { TrainLog } from '@/components/TrainLog';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Gunluk() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Antrenman günlüğü" back={<BackBtn to="/program" />} sub="Set set hedefler, gerçekleşen değerler ve notların" maxWidth={900}>
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca antrenörünün atadığı seansları ve kendi seanslarını burada tutarsın.</Sub></Card>
        : <TrainLog athleteId={profile.id} role="sporcu" />}
    </Screen>
  );
}
