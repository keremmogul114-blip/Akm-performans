// Yapay zekâ rapor yorumu: yalnız antrenör çağırabilir. Uygulama sporcunun test özetini (isim yok) gönderir,
// Claude Türkçe bir antrenör yorumu yazar, sonuç ai_reports tablosuna kaydedilir.
import Anthropic from 'npm:@anthropic-ai/sdk';
import { createClient } from 'npm:@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const out = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

const SYSTEM = `Sen AKM Atletik Performans'ta çalışan deneyimli bir futbol atletik performans antrenörüsün.
Sana bir sporcunun test ve ölçüm özeti verilecek (isim yok; yaş, cinsiyet, mevki, test değerleri, norm seviyeleri, ilk ölçüme göre değişim ve kural tabanlı ön değerlendirme).
Görevin: sporcuya ve ailesine verilecek rapor için kısa, anlaşılır, motive edici bir Türkçe değerlendirme yazmak.

Kurallar:
- 180-260 kelime. Düz metin; şu dört başlığı aynen kullan, her biri ayrı satırda ve sonunda iki nokta: "Genel durum:", "Güçlü yanlar:", "Gelişim alanları:", "Önümüzdeki 4 hafta:".
- Başlıkların altında kısa cümleler veya "- " ile başlayan maddeler kullan. Markdown işareti (#, *, **) kullanma.
- Yalnız verilen veriye dayan; veri olmayan konuda yorum yapma, sayı uydurma. Norm yoksa "iyi/zayıf" deme, değişime bak.
- Sporcu çoğunlukla 18 yaş altı: dili yaşa uygun tut, kilo/görünüş yorumu yapma, tıbbi teşhis koyma; ağrı veya asimetri varsa "fizyoterapist/antrenör değerlendirmesi" öner.
- Öneriler futbola özgü ve uygulanabilir olsun (ör. sprint mekaniği, pliometri, kuvvet, mobilite, uyku), hafta başına sıklık ver.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return out({ error: 'POST bekleniyor' }, 405);

  const auth = req.headers.get('Authorization') ?? '';
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: auth } } });
  const { data: u } = await db.auth.getUser();
  if (!u.user) return out({ error: 'Giriş gerekli' }, 401);
  const { data: me } = await db.from('profiles').select('role').eq('id', u.user.id).maybeSingle();
  if (me?.role !== 'antrenor') return out({ error: 'Yalnız antrenör yorum oluşturabilir' }, 403);

  const key = Deno.env.get('ANTHROPIC_API_KEY');
  if (!key) return out({ error: 'Yapay zekâ anahtarı henüz eklenmedi (Supabase → Edge Functions → Secrets → ANTHROPIC_API_KEY).' }, 503);

  const { athlete_id, summary } = await req.json().catch(() => ({}));
  if (typeof athlete_id !== 'string' || typeof summary !== 'string' || !summary.trim()) return out({ error: 'Eksik veri' }, 400);
  if (summary.length > 20000) return out({ error: 'Özet çok uzun' }, 413);

  const client = new Anthropic({ apiKey: key });
  let text = '';
  try {
    const r = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 8000,
      output_config: { effort: 'medium' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: SYSTEM,
      messages: [{ role: 'user', content: `Sporcu verisi:\n\n${summary}` }],
    });
    if (r.stop_reason === 'refusal') return out({ error: 'Yorum oluşturulamadı, tekrar dene.' }, 502);
    text = r.content.flatMap((b) => (b.type === 'text' ? [b.text] : [])).join('\n').trim();
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) return out({ error: 'Yapay zekâ anahtarı geçersiz.' }, 502);
    if (e instanceof Anthropic.RateLimitError) return out({ error: 'Çok sık istek, biraz sonra dene.' }, 429);
    if (e instanceof Anthropic.APIError) return out({ error: `Yapay zekâ hatası (${e.status})` }, 502);
    throw e;
  }
  if (!text) return out({ error: 'Boş yanıt' }, 502);

  const { data, error } = await db.from('ai_reports').insert({ athlete_id, body: text }).select('id, body, created_at').single();
  if (error) return out({ error: error.message }, 500);
  return out(data);
});
