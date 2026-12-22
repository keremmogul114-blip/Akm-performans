// Sporcu kaydı. Sporcu numarası otomatik verilir; T.C. kimlik numarası istenmez.
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Check } from '@/components/Consent';
import { Icon } from '@/components/Icon';
import { Btn, Card, Chip, Field, H2, Row, Screen, Sub } from '@/components/ui';
import { SignUpInput, useStore } from '@/data/store';
import { C, F } from '@/theme';

const ROLES = [{ k: 'Sporcu', l: 'Sporcu' }, { k: 'veli', l: 'Veli' }, { k: 'Sedanter', l: 'Sedanter (sağlıklı yaşam)' }];

export default function Kayit() {
  const { signUp } = useStore();
  const { rol } = useLocalSearchParams<{ rol?: string }>();
  const [v, setV] = useState<SignUpInput>({
    email: '', password: '', full_name: '', team_group: rol === 'Sedanter' ? 'Sedanter' : 'Sporcu', team_name: '', position: '', birth_year: '', sex: 'E', kvkk_consent: false, parent_consent: false,
  });
  const [ad, setAd] = useState('');
  const [soyad, setSoyad] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [waiting, setWaiting] = useState(false);

  const year = parseInt(v.birth_year, 10);
  const age = year ? new Date().getFullYear() - year : 0;
  const minor = age > 0 && age < 18;
  const set = (k: keyof SignUpInput, val: string | boolean) => setV({ ...v, [k]: val });

  const submit = async () => {
    if (ad.trim().length < 2) return setErr('Adını yaz.');
    if (soyad.trim().length < 2) return setErr('Soyadını yaz.');
    if (!/^\S+@\S+\.\S+$/.test(v.email.trim())) return setErr('Geçerli bir e-posta yaz.');
    if (v.password.length < 6) return setErr('Şifre en az 6 karakter olmalı.');
    if (!year || year < 1940 || age < 6) return setErr('Doğum yılını doğru yaz (örn. 2009).');
    if (v.team_group === 'Sporcu' && !v.position.trim()) return setErr('Branşını ya da mevkini yaz (örn. Futbol · Kanat).');
    if (!v.kvkk_consent) return setErr('Devam etmek için KVKK açık rızasını onaylaman gerekiyor.');
    if (minor && !v.parent_consent) return setErr('18 yaşından küçüksen velinin onayı gerekiyor.');
    setBusy(true); setErr('');
    const e = await signUp({ ...v, full_name: `${ad.trim()} ${soyad.trim()}`.replace(/\s+/g, ' '), position: v.position.trim() });
    setBusy(false);
    if (e === 'ONAY') setWaiting(true);
    else if (e) setErr(e);
    else router.replace('/');
  };

  const back = (
    <Pressable accessibilityRole="button" accessibilityLabel="Geri" onPress={() => router.replace('/')}
      style={{ width: 44, height: 44, borderRadius: 22, borderWidth: 1, borderColor: C.border, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="back" size={20} />
    </Pressable>
  );

  if (waiting) {
    return (
      <Screen title="E-postanı onayla" back={back}>
        <Card>
          <H2>Neredeyse tamam</H2>
          <Text style={{ fontFamily: F.r, fontSize: 15, lineHeight: 22, color: C.text2 }}>
            {v.email.trim()} adresine bir onay bağlantısı gönderdik. Bağlantıya tıkla, sonra buraya dönüp e-posta ve şifrenle giriş yap.
          </Text>
          <Sub>Bağlantıya tıkladıktan sonra açılan sayfa hata gösterirse sorun değil; hesabın yine de onaylanır.</Sub>
          <Btn title="Giriş ekranına dön" onPress={() => router.replace('/')} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen title="Kayıt ol" sub="Sporcu numaran kayıt sırasına göre otomatik verilir." back={back} maxWidth={560}>
      <Card>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Rol</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {ROLES.map((g) => <Chip key={g.k} text={g.l} on={v.team_group === g.k} onPress={() => (g.k === 'veli' ? router.replace('/veli-kayit') : set('team_group', g.k))} />)}
        </View>
        <Row style={{ alignItems: 'flex-start' }}>
          <Field label="Ad" value={ad} onChangeText={setAd} placeholder="Ali" autoComplete="given-name" />
          <Field label="Soyad" value={soyad} onChangeText={setSoyad} placeholder="Yılmaz" autoComplete="family-name" />
        </Row>
        <Field label="E-posta" value={v.email} onChangeText={(t) => set('email', t)} placeholder="ornek@eposta.com" autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
        <Field label="Şifre (en az 6 karakter)" value={v.password} onChangeText={(t) => set('password', t)} secureTextEntry autoComplete="new-password" />
      </Card>
      <Card>
        {v.team_group === 'Sporcu' && (
          <Field label="Takımın (isteğe bağlı)" value={v.team_name ?? ''} onChangeText={(t) => set('team_name', t.slice(0, 60))} placeholder="Örn. Körfezspor U17" boxStyle={{ flexGrow: 0, flexShrink: 0, flexBasis: 'auto' }} />
        )}
        <Row style={{ alignItems: 'flex-start' }}>
          <Field label="Doğum yılı" value={v.birth_year} onChangeText={(t) => set('birth_year', t.replace(/[^0-9]/g, '').slice(0, 4))} keyboardType="number-pad" placeholder="2009" />
          {v.team_group === 'Sporcu' && <Field label="Branş / mevki" value={v.position} onChangeText={(t) => set('position', t.slice(0, 60))} placeholder="Futbol · Kanat" />}
        </Row>
        <Text style={{ fontFamily: F.s, fontSize: 13, color: C.text2 }}>Cinsiyet</Text>
        <Row>
          <Chip text="Erkek" on={v.sex === 'E'} onPress={() => set('sex', 'E')} />
          <Chip text="Kadın" on={v.sex === 'K'} onPress={() => set('sex', 'K')} />
        </Row>
        <Sub>Doğum yılı ve cinsiyet, test sonuçlarının yaş ve cinsiyet normuna göre değerlendirilmesi için gerekir.</Sub>
      </Card>
      <Card>
        <Check on={v.kvkk_consent} onPress={() => set('kvkk_consent', !v.kvkk_consent)}>
          Test, antrenman, sağlık ve GPS verilerimin AKM Atletik Performans tarafından performans takibi amacıyla işlenmesine KVKK kapsamında açık rıza veriyorum.
        </Check>
        <Pressable accessibilityRole="link" onPress={() => router.push('/kvkk')}><Text style={{ fontFamily: F.b, fontSize: 13, color: C.green }}>Aydınlatma metnini oku</Text></Pressable>
        {minor && (
          <Check on={v.parent_consent} onPress={() => set('parent_consent', !v.parent_consent)}>
            18 yaşından küçük olduğum için velimin bu kayda ve veri işlemeye onay verdiğini beyan ederim.
          </Check>
        )}
      </Card>
      {err ? <Text style={{ fontFamily: F.s, fontSize: 14, color: C.bad }}>{err}</Text> : null}
      <Btn title={busy ? 'Kaydediliyor…' : 'Kayıt ol'} onPress={submit} disabled={busy} />
    </Screen>
  );
}
