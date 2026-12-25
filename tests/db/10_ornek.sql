-- Testler için uydurma kişiler (gerçek kişi değildir)
insert into auth.users (id, email, raw_user_meta_data) values
 ('a0000000-0000-0000-0000-000000000001','antrenor@test.local','{"full_name":"Test Antrenör"}'),
 ('b0000000-0000-0000-0000-000000000001','sporcu1@test.local','{"full_name":"Sporcu Bir"}'),
 ('b0000000-0000-0000-0000-000000000002','sporcu2@test.local','{"full_name":"Sporcu İki"}'),
 ('b0000000-0000-0000-0000-000000000003','bekleyen@test.local','{"full_name":"Onaysız Sporcu"}'),
 ('c0000000-0000-0000-0000-000000000001','veli1@test.local','{"full_name":"Veli Bir","role":"veli"}'),
 ('c0000000-0000-0000-0000-000000000002','veli2@test.local','{"full_name":"Veli İki","role":"veli"}');
set session_replication_role = replica;
update profiles set role='antrenor', approved_at=now(), kvkk_consent_at=now() where id='a0000000-0000-0000-0000-000000000001';
update profiles set role='sporcu', approved_at=now(), kvkk_consent_at=now(), parent_consent_at=now(), team_group='Sporcu', birth_year=2005, sex='E', athlete_no=right(id::text,1)::int where id::text like 'b%';
update profiles set approved_at=null, athlete_no=null where id='b0000000-0000-0000-0000-000000000003';
update profiles set role='veli', approved_at=now(), kvkk_consent_at=now() where id::text like 'c%';
set session_replication_role = origin;
insert into guardians (parent_id, athlete_id, relation) values
 ('c0000000-0000-0000-0000-000000000001','b0000000-0000-0000-0000-000000000001','Anne'),
 ('c0000000-0000-0000-0000-000000000002','b0000000-0000-0000-0000-000000000002','Baba');
insert into test_results (athlete_id, test_key, value, unit, tested_on)
  select id, 'sprint10', 1.8, 'sn', current_date - d from profiles, generate_series(0,2) d where role='sporcu' and approved_at is not null;
insert into wellness (athlete_id, day, sleep, energy, soreness, stress, mood) select id, current_date-1, 4,4,4,4,4 from profiles where role='sporcu' and approved_at is not null;
insert into injuries (athlete_id, region, status, pain) select id, 'diz', 'aktif', 3 from profiles where role='sporcu' and approved_at is not null;
insert into packages (athlete_id, name, sessions_total, price, starts_on) select id, 'Paket', 10, 100, current_date-5 from profiles where role='sporcu' and approved_at is not null;
insert into payments (athlete_id, amount, paid_on) select id, 100, current_date from profiles where role='sporcu' and approved_at is not null;
insert into coach_notes (athlete_id, note) select id, 'gizli not' from profiles where role='sporcu' and approved_at is not null;
insert into fit_plans (athlete_id, title, weeks, days, active, start_date) select id, 'Test programı', 4, '[{"name":"Gün 1","items":[{"id":"i1","exercise":"Back Squat","sets":"3","reps":"5"}]}]', true, current_date from profiles where role='sporcu' and approved_at is not null;
insert into availability_slots (starts_at, minutes) select date_trunc('hour', now()) + (d||' days')::interval, 60 from generate_series(3,8) d;
insert into appointments (athlete_id, starts_at, minutes) select id, now()+interval '5 days', 60 from profiles where role='sporcu' and approved_at is not null;
select setval('athlete_no_seq', 100);
