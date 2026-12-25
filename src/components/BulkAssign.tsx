// Salon programını birden çok sporcuya birlikte atama ve kayıtlı salon şablonları.
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { AthleteAlerts } from '@/components/AthleteAlerts';
import { FitPlanEditor } from '@/components/FitPlanEditor';
import { EmptyState, Notice } from '@/components/kit';
import { Btn, Card, Chip, H2, Row, Sub } from '@/components/ui';
import { FitDay } from '@/data/fitness';
import { trDate } from '@/lib/dates';
import { Profile, supabase } from '@/lib/supabase';
import { C, F } from '@/theme';

export type FitTemplate = { id: number; name: string; weeks: number; days: FitDay[]; created_at: string };

export function BulkAssign({ people, tpl, onClearTpl, preNoPlan }: { people: Profile[]; tpl: FitTemplate | null; onClearTpl: () => void; preNoPlan?: boolean }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [plans, setPlans] = useState<Set<string> | null>(null);
  const [grp, setGrp] = useState<string | null>(null);
  const [go, setGo] = useState(false);
  const [n, setN] = useState(0);
  const [err, setErr] = useState(false);
  const load = () => { setErr(false); setN(n + 1); };
  useEffect(() => {
    supabase.from('fit_plans').select('athlete_id').eq('active', true).then(({ data, error }) => { if (error) return setErr(true); setPlans(new Set(((data ?? []) as { athlete_id: string }[]).map((x) => x.athlete_id))); });
  }, [n]);
  const picked = useRef(false); // hazır seçim yalnız ilk açılışta
  const ready = !!plans && people.length > 0;
  useEffect(() => {
    if (ready && preNoPlan && !picked.current) { picked.current = true; setSel(new Set(people.filter((p) => !plans!.has(p.id)).map((p) => p.id))); }
  }, [ready]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const p of people) for (const g of new Set([p.team_name?.trim(), p.team_group].filter((x): x is string => !!x))) m.set(g, [...(m.get(g) ?? []), p.id]);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0], 'tr'));
  }, [people]);
  // Kimin programı olduğu bilinmeden atama yapılmaz
  if (err && !plans) return <Notice tone="bad" title="Programlar yüklenemedi" action={<Btn title="Tekrar dene" kind="ghost" onPress={load} />}>İnternet bağlantını kontrol et.</Notice>;
  if (!ready) return <ActivityIndicator color={C.green} />;
  const chosen = people.filter((p) => sel.has(p.id));
  const shown = people.filter((p) => !grp || groups.find(([g]) => g === grp)?.[1].includes(p.id));
  const shownIds = shown.map((p) => p.id), allOn = shownIds.length > 0 && shownIds.every((i) => sel.has(i));
  const flip = (ids: string[]) => { const s = new Set(sel); const all = ids.every((i) => s.has(i)); ids.forEach((i) => (all ? s.delete(i) : s.add(i))); setSel(s); };

  return (
    <>
      <AthleteAlerts people={chosen.map((p) => ({ id: p.id, name: p.full_name }))} advice />
      {tpl ? <Notice tone="info" title={`Şablon: ${tpl.name}`} action={go ? undefined : <Btn title="Şablonsuz devam et" kind="ghost" onPress={onClearTpl} />}>{tpl.weeks} hafta · {tpl.days.length} gün · {tpl.days.reduce((s, d) => s + d.items.length, 0)} hareket</Notice> : null}
      <Card>
        <Row style={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <H2>{sel.size ? `${sel.size} sporcu seçili` : 'Sporcuları seç'}</H2>
          {go ? <Btn title="Seçimi değiştir" kind="ghost" onPress={() => setGo(false)} style={{ minHeight: 44 }} /> : null}
        </Row>
        {go ? <Sub style={{ fontSize: 14 }}>{chosen.map((p) => p.full_name).join(', ')}</Sub> : (
          <>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Chip text={`Tümü (${people.length})`} on={!grp} onPress={() => setGrp(null)} />
              {groups.map(([g, ids]) => <Chip key={g} text={`${g} (${ids.length})`} on={grp === g} onPress={() => setGrp(g)} />)}
            </View>
            <Btn title={allOn ? 'Seçimi kaldır' : `Tümünü seç (${shown.length})`} kind="ghost" onPress={() => flip(shownIds)} style={{ alignSelf: 'flex-start', minHeight: 44 }} />
            {shown.map((p) => {
              const on = sel.has(p.id);
              return (
                <Pressable key={p.id} accessibilityRole="checkbox" aria-checked={on} accessibilityLabel={p.full_name} onPress={() => flip([p.id])}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderTopWidth: 1, borderColor: C.border3 }}>
                  <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: on ? 0 : 1.5, borderColor: C.text4, backgroundColor: on ? C.green : C.white, alignItems: 'center', justifyContent: 'center' }}>
                    {on ? <Text style={{ fontFamily: F.b, fontSize: 14, color: C.white }}>✓</Text> : null}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{p.athlete_no != null ? `#${p.athlete_no} · ` : ''}{p.full_name}</Text>
                    <Sub>{[p.team_group, p.team_name, plans!.has(p.id) ? 'aktif programı var' : 'programı yok'].filter(Boolean).join(' · ')}</Sub>
                  </View>
                </Pressable>
              );
            })}
            <Btn title={sel.size ? `${sel.size} sporcu için devam et` : 'Önce sporcu seç'} onPress={() => setGo(true)} disabled={!sel.size} />
          </>
        )}
      </Card>
      {go ? (
        <FitPlanEditor who="grup" name={`${sel.size} sporcu`} onChangeAthlete={() => setGo(false)} onAssigned={() => setN(n + 1)}
          bulk={chosen.map((p) => ({ id: p.id, name: p.full_name, hasPlan: plans!.has(p.id) }))} initial={tpl ? { title: tpl.name, weeks: tpl.weeks, days: tpl.days } : undefined} />
      ) : null}
    </>
  );
}

export function TemplateList({ onUse }: { onUse: (t: FitTemplate, mode: 'tek' | 'grup') => void }) {
  const [list, setList] = useState<FitTemplate[] | null>(null);
  const [err, setErr] = useState('');
  const [del, setDel] = useState<number | null>(null);
  const load = () => supabase.from('fit_templates').select('*').order('created_at', { ascending: false }).then(({ data, error }) => { setErr(error ? 'Şablonlar yüklenemedi.' : ''); setList((data as FitTemplate[]) ?? []); });
  useEffect(() => { load(); }, []);
  if (!list) return <ActivityIndicator color={C.green} />;
  return (
    <Card>
      <H2>Kayıtlı şablonlar</H2>
      {err ? <Notice tone="bad">{err}</Notice> : !list.length ? <EmptyState text="Henüz şablon yok. Bir program yazarken son adımda “Şablon olarak da kaydet”i işaretle." /> : null}
      {list.map((x) => (
        <View key={x.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 10, gap: 8 }}>
          <View>
            <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{x.name}</Text>
            <Sub>{x.weeks} hafta · {x.days.map((d, i) => `${d.name || `${i + 1}. gün`} (${d.items.length})`).join(' · ')} · {trDate(x.created_at.slice(0, 10))}</Sub>
          </View>
          <Row style={{ flexWrap: 'wrap' }}>
            {del === x.id ? (
              <>
                <Btn title="Evet, şablonu sil" kind="ghost" onPress={async () => { const { error } = await supabase.from('fit_templates').delete().eq('id', x.id); setDel(null); if (error) setErr('Şablon silinemedi.'); else load(); }} />
                <Btn title="Vazgeç" kind="ghost" onPress={() => setDel(null)} />
              </>
            ) : (
              <>
                <Btn title="Gruba yükle" onPress={() => onUse(x, 'grup')} />
                <Btn title="Tek sporcuya yükle" kind="ghost" onPress={() => onUse(x, 'tek')} />
                <Btn title="Sil" kind="ghost" onPress={() => setDel(x.id)} />
              </>
            )}
          </Row>
        </View>
      ))}
    </Card>
  );
}
