// Antrenör: tek sporcunun tüm kayıtları (durum, kulüp antrenmanı, yük, test, GPS, program).
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { EmptyState, Fold, HScroll, ListRow, Notice, QuickAction, stick, TabRow } from '@/components/kit';
import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, H2, NormBadge, Pill, Row, Screen, Segmented, Sub } from '@/components/ui';
import { Achievements } from '@/components/Achievements';
import { AthleteAlerts } from '@/components/AthleteAlerts';
import { ExcelCard } from '@/components/ExcelCard';
import { LineChart, Pt } from '@/components/LineChart';
import { PackageView } from '@/components/PackageView';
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
import { currentWeek, dayVolume, FitLog, FitPlan, itemDone, logKey, loggedWeeks, useFitPlan } from '@/data/fitness';
import { apptTime, localDay, pkgState, tl, useClients } from '@/data/clients';
import { useBodyComp } from '@/data/bodycomp';
import { acwr, acwrBand, loadRaw, NEDEN, Raw } from '@/data/tracking';
import { arasi, ORAN_GUN, topla } from '@/data/yuk';
import { diffOf, FIELDS } from '@/lib/parseTanita';
import { gradeOf, useNorms } from '@/data/norms';
import { TEST_CATALOG } from '@/data/tests';
import { GROUPS } from '@/data/program';
import { pickAndUploadAvatar, removeAvatar } from '@/lib/avatar';
import { addDays, dateOf, today, trDate } from '@/lib/dates';
import { write } from '@/lib/offline';
import { Profile, supabase } from '@/lib/supabase';
import { C, dec, F, fmt, num2 } from '@/theme';

type W = { day: string; sleep: number; energy: number; soreness: number; stress: number; mood: number; sleep_hours: number | null; prev_rpe: number | null };
type L = { id: number; day: string; kind: string; minutes: number; rpe: number; feel: number; content: string[]; pain: boolean; note: string | null; load_au: number };
type T = { test_key: string; value: number; tested_on: string };
type G = { session_date: string; total_distance: number | null; hsr: number | null; sprint_distance: number | null; max_velocity: number | null; gps_documents: { session_kind: string; md_label: string | null } | null };
type PC = { program_id: number; day?: string; rpe: number | null; at: string; programs: { title: string; day: string | null } | null };

const TABS = [
  { k: 'ozet', label: 'Özet' }, { k: 'program', label: 'Program' }, { k: 'gunluk', label: 'Günlük & Yük' },
  { k: 'olcum', label: 'Ölçümler' }, { k: 'rapor', label: 'Rapor & Paket' },
] as const;
type TabKey = (typeof TABS)[number]['k'];
type Meas = 'test' | 'cmj' | 'tanita';
// Eski 9 sekmenin bağlantıları çalışmaya devam eder
const OLD: Record<string, TabKey> = { genel: 'ozet', saglik: 'ozet', analiz: 'program', mac: 'gunluk', test: 'olcum', vucut: 'olcum' };
const tabOf = (k?: string): TabKey => (TABS.some((x) => x.k === k) ? (k as TabKey) : (k && OLD[k]) || 'ozet');
const measOf = (tab?: string, alt?: string): Meas => (alt === 'cmj' || alt === 'tanita' ? alt : tab === 'vucut' ? 'tanita' : 'test');

const short = (k: string) => trDate(k).slice(0, 5);
const wTone = (score: number) => (score >= 18 ? 'ok' : score >= 13 ? 'warn' : 'bad') as 'ok' | 'warn' | 'bad';
const cellBg = (v: number) => (v >= 4 ? C.greenLight : v === 3 ? C.white : v === 2 ? C.warnBg : C.badBg);

export default function SporcuDetay() {
  const { id, tab: tab0, alt } = useLocalSearchParams<{ id: string; tab?: string; alt?: string }>();
  const [tab, setTab] = useState<TabKey>(tabOf(tab0));
  const [meas, setMeas] = useState<Meas>(measOf(tab0, alt));
  const [raw, setRaw] = useState<Raw | null>(null);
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
      setRaw(await loadRaw([id], addDays(today(), -(TREND_DAYS - 1) - ORAN_GUN), today()).catch(() => null));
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

  // Yük: kulüp antrenmanı, maç ve AKM programı (dakika × RPE); Takip ekranıyla aynı hesap
  const t = today();
  const son7 = raw ? topla(arasi(raw.loads, addDays(t, -6), t)) : null;
  const oran = raw ? acwr(raw, p.id, t) : null, ac = oran?.ratio ?? null;
  const band = ac == null ? null : acwrBand(ac);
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

      {tab === 'ozet' && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            <Stat l="Son 7 gün yük" v={!son7 ? '…' : son7.n && son7.eksik === son7.n ? 'Bilgi eksik' : `${num2(son7.load)} AU`} s={son7?.eksik ? `${son7.eksik} seansın süresi ya da zorluğu eksik` : undefined} />
            <Stat l="Yük oranı (7 / 28 gün)" v={ac == null ? '—' : num2(ac)} s={oran?.ratio != null && oran.eksik ? `${oran.eksik} kaydın bilgisi eksik, kesin değil` : band?.text ?? (oran ? NEDEN[oran.neden] : undefined)} tone={band && !oran?.eksik ? ({ yogun: 'bad', artan: 'warn', dengeli: 'ok', dusuk: undefined } as const)[band.k] : undefined} />
            <Stat l="7 gün ort. durum" v={wAvg == null ? '—' : `${num2(wAvg)} / 25`} tone={wAvg == null ? undefined : wTone(wAvg)} />
            <Stat l="Ağrı bildirimi (28 gün)" v={String(pains.length)} tone={pains.length ? 'bad' : 'ok'} />
          </View>
          <Sub>Yük = süre × zorluk (RPE): bütün antrenmanlar. Eksikleri Takip ekranında tamamlayabilirsin.</Sub>
          <AthleteAlerts people={[{ id: p.id, name: p.full_name }]} />
          {pains.length ? <Notice tone="warn" action={<Btn title="Günlüğe git" kind="ghost" onPress={() => pick('gunluk')} />}>Son 28 günde {pains.length} kulüp raporunda ağrı bildirildi.</Notice> : null}
          {!p.birth_year || !p.sex ? <Notice tone="info">Doğum yılı ya da cinsiyet eksik: norm karşılaştırması yapılamaz.</Notice> : null}

          <Card>
            <H2>Hızlı işlemler</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <QuickAction compact icon="plus" label="Salon programı oluştur" onPress={() => router.push({ pathname: '/program-olustur', params: { a: p.id } })} />
              <QuickAction compact icon="table" label="Test sonucu gir" onPress={() => router.push({ pathname: '/test-girisi', params: { a: p.id } })} />
              <QuickAction compact icon="heart" label="Tanita ölçümü ekle" onPress={() => router.push({ pathname: '/tanita', params: { a: p.id } })} />
              <QuickAction compact icon="calendar" label="Antrenman günlüğü" onPress={() => router.push({ pathname: '/seans-planla', params: { a: p.id } })} />
              <QuickAction compact icon="wallet" label="Randevu ve paket" onPress={() => router.push({ pathname: '/danisanlar', params: { a: p.id } })} />
              <QuickAction compact icon="chat" label="Mesaj yaz" onPress={() => router.push({ pathname: '/gelen-kutusu', params: { a: p.id } })} />
            </View>
          </Card>

          <Glance athleteId={p.id} tests={tests} onTab={pick} />
          <Card><CoachNote athleteId={p.id} /></Card>
          <InjuryPanel athleteId={p.id} coach />
          {p.team_group === 'Sedanter' && <HealthPanel athleteId={p.id} mode="coach" />}
          <Fold title="Profil ve hesap ayarları" sub="Fotoğraf, grup, takım, şifre ve veli erişimi">
            <Row style={{ gap: 14 }}>
              <Avatar path={p.avatar_path} name={p.full_name} size={64} />
              <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                <Pressable accessibilityRole="button" onPress={pickPhoto} disabled={photoBusy} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, borderColor: C.border, justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{photoBusy ? 'Yükleniyor…' : p.avatar_path ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'}</Text>
                </Pressable>
                {p.avatar_path ? (
                  <Pressable accessibilityRole="button" onPress={dropPhoto} style={{ minHeight: 44, paddingHorizontal: 14, justifyContent: 'center' }}>
                    <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Kaldır</Text>
                  </Pressable>
                ) : null}
              </View>
            </Row>
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Grubu</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {GROUPS.map((g) => <Chip key={g} text={g} on={p.team_group === g} onPress={() => setGroup(g)} />)}
            </View>
            <TeamField value={p.team_name ?? ''} onSave={saveTeam} />
            {groupMsg ? <Sub>{groupMsg}</Sub> : null}
          <ResetPassword id={p.id} name={p.full_name} />
          <ParentInvite athleteId={p.id} coach />
          </Fold>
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
          <AnalysisCard athleteId={p.id} tests={testRows.slice(0, 6).map(({ c, last }) => `${c.name} ${String(last!.value).replace('.', ',')} ${c.unit}`).join(' · ')} />
          <ThreePCard athleteId={p.id} />
          <SkillGate athleteId={p.id} />
        </>
      )}

      {tab === 'gunluk' && (
        <>
          <Card>
            <H2>Antrenman günlüğü</H2>
            <Sub style={{ fontSize: 14 }}>Planladığın seanslar, sporcunun girdiği değerler ve notları.</Sub>
            <Btn title="Antrenman günlüğünü aç" kind="ghost" onPress={() => router.push({ pathname: '/seans-planla', params: { a: p.id } })} />
          </Card>
          <AcwrTrend raw={raw} id={p.id} />
          <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
            <Row style={{ justifyContent: 'space-between', padding: 16 }}><H2>Günlük durum</H2><Sub>Son {Math.min(ws.length, 14)} giriş · 5 en iyi</Sub></Row>
            {ws.length === 0 ? <Sub style={{ paddingHorizontal: 16, paddingBottom: 16, fontSize: 14 }}>Henüz durum girişi yok.</Sub> : (
              <HScroll table>
                <View style={{ minWidth: '100%' }}>
                  <View style={{ flexDirection: 'row', backgroundColor: C.bg, paddingVertical: 8, paddingHorizontal: 12 }}>
                    {[['Tarih', 64], ['Uyku', 52], ['Enerji', 56], ['Kas', 48], ['Stres', 52], ['Mod', 48], ['Toplam', 64], ['Uyku sa', 64], ['Önceki RPE', 84]].map(([h, w]) => (
                      <Text key={h} style={[{ width: w as number, fontFamily: F.b, fontSize: 12, color: C.text3 }, h === 'Tarih' && stick(C.bg)]}>{h}</Text>
                    ))}
                  </View>
                  {ws.slice(0, 14).map((w) => {
                    const sc = w.sleep + w.energy + w.soreness + w.stress + w.mood;
                    return (
                      <View key={w.day} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, paddingHorizontal: 12, borderTopWidth: 1, borderColor: C.border3 }}>
                        <Text style={[{ width: 64, fontFamily: F.s, fontSize: 13 }, stick(C.white)]}>{short(w.day)}</Text>
                        {[[w.sleep, 52], [w.energy, 56], [w.soreness, 48], [w.stress, 52], [w.mood, 48]].map(([v, wd], i) => (
                          <View key={i} style={{ width: wd, paddingRight: 8 }}>
                            <Text style={{ fontFamily: F.b, fontSize: 13, textAlign: 'center', backgroundColor: cellBg(v), borderRadius: 6, paddingVertical: 3 }}>{v}</Text>
                          </View>
                        ))}
                        <View style={{ width: 64 }}><Pill text={String(sc)} tone={wTone(sc)} /></View>
                        <Text style={{ width: 64, fontFamily: F.r, fontSize: 13 }}>{w.sleep_hours != null ? num2(Number(w.sleep_hours)) : '—'}</Text>
                        <Text style={{ width: 84, fontFamily: F.r, fontSize: 13 }}>{w.prev_rpe ?? '—'}</Text>
                      </View>
                    );
                  })}
                </View>
              </HScroll>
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

      {tab === 'olcum' && <Segmented items={[{ k: 'test', l: 'Testler' }, { k: 'cmj', l: 'CMJ' }, { k: 'tanita', l: 'Tanita' }]} value={meas} onChange={(k) => { setMeas(k as Meas); router.setParams({ alt: k }); }} />}
      {tab === 'olcum' && meas === 'cmj' && <CmjCard id={p.id} />}
      {tab === 'olcum' && meas === 'tanita' && (
        <>
          <TanitaTrend id={p.id} />
          <BodyCompCard athleteId={p.id} coach />
          <Btn title="Tanita ölçümü ekle / dosya aktar" kind="ghost" onPress={() => router.push({ pathname: '/tanita', params: { a: p.id } })} />
        </>
      )}
      {tab === 'olcum' && meas === 'test' && (
        <>
          <TestTrend tests={tests} />
          <Card>
            <Row style={{ justifyContent: 'space-between' }}>
              <H2>Testler · son değer</H2>
              <Btn title="Test gir" kind="ghost" onPress={() => router.push({ pathname: '/test-girisi', params: { a: p.id } })} style={{ minHeight: 44, paddingHorizontal: 14 }} />
            </Row>
            {testRows.length === 0 ? <Sub style={{ fontSize: 14 }}>Test sonucu yok.</Sub> : testRows.map(({ c, last, prev }) => {
              const diff = prev ? diffOf(Number(last!.value), Number(prev.value)) : null;
              const better = diff == null || diff === 0 ? null : c.lowBetter ? diff < 0 : diff > 0;
              return (
                <Row key={c.key} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.s, fontSize: 14 }}>{c.name}</Text>
                    <Sub>{c.cat} · {trDate(last!.tested_on)}</Sub>
                  </View>
                  <Text style={{ fontFamily: F.b, fontSize: 15 }}>{num2(Number(last!.value), c.dp)} {c.unit}</Text>
                  {(() => { const g = gradeOf(norms, c.key, Number(last!.value), p.sex, p.birth_year ? Number(last!.tested_on.slice(0, 4)) - p.birth_year : null); return g ? <NormBadge norm={g} /> : null; })()}
                  {better != null && <Text style={{ fontFamily: F.b, fontSize: 13, color: better ? C.green : C.bad, width: 64, textAlign: 'right' }}>{diff! > 0 ? '+' : ''}{num2(diff!, c.dp)}</Text>}
                </Row>
              );
            })}
          </Card>
          <DevProfileView athleteId={p.id} coach />
          <Achievements athleteId={p.id} compact />
        </>
      )}

      {tab === 'rapor' && (
        <>
          <Card>
            <H2>Raporlar</H2>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <QuickAction icon="file" label="Ölçüm raporu (yazdır / PDF)" onPress={() => router.push(`/rapor/${p.id}`)} />
              <QuickAction icon="calendar" label="Veli raporu önizleme (aylık)" onPress={() => router.push(`/aylik/${p.id}`)} />
              <QuickAction icon="chart" label="Takip (yük, katılım)" onPress={() => router.push({ pathname: '/takip', params: { a: p.id } })} />
            </View>
          </Card>
          <ProgressShare athleteId={p.id} name={p.full_name} group={p.team_group} />
          {Platform.OS === 'web' && <ExcelCard people={[p]} label={p.full_name} />}
          <PackageView athleteId={p.id} />
          <Btn title="Randevu ve paketleri yönet" kind="ghost" onPress={() => router.push({ pathname: '/danisanlar', params: { a: p.id } })} />
        </>
      )}
    </Screen>
  );
}

// Aktif salon programının özeti: başlık, hafta, gün ve hareket sayısı, sporcunun girdiği hafta sayısı
// Özet: aktif program, son test, paket ve sıradaki randevu tek kartta
function Glance({ athleteId, tests, onTab }: { athleteId: string; tests: T[]; onTab: (k: TabKey) => void }) {
  const { plan, logs } = useFitPlan(athleteId);
  const { data } = useClients(athleteId);
  const last = tests[0], c = last ? TEST_CATALOG.find((x) => x.key === last.test_key) : null;
  const pkg = data?.pkgs.map((x) => ({ x, s: pkgState(x, data.appts, data.pays) })).find((x) => !x.s.done);
  const next = data?.appts.filter((a) => a.status === 'planli' && a.starts_at >= new Date().toISOString()).at(-1); // liste yeniden eskiye sıralı
  const w = plan ? currentWeek(plan, logs) : 0;
  const n = plan ? plan.days.reduce((s, d, i) => s + d.items.filter((it) => itemDone(logs.get(logKey(w, i, it.id)))).length, 0) : 0;
  const total = plan ? plan.days.reduce((s, d) => s + d.items.length, 0) : 0;
  return (
    <Card style={{ gap: 0, paddingVertical: 6 }}>
      <ListRow title={plan ? plan.title || 'Salon programı' : plan === null ? 'Aktif salon programı yok' : 'Program yükleniyor…'} sub={plan ? `${w}. hafta / ${plan.weeks} · bu hafta ${n}/${total} hareket` : undefined} right="Program" onPress={() => onTab('program')} />
      <ListRow title={last ? `${c?.name ?? last.test_key} ${num2(Number(last.value), c?.dp)} ${c?.unit ?? ''}` : 'Test sonucu yok'} sub={last ? trDate(last.tested_on) : undefined} right="Son test" onPress={() => onTab('olcum')} />
      <ListRow title={!data ? 'Paket yükleniyor…' : pkg ? `${pkg.x.name}${pkg.s.left != null ? ` · ${pkg.s.left} seans kaldı` : ''}` : 'Aktif paket yok'}
        sub={[pkg && pkg.s.debt > 0 ? `${tl(pkg.s.debt)} borç` : null, next ? `sıradaki randevu ${trDate(localDay(next.starts_at))} ${apptTime(next.starts_at)}` : data ? 'planlı randevu yok' : null].filter(Boolean).join(' · ')} right="Paket" onPress={() => onTab('rapor')} />
    </Card>
  );
}

function PlanSummary({ athleteId }: { athleteId: string }) {
  const { plan, logs } = useFitPlan(athleteId);
  const open = () => router.push({ pathname: '/program-olustur', params: { a: athleteId } });
  const ready = <Btn title="Hazır program yükle" kind="ghost" onPress={() => router.push({ pathname: '/program-olustur', params: { a: athleteId, m: 'sablon' } })} />;
  if (plan === undefined) return <Card><ActivityIndicator color={C.green} /></Card>;
  if (!plan) return <Card><H2>Salon programı</H2><EmptyState text="Aktif salon programı yok." action={<View style={{ gap: 8 }}><Btn title="Program oluştur" onPress={open} />{ready}</View>} /></Card>;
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
      {ready}
      <PlanProgress plan={plan} logs={logs} />
      {plan.days.map((d, i) => (
        <View key={i} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 2 }}>
          <Text style={{ fontFamily: F.b, fontSize: 14 }}>{d.name || `${i + 1}. gün`}</Text>
          <Sub>{d.items.map((it) => it.exercise).join(' · ') || 'Hareket yok'}</Sub>
        </View>
      ))}
    </Card>
  );
}

// Bu haftanın ilerlemesi ve geçmiş seansların hacmi (ağırlıklı setler; yuvarlanmaz)
function PlanProgress({ plan, logs }: { plan: FitPlan; logs: Map<string, FitLog> }) {
  const w = currentWeek(plan, logs);
  const total = plan.days.reduce((s, d) => s + d.items.length, 0);
  const done = plan.days.reduce((s, d, i) => s + d.items.filter((it) => itemDone(logs.get(logKey(w, i, it.id)))).length, 0);
  const past = loggedWeeks(plan, logs).reverse().flatMap((wk) => plan.days.map((d, i) => ({ wk, i, d, n: d.items.filter((it) => itemDone(logs.get(logKey(wk, i, it.id)))).length, vol: dayVolume(plan, logs, wk, i) })).filter((x) => x.n || x.vol)).slice(0, 8);
  return (
    <View style={{ gap: 8, borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
      <Text style={{ fontFamily: F.b, fontSize: 14 }}>{w}. hafta: {done}/{total} hareket tamamlandı</Text>
      <View accessibilityLabel={`${total} hareketin ${done} tanesi tamamlandı`} style={{ height: 8, borderRadius: 4, backgroundColor: C.border2, overflow: 'hidden' }}><View style={{ width: `${total ? (done / total) * 100 : 0}%`, height: '100%', backgroundColor: C.green }} /></View>
      {past.length ? <Text style={{ fontFamily: F.b, fontSize: 14, marginTop: 4 }}>Geçmiş seanslar</Text> : null}
      {past.map((x) => (
        <Row key={`${x.wk}-${x.i}`} style={{ justifyContent: 'space-between' }}>
          <Sub style={{ flex: 1, fontSize: 14 }}>{x.wk}. hafta · {x.d.name || `${x.i + 1}. gün`} · {x.n}/{x.d.items.length} hareket</Sub>
          <Text style={{ fontFamily: F.b, fontSize: 14 }}>{num2(x.vol)}</Text>
        </Row>
      ))}
      {past.length ? <Sub>Hacim = kg × tekrar; ağırlıksız harekette tekrar.</Sub> : null}
    </View>
  );
}

const TREND_DAYS = 28;
function AcwrTrend({ raw, id }: { raw: Raw | null; id: string }) {
  if (!raw) return <Card><ActivityIndicator color={C.green} /></Card>;
  const pts = Array.from({ length: TREND_DAYS }, (_, i) => addDays(today(), i - TREND_DAYS + 1)).map((on) => ({ on, v: acwr(raw, id, on).ratio })).filter((x): x is Pt => x.v != null);
  return (
    <Card>
      <H2>Akut / kronik yük oranı · son {TREND_DAYS} gün</H2>
      {pts.length ? <><LineChart pts={pts} title="Akut kronik yük oranı" band={[0.8, 1.3]} /><Text style={{ fontFamily: F.b, fontSize: 14, color: C.text2 }}>{acwrBand(pts[pts.length - 1].v).text}</Text><Sub>Yeşil bant: 0,80–1,30. Son 7 günün yükü ÷ son 4 haftanın haftalık ortalaması.</Sub></>
        : <Sub style={{ fontSize: 14 }}>Oran için son 4 haftanın en az 3’ünde yük kaydı gerekir.</Sub>}
    </Card>
  );
}

function TestTrend({ tests }: { tests: T[] }) {
  const n = (k: string) => new Set(tests.filter((x) => x.test_key === k).map((x) => x.tested_on)).size;
  const opts = TEST_CATALOG.filter((c) => n(c.key)).sort((a, b) => Number(n(b.key) > 1) - Number(n(a.key) > 1)); // grafiği olanlar önde
  const [k, setK] = useState<string | null>(null);
  const c = opts.find((x) => x.key === k) ?? opts[0];
  return (
    <Card>
      <H2>Gelişim grafiği</H2>
      {!c ? <Sub style={{ fontSize: 14 }}>Test sonucu girilince grafik ve ölçüm geçmişi burada görünür.</Sub> : (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>{opts.map((x) => <Chip key={x.key} text={x.short ?? x.name} on={x.key === c.key} onPress={() => setK(x.key)} />)}</ScrollView>
          <LineChart key={c.key} title={c.name} unit={c.unit} pts={tests.filter((x) => x.test_key === c.key).map((x) => ({ on: x.tested_on, v: Number(x.value) }))} />
          <RawList rows={tests.filter((x) => x.test_key === c.key).map((x) => ({ on: x.tested_on, t: `${num2(Number(x.value), c.dp)} ${c.unit}` }))} />
          {c.lowBetter ? <Sub>Bu testte düşük değer daha iyidir.</Sub> : null}
        </>
      )}
    </Card>
  );
}

// Ham ölçüm geçmişi, en yeni üstte
function RawList({ rows }: { rows: { on: string; t: string }[] }) {
  const [all, setAll] = useState(false);
  const s = [...rows].sort((a, b) => b.on.localeCompare(a.on));
  return (
    <View>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text, paddingVertical: 6 }}>Ölçüm geçmişi · {s.length}</Text>
      {(all ? s : s.slice(0, 6)).map((x, i) => (
        <Row key={i} style={{ justifyContent: 'space-between', borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8 }}><Sub style={{ fontSize: 14 }}>{trDate(x.on)}</Sub><Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{x.t}</Text></Row>
      ))}
      {s.length > 6 ? <Pressable accessibilityRole="button" onPress={() => setAll(!all)} style={{ minHeight: 44, justifyContent: 'center' }}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{all ? 'Daha az göster' : `Tümünü göster (${s.length})`}</Text></Pressable> : null}
    </View>
  );
}

// Antrenörün özel notu: sporcu ve veli görmez. Kutudan çıkınca kaydedilir; internet yoksa kuyrukta bekler.
function CoachNote({ athleteId }: { athleteId: string }) {
  const [v, setV] = useState<string | null>(null);
  const [saved, setSaved] = useState('');
  const [msg, setMsg] = useState('');
  useEffect(() => {
    supabase.from('coach_notes').select('note').eq('athlete_id', athleteId).maybeSingle().then(({ data, error }) => {
      if (error) return setMsg('Not yüklenemedi; üzerine yazmamak için kapalı.');
      const n = (data as { note: string } | null)?.note ?? ''; setV(n); setSaved(n);
    });
  }, [athleteId]);
  const save = async () => {
    if (v == null || v === saved) return;
    const { error, queued } = await write('coach_notes', 'upsert', [{ athlete_id: athleteId, note: v, updated_at: new Date().toISOString() }], { onConflict: 'athlete_id', label: 'Antrenör notu' });
    if (error) return setMsg('Not kaydedilemedi. Tekrar dene.');
    setSaved(v); setMsg(queued ? 'Not cihazda bekliyor; internet gelince gönderilecek.' : 'Not kaydedildi.');
  };
  return (
    <View style={{ gap: 6 }}>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Notlar (yalnız sen görürsün)</Text>
      <TextInput value={v ?? ''} editable={v != null} onChangeText={(t) => { setV(t.slice(0, 2000)); setMsg(''); }} onBlur={save} multiline accessibilityLabel="Antrenör notu" placeholder="Sporcu hakkında notun" placeholderTextColor={C.text4}
        style={{ minHeight: 88, borderRadius: 10, borderWidth: 1, borderColor: C.border, padding: 12, fontFamily: F.r, fontSize: 15, color: C.text, backgroundColor: C.white, textAlignVertical: 'top' }} />
      {msg ? <Sub>{msg}</Sub> : null}
    </View>
  );
}

function TanitaTrend({ id }: { id: string }) {
  const { list } = useBodyComp(id);
  const [k, setK] = useState('muscle_mass');
  const opts = FIELDS.filter((f) => (list ?? []).filter((x) => x[f.k] != null).length >= 2);
  const f = opts.find((x) => x.k === k) ?? opts[0];
  if (!list || !f) return null;
  return (
    <Card>
      <H2>Gelişim grafiği</H2>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>{opts.map((x) => <Chip key={x.k} text={`${x.l}${x.u ? ` (${x.u})` : ''}`} on={x.k === f.k} onPress={() => setK(x.k)} />)}</ScrollView>
      <LineChart key={f.k} title={f.l} unit={f.u} pts={list.filter((x) => x[f.k] != null).map((x) => ({ on: x.measured_on, v: Number(x[f.k]) }))} />
    </Card>
  );
}

function Stat({ l, v, s, tone }: { l: string; v: string; s?: string; tone?: 'ok' | 'warn' | 'bad' }) {
  const color = tone === 'bad' ? C.bad : tone === 'warn' ? C.warn : tone === 'ok' ? C.greenDark : C.text;
  return (
    <Card style={{ flexGrow: 1, flexBasis: 150, gap: 2, padding: 14 }}>
      <Text style={{ fontFamily: F.h, fontSize: 20, color }}>{v}</Text>
      <Sub>{l}</Sub>
      {s ? <Text style={{ fontFamily: F.b, fontSize: 12, color }}>{s}</Text> : null}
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
  const { rows, days } = useCmj(id);
  const last = days.at(-1);
  return (
    <Card style={{ gap: 10 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>Yorgunluk (CMJ)</H2>
        <Btn title="Ölç" kind="ghost" onPress={() => router.push({ pathname: '/cmj', params: { a: id } })} style={{ minHeight: 44, paddingHorizontal: 14 }} />
      </Row>
      {last ? <><Sub>{trDate(last.day)} · {last.tries} deneme</Sub><CmjStatus d={last} /><CmjTrend days={days} /><LineChart title="CMJ yüksekliği" unit="cm" pts={days.map((x) => ({ on: x.day, v: x.best }))} /><RawList rows={(rows ?? []).map((x) => ({ on: x.day, t: `${num2(Number(x.height_cm))} cm · ${x.method === 'kamera' ? 'kamera' : 'elle'}` }))} /></> : <Sub style={{ fontSize: 14 }}>Henüz CMJ ölçümü yok.</Sub>}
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
