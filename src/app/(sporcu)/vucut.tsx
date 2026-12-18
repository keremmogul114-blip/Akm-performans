// Sporcu: Tanita vücut analizi sonuçları (salt okunur)
import { BodyCompCard } from '@/components/BodyCompCard';
import { Card, Screen, Sub } from '@/components/ui';
import { useStore } from '@/data/store';

export default function Vucut() {
  const { demo, profile } = useStore();
  return (
    <Screen title="Vücut analizim" sub="Tanita ölçümlerin: kilo, yağ, kas, su ve daha fazlası">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca ölçümlerini burada görürsün.</Sub></Card> : <BodyCompCard athleteId={profile.id} title="Son ölçümüm" />}
      <Sub>Ölçümleri antrenörün girer. Yeşil değişim hedefe doğru, kırmızı tersine gidiyor demek. En doğru sonuç için ölçümü hep aynı saatte, aç karnına ve antrenmandan önce yap.</Sub>
    </Screen>
  );
}
