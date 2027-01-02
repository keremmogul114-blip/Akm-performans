-- Rol ve yetki testleri. Gerçek migration'larla kurulan test veritabanında çalışır; bir beklenti tutmazsa hata koduyla biter.
create schema t; grant usage on schema t to anon, authenticated, service_role;
create table t.sonuc (n serial, ok boolean, ad text, bilgi text); grant all on t.sonuc to anon, authenticated, service_role; grant all on sequence t.sonuc_n_seq to anon, authenticated, service_role;
-- kim: 'anon' ya da kullanıcı kimliği
create function t.kim(k text) returns void language plpgsql as $$ begin
  reset role;
  perform set_config('request.jwt.claims', case when k='anon' then '{"role":"anon"}' else json_build_object('sub',k,'role','authenticated')::text end, false);
  execute 'set role '||case when k='anon' then 'anon' else 'authenticated' end; end $$;
create function t.esit(ad text, q text, beklenen text) returns void language plpgsql as $$ declare r text; begin
  begin execute q into r; exception when others then r := 'HATA '||sqlstate; end;
  insert into t.sonuc (ok, ad, bilgi) values (r is not distinct from beklenen, ad, 'sonuç '||coalesce(r,'∅')||', beklenen '||beklenen); end $$;
-- komut reddedilmeli ya da hiçbir satırı değiştirmemeli
create function t.engelli(ad text, q text) returns void language plpgsql as $$ declare n int; m text; begin
  begin execute q; get diagnostics n = row_count; m := n||' satır'; exception when others then n := 0; m := sqlstate||' '||sqlerrm; end;
  insert into t.sonuc (ok, ad, bilgi) values (n = 0, ad, m); end $$;
create function t.red(ad text, q text, kod text) returns void language plpgsql as $$ declare s text := 'izin verildi'; m text := ''; begin
  begin execute q; exception when others then s := sqlstate; m := sqlerrm; end;
  insert into t.sonuc (ok, ad, bilgi) values (s = any(string_to_array(kod,'|')) or position(kod in m) > 0, ad, s||' '||m); end $$;

\set A 'a0000000-0000-0000-0000-000000000001'
\set S1 'b0000000-0000-0000-0000-000000000001'
\set S2 'b0000000-0000-0000-0000-000000000002'
\set S3 'b0000000-0000-0000-0000-000000000003'
\set V1 'c0000000-0000-0000-0000-000000000001'
select id as r1 from appointments where athlete_id=:'S1' limit 1 \gset
select id as r2 from appointments where athlete_id=:'S2' limit 1 \gset
select min(id) as s1, min(id)+1 as s2, min(id)+2 as s3 from availability_slots \gset

\o /dev/null
-- ── Oturumsuz ──
insert into t.sonuc (ok, ad, bilgi) select not has_table_privilege('anon', c.oid, 'select') and not has_table_privilege('anon', c.oid, 'insert') and not has_table_privilege('anon', c.oid, 'update') and not has_table_privilege('anon', c.oid, 'delete'),
  'oturumsuz: '||relname||' tablosu kapalı', '' from pg_class c where relnamespace='public'::regnamespace and relkind='r' order by relname;
insert into t.sonuc (ok, ad, bilgi) select relrowsecurity, 'erişim kuralı açık: '||relname, '' from pg_class where relnamespace='public'::regnamespace and relkind='r';
-- Oturumsuz çağrılabilen her fonksiyon ya tetikleyici ya da yalnız okuyan yardımcı olmalı
insert into t.sonuc (ok, ad, bilgi) select count(*)=0, 'oturumsuz: veri değiştiren fonksiyon açık değil', coalesce(string_agg(p.oid::regprocedure::text, ', '),'yok')
  from pg_proc p where pronamespace='public'::regnamespace and prorettype<>'trigger'::regtype and provolatile='v' and prosecdef and has_function_privilege('anon',p.oid,'execute');
select t.kim('anon');
select t.red('oturumsuz: randevu alamaz', format('select book_slot(%s,%L)', :'s1', :'S1'), '42501');
select t.red('oturumsuz: randevu iptal edemez', format('select cancel_booking(%s)', :'r1'), '42501');
select t.red('oturumsuz: insert_once çağıramaz', 'select insert_once(gen_random_uuid(),''club_logs'',''[{"day":"2026-01-01"}]'')', '42501');
select t.red('oturumsuz: hesap silemez', format('select delete_account(%L)', :'S1'), '42501');
-- İzin yanlışlıkla açılsa bile gövde de engellemeli (kimliksiz oturum)
reset role; select set_config('request.jwt.claims','{"role":"authenticated"}',false); set role authenticated;
select t.red('kimliksiz oturum: randevu alamaz', format('select book_slot(%s,%L)', :'s1', :'S1'), 'Yetki yok');
select t.red('kimliksiz oturum: randevu iptal edemez', format('select cancel_booking(%s)', :'r1'), 'Yetki yok');
reset role;
select t.esit('oturumsuz denemelerden sonra randevular aynı', 'select count(*) from appointments where status=''planli''', '2');

-- ── Sporcu 1 ──
select t.kim(:'S1');
select t.esit('sporcu: yalnız kendi profili', 'select string_agg(id::text,'','') from profiles', :'S1');
select t.esit('sporcu: '||x||' yalnız kendisinin', format('select count(*) filter (where athlete_id<>%L)||''/''||(count(*)>0) from %I', :'S1', x), '0/true')
  from unnest(array['test_results','wellness','injuries','packages','payments','fit_plans','appointments']) x;
select t.esit('sporcu: antrenör notlarını göremez', 'select count(*) from coach_notes', '0');
select t.engelli('sporcu: başkasına durum yazamaz', format('insert into wellness (athlete_id,day,sleep) values (%L,current_date,3)', :'S2'));
select t.engelli('sporcu: başkasının testini değiştiremez', format('update test_results set value=1 where athlete_id=%L', :'S2'));
select t.engelli('sporcu: başkasının testini silemez', format('delete from test_results where athlete_id=%L', :'S2'));
select t.engelli('sporcu: kendini antrenör yapamaz', format('update profiles set role=''antrenor'' where id=%L', :'S1'));
select t.engelli('sporcu: ödeme ekleyemez', format('insert into payments (athlete_id,amount,paid_on) values (%L,5,current_date)', :'S1'));
select t.red('sporcu: başkasının randevusunu iptal edemez', format('select cancel_booking(%s)', :'r2'), 'Yetki yok');
select t.red('sporcu: olmayan randevu aynı cevap', 'select cancel_booking(999999)', 'Yetki yok');
select t.red('sporcu: başkası adına randevu alamaz', format('select book_slot(%s,%L)', :'s1', :'S2'), 'Yetki yok');
select t.esit('sporcu: kendine randevu alır', format('select book_slot(%s,%L)>0', :'s1', :'S1'), 'true');
select t.red('sporcu: dolu saati alamaz', format('select book_slot(%s,%L)', :'s1', :'S1'), 'Bu saat dolu');
select t.esit('sporcu: kendi randevusunu iptal eder', format('select cancel_booking(%s) is not null', :'r1'), 'true');
select t.red('sporcu: şifre sıfırlayamaz', format('select coach_set_password(%L,''abcdef'')', :'S2'), 'Yalnızca antrenör');

-- ── Tek kayıt (insert_once) ──
select t.esit('tek kayıt: ilk gönderim yazar', format('select insert_once(''11111111-1111-4111-8111-111111111111'',''club_logs'',%L)', json_build_array(json_build_object('athlete_id',:'S1','day','2026-01-05','kind','Antrenman','minutes',60,'rpe',6,'feel',3,'content',array['Kuvvet','Sürat'],'pain',false,'note',null))), 'true');
select t.esit('tek kayıt: aynı numara ikinci kez yazmaz', format('select insert_once(''11111111-1111-4111-8111-111111111111'',''club_logs'',%L)', json_build_array(json_build_object('athlete_id',:'S1','day','2026-01-05','kind','Antrenman','minutes',60,'rpe',6,'feel',3,'content',array['Kuvvet','Sürat'],'pain',false,'note',null))), 'false');
select t.esit('tek kayıt: tabloda 1 satır, liste alanı ve yük doğru', 'select count(*)||'' ''||max(load_au)||'' ''||max(array_length(content,1)) from club_logs where day=''2026-01-05''', '1 360 2');
select t.engelli('tek kayıt: başkası adına yazamaz', format('do $d$ begin perform insert_once(''22222222-2222-4222-8222-222222222222'',''club_logs'',%L); end $d$', json_build_array(json_build_object('athlete_id',:'S2','day','2026-01-06','kind','Antrenman','minutes',60,'rpe',6,'feel',3,'pain',false))));
select t.red('tek kayıt: izinsiz tablo', format('select insert_once(gen_random_uuid(),''payments'',%L)', json_build_array(json_build_object('athlete_id',:'S1','amount',5))), '42501');
select t.red('tek kayıt: bilinmeyen tablo', 'select insert_once(gen_random_uuid(),''x; drop table profiles'',''[{"a":1}]'')', 'Bilinmeyen tablo');
select t.red('tek kayıt: numara tablosu okunamaz', 'select count(*) from client_ops', '42501');
reset role;
select t.esit('tek kayıt: reddedilen işlemin numarası da yazılmaz', 'select count(*) from client_ops where op=''22222222-2222-4222-8222-222222222222''', '0');

-- ── Onaysız sporcu ──
select t.kim(:'S3');
select t.red('onaysız sporcu: randevu alamaz', format('select book_slot(%s,%L)', :'s2', :'S3'), 'Hesap onaylı değil');
select t.engelli('onaysız sporcu: kendini onaylayamaz', format('update profiles set approved_at=now() where id=%L', :'S3'));

-- ── Veli 1 ──
select t.kim(:'V1');
select t.esit('veli: kendisi ve çocuğu', 'select count(*) from profiles', '2');
select t.esit('veli: '||x||' yalnız çocuğunun', format('select count(*) filter (where athlete_id<>%L)||''/''||(count(*)>0) from %I', :'S1', x), '0/true')
  from unnest(array['test_results','wellness','injuries','packages','payments','appointments']) x;
select t.esit('veli: antrenör notlarını göremez', 'select count(*) from coach_notes', '0');
select t.red('veli: başka çocuk adına randevu alamaz', format('select book_slot(%s,%L)', :'s2', :'S2'), 'Yetki yok');
select t.red('veli: başka çocuğun randevusunu iptal edemez', format('select cancel_booking(%s)', :'r2'), 'Yetki yok');
select t.esit('veli: çocuğuna randevu alır', format('select book_slot(%s,%L)>0', :'s2', :'S1'), 'true');
select t.engelli('veli: test sonucu değiştiremez', 'update test_results set value=1');
select t.engelli('veli: kendini başka çocuğa bağlayamaz', format('insert into guardians (parent_id,athlete_id) values (%L,%L)', :'V1', :'S2'));

-- ── Mesajlar ──
select t.kim(:'A');
insert into messages (sender_id, athlete_id, kind, body) values (:'A', :'S1', 'mesaj', 'S1 özel'), (:'A', :'S2', 'mesaj', 'S2 özel');
insert into messages (sender_id, athlete_id, parent_id, kind, body) values (:'A', :'S1', :'V1', 'mesaj', 'V1 özel');
insert into messages (sender_id, team_group, kind, body) values (:'A', 'Herkes', 'duyuru', 'duyuru');
select t.kim(:'S1');
select t.esit('mesaj: sporcu kendi yazışması + duyuru', 'select string_agg(body,'','' order by id) from messages', 'S1 özel,duyuru');
select t.engelli('mesaj: sporcu başkasına yazamaz', format('insert into messages (sender_id,athlete_id,kind,body) values (%L,%L,''mesaj'',''x'')', :'S1', :'S2'));
select t.engelli('mesaj: sporcu duyuru yapamaz', format('insert into messages (sender_id,team_group,kind,body) values (%L,''Herkes'',''duyuru'',''x'')', :'S1'));
select t.kim(:'V1');
select t.esit('mesaj: veli kendi kanalı + duyuru', 'select string_agg(body,'','' order by id) from messages', 'V1 özel,duyuru');

-- ── Antrenör ──
select t.kim(:'A');
select t.esit('antrenör: bütün profiller', 'select count(*) from profiles', '6');
select t.esit('antrenör: bütün testler', 'select count(distinct athlete_id) from test_results', '2');
select t.esit('antrenör: not okur', 'select count(*) from coach_notes', '2');
select t.esit('antrenör: sporcu onaylar', format('select approve_athlete(%L)>0', :'S3'), 'true');
select t.esit('antrenör: randevuyu tablo üzerinden değiştirir', format('with u as (update appointments set status=''iptal'' where id=%s returning 1) select count(*) from u', :'r2'), '1');
reset role;

-- ── Zorluk 30 dakika sonra (0036), takım adı ve uyku (0037) ──
insert into fit_plans (id, athlete_id, title, weeks, days) overriding system value values (9361, :'S1', 'Z', 4, '[]'), (9362, :'S2', 'Z', 4, '[]');
select t.kim(:'S1');
select t.esit('salon seansı: sporcu kendininkini ekler', 'with u as (insert into fit_sessions (plan_id,week,day_idx,day,title,ended_at) values (9361,1,0,current_date,''Z1'',now()-interval ''31 minutes''), (9361,1,1,current_date,''Z2'',now()) returning 1) select count(*) from u', '2');
select t.engelli('salon seansı: başkası adına eklenemez', format('insert into fit_sessions (athlete_id,plan_id,week,day_idx,day,title) values (%L,9362,1,0,current_date,''x'')', :'S2'));
select t.engelli('salon seansı: başkasının planına eklenemez', 'insert into fit_sessions (plan_id,week,day_idx,day,title) values (9362,1,0,current_date,''x'')');
select t.engelli('salon seansı: bitiş saati sonradan değişmez', 'update fit_sessions set ended_at=now()');
select t.engelli('hatırlatma kaydı sporcuya kapalı', 'select * from rpe_notices');
select t.engelli('hatırlatma sporcu tarafından çalıştırılamaz', 'select rpe_hatirlat()');
select t.esit('takım adı: sporcu kendininkini yazar', format('with u as (update profiles set team_name=''Yeni Takım'' where id=%L returning 1) select count(*) from u', :'S1'), '1');
select t.esit('takım adı: başkasınınki değişmez', format('with u as (update profiles set team_name=''X'' where id=%L returning 1) select count(*) from u', :'S2'), '0');
select t.kim(:'S2');
select t.esit('salon seansı: başka sporcu göremez', 'select count(*) from fit_sessions', '0');
select t.kim(:'V1');
select t.esit('salon seansı: veli çocuğununkini görür', 'select count(*) from fit_sessions', '2');
select t.kim(:'A');
select t.esit('salon seansı: antrenör görür', 'select count(*) from fit_sessions where athlete_id is not null and title like ''Z%''', '2');
reset role;
insert into vault.secrets (name, decrypted_secret) select 'hook_secret', 'deneme' where not exists (select 1 from vault.secrets where name='hook_secret');
delete from rpe_notices; update program_complete set rpe=5 where rpe is null; update train_sessions set rpe=5 where rpe is null and done_at is not null;
select t.esit('hatırlatma: yalnız 30 dakikası dolan seans', 'select rpe_hatirlat()', '1');
select t.esit('hatırlatma: bildirim servisine gider', 'select body->>''type'' from net.calls order by id desc limit 1', 'rpe');
select t.esit('hatırlatma: aynı seans ikinci kez sorulmaz', 'select rpe_hatirlat()', '0');
select t.esit('hatırlatma: 5 dakikada bir çalışır', 'select schedule from cron.job where jobname=''zorluk-hatirlatma''', '*/5 * * * *');
select t.esit('uyku: yuvarlanmaz', 'with u as (insert into wellness (athlete_id,day,sleep,energy,soreness,stress,mood,sleep_hours) select id,current_date-400,3,3,3,3,3,8.255 from profiles where role=''sporcu'' limit 1 returning sleep_hours) select sleep_hours from u', '8.255');

-- ── Bitmeyen salon günü ve bildirim kaydı (0039) ──
reset role; set session_replication_role = replica;
insert into fit_logs (plan_id, athlete_id, week, day_idx, item_id, done, updated_at) select id, athlete_id, w, 1, 'i1', true, now() - g * interval '1 day' from (select * from fit_plans where athlete_id = :'S1' order by id limit 1) p, (values (40, 2), (41, 0)) x(w, g);
set session_replication_role = origin;
select t.kim(:'S1');
select t.esit('salon: bitirilmeyen gün ertesi gün eksik görünür, bugünkü beklenir', 'select string_agg(split_part(source_id,'':'',2)||'' ''||status||'' ''||coalesce(load_au::text,''boş''), '','') from training_loads where source=''salon_eski'' and split_part(source_id,'':'',2) in (''40'',''41'')', '40 ikisi_eksik boş');
select t.esit('bildirim: sporcu gönderim kaydını göremez', 'select count(*) from push_runs', '0');
select t.red('bildirim: sporcu gönderim kaydı yazamaz', 'insert into push_runs (key,type) values (''x'',''weekly'')', '42501');
select t.kim(:'A');
select t.red('bildirim: antrenör de kaydı değiştiremez', 'update push_runs set sent=9', '42501');
reset role; delete from fit_logs where week in (40, 41);
-- ── Birleşik yük (0038) ──
reset role; set session_replication_role = replica;
insert into programs (id, title, day, athlete_id, items, kind) overriding system value values (900, 'Yük programı', '2026-03-02', :'S1', '[]', 'saha');
insert into program_complete (athlete_id, program_id, day, rpe, minutes, at) values (:'S1', 900, '2026-03-02', 7, 60, '2026-03-02 18:00+03');
insert into programs (id, title, day, team_group, items) overriding system value values (901, 'Grup programı', '2026-03-07', 'Sporcu', '[]');
insert into program_complete (athlete_id, program_id, day, rpe, minutes, at) values (:'S1', 901, '2026-03-07', 5, 60, '2026-03-07 18:00+03'), (:'S2', 901, '2026-03-07', 5, 60, '2026-03-07 18:00+03');
insert into train_sessions (id, athlete_id, day, title, source, done_at, minutes) values ('90000000-0000-4000-8000-000000000001', :'S1', '2026-03-03', 'RPE yok', 'sporcu', '2026-03-03 18:00+03', 45), ('90000000-0000-4000-8000-000000000002', :'S1', '2026-03-03', 'Bitmedi', 'sporcu', null, 45), ('90000000-0000-4000-8000-000000000003', :'S2', '2026-03-03', 'Başkası', 'sporcu', '2026-03-03 18:00+03', 45);
insert into club_logs (id, athlete_id, day, kind, minutes, rpe, feel) overriding system value values (9001, :'S1', '2026-03-04', 'Maç', 90, 9, 3), (9002, :'S1', '2026-03-05', 'Bireysel', 40, 5, 3), (9003, :'S1', '2026-03-05', 'Antrenman', 80, 6, 3);
insert into fit_logs (plan_id, athlete_id, week, day_idx, item_id, done, updated_at) select id, athlete_id, 1, 0, 'i1', true, '2026-03-06 18:00+03' from fit_plans where athlete_id = :'S1' order by id limit 1;
insert into fit_sessions (id, athlete_id, plan_id, week, day_idx, day, title, rpe, ended_at) overriding system value select 9100, athlete_id, id, 2, 0, '2026-03-05', 'Süre yok', 6, '2027-03-05 18:00+03' from fit_plans where athlete_id = :'S1' order by id limit 1;
select plan_id||':1:0' as eski from fit_logs where athlete_id = :'S1' and updated_at = '2026-03-06 18:00+03' \gset
set session_replication_role = origin;
select t.kim(:'S1');
select t.esit('yük: 60 dk × 7 = 420, tür programdan', 'select load_au||'' ''||kind||'' ''||status from training_loads where source=''program'' and day=''2026-03-02''', '420 saha tam');
select t.esit('yük: RPE yoksa yük boş, 0 değil', 'select coalesce(load_au::text,''boş'')||'' ''||status||'' ''||minutes from training_loads where source=''gunluk'' and day=''2026-03-03''', 'boş rpe_eksik 45');
select t.esit('yük: süre yoksa yük boş', 'select coalesce(load_au::text,''boş'')||'' ''||status||'' ''||scope from training_loads where source=''salon'' and source_id=''9100''', 'boş sure_eksik yeni');
select t.esit('yük: maç, bireysel ve takım ayrı', 'select string_agg(kind||load_au, '','' order by source_id) from training_loads where source=''kulup'' and day between ''2026-03-04'' and ''2026-03-05''', 'mac810,bireysel200,takim480');
select t.esit('yük: eski salon günü eksik diye görünür', format('select status||'' ''||scope||'' ''||day from training_loads where source=''salon_eski'' and source_id=%L', :'eski'), 'ikisi_eksik eski 2026-03-06');
select t.esit('yük: sporcu yalnız kendi yükünü görür', format('select count(*) filter (where athlete_id<>%L)||''/''||(count(*)>0) from training_loads', :'S1'), '0/true');
select t.red('yük: sporcu düzeltme fonksiyonunu kullanamaz', 'select load_correct(''kulup'',''9001'',10,1)', '42501');
select t.red('yük: sporcu çift kayıt kararı veremez', 'select load_same(''salon'',''9100'',''kulup'',''9002'',true)', '42501');
select t.engelli('yük: geçmişe elle yazılamaz', format('insert into load_edits (athlete_id,source,source_id,field) values (%L,''kulup'',''9001'',''rpe'')', :'S1'));
update train_sessions set rpe = 5 where id = '90000000-0000-4000-8000-000000000001';
select t.esit('yük: sporcunun ilk cevabı düzeltme sayılmaz', 'select count(*) from load_edits where source_id=''90000000-0000-4000-8000-000000000001''', '0');
update train_sessions set rpe = 6 where id = '90000000-0000-4000-8000-000000000001';
select t.esit('yük: sporcu cevabını değiştirince eskisi saklanır', 'select old_value||''>''||new_value||'' ''||(edited_by=athlete_id) from load_edits where source_id=''90000000-0000-4000-8000-000000000001''', '5>6 true');
select t.kim('c0000000-0000-0000-0000-000000000002');
select t.esit('yük: veli başka çocuğun yükünü ve geçmişini göremez', format('select (select count(*) from training_loads where athlete_id=%L)||''/''||(select count(*) from load_edits where athlete_id=%L)', :'S1', :'S1'), '0/0');
select t.kim(:'V1');
select t.esit('yük: veli çocuğunun yükünü görür', 'select sum(load_au) from training_loads where source=''kulup'' and day=''2026-03-04''', '810');
select t.red('yük: veli düzeltemez', 'select load_correct(''kulup'',''9001'',10,1)', '42501');
select t.kim(:'S3');
select t.esit('yük: başka sporcu göremez', format('select count(*) from training_loads where athlete_id<>%L', :'S3'), '0');
select t.kim('anon');
select t.red('yük: oturumsuz görünüm kapalı', 'select count(*) from training_loads', '42501');
select t.red('yük: oturumsuz düzeltemez', 'select load_correct(''kulup'',''9001'',10,1)', '42501');
select t.kim(:'A');
select load_correct('kulup', '9001', 80, null, null), load_correct('program', '900:2026-03-02:'||:'S1', null, 8, 'kardiyo'), load_correct('salon', '9100', 50), load_correct('salon_eski', :'eski', 55, 6);
select t.esit('yük: antrenör kulüp kaydını düzeltir, yük yeniden hesaplanır', 'select minutes||'' ''||rpe||'' ''||load_au from club_logs where id=9001', '80 9 720');
select t.esit('yük: düzeltmede eski değer ve düzelten yazılır', format('select field||old_value||''>''||new_value||'' ''||(edited_by=%L) from load_edits where source=''kulup'' and source_id=''9001''', :'A'), 'sure90>80 true');
select t.esit('yük: tür düzeltmesi yalnız o kaydı değiştirir', 'select l.kind||''/''||p.kind||''/''||l.load_au from training_loads l, programs p where p.id=900 and l.source=''program'' and l.day=''2026-03-02''', 'kardiyo/saha/480');
select t.esit('yük: eksik süre tamamlanınca yük çıkar', 'select load_au||'' ''||status from training_loads where source=''salon'' and source_id=''9100''', '300 tam');
select t.esit('yük: eski salon günü gerçek değerle bir kez sayılır', 'select count(*)||'' ''||sum(load_au)||'' ''||min(scope) from training_loads where day=''2026-03-06''', '1 330 eski');
select load_correct('program', source_id, 30, 9, 'kardiyo') from training_loads where day='2026-03-07' and athlete_id=:'S2';
select t.esit('yük: grup programında düzeltme yalnız o sporcuya işler', 'select string_agg(load_au||kind, '','' order by athlete_id) from training_loads where day=''2026-03-07''', '300diger,270kardiyo');
select t.esit('yük: kayıt numaraları tekil', 'select count(*)-count(distinct source||source_id) from training_loads', '0');
select t.red('yük: sınır dışı değer reddedilir', 'select load_correct(''kulup'',''9001'',0,5)', 'Süre 1');
select t.red('yük: olmayan kayıt', 'select load_correct(''kulup'',''123456'',60,5)', 'Kayıt bulunamadı');
select load_same('salon', '9100', 'kulup', '9002', true);
select t.esit('yük: "aynı antrenman" kararı kaydı silmez', 'select same_as||'' ''||load_au from training_loads where source=''salon'' and source_id=''9100''', 'kulup:9002 300');
select t.red('yük: iki kayıt birbirini dışlayamaz', 'select load_same(''kulup'',''9002'',''salon'',''9100'',true)', 'zaten');
select t.red('yük: başka günün kaydı aynı sayılamaz', 'select load_same(''kulup'',''9002'',''kulup'',''9001'',true)', 'aynı sporcunun');
select load_same('salon', '9100', 'kulup', '9002', false);
select t.esit('yük: karar geri alınır', 'select coalesce(same_as,''yok'') from training_loads where source=''salon'' and source_id=''9100''', 'yok');
select t.engelli('yük: antrenör de geçmişi değiştiremez', 'update load_edits set new_value=''1''');
select t.engelli('yük: antrenör de geçmişi silemez', 'delete from load_edits');
reset role; set role service_role;
select t.esit('bildirim: servis gönderim kaydı yazar', 'with x as (insert into push_runs (key,type) values (''weekly:test'',''weekly'') returning 1) select count(*) from x', '1');
select t.red('bildirim: aynı gönderim ikinci kez başlamaz', 'insert into push_runs (key,type) values (''weekly:test'',''weekly'')', '23505');
select t.esit('yük: bildirim servisi aynı görünümü okur', 'select count(*)>0 from training_loads', 'true');
reset role;

-- ── Bildirim servisi (service_role): kullandığı tabloları okur, başka tabloya dokunamaz ──
select t.esit('bildirim servisi: gereken tabloları okur', $q$select bool_and(has_table_privilege('service_role', 'public.'||x, 'select')) from unnest(array['profiles','messages','guardians','push_subscriptions','wellness','club_logs','cmj_checks','injuries','program_complete','train_sessions','packages','package_notices','appointments','payments']) x$q$, 'true');
select t.esit('bildirim servisi: bitmiş aboneliği siler, paket uyarısını yazar', $q$select has_table_privilege('service_role','public.push_subscriptions','delete') and has_table_privilege('service_role','public.package_notices','insert')$q$, 'true');
select t.esit('bildirim servisi: profil ve mesaj değiştiremez', $q$select has_table_privilege('service_role','public.profiles','update') or has_table_privilege('service_role','public.messages','insert') or has_table_privilege('service_role','public.coach_notes','select')$q$, 'false');

\o
\pset format unaligned
\pset tuples_only on
select case when ok then '✓ ' else '✗ ' end||ad||case when ok then '' else '  → '||bilgi end from t.sonuc where ad not like 'erişim kuralı açık%' and ad not like 'oturumsuz: % tablosu kapalı' or not ok order by n;
select 'Yetki testi: '||count(*) filter (where ok)||' geçti, '||count(*) filter (where not ok)||' kaldı' from t.sonuc;
do $$ begin if exists (select 1 from t.sonuc where not ok) then raise exception 'Yetki testi kaldı'; end if; end $$;
