// Sporcu: kendi Tanita raporunu yükler (PDF / CSV / Excel). Önizleme, sonra kaydet. Değerler dosyadaki gibi saklanır.
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Btn, Card, H2, Row, Sub } from '@/components/ui';
import { normName, saveBodyRows } from '@/data/bodycomp';
import { trDate } from '@/lib/dates';
import { BodyRow, FIELDS, showVal } from '@/lib/parseTanita';
import { fatal, pickBodyFiles } from '@/lib/readBodyFiles';
import { C, F } from '@/theme';

export function BodySelfUpload({ athleteId, onSaved }: { athleteId: string; onSaved: () => void }) {
  const [rows, setRows] = useState<BodyRow[] | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const pick = async () => {
    setMsg(null); setBusy(true);
    const res = await pickBodyFiles().catch(() => null);
    setBusy(false);
    if (!res) return;
    if (res.errs.length) setMsg({ ok: false, t: res.errs.join('\n') });
    if (!res.rows.length) return setRows(null);
    // Dosyada birden çok kişi varsa yüklenmez: herkes yalnız kendi raporunu yükler
    const names = new Set(res.rows.filter((r) => r.name).map((r) => normName(r.name!)));
    if (names.size > 1) { setRows(null); return setMsg({ ok: false, t: 'Bu dosyada birden çok kişinin ölçümü var. Yalnız kendi raporunu yükle.' }); }
    setRows(res.rows);
  };

  const ok = (rows ?? []).filter((r) => !fatal(r));
  const save = async () => {
    setBusy(true);
    const e = await saveBodyRows(ok.map((r) => ({ ...r, athlete_id: athleteId })));
    setBusy(false);
    if (e) return setMsg({ ok: false, t: e.includes('aralığın') ? e : 'Kaydedilemedi. Aynı tarihli ölçümü antrenörün girmiş olabilir; ona yaz.' });
    setMsg({ ok: true, t: `${ok.length} ölçüm yüklendi. Antrenörün de görüyor.` });
    setRows(null); onSaved();
  };

  return (
    <Card>
      <H2>Ölçümümü yükle</H2>
      <Sub style={{ fontSize: 14, lineHeight: 20 }}>Tanita ölçümünden sonra sana verilen PDF raporunu (ya da CSV / Excel dosyasını) seç. Değerler raporda nasıl yazıyorsa öyle kaydedilir.</Sub>
      <Btn title={busy && !rows ? 'Okunuyor…' : rows ? 'Başka dosya seç' : 'Rapor seç (PDF / CSV / Excel)'} onPress={pick} disabled={busy} />
      {rows && (
        <View>
          {rows.map((r, i) => (
            <View key={i} style={{ borderTopWidth: 1, borderColor: C.border3, paddingVertical: 8, gap: 2 }}>
              <Row style={{ justifyContent: 'space-between' }}>
                <Text style={{ fontFamily: F.b, fontSize: 15, color: C.text }}>{r.measured_on ? trDate(r.measured_on) : 'Tarih yok'}{r.measured_at ? ` · ${r.measured_at}` : ''}</Text>
                {r.name ? <Text style={{ fontFamily: F.r, fontSize: 13, color: C.text3 }}>{r.name}</Text> : null}
              </Row>
              <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.text2 }}>
                {FIELDS.filter((f) => r[f.k] != null).map((f) => `${f.l} ${showVal(r[f.k] as number)}${f.u ? ' ' + f.u : ''}`).join(' · ') || '—'}
              </Text>
              {r.problem ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{r.problem}</Text> : null}
            </View>
          ))}
          <Btn title={busy ? 'Kaydediliyor…' : 'Kaydet'} kind="emerald" onPress={save} disabled={busy || !ok.length} />
        </View>
      )}
      {msg ? <Text accessibilityLiveRegion="polite" style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
    </Card>
  );
}
