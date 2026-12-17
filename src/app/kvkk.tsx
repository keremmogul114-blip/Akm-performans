// KVKK aydınlatma metni (herkese açık sayfa). Kayıt ekranlarından ve Hesap sayfasından bağlanır.
import { router } from 'expo-router';
import { ReactNode } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import { useStore } from '@/data/store';
import { C, F } from '@/theme';

const H = ({ children }: { children: ReactNode }) => <Text style={{ fontFamily: F.h, fontSize: 16, color: C.text, marginTop: 10 }}>{children}</Text>;
const P = ({ children }: { children: ReactNode }) => <Text style={{ fontFamily: F.r, fontSize: 14, lineHeight: 21, color: C.text2 }}>{children}</Text>;
const L = ({ items }: { items: string[] }) => <View style={{ gap: 3 }}>{items.map((x) => <P key={x}>• {x}</P>)}</View>;

export default function Kvkk() {
  const { role } = useStore();
  const back = () => (router.canGoBack() ? router.back() : router.replace(role === 'antrenor' ? '/hesap' : role === 'veli' ? '/veli-hesap' : role === 'sporcu' ? '/hesabim' : '/'));
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, alignItems: 'center' }}>
      <View style={{ width: '100%', maxWidth: 760, gap: 8, backgroundColor: C.white, borderRadius: 16, padding: 22, borderWidth: 1, borderColor: C.border2 }}>
        <Pressable accessibilityRole="button" onPress={back}><Text style={{ fontFamily: F.b, fontSize: 14, color: C.green }}>← Geri</Text></Pressable>
        <Text style={{ fontFamily: F.hBlack, fontSize: 22, color: C.text }}>Kişisel Verilerin Korunması Aydınlatma Metni</Text>
        <P>6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca, AKM Atletik Performans uygulamasını kullanan sporcu, üye ve velilerin kişisel verilerinin nasıl işlendiğini aşağıda açıklıyoruz.</P>

        <H>1. Veri sorumlusu</H>
        <P>AKM Atletik Performans (Kocaeli). Başvurularınızı uygulama içindeki mesajlaşma bölümünden ya da antrenörünüze doğrudan iletebilirsiniz.</P>

        <H>2. İşlenen veriler</H>
        <L items={[
          'Kimlik ve iletişim: ad soyad, e-posta, doğum yılı, cinsiyet, grup, mevki, profil fotoğrafı (isteğe bağlı). T.C. kimlik numarası istenmez.',
          'Performans: test ve ölçüm sonuçları, sıçrama (CMJ) sonuçları, GPS verileri, antrenman ve maç kayıtları, yoklama.',
          'Sağlık (özel nitelikli): günlük durum (uyku, yorgunluk, ağrı, stres), sakatlık bildirimleri, nabız ve vücut ölçümleri.',
          'Paket, randevu ve ödeme kayıtları; uygulama içi mesajlar.',
        ]} />
        <P>Sıçrama ölçümünde çekilen video telefonunuzdan dışarı çıkmaz; yalnız ölçüm sonucu kaydedilir.</P>

        <H>3. İşleme amaçları</H>
        <L items={[
          'Antrenman programı hazırlamak, performansı ve gelişimi takip etmek.',
          'Yorgunluk ve sakatlık riskini erken fark etmek, sahaya dönüş sürecini izlemek.',
          'Sporcuya, veliye ve antrenöre rapor ve bildirim göndermek.',
          'Paket, randevu ve ödemeleri yönetmek.',
        ]} />

        <H>4. Hukuki sebep</H>
        <P>Sağlık verileri başta olmak üzere verileriniz, kayıt sırasında verdiğiniz açık rızaya (KVKK md. 5/1 ve 6/2) dayanılarak işlenir. 18 yaşından küçük sporcular için velinin onayı alınır. Ödeme kayıtları gibi yasal saklama yükümlülüğü olan veriler ilgili mevzuat kapsamında tutulabilir.</P>

        <H>5. Aktarım</H>
        <P>Verileriniz satılmaz ve reklam amacıyla paylaşılmaz. Uygulamanın çalışması için barındırma ve veritabanı hizmeti sağlayıcısının (Supabase) sunucularında saklanır; bu sunucular yurt dışında olabilir. Antrenör değerlendirmesi oluşturulurken yapay zekâ hizmetine sporcunun adı gönderilmez, yalnız ölçüm özeti gönderilir. Velinize, yalnız bağladığınız davet koduyla, çocuğunuzun verileri gösterilir.</P>

        <H>6. Saklama süresi</H>
        <P>Veriler üyeliğiniz sürdüğü müddetçe saklanır. Silme talebinizden sonra en geç 30 gün içinde hesabınız ve bağlı tüm kayıtlar silinir.</P>

        <H>7. Haklarınız (KVKK md. 11)</H>
        <L items={[
          'Verilerinizin işlenip işlenmediğini öğrenme ve bilgi isteme,',
          'Verilerinizin bir kopyasını alma: Hesap sayfasında "Verilerimi indir",',
          'Yanlış verilerin düzeltilmesini isteme,',
          'Verilerinizin silinmesini isteme: Hesap sayfasında "Hesabımı sil" (açık rızayı geri çekmek de bu yolla yapılır),',
          'Kanuna aykırı işleme nedeniyle zarara uğramanız hâlinde zararın giderilmesini talep etme.',
        ]} />
        <P>Başvurularınız en geç 30 gün içinde ücretsiz olarak sonuçlandırılır.</P>
      </View>
    </ScrollView>
  );
}
