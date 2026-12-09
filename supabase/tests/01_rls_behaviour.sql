\set QUIET on
insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a','admin@x','{"full_name_ar":"مشرف النظام"}'),
 ('00000000-0000-0000-0000-00000000000b','pres@x','{"full_name_ar":"رئيس النادي"}'),
 ('00000000-0000-0000-0000-000000000001','m1@x','{"full_name_ar":"عضو أول"}'),
 ('00000000-0000-0000-0000-000000000002','m2@x','{"full_name_ar":"عضو ثاني"}');
update profiles set role='super_admin' where id='00000000-0000-0000-0000-00000000000a';
update profiles set role='president' where id='00000000-0000-0000-0000-00000000000b';
\echo '--- anon'
set role anon; select set_config('request.jwt.claim.sub','',false) \g /dev/null
select 'anon profiles' t, count(*) from profiles;
select 'anon public_achievements' t, count(*) from public_achievements;
reset role;
\echo '--- m1 submits idea'
set role authenticated; select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false) \g /dev/null
insert into ideas (title, problem, description, owner_id, owner_name, ref_no, original) values ('لافتات QR','بلاغات متأخرة','لافتة في كل ورشة', null, 'x','x','{}') returning ref_no, owner_name, current_version;
select 'contributors' t, role from idea_contributors;
update ideas set title='لافتات QR محدثة' returning current_version;
\echo '--- m1 tries owner change (expect error)'
update ideas set owner_id='00000000-0000-0000-0000-000000000002';
\echo '--- m1 tries status (expect error)'
update ideas set status='approved';
\echo '--- m1 tries role escalation (expect error)'
update profiles set role='president' where id='00000000-0000-0000-0000-000000000001';
\echo '--- m1 submits achievement then tries publishing (expect error)'
insert into achievements (slug, achieved_on, title_ar, status) values ('qr-signs','2026-12-09','لافتات QR','submitted');
update achievements set status='published', consent_confirmed=true where slug='qr-signs';
select 'm1 audit rows' t, count(*) from audit_log;
\echo '--- m2 cannot see m1 idea'
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false) \g /dev/null
select 'm2 ideas' t, count(*) from ideas;
\echo '--- president approves achievement with consent -> published'
select set_config('request.jwt.claim.sub','00000000-0000-0000-0000-00000000000b',false) \g /dev/null
update achievements set consent_confirmed=true, status='approved' where slug='qr-signs' returning status, approved_by is not null as appr, published_at is not null as pub;
select 'pres ideas' t, count(*) from ideas;
select change_idea_owner((select id from ideas limit 1), '00000000-0000-0000-0000-000000000002', 'تصحيح موثق لصاحب الفكرة بعد مراجعة') ;
select owner_name from ideas;
select 'owner changes' t, count(*) from idea_owner_changes;
insert into meetings (title, starts_at, agenda) values ('اجتماع','2026-12-10 10:00+03','بنود') ;
insert into meeting_decisions (meeting_id, body, owner_id) values ((select max(id) from meetings), 'تجديد الخطوط الأرضية في ورشة G', '00000000-0000-0000-0000-000000000001');
select decision_to_task((select max(id) from meeting_decisions)) as task_id;
select 'pres audit rows' t, count(*) > 0 from audit_log;
select 'versions' t, count(*) from idea_versions;
reset role;
set role anon;
select 'anon public_achievements after' t, count(*) from public_achievements;
select 'anon verify' t, ref_no, owner_name from verify_idea((select verify_token from ideas limit 1));
