// Antrenör: bireysel danışanlar için paket, randevu ve ödeme takibi.
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, Text, TextInput, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { SlotsAdmin } from '@/components/SlotsAdmin';
import { ListBack } from '@/components/kit';
import { Btn, Card, Chip, Field, H2, Pill, Row, Screen, Segmented, Sub, useWide } from '@/components/ui';
import { WeekNav, WeekStrip } from '@/components/Week';
import { Appt, APPT_STATUS, apptTime, localDay, METHODS, pkgState, toIsoTime, tl, useClients } from '@/data/clients';
import { useStore } from '@/data/store';
import { addDays, dayShort, longDate, mondayOf, parseTr, today, trDate } from '@/lib/dates';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

type P = { id: string; name: string; group: string | null; avatar: string | null };

export default function Danisanlar() {
  const { demo } = useStore();
  const wide = useWide();
  const { data, err, reload } = useClients();
  const [people, setPeople] = useState<P[]>([]);
  const { a, tab: tab0 } = useLocalSearchParams<{ a?: string; tab?: string }>();
  const [sel, setSel] = useState<string | null>(a ?? null);
  const [tab, setTab] = useState<'randevu' | 'danisan' | 'saat'>(a || tab0 === 'danisan' ? 'danisan' : tab0 === 'saat' ? 'saat' : 'randevu');
  const pick = (id: string) => { setSel(id); if (wide) setTab('danisan'); };
  const [offset, setOffset] = useState(0);
  const start = addDays(mondayOf(today()), offset * 7);
  const [day, setDay] = useState(today());
  const [q, setQ] = useState('');
  const [reminded, setReminded] = useState<Record<number, 'ok' | 'hata'>>({});
  useEffect(() => { setDay(offset === 0 ? today() : start); }, [offset]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (demo) return;
    supabase.from('profiles').select('*').eq('role', 'sporcu').order('full_name')
      .then(({ data: d }) => setPeople((d ?? []).filter((x) => x.approved_at !== null).map((x) => ({ id: x.id, name: x.full_name || '—', group: x.team_group, avatar: x.avatar_path ?? null }))));
  }, [demo]);

  if (demo) return <Screen title="Paket ve randevu"><Card><Sub style={{ fontSize: 14 }}>Antrenör hesabınla giriş yap.</Sub></Card></Screen>;
  if (!data) return <Screen title="Paket ve randevu"><ActivityIndicator color={C.green} /></Screen>;

  const { pkgs, appts, pays } = data;
  const name = (id: string) => people.find((p) => p.id === id)?.name ?? 'Sporcu';
  const states = pkgs.map((p) => ({ p, s: pkgState(p, appts, pays) }));
  const debt = states.reduce((s, x) => s + Math.max(0, x.s.debt), 0);
  const month = today().slice(0, 7);
  const monthPaid = pays.filter((x) => x.paid_on.slice(0, 7) === month).reduce((s, x) => s + Number(x.amount), 0);
  const warns = states.filter((x) => x.s.warn);
  // Biten ve son 30 gündür yenilenmeyen paketler (sporcunun en yeni paketi bitmişse)
  const newest = new Map<string, string>();
  pkgs.forEach((p) => { if ((newest.get(p.athlete_id) ?? '') < p.starts_on) newest.set(p.athlete_id, p.starts_on); });
  const lapsed = states.filter((x) => x.s.done && newest.get(x.p.athlete_id) === x.p.starts_on && (!x.p.ends_on || x.p.ends_on >= addDays(today(), -30)));
  const remind = async (x: (typeof states)[number]) => {
    const { data: u } = await supabase.auth.getUser();
    const what = x.s.done ? 'paketin bitti' : x.s.left != null && x.s.left <= 2 ? `paketinde ${x.s.left} seans kaldı` : `paketin ${x.s.daysLeft} gün sonra bitiyor`;
    const { error } = await supabase.from('messages').insert({ sender_id: u.user?.id, athlete_id: x.p.athlete_id, kind: 'hatirlatma',
      body: `Merhaba, ${x.p.name} ${what}.${x.s.debt > 0 ? ` Kalan ödeme ${tl(x.s.debt)}.` : ''} Devam etmek istersen yeni paketi birlikte planlayalım.` });
    setReminded((r) => ({ ...r, [x.p.id]: error ? 'hata' : 'ok' }));
  };
  const dayAppts = appts.filter((a) => localDay(a.starts_at) === day).sort((a, b) => a.starts_at.localeCompare(b.starts_at));

  const setStatus = async (a: Appt, status: Appt['status']) => {
    await supabase.from('appointments').update({ status }).eq('id', a.id);
    // İptal edilen online randevunun saati yeniden boşa çıkar
    if (status === 'iptal') await supabase.from('availability_slots').update({ appointment_id: null }).eq('appointment_id', a.id);
    reload();
  };

  // Danışan listesi: paketi olanlar önce
  const withPkg = new Set(pkgs.map((p) => p.athlete_id));
  const list = people.filter((p) => (q ? p.name.toLocaleLowerCase('tr').includes(q.toLocaleLowerCase('tr')) : withPkg.has(p.id)));
  const cur = people.find((p) => p.id === sel);

  // Telefonda danışan ayrıntısı listenin yerine açılır
  if (cur && !wide) return (
    <Screen key="detay" title={cur.name} sub="Paket, ödeme ve randevuları" back={<ListBack onPress={() => setSel(null)} />}>
      <ClientDetail p={cur} data={data} onChange={reload} />
    </Screen>
  );

  return (
    <Screen key="liste" title="Paket ve randevu" sub="Bireysel danışanların seans, ödeme ve randevuları" maxWidth={1200}>
      {err ? <Sub style={{ color: C.bad, fontSize: 14 }}>{err}</Sub> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        <Stat l="Toplam alacak" v={tl(debt)} tone={debt > 0 ? 'warn' : 'ok'} />
        <Stat l="Bu ay tahsilat" v={tl(monthPaid)} />
        <Stat l="Bu hafta randevu" v={String(appts.filter((a) => localDay(a.starts_at) >= start && localDay(a.starts_at) <= addDays(start, 6) && a.status !== 'iptal').length)} />
        <Stat l="Yenilenecek paket" v={String(warns.length + lapsed.length)} tone={warns.length + lapsed.length ? 'warn' : undefined} onPress={() => setTab('danisan')} />
      </View>

      <Segmented items={[{ k: 'randevu', l: 'Randevular' }, { k: 'danisan', l: 'Danışanlar' }, { k: 'saat', l: 'Boş saatler' }]} value={tab} onChange={setTab} />

      {tab === 'randevu' && (<>
      <Card>
        <H2>Randevular</H2>
        <WeekNav start={start} offset={offset} setOffset={setOffset} />
        <WeekStrip start={start} sel={day} onSel={setDay} label={(k) => dayShort(k)}
          mark={(k) => (appts.some((a) => localDay(a.starts_at) === k && a.status !== 'iptal') ? 'has' : null)} />
        <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text3 }}>{longDate(day)}</Text>
        {dayAppts.length === 0 && <Sub style={{ fontSize: 14 }}>Bu gün randevu yok.</Sub>}
        {dayAppts.map((a) => (
          <View key={a.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 10, gap: 6 }}>
            <Row>
              <Text style={{ fontFamily: F.h, fontSize: 16, width: 56 }}>{apptTime(a.starts_at)}</Text>
              <Pressable accessibilityRole="button" style={{ flex: 1, minHeight: 44, justifyContent: 'center' }} onPress={() => pick(a.athlete_id)}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{name(a.athlete_id)}</Text>
                <Sub>{a.minutes} dk{a.package_id ? ` · ${pkgs.find((p) => p.id === a.package_id)?.name ?? ''}` : ''}{a.note ? ` · ${a.note}` : ''}</Sub>
              </Pressable>
              <Pill text={APPT_STATUS[a.status].l} tone={APPT_STATUS[a.status].tone} />
            </Row>
            <Row style={{ flexWrap: 'wrap', gap: 6 }}>
              {(['yapildi', 'gelmedi', 'iptal', 'planli'] as const).filter((s) => s !== a.status).map((s) => (
                <Pressable key={s} accessibilityRole="button" onPress={() => setStatus(a, s)} style={{ flexGrow: 1, minHeight: 44, paddingHorizontal: 10, borderRadius: 10, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontFamily: F.b, fontSize: 13, color: C.text2 }}>{APPT_STATUS[s].l}</Text>
                </Pressable>
              ))}
            </Row>
          </View>
        ))}
      </Card>
      <Btn title="+ Randevu ekle" kind="ghost" onPress={() => setTab('danisan')} />
      <Sub>Randevu eklemek için danışanı seç, sonra "+ Randevu"ya dokun.</Sub>
      </>)}

      {tab === 'saat' && <SlotsAdmin nameOf={name} apptAthlete={(id) => appts.find((a) => a.id === id)?.athlete_id ?? null} />}

      {tab === 'danisan' && (<>
      <View style={{ flexDirection: wide ? 'row' : 'column', gap: 16, alignItems: 'flex-start' }}>
        <Card style={{ width: wide ? 340 : '100%', gap: 0, paddingVertical: 6 }}>
          <H2 style={{ marginVertical: 8 }}>Danışanlar</H2>
          <TextInput value={q} onChangeText={setQ} placeholder="Herkesten ara (paket eklemek için)" placeholderTextColor={C.text4} accessibilityLabel="Danışan ara"
            style={{ minHeight: 48, borderRadius: 10, borderWidth: 1, borderColor: C.border2, paddingHorizontal: 12, fontFamily: F.r, fontSize: 16, color: C.text, marginBottom: 6 }} />
          {list.length === 0 && <Sub style={{ fontSize: 14, paddingVertical: 8 }}>{q ? 'Bulunamadı.' : 'Henüz paketi olan danışan yok. Yukarıdan ara ve paket ekle.'}</Sub>}
          {list.map((p) => {
            const act = states.filter((x) => x.p.athlete_id === p.id && !x.s.done)[0];
            const d = states.filter((x) => x.p.athlete_id === p.id).reduce((s, x) => s + Math.max(0, x.s.debt), 0);
            return (
              <Pressable key={p.id} accessibilityRole="button" onPress={() => pick(p.id)}
                style={{ flexDirection: 'row', gap: 10, alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderColor: C.border3, backgroundColor: sel === p.id ? C.greenLight : undefined }}>
                <Avatar path={p.avatar} name={p.name} size={36} />
                <View style={{ flex: 1 }}>
                  <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{p.name}</Text>
                  <Sub>{act ? `${act.p.name}${act.s.left != null ? ` · ${act.s.left} seans kaldı` : ''}` : 'Aktif paket yok'}{d > 0 ? ` · ${tl(d)} borç` : ''}</Sub>
                </View>
              </Pressable>
            );
          })}
        </Card>
        {cur ? <ClientDetail p={cur} data={data} onChange={reload} /> : wide ? <Card style={{ flex: 1 }}><Sub style={{ fontSize: 14 }}>Bir danışan seç.</Sub></Card> : null}
      </View>
      {(warns.length > 0 || lapsed.length > 0) && (
        <Card style={{ borderWidth: 1, borderColor: C.border2, gap: 4 }}>
          <H2>Yenilenecek paketler</H2>
          <Sub>Sporcuya ve velisine otomatik bildirim gider (2 seans ya da 7 gün kala, bir de bitince). İstersen "Hatırlat" ile mesaj da atabilirsin.</Sub>
          {[...lapsed, ...warns].map((x) => (
            <Row key={x.p.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8, flexWrap: 'wrap' }}>
              <Pressable accessibilityRole="button" onPress={() => pick(x.p.athlete_id)} style={{ flex: 1, minWidth: 200, minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{name(x.p.athlete_id)} <Text style={{ fontFamily: F.r, color: C.text3 }}>· {x.p.name}</Text></Text>
                <Text style={{ fontFamily: F.s, fontSize: 13, color: x.s.done ? C.bad : C.warn }}>
                  {[x.s.done ? `Bitti${x.p.ends_on && x.s.expired ? ` · ${trDate(x.p.ends_on)}` : ''} · yenilenmedi` : null,
                    !x.s.done && x.s.left != null ? `${x.s.left} seans kaldı` : null,
                    !x.s.done && x.s.daysLeft != null && x.s.daysLeft <= 7 ? `${x.s.daysLeft} gün sonra bitiyor` : null,
                    x.s.debt > 0 ? `${tl(x.s.debt)} borç` : null].filter(Boolean).join(' · ')}
                </Text>
              </Pressable>
              {reminded[x.p.id] === 'ok' ? <Pill text="Mesaj gitti ✓" tone="ok" />
                : <Btn title={reminded[x.p.id] === 'hata' ? 'Tekrar dene' : 'Hatırlat'} kind="ghost" onPress={() => remind(x)} style={{ minHeight: 44, paddingHorizontal: 14 }} />}
            </Row>
          ))}
        </Card>
      )}
      </>)}
    </Screen>
  );
}

function Stat({ l, v, tone, onPress }: { l: string; v: string; tone?: 'ok' | 'warn'; onPress?: () => void }) {
  const card = (
    <Card style={{ ...(onPress ? {} : { flexGrow: 1, flexBasis: 140 }), gap: 2, padding: 12 }}>
      <Text style={{ fontFamily: F.h, fontSize: 20, color: tone === 'warn' ? C.warn : tone === 'ok' ? C.greenDark : C.text }}>{v}</Text>
      <Sub>{l}</Sub>
    </Card>
  );
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={`${l}: ${v}`} onPress={onPress} style={{ flexGrow: 1, flexBasis: 140 }}>{card}</Pressable> : card;
}

function ClientDetail({ p, data, onChange }: { p: P; data: NonNullable<ReturnType<typeof useClients>['data']>; onChange: () => void }) {
  const pkgs = data.pkgs.filter((x) => x.athlete_id === p.id);
  const appts = data.appts.filter((x) => x.athlete_id === p.id);
  const pays = data.pays.filter((x) => x.athlete_id === p.id);
  const [form, setForm] = useState<'paket' | 'odeme' | 'randevu' | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const active = pkgs.find((x) => !pkgState(x, data.appts, data.pays).done);

  // Formlar
  const [pk, setPk] = useState({ name: '12 seans kişisel antrenman', sessions: '12', price: '', start: trDate(today()), end: '' });
  const [py, setPy] = useState({ amount: '', date: trDate(today()), method: 'Nakit', pkg: '' as string });
  const [ap, setAp] = useState({ date: trDate(today()), time: '18:00', minutes: '60', repeat: '1', note: '' });
  useEffect(() => { setForm(null); setMsg(null); }, [p.id]);

  const run = async (fn: () => PromiseLike<{ error: { message: string } | null }>, ok: string) => {
    const { error } = await fn();
    if (error) return setMsg({ ok: false, t: trError(error.message) });
    setMsg({ ok: true, t: ok }); setForm(null); onChange();
  };
  const addPkg = () => {
    const s = parseTr(pk.start), e = pk.end.trim() ? parseTr(pk.end) : null;
    if (!s || (pk.end.trim() && !e)) return setMsg({ ok: false, t: 'Tarihleri GG.AA.YYYY yaz.' });
    run(() => supabase.from('packages').insert({ athlete_id: p.id, name: pk.name.trim() || 'Paket', sessions_total: Number(pk.sessions) || null, price: Number(pk.price.replace(',', '.')) || 0, starts_on: s, ends_on: e }), 'Paket eklendi.');
  };
  const addPay = () => {
    const a = Number(py.amount.replace(',', '.')), d = parseTr(py.date);
    if (!(a > 0) || !d) return setMsg({ ok: false, t: 'Tutar ve tarihi kontrol et.' });
    run(() => supabase.from('payments').insert({ athlete_id: p.id, amount: a, paid_on: d, method: py.method, package_id: py.pkg ? Number(py.pkg) : active?.id ?? null }), 'Ödeme kaydedildi.');
  };
  const addAppt = () => {
    const first = toIsoTime(ap.date, ap.time);
    if (!first) return setMsg({ ok: false, t: 'Tarih GG.AA.YYYY, saat SS:DD olmalı.' });
    const n = Math.min(12, Math.max(1, Number(ap.repeat) || 1));
    const rows = Array.from({ length: n }, (_, i) => ({
      athlete_id: p.id, package_id: active?.id ?? null, minutes: Number(ap.minutes) || 60, note: ap.note.trim() || null,
      starts_at: new Date(new Date(first).getTime() + i * 7 * 86400000).toISOString(),
    }));
    run(() => supabase.from('appointments').insert(rows), n > 1 ? `${n} haftalık randevu eklendi.` : 'Randevu eklendi.');
  };

  return (
    <View style={{ flex: 1, width: '100%', gap: 12 }}>
      <Card>
        <Row>
          <Avatar path={p.avatar} name={p.name} size={44} />
          <View style={{ flex: 1 }}>
            <H2>{p.name}</H2>
            <Sub>{p.group}</Sub>
          </View>
        </Row>
        <Row style={{ flexWrap: 'wrap' }}>
          <Btn title="+ Paket" kind={form === 'paket' ? 'dark' : 'ghost'} onPress={() => setForm('paket')} style={{ minHeight: 44 }} />
          <Btn title="+ Ödeme" kind={form === 'odeme' ? 'dark' : 'ghost'} onPress={() => setForm('odeme')} style={{ minHeight: 44 }} />
          <Btn title="+ Randevu" kind={form === 'randevu' ? 'dark' : 'ghost'} onPress={() => setForm('randevu')} style={{ minHeight: 44 }} />
        </Row>
        {form === 'paket' && (
          <View style={{ gap: 8 }}>
            <Field label="Paket adı" value={pk.name} onChangeText={(t) => setPk({ ...pk, name: t })} />
            <Row style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <View style={{ width: 120 }}><Field label="Seans (boş: süreli)" value={pk.sessions} onChangeText={(t) => setPk({ ...pk, sessions: t.replace(/\D/g, '') })} keyboardType="number-pad" /></View>
              <View style={{ width: 140 }}><Field label="Ücret (₺)" value={pk.price} onChangeText={(t) => setPk({ ...pk, price: t.replace(/[^0-9,]/g, '') })} keyboardType="decimal-pad" /></View>
              <View style={{ width: 140 }}><Field label="Başlangıç" value={pk.start} onChangeText={(t) => setPk({ ...pk, start: t })} /></View>
              <View style={{ width: 140 }}><Field label="Bitiş (isteğe bağlı)" value={pk.end} onChangeText={(t) => setPk({ ...pk, end: t })} placeholder="GG.AA.YYYY" /></View>
            </Row>
            <Btn title="Paketi kaydet" onPress={addPkg} />
          </View>
        )}
        {form === 'odeme' && (
          <View style={{ gap: 8 }}>
            <Row style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <View style={{ width: 140 }}><Field label="Tutar (₺)" value={py.amount} onChangeText={(t) => setPy({ ...py, amount: t.replace(/[^0-9,]/g, '') })} keyboardType="decimal-pad" /></View>
              <View style={{ width: 140 }}><Field label="Tarih" value={py.date} onChangeText={(t) => setPy({ ...py, date: t })} /></View>
            </Row>
            <Row style={{ flexWrap: 'wrap' }}>{METHODS.map((m) => <Chip key={m} text={m} on={py.method === m} onPress={() => setPy({ ...py, method: m })} />)}</Row>
            {pkgs.length > 1 && <Row style={{ flexWrap: 'wrap' }}>{pkgs.map((x) => <Chip key={x.id} text={x.name} on={(py.pkg || String(active?.id ?? '')) === String(x.id)} onPress={() => setPy({ ...py, pkg: String(x.id) })} />)}</Row>}
            <Btn title="Ödemeyi kaydet" onPress={addPay} />
          </View>
        )}
        {form === 'randevu' && (
          <View style={{ gap: 8 }}>
            <Row style={{ flexWrap: 'wrap', alignItems: 'flex-start' }}>
              <View style={{ width: 140 }}><Field label="Tarih" value={ap.date} onChangeText={(t) => setAp({ ...ap, date: t })} /></View>
              <View style={{ width: 100 }}><Field label="Saat" value={ap.time} onChangeText={(t) => setAp({ ...ap, time: t })} placeholder="18:00" /></View>
              <View style={{ width: 100 }}><Field label="Süre (dk)" value={ap.minutes} onChangeText={(t) => setAp({ ...ap, minutes: t.replace(/\D/g, '') })} keyboardType="number-pad" /></View>
              <View style={{ width: 130 }}><Field label="Kaç hafta tekrar" value={ap.repeat} onChangeText={(t) => setAp({ ...ap, repeat: t.replace(/\D/g, '') })} keyboardType="number-pad" /></View>
            </Row>
            <Field label="Not" value={ap.note} onChangeText={(t) => setAp({ ...ap, note: t })} placeholder="Ör. alt vücut + mobilite" />
            <Sub>{active ? `Randevular “${active.name}” paketinden düşer (yapıldı ya da gelmedi işaretlenince). Sporcu salon programındaki günü bitirince de 1 seans kendiliğinden düşer.` : 'Aktif paket yok; randevu paketsiz kaydedilir.'}</Sub>
            <Btn title="Randevuyu kaydet" onPress={addAppt} />
          </View>
        )}
        {msg ? <Text style={{ fontFamily: F.b, fontSize: 14, color: msg.ok ? C.green : C.bad }}>{msg.t}</Text> : null}
      </Card>

      <Card>
        <H2>Paketler</H2>
        {pkgs.length === 0 && <Sub style={{ fontSize: 14 }}>Paket yok.</Sub>}
        {pkgs.map((x) => {
          const s = pkgState(x, data.appts, data.pays);
          return (
            <View key={x.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 10, gap: 6 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text, flex: 1 }}>{x.name}</Text>
                <Pill text={s.done ? 'Bitti' : s.warn ? 'Yenileme yakın' : 'Aktif'} tone={s.done ? 'mute' : s.warn ? 'warn' : 'ok'} />
              </Row>
              {x.sessions_total != null && (
                <View style={{ flexDirection: 'row', gap: 3 }}>
                  {Array.from({ length: x.sessions_total }, (_, k) => <View key={k} style={{ flex: 1, height: 8, borderRadius: 3, backgroundColor: k < s.used ? C.green : C.border3 }} />)}
                </View>
              )}
              <Sub style={{ fontSize: 13 }}>
                {[x.sessions_total != null ? `${s.used}/${x.sessions_total} seans` : 'Süreli üyelik', `${trDate(x.starts_on)}${x.ends_on ? ` – ${trDate(x.ends_on)}` : ''}`, `${tl(Number(x.price))}`, s.debt > 0 ? `${tl(s.debt)} borç` : 'Ödendi'].join(' · ')}
              </Sub>
            </View>
          );
        })}
      </Card>

      <Card>
        <H2>Ödemeler</H2>
        {pays.length === 0 && <Sub style={{ fontSize: 14 }}>Ödeme yok.</Sub>}
        {pays.map((x) => (
          <Row key={x.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
            <Text style={{ fontFamily: F.s, fontSize: 14, flex: 1 }}>{trDate(x.paid_on)} · {x.method ?? ''}</Text>
            <Text style={{ fontFamily: F.b, fontSize: 14, color: C.greenDark }}>{tl(Number(x.amount))}</Text>
          </Row>
        ))}
      </Card>

      <Card>
        <H2>Randevu geçmişi</H2>
        {appts.length === 0 && <Sub style={{ fontSize: 14 }}>Randevu yok.</Sub>}
        {appts.slice(0, 20).map((a) => (
          <Row key={a.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8 }}>
            <Text style={{ fontFamily: F.s, fontSize: 14, flex: 1 }}>{trDate(localDay(a.starts_at))} {apptTime(a.starts_at)} · {a.minutes} dk</Text>
            <Pill text={APPT_STATUS[a.status].l} tone={APPT_STATUS[a.status].tone} />
          </Row>
        ))}
      </Card>
    </View>
  );
}
