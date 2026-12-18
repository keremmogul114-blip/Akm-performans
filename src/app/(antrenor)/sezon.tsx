// Eski adres: yıllık plan artık Antrenman → Yıl sekmesinde.
import { Redirect } from 'expo-router';

export default function Sezon() {
  return <Redirect href="/antrenman?t=yil" />;
}
