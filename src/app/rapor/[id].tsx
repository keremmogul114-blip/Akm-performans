// Atletik performans test ve ölçüm raporu: Excel'deki rapor düzeni, yazdırılabilir (web: PDF olarak kaydet).
import { router, useLocalSearchParams } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { ActivityIndicator, Platform, Pressable, ScrollView, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Norm } from '@/data/mock';
import { insights } from '@/data/insight';
import { gradeOf, useNorms } from '@/data/norms';
import { useStore } from '@/data/store';
import { groupLabel } from '@/data/groups';
import { growthPts, grpLabel, hideNorms, useLtadOf } from '@/data/ltad';
import {
  asrZones, bmi, CATS, fatFromSkinfolds, fmsTotal, hrZones, Latest, masZones, TEST_CATALOG, TestDef, waistHip,
  catLabel,
} from '@/data/tests';
import { trDate } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { HelpButton } from '@/components/Help';
import { C, dec, F, num2 } from '@/theme';

type T = { test_key: string; value: number; tested_on: string };
type N = { measured_on: string; injury: string | null; notes: string | null };

const pct = (p: number) => `%${Math.round(p * 100)}`;

export default function Rapor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { role } = useStore();
  const [p, setP] = useState<Profile | null>(null);
  const [tests, setTests] = useState<T[]>([]);
  const [notes, setNotes] = useState<N[]>([]);
  const [state, setState] = useState<'load' | 'ok' | 'err'>('load');
  const allNorms = useNorms();
  const [ai, setAi] = useState<{ body: string; created_at: string } | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [a, b, c] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', id).maybeSingle(),
        supabase.from('test_results').select('test_key, value, tested_on').eq('athlete_id', id).order('tested_on', { ascending: false }),
        supabase.from('measurement_notes').select('measured_on, injury, notes').eq('athlete_id', id).order('measured_on', { ascending: false }).limit(1),
      ]);
      supabase.from('ai_reports').select('body, created_at').eq('athlete_id', id).order('created_at', { ascending: false }).limit(1)
        .then(({ data }) => setAi((data?.[0] as { body: string; created_at: string }) ?? null));
      if (!a.data) return setState('err');
      setP(a.data as Profile); setTests((b.data as T[]) ?? []); setNotes(c.error ? [] : ((c.data as N[]) ?? [])); setState('ok');
    })();
  }, [id]);

  // Yazdırırken düğmeleri gizle
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = document.createElement('style');
    el.textContent = '@media print { #noprint { display: none !important; } @page { size: A4; margin: 12mm; } body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }';
    document.head.appendChild(el);
    return () => { el.remove(); };
  }, []);

  const li = useLtadOf(p);
  const norms = !li || hideNorms(li) ? [] : allNorms; // Temel Eğitim: norm etiketi yok, yalnız kendi gelişimi
  const growth = growthPts(tests).pop();

  const back = () => (router.canGoBack() ? router.back() : router.replace(role === 'antrenor' ? `/sporcu/${id}` : role === 'veli' ? '/cocugum' : '/testler'));

  if (state === 'load') return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: C.bg }}><ActivityIndicator color={C.green} /></View>;
  if (state === 'err' || !p) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: C.bg }}>
        <Text style={{ fontFamily: F.s, fontSize: 15 }}>Rapor açılamadı.</Text>
        <Pressable onPress={back}><Text style={{ fontFamily: F.b, color: C.green }}>Geri dön</Text></Pressable>
      </View>
    );
  }

  // Her testin son değeri
  const L: Latest = {};
  for (const t of tests) if (!L[t.test_key]) L[t.test_key] = { value: Number(t.value), on: t.tested_on };
  const lastDate = tests[0]?.tested_on;
  const testYear = lastDate ? Number(lastDate.slice(0, 4)) : new Date().getFullYear();
  const age = p.birth_year ? testYear - p.birth_year : null;
  const fat = L.yag?.value ?? fatFromSkinfolds(L, p.sex, age);
  const fms = fmsTotal(L);
  const hr = hrZones(L), mas = masZones(L), asr = asrZones(L);
  const note = notes[0];
  const ins = tests.length ? insights(tests, L, norms, p.sex, p.birth_year, { bmi: bmi(L), fat }) : null;

  // Yapay zekâya giden özet: isim yok, yalnız yaş/cinsiyet/mevki ve ölçümler
  const makeAi = async () => {
    setAiBusy(true); setAiErr(null);
    const first: Record<string, T> = {};
    for (const t of tests) first[t.test_key] = t; // liste yeniden eskiye: son yazılan en eski
    const lines = TEST_CATALOG.filter((t) => L[t.key]).map((t) => {
      const v = L[t.key]!, f = first[t.key];
      const g = gradeOf(norms, t.key, v.value, p.sex, p.birth_year ? Number(v.on.slice(0, 4)) - p.birth_year : null);
      const ch = f && f.tested_on !== v.on ? ` (ilk: ${dec(Number(f.value), t.dp)} @ ${f.tested_on})` : '';
      return `- [${t.cat}] ${t.name}: ${dec(v.value, t.dp)} ${t.unit} @ ${v.on}${ch}${g ? ` · norm: ${g}` : ''}${t.lowBetter ? ' · düşük daha iyi' : ''}`;
    });
    const summary = [
      `Yaş: ${age ?? 'bilinmiyor'} · Cinsiyet: ${p.sex === 'K' ? 'Kız' : p.sex === 'E' ? 'Erkek' : 'belirtilmemiş'} · Branş: Futbol${p.position ? ` · Mevki: ${p.position}` : ''}${p.team_group ? ` · Grup: ${p.team_group}` : ''}`,
      bmi(L) ? `VKİ: ${dec(bmi(L)!, 1)}` : '', fat ? `Yağ oranı: %${dec(fat, 1)}` : '', fms != null ? `FMS toplam: ${fms}/21` : '',
      '', 'Ölçümler (son değer, varsa ilk değer ve norm seviyesi):', ...lines,
      ins ? ['', 'Kural tabanlı ön değerlendirme:', ins.summary, ...ins.strengths.map((x) => `+ ${x}`), ...ins.focus.map((x) => `! ${x}`), ...ins.trend.map((x) => `~ ${x}`)].join('\n') : '',
      note?.injury ? `\nAntrenör notu (sakatlık): ${note.injury}` : '', note?.notes ? `Antrenör notu: ${note.notes}` : '',
    ].filter((x) => x !== '').join('\n');
    const { data, error } = await supabase.functions.invoke('ai-rapor', { body: { athlete_id: id, summary } });
    setAiBusy(false);
    if (error) {
      let m = 'Yorum oluşturulamadı.';
      try { m = (await (error as { context?: Response }).context?.json())?.error ?? m; } catch {}
      return setAiErr(m);
    }
    setAi(data as { body: string; created_at: string });
  };

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 900, gap: 12 }}>
        <View nativeID="noprint" style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
          <Btn2 t="← Geri" onPress={back} ghost />
          {Platform.OS === 'web' && <Btn2 t="Yazdır / PDF kaydet" onPress={() => window.print()} />}
          <HelpButton />
        </View>

        <View style={{ backgroundColor: C.white, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: C.border2 }}>
          {/* Başlık */}
          <View style={{ backgroundColor: C.black, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Image source={require('@/assets/brand/akm_white.png')} style={{ width: 96, height: 36 }} contentFit="contain" accessibilityLabel="AKM" />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.hBlack, fontSize: 18, color: C.white }}>Atletik performans test ve ölçüm raporu</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', padding: 14, gap: 14, alignItems: 'center', borderBottomWidth: 3, borderColor: C.emerald }}>
            <Avatar path={p.avatar_path} name={p.full_name} size={56} />
            <Info l="Sporcu no" v={p.athlete_no != null ? String(p.athlete_no) : '—'} />
            <Info l="Sporcu" v={p.full_name || '—'} wide />
            <Info l="Doğum yılı" v={p.birth_year ? String(p.birth_year) : '—'} />
            <Info l="Yaş" v={age != null ? String(age) : '—'} />
            <Info l="Branş" v={['Futbol', p.position].filter(Boolean).join(' · ')} />
            <Info l="Grup" v={groupLabel(p.team_group)} />
            {li?.grp && (role === 'antrenor' || li.shared) ? <Info l="LTAD evresi" v={grpLabel(li.grp)} /> : null}
            <Info l="Test tarihi" v={lastDate ? trDate(lastDate) : '—'} />
          </View>

          {tests.length === 0 && <Text style={{ padding: 16, fontFamily: F.r, fontSize: 14, color: C.text3 }}>Henüz ölçüm girilmedi.</Text>}

          {/* Hesaplananlar */}
          {(bmi(L) || waistHip(L) || fat || fms != null) ? (
            <Sec title="Özet">
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 10 }}>
                {bmi(L) ? <Kpi l="Vücut kitle indeksi" v={dec(bmi(L)!, 1)} u="kg/m²" /> : null}
                {fat ? <Kpi l={L.yag ? 'Yağ oranı' : 'Yağ oranı (deri kıvrımı)'} v={dec(fat, 1)} u="%" /> : null}
                {waistHip(L) ? <Kpi l="Bel / kalça oranı" v={dec(waistHip(L)!, 2)} /> : null}
                {fms != null ? <Kpi l="FMS toplam" v={String(fms)} u="/ 21" /> : null}
              </View>
            </Sec>
          ) : null}

          {CATS.map((cat) => {
            const items = TEST_CATALOG.filter((t) => t.cat === cat && L[t.key]);
            if (!items.length) return null;
            return (
              <Sec key={cat} title={catLabel(cat)}>
                {items.map((t, i) => <Line key={t.key} t={t} v={L[t.key]!} odd={i % 2 === 1}
                  g={gradeOf(norms, t.key, L[t.key]!.value, p.sex, p.birth_year ? Number(L[t.key]!.on.slice(0, 4)) - p.birth_year : null)} />)}
              </Sec>
            );
          })}

          {growth ? (
            <Sec title="Büyüme">
              <Text style={{ padding: 12, fontFamily: F.r, fontSize: 14, color: C.text }}>Büyüme hızı: <Text style={{ fontFamily: F.b }}>{num2(growth.v)} cm/yıl</Text> · {trDate(growth.on)} ölçümüne göre</Text>
            </Sec>
          ) : null}
          {hr && (
            <Sec title="Kalp atım hızı rezervleri (Karvonen)">
              <Zones head={['Yoğunluk', 'Atım/dk']} rows={hr.map((z) => [pct(z.p), String(Math.round(z.bpm))])} />
            </Sec>
          )}
          {mas && (
            <Sec title="Maksimal aerobik hız (MAS) bölgeleri">
              <Zones head={['% MAS', 'km/sa', 'm / 15 sn']} rows={mas.map((z) => [pct(z.p), dec(z.kmh, 1), String(Math.round(z.m15))])} />
            </Sec>
          )}
          {asr && (
            <Sec title="Anaerobik sprint rezervi (ASR) bölgeleri · MAS + %ASR">
              <Zones head={['% ASR', 'km/sa', 'm / 15 sn']} rows={asr.map((z) => [pct(z.p), dec(z.kmh, 1), String(Math.round(z.m15))])} />
            </Sec>
          )}

          {ins && (
            <Sec title="Otomatik değerlendirme">
              <View style={{ padding: 12, gap: 8 }}>
                <Text style={{ fontFamily: F.s, fontSize: 14, lineHeight: 21, color: C.text }}>{ins.summary}</Text>
                <Bullets t="Güçlü yanlar" items={ins.strengths} color={C.greenDark} />
                <Bullets t="Gelişim alanları" items={ins.focus} color={C.warn} />
                <Bullets t="İlk ölçüme göre değişim" items={ins.trend} color={C.text2} />
                <Bullets t="Önerilen çalışmalar" items={ins.advice} color={C.green} />
                <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text4 }}>Bu bölüm ölçümlerden ve antrenörün girdiği normlardan otomatik oluşturulur; antrenörün yorumuyla birlikte değerlendirilmelidir.</Text>
              </View>
            </Sec>
          )}

          {(ai || role === 'antrenor') && tests.length > 0 ? (
            <Sec title={`Antrenör değerlendirmesi${ai ? ` · ${trDate(ai.created_at.slice(0, 10))}` : ''}`}>
              <View style={{ padding: 12, gap: 8 }}>
                {ai ? ai.body.split('\n').filter((x) => x.trim()).map((x, i) => {
                  const head = /^[^-•].{0,30}:$/.test(x.trim());
                  return <Text key={i} style={{ fontFamily: head ? F.b : F.r, fontSize: head ? 12 : 14, lineHeight: 20, color: head ? C.greenDark : C.text, marginTop: head && i ? 4 : 0 }}>{head ? x.trim() : x}</Text>;
                }) : <Text style={{ fontFamily: F.r, fontSize: 14, color: C.text3 }}>Ölçümlerden yapay zekâ destekli yazılı yorum oluştur; sporcu da raporunda görür.</Text>}
                {role === 'antrenor' && (
                  <View nativeID="noprint" style={{ gap: 6 }}>
                    <Btn2 t={aiBusy ? 'Yazılıyor… (20-40 sn)' : ai ? 'Yorumu yeniden yaz' : 'Yapay zekâ yorumu oluştur'} onPress={aiBusy ? () => {} : makeAi} ghost={!!ai} />
                    {aiErr ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.bad }}>{aiErr}</Text> : null}
                    <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text4 }}>Sporcunun adı gönderilmez; yalnız yaş, cinsiyet, mevki ve ölçümler. Yayınlamadan önce oku.</Text>
                  </View>
                )}
              </View>
            </Sec>
          ) : null}

          {note && (note.injury || note.notes) ? (
            <Sec title={`Gözlem ve yorumlar · ${trDate(note.measured_on)}`}>
              <View style={{ padding: 12, gap: 6 }}>
                {note.injury ? <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20 }}><Text style={{ fontFamily: F.b }}>Sakatlık durumu: </Text>{note.injury}</Text> : null}
                {note.notes ? <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20 }}>{note.notes}</Text> : null}
              </View>
            </Sec>
          ) : null}

          <Text style={{ padding: 12, fontFamily: F.r, fontSize: 11, color: C.text4, textAlign: 'center' }}>
            AKM Atletik Performans · Kerem 4 Performance · Körfez / Kocaeli
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

function Btn2({ t, onPress, ghost }: { t: string; onPress: () => void; ghost?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress}
      style={{ minHeight: 44, paddingHorizontal: 16, borderRadius: 10, justifyContent: 'center', backgroundColor: ghost ? C.white : C.green, borderWidth: ghost ? 1 : 0, borderColor: C.border }}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: ghost ? C.text : C.white }}>{t}</Text>
    </Pressable>
  );
}

const Info = ({ l, v, wide }: { l: string; v: string; wide?: boolean }) => (
  <View style={{ minWidth: wide ? 160 : 80 }}>
    <Text style={{ fontFamily: F.b, fontSize: 11, color: C.text3 }}>{l}</Text>
    <Text style={{ fontFamily: F.h, fontSize: 15, color: C.text }}>{v}</Text>
  </View>
);

const Sec = ({ title, children }: { title: string; children: ReactNode }) => (
  <View>
    <Text style={{ backgroundColor: C.green, color: C.white, fontFamily: F.b, fontSize: 12, paddingHorizontal: 12, paddingVertical: 7 }}>{title}</Text>
    {children}
  </View>
);

const Kpi = ({ l, v, u }: { l: string; v: string; u?: string }) => (
  <View style={{ flexGrow: 1, flexBasis: 150, borderWidth: 1, borderColor: C.border2, borderRadius: 10, padding: 10 }}>
    <Text style={{ fontFamily: F.r, fontSize: 11, color: C.text3 }}>{l}</Text>
    <Text style={{ fontFamily: F.hBlack, fontSize: 22, color: C.text }}>{v}<Text style={{ fontFamily: F.s, fontSize: 12, color: C.text3 }}> {u}</Text></Text>
  </View>
);

const NC: Record<Norm, string> = { 'Çok iyi': C.greenDark, 'İyi': C.green, 'Ortalama': C.text2, 'Ort. altı': C.warn, 'Zayıf': C.bad };
const Line = ({ t, v, odd, g }: { t: TestDef; v: { value: number; on: string }; odd: boolean; g: Norm | null }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7, backgroundColor: odd ? C.bg : C.white }}>
    <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13, color: C.text }}>{t.name}</Text>
    <Text style={{ width: 110, textAlign: 'right', fontFamily: F.b, fontSize: 13, color: C.text }}>{dec(v.value, t.dp)} <Text style={{ fontFamily: F.r, color: C.text3 }}>{t.unit}</Text></Text>
    <Text style={{ width: 76, textAlign: 'right', fontFamily: F.b, fontSize: 11, color: g ? NC[g] : C.border }}>{g ?? ''}</Text>
    <Text style={{ width: 84, textAlign: 'right', fontFamily: F.r, fontSize: 11, color: C.text4 }}>{trDate(v.on)}</Text>
  </View>
);

const Zones = ({ head, rows }: { head: string[]; rows: string[][] }) => (
  <View style={{ padding: 10 }}>
    <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderColor: C.border2 }}>
      {head.map((h) => <Text key={h} style={{ flex: 1, fontFamily: F.b, fontSize: 11, color: C.text3, paddingVertical: 4 }}>{h}</Text>)}
    </View>
    {rows.map((r, i) => (
      <View key={i} style={{ flexDirection: 'row', backgroundColor: i % 2 ? C.bg : C.white }}>
        {r.map((c, j) => <Text key={j} style={{ flex: 1, fontFamily: j ? F.r : F.b, fontSize: 13, paddingVertical: 4 }}>{c}</Text>)}
      </View>
    ))}
  </View>
);

const Bullets = ({ t, items, color }: { t: string; items: string[]; color: string }) => (items.length ? (
  <View style={{ gap: 2 }}>
    <Text style={{ fontFamily: F.b, fontSize: 12, color }}>{t}</Text>
    {items.map((x) => <Text key={x} style={{ fontFamily: F.r, fontSize: 13, lineHeight: 19, color: C.text }}>• {x}</Text>)}
  </View>
) : null);
