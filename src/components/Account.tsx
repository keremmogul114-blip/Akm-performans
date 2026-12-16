// Hesabım: kişisel bilgiler, şifre değiştirme, çıkış. Telefonda alt çubukta olmayan sayfaların bağlantıları da burada.
import { Href, router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import type { NavItem } from '@/components/Shell';
import { Btn, Card, Field, H2, Screen, Sub, useWide } from '@/components/ui';
import { useStore } from '@/data/store';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

export function AccountScreen({ links }: { links: NavItem[] }) {
  const wide = useWide();
  const { profile, demo, signOut } = useStore();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const change = async () => {
    setMsg(null);
    if (pw.length < 6) return setMsg({ ok: false, t: 'Yeni şifre en az 6 karakter olmalı.' });
    if (pw !== pw2) return setMsg({ ok: false, t: 'İki şifre birbirini tutmuyor.' });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (error) return setMsg({ ok: false, t: trError(error.message) });
    setPw(''); setPw2('');
    setMsg({ ok: true, t: 'Şifren değişti. Bir sonraki girişte yeni şifreni kullan.' });
  };

  const exit = async () => { await signOut(); router.replace('/'); };
  const isCoach = profile?.role === 'antrenor';

  return (
    <Screen title="Hesabım" sub={[profile?.full_name, isCoach ? 'Antrenör' : `Sporcu No ${profile?.athlete_no ?? '—'}`, profile?.team_group].filter(Boolean).join(' · ')}>
      {!wide && links.length > 0 && (
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {links.map((l, i) => (
            <Pressable key={l.href} accessibilityRole="link" onPress={() => router.push(l.href as Href)}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, borderTopWidth: i ? 1 : 0, borderColor: C.border3 }}>
              <Icon name={l.icon} size={20} color={C.green} />
              <Text style={{ flex: 1, fontFamily: F.s, fontSize: 15, color: C.text }}>{l.label}</Text>
              <Icon name="chevron" size={18} color={C.text4} />
            </Pressable>
          ))}
        </Card>
      )}

      <Card>
        <H2>Şifre değiştir</H2>
        {demo ? <Sub style={{ fontSize: 14 }}>Örnek modda şifre yok. Kendi hesabınla giriş yaptığında buradan değiştirirsin.</Sub> : (
          <>
            <Field label="Yeni şifre" value={pw} onChangeText={setPw} secureTextEntry autoComplete="new-password" textContentType="newPassword" placeholder="En az 6 karakter" />
            <Field label="Yeni şifre (tekrar)" value={pw2} onChangeText={setPw2} secureTextEntry autoComplete="new-password" textContentType="newPassword" onSubmitEditing={change} placeholder="Aynı şifreyi tekrar yaz" />
            {msg ? <Text style={{ fontFamily: F.s, fontSize: 14, color: msg.ok ? C.greenDark : C.bad }}>{msg.t}</Text> : null}
            <Btn title={busy ? 'Değiştiriliyor…' : 'Şifreyi değiştir'} onPress={change} disabled={busy || !pw || !pw2} />
          </>
        )}
      </Card>

      <View style={{ gap: 4 }}>
        <Btn title="Çıkış yap" kind="ghost" onPress={exit} icon={<Icon name="logout" size={18} color={C.text} />} />
      </View>
    </Screen>
  );
}
