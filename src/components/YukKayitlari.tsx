// Antrenör: dönemin antrenmanları, eksik süre / RPE, düzeltme ve geçmişi, çift kayıt sorusu. Hiçbir kayıt silinmez.
import { useCallback, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Notice } from '@/components/kit';
import { Btn, Card, Chip, Choice, Field, H2, Row, Sub } from '@/components/ui';
import { ciftKarar, duzelt, Duzeltme, loadDuzeltme } from '@/data/tracking';
import { ciftAdaylari, icYuk, kimlik, sayilan, Tur, TURLER, Yuk } from '@/data/yuk';
import { trDate } from '@/lib/dates';
import { C, F, num2 } from '@/theme';

const EKSIK = { tam: '', rpe_eksik: 'Zorluk yazılmadı', sure_eksik: 'Süre yazılmadı', ikisi_eksik: 'Süre ve zorluk yazılmadı' };
const ALAN = { sure: 'Süre', rpe: 'Zorluk', tur: 'Tür', cift: 'Çift kayıt' };
const turAdi = (k: string | null) => TURLER.find((t) => t.k === k)?.l ?? k;
const deger = (d: Duzeltme) => (d.field === 'cift' ? (d.new_value?.startsWith('ayni') ? 'aynı antrenman, toplamdan çıkarıldı' : 'ayrı antrenman')
  : `${(d.field === 'tur' ? turAdi(d.old_value) : d.old_value) ?? 'boş'} → ${(d.field === 'tur' ? turAdi(d.new_value) : d.new_value) ?? 'boş'}`);
const ozet = (y: Yuk) => [turAdi(y.kind), y.minutes != null ? `${y.minutes} dk` : null, y.rpe != null ? `zorluk ${y.rpe}/10` : null, y.load_au != null ? `${num2(y.load_au)} AU` : null].filter(Boolean).join(' · ');

export function YukKayitlari({ athleteId, loads, all, onChanged }: { athleteId: string; loads: Yuk[]; all: Yuk[]; onChanged: () => void }) {
  const [log, setLog] = useState<Duzeltme[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [hep, setHep] = useState(false);
  const [err, setErr] = useState('');
  const oku = useCallback(() => { loadDuzeltme(athleteId).then(setLog).catch(() => setErr('Düzeltme geçmişi yüklenemedi. İnterneti kontrol et.')); }, [athleteId]);
  useEffect(() => { oku(); }, [oku]);
  const bitti = () => { setOpen(null); setErr(''); oku(); onChanged(); };
  const karar = async (a: Yuk, b: Yuk, ayni: boolean) => { if (await ciftKarar(b, a, ayni)) bitti(); else setErr('Kaydedilemedi. İnterneti kontrol edip tekrar dene.'); };

  const cift = log ? ciftAdaylari(all, log.filter((d) => d.field === 'cift')) : [];
  const say = new Set(sayilan(all).map(kimlik));
  const sirali = [...loads].sort((a, b) => Number(b.load_au == null) - Number(a.load_au == null) || b.day.localeCompare(a.day));
  const eksik = sirali.filter((y) => y.load_au == null).length;
  const liste = hep ? sirali : sirali.slice(0, Math.max(5, eksik));
  return (
    <Card style={{ gap: 10 }}>
      <H2>Antrenman kayıtları</H2>
      {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
      {cift.slice(0, 3).map(([a, b]) => (
        <Notice key={`${kimlik(a)}${kimlik(b)}`} tone="warn" title={`${trDate(a.day)} · Bu iki kayıt aynı antrenman mı?`}
          action={<Row style={{ flexWrap: 'wrap' }}>
            <Btn title="Evet, aynı" kind="ghost" label={`Evet, aynı antrenman: ${a.title} ve ${b.title}`} onPress={() => karar(a, b, true)} />
            <Btn title="Hayır, ayrı" kind="ghost" label={`Hayır, ayrı antrenman: ${a.title} ve ${b.title}`} onPress={() => karar(a, b, false)} />
          </Row>}>
          {`1. ${a.title} (${ozet(a)})\n2. ${b.title} (${ozet(b)})\nAynıysa yalnız birincisi toplama girer. Kayıt silinmez.`}
        </Notice>
      ))}
      {!loads.length ? <Sub style={{ fontSize: 14 }}>Bu dönemde antrenman kaydı yok.</Sub> : null}
      {eksik ? <Sub style={{ fontSize: 14, color: C.warn }}>{eksik} kaydın bilgisi eksik. Toplam yüke girmiyor; gerçek değeri biliyorsan yaz.</Sub> : null}
      {liste.map((y) => {
        const k = kimlik(y), gecmis = (log ?? []).filter((d) => kimlik(d) === k), dahil = say.has(k);
        return (
          <View key={k} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 10, gap: 6 }}>
            <Row style={{ alignItems: 'flex-start', gap: 10 }}>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{trDate(y.day)} · {y.title}</Text>
                <Sub>{ozet(y)}</Sub>
                {y.status !== 'tam' ? <Text style={{ fontFamily: F.b, fontSize: 13, color: C.warn }}>{EKSIK[y.status]}{y.scope === 'eski' ? ' · eski kayıt' : ''}</Text> : null}
                {!dahil ? <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text3 }}>Aynı antrenman: toplama girmiyor</Text> : null}
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`${trDate(y.day)} ${y.title}: düzelt`} onPress={() => setOpen(open === k ? null : k)}
                style={{ minHeight: 44, minWidth: 64, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>{open === k ? 'Kapat' : 'Düzelt'}</Text>
              </Pressable>
            </Row>
            {open === k ? <Duzelt y={y} onDone={bitti} /> : null}
            {gecmis.map((d) => <Sub key={d.id}>{new Date(d.at).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · {d.edited_by === athleteId ? 'Sporcu' : 'Antrenör'} · {ALAN[d.field]}: {deger(d)}</Sub>)}
            {!dahil && open === k ? <Btn title="Yeniden toplama ekle" kind="ghost" onPress={async () => {
              const i = y.same_as!.indexOf(':'), kalan = { source: y.same_as!.slice(0, i) as Yuk['source'], source_id: y.same_as!.slice(i + 1) };
              if (await ciftKarar(y, kalan, false)) bitti(); else setErr('Kaydedilemedi. İnterneti kontrol edip tekrar dene.');
            }} /> : null}
          </View>
        );
      })}
      {sirali.length > liste.length || hep ? <Btn title={hep ? 'Daha az göster' : `Bütün kayıtlar (${sirali.length})`} kind="ghost" onPress={() => setHep(!hep)} /> : null}
    </Card>
  );
}

function Duzelt({ y, onDone }: { y: Yuk; onDone: () => void }) {
  const [min, setMin] = useState(y.minutes != null ? String(y.minutes) : '');
  const [rpe, setRpe] = useState(y.rpe ?? 0);
  const [kind, setKind] = useState<Tur>(y.kind);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const dk = Number(min), yuk = icYuk(dk, rpe);
  const v = { ...(dk && dk !== y.minutes ? { minutes: dk } : {}), ...(rpe && rpe !== y.rpe ? { rpe } : {}), ...(kind !== y.kind ? { kind } : {}) };
  const ok = Object.keys(v).length > 0 && dk <= 600;
  return (
    <View style={{ gap: 10, backgroundColor: C.bg, borderRadius: 12, padding: 12 }}>
      <Field label="Süre (dakika)" value={min} onChangeText={(t) => setMin(t.replace(/\D/g, '').slice(0, 3))} keyboardType="number-pad" placeholder="Bilmiyorsan boş bırak" />
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Zorluk (RPE)</Text>
      {[0, 5].map((o) => <View key={o} style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3, 4, 5].map((n) => <Choice key={n} label={String(n + o)} a11y={`Zorluk ${n + o}`} on={rpe === n + o} onPress={() => setRpe(n + o)} style={{ flex: 1, paddingHorizontal: 2 }} />)}
      </View>)}
      <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Tür</Text>
      <Row style={{ flexWrap: 'wrap' }}>{TURLER.map((t) => <Chip key={t.k} text={t.l} on={kind === t.k} onPress={() => setKind(t.k)} />)}</Row>
      <Sub>{yuk != null ? `Yük: ${dk} × ${rpe} = ${yuk} AU` : 'Süre ve zorluk birlikte yazılınca yük hesaplanır.'} Eski değer geçmişte kalır.</Sub>
      {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
      <Btn title={busy ? 'Kaydediliyor…' : 'Düzeltmeyi kaydet'} disabled={!ok || busy} onPress={async () => {
        setBusy(true); setErr('');
        const done = await duzelt(y, v);
        setBusy(false);
        if (done) onDone(); else setErr('Kaydedilemedi. İnterneti kontrol edip tekrar dene.');
      }} />
    </View>
  );
}
