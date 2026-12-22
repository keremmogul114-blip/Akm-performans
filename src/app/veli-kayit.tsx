// Veli kaydı: davet koduyla çocuğa bağlanır, KVKK açık rızası verilir. Veli yalnız görür, değiştiremez.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, Row, Screen, Sub } from '@/components/ui';
import { redeemCode, RELATIONS } from '@/data/guardian';
import { useStore } from '@/data/store';
import { C, F } from '@/theme';

export default function VeliKayit() {
  const { signUp } = useStore();
  const [ad, setAd] = useState('');
  const [soyad, setSoyad] = useState('');
  const [year, setYear] = useState('');
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [code, setCode] = useState('');
  const [rel, setRel] = useState('Anne');
  const [ok, setOk] = useState(false);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (ad.trim().length < 2) return setErr('Adınızı yazın.');
    if (soyad.trim().length < 2) return setErr('Soyadınızı yazın.');
    if (!/^\d{4}$/.test(year) || Number(year) < 1920 || Number(year) >= new Date().getFullYear()) return setErr('Doğum yılınızı 4 haneli yazın (örn. 1980).');
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr('Geçerli bir e-posta yazın.');
    if (pw.length < 6) return setErr('Şifre en az 6 karakter olmalı.');
    if (code.trim().length !== 6) return setErr('Sporcudan ya da antrenörden aldığınız 6 haneli davet kodunu yazın.');
    if (!ok) return setErr('Devam etmek için açık rıza onayını vermeniz gerekiyor.');
    setBusy(true); setErr('');
    const e = await signUp({ email, password: pw, full_name: `${ad.trim()} ${soyad.trim()}`.replace(/\s+/g, ' '), team_group: '', position: '', birth_year: year, sex: 'E', kvkk_consent: true, parent_consent: true, role: 'veli' });
    if (e) { setBusy(false); return setErr(e === 'ONAY' ? 'E-postanıza gelen bağlantıyla hesabı onaylayın, sonra giriş yapıp kodu Hesap sayfasından girin.' : e); }
    const r = await redeemCode(code, rel);
    setBusy(false);
    if ('error' in r) { setErr(`Hesabınız açıldı ama kod kullanılamadı: ${r.error}. Hesap sayfasından yeni kodu girebilirsiniz.`); setTimeout(() => router.replace('/'), 4000); return; }
    router.replace('/');
  };

  const back = (
    <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => router.replace('/')}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="back" size={20} />
    </Pressable>
  );

  return (
    <Screen title="Veli kaydı" sub="Çocuğunuzun gelişimini takip edin" back={back} maxWidth={560}>
      <Card>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Rol</Text>
        <Row style={{ flexWrap: 'wrap' }}>
          <Chip text="Sporcu" on={false} onPress={() => router.replace('/kayit')} />
          <Chip text="Veli" on onPress={() => {}} />
          <Chip text="Sedanter (sağlıklı yaşam)" on={false} onPress={() => router.replace('/kayit?rol=Sedanter')} />
        </Row>
        <Row style={{ alignItems: 'flex-start' }}>
          <Field label="Ad" value={ad} onChangeText={setAd} placeholder="Ayşe" autoComplete="given-name" />
          <Field label="Soyad" value={soyad} onChangeText={setSoyad} placeholder="Yılmaz" autoComplete="family-name" />
        </Row>
        <Field label="Doğum yılı" value={year} onChangeText={(t) => setYear(t.replace(/[^0-9]/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="1980" />
        <Field label="E-posta" value={email} onChangeText={setEmail} placeholder="ornek@eposta.com" autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <Field label="Şifre (en az 6 karakter)" value={pw} onChangeText={setPw} secureTextEntry autoComplete="new-password" />
      </Card>
      <Card>
        <Field label="Davet kodu" value={code} onChangeText={(t) => setCode(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6))} placeholder="ÖRN. K7M2QX" autoCapitalize="characters" />
        <Sub>Kodu çocuğunuz uygulamadaki Hesabım sayfasından ya da antrenör oluşturur.</Sub>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Yakınlık</Text>
        <Row>{RELATIONS.map((r) => <Chip key={r} text={r} on={rel === r} onPress={() => setRel(r)} />)}</Row>
      </Card>
      <Card>
        <Pressable accessibilityRole="checkbox" aria-checked={ok} onPress={() => setOk(!ok)} style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
          <View style={{ width: 24, height: 24, borderRadius: 6, borderWidth: ok ? 0 : 1.5, borderColor: C.border, backgroundColor: ok ? C.green : C.white, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
            {ok && <Icon name="check" size={16} color={C.white} stroke={3} />}
          </View>
          <Text style={{ flex: 1, fontFamily: F.r, fontSize: 14, lineHeight: 20, color: C.text2 }}>
            Velisi olduğum sporcunun test, antrenman, sağlık ve GPS verilerinin AKM Atletik Performans tarafından performans takibi amacıyla işlenmesine ve bu verileri görmeme KVKK kapsamında açık rıza veriyorum. Kendi ad ve e-posta bilgilerimin hesap için işlenmesini kabul ediyorum.
          </Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => router.push('/kvkk')}><Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>Aydınlatma metnini oku</Text></Pressable>
      </Card>
      {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
      <Btn title={busy ? 'Kaydediliyor…' : 'Kayıt ol'} onPress={submit} disabled={busy} />
    </Screen>
  );
}
