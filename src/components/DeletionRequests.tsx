// Antrenör: KVKK silme talepleri. 30 gün içinde sonuçlandırılmalı; onay hesabı ve tüm kayıtları siler.
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Btn, Card, H2, Pill, Row, Sub } from '@/components/ui';
import { useAllDeletions } from '@/data/kvkk';
import { diffDays, today, trDate } from '@/lib/dates';
import { C, F } from '@/theme';

export function DeletionRequests() {
  const { list, approve } = useAllDeletions();
  const [confirm, setConfirm] = useState<number | null>(null);
  const [msg, setMsg] = useState('');
  const busy = useRef(false);
  if (!list.length && !msg) return null;
  return (
    <Card style={{ borderWidth: 2, borderColor: C.badBg, gap: 6 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <H2>KVKK silme talepleri</H2>
        {list.length ? <Pill text={String(list.length)} tone="bad" /> : null}
      </Row>
      {list.length ? <Sub>Kanuna göre en geç 30 gün içinde sonuçlandırılmalı. Ödeme kayıtları da silinir; muhasebe için gerekiyorsa önce Takip ekranından Excel'e al.</Sub> : null}
      {list.map((r) => {
        const left = 30 - diffDays(r.created_at.slice(0, 10), today());
        return (
          <View key={r.id} style={{ borderTopWidth: 1, borderColor: C.border3, paddingTop: 8, gap: 6 }}>
            <Row>
              <Avatar path={r.profiles?.avatar_path ?? null} name={r.profiles?.full_name} size={36} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontFamily: F.b, fontSize: 14, color: C.text }}>{r.profiles?.full_name ?? '—'} <Text style={{ fontFamily: F.r, color: C.text3 }}>· {r.profiles?.role === 'veli' ? 'veli' : 'sporcu'}{r.requested_by !== r.target_id ? ' · velisi istedi' : ''}</Text></Text>
                <Text style={{ fontFamily: F.r, fontSize: 12, color: left <= 7 ? C.bad : C.text3 }}>Talep {trDate(r.created_at.slice(0, 10))} · {left > 0 ? `${left} gün kaldı` : 'süre doldu'}{r.reason ? ` · "${r.reason}"` : ''}</Text>
              </View>
            </Row>
            {confirm === r.id ? (
              <Row style={{ flexWrap: 'wrap' }}>
                <Btn title="Kalıcı olarak sil" onPress={async () => { if (busy.current) return; busy.current = true; const e = await approve(r); busy.current = false; setConfirm(null); setMsg(e ? `Silinemedi: ${e}` : `${r.profiles?.full_name ?? 'Hesap'} ve tüm verileri silindi.`); }} style={{ backgroundColor: C.bad, minHeight: 40 }} />
                <Btn title="Vazgeç" kind="ghost" onPress={() => setConfirm(null)} style={{ minHeight: 40 }} />
              </Row>
            ) : <Btn title="Talebi uygula" kind="ghost" onPress={() => setConfirm(r.id)} style={{ alignSelf: 'flex-start', minHeight: 38, paddingHorizontal: 14 }} />}
          </View>
        );
      })}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: msg.startsWith('Silinemedi') ? C.bad : C.greenDark }}>{msg}</Text> : null}
    </Card>
  );
}
