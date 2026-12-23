// Sporcu: Tanita vücut analizi; kendi raporunu yükler ve sonuçlarını görür
import { useState } from 'react';

import { BodyCompCard } from '@/components/BodyCompCard';
import { BodySelfUpload } from '@/components/BodySelfUpload';
import { Card, Screen, Sub } from '@/components/ui';
import { hideTanita, useLtadOf } from '@/data/ltad';
import { useStore } from '@/data/store';

export default function Vucut() {
  const { demo, profile } = useStore();
  const li = useLtadOf(demo ? null : profile);
  const off = hideTanita(li);
  const [ver, setVer] = useState(0);
  return (
    <Screen title="Vücut analizim" sub="Tanita ölçümlerin: kilo, yağ, kas, su ve daha fazlası">
      {demo || !profile ? <Card><Sub style={{ fontSize: 14 }}>Giriş yapınca ölçümlerini burada görürsün.</Sub></Card> : (
        <>
          {off ? <Card><Sub style={{ fontSize: 14, lineHeight: 20 }}>Temel Eğitim döneminde Tanita ölçümü yüklenmez. Boy ve büyüme ölçümünü antrenörün yapar.</Sub></Card> : !li ? null : <BodySelfUpload athleteId={profile.id} onSaved={() => setVer((v) => v + 1)} />}
          <BodyCompCard key={ver} athleteId={profile.id} title="Son ölçümüm" />
        </>
      )}
      {off ? null : <Sub>Raporunu kendin yükleyebilirsin; antrenörün de girebilir. Yeşil değişim hedefe doğru, kırmızı tersine gidiyor demek. En doğru sonuç için ölçümü hep aynı saatte, aç karnına ve antrenmandan önce yap.</Sub>}
    </Screen>
  );
}
