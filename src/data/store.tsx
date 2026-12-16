// Uygulama durumu. Şimdilik cihazda saklanır (telefonda depolama, webde tarayıcı).
// Supabase bağlanınca kayıtlar veritabanına gidecek.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export type Role = 'sporcu' | 'antrenor';

export type Wellness = {
  date: string;
  sleep: number;
  energy: number;
  soreness: number;
  stress: number;
  mood: number;
  hours: string;
  rpe: string;
};

export type ClubLog = {
  date: string;
  type: 'Antrenman' | 'Maç' | 'Bireysel';
  minutes: number;
  rpe: number;
  feel: number;
  content: string[];
  pain: boolean;
  note: string;
};

type State = {
  role: Role | null;
  wellness: Wellness[];
  clubLogs: ClubLog[];
  done: Record<string, boolean>;
};

type Ctx = State & {
  ready: boolean;
  signIn: (r: Role) => void;
  signOut: () => void;
  addWellness: (w: Wellness) => void;
  addClubLog: (c: ClubLog) => void;
  toggleDone: (id: string) => void;
};

const KEY = 'akm-state-v1';
const initial: State = { role: null, wellness: [], clubLogs: [], done: { fs: true, ht: true } };
const StoreCtx = createContext<Ctx | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setS({ ...initial, ...JSON.parse(raw) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(s)).catch(() => {});
  }, [s, ready]);

  const value: Ctx = {
    ...s,
    ready,
    signIn: (role) => setS((p) => ({ ...p, role })),
    signOut: () => setS((p) => ({ ...p, role: null })),
    addWellness: (w) => setS((p) => ({ ...p, wellness: [w, ...p.wellness.filter((x) => x.date !== w.date)] })),
    addClubLog: (c) => setS((p) => ({ ...p, clubLogs: [c, ...p.clubLogs] })),
    toggleDone: (id) => setS((p) => ({ ...p, done: { ...p.done, [id]: !p.done[id] } })),
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider eksik');
  return c;
}

export const todayKey = () => new Date().toISOString().slice(0, 10);
