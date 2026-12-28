// Programlama araçları baştan sona: sezon planı, metinden program, toplu atama, EXOS karar destek, nefes, hareket kütüphanesi.
import { akislar, api, bak, bekle, cihaz, KISI, kuyruk, oluncaya, sql } from './ortam.mjs';

const { antrenor: A, sporcu1: S1, sporcu2: S2, veli1: V1 } = KISI;
const metin = (p) => p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
const gorunur = (p, r, ms = 10000) => oluncaya(async () => r.test(await metin(p)), ms);
const dugme = (p, ad) => p.getByRole('button', { name: ad, exact: typeof ad === 'string' });
const red = async (ad, r) => { const x = await r; bak(ad, x.s >= 400 || (Array.isArray(x.g) && !x.g.length), `${x.s} ${JSON.stringify(x.g).slice(0, 160)}`); };
const tasmaz = (p) => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
const genis = { w: 1280, h: 900 };

await akislar('Programlama', 8212, {
  async 'sezon'() {
    const c = await cihaz(A), p = await c.sekme('/antrenman?t=yil'); await p.getByLabel('Ad', { exact: true }).waitFor({ timeout: 20000 });
    const doldur = async (ad, a, b, hedef = '') => { await p.getByLabel('Ad', { exact: true }).fill(ad); await p.getByLabel('Başlangıç', { exact: true }).fill(a); await p.getByLabel('Bitiş', { exact: true }).fill(b); await p.getByLabel(/Haftalık hedef yük/).fill(hedef); };
    const say = () => sql(`select count(*) from season_phases where name='Yaz kampı'`);
    await doldur('', '01.07.2027', '31.07.2027'); await dugme(p, 'Ekle').click(); bak('sezon: adsız dönem eklenmez', await gorunur(p, /Döneme bir ad ver/));
    await doldur('Yaz kampı', '31.06.2027', '31.07.2027'); await dugme(p, 'Ekle').click(); bak('sezon: olmayan tarih reddedilir', await gorunur(p, /Tarihleri GG\.AA\.YYYY/));
    await doldur('Yaz kampı', '31.07.2027', '01.07.2027'); await dugme(p, 'Ekle').click(); bak('sezon: bitiş başlangıçtan önce olamaz', await gorunur(p, /Bitiş başlangıçtan önce/));
    await doldur('Yaz kampı', '01.07.2027', '31.07.2027', '99999'); await dugme(p, 'Ekle').click(); bak('sezon: sınır dışı hedefte ne yapılacağı yazar', await gorunur(p, /en çok 10 ?000/), (await metin(p)).slice(-500)); c.ag.bozuk.length = 0;
    await doldur('Yaz kampı', '01.07.2027', '31.07.2027', '1800'); await dugme(p, 'Ekle').dblclick();
    bak('sezon: eklendiği yazar', await gorunur(p, /Dönem eklendi/, 5000)); await bekle(800); bak('sezon: çift dokunuşta tek dönem', say() === '1', say());
    await doldur('Çakışan', '15.07.2027', '15.08.2027'); await dugme(p, 'Ekle').click(); bak('sezon: çakışan tarih reddedilir', await gorunur(p, /"Yaz kampı" ile tarihler çakışıyor/));
    await dugme(p, 'Yaz kampı düzenle').click(); await p.getByLabel('Bitiş', { exact: true }).fill('10.08.2027'); await dugme(p, 'Güncelle').click();
    bak('sezon: güncellenir ve yazar', await oluncaya(() => sql(`select ends_on||' '||load_target from season_phases where name='Yaz kampı'`) === '2027-08-10 1800') && await gorunur(p, /Dönem güncellendi/, 5000));
    bak('sezon: telefonda sayfa yana taşmaz', await tasmaz(p));
    await dugme(p, 'Yaz kampı düzenle').click(); await dugme(p, 'Sil').click(); bak('sezon: tek dokunuşla silinmez', say() === '1');
    c.ag.kural = (q) => (q.yaz ? 400 : null); await dugme(p, 'Emin misin? Sil').click(); bak('sezon: silinemezse söyler', await gorunur(p, /Silinemedi/, 5000) && say() === '1'); c.ag.kural = null; c.ag.bozuk.length = 0;
    if (await dugme(p, 'Sil').count()) await dugme(p, 'Sil').click(); await dugme(p, 'Emin misin? Sil').click(); bak('sezon: onaylayınca silinir', await oluncaya(() => say() === '0'));
    await red('sezon: sporcu dönem ekleyemez', api(S1, 'season_phases', 'POST', { team_group: 'Sporcu', name: 'x', kind: 'sezon', starts_on: '2028-01-01', ends_on: '2028-02-01' })); await red('sezon: oturumsuz göremez', api(null, 'season_phases'));
    return c;
  },
  async 'metinden program'() {
    const c = await cihaz(A), p = await c.sekme('/program-yaz'); await dugme(p, '+ Program ekle').click({ timeout: 20000 });
    await dugme(p, 'Sporcu İki').click();
    await p.getByLabel('Program', { exact: true }).fill('Isınma:\n1) Dinamik ısınma 12 dk\nAna bölüm:\n- Back squat 4x5 %80\nNordic hamstring - 3x5 https://youtu.be/abc123\n30 m sprint 6 tekrar\nNot: Dizler içe kaçmasın.');
    bak('metin: önizleme hareketleri ayırır', await gorunur(p, /Sporcunun göreceği · 4 hareket/) && /Not: Dizler içe kaçmasın/.test(await metin(p)));
    await dugme(p, /Ayrıntılar/).click(); await p.getByLabel('Hedef RPE').fill('15'); await dugme(p, 'Gönder').click(); bak('metin: olmayan zorluk reddedilir', await gorunur(p, /1 ile 10 arasında/));
    await p.getByLabel('Hedef RPE').fill('7'); await dugme(p, 'Gönder').dblclick();
    const say = () => sql(`select count(*) from programs where athlete_id='${S2}'`);
    await oluncaya(() => say() === '1'); await bekle(600); bak('metin: çift dokunuşta tek program', say() === '1', say());
    const h = () => JSON.parse(sql(`select items from programs where athlete_id='${S2}'`)), ilk = h();
    bak('metin: ad, doz, bölüm ve video doğru', JSON.stringify(ilk.map(({ id: _i, ...x }) => x)) === JSON.stringify([{ dose: '12 dk', name: 'Dinamik ısınma', target: 'Isınma' }, { dose: '4x5 %80', name: 'Back squat', target: 'Ana bölüm' }, { dose: '3x5', name: 'Nordic hamstring', video: 'https://youtu.be/abc123', target: 'Ana bölüm' }, { dose: '6 tekrar', name: '30 m sprint', target: 'Ana bölüm' }]), JSON.stringify(ilk));
    const c2 = await cihaz(S2), p2 = await c2.sekme('/program'); bak('metin: sporcu programını görür', await gorunur(p2, /Back squat/, 20000));
    await p2.getByText('Back squat').first().click(); bak('metin: sporcu işaretler', await oluncaya(() => sql(`select count(*) from program_done where athlete_id='${S2}'`) === '1'));
    await p.getByText('Düzenlemek için dokun').first().click(); const kutu = p.getByLabel('Program', { exact: true }); await kutu.waitFor(); await kutu.fill((await kutu.inputValue()).replace('4x5', '5x5') + '\nPlank 3x45 sn'); await dugme(p, 'Kaydet').click();
    await oluncaya(() => h().length === 5); bak('metin: düzenleyince hareket numarası ve sporcunun işareti korunur', ilk.every((x) => h().some((y) => y.id === x.id && y.name === x.name)) && h()[1].dose === '5x5 %80', JSON.stringify(h()));
    bak('metin: başka sporcu bu programı göremez', (await api(S1, `programs?athlete_id=eq.${S2}`)).g.length === 0); await red('metin: sporcu program yazamaz', api(S1, 'programs', 'POST', { title: 'x', day: '2026-01-01', athlete_id: S1, items: [] })); await red('metin: veli program değiştiremez', api(V1, 'programs?id=gt.0', 'PATCH', { title: 'x' }));
    bak('metin: telefonda sayfa yana taşmaz', await tasmaz(p) && await tasmaz(p2));
    return [c, c2];
  },
  async 'toplu atama'() {
    // Karar destek akışı Sporcu Bir'in programını kullanır; burada Sporcu İki ve üçüncü bir kişi
    const T = 'b0000000-0000-0000-0000-000000000008'; sql(`insert into auth.users (id, email, raw_user_meta_data) values ('${T}','toplu@test.local','{"full_name":"Toplu Kişi"}'); set session_replication_role = replica; insert into fit_plans (athlete_id, title, weeks, days, active) select '${T}', title, weeks, days, true from fit_plans where athlete_id='${S2}' limit 1; update profiles set role='sporcu', kvkk_consent_at=now(), parent_consent_at=now(), team_group='Sporcu', birth_year=1990, sex='E', athlete_no=8, approved_at=now() where id='${T}'`);
    const c = await cihaz(A, genis), p = await c.sekme('/program-olustur');
    // Kimin programı olduğu okunamazsa "programı yok" denmemeli
    c.ag.kural = (q) => (/fit_plans/.test(q.yol) && !q.yaz ? 500 : null); await c.git(p, '/program-olustur?m=grup'); bak('toplu: programlar okunamazsa kimse kendiliğinden seçilmez', await gorunur(p, /yüklenemedi/i, 15000) && !/sporcu seçili/.test(await metin(p)), (await metin(p)).slice(0, 600)); c.ag.kural = null; c.ag.bozuk.length = 0;
    await c.git(p, '/program-olustur?m=grup'); await gorunur(p, /Sporcuları seç/, 15000); bak('toplu: yalnız programı olmayanlar hazır seçilir', !/sporcu seçili/.test(await metin(p)));
    for (const s of ['Toplu Kişi', 'Sporcu İki']) await p.getByRole('checkbox', { name: s }).click(); await dugme(p, '2 sporcu için devam et').click(); await p.getByLabel('Program adı').fill('Toplu deneme'); await dugme(p, 'Egzersiz →').click();
    await p.getByLabel('Hareket ara').first().fill('deadlift'); await dugme(p, /^Trap Bar Deadlift ekle/).first().click(); await dugme(p, 'Dozaj →').first().click(); await dugme(p, 'Kontrol →').click();
    const say = () => sql(`select count(*)||'/'||count(*) filter (where active)||'/'||count(distinct athlete_id) from fit_plans where title='Toplu deneme'`), eski = () => sql(`select count(*) filter (where active)||'/'||count(*) from fit_plans where title='Test programı' and athlete_id in ('${S2}','${T}')`);
    await dugme(p, '2 sporcuya ata').click(); bak('toplu: aktif programı olanları önce sorar', await gorunur(p, /2 sporcunun aktif programı var/) && say() === '0/0/0');
    c.ag.kural = (q) => (q.yaz ? 400 : null); await dugme(p, 'Arşivle ve ata').click(); bak('toplu: yazılamazsa kimse programsız kalmaz', await gorunur(p, /Atanamadı/) && eski() === '2/2', eski()); c.ag.kural = null; c.ag.bozuk.length = 0;
    if (!await dugme(p, 'Arşivle ve ata').count()) await dugme(p, '2 sporcuya ata').click(); let bir = 0; c.ag.kural = (q) => (q.yaz && /insert_once/.test(q.yol) && !bir++ ? 'cevap-kayip' : null); await dugme(p, 'Arşivle ve ata').dblclick();
    bak('toplu: cevap kaybolsa da herkese bir kez atanır, eskiler arşivde', await oluncaya(() => say() === '2/2/2' && eski() === '0/2', 25000), `${say()} ${eski()}`); c.ag.kural = null;
    const c2 = await cihaz(T), p2 = await c2.sekme('/fitness'); bak('toplu: sporcu yeni programı görür', await gorunur(p2, /Toplu deneme.*Trap Bar/, 20000), (await metin(p2)).slice(0, 400));
    await red('toplu: sporcu program atayamaz', api(S1, 'fit_plans', 'POST', { athlete_id: S1, title: 'x', weeks: 4, days: [] })); await red('toplu: sporcu şablonları göremez', api(S1, 'fit_templates'));
    return [c, c2];
  },
  async 'karar destek'() {
    const c = await cihaz(A, genis), p = await c.sekme(`/program-olustur?a=${S1}`); await dugme(p, /EXOS araçları/).click({ timeout: 20000 }); await dugme(p, 'Analiz, 3P ve beceri onayını göster').click({ timeout: 20000 });
    await p.getByLabel('Antrenman yaşı').waitFor(); const an = (k) => sql(`select ${k} from exos_analysis where athlete_id='${S1}'`);
    // Sporcu, antrenörün ekranı açıkken notunu yazar
    const c2 = await cihaz(S1), p2 = await c2.sekme('/fitness'); await dugme(p2, /Notum, analizim/).click({ timeout: 20000 }); const not = p2.getByLabel('Yaşam ve takvim notum'); await not.fill('Haftaya sınavım var', { timeout: 20000 }); await dugme(p2, 'Notumu kaydet').click(); await oluncaya(() => an('athlete_note') === 'Haftaya sınavım var');
    await p.getByLabel('Antrenman yaşı').fill('2 yıl'); await dugme(p, 'Kuvvet').first().click(); await dugme(p, 'Analizi kaydet').click(); await oluncaya(() => an('training_age') === '2 yıl');
    bak('karar: antrenör kaydedince sporcunun yeni notu silinmez', an('athlete_note') === 'Haftaya sınavım var' && an('qualities') === '{Kuvvet}', an('exos_analysis::text'));
    await not.fill('Sınav bitti'); await dugme(p2, 'Notumu kaydet').click(); bak('karar: sporcu notunu değiştirir, antrenörünkiler durur', await oluncaya(() => an('athlete_note') === 'Sınav bitti') && an('training_age') === '2 yıl', an('exos_analysis::text'));
    await red('karar: sporcu antrenörün alanını yazamaz', api(S1, `exos_analysis?athlete_id=eq.${S1}`, 'PATCH', { training_age: '9' })); await red('karar: sporcu başkasınınkini göremez', api(S2, `exos_analysis?athlete_id=eq.${S1}`)); await red('karar: veli yazamaz', api(V1, `exos_analysis?athlete_id=eq.${S1}`, 'PATCH', { athlete_note: 'x' })); await red('karar: sporcu beceri onayı veremez', api(S1, 'exos_skill_approvals', 'POST', { id: crypto.randomUUID(), athlete_id: S1, skill: 'acc', step: 1 }));
    // Okuma başarısızken boş form eski analizi silmemeli
    c.ag.kural = (q) => (/exos_analysis/.test(q.yol) && !q.yaz ? 400 : null); await c.git(p, `/program-olustur?a=${S1}`); await dugme(p, /EXOS araçları/).click({ timeout: 20000 }); await dugme(p, 'Analiz, 3P ve beceri onayını göster').click({ timeout: 20000 }); await bekle(1500);
    if (await dugme(p, 'Analizi kaydet').count()) await dugme(p, 'Analizi kaydet').click(); await bekle(800); bak('karar: analiz okunamazsa boş form eskisini silmez', an('training_age') === '2 yıl' && await gorunur(p, /Analiz yüklenemedi/, 3000), an('exos_analysis::text')); c.ag.kural = null; c.ag.bozuk.length = 0;
    // 3P ve beceri onayı
    await dugme(p, 'Yeni 3P değerlendirmesi').click(); await dugme(p, 'Kalça Fleksiyon: yetersiz').click(); await p.getByLabel('Not', { exact: true }).first().fill('Sol taraf'); await dugme(p, 'Değerlendirmeyi kaydet').dblclick();
    const uc = () => sql(`select count(*) from exos_assessments where athlete_id='${S1}'`); await oluncaya(() => uc() === '1'); await bekle(500); bak('karar: 3P bir kez kaydedilir ve uyarı çıkar', uc() === '1' && await gorunur(p, /Position yetersiz: Kalça fleksiyon/) && /Kaydedildi\./.test(await metin(p)), `${uc()} ${(await metin(p)).match(/Position – Pattern.{0,300}/)?.[0]}`);
    p.on('dialog', (d) => d.dismiss()); await dugme(p, 'Reaktif aşamaya geç (2. adım)').first().click(); await bekle(500); bak('karar: 1. adım yokken vazgeçilirse 2. adım verilmez', sql(`select count(*) from exos_skill_approvals where athlete_id='${S1}'`) === '0');
    await dugme(p, 'Mekanik onay ver (1. adım)').first().click(); await gorunur(p, /2. adım açılabilir/); await dugme(p, 'Reaktif aşamaya geç (2. adım)').first().click(); bak('karar: 1. adım sonrası 2. adım uyarısız verilir', await oluncaya(() => sql(`select string_agg(step||':'||override, ',' order by step) from exos_skill_approvals where athlete_id='${S1}'`) === '1:false,2:false'));
    // Faz reçetesi yalnız boş alanları doldurur
    await dugme(p, /Günün kuvvet fazı/).click(); await dugme(p, 'Kuvvet (Strength)').click(); bak('karar: faz reçetesi görünür', await gorunur(p, /%85\+ 1RM · 3–6 set · 1–5 tekrar/));
    await dugme(p, 'Reçeteyi boş alanlara uygula').click(); await dugme(p, 'Egzersiz →').click(); await dugme(p, 'Dozaj →').first().click(); await dugme(p, 'Back Squat dozunu aç').click(); bak('karar: antrenörün yazdığı set ve tekrar değişmez', await p.getByLabel('Yük / şiddet').count() + await p.getByLabel('Back Squat yük').count() > 0 && await p.getByLabel('Back Squat yük').inputValue() === '%85+ 1RM' && await p.getByLabel('Tekrar elle').first().inputValue() === '5', await p.getByLabel('Back Squat yük').inputValue());
    await p.getByLabel('Tekrar elle').first().fill('12'); bak('karar: ters orantı uyarısı çıkar', await gorunur(p, /en çok 5 tekrar \(Kuvvet \(Strength\)\); yazılan 12/));
    return [c, c2];
  },
  async 'nefes'() {
    const c = await cihaz(S1), p = await c.sekme('/durum'); const son = () => sql(`select string_agg(mode||' '||pattern||' '||seconds||' '||completed, ',' order by created_at) from breathwork_logs where athlete_id='${S1}'`);
    await dugme(p, /Toparlanma araçları/).click({ timeout: 20000 }); await dugme(p, 'Aktivasyon 4-2-X').click({ timeout: 20000 }); bak('nefes: süre girilmeden başlamaz', await dugme(p, 'X değerini gir').isDisabled());
    await p.getByLabel('Nefes verme süresi saniye').fill('5,5'); await dugme(p, 'Başlat (4-2-5.5)').click(); bak('nefes: adımları gösterir', await gorunur(p, /Nefes al/)); await gorunur(p, /0:02/); await dugme(p, 'Bitir').click();
    bak('nefes: süre ve düzen aynen yazılır', await oluncaya(() => /^up 4-2-5\.5 [23] false$/.test(son())), son()); bak('nefes: kaydedildiği yazar', await gorunur(p, /0:0\d kaydedildi/));
    await dugme(p, 'Kutu nefesi 4-4-4-4').click(); await p.clock.install(); await dugme(p, /Başlat/).click(); await p.clock.runFor(301000); bak('nefes: 5 dakikada kendiliğinden biter', await oluncaya(() => /box 4-4-4-4 300 true/.test(son())), son()); await p.clock.resume();
    await p.getByLabel('Gün ışığında geçen dakika').fill('7,5'); await p.getByRole('checkbox', { name: 'Soğuk duş' }).click(); await dugme(p, 'Bugünü kaydet').dblclick(); const g = () => sql(`select count(*)||' '||max(sunlight_min)||' '||max(stress_practice::text) from circadian_checkins where athlete_id='${S1}'`);
    await oluncaya(() => g().startsWith('1 ')); await bekle(500); bak('nefes: gün kaydı tek ve yazıldığı gibi', g() === '1 7,5 {"Soğuk duş"}', g());
    const c2 = await cihaz(S1), p2 = await c2.sekme('/saglik'); await dugme(p2, /Başlat \(6-4-10\)/).waitFor({ timeout: 20000 }); c2.ag.kural = (q) => (q.yaz ? 'kopuk' : null); await dugme(p2, /Başlat/).click(); await gorunur(p2, /0:01/); await dugme(p2, 'Bitir').click();
    bak('nefes: internetsiz kayıt bekler', await oluncaya(async () => (await kuyruk(p2)).length === 1)); c2.ag.kural = null; await p2.evaluate(() => window.dispatchEvent(new Event('online'))); bak('nefes: bağlantı gelince bir kez yazılır', await oluncaya(() => (son().match(/down/g) ?? []).length === 1, 25000), son());
    await red('nefes: sporcu başkası adına yazamaz', api(S2, 'breathwork_logs', 'POST', { id: crypto.randomUUID(), athlete_id: S1, mode: 'box', pattern: '4', seconds: 5, completed: true })); await red('nefes: sporcu başkasınınkini göremez', api(S2, `breathwork_logs?athlete_id=eq.${S1}`)); bak('nefes: veli çocuğununkini görür', (await api(V1, `breathwork_logs?athlete_id=eq.${S1}`)).g.length === 3); await red('nefes: veli yazamaz', api(V1, 'circadian_checkins', 'POST', { id: crypto.randomUUID(), athlete_id: S1, day: '2026-01-01' }));
    bak('nefes: telefonda sayfa yana taşmaz', await tasmaz(p)); return [c, c2];
  },
  async 'kütüphane'() {
    sql(`insert into exercises (name, category, video_url) select 'Deneme hareketi '||lpad(g::text,4,'0'), 'Sürat', 'https://youtu.be/v'||g from generate_series(1,1100) g`); sql(`insert into exercises (name, category) values ('Şınav köprüsü', 'Core ve stabilite')`);
    const c = await cihaz(A), p = await c.sekme('/hareketler'); await p.getByLabel('Hareket ara').waitFor({ timeout: 20000 });
    await p.getByLabel('Hareket ara').fill('kopru'); bak('kütüphane: Türkçe karaktersiz arama animasyonu bulur', await gorunur(p, /[1-9]\d* hareket/) && !/uyan animasyon yok/.test(await metin(p)));
    await dugme(p, /\. Aç$/).first().click(); bak('kütüphane: animasyon açılır, sıradakine geçilir', await gorunur(p, /1 \/ \d+/)); await dugme(p, 'Sonraki →').click(); bak('kütüphane: ikinciye geçti', await gorunur(p, /2 \/ \d+/)); await p.getByRole('button', { name: 'Kapat' }).last().click();
    await p.getByLabel('Hareket ara').fill('zzzqq'); bak('kütüphane: sonuç yoksa söyler', await gorunur(p, /uyan animasyon yok/)); await p.getByLabel('Hareket ara').fill(''); await dugme(p, /^Pillar Prep, \d+ hareket\. Aç/).click(); bak('kütüphane: bölüm ve gruplar açılır', await gorunur(p, /Soft Tissue · \d+/)); await dugme(p, '← Bütün bölümler').click();
    await p.getByText(/Video kütüphanem/).click(); const say = Number(sql(`select count(*) from exercises`)); bak('kütüphane: 1000 satırdan uzun liste eksiksiz', await gorunur(p, new RegExp(`${say} hareket`)), (await metin(p)).slice(0, 300));
    const ara = p.getByLabel('Video kütüphanesinde ara'); await ara.fill('sinav kopru'); bak('kütüphane: videoda Türkçe karaktersiz arama', await gorunur(p, /Şınav köprüsü/) && new RegExp(`1 / ${say} hareket`).test(await metin(p)));
    await dugme(p, /Şınav köprüsü/).click(); await p.getByLabel('Ad', { exact: true }).fill('Deneme hareketi 0001'); await dugme(p, 'Kaydet').click(); bak('kütüphane: aynı ad ikinci kez kaydedilmez', await gorunur(p, /zaten var/)); c.ag.bozuk.length = 0;
    await p.getByLabel('Ad', { exact: true }).fill('Şınav köprüsü'); await p.getByLabel('Video bağlantısı').fill('youtu.be/xyz'); await dugme(p, 'Kaydet').click(); bak('kütüphane: video bağlantısı tamamlanır', await oluncaya(() => sql(`select video_url from exercises where name='Şınav köprüsü'`) === 'https://youtu.be/xyz'));
    await dugme(p, /Şınav köprüsü/).first().click(); await dugme(p, 'Hareketi sil').click(); await bekle(600); const dur = () => sql(`select count(*) from exercises where name='Şınav köprüsü'`); bak('kütüphane: tek dokunuşla silinmez', dur() === '1');
    if (dur() === '1') await dugme(p, /Emin misin/).click(); bak('kütüphane: onaylayınca silinir', await oluncaya(() => dur() === '0')); bak('kütüphane: telefonda sayfa yana taşmaz', await tasmaz(p));
    // İlk okuma başarısız olursa "hareket yok" denmez, sonra kendini toparlar
    const c2 = await cihaz(A); c2.ag.kural = (q) => (/\/exercises/.test(q.yol) ? 500 : null); const p2 = await c2.sekme('/hareketler'); await p2.getByText(/Video kütüphanem/).click({ timeout: 20000 }); bak('kütüphane: okunamazsa "henüz hareket yok" denmez', await gorunur(p2, /yüklenemedi/i, 8000) && !/Henüz hareket yok/.test(await metin(p2)), (await metin(p2)).slice(0, 400));
    c2.ag.kural = null; c2.ag.bozuk.length = 0; if (await dugme(p2, 'Tekrar dene').count()) await dugme(p2, 'Tekrar dene').click(); bak('kütüphane: yeniden deneyince gelir', await gorunur(p2, /Deneme hareketi 0001/));
    await red('kütüphane: sporcu ekleyemez', api(S1, 'exercises', 'POST', { name: 'x' })); await red('kütüphane: sporcu silemez', api(S1, 'exercises?id=gt.0', 'DELETE')); return [c, c2];
  },
  async 'uzun salon kaydı'() {
    // 16 hafta × 5 gün × 15 hareket = 1200 kayıt: sunucunun 1000 satır sınırını aşar. Kayıtlar başka sporcuya karışmasın diye ayrı kişi.
    const K = 'b0000000-0000-0000-0000-000000000009'; sql(`insert into auth.users (id, email, raw_user_meta_data) values ('${K}','uzun@test.local','{"full_name":"Uzun Kayıt"}'); set session_replication_role = replica; update profiles set role='sporcu', kvkk_consent_at=now(), parent_consent_at=now(), team_group='Sedanter', birth_year=1990, sex='E', athlete_no=9 where id='${K}'`);
    sql(`set session_replication_role = replica; with p as (insert into fit_plans (athlete_id, title, weeks, days, active) select '${K}', 'Uzun program', 16, jsonb_agg(jsonb_build_object('name', 'G'||d, 'items', (select jsonb_agg(jsonb_build_object('id','d'||d||'i'||i,'exercise','Hareket '||d||'.'||i,'muscle','','sets','1','reps','5','rest','','weight','','note','')) from generate_series(1,15) i))) , true from generate_series(1,5) d returning id) insert into fit_logs (plan_id, athlete_id, week, day_idx, item_id, weight, total_reps, done) select p.id, '${K}', w, d-1, 'd'||d||'i'||i, 50, 5, true from p, generate_series(1,16) w, generate_series(1,5) d, generate_series(1,15) i where not (w=16 and d=5 and i=15)`);
    sql(`update profiles set approved_at=now() where id='${K}'`);
    const c = await cihaz(K), p = await c.sekme('/fitness'); await gorunur(p, /Hareket \d\.\d/, 20000); const m = await metin(p); bak('uzun kayıt: 1199 kaydın hepsi okunur (16. haftaya kadar)', /15\. hafta ✓ 16\. hafta ✓/.test(m), m.slice(0, 500));
    c.ag.kural = (q) => (/\/fit_logs/.test(q.yol) && !q.yaz ? 400 : null); await c.git(p, '/fitness'); bak('uzun kayıt: kayıtlar okunamazsa boş kutucuk gösterilmez', await gorunur(p, /yüklenemedi/i, 8000) && !/Hareket \d\.\d/.test(await metin(p)), (await metin(p)).slice(0, 300)); c.ag.bozuk.length = 0; return c;
  },
});
