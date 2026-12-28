// Veli hesabına bağlı sporcu yokken bütün veli sayfalarında çıkan kart: durum, neden ve tek düğme
import { router } from 'expo-router';

import { EmptyState } from '@/components/kit';
import { Btn, Card } from '@/components/ui';

export const NoChild = () => (
  <Card>
    <EmptyState title="Henüz bağlı sporcu yok" text="Çocuğunuzdan ya da antrenörden aldığınız davet kodunu girince bilgileri burada görünür."
      action={<Btn title="Kod gir" onPress={() => router.push('/veli-hesap')} />} />
  </Card>
);
