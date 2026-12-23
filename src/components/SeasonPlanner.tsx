// Yıllık plan: dönemler (hazırlık, müsabaka, geçiş, tatil) zaman çizelgesinde; haftalık hedef yük Takip'te görünür.
import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Btn, Card, Chip, Field, H2, Row, Sub } from '@/components/ui';
import { PlanScope } from '@/components/Ltad';
import { Grp, grpLabel, LTAD_ENABLED } from '@/data/ltad';
import { Block, BLOCKS, KINDS, periodization, Phase, PhaseKind, phaseOn, usePhases } from '@/data/season';
import { addDays, dateOf, diffDays, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F, fmt } from '@/theme';

type Form = { id: number | null; name: string; kind: PhaseKind; from: string; to: string; target: string; note: string; block: Block | null };
const empty = (from: string): Form => ({ id: null, name: '', kind: 'hazirlik', from: trDate(from), to: trDate(addDays(from, 41)), target: '', note: '', block: null });
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];

export function SeasonPlanner({ group }: { group: string }) {
  const [lg, setLg] = useState<Grp | null>(null);
  const { list, err, reload } = usePhases(group, lg);
  const [f, setF] = useState<Form>(empty(today()));
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  useEffect(() => { setF(empty(list?.length ? addDays(list[list.length - 1].ends_on, 1) : today())); setMsg(null); }, [group, list]);

  const save = async () => {
    const a = parseTr(f.from), b = parseTr(f.to);
    if (!f.name.trim()) return setMsg({ ok: false, t: 'Döneme bir ad ver (ör. Yaz hazırlık kampı).' });
    if (!a || !b) return setMsg({ ok: false, t: 'Tarihleri GG.AA.YYYY biçiminde yaz.' });
    if (b < a) return setMsg({ ok: false, t: 'Bitiş başlangıçtan önce olamaz.' });
    const clash = (list ?? []).find((p) => p.id !== f.id && p.starts_on <= b && p.ends_on >= a);
    if (clash) return setMsg({ ok: false, t: `"${clash.name}" ile tarihler çakışıyor.` });
    const t = f.target ? Number(f.target) : null;
    const row = { team_group: group, name: f.name.trim(), kind: f.kind, starts_on: a, ends_on: b, load_target: t, note: f.note.trim() || null, ...(lg || f.block || list?.some((p) => p.id === f.id && p.block) ? { ltad: lg, block: f.block } : {}) };
    const { error } = f.id ? await supabase.from('season_phases').update(row).eq('id', f.id) : await supabase.from('season_phases').insert(row);
    if (error) return setMsg({ ok: false, t: 'Kaydedilemedi.' });
    setMsg({ ok: true, t: f.id ? 'Dönem güncellendi.' : 'Dönem eklendi.' });
    reload();
  };
  const del = async () => {
    if (!f.id) return;
    if (!confirmDel) return setConfirmDel(true);
    await supabase.from('season_phases').delete().eq('id', f.id);
    setConfirmDel(false); reload();
  };
  const edit = (p: Phase) => { setF({ id: p.id, name: p.name, kind: p.kind, from: trDate(p.starts_on), to: trDate(p.ends_on), target: p.load_target ? String(p.load_target) : '', note: p.note ?? '', block: p.block ?? null }); setMsg(null); setConfirmDel(false); };

  // Zaman çizelgesi: ilk dönemin başından son dönemin sonuna (en az 12 ay)
  const ps = list ?? [];
  const start = ps.length ? ps[0].starts_on : today();
  const endRaw = ps.length ? ps[ps.length - 1].ends_on : addDays(today(), 364);
  const end = diffDays(start, endRaw) < 364 ? addDays(start, 364) : endRaw;
  const span = diffDays(start, end) + 1;
  const pos = (d: string) => `${(Math.max(0, Math.min(span, diffDays(start, d))) / span) * 100}%` as const;
  const months: string[] = [];
  for (let d = dateOf(start); d <= dateOf(end); d.setMonth(d.getMonth() + 1, 1)) months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`);
  const cur = phaseOn(ps);

  return (
    <>
      {err ? <Sub style={{ color: C.bad }}>{err}</Sub> : null}

      {group === 'Sporcu' ? <PlanScope value={lg} onChange={setLg} /> : null}
      {lg === 1 ? <Sub style={{ fontSize: 14 }}>Bu grupta sade ve genel gelişim odaklı bir yıl yeterlidir.</Sub> : null}
      <Card>
        <H2>{lg ? grpLabel(lg) : group} zaman çizelgesi</H2>
        {LTAD_ENABLED && periodization(ps) ? <Sub style={{ fontSize: 14 }}>{periodization(ps)}</Sub> : null}
        {ps.length === 0 ? <Sub style={{ fontSize: 14 }}>Henüz dönem yok. Aşağıdan ilk dönemi ekle.</Sub> : (
          <View style={{ gap: 6 }}>
            <View style={{ height: 18 }}>
              {months.map((m) => m >= start && <Text key={m} style={{ position: 'absolute', left: pos(m), fontFamily: F.r, fontSize: 11, color: C.text3 }}>{MONTHS[Number(m.slice(5, 7)) - 1]}</Text>)}
            </View>
            <View style={{ height: 40, borderRadius: 8, backgroundColor: C.border3, overflow: 'hidden' }}>
              {ps.map((p) => (
                <Pressable key={p.id} onPress={() => edit(p)} accessibilityRole="button" accessibilityLabel={`${p.name} düzenle`}
                  style={{ position: 'absolute', left: pos(p.starts_on), width: `${((diffDays(p.starts_on, p.ends_on) + 1) / span) * 100}%`, top: 0, bottom: 0,
                    backgroundColor: KINDS[p.kind].c, borderRightWidth: 2, borderColor: C.white, justifyContent: 'center', paddingHorizontal: 4, opacity: f.id === p.id ? 1 : 0.85 }}>
                  <Text numberOfLines={1} style={{ fontFamily: F.b, fontSize: 11, color: p.kind === 'tatil' ? C.text : C.white }}>{p.name}</Text>
                </Pressable>
              ))}
              {today() >= start && today() <= end && <View style={{ position: 'absolute', left: pos(today()), top: 0, bottom: 0, width: 2, backgroundColor: C.text }} />}
            </View>
            <Row style={{ flexWrap: 'wrap', gap: 12 }}>
              {(Object.keys(KINDS) as PhaseKind[]).map((k) => <Row key={k} style={{ gap: 6 }}><View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: KINDS[k].c }} /><Sub>{KINDS[k].l}</Sub></Row>)}
              <Row style={{ gap: 6 }}><View style={{ width: 2, height: 12, backgroundColor: C.text }} /><Sub>Bugün</Sub></Row>
            </Row>
          </View>
        )}
        {ps.map((p) => (
          <Pressable key={p.id} onPress={() => edit(p)} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8, backgroundColor: f.id === p.id ? C.greenLight : undefined }}>
            <View style={{ width: 8, height: 28, borderRadius: 3, backgroundColor: KINDS[p.kind].c }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{p.name}{cur?.id === p.id ? '  · şu an' : ''}</Text>
              <Sub>{BLOCKS.find((b) => b.k === p.block)?.l ?? KINDS[p.kind].l} · {trDate(p.starts_on)} – {trDate(p.ends_on)} · {Math.ceil((diffDays(p.starts_on, p.ends_on) + 1) / 7)} hafta{p.load_target ? ` · hedef ${fmt(p.load_target)} AU/hafta` : ''}</Sub>
              {p.note ? <Sub>{p.note}</Sub> : null}
            </View>
          </Pressable>
        ))}
      </Card>

      <Card>
        <H2>{f.id ? 'Dönemi düzenle' : 'Dönem ekle'}</H2>
        <Row style={{ flexWrap: 'wrap' }}>{(Object.keys(KINDS) as PhaseKind[]).map((k) => <Chip key={k} text={KINDS[k].l} on={f.kind === k} onPress={() => setF({ ...f, kind: k, block: null })} />)}</Row>
        {LTAD_ENABLED && lg !== 1 && BLOCKS.some((b) => b.kind === f.kind) ? (
          <View style={{ gap: 6 }}>
            <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Alt tür (isteğe bağlı)</Text>
            <Row style={{ flexWrap: 'wrap' }}>{BLOCKS.filter((b) => b.kind === f.kind).map((b) => <Chip key={b.k} text={b.l} on={f.block === b.k} onPress={() => setF({ ...f, block: f.block === b.k ? null : b.k })} />)}</Row>
          </View>
        ) : null}
        <Field label="Ad" value={f.name} onChangeText={(t) => setF({ ...f, name: t })} placeholder="ör. Yaz hazırlık kampı, 1. devre" maxLength={60} />
        <Row style={{ flexWrap: 'wrap' }}>
          <View style={{ minWidth: 140, flex: 1 }}><Field label="Başlangıç" value={f.from} onChangeText={(t) => setF({ ...f, from: t })} placeholder="GG.AA.YYYY" /></View>
          <View style={{ minWidth: 140, flex: 1 }}><Field label="Bitiş" value={f.to} onChangeText={(t) => setF({ ...f, to: t })} placeholder="GG.AA.YYYY" /></View>
          <View style={{ minWidth: 160, flex: 1 }}><Field label="Haftalık hedef yük (AU, sporcu başına)" value={f.target} onChangeText={(t) => setF({ ...f, target: t.replace(/[^0-9]/g, '').slice(0, 5) })} keyboardType="number-pad" placeholder="isteğe bağlı" /></View>
        </Row>
        <Field label="Not" value={f.note} onChangeText={(t) => setF({ ...f, note: t })} placeholder="ör. kuvvet ağırlıklı, haftada 2 maç" maxLength={500} />
        <Row style={{ flexWrap: 'wrap' }}>
          <Btn title={f.id ? 'Güncelle' : 'Ekle'} onPress={save} />
          {f.id ? <Btn title="Yeni dönem" kind="ghost" onPress={() => { setF(empty(addDays(ps[ps.length - 1]?.ends_on ?? today(), 1))); setConfirmDel(false); }} /> : null}
          {f.id ? <Btn title={confirmDel ? 'Emin misin? Sil' : 'Sil'} kind="ghost" onPress={del} /> : null}
          {msg && <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text>}
        </Row>
        <Sub>Hedef yük, Takip ekranındaki haftalık yük grafiğinde çizgi olarak görünür. Yük = dakika × zorluk (RPE).</Sub>
      </Card>
    </>
  );
}
