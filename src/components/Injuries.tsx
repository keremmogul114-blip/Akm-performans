// Sakatlık listesi + bildirim formu. Sporcu bildirir; antrenör durum, aşama ve dönüş tarihini yönetir.
import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { BodyMap } from '@/components/BodyMap';
import { Btn, Card, Chip, Field, H2, Pill, Row, Sub } from '@/components/ui';
import { PillarFlow } from '@/components/ExosDecision';
import { Injury, injuryTitle, KINDS, RTP, STATUS, useInjuries } from '@/data/injury';
import { diffDays, parseTr, today, trDate } from '@/lib/dates';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

const toneColor = { bad: C.bad, warn: C.warn, run: '#1F4E9B', ok: C.green };

export function InjuryPanel({ athleteId, coach }: { athleteId: string; coach?: boolean }) {
  const { list, err, reload } = useInjuries(athleteId);
  const [open, setOpen] = useState(false);
  const [showOld, setShowOld] = useState(false);
  if (!list) return <ActivityIndicator color={C.green} />;
  const active = list.filter((i) => i.status !== 'iyilesti');
  const old = list.filter((i) => i.status === 'iyilesti');

  return (
    <>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <H2>{coach ? 'Sakatlıklar' : 'Aktif durumlar'}</H2>
          {!open && <Btn title={coach ? '+ Sakatlık ekle' : '+ Ağrı / sakatlık bildir'} kind={coach ? 'ghost' : 'primary'} onPress={() => setOpen(true)} style={{ minHeight: 40 }} />}
        </Row>
        {err ? <Sub style={{ color: C.bad }}>{err}</Sub> : null}
        {active.length > 0 && <BodyMap marks={active.map((i) => ({ region: i.region, side: i.side, tone: toneColor[STATUS[i.status].tone] }))} width={300} />}
        {active.length === 0 && !err && <Sub style={{ fontSize: 14 }}>Aktif sakatlık yok.</Sub>}
        {active.map((i) => <Item key={i.id} i={i} coach={coach} onChange={reload} />)}
        {active.length > 0 && <PillarFlow regions={[...new Set(active.map((i) => i.region))]} />}
        {old.length > 0 && (
          <Pressable accessibilityRole="button" onPress={() => setShowOld(!showOld)}>
            <Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>{showOld ? 'Geçmişi gizle' : `Geçmiş sakatlıklar (${old.length})`}</Text>
          </Pressable>
        )}
        {showOld && old.map((i) => <Item key={i.id} i={i} coach={coach} onChange={reload} />)}
      </Card>
      {open && <Report athleteId={athleteId} coach={coach} onDone={() => { setOpen(false); reload(); }} onCancel={() => setOpen(false)} />}
    </>
  );
}

function Item({ i, coach, onChange }: { i: Injury; coach?: boolean; onChange: () => void }) {
  const [edit, setEdit] = useState(false);
  const [st, setSt] = useState(i.status);
  const [stage, setStage] = useState(i.rtp_stage);
  const [ret, setRet] = useState(i.expected_return ? trDate(i.expected_return) : '');
  const [note, setNote] = useState(i.coach_note ?? '');
  const [msg, setMsg] = useState('');
  const s = STATUS[i.status];
  const days = diffDays(i.started_on, today());

  const save = async () => {
    const er = ret.trim() ? parseTr(ret) : null;
    if (ret.trim() && !er) return setMsg('Tarihi GG.AA.YYYY yaz.');
    const { error } = await supabase.from('injuries').update({
      status: st, rtp_stage: st === 'iyilesti' ? 6 : stage, expected_return: er, coach_note: note.trim() || null, updated_at: new Date().toISOString(),
    }).eq('id', i.id);
    if (error) return setMsg(trError(error.message));
    setEdit(false); onChange();
  };

  return (
    <View style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 10, gap: 6 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{injuryTitle(i)}</Text>
          <Sub>{[i.kind, i.pain != null ? `ağrı ${i.pain}/10` : null, `${trDate(i.started_on)} (${days} gün)`].filter(Boolean).join(' · ')}</Sub>
        </View>
        <Pill text={s.l} tone={s.tone} />
      </Row>
      {i.status !== 'bildirildi' && (
        <View style={{ gap: 4 }}>
          <View style={{ flexDirection: 'row', gap: 3 }}>
            {RTP.slice(1).map((_, k) => <View key={k} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: k < i.rtp_stage ? C.green : C.border3 }} />)}
          </View>
          <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Sahaya dönüş: {i.rtp_stage}/6 · {RTP[i.rtp_stage]}{i.expected_return ? ` · tahmini dönüş ${trDate(i.expected_return)}` : ''}</Text>
        </View>
      )}
      {i.note ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text2 }}>Sporcu: {i.note}</Text> : null}
      {i.coach_note && !edit ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.greenDark }}>Antrenör: {i.coach_note}</Text> : null}
      {coach && !edit && <Pressable accessibilityRole="button" onPress={() => setEdit(true)} style={{ minHeight: 44, alignSelf: 'flex-start', justifyContent: 'center' }}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>Durumu güncelle</Text></Pressable>}
      {coach && edit && (
        <View style={{ gap: 8, backgroundColor: C.bg, borderRadius: 10, padding: 10 }}>
          <Row style={{ flexWrap: 'wrap' }}>
            {(Object.keys(STATUS) as Injury['status'][]).map((k) => <Chip key={k} text={STATUS[k].l} on={st === k} onPress={() => setSt(k)} />)}
          </Row>
          <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Sahaya dönüş aşaması</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {RTP.map((r, k) => <Chip key={k} text={`${k}. ${r}`} on={stage === k} onPress={() => setStage(k)} />)}
          </View>
          <Row style={{ alignItems: 'flex-start', flexWrap: 'wrap' }}>
            <View style={{ width: 170 }}><Field label="Tahmini dönüş" value={ret} onChangeText={setRet} placeholder="GG.AA.YYYY" /></View>
            <View style={{ flexBasis: 240, flexGrow: 1 }}><Field label="Antrenör notu" value={note} onChangeText={setNote} placeholder="Ör. fizyoterapist kontrolü cuma" /></View>
          </Row>
          <Row>
            <Btn title="Kaydet" onPress={save} style={{ flex: 1 }} />
            <Btn title="Vazgeç" kind="ghost" onPress={() => setEdit(false)} style={{ flex: 1 }} />
          </Row>
          {msg ? <Sub style={{ color: C.bad }}>{msg}</Sub> : null}
        </View>
      )}
    </View>
  );
}

function Report({ athleteId, coach, onDone, onCancel }: { athleteId: string; coach?: boolean; onDone: () => void; onCancel: () => void }) {
  const [sel, setSel] = useState<{ region: string; side: 'Sağ' | 'Sol' | 'Orta' }[]>([]);
  const [kind, setKind] = useState<string | null>(null);
  const [pain, setPain] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!sel.length) return setMsg('Haritadan ağrıyan bölgeye dokun.');
    if (pain == null) return setMsg('Ağrı şiddetini seç.');
    setBusy(true);
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from('injuries').insert(sel.map((x) => ({
      athlete_id: athleteId, region: x.region, side: x.side, kind, pain, note: note.trim() || null, reported_by: u.user?.id ?? null,
      status: coach ? 'aktif' : 'bildirildi', rtp_stage: coach ? 1 : 0,
    })));
    setBusy(false);
    if (error) return setMsg(/injuries/.test(error.message) ? 'Kaydedilemedi: 0009 dosyası çalıştırılmamış olabilir.' : trError(error.message));
    onDone();
  };
  return (
    <Card>
      <H2>{coach ? 'Sakatlık ekle' : 'Ağrı / sakatlık bildir'}</H2>
      <Sub style={{ fontSize: 13 }}>Ağrıyan yerlere dokun; birden fazla bölge seçebilirsin, tekrar dokununca seçim kalkar. Ön görünümde senin sağın solda kalır.</Sub>
      <View style={{ alignItems: 'center' }}><BodyMap sel={sel} width={340} onSel={(region, side) => {
        setSel((cur) => cur.some((x) => x.region === region && x.side === side) ? cur.filter((x) => !(x.region === region && x.side === side)) : [...cur, { region, side }]);
        setMsg('');
      }} /></View>
      {sel.length > 0 && <Text style={{ fontFamily: F.b, fontSize: 15, color: C.bad, textAlign: 'center' }}>{sel.map((x) => injuryTitle(x)).join(' · ')}</Text>}
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Ağrı şiddeti (0 yok · 10 dayanılmaz)</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {Array.from({ length: 11 }, (_, k) => <Chip key={k} text={String(k)} on={pain === k} onPress={() => setPain(k)} />)}
      </View>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Türü (biliyorsan)</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {KINDS.map((k) => <Chip key={k} text={k} on={kind === k} onPress={() => setKind(kind === k ? null : k)} />)}
      </View>
      <Field label="Nasıl oldu, ne zaman ağrıyor?" value={note} onChangeText={setNote} multiline placeholder="Ör. sprintte çekme hissi, merdiven inerken ağrıyor" style={{ minHeight: 70, textAlignVertical: 'top', paddingTop: 12 }} />
      {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>{msg}</Text> : null}
      <Row>
        <Btn title={busy ? 'Gönderiliyor…' : coach ? (sel.length > 1 ? `${sel.length} bölgeyi kaydet` : 'Kaydet') : 'Antrenörüme gönder'} onPress={send} disabled={busy} style={{ flex: 1 }} />
        <Btn title="Vazgeç" kind="ghost" onPress={onCancel} style={{ flex: 1 }} />
      </Row>
      {!coach && <Sub>Şiddetli ağrı, şişlik ya da yük verememe varsa antrenmanı bırak ve bir sağlık profesyoneline başvur.</Sub>}
    </Card>
  );
}
