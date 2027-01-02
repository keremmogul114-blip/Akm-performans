# Migration kaydı

Canlıda uygulananların listesi `supabase/migrations/KILIT.json` dosyasındadır. Her yayında `tests/db/migration-denetle.mjs` bu dosyayı denetler.

## Bugünkü durum (25.12.2026)

- 37 migration dosyasının tamamı canlıda uygulanmış durumda. Uygulanmayı bekleyen yok.
- Supabase'in kendi geçmiş tablosunda yalnız 0033–0038 yazıyor. 0001–0032 SQL ekranından elle çalıştırılmıştı. Bu tabloya sonradan satır **eklenmedi**: kayıt o tarihte tutulmamıştı, varmış gibi gösterilmedi.
- 0001–0032'nin uygulanmış olduğu başka yolla doğrulandı: dosyalardan kurulan boş veritabanı ile canlının şeması 1240 öğede karşılaştırıldı. Tek fark bir fonksiyon izniydi, 0034 ile giderildi.
- Bu dosyaları canlıda **yeniden çalıştırma**.
- Staging'de 35 dosyanın tamamı 25.12.2026'da sırayla uygulandı ve geçmişe o gün gerçekten çalıştırıldıkları için yazıldı. 0034 sonrasında yerel, staging ve canlı şemaları karşılaştırıldı: 1254 öğenin tamamı aynı (0034 ile eklenen tabloyla sayı arttı).

## Yeni migration nasıl eklenir

1. Sıradaki numarayla dosya aç: `supabase/migrations/0036_kisa_ad.sql`. Başına şu dört satırı yaz:

```sql
-- 0036: Kısa başlık
-- Değişen: ne değişti
-- Etkilenen: hangi tablo ve fonksiyonlar
-- Veri kaybı riski: yok / varsa ne
-- Geri alma: supabase/geri/0036_geri.sql
```

2. Geri alma dosyasını yaz: `supabase/geri/0036_geri.sql`.
3. `tests/db/calistir.sh` ile yerelde dene, staging projesine uygula, `node tests/db/migration-denetle.mjs --kilitle 0036 staging` çalıştır.
4. O günün yedeğini doğrula, onay al, canlıya uygula, `node tests/db/migration-denetle.mjs --kilitle 0036 canli` çalıştır.

Veri silen komutlar (`drop table`, `drop column`, `truncate`, `delete from`) için ayrıca `-- ONAYLI SİLME: neden, kim onayladı` satırı gerekir; yoksa yayın durur. Uygulanmış bir dosyayı değiştirmek de yayını durdurur.

## Dosyalar

"Kurulumda veri değişikliği" sütunu dosyanın o gün yaptığı işlemi anlatır; hepsi geçmişte tamamlandı. Geri alma sütununda "yedekten" yazanların hazır geri alma dosyası yok: üstlerine yeni özellikler kurulduğu için tek başlarına geri alınmamalı.

| No | Ne değişti | Etkilenen | Kurulumda veri değişikliği | Geri alma | Supabase geçmişi |
|---|---|---|---|---|---|
| 0001 | ilk veritabanı kurulumu | yeni tablo: profiles, wellness, club_logs, test_results, gps_documents, gps_draft_rows, gps_data, gps_audit; fonksiyon: is_coach, my_role, handle_new_user | yok | yedekten | elle |
| 0002 | 2. kurulum | fonksiyon: handle_new_user, make_coach | yok | yedekten | elle |
| 0003 | Antrenman programı, maç takvimi, GPS elle giriş ve sporcu detayı için gerekenler | yeni tablo: matches, programs, program_done, program_complete; değişen tablo: gps_data; fonksiyon: my_group | yok | yedekten | elle |
| 0004 | Sporcunun kendi maçları ve MD günlerine göre otomatik program (MD şablonu) | değişen tablo: matches, programs, program_done, program_complete | yok | yedekten | elle |
| 0005 | Sporcu ve antrenör profil fotoğrafı | değişen tablo: profiles | yok | yedekten | elle |
| 0006 | Kayıt onayı ve antrenörün sporcu şifresini sıfırlaması | değişen tablo: profiles; fonksiyon: my_group, approve_athlete, reject_athlete, coach_set_password | satır günceller: profiles | yedekten | elle |
| 0007 | ölçüm notları, haftalık mikro döngü (MD planı), oyuncu gelişim profili | yeni tablo: measurement_notes, cycle_days, dev_profiles; fonksiyon: dev_profiles_guard | yok | yedekten | elle |
| 0008 | haftalık döngüde takım içi bölmeler (oynamayanlar, mevki, alt takım, kulüp maçı olanlar) | yeni tablo: fit_plans, fit_logs; değişen tablo: profiles, matches, cycle_days | yok | yedekten | elle |
| 0009 | test normları, sakatlık takibi, mesajlar / duyurular, paket-randevu-ödeme | yeni tablo: test_norms, injuries, messages, message_reads, packages, appointments, payments | yok | yedekten | elle |
| 0010 | Anlık bildirim (web push) ve yapay zekâ rapor yorumu | yeni tablo: push_subscriptions, ai_reports; fonksiyon: call_push, messages_push | yok | yedekten | elle |
| 0011 | CMJ ile yorgunluk takibi. Video cihazda kalır; yalnız ölçüm kaydedilir | yeni tablo: cmj_checks | yok | yedekten | elle |
| 0012 | Veli görünümü. Veli yalnız bağlı olduğu çocuğun verisini OKUR; hiçbir şey yazamaz | yeni tablo: guardians, parent_invites; değişen tablo: profiles; fonksiyon: handle_new_user, is_parent_of, create_parent_code, redeem_parent_code | yok | yedekten | elle |
| 0013 | Yoklama ve program şablonları | yeni tablo: attendance, program_templates | yok | yedekten | elle |
| 0014 | Ayın 1'i 09:07 (İstanbul): velilere ve sporculara geçen ayın gelişim raporu bildirimi | — | yok | yedekten | elle |
| 0015 | "Genel üye" grubu kalktı: bireysel üyeler Atlet ve Sedanter olarak ikiye ayrıldı | — | satır günceller: profiles, programs, cycle_days, messages, matches, gps_documents | yedekten | elle |
| 0016 | 1) Paket hatırlatması: aynı paket için aynı uyarı bir kez gider | yeni tablo: package_notices, deletion_requests, kvkk_log, exercises; değişen tablo: test_results, gps_audit, gps_draft_rows; fonksiyon: delete_account | yok | yedekten | elle |
| 0017 | online randevu (boş saatler), sezon planı, sedanter sağlık takibi | yeni tablo: availability_slots, season_phases, health_logs, health_goals; fonksiyon: book_slot, cancel_booking | yok | yedekten | elle |
| 0018 | Yapılandırılmış antrenman günlüğü (pist ve teknik branşlar) | yeni tablo: metric_types, train_sessions, train_blocks, train_sets, train_templates; fonksiyon: valid_metrics, train_session_of_block, train_own, train_own_self, train_visible, train_session_guard, train_set_guard | yok | yedekten | elle |
| 0019 | Güvenlik turu | yeni tablo: parent_code_attempts; fonksiyon: profiles_guard, is_approved, redeem_parent_code | yok | yedekten | elle |
| 0020 | Excel'den toplu sporcu ekleme + ilk girişte KVKK onayı | fonksiyon: approve_imported, give_consent | yok | yedekten | elle |
| 0021 | Antrenör yeni seans planlayınca sporcuya bildirim (push fonksiyonu, type = session) | fonksiyon: train_sessions_push | yok | yedekten | elle |
| 0022 | Metinden program + sporcu sonuç girişi + yıllık plan bireysel gruplarda da | değişen tablo: program_done, program_complete, season_phases | yok | yedekten | elle |
| 0023 | Gruplar sadeleşti: U15/U17/U19 ve Atlet → Sporcu; Sedanter kalır | değişen tablo: profiles, season_phases; fonksiyon: profiles_guard, handle_new_user | satır günceller: profiles, programs, cycle_days, messages, matches, gps_documents, season_phases | yedekten | elle |
| 0024 | Tanita (biyoelektrik empedans) vücut analizi ölçümleri | yeni tablo: body_comp | yok | yedekten | elle |
| 0025 | Sporcu kendi Tanita raporunu yükler (GPS'te olduğu gibi). Yalnız kendi satırlarını yazar / siler; başkasınınkine dokunamaz | — | yok | yedekten | elle |
| 0026 | EXOS karar destek modülleri: | yeni tablo: exos_assessments, exos_skill_approvals, exos_analysis; fonksiyon: exos_analysis_guard | yok | yedekten | elle |
| 0027 | EXOS Faz 2: nefes çalışması kayıtları ve günlük sirkadiyen / stres aşılama kontrolü | yeni tablo: breathwork_logs, circadian_checkins | yok | yedekten | elle |
| 0028 | (1) Salon programında egzersiz bazında "Tamamlandı" işareti; (2) veli ↔ antrenör mesaj kanalı | değişen tablo: fit_logs, messages | yok | yedekten | elle |
| 0029 | (1) Salon programında set bazlı kayıt; (2) salon programı şablonları. Yalnız ekleme yapar, mevcut veri değişmez | yeni tablo: fit_templates; değişen tablo: fit_logs | yok | yedekten | elle |
| 0030 | Koç akışı. Yalnız ekleme yapar; mevcut kayıtlar ve sakatlık durumu değişmez | yeni tablo: coach_reviews, coach_notes; fonksiyon: handle_new_user | yok | yedekten | elle |
| 0031 | Video kütüphanesi: kategoriler yeniden denetlendi (yalnız exercises.category değişir; ad, link ve ipuçları aynı) | — | satır günceller: exercises | `geri/0031_geri.sql` | elle |
| 0032 | LTAD (uzun dönemli sporcu gelişimi) denemesi. Yalnız ekleme yapar; mevcut veri değişmez | yeni tablo: ltad_profiles, ltad_screens; değişen tablo: season_phases | yok | yedekten | elle |
| 0033 | Salon programında bir günü bitiren sporcunun aktif paketinden 1 seans düşer | değişen tablo: appointments; fonksiyon: fit_day_to_package, fit_logs_package | yok | yedekten | kayıtlı |
| 0034 | Faz 1A. Randevu fonksiyonlarında kesin yetki denetimi + yarım kalan kayıtların iki kez yazılmaması | yeni tablo: client_ops; fonksiyon: book_slot, cancel_booking, insert_once | yok | `geri/0034_geri.sql` | kayıtlı |
| 0035 | Bildirim servisinin (service_role) okuma izinleri | yalnız izin: 14 tablo | yok | `geri/0035_geri.sql` | kayıtlı |
| 0036 | Zorluk 30 dakika sonra sorulur, salon seansı kaydı | 2 tablo (fit_sessions, rpe_notices), rpe_hatirlat(), 5 dakikalık zamanlayıcı | yok | `geri/0036_geri.sql` | kayıtlı |
| 0037 | Takım adı izni, uyku süresi yuvarlanmaz | izin: profiles.team_name; wellness.sleep_hours türü | yok (tür genişledi, değerler aynı) | `geri/0037_geri.sql` | kayıtlı |
| 0038 | Birleşik antrenman yükü, düzeltme geçmişi, çift kayıt kararı | görünüm training_loads; tablo load_edits; load_correct(), load_same(); programs.kind, train_sessions.kind | yok | `geri/0038_geri.sql` | kayıtlı |
| 0039 | Bildirim çağrısı kesilmez, gönderim kaydı, bitirilmeyen salon günü eksik görünür | call_push(); tablo push_runs; görünüm training_loads | yok | `geri/0039_geri.sql` | **canlıda yok** |
