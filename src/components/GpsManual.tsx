// Antrenör: GPS değerlerini seans bazında elle girer. Kaydedilen veri onaylı sayılır ve sporcuya görünür.
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, TextInput, View } from 'react-native';

import { HScroll, stick } from '@/components/kit';
import { Btn, Card, Chip, Field, H2, Row, Sub } from '@/components/ui';
import { GROUPS, loadMatches } from '@/data/program';
import { useStore } from '@/data/store';
import { addDays, mdLabel, parseTr, today, trDate } from '@/lib/dates';
import { supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

type Ath = { id: string; athlete_no: number | null; full_name: string };
const COLS = [
  { key: 'duration_min', label: 'Süre (dk)', max: 200 },
  { key: 'total_distance', label: 'Mesafe (m)', max: 16000 },
  { key: 'hsr', label: 'HSR (m)', max: 4000 },
  { key: 'sprint_distance', label: 'Sprint (m)', max: 2000 },
  { key: 'max_velocity', label: 'Maks hız (km/sa)', max: 40 },
  { key: 'accelerations', label: 'İvme', max: 400, int: true },
  { key: 'decelerations', label: 'Yavaşlama', max: 400, int: true },
  { key: 'player_load', label: 'Player Load', max: 2000 },
  { key: 'high_metabolic_load', label: 'HML (m)', max: 6000 },
] as const;
type Key = (typeof COLS)[number]['key'];
const num = (t: string) => (t.trim() === '' ? null : Number(t.replace(',', '.')));

export function GpsManual({ onSaved }: { onSaved: () => void }) {
  const { profile } = useStore();
  const [group, setGroup] = useState('Sporcu');
  const [kind, setKind] = useState<'Antrenman' | 'Maç'>('Antrenman');
  const [date, setDate] = useState(trDate(today()));
  const [md, setMd] = useState('');
  const [aths, setAths] = useState<Ath[]>([]);
  const [vals, setVals] = useState<Record<string, Partial<Record<Key, string>>>>({});
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLoading(true);
    supabase.from('profiles').select('id, athlete_no, full_name').eq('role', 'sporcu').eq('team_group', group).order('athlete_no')
      .then(({ data }) => { setAths((data as Ath[]) ?? []); setVals({}); setLoading(false); });
  }, [group]);

  // MD gününü maç takviminden öner
  useEffect(() => {
    const d = parseTr(date);
    if (!d) return;
    loadMatches(group, addDays(d, -7), addDays(d, 7)).then((m) => {
      const l = mdLabel(d, m.map((x) => x.match_date));
      if (l) { setMd(l); if (l === 'MD') setKind('Maç'); }
    });
  }, [group, date]);

  const set = (id: string, k: Key, t: string) => setVals((v) => ({ ...v, [id]: { ...v[id], [k]: t.replace(/[^0-9.,]/g, '') } }));

  const save = async () => {
    setMsg('');
    const day = parseTr(date);
    if (!day) return setMsg('Tarihi GG.AA.YYYY biçiminde yaz.');
    const rows: Record<string, unknown>[] = [];
    for (const a of aths) {
      const v = vals[a.id];
      if (!v || COLS.every((c) => !v[c.key]?.trim())) continue;
      const row: Record<string, unknown> = { athlete_id: a.id, session_date: day };
      for (const c of COLS) {
        const n = num(v[c.key] ?? '');
        if (n == null) continue;
        if (Number.isNaN(n) || n < 0) return setMsg(`${a.full_name}: ${c.label} geçerli bir sayı değil.`);
        if (n > c.max) return setMsg(`${a.full_name}: ${c.label} ${c.max} üstünde görünüyor, kontrol et.`);
        row[c.key] = 'int' in c && c.int ? Math.round(n) : n;
      }
      rows.push(row);
    }
    if (!rows.length) return setMsg('En az bir sporcu için değer gir.');
    setBusy(true);
    const { data: doc, error } = await supabase.from('gps_documents').insert({
      file_path: 'elle', file_name: `Elle giriş · ${group} · ${trDate(day)}${md.trim() ? ` · ${md.trim()}` : ''}`,
      file_hash: `elle-${group}-${day}-${kind}-${md.trim()}-${Date.now()}`,
      team_group: group, session_kind: kind, session_date: day, md_label: md.trim() || null,
      status: 'onaylandi', approved_by: profile?.id, approved_at: new Date().toISOString(),
    }).select('id').single();
    if (error || !doc) {
      setBusy(false);
      return setMsg(error?.code === '23505' ? `${group} için ${trDate(day)} · ${kind}${md.trim() ? ` · ${md.trim()}` : ''} seansı zaten kayıtlı. Önce eskisini sil.` : 'Kaydedilemedi. İnternet bağlantını kontrol et.');
    }
    const { error: e2 } = await supabase.from('gps_data').insert(rows.map((r) => ({ ...r, document_id: doc.id })));
    if (e2) {
      await supabase.from('gps_documents').delete().eq('id', doc.id);
      setBusy(false);
      return setMsg('Değerler kaydedilemedi. Tekrar dene.');
    }
    await supabase.from('gps_audit').insert({ document_id: doc.id, action: 'elle_girdi', detail: { sporcu: rows.length } });
    setBusy(false); setVals({}); setMsg(`Kaydedildi · ${rows.length} sporcu. Sporcular kendi GPS ekranında görür.`);
    onSaved();
  };

  return (
    <Card>
      <H2>GPS verisini elle gir</H2>
      <Sub>Boş bıraktığın değer "belgede yok" olarak kalır. Kaydedilen veri onaylı sayılır ve sporcuya hemen görünür.</Sub>
      <Text style={{ fontFamily: F.b, fontSize: 12, color: C.text3 }}>GRUP</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {GROUPS.map((g) => <Chip key={g} text={g} on={group === g} onPress={() => setGroup(g)} />)}
      </View>
      <Row style={{ flexWrap: 'wrap' }}>
        {(['Antrenman', 'Maç'] as const).map((k) => <Chip key={k} text={k} on={kind === k} onPress={() => setKind(k)} />)}
      </Row>
      <Row style={{ alignItems: 'flex-start' }}>
        <Field label="Tarih" value={date} onChangeText={setDate} placeholder="GG.AA.YYYY" />
        <Field label="Seans (MD günü)" value={md} onChangeText={setMd} placeholder="MD-3" />
      </Row>

      {loading ? <ActivityIndicator color={C.green} /> : aths.length === 0 ? (
        <Sub style={{ fontSize: 14 }}>Bu grupta kayıtlı sporcu yok.</Sub>
      ) : (
        <HScroll table style={{ marginHorizontal: -4 }}>
          <View style={{ paddingHorizontal: 4 }}>
            <View style={{ flexDirection: 'row', gap: 6, paddingBottom: 6 }}>
              <Text style={[{ width: 130, fontFamily: F.b, fontSize: 12, color: C.text3 }, stick(C.white)]}>Sporcu</Text>
              {COLS.map((c) => <Text key={c.key} style={{ width: 88, fontFamily: F.b, fontSize: 12, color: C.text3 }}>{c.label}</Text>)}
            </View>
            {aths.map((a) => (
              <View key={a.id} style={{ flexDirection: 'row', gap: 6, alignItems: 'center', paddingVertical: 4, borderTopWidth: 1, borderColor: C.border3 }}>
                <Text style={[{ width: 130, fontFamily: F.s, fontSize: 13, color: C.text }, stick(C.white)]} numberOfLines={2}>{a.athlete_no} · {a.full_name}</Text>
                {COLS.map((c) => (
                  <TextInput key={c.key} value={vals[a.id]?.[c.key] ?? ''} onChangeText={(t) => set(a.id, c.key, t)} keyboardType="decimal-pad"
                    accessibilityLabel={`${a.full_name} ${c.label}`} placeholder="—" placeholderTextColor={C.text4}
                    style={{ width: 88, height: 40, borderRadius: 10, borderWidth: 1, borderColor: C.border, paddingHorizontal: 8, fontFamily: F.s, fontSize: 14, color: C.text, textAlign: 'right' }} />
                ))}
              </View>
            ))}
          </View>
        </HScroll>
      )}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.startsWith('Kaydedildi') ? C.greenDark : C.bad }}>{msg}</Text> : null}
      <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet ve sporculara göster'} onPress={save} disabled={busy || aths.length === 0} />
    </Card>
  );
}
