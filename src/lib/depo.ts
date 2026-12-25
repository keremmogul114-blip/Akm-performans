// Cihaz hafızası. Test sürümünün kayıtları canlı sürümünkilerle karışmasın diye anahtarlar ortama göre adlandırılır (ortam.ts).
import AsyncStorage from '@react-native-async-storage/async-storage';

import { ad } from '@/lib/ortam';

const depo = {
  getItem: (k: string) => AsyncStorage.getItem(ad(k)),
  setItem: (k: string, v: string) => AsyncStorage.setItem(ad(k), v),
  removeItem: (k: string) => AsyncStorage.removeItem(ad(k)),
};
export default depo;
