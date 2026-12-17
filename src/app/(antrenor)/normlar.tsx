// Antrenör: test normları. Yaş aralığı + cinsiyet için 4 eşik; takım verisinden öneri alınabilir.
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

import { Btn, Card, Chip, H2, Row, Screen, Segmented, Sub, SubTabs } from '@/components/ui';
import { C_TEST_TABS } from '@/data/tabs';
import { clearNormCache, LEVELS, NormRow, suggest } from '@/data/norms';
import { catLabel, sectionOf, SECTIONS, TEST_CATALOG } from '@/data/tests';
import { supabase, trError } from '@/lib/supabase';
import { C, dec, F } from '@/theme';

type Edit = { id?: number; sex: 'E' | 'K' | 'H'; age_min: string; age_max: string; t: string[]; source: string };
const toEdit = (r: NormRow): Edit => ({ id: r.id, sex: r.sex, age_min: String(r.age_min), age_max: String(r.age_max), t: [r.t1, r.t2, r.t3, r.t4].map((x) => String(x).replace('.', ',')), source: r.source ?? '' });
const n = (s: string) => Number(s.replace(',', '.'));

export default function Normlar() {
  const [cat, setCat] = useState<string>('SÜRAT · ÇEVİKLİK');
  const [key, setKey] = useState('s30');
  const [all, setAll] = useState<NormRow[] | null>(null);
  const [rows, setRows] = useState<Edit[]>([]);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<{ v: number; sex: string | null; age: number | null }[]>([]);

  const load = async () => {
    const { data: d, error } = await supabase.from('test_norms').select('*').order('age_min');
    setAll(error ? [] : (d as NormRow[]) ?? []);
    if (error) setMsg({ ok: false, t: 'Normlar okunamadı: önce 0009 dosyasını çalıştır.' });
  };
  useEffect(() => { load(); }, []);
  useEffect(() => { if (all) setRows(all.filter((r) => r.test_key === key).map(toEdit)); }, [all, key]);

  // Takımdaki herkesin bu testteki son değeri (öneri için)
  useEffect(() => {
    (async () => {
      const [{ data: t }, { data: p }] = await Promise.all([
        supabase.from('test_results').select('athlete_id, value, tested_on').eq('test_key', key).order('tested_on', { ascending: false }),
        supabase.from('profiles').select('id, sex, birth_year').eq('role', 'sporcu'),
      ]);
      const ps = new Map((p ?? []).map((x) => [x.id as string, x as { sex: string | null; birth_year: number | null }]));
      const seen = new Set<string>(); const out: typeof data = [];
      for (const r of (t ?? []) as { athlete_id: string; value: number; tested_on: string }[]) {
        if (seen.has(r.athlete_id)) continue; seen.add(r.athlete_id);
        const pr = ps.get(r.athlete_id);
        out.push({ v: Number(r.value), sex: pr?.sex ?? null, age: pr?.birth_year ? Number(r.tested_on.slice(0, 4)) - pr.birth_year : null });
      }
      setData(out);
    })();
  }, [key]);

  const test = TEST_CATALOG.find((x) => x.key === key)!;
  const set = (i: number, patch: Partial<Edit>) => { setMsg(null); setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r))); };
  const fit = (r: Edit) => data.filter((d) => (r.sex === 'H' || d.sex === r.sex) && d.age != null && d.age >= n(r.age_min) && d.age <= n(r.age_max)).map((d) => d.v);

  const save = async () => {
    for (const r of rows) {
      const t = r.t.map(n);
      if (t.some((x) => !Number.isFinite(x)) || !r.t.every((x) => x.trim())) return setMsg({ ok: false, t: 'Her satırda 4 eşik de dolu olmalı.' });
      const ok = test.lowBetter ? t.every((x, i) => i === 0 || x >= t[i - 1]) : t.every((x, i) => i === 0 || x <= t[i - 1]);
      if (!ok) return setMsg({ ok: false, t: test.lowBetter ? 'Bu testte düşük iyi: eşikler soldan sağa artmalı.' : 'Bu testte yüksek iyi: eşikler soldan sağa azalmalı.' });
    }
    setBusy(true);
    const old = (all ?? []).filter((r) => r.test_key === key).map((r) => r.id!).filter((id) => !rows.some((x) => x.id === id));
    if (old.length) await supabase.from('test_norms').delete().in('id', old);
    const body = rows.map((r) => ({
      ...(r.id ? { id: r.id } : {}), test_key: key, sex: r.sex, age_min: n(r.age_min) || 0, age_max: n(r.age_max) || 99,
      t1: n(r.t[0]), t2: n(r.t[1]), t3: n(r.t[2]), t4: n(r.t[3]), source: r.source.trim() || null,
    }));
    // Var olanlar güncellenir, yeniler eklenir (ayrı istek: toplu eklemede boş id gönderilmesin)
    const olds = body.filter((b) => 'id' in b), news = body.filter((b) => !('id' in b));
    const r1 = olds.length ? await supabase.from('test_norms').upsert(olds) : { error: null };
    const r2 = !r1.error && news.length ? await supabase.from('test_norms').insert(news) : { error: null };
    const error = r1.error ?? r2.error;
    setBusy(false);
    if (error) return setMsg({ ok: false, t: error.code === '23505' ? 'Aynı cinsiyet ve yaş aralığı iki kez girilmiş.' : trError(error.message) });
    clearNormCache(); await load();
    setMsg({ ok: true, t: `${test.name} normları kaydedildi. Sporcuların sonuçları artık bu eşiklere göre etiketlenir.` });
  };

  const pickCat = (c: string) => { setCat(c); const f = TEST_CATALOG.find((x) => x.cat === c); if (f) setKey(f.key); };
  const has = new Set((all ?? []).map((r) => r.test_key));
  return (
    <Screen title="Test normları" sub="Her sonuç yaşa ve cinsiyete göre Çok iyi · İyi · Ortalama · Ort. altı · Zayıf olarak etiketlenir" maxWidth={1000}>
      <SubTabs items={C_TEST_TABS} />
      <Segmented items={SECTIONS.map((x) => ({ k: x.k, l: x.l }))} value={sectionOf(cat)} onChange={(k) => pickCat(SECTIONS.find((x) => x.k === k)!.cats[0])} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {SECTIONS.find((x) => x.k === sectionOf(cat))!.cats.map((c) => <Chip key={c} text={catLabel(c)} on={cat === c} onPress={() => pickCat(c)} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {TEST_CATALOG.filter((x) => x.cat === cat).map((x) => <Chip key={x.key} text={has.has(x.key) ? `${x.short ?? x.name} ✓` : x.short ?? x.name} on={key === x.key} onPress={() => setKey(x.key)} />)}
      </View>

      {!all ? <ActivityIndicator color={C.green} /> : (
        <Card>
          <H2>{test.name} ({test.unit})</H2>
          <Sub style={{ fontSize: 13 }}>{test.lowBetter ? 'Düşük değer daha iyi. “Çok iyi” için değer ≤ 1. eşik.' : 'Yüksek değer daha iyi. “Çok iyi” için değer ≥ 1. eşik.'} Takımda bu testin sonucu olan {data.length} sporcu var.</Sub>
          {rows.length === 0 && <Sub style={{ fontSize: 14 }}>Bu test için norm yok. Satır ekle.</Sub>}
          {rows.map((r, i) => {
            const vals = fit(r);
            return (
              <View key={i} style={{ borderWidth: 1, borderColor: C.border2, borderRadius: 12, padding: 12, gap: 10 }}>
                <Row style={{ flexWrap: 'wrap' }}>
                  {(['H', 'E', 'K'] as const).map((s) => <Chip key={s} text={s === 'H' ? 'Herkes' : s === 'E' ? 'Erkek' : 'Kadın'} on={r.sex === s} onPress={() => set(i, { sex: s })} />)}
                  <Small label="Yaş" v={r.age_min} on={(v) => set(i, { age_min: v })} a11y={`${i + 1}. satır en küçük yaş`} />
                  <Text style={{ color: C.text3 }}>–</Text>
                  <Small v={r.age_max} on={(v) => set(i, { age_max: v })} a11y={`${i + 1}. satır en büyük yaş`} />
                  <Pressable accessibilityRole="button" onPress={() => setRows(rows.filter((_, j) => j !== i))} style={{ marginLeft: 'auto' }} hitSlop={6}>
                    <Text style={{ fontFamily: F.b, fontSize: 14, color: C.bad }}>Sil</Text>
                  </Pressable>
                </Row>
                <Row style={{ flexWrap: 'wrap', alignItems: 'flex-end' }}>
                  {[0, 1, 2, 3].map((j) => (
                    <View key={j} style={{ gap: 4 }}>
                      <Text style={{ fontFamily: F.b, fontSize: 11, color: C.text3 }}>{LEVELS[j]} {test.lowBetter ? '≤' : '≥'}</Text>
                      <Small v={r.t[j]} on={(v) => set(i, { t: r.t.map((x, k) => (k === j ? v : x)) })} a11y={`${i + 1}. satır ${LEVELS[j]} eşiği`} w={86} />
                    </View>
                  ))}
                  <Text style={{ fontFamily: F.b, fontSize: 11, color: C.text3, paddingBottom: 12 }}>altı: Zayıf</Text>
                </Row>
                <Row style={{ flexWrap: 'wrap' }}>
                  <Btn title={`Takım verisinden öner (${vals.length} kişi)`} kind="ghost" disabled={vals.length < 5}
                    onPress={() => set(i, { t: suggest(vals, test.lowBetter).map((x) => dec(x, test.dp)), source: `Takım verisi (${vals.length} sporcu)` })} />
                  {vals.length < 5 && <Sub>Öneri için bu aralıkta en az 5 sonuç gerekir.</Sub>}
                </Row>
                <TextInput value={r.source} onChangeText={(v) => set(i, { source: v })} placeholder="Kaynak (ör. makale, federasyon tablosu)" placeholderTextColor={C.border} accessibilityLabel={`${i + 1}. satır kaynak`}
                  style={{ height: 40, borderRadius: 10, borderWidth: 1, borderColor: C.border2, paddingHorizontal: 10, fontFamily: F.r, fontSize: 13, color: C.text }} />
              </View>
            );
          })}
          <Row style={{ flexWrap: 'wrap' }}>
            <Btn title="+ Satır ekle" kind="ghost" onPress={() => setRows([...rows, { sex: 'H', age_min: '13', age_max: '14', t: ['', '', '', ''], source: '' }])} />
            <Btn title={busy ? 'Kaydediliyor…' : 'Normları kaydet'} onPress={save} disabled={busy} style={{ minWidth: 200 }} />
          </Row>
          {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text> : null}
        </Card>
      )}
      <Sub>Öneri, takımındaki sporcuların son sonuçlarını beşe böler (en iyi %20 Çok iyi … en düşük %20 Zayıf). Yayınlanmış bir norm tablon varsa onu girmen daha doğru olur.</Sub>
    </Screen>
  );
}

function Small({ label, v, on, a11y, w = 56 }: { label?: string; v: string; on: (v: string) => void; a11y: string; w?: number }) {
  return (
    <Row style={{ gap: 6 }}>
      {label ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>{label}</Text> : null}
      <TextInput value={v} onChangeText={(t) => on(t.replace('.', ',').replace(/[^0-9,]/g, ''))} keyboardType="decimal-pad" accessibilityLabel={a11y}
        style={{ width: w, height: 40, borderRadius: 10, borderWidth: 1, borderColor: v ? C.border : C.border2, paddingHorizontal: 10, fontFamily: F.s, fontSize: 14, color: C.text }} />
    </Row>
  );
}
