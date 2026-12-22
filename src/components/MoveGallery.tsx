// Hareket animasyonları galerisi (yalnız antrenör): tekniği kontrol etmek için. Aynı anda tek animasyon oynar.
import { useState } from 'react';
import { View } from 'react-native';

import { MoveAvatar } from '@/components/MoveAvatar';
import { Btn, Card, Chip, H2, Row, Sub } from '@/components/ui';
import { MOVES } from '@/data/moves';

export function MoveGallery() {
  const names = Object.keys(MOVES);
  const [i, setI] = useState<number | null>(null);
  const go = (d: number) => setI((x) => ((x ?? 0) + d + names.length) % names.length);
  return (
    <Card>
      <H2>Hareket animasyonları · {names.length}</H2>
      <Sub>Tekniği kontrol et. Onay verene kadar sporcular görmez.</Sub>
      {i == null ? <Btn title="Animasyonları aç" kind="ghost" onPress={() => setI(0)} /> : (
        <>
          <Sub style={{ fontSize: 15 }}>{i + 1}/{names.length} · {names[i]}</Sub>
          <MoveAvatar key={names[i]} name={names[i]} height={280} />
          <Row><Btn title="← Önceki" kind="ghost" style={{ flex: 1 }} onPress={() => go(-1)} /><Btn title="Sonraki →" style={{ flex: 1 }} onPress={() => go(1)} /></Row>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {names.map((n, k) => <Chip key={n} text={n} on={k === i} onPress={() => setI(k)} />)}
          </View>
        </>
      )}
    </Card>
  );
}
