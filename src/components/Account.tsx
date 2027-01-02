// Hesabım: kişisel bilgiler, şifre değiştirme, çıkış. Telefonda alt çubukta olmayan sayfaların bağlantıları da burada.
import { Href, router } from 'expo-router';
import { ReactNode, useEffect, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { KvkkCard } from '@/components/KvkkCard';
import { OfflineCard } from '@/components/OfflineCard';
import { PendingCard } from '@/components/PendingCard';
import { ParentInvite } from '@/components/ParentInvite';
import { Icon } from '@/components/Icon';
import type { NavItem } from '@/components/Shell';
import { Btn, Card, Field, H2, Screen, Sub, useWide } from '@/components/ui';
import { useStore } from '@/data/store';
import { pickAndUploadAvatar, removeAvatar } from '@/lib/avatar';
import { disablePush, enablePush, pushState, PushState } from '@/lib/push';
import { supabase, trError } from '@/lib/supabase';
import { C, F } from '@/theme';

// Web'de, ana ekrana eklenmemişse nasıl ekleneceğini göster
function InstallHint() {
  if (Platform.OS !== 'web' || typeof window === 'undefined') return null;
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone;
  if (standalone) return null;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.userAgent.includes('Mac') && navigator.maxTouchPoints > 1);
  return (
    <Card style={{ backgroundColor: C.greenLight, gap: 6 }}>
      <H2 style={{ color: C.greenDark }}>Uygulama gibi kullan</H2>
      <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.greenDark }}>
        {ios
          ? 'Safari\'de alttaki Paylaş düğmesine dokun → "Ana Ekrana Ekle". AKM simgesi ana ekranına gelir, tam ekran açılır.'
          : 'Tarayıcı menüsünden (⋮) "Ana ekrana ekle" ya da "Uygulamayı yükle"yi seç. AKM simgesi ana ekranına gelir, tam ekran açılır.'}
      </Text>
    </Card>
  );
}

// Anlık bildirim aç/kapat (web)
function PushCard({ coach, parent }: { coach: boolean; parent?: boolean }) {
  const [st, setSt] = useState<PushState>('yok');
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [son, setSon] = useState<string | null>(null);
  useEffect(() => { pushState().then(setSt).catch(() => setSt('yok')); }, []);
  useEffect(() => {
    if (coach) supabase.from('push_runs').select('started_at, finished_at, sent, error').eq('type', 'weekly').order('started_at', { ascending: false }).limit(1).maybeSingle().then(({ data: r }) => {
      if (!r) return;
      const t = new Date(r.started_at), ne = r.error ? 'hazırlanamadı' : r.finished_at ? (r.sent ? 'gönderildi' : 'gönderilecek açık cihaz yoktu') : Date.now() - t.getTime() > 120000 ? 'yarıda kaldı' : 'gönderiliyor';
      setSon(`Son haftalık özet: ${t.toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · ${ne}`);
    });
  }, [coach]);
  if (st === 'yok') return null;
  const on = async () => {
    setBusy(true); setMsg(null);
    const e = await enablePush().catch((x: Error) => x.message);
    setBusy(false); setMsg(e ?? 'Bildirimler açıldı.'); setSt(await pushState());
  };
  const off = async () => { setBusy(true); await disablePush().catch(() => {}); setBusy(false); setMsg('Bildirimler kapatıldı.'); setSt(await pushState()); };
  return (
    <Card style={{ gap: 8 }}>
      <H2>Bildirimler</H2>
      <Sub style={{ fontSize: 14 }}>{parent ? 'Her ayın 1\'inde çocuğunuzun aylık gelişim raporu hazır olunca bildirim gelir.' : coach ? 'Sporcudan mesaj gelince ve pazartesi sabahı haftalık özet hazır olunca telefonuna bildirim düşer.' : 'Antrenörden mesaj/duyuru gelince ve sabah 09:00\'da günlük durum hatırlatması gelir.'}</Sub>
      {st === 'ios-ekle' && <Text style={{ fontFamily: F.s, fontSize: 14, color: C.warn }}>iPhone'da bildirim için önce uygulamayı ana ekrana ekle (aşağıda anlatılıyor), sonra ana ekrandaki AKM simgesinden açıp buraya gel.</Text>}
      {st === 'engelli' && <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>Bildirim izni bu tarayıcıda engellenmiş. Tarayıcı/site ayarlarından izin ver.</Text>}
      {st === 'kapali' && <Btn title={busy ? 'Açılıyor…' : 'Bildirimleri aç'} onPress={on} disabled={busy} />}
      {st === 'acik' && <Btn title={busy ? 'Kapatılıyor…' : 'Bildirimleri kapat'} kind="ghost" onPress={off} disabled={busy} />}
      {son ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>{son}</Text> : null}
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>{msg}</Text> : null}
    </Card>
  );
}

export function AccountScreen({ links, extra }: { links: NavItem[]; extra?: ReactNode }) {
  const wide = useWide();
  const { profile, demo, signOut, setAvatarPath, refreshProfile } = useStore();
  const [photoMsg, setPhotoMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const [photoBusy, setPhotoBusy] = useState(false);

  const pickPhoto = async () => {
    if (!profile) return;
    setPhotoMsg(null); setPhotoBusy(true);
    const r = await pickAndUploadAvatar(profile.id, profile.avatar_path);
    setPhotoBusy(false);
    if (!r) return;
    if ('error' in r) return setPhotoMsg({ ok: false, t: r.error });
    setAvatarPath(r.path); setPhotoMsg({ ok: true, t: 'Fotoğrafın güncellendi.' });
  };
  const dropPhoto = async () => {
    if (!profile?.avatar_path) return;
    const e = await removeAvatar(profile.id, profile.avatar_path);
    if (e) return setPhotoMsg({ ok: false, t: e });
    setAvatarPath(null); setPhotoMsg({ ok: true, t: 'Fotoğraf kaldırıldı.' });
  };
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

  const exit = async () => { if (await signOut()) router.replace('/'); };
  const isCoach = profile?.role === 'antrenor';

  return (
    <Screen title="Hesabım" sub={[profile?.full_name, isCoach ? 'Antrenör' : profile?.role === 'veli' ? 'Veli' : `Sporcu No ${profile?.athlete_no ?? '—'}`, profile?.team_group, profile?.team_name].filter(Boolean).join(' · ')}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar path={profile?.avatar_path} name={profile?.full_name} size={80} />
        <View style={{ flex: 1, gap: 8 }}>
          <H2>{profile?.full_name}</H2>
          {demo ? <Sub>Örnek modda fotoğraf eklenemez.</Sub> : (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              <Btn title={photoBusy ? 'Yükleniyor…' : profile?.avatar_path ? 'Fotoğrafı değiştir' : 'Fotoğraf ekle'} onPress={pickPhoto} disabled={photoBusy} style={{ minHeight: 40, paddingHorizontal: 14 }} />
              {profile?.avatar_path ? <Btn title="Kaldır" kind="ghost" onPress={dropPhoto} style={{ minHeight: 40, paddingHorizontal: 14 }} /> : null}
            </View>
          )}
          {photoMsg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: photoMsg.ok ? C.greenDark : C.bad }}>{photoMsg.t}</Text> : null}
        </View>
      </Card>

      {!demo && profile?.role === 'sporcu' && profile.team_group !== 'Sedanter' && (
        <Card>
          <MyTeam id={profile.id} value={profile.team_name ?? ''} onSaved={refreshProfile} />
        </Card>
      )}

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

      {extra}

      {!demo && profile?.role === 'sporcu' && <ParentInvite athleteId={profile.id} />}

      {!demo && <PushCard coach={isCoach} parent={profile?.role === 'veli'} />}
      {!demo && <PendingCard />}
      {!demo && <OfflineCard />}

      {!demo && !isCoach && <KvkkCard />}

      <InstallHint />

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
        <Text style={{ fontFamily: F.r, fontSize: 12, color: C.text2, textAlign: 'center' }}>Sürüm: {(process.env.EXPO_PUBLIC_BUILD ?? 'yerel').slice(0, 7)}</Text>
      </View>
    </Screen>
  );
}

// Sporcunun oynadığı takım: kendisi yazar, antrenör de sporcu sayfasından değiştirebilir
function MyTeam({ id, value, onSaved }: { id: string; value: string; onSaved: () => Promise<void> }) {
  const [v, setV] = useState(value);
  const [msg, setMsg] = useState('');
  useEffect(() => setV(value), [value]);
  const save = async () => {
    const q = v.trim().slice(0, 60) || null;
    if (q === (value || null)) return;
    const { error } = await supabase.from('profiles').update({ team_name: q }).eq('id', id);
    setMsg(error ? 'Kaydedilemedi.' : 'Kaydedildi.');
    if (!error) await onSaved();
  };
  return (
    <View style={{ gap: 6 }}>
      <Field label="Takımım" value={v} onChangeText={(t) => { setV(t.slice(0, 60)); setMsg(''); }} placeholder="ör. Körfezspor U17" onBlur={save} onSubmitEditing={save} returnKeyType="done"
        boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: 'auto' }} />
      {msg ? <Text style={{ fontFamily: F.s, fontSize: 13, color: msg === 'Kaydedildi.' ? C.greenDark : C.bad }}>{msg}</Text> : null}
    </View>
  );
}
