// Haftalık antrenman mikro döngüsü (haftada 1 maç). Grup başına MD günleri × plan satırları.
import { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';

import { Btn, Card, Chip, Row, Screen, Sub } from '@/components/ui';
import { CYCLE_DAYS, CYCLE_DEFAULTS, CYCLE_ROWS, useCycle } from '@/data/cycle';
import { GROUPS } from '@/data/program';
import { useStore } from '@/data/store';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

const LW = 190, DW = 160;
const PLAN_TONE: Record<string, string> = { PERFORMANS: C.black, TOPARLANMA: '#1F4E9B', YÜKLENME: C.bad, TAPER: C.green };

export default function Dongu() {
  const { demo } = useStore();
  const [group, setGroup] = useState('U17');
  const { rows, setRows, saved } = useCycle(demo ? null : group);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (d: string, k: string, v: string) => { setMsg(null); setRows({ ...rows, [d]: { ...rows[d], [k]: v } }); };
  const save = async () => {
    if (demo) return setMsg({ ok: true, t: 'Örnek modda kayıt yapılmaz.' });
    setBusy(true);
    const { error } = await supabase.from('cycle_days').upsert(
      CYCLE_DAYS.map((d) => ({ team_group: group, md_label: d, fields: rows[d], updated_at: new Date().toISOString() })),
      { onConflict: 'team_group,md_label' });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.message.includes('cycle_days') ? 'Kaydedilemedi: önce 0007 dosyasını Supabase SQL Editor’da çalıştır.' : trError(error.message) });
    setMsg({ ok: true, t: `${group} döngüsü kaydedildi. Sporcular Program ekranında günün çerçevesini görür.` });
  };

  let lastSec = '';
  return (
    <Screen title="Haftalık antrenman döngüsü" sub="Haftada 1 maça göre · MD günleri maç takvimine göre otomatik oturur" maxWidth={1400}>
      <Row style={{ flexWrap: 'wrap' }}>
        {GROUPS.map((g) => <Chip key={g} text={g} on={group === g} onPress={() => { setGroup(g); setMsg(null); }} />)}
        {!demo && <Sub>{saved ? 'Kayıtlı döngü' : 'Henüz kaydedilmedi · varsayılan şablon'}</Sub>}
      </Row>
      <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
        <ScrollView horizontal>
          <View>
            <View style={{ flexDirection: 'row', backgroundColor: C.black }}>
              <Text style={{ width: LW, padding: 12, fontFamily: F.b, fontSize: 12, color: C.onDark }}>MD GÜNÜ</Text>
              {CYCLE_DAYS.map((d) => (
                <View key={d} style={{ width: DW, padding: 12 }}>
                  <Text style={{ fontFamily: F.hBlack, fontSize: 16, color: d === 'MD' ? C.emerald : C.white }}>{d}</Text>
                  <Text style={{ fontFamily: F.b, fontSize: 11, color: C.onDark }} numberOfLines={1}>{rows[d]?.tur}</Text>
                </View>
              ))}
            </View>
            {CYCLE_ROWS.map((r) => {
              const head = r.sec !== lastSec && r.sec !== 'GÜN';
              lastSec = r.sec;
              return (
                <View key={r.k}>
                  {head && <Text style={{ paddingHorizontal: 12, paddingVertical: 6, backgroundColor: C.greenLight, fontFamily: F.b, fontSize: 11, letterSpacing: 0.6, color: C.greenDark }}>{r.sec}</Text>}
                  <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: C.border3, alignItems: 'center' }}>
                    <Text style={{ width: LW, paddingHorizontal: 12, fontFamily: F.s, fontSize: 13, color: C.text2 }}>{r.l}</Text>
                    {CYCLE_DAYS.map((d) => {
                      const v = rows[d]?.[r.k] ?? '';
                      const tone = r.k === 'plan' ? PLAN_TONE[v.toLocaleUpperCase('tr')] : undefined;
                      return (
                        <View key={d} style={{ width: DW, padding: 4 }}>
                          <TextInput
                            accessibilityLabel={`${d} ${r.l}`}
                            value={v}
                            onChangeText={(t) => set(d, r.k, t)}
                            multiline={!r.short}
                            placeholder={CYCLE_DEFAULTS[d]?.[r.k] || '—'}
                            placeholderTextColor={C.border}
                            keyboardType={['sure', 'mesafe', 'hsr', 'sprint'].includes(r.k) ? 'number-pad' : 'default'}
                            style={{
                              minHeight: r.short ? 36 : 56, borderRadius: 8, borderWidth: 1, borderColor: v ? C.border : C.border2,
                              paddingHorizontal: 8, paddingVertical: 6, fontFamily: tone ? F.b : F.r, fontSize: 13,
                              color: tone ? C.white : C.text, backgroundColor: tone ?? C.white,
                            }}
                          />
                        </View>
                      );
                    })}
                  </View>
                </View>
              );
            })}
          </View>
        </ScrollView>
      </Card>
      <Sub>Saha / salon için + ya da − yaz. Dışsal yükler maç değerinin yüzdesi olarak girilir (örn. HSR 60). Plan: PERFORMANS, TOPARLANMA, YÜKLENME, TAPER.</Sub>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Kaydediliyor…' : `${group} döngüsünü kaydet`} onPress={save} disabled={busy} style={{ minWidth: 240 }} />
        <Btn title="Varsayılan şablona dön" kind="ghost" onPress={() => { setRows(Object.fromEntries(CYCLE_DAYS.map((d) => [d, { ...CYCLE_DEFAULTS[d] }]))); setMsg({ ok: true, t: 'Varsayılan şablon yüklendi; kaydetmeyi unutma.' }); }} />
        {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text> : null}
      </Row>
    </Screen>
  );
}
