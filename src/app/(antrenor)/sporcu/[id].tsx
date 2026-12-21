// Antrenör: tek sporcunun tüm kayıtları (durum, kulüp antrenmanı, yük, test, GPS, program).
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { EmptyState, Notice, QuickAction, TabRow } from '@/components/kit';
import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, H2, NormBadge, Pill, Row, Screen, Sub, useWide } from '@/components/ui';
import { Achievements } from '@/components/Achievements';
import { AthleteMatches } from '@/components/AthleteMatches';
import { BodyCompCard } from '@/components/BodyCompCard';
import { DevProfileView } from '@/components/DevProfile';
import { InjuryPanel } from '@/components/Injuries';
import { AnalysisCard, SkillGate, ThreePCard } from '@/components/ExosDecision';
import { HealthPanel } from '@/components/HealthPanel';
import { ProgressShare } from '@/components/ProgressShare';
import { ParentInvite } from '@/components/ParentInvite';
import { CmjStatus, CmjTrend } from '@/components/CmjPanel';
import { useCmj } from '@/data/fatigue';
import { loggedWeeks, useFitPlan } from '@/data/fitness';
import { gradeOf, useNorms } from '@/data/norms';
import { TEST_CATALOG } from '@/data/tests';
import { GROUPS } from '@/data/program';
import { pickAndUploadAvatar, removeAvatar } from '@/lib/avatar';
import { addDays, dateOf, today, trDate } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { C, dec, F, fmt } from '@/theme';

type W = { day: string; sleep: number; energy: number; soreness: number; stress: number; mood: number; sleep_hours: number | null; prev_rpe: number | null };
type L = { id: number; day: string; kind: string; minutes: number; rpe: number; feel: number; content: string[]; pain: boolean; note: string | null; load_au: number };
type T = { test_key: string; value: number; tested_on: string };
type G = { session_date: string; total_distance: number | null; hsr: number | null; sprint_distance: number | null; max_velocity: number | null; gps_documents: { session_kind: string; md_label: string | null } | null };
type PC = { program_id: number; day?: string; rpe: number | null; at: string; programs: { title: string; day: string | null } | null };

const TABS = [
  { k: 'genel', label: 'Genel bakış' }, { k: 'program', label: 'Programlar' }, { k: 'gunluk', label: 'Günlük' },
  { k: 'test', label: 'Testler' }, { k: 'analiz', label: 'Analiz ve gelişim' }, { k: 'mac', label: 'Maç ve GPS' },
  { k: 'vucut', label: 'Vücut analizi' }, { k: 'saglik', label: 'Sağlık ve durum' }, { k: 'rapor', label: 'Raporlar' },
] as const;
type TabKey = (typeof TABS)[number]['k'];

const short = (k: string) => trDate(k).slice(0, 5);
const wTone = (score: number) => (score >= 18 ? 'ok' : score >= 13 ? 'warn' : 'bad') as 'ok' | 'warn' | 'bad';
const cellBg = (v: number) => (v >= 4 ? C.greenLight : v === 3 ? C.white : v === 2 ? C.warnBg : C.badBg);

export default function SporcuDetay() {
  const { id, tab: tab0 } = useLocalSearchParams<{ id: string; tab?: string }>();
  const [tab, setTab] = useState<TabKey>(TABS.some((x) => x.k === tab0) ? (tab0 as TabKey) : 'genel');
  const wide = useWide();
  const [p, setP] = useState<Profile | null>(null);
  const [ws, setWs] = useState<W[]>([]);
  const [logs, setLogs] = useState<L[]>([]);
  const [tests, setTests] = useState<T[]>([]);
  const [gps, setGps] = useState<G[]>([]);
  const [pcs, setPcs] = useState<PC[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [groupMsg, setGroupMsg] = useState('');
  const norms = useNorms();

  useEffect(() => {
    if (!id) return;
    (async () => {
      const from28 = addDays(today(), -27);
      const [a, b, c, d, e, f] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', id).maybeSingle(),
        supabase.from('wellness').select('day, sleep, energy, soreness, stress, mood, sleep_hours, prev_rpe').eq('athlete_id', id).order('day', { ascending: false }).limit(28),
        supabase.from('club_logs').select('id, day, kind, minutes, rpe, feel, content, pain, note, load_au').eq('athlete_id', id).gte('day', from28).order('day', { ascending: false }),
        supabase.from('test_results').select('test_key, value, tested_on').eq('athlete_id', id).order('tested_on', { ascending: false }),
        supabase.from('gps_data').select('session_date, total_distance, hsr, sprint_distance, max_velocity, gps_documents(session_kind, md_label)').eq('athlete_id', id).order('session_date', { ascending: false }).limit(6),
        supabase.from('program_complete').select('program_id, day, rpe, at, programs(title, day)').eq('athlete_id', id).order('at', { ascending: false }).limit(10),
      ]);
      if (a.error || !a.data) { setErr('Sporcu bulunamadı.'); setLoading(false); return; }
      setP(a.data as Profile); setWs((b.data as W[]) ?? []); setLogs((c.data as L[]) ?? []); setTests((d.data as T[]) ?? []);
      setGps((e.data as unknown as G[]) ?? []); setPcs((f.data as unknown as PC[]) ?? []); setLoading(false);
    })();
  }, [id]);

  const [photoBusy, setPhotoBusy] = useState(false);
  const pickPhoto = async () => {
    if (!p) return;
    setGroupMsg(''); setPhotoBusy(true);
    const r = await pickAndUploadAvatar(p.id, p.avatar_path);
    setPhotoBusy(false);
    if (!r) return;
    if ('error' in r) return setGroupMsg(r.error);
    setP({ ...p, avatar_path: r.path }); setGroupMsg('Fotoğraf güncellendi.');
  };
  const dropPhoto = async () => {
    if (!p?.avatar_path) return;
    const e = await removeAvatar(p.id, p.avatar_path);
    if (e) return setGroupMsg(e);
    setP({ ...p, avatar_path: null }); setGroupMsg('Fotoğraf kaldırıldı.');
  };

  const setGroup = async (g: string) => {
    if (!p || g === p.team_group) return;
    const { error } = await supabase.from('profiles').update({ team_group: g }).eq('id', p.id);
    if (error) return setGroupMsg('Grup değiştirilemedi.');
    setP({ ...p, team_group: g }); setGroupMsg(`Grup ${g} olarak değişti.`);
  };

  const saveTeam = async (raw: string) => {
    const q = raw.trim().slice(0, 60) || null;
    if (!p || q === (p.team_name ?? null)) return;
    const { error } = await supabase.from('profiles').update({ team_name: q }).eq('id', p.id);
    if (error) return setGroupMsg('Takım adı kaydedilemedi.');
    setP({ ...p, team_name: q }); setGroupMsg(q ? `Takımı: ${q}` : 'Takım adı silindi.');
  };

  const back = (
    <Pressable accessibilityRole="button" accessibilityLabel="Sporcu listesine dön" onPress={() => (router.canGoBack() ? router.back() : router.replace('/sporcular'))}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="back" size={20} />
    </Pressable>
  );

  if (loading) return <Screen title="Sporcu" back={back}><ActivityIndicator color={C.green} /></Screen>;
  if (err || !p) return <Screen title="Sporcu" back={back}><Card><Sub style={{ fontSize: 14 }}>{err || 'Sporcu bulunamadı.'}</Sub></Card></Screen>;

  // Yük: kulüp antrenmanı dakika × RPE
  const t = today();
  const load7 = logs.filter((l) => l.day > addDays(t, -7)).reduce((s, l) => s + l.load_au, 0);
  const load28 = logs.reduce((s, l) => s + l.load_au, 0);
  const chronic = load28 / 4;
  const acwr = chronic > 0 ? load7 / chronic : null;
  const w7 = ws.filter((w) => w.day > addDays(t, -7));
  const wAvg = w7.length ? w7.reduce((s, w) => s + w.sleep + w.energy + w.soreness + w.stress + w.mood, 0) / w7.length : null;
  const pains = logs.filter((l) => l.pain);
  const age = p.birth_year ? dateOf(t).getFullYear() - p.birth_year : null;

  // Her testin son ve bir önceki değeri
  const testRows = TEST_CATALOG.map((c) => {
    const vals = tests.filter((x) => x.test_key === c.key);
    return { c, last: vals[0], prev: vals[1] };
  }).filter((r) => r.last);

  const sub = [`No ${p.athlete_no ?? '—'}`, p.team_group, p.team_name, p.position, age ? `${age} yaş` : null, p.sex === 'K' ? 'Kadın' : p.sex === 'E' ? 'Erkek' : null].filter(Boolean).join(' · ');
  const pick = (k: TabKey) => { setTab(k); router.setParams({ tab: k }); };

  return (
    <Screen title={p.full_name || 'Sporcu'} sub={sub} back={back} maxWidth={1000}>
      <TabRow items={TABS} current={tab} onPick={pick} />

      {tab === 'genel' && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Stat l="Son 7 gün yük" v={`${fmt(load7)} AU`} />
            <Stat l="Yük oranı (7 / 28 gün)" v={acwr == null ? '—' : dec(acwr, 2)} tone={acwr == null ? undefined : acwr > 1.5 ? 'bad' : acwr < 0.8 ? 'warn' : 'ok'} />
            <Stat l="7 gün ort. durum" v={wAvg == null ? '—' : `${dec(wAvg, 1)} / 25`} tone={wAvg == null ? undefined : wTone(wAvg)} />
            <Stat l="Ağrı bildirimi (28 gün)" v={String(pains.length)} tone={pains.length ? 'bad' : 'ok'} />
          </View>
          <Sub>Yük = kulüp antrenmanı süresi × zorluk (RPE). Yük oranı 0,8–1,3 arası dengeli; 1,5 üstü ani artış.</Sub>
          {pains.length ? <Notice tone="warn" action={<Btn title="Günlüğe git" kind="ghost" onPress={() => pick('gunluk')} />}>Son 28 günde {pains.length} kulüp raporunda ağrı bildirildi.</Notice> : null}
          {!p.birth_year || !p.sex ? <Notice tone="info">Doğum yılı ya da cinsiyet eksik: norm karşılaştırması yapılamaz.</Notice> : null}

          <Card>
            <H2>Hızlı işlemler</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <QuickAction icon="plus" label="Salon programı oluştur" onPress={() => router.push({ pathname: '/program-olustur', params: { a: p.id } })} />
              <QuickAction icon="table" label="Test sonucu gir" onPress={() => router.push({ pathname: '/test-girisi', params: { a: p.id } })} />
              <QuickAction icon="heart" label="Tanita ölçümü ekle" onPress={() => router.push({ pathname: '/tanita', params: { a: p.id } })} />
              <QuickAction icon="chat" label="Mesaj yaz" onPress={() => router.push({ pathname: '/gelen-kutusu', params: { a: p.id } })} />
            </View>
          </Card>

          <Card>
            <Row style={{ gap: 14 }}>
              <Avatar path={p.avatar_path} name={p.full_name} size={64} />
              <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Pressable accessibilityRole="button" onPress={pickPhoto} disabled={photoBusy} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, borderWidth: 1, borderColor: C.border, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{photoBusy ? 'Yükleniyor…' : p.avatar_path ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'}</Text>
                </Pressable>
                {p.avatar_path ? (
                  <Pressable accessibilityRole="button" onPress={dropPhoto} style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Kaldır</Text>
                  </Pressable>
                ) : null}
              </View>
            </Row>
            <H2>Grup</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {GROUPS.map((g) => <Chip key={g} text={g} on={p.team_group === g} onPress={() => setGroup(g)} />)}
            </View>
            <TeamField value={p.team_name ?? ''} onSave={saveTeam} />
            {groupMsg ? <Sub>{groupMsg}</Sub> : null}
          </Card>

          <ResetPassword id={p.id} name={p.full_name} />
          <ParentInvite athleteId={p.id} coach />
        </>
      )}

      {tab === 'program' && (
        <>
          <PlanSummary athleteId={p.id} />
          <Card>
            <H2>Tamamladığı programlar</H2>
            {pcs.length === 0 ? <Sub style={{ fontSize: 14 }}>Henüz tamamlanan program yok.</Sub> : pcs.map((c) => (
              <Row key={c.program_id} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, flex: 1 }} numberOfLines={1}>{c.programs ? `${short(c.programs.day ?? c.day ?? c.at.slice(0, 10))} · ${c.programs.title}` : 'Program'}</Text>
                <Sub>{c.rpe ? `zorluk ${c.rpe}/10` : ''}</Sub>
              </Row>
            ))}
          </Card>
        </>
      )}

      {tab === 'gunluk' && (
        <>
          <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
            <Row style={{ justifyContent: 'space-between', padding: 16 }}><H2>Günlük durum</H2><Sub>Son {Math.min(ws.length, 14)} giriş · 5 en iyi</Sub></Row>
            {ws.length === 0 ? <Sub style={{ paddingHorizontal: 16, paddingBottom: 16, fontSize: 14 }}>Henüz durum girişi yok.</Sub> : (
              <ScrollView horizontal>
                <View style={{ minWidth: '100%' }}>
                  <View style={{ flexDirection: 'row', backgroundColor: C.bg, paddingVertical: 8, paddingHorizontal: 12 }}>
                    {[['Tarih', 64], ['Uyku', 52], ['Enerji', 56], ['Kas', 48], ['Stres', 52], ['Mod', 48], ['Toplam', 64], ['Uyku sa', 64], ['Önceki RPE', 84]].map(([h, w]) => (
                      <Text key={h} style={{ width: w as number, fontFamily: F.b, fontSize: 12, color: C.text3 }}>{h}</Text>
                    ))}
                  </View>
                  {ws.slice(0, 14).map((w) => {
                    const sc = w.sleep + w.energy + w.soreness + w.stress + w.mood;
                    return (
                      <View key={w.day} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderTopWidth: 1, borderColor: C.border3 }}>
                        <Text style={{ width: 64, fontFamily: F.s, fontSize: 13 }}>{short(w.day)}</Text>
                        {[[w.sleep, 52], [w.energy, 56], [w.soreness, 48], [w.stress, 52], [w.mood, 48]].map(([v, wd], i) => (
                          <View key={i} style={{ width: wd, paddingRight: 8 }}>
                            <Text style={{ fontFamily: F.b, fontSize: 13, textAlign: 'center', backgroundColor: cellBg(v), borderRadius: 6, paddingVertical: 3 }}>{v}</Text>
                          </View>
                        ))}
                        <View style={{ width: 64 }}><Pill text={String(sc)} tone={wTone(sc)} /></View>
                        <Text style={{ width: 64, fontFamily: F.r, fontSize: 13 }}>{w.sleep_hours != null ? dec(w.sleep_hours, 1) : '—'}</Text>
                        <Text style={{ width: 84, fontFamily: F.r, fontSize: 13 }}>{w.prev_rpe ?? '—'}</Text>
                      </View>
                    );
                  })}
                </View>
              </ScrollView>
            )}
          </Card>
          <Card>
            <H2>Kulüp antrenmanı · 28 gün</H2>
            {logs.length === 0 ? <Sub style={{ fontSize: 14 }}>Kayıt yok.</Sub> : logs.slice(0, 12).map((l) => (
              <View key={l.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 2 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <Text style={{ fontFamily: F.b, fontSize: 14 }}>{short(l.day)} · {l.kind}</Text>
                  <Row style={{ gap: 6 }}>
                    {l.pain && <Pill text="Ağrı" tone="bad" />}
                    <Pill text={`${fmt(l.load_au)} AU`} tone="mute" />
                  </Row>
                </Row>
                <Sub>{l.minutes} dk · RPE {l.rpe} · his {l.feel}/5{l.content.length ? ` · ${l.content.join(', ')}` : ''}</Sub>
                {l.note ? <Text style={{ fontFamily: F.r, fontSize: 13, color: l.pain ? C.bad : C.text2 }}>{l.note}</Text> : null}
              </View>
            ))}
          </Card>
        </>
      )}

      {tab === 'test' && (
        <>
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>Testler · son değer</H2>
              <Btn title="Test gir" kind="ghost" onPress={() => router.push({ pathname: '/test-girisi', params: { a: p.id } })} style={{ minHeight: 44, paddingHorizontal: 14 }} />
            </Row>
            {testRows.length === 0 ? <Sub style={{ fontSize: 14 }}>Test sonucu yok.</Sub> : testRows.map(({ c, last, prev }) => {
              const diff = prev ? last!.value - prev.value : null;
              const better = diff == null || diff === 0 ? null : c.lowBetter ? diff < 0 : diff > 0;
              return (
                <Row key={c.key} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.s, fontSize: 14 }}>{c.name}</Text>
                    <Sub>{c.cat} · {trDate(last!.tested_on)}</Sub>
                  </View>
                  <Text style={{ fontFamily: F.b, fontSize: 15 }}>{dec(last!.value, c.dp)} {c.unit}</Text>
                  {(() => { const g = gradeOf(norms, c.key, Number(last!.value), p.sex, p.birth_year ? Number(last!.tested_on.slice(0, 4)) - p.birth_year : null); return g ? <NormBadge norm={g} /> : null; })()}
                  {better != null && <Text style={{ fontFamily: F.b, fontSize: 13, color: better ? C.green : C.bad, width: 64, textAlign: 'right' }}>{diff! > 0 ? '+' : ''}{dec(diff!, c.dp)}</Text>}
                </Row>
              );
            })}
          </Card>
          <CmjCard id={p.id} />
        </>
      )}

      {tab === 'analiz' && (
        <>
          <AnalysisCard athleteId={p.id} tests={testRows.slice(0, 6).map(({ c, last }) => `${c.name} ${String(last!.value).replace('.', ',')} ${c.unit}`).join(' · ')} />
          <ThreePCard athleteId={p.id} />
          <SkillGate athleteId={p.id} />
          <DevProfileView athleteId={p.id} coach />
          <Achievements athleteId={p.id} compact />
        </>
      )}

      {tab === 'mac' && (
        <>
          <AthleteMatches athleteId={p.id} name={p.full_name} />
          <Card>
            <H2>GPS · son seanslar</H2>
            {gps.length === 0 ? <Sub style={{ fontSize: 14 }}>GPS verisi yok.</Sub> : gps.map((g, k) => (
              <View key={k} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 2 }}>
                <Text style={{ fontFamily: F.b, fontSize: 14 }}>{short(g.session_date)} · {[g.gps_documents?.session_kind, g.gps_documents?.md_label].filter(Boolean).join(' · ')}</Text>
                <Sub>
                  {[g.total_distance != null ? `${fmt(Math.round(g.total_distance))} m` : null, g.hsr != null ? `HSR ${fmt(Math.round(g.hsr))} m` : null,
                    g.sprint_distance != null ? `Sprint ${fmt(Math.round(g.sprint_distance))} m` : null, g.max_velocity != null ? `Maks ${dec(g.max_velocity, 1)} km/sa` : null].filter(Boolean).join(' · ') || 'Değer yok'}
                </Sub>
              </View>
            ))}
          </Card>
        </>
      )}

      {tab === 'vucut' && (
        <>
          <BodyCompCard athleteId={p.id} coach />
          <Btn title="Tanita ölçümü ekle / dosya aktar" kind="ghost" onPress={() => router.push({ pathname: '/tanita', params: { a: p.id } })} />
        </>
      )}

      {tab === 'saglik' && (
        <>
          <InjuryPanel athleteId={p.id} coach />
          {p.team_group === 'Sedanter' && <HealthPanel athleteId={p.id} mode="coach" />}
        </>
      )}

      {tab === 'rapor' && (
        <>
          <Card>
            <H2>Raporlar</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <QuickAction icon="file" label="Ölçüm raporu (yazdır / PDF)" onPress={() => router.push(`/rapor/${p.id}`)} />
              <QuickAction icon="calendar" label="Aylık gelişim raporu" onPress={() => router.push(`/aylik/${p.id}`)} />
              <QuickAction icon="chart" label="Takip (yük, katılım)" onPress={() => router.push({ pathname: '/takip', params: { a: p.id } })} />
            </View>
          </Card>
          <ProgressShare athleteId={p.id} name={p.full_name} group={p.team_group} />
        </>
      )}
    </Screen>
  );
}

// Aktif salon programının özeti: başlık, hafta, gün ve hareket sayısı, sporcunun girdiği hafta sayısı
function PlanSummary({ athleteId }: { athleteId: string }) {
  const { plan, logs } = useFitPlan(athleteId);
  const open = () => router.push({ pathname: '/program-olustur', params: { a: athleteId } });
  if (plan === undefined) return <Card><ActivityIndicator color={C.green} /></Card>;
  if (!plan) return <Card><H2>Salon programı</H2><EmptyState text="Aktif salon programı yok." action={<Btn title="Program oluştur" onPress={open} />} /></Card>;
  const items = plan.days.reduce((s, d) => s + d.items.length, 0);
  const weeks = loggedWeeks(plan, logs);
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>{plan.title}</H2>
        <Btn title="Düzenle" kind="ghost" onPress={open} style={{ minHeight: 44, paddingHorizontal: 14 }} />
      </Row>
      <Sub>{plan.weeks} hafta · {plan.days.length} gün · {items} hareket · güncelleme {trDate(plan.updated_at.slice(0, 10))}</Sub>
      <Sub>{weeks.length ? `Sporcu ${weeks.length} haftaya sonuç girdi (son: ${weeks[weeks.length - 1]}. hafta).` : 'Sporcu henüz sonuç girmedi.'}</Sub>
      {(() => { const n = [...logs.values()].filter((l) => l.plan_id === plan.id && l.done).length; return n ? <Sub>“Tamamlandı” işaretli hareket: {n}</Sub> : null; })()}
      {plan.days.map((d, i) => (
        <View key={i} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 2 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14 }}>{d.name || `${i + 1}. gün`}</Text>
          <Sub>{d.items.map((it) => it.exercise).join(' · ') || 'Hareket yok'}</Sub>
        </View>
      ))}
    </Card>
  );
}

function Stat({ l, v, tone }: { l: string; v: string; tone?: 'ok' | 'warn' | 'bad' }) {
  const color = tone === 'bad' ? C.bad : tone === 'warn' ? C.warn : tone === 'ok' ? C.greenDark : C.text;
  return (
    <Card style={{ flexGrow: 1, flexBasis: 150, gap: 2, padding: 14 }}>
      <Text style={{ fontFamily: F.h, fontSize: 20, color }}>{v}</Text>
      <Sub>{l}</Sub>
    </Card>
  );
}

// Şifresini unutan sporcuya geçici şifre verilir; sporcu girince Hesabım'dan değiştirir.
const tempPassword = () => {
  const L = 'ABCDEFGHJKLMNPRSTUVYZ';
  const pick = (k: string, n: number) => Array.from({ length: n }, () => k[Math.floor(Math.random() * k.length)]).join('');
  return `AKM${pick('23456789', 4)}${pick(L, 2)}`;
};

function ResetPassword({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [pw, setPw] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setMsg(null);
    if (pw.trim().length < 6) return setMsg({ ok: false, t: 'Şifre en az 6 karakter olmalı.' });
    setBusy(true);
    const { error } = await supabase.rpc('coach_set_password', { target: id, new_password: pw.trim() });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: 'Şifre değiştirilemedi. 0006 dosyasının çalıştırıldığından emin ol.' });
    setMsg({ ok: true, t: `Yeni şifre: ${pw.trim()} — ${name.split(' ')[0]} bu şifreyle girip Hesabım'dan kendi şifresini belirlesin.` });
    setOpen(false);
  };
  return (
    <Card>
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Şifre</H2>
        {!open && (
          <Pressable accessibilityRole="button" onPress={() => { setPw(tempPassword()); setMsg(null); setOpen(true); }} hitSlop={6} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>Şifreyi sıfırla</Text>
          </Pressable>
        )}
      </Row>
      {!open && !msg && <Sub>Sporcu şifresini unutursa buradan geçici şifre verirsin.</Sub>}
      {open && (
        <>
          <Field label="Geçici şifre" value={pw} onChangeText={setPw} autoCapitalize="characters" autoCorrect={false} />
          <Row>
            <Btn title={busy ? 'Kaydediliyor…' : 'Şifreyi ayarla'} onPress={save} disabled={busy} style={{ flex: 1 }} />
            <Btn title="Vazgeç" kind="ghost" onPress={() => setOpen(false)} style={{ flex: 1 }} />
          </Row>
        </>
      )}
      {msg ? <Text selectable style={{ fontFamily: F.s, fontSize: 14, lineHeight: 20, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
    </Card>
  );
}

// CMJ yorgunluk özeti
function CmjCard({ id }: { id: string }) {
  const { days } = useCmj(id);
  const last = days.at(-1);
  return (
    <Card style={{ gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Yorgunluk (CMJ)</H2>
        <Btn title="Ölç" kind="ghost" onPress={() => router.push({ pathname: '/cmj', params: { a: id } })} style={{ minHeight: 36, paddingHorizontal: 14 }} />
      </Row>
      {last ? <><Sub>{trDate(last.day)} · {last.tries} deneme</Sub><CmjStatus d={last} /><CmjTrend days={days} /></> : <Sub style={{ fontSize: 14 }}>Henüz CMJ ölçümü yok.</Sub>}
    </Card>
  );
}

// Sporcunun takımı: serbest metin, alandan çıkınca ya da Enter'a basınca kaydedilir
function TeamField({ value, onSave }: { value: string; onSave: (v: string) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <Field label="Takımı" value={v} onChangeText={(t) => setV(t.slice(0, 60))} placeholder="ör. Körfezspor U17" boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: 'auto' }}
      onBlur={() => onSave(v)} onSubmitEditing={() => onSave(v)} returnKeyType="done" />
  );
}
