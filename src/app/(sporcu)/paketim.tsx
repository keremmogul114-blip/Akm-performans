// Sporcu / üye: paketi, kalan seans, randevular, ödeme durumu (salt okunur)
import { BackBtn } from '@/components/Shell';
import { PackageView } from '@/components/PackageView';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Paketim() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Paketim" back={<BackBtn to="/ana" />} sub="Seanslar, randevular ve ödemeler">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca paketini ve randevularını görürsün.</Sub></Card> : <PackageView athleteId={profile.id} />}
    </Screen>
  );
}
