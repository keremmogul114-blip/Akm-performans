// Salon (fitness) programının önizlemesi: web'de A4 PDF dosyası hazırlanır, WhatsApp'a dosya olarak gönderilir ya da indirilir.
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, Share, Text, View } from 'react-native';

import { muscleLabel } from '@/data/exercises';
import { regenOf, SESSIONS, SPLITS } from '@/data/exosRules';
import { FitPlan } from '@/data/fitness';
import { trDate } from '@/lib/dates';
import { dose, downloadFile, planPdf, shareFile } from '@/lib/planPdf';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

const LOGO = require('@/assets/brand/akm_white.png');

function planText(plan: FitPlan, name: string) {
  const lines = ['AKM Atletik Performans · Salon programı', `${name} · ${plan.title} · ${plan.weeks} hafta`, ''];
  plan.days.forEach((d, di) => {
    lines.push(`*${d.name || `${di + 1}. gün`}*`);
    d.items.forEach((it, i) => {
      const parts = [dose(it), it.tempo ? `tempo ${it.tempo}` : '', it.load ?? '', it.rest ? `${it.rest} sn dinlenme` : '', it.weight ? `${it.weight} kg` : ''].filter(Boolean);
      lines.push(`${it.group || `${i + 1}.`} ${it.exercise}${parts.length ? ` — ${parts.join(' · ')}` : ''}${it.note ? ` (${it.note})` : ''}`);
    });
    const r = regenOf(d.stressor);
    if (r) lines.push(`Toparlanma (${r.tr}): ${r.methods.map((m) => `${m.m}: ${m.p}`).join('; ')}`);
    lines.push('');
  });
  return lines.join('\n').trim();
}

export default function SalonPdf() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [plan, setPlan] = useState<FitPlan | null | undefined>(undefined);
  const [name, setName] = useState('');
  const [who, setWho] = useState('');
  const [msg, setMsg] = useState('');
  const [pdf, setPdf] = useState<File | null>(null);
  const [pdfErr, setPdfErr] = useState(false);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const [a, b] = await Promise.all([
        supabase.from('fit_plans').select('*').eq('athlete_id', id).eq('active', true).order('created_at', { ascending: false }).limit(1),
        supabase.from('profiles').select('full_name, athlete_no, team_name').eq('id', id).maybeSingle(),
      ]);
      const p = b.data as { full_name: string; athlete_no: number | null; team_name?: string | null } | null;
      setName(p ? `${p.athlete_no != null ? `#${p.athlete_no} ` : ''}${p.full_name}${p.team_name ? ` · ${p.team_name}` : ''}` : '');
      setWho(p?.full_name ?? '');
      setPlan(((a.data ?? []) as FitPlan[])[0] ?? null);
    })();
  }, [id]);

  // PDF önceden hazırlanır: paylaş menüsü yalnız dokunma anında açılabilir
  useEffect(() => {
    if (Platform.OS !== 'web' || !plan) return;
    let live = true;
    setPdf(null); setPdfErr(false);
    const logo = typeof LOGO === 'string' ? LOGO : LOGO?.uri ?? LOGO?.default ?? undefined;
    planPdf(plan, name, who, logo).then((f) => { if (live) setPdf(f); }).catch(() => { if (live) setPdfErr(true); });
    return () => { live = false; };
  }, [plan, name, who]);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));
  if (plan === undefined) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: C.bg }}><ActivityIndicator color={C.green} /></View>;
  if (!plan) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: C.bg }}>
        <Text style={{ fontFamily: F.s, fontSize: 15 }}>Kayıtlı salon programı yok.</Text>
        <Pressable accessibilityRole="button" onPress={back}><Text style={{ fontFamily: F.b, color: C.green }}>Geri dön</Text></Pressable>
      </View>
    );
  }

  const web = Platform.OS === 'web';
  const send = async () => {
    if (!web) { Share.share({ title: plan.title, message: planText(plan, name) }).catch(() => {}); return; }
    if (!pdf) return;
    setMsg('');
    if (await shareFile(pdf) === 'downloaded') setMsg('Bu tarayıcı dosyayı doğrudan gönderemiyor; PDF indirildi. WhatsApp\'ta ataç simgesinden Belge\'yi seçip ekle.');
  };
  const save = () => { if (pdf) { downloadFile(pdf); setMsg('PDF indirildi.'); } };
  const wait = web && !pdf;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 16, alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 900, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          <B t="← Geri" onPress={back} ghost />
          <B t={web ? (wait && !pdfErr ? 'PDF hazırlanıyor…' : 'WhatsApp\'ta PDF gönder') : 'Programı paylaş'} onPress={send} disabled={wait} />
          {web && <B t="PDF indir" onPress={save} ghost disabled={wait} />}
          {pdfErr ? <Text style={{ fontFamily: F.b, fontSize: 13, color: C.bad }}>PDF hazırlanamadı. Sayfayı yenileyip tekrar dene.</Text> : null}
          {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>{msg}</Text> : null}
        </View>

        <View style={{ backgroundColor: C.white, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: C.border2 }}>
          <View style={{ backgroundColor: C.black, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <Image source={LOGO} style={{ width: 96, height: 36 }} contentFit="contain" accessibilityLabel="AKM" />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.hBlack, fontSize: 17, color: C.white }}>Salon programı</Text>
              <Text style={{ fontFamily: F.b, fontSize: 12, color: C.emerald }}>{name}</Text>
            </View>
          </View>
          <View style={{ padding: 16, gap: 4 }}>
            <Text style={{ fontFamily: F.b, fontSize: 17, color: C.text }}>{plan.title}</Text>
            <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{plan.weeks} hafta · {plan.days.length} gün · güncelleme {trDate(plan.updated_at.slice(0, 10))}</Text>
          </View>

          {plan.days.map((d, di) => {
            const sp = SPLITS.find((x) => x.k === d.split), ses = SESSIONS.find((x) => x.k === d.session), r = regenOf(d.stressor);
            return (
              <View key={di} style={{ paddingHorizontal: 16, paddingBottom: 16, gap: 6 }}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.white, backgroundColor: C.green, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 6 }}>
                  {d.name || `${di + 1}. gün`}
                </Text>
                {sp || ses ? <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{[sp?.name, ses ? `${ses.l} · ${ses.min}` : null].filter(Boolean).join(' · ')}</Text> : null}
                <View style={{ flexDirection: 'row', gap: 4, borderBottomWidth: 1, borderColor: C.border2, paddingVertical: 4 }}>
                  {['#', 'Hareket', 'Doz', 'Tempo', 'Yük / şiddet', 'Dinl.'].map((h, i) => (
                    <Text key={h} style={{ flex: COLS[i], fontFamily: F.b, fontSize: 12, color: C.text3 }}>{h}</Text>
                  ))}
                </View>
                {d.items.map((it, i) => (
                  <View key={it.id} style={{ flexDirection: 'row', gap: 4, borderBottomWidth: 1, borderColor: C.border3, paddingVertical: 6 }}>
                    <Text style={{ flex: COLS[0], fontFamily: F.b, fontSize: 12, color: C.text }}>{it.group || i + 1}</Text>
                    <View style={{ flex: COLS[1] }}>
                      <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text }}>{it.exercise}</Text>
                      <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3 }}>{[muscleLabel(it.muscle), it.note].filter(Boolean).join(' · ')}</Text>
                    </View>
                    <Text style={{ flex: COLS[2], fontFamily: F.r, fontSize: 12, color: C.text }}>{dose(it) || '—'}</Text>
                    <Text style={{ flex: COLS[3], fontFamily: F.r, fontSize: 12, color: C.text }}>{it.tempo || '—'}</Text>
                    <Text style={{ flex: COLS[4], fontFamily: F.r, fontSize: 12, color: C.text }}>{[it.load, it.weight ? `${it.weight} kg` : null].filter(Boolean).join(' · ') || '—'}</Text>
                    <Text style={{ flex: COLS[5], fontFamily: F.r, fontSize: 12, color: C.text }}>{it.rest ? `${it.rest} sn` : '—'}</Text>
                  </View>
                ))}
                {r ? (
                  <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text2 }}>
                    <Text style={{ fontFamily: F.b }}>Toparlanma ({r.tr}): </Text>{r.methods.map((m) => `${m.m}: ${m.p}`).join(' · ')}
                  </Text>
                ) : null}
              </View>
            );
          })}
          <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text3, padding: 16 }}>Süperset: aynı harfli hareketler (A1, A2) art arda yapılır, dinlenme grubun sonunda verilir.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const COLS = [0.5, 3, 1.4, 1.2, 1.6, 0.9];

function B({ t, onPress, ghost, disabled }: { t: string; onPress: () => void; ghost?: boolean; disabled?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
      style={{ paddingHorizontal: 16, minHeight: 44, justifyContent: 'center', borderRadius: 10, borderWidth: 1, borderColor: ghost || disabled ? C.border : C.green, backgroundColor: disabled ? C.border2 : ghost ? C.white : C.green }}>
      <Text style={{ fontFamily: F.b, fontSize: 14, color: ghost || disabled ? C.text2 : C.white }}>{t}</Text>
    </Pressable>
  );
}
