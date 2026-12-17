// Antrenör çalışma alanı: Takım ya da Bireysel. Menü buna göre süzülür; seçim cihazda saklanır.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export type Mode = 'takim' | 'bireysel';
export const MODES: { k: Mode; l: string }[] = [{ k: 'takim', l: 'Takım' }, { k: 'bireysel', l: 'Bireysel' }];
const KEY = 'akm-mode';

let cur: Mode = 'takim';
const subs = new Set<(m: Mode) => void>();
AsyncStorage.getItem(KEY).then((v) => { if (v === 'takim' || v === 'bireysel') setMode(v); }).catch(() => {});

export function setMode(m: Mode) {
  if (m === cur) return;
  cur = m; subs.forEach((f) => f(m));
  AsyncStorage.setItem(KEY, m).catch(() => {});
}

export function useMode() {
  const [m, set] = useState(cur);
  useEffect(() => { subs.add(set); set(cur); return () => { subs.delete(set); }; }, []);
  return [m, setMode] as const;
}
