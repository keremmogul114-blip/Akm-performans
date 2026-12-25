// Uygulama durumu.
// Gerçek mod: giriş Supabase ile, veriler veritabanında.
// Örnek mod: hesap açmadan örnek verilerle gezinmek için; kayıtlar yalnızca bu cihazda kalır.
import AsyncStorage from '@/lib/depo';
import type { Session } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import { createContext, ReactNode, useCallback, useContext, useEffect, useState } from 'react';

import { ME } from '@/data/mock';
import { clearDataCache } from '@/lib/netcache';
import { settle, write } from '@/lib/offline';
import { ask } from '@/lib/sor';
import { Profile, supabase, trError } from '@/lib/supabase';

export type Role = 'sporcu' | 'antrenor' | 'veli';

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

export type SignUpInput = {
  email: string;
  password: string;
  full_name: string;
  team_group: string;
  team_name?: string;
  position: string;
  birth_year: string;
  sex: 'E' | 'K';
  kvkk_consent: boolean;
  parent_consent: boolean;
  role?: 'veli';
};

type Local = { demoRole: Role | null; wellness: Wellness[]; clubLogs: ClubLog[]; done: Record<string, boolean> };

type Ctx = {
  refreshProfile: () => Promise<void>;
  setAvatarPath: (path: string | null) => void;
  ready: boolean;
  demo: boolean;
  signedIn: boolean;
  profileError: string;
  role: Role | null;
  profile: Profile | null;
  wellness: Wellness[];
  clubLogs: ClubLog[];
  done: Record<string, boolean>;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (v: SignUpInput) => Promise<string | null>;
  startDemo: (r: Role) => void;
  /** false: kullanıcı bekleyen kayıtları görünce vazgeçti */
  signOut: () => Promise<boolean>;
  addWellness: (w: Wellness) => Promise<string | null>;
  addClubLog: (c: ClubLog) => Promise<string | null>;
  toggleDone: (id: string) => void;
};

const KEY = 'akm-state-v2';
const initial: Local = { demoRole: null, wellness: [], clubLogs: [], done: { fs: true, ht: true } };
const StoreCtx = createContext<Ctx | null>(null);

export const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const DEMO_PROFILE: Profile = {
  id: 'demo', role: 'sporcu', athlete_no: ME.no, full_name: ME.name, team_group: ME.group, position: ME.position, birth_year: 2009, sex: 'E',
};

export function StoreProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<Local>(initial);
  const [loaded, setLoaded] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileTried, setProfileTried] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [remoteWellness, setRemoteWellness] = useState<Wellness[]>([]);
  const [remoteLogs, setRemoteLogs] = useState<ClubLog[]>([]);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => { if (raw) setLocal({ ...initial, ...JSON.parse(raw) }); })
      .catch(() => {})
      .finally(() => setLoaded(true));
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(KEY, JSON.stringify(local)).catch(() => {});
  }, [local, loaded]);

  const loadMine = useCallback(async (uid: string) => {
    const { data: p, error: pe } = await supabase.from('profiles').select('*').eq('id', uid).single();
    setProfile((p as Profile) ?? null);
    setProfileError(pe ? trError(pe.message) : '');
    setProfileTried(true);
    const { data: w } = await supabase.from('wellness').select('*').eq('athlete_id', uid).order('day', { ascending: false }).limit(30);
    setRemoteWellness((w ?? []).map((r) => ({
      date: r.day, sleep: r.sleep, energy: r.energy, soreness: r.soreness, stress: r.stress, mood: r.mood,
      hours: r.sleep_hours == null ? '' : String(r.sleep_hours).replace('.', ','), rpe: r.prev_rpe == null ? '' : String(r.prev_rpe),
    })));
    const { data: c } = await supabase.from('club_logs').select('*').eq('athlete_id', uid).order('created_at', { ascending: false }).limit(20);
    setRemoteLogs((c ?? []).map((r) => ({
      date: r.day, type: r.kind, minutes: r.minutes, rpe: r.rpe, feel: r.feel, content: r.content ?? [], pain: r.pain, note: r.note ?? '',
    })));
  }, []);

  useEffect(() => {
    if (session?.user) loadMine(session.user.id);
    else { setProfile(null); setProfileTried(false); setProfileError(''); setRemoteWellness([]); setRemoteLogs([]); }
  }, [session, loadMine]);

  const demo = !session && !!local.demoRole;
  const role: Role | null = session ? (profile?.role ?? null) : local.demoRole;
  const ready = loaded && authReady && (!session || profileTried);

  const value: Ctx = {
    refreshProfile: async () => { if (session?.user) await loadMine(session.user.id); },
    setAvatarPath: (path) => setProfile((p) => (p ? { ...p, avatar_path: path } : p)),
    ready,
    demo,
    signedIn: !!session,
    profileError,
    role,
    profile: session ? profile : demo ? (local.demoRole === 'sporcu' ? DEMO_PROFILE : { ...DEMO_PROFILE, role: 'antrenor', full_name: 'Kerem M.', athlete_no: null }) : null,
    wellness: session ? remoteWellness : local.wellness,
    clubLogs: session ? remoteLogs : local.clubLogs,
    done: local.done,

    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) return trError(error.message);
      setLocal((p) => ({ ...p, demoRole: null }));
      return null;
    },

    signUp: async (v) => {
      const { data, error } = await supabase.auth.signUp({
        email: v.email.trim(),
        password: v.password,
        options: {
          // Web'de onay bağlantısı uygulamanın kendi adresine dönsün (Supabase'de izinli adres olmalı).
          emailRedirectTo: Platform.OS === 'web' && typeof location !== 'undefined' ? new URL('.', location.href).href : undefined,
          data: {
            full_name: v.full_name.trim(), team_group: v.team_group, team_name: (v.team_name ?? '').trim() || null, position: v.position.trim(), birth_year: v.birth_year,
            sex: v.sex, kvkk_consent: v.kvkk_consent, parent_consent: v.parent_consent, ...(v.role ? { role: v.role } : {}),
          },
        },
      });
      if (error) return trError(error.message);
      if (!data.session) return 'ONAY'; // e-posta onayı bekleniyor
      return null;
    },

    startDemo: (r) => setLocal((p) => ({ ...p, demoRole: r })),

    signOut: async () => {
      const left = session ? await settle() : 0;
      if (left && !(await ask(`${left} kayıt henüz gönderilmedi. Çıkarsan bu cihazda saklanır ve yalnız aynı hesapla yeniden girince gönderilir. Tarayıcı verilerini silersen kaybolur. Yine de çıkılsın mı?`))) return false;
      setLocal((p) => ({ ...p, demoRole: null }));
      if (session) await supabase.auth.signOut();
      await clearDataCache(); // bu cihazda saklanan veriler başka hesaba görünmesin
      return true;
    },

    addWellness: async (w) => {
      if (!session) {
        setLocal((p) => ({ ...p, wellness: [w, ...p.wellness.filter((x) => x.date !== w.date)] }));
        return null;
      }
      const { error } = await write('wellness', 'upsert', [{
        athlete_id: session.user.id, day: w.date, sleep: w.sleep, energy: w.energy, soreness: w.soreness, stress: w.stress, mood: w.mood,
        sleep_hours: w.hours ? Number(w.hours.replace(',', '.')) : null, prev_rpe: w.rpe ? Number(w.rpe) : null,
      }], { onConflict: 'athlete_id,day', label: 'Günlük durum' });
      if (error) return trError(error.message);
      setRemoteWellness((p) => [w, ...p.filter((x) => x.date !== w.date)]);
      return null;
    },

    addClubLog: async (c) => {
      if (!session) {
        setLocal((p) => ({ ...p, clubLogs: [c, ...p.clubLogs] }));
        return null;
      }
      const { error } = await supabase.from('club_logs').insert({
        athlete_id: session.user.id, day: c.date, kind: c.type, minutes: c.minutes, rpe: c.rpe, feel: c.feel,
        content: c.content, pain: c.pain, note: c.note || null,
      });
      if (error) return trError(error.message);
      setRemoteLogs((p) => [c, ...p]);
      return null;
    },

    toggleDone: (id) => setLocal((p) => ({ ...p, done: { ...p.done, [id]: !p.done[id] } })),
  };
  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error('StoreProvider eksik');
  return c;
}
