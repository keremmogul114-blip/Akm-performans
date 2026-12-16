// CMJ kamera ölçümü: şimdilik web (telefon tarayıcısı / ana ekrana eklenmiş uygulama) sürümünde. Burada yalnız bilgi.
import { Sub } from '@/components/ui';

export type CmjResult = { height_cm: number; flight_ms: number; fps: number };

export function CmjCamera(_: { onResult: (r: CmjResult) => Promise<void> | void; busy?: boolean }) {
  return <Sub style={{ fontSize: 14 }}>Kamera ile ölçüm şimdilik tarayıcı sürümünde. Sonucu aşağıdan elle girebilirsin.</Sub>;
}
