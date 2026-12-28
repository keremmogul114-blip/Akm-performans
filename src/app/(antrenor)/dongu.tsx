// Haftalık antrenman mikro döngüsü (haftada 1 maç). Grup başına MD günleri × plan satırları.
import { useEffect, useState } from 'react';
import { Text, TextInput, View } from 'react-native';

import { HScroll, stick } from '@/components/kit';
import { GroupPicker } from '@/components/GroupPicker';
import { PhaseBanner } from '@/components/PhaseBanner';
import { usePhases } from '@/data/season';
import { Btn, Card, Chip, Row, Screen, Sub, useWide } from '@/components/ui';
import { BASE, CYCLE_DAYS, CYCLE_DEFAULTS, CYCLE_ROWS, defaultsAll, posGroup, SEGMENTS, useCycle } from '@/data/cycle';
import { GROUPS } from '@/data/program';
import { useStore } from '@/data/store';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

const DW = 160;
const PLAN_TONE: Record<string, string> = { PERFORMANS: C.black, TOPARLANMA: '#1F4E9B', YÜKLENME: C.bad, TAPER: C.green };

export default function Dongu() {
  const { demo } = useStore();
  const wide = useWide();
  const [group, setGroup] = useState('Sporcu');
  const { list: phases } = usePhases(group);
  const { segs, setSegs, savedSegs } = useCycle(demo ? null : group);
  const [seg, setSeg] = useState(BASE);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [people, setPeople] = useState<{ id: string; name: string; position: string | null; squad: string | null }[]>([]);
  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').eq('team_group', group)
      .then(({ data }) => setPeople(((data ?? []) as { id: string; full_name: string; position: string | null; squad?: string | null }[])
        .map((p) => ({ id: p.id, name: p.full_name, position: p.position, squad: p.squad ?? null }))));
  }, [demo, group]);

  const base = segs[BASE];
  const rows = segs[seg] ?? {};
  const isBase = seg === BASE;
  const segInfo = SEGMENTS.find((x) => x.k === seg)!;
  const members = seg.startsWith('poz:') ? people.filter((p) => posGroup(p.position) === seg.slice(4))
    : null;
  const unknownPos = people.filter((p) => !posGroup(p.position));

  const set = (d: string, k: string, v: string) => { setMsg(null); setSegs({ ...segs, [seg]: { ...rows, [d]: { ...(rows[d] ?? {}), [k]: v } } }); };
  const save = async () => {
    if (demo) return setMsg({ ok: true, t: 'Örnek modda kayıt yapılmaz.' });
    setBusy(true);
    const { error } = await supabase.from('cycle_days').upsert(
      CYCLE_DAYS.map((d) => ({ team_group: group, segment: seg, md_label: d, fields: rows[d] ?? {}, updated_at: new Date().toISOString() })),
      { onConflict: 'team_group,segment,md_label' });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: /cycle_days|segment/.test(error.message) ? 'Kaydedilemedi: önce 0007 ve 0008 dosyalarını Supabase SQL Editor’da çalıştır.' : trError(error.message) });
    setMsg({ ok: true, t: `${group} · ${segInfo.l} kaydedildi. Sporcular Program ekranında kendi bölmelerine göre görür.` });
  };
  const reset = () => {
    const d = defaultsAll();
    setSegs({ ...segs, [seg]: d[seg] ?? {} });
    setMsg({ ok: true, t: 'Varsayılan yüklendi; kaydetmeyi unutma.' });
  };

  const LW = wide ? 190 : 120; // telefonda satır adı dar ve sabit
  let lastSec = '';
  return (
    <Screen title="Haftalık antrenman döngüsü" sub="Haftada 1 maça göre · MD günleri maç takvimine göre otomatik oturur" maxWidth={1400}>
      <GroupPicker fixed="takim" value={group} onChange={(g) => { setGroup(g); setMsg(null); }} />
      <PhaseBanner list={phases} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SEGMENTS.map((x) => {
          const changed = x.k !== BASE && CYCLE_DAYS.some((d) => Object.values(segs[x.k]?.[d] ?? {}).some((v) => v?.trim()));
          return <Chip key={x.k} text={changed ? `${x.l} •` : x.l} on={seg === x.k} onPress={() => { setSeg(x.k); setMsg(null); }} />;
        })}
      </View>
      <Card style={{ gap: 6, backgroundColor: isBase ? C.white : C.greenLight }}>
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{segInfo.l}{!demo ? (savedSegs.includes(seg) ? ' · kayıtlı' : ' · henüz kaydedilmedi') : ''}</Text>
        <Sub style={{ fontSize: 13 }}>{segInfo.hint}{isBase ? '' : ' Boş bırakılan hücre Tümü planından gelir; yalnızca farklı olanı yaz.'}</Sub>
        {members && <Sub style={{ fontSize: 13 }}>{members.length ? `Bu bölmede: ${members.map((m) => m.name).join(', ')}` : 'Bu grupta bu bölmeye giren sporcu yok.'}</Sub>}
        {seg.startsWith('poz:') && unknownPos.length > 0 && <Sub style={{ fontSize: 13, color: C.warn }}>Mevkisi anlaşılamayanlar (profilde düzelt): {unknownPos.map((m) => m.name).join(', ')}</Sub>}
      </Card>
      <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
        <HScroll table>
          <View>
            <View style={{ flexDirection: 'row', backgroundColor: C.black }}>
              <Text style={[{ width: LW, padding: 12, fontFamily: F.b, fontSize: 12, color: C.onDark }, stick(C.black)]}>MD GÜNÜ</Text>
              {CYCLE_DAYS.map((d) => (
                <View key={d} style={{ width: DW, padding: 12 }}>
                  <Text style={{ fontFamily: F.hBlack, fontSize: 17, color: d === 'MD' ? C.emerald : C.white }}>{d}</Text>
                  <Text style={{ fontFamily: F.b, fontSize: 12, color: C.onDark }} numberOfLines={1}>{rows[d]?.tur || base[d]?.tur}</Text>
                </View>
              ))}
            </View>
            {CYCLE_ROWS.map((r) => {
              const head = r.sec !== lastSec && r.sec !== 'GÜN';
              lastSec = r.sec;
              return (
                <View key={r.k}>
                  {head && <Text style={{ paddingHorizontal: 12, paddingVertical: 6, backgroundColor: C.greenLight, fontFamily: F.b, fontSize: 12, color: C.greenDark }}>{r.sec}</Text>}
                  <View style={{ flexDirection: 'row', borderTopWidth: 1, borderColor: C.border3, alignItems: 'center' }}>
                    <Text style={[{ width: LW, paddingHorizontal: 12, paddingVertical: 8, fontFamily: F.s, fontSize: 13, color: C.text2 }, stick(C.white)]}>{r.l}</Text>
                    {CYCLE_DAYS.map((d) => {
                      const v = rows[d]?.[r.k] ?? '';
                      const inherited = isBase ? '' : base[d]?.[r.k] ?? '';
                      const tone = r.k === 'plan' ? PLAN_TONE[v.toLocaleUpperCase('tr')] : undefined;
                      return (
                        <View key={d} style={{ width: DW, padding: 4 }}>
                          <TextInput
                            accessibilityLabel={`${d} ${r.l}`}
                            value={v}
                            onChangeText={(t) => set(d, r.k, t)}
                            multiline={!r.short}
                            placeholder={(isBase ? CYCLE_DEFAULTS[d]?.[r.k] : inherited) || '—'}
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
        </HScroll>
      </Card>
      <Sub>Saha / salon için + ya da − yaz. Dışsal yükler maç değerinin yüzdesi olarak girilir (örn. HSR 60). Plan: PERFORMANS, TOPARLANMA, YÜKLENME, TAPER.</Sub>
      <Row style={{ flexWrap: 'wrap' }}>
        <Btn title={busy ? 'Kaydediliyor…' : `${group} · ${segInfo.l} kaydet`} onPress={save} disabled={busy} style={{ minWidth: 240 }} />
        <Btn title="Varsayılana dön" kind="ghost" onPress={reset} />
        {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text> : null}
      </Row>
    </Screen>
  );
}
