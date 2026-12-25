-- Şemanın parmak izi: canlı ile yerel test veritabanını karşılaştırmak için. Yalnız okur, kişisel veri içermez.
with x(tur, ad, tanim) as (
  select 'kolon', c.relname||'.'||a.attname, format_type(a.atttypid,a.atttypmod)||case when a.attnotnull then ' nn' else '' end||coalesce(' d='||pg_get_expr(d.adbin,d.adrelid),'')||a.attidentity::text||a.attgenerated::text
    from pg_attribute a join pg_class c on c.oid=a.attrelid left join pg_attrdef d on d.adrelid=c.oid and d.adnum=a.attnum
    where c.relnamespace='public'::regnamespace and c.relkind='r' and a.attnum>0 and not a.attisdropped
  union all select 'kisit', conrelid::regclass||'.'||conname, pg_get_constraintdef(oid) from pg_constraint where connamespace='public'::regnamespace and contype<>'n'
  union all select 'dizin', c.relname, pg_get_indexdef(c.oid) from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='i'
  union all select 'kural', schemaname||'.'||tablename||'.'||policyname, concat_ws(' | ',permissive,cmd,roles::text,qual,with_check) from pg_policies where schemaname in ('public','storage')
  union all select 'rls', c.relname, c.relrowsecurity::text from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r'
  union all select 'tetik', tgrelid::regclass||'.'||tgname, regexp_replace(pg_get_triggerdef(oid),'EXECUTE.*','')||tgfoid::regproc||' '||tgenabled::text from pg_trigger where not tgisinternal and (tgrelid in (select oid from pg_class where relnamespace='public'::regnamespace) or tgname='on_auth_user_created')
  union all select 'fonksiyon', p.oid::regprocedure::text, md5(regexp_replace(p.prosrc,'\s+',' ','g'))||' def='||p.prosecdef||' '||coalesce(p.proconfig::text,'')||' '||p.provolatile::text
    from pg_proc p where pronamespace='public'::regnamespace and not exists (select 1 from pg_depend d where d.objid=p.oid and d.deptype='e')
  union all select 'izin_fonksiyon', p.oid::regprocedure::text, r||'='||has_function_privilege(r,p.oid,'execute') from pg_proc p, unnest(array['anon','authenticated']) r
    where pronamespace='public'::regnamespace and not exists (select 1 from pg_depend d where d.objid=p.oid and d.deptype='e')
  union all select 'izin_tablo', c.relname, r||':'||(select string_agg(left(p,3),',') from unnest(array['SELECT','INSERT','UPDATE','DELETE','TRUNCATE']) p where has_table_privilege(r,c.oid,p)) from pg_class c, unnest(array['anon','authenticated']) r where c.relnamespace='public'::regnamespace and c.relkind='r'
  union all select 'izin_kolon', c.relname||'.'||a.attname, 'upd' from pg_class c join pg_attribute a on a.attrelid=c.oid where c.relnamespace='public'::regnamespace and c.relkind='r' and a.attnum>0 and not a.attisdropped and has_column_privilege('authenticated',c.oid,a.attnum,'UPDATE') and not has_table_privilege('authenticated',c.oid,'UPDATE')
  union all select 'cron', jobname, schedule||' '||command from cron.job
)
select tur||'~'||ad||'~'||coalesce(regexp_replace(tanim,'\s+',' ','g'),'') as s from x order by 1
