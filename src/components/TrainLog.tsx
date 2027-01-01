// Antrenman günlüğü listesi: bir sporcunun seansları (koyu kartlar) + yeni seans oluşturma.
// Sporcu kendi seansını, antrenör plan seansı oluşturur (boş ya da şablondan). Veli yalnız görür.
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { EmptyState } from '@/components/kit';
import { DARK as D, DarkBtn, DarkInput, Role, TrainSessionCard } from '@/components/TrainSessionCard';
import { Card, Chip, Row, Sub } from '@/components/ui';
import { cloneSession, createSession, deleteTemplate, MetricType, newBlock, TSession, useMetricTypes, useSessions, useTemplates, uuid } from '@/data/trainlog';
import { Tur, TURLER } from '@/data/yuk';
import { addDays, parseTr, today, trDate } from '@/lib/dates';
import { C, F } from '@/theme';

const RANGES = [{ k: 14, l: '2 hafta' }, { k: 42, l: '6 hafta' }, { k: 120, l: '4 ay' }];

export function TrainLog({ athleteId, role, athletes, limit }: { athleteId: string; role: Role; athletes?: { id: string; name: string }[]; limit?: number }) {
  const [back, setBack] = useState(limit ? 14 : 42);
  const { list, setList, err } = useSessions(athleteId, addDays(today(), -back), addDays(today(), 60));
  const { types } = useMetricTypes();
  const tpl = useTemplates(role === 'antrenor');
  const [creating, setCreating] = useState(false);
  const replace = (id: string, s: TSession | null) => setList((l) => (l ?? []).flatMap((x) => (x.id === id ? (s ? [s] : []) : [x])));
  const prepend = (s: TSession) => setList((l) => [s, ...(l ?? [])].sort((a, b) => b.day.localeCompare(a.day)));

  if (!list) return <Card><Sub>Yükleniyor…</Sub></Card>;
  const upcoming = list.filter((s) => s.day > today()).reverse();
  const past = list.filter((s) => s.day <= today());
  const shown = limit ? past.slice(0, limit) : past;

  const card = (s: TSession) => (
    <TrainSessionCard key={s.id} session={s} role={role} types={types} athletes={athletes}
      onChange={(n) => replace(s.id, n)} onCopied={prepend} onTemplate={tpl.reload} />
  );

  return (
    <View style={{ gap: 14 }}>
      {err ? <Sub style={{ color: C.bad }}>{err}</Sub> : null}
      {role !== 'veli' && (creating ? (
        <NewSession role={role} types={types ?? []} templates={tpl.list} athleteId={athleteId} onClose={() => setCreating(false)}
          onDeleteTemplate={async (id) => { await deleteTemplate(id); tpl.reload(); }}
          onCreated={(s) => { prepend(s); setCreating(false); }} />
      ) : (
        <Pressable onPress={() => setCreating(true)} accessibilityRole="button"
          style={{ paddingVertical: 14, borderRadius: 14, backgroundColor: C.black, alignItems: 'center' }}>
          <Text style={{ fontFamily: F.b, fontSize: 15, color: C.emerald }}>{role === 'antrenor' ? '+ Seans planla' : '+ Kendi seansımı oluştur'}</Text>
        </Pressable>
      ))}

      {upcoming.length > 0 && <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>Planlanan</Text>}
      {upcoming.map(card)}
      <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>Bugün ve öncesi</Text>
      {shown.length === 0 && <Card><EmptyState title="Bu aralıkta seans yok" text="Yukarıdan yeni seans ekleyebilir ya da aşağıdan daha uzun bir süre seçebilirsin." /></Card>}
      {shown.map(card)}
      {!limit && (
        <Row style={{ flexWrap: 'wrap' }}>
          <Sub>Geçmiş:</Sub>
          {RANGES.map((r) => <Chip key={r.k} text={r.l} on={back === r.k} onPress={() => setBack(r.k)} />)}
        </Row>
      )}
    </View>
  );
}

function NewSession({ role, types, templates, athleteId, onCreated, onClose, onDeleteTemplate }: {
  role: Role; types: MetricType[];
  templates: ReturnType<typeof useTemplates>['list']; athleteId: string; onCreated: (s: TSession) => void; onClose: () => void; onDeleteTemplate: (id: string) => void;
}) {
  const coach = role === 'antrenor';
  const [title, setTitle] = useState('');
  const [day, setDay] = useState(trDate(today()));
  const [typeId, setTypeId] = useState<string | null>(null);
  const [n, setN] = useState(4);
  const [kind, setKind] = useState<Tur | null>(null);
  const [tplId, setTplId] = useState<string | null>(null);
  const [e, setE] = useState('');
  const [busy, setBusy] = useState(false);
  const tp = templates.find((t) => t.id === tplId);

  const go = async () => {
    const d = parseTr(day);
    if (!d) return setE('Tarihi GG.AA.YYYY yaz.');
    const source = coach ? 'antrenor' : 'sporcu';
    let s: TSession;
    if (tp) s = { ...cloneSession(tp, athleteId, d, source), title: title.trim() || tp.title, kind };
    else {
      if (!title.trim()) return setE('Seans adı yaz (ör. Speed Endurance).');
      const id = uuid();
      const t = types.find((x) => x.id === typeId);
      s = { id, athlete_id: athleteId, day: d, title: title.trim().slice(0, 80), source, note: null, coach_note: null, kind, done_at: null, rpe: null, minutes: null,
        created_at: new Date().toISOString(), blocks: t ? [newBlock(id, t, 0, n, coach ? 'antrenor' : 'sporcu')] : [] };
    }
    setBusy(true);
    const r = await createSession(s);
    setBusy(false);
    if (r.error) return setE('Oluşturulamadı: ' + r.error.message);
    onCreated(s);
  };

  const chip = (on: boolean, label: string, press: () => void, key: string) => (
    <Pressable key={key} onPress={press} accessibilityRole="button" aria-selected={on}
      style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: on ? D.green : D.row, borderWidth: 1, borderColor: on ? D.green : D.line }}>
      <Text style={{ fontFamily: F.s, fontSize: 13, color: on ? C.black : D.text }}>{label}</Text>
    </Pressable>
  );

  return (
    <View style={{ backgroundColor: C.black, borderRadius: 14, padding: 16, gap: 12 }}>
      <Text style={{ fontFamily: F.h, fontSize: 17, color: D.text }}>{coach ? 'Yeni seans planla' : 'Kendi seansın'}</Text>
      {coach && templates.length > 0 && (
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: F.s, fontSize: 12, color: D.mute }}>Şablondan başla (isteğe bağlı)</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {chip(!tplId, 'Boş seans', () => setTplId(null), 'bos')}
            {templates.map((t) => chip(tplId === t.id, t.name, () => setTplId(t.id), t.id))}
          </View>
          {tp && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={{ flex: 1, fontFamily: F.r, fontSize: 13, color: D.mute }}>{tp.blocks.map((b) => `${b.name} • ${b.sets.length} sets`).join('  ·  ')}</Text>
              <Pressable onPress={() => { onDeleteTemplate(tp.id); setTplId(null); }}><Text style={{ fontFamily: F.b, fontSize: 12, color: D.bad }}>Şablonu sil</Text></Pressable>
            </View>
          )}
        </View>
      )}
      <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
        <DarkInput label="Seans adı" value={title} onChange={setTitle} placeholder={tp ? tp.title : 'ör. Speed Endurance'} />
        <DarkInput label="Tarih" value={day} onChange={setDay} placeholder="GG.AA.YYYY" w={130} />
      </View>
      <View style={{ gap: 6 }}>
        <Text style={{ fontFamily: F.s, fontSize: 12, color: D.mute }}>Antrenman türü (isteğe bağlı)</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{TURLER.map((t) => chip(kind === t.k, t.l, () => setKind(kind === t.k ? null : t.k), t.k))}</View>
      </View>
      {!tp && (
        <View style={{ gap: 6 }}>
          <Text style={{ fontFamily: F.s, fontSize: 12, color: D.mute }}>İlk egzersiz bloğu (sonra daha fazlasını ekleyebilirsin)</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {chip(!typeId, 'Şimdilik yok', () => setTypeId(null), 'yok')}
            {types.map((t) => chip(typeId === t.id, t.name, () => setTypeId(t.id), t.id))}
          </View>
          {typeId && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={{ fontFamily: F.s, fontSize: 13, color: D.text2 }}>Set sayısı</Text>
              {[2, 3, 4, 5, 6, 8].map((k) => chip(n === k, String(k), () => setN(k), 'n' + k))}
            </View>
          )}
        </View>
      )}
      {e ? <Text style={{ fontFamily: F.s, fontSize: 13, color: D.bad }}>{e}</Text> : null}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <DarkBtn t={busy ? 'Oluşturuluyor…' : 'Oluştur'} primary disabled={busy} on={go} />
        <DarkBtn t="Vazgeç" on={onClose} />
      </View>
    </View>
  );
}
