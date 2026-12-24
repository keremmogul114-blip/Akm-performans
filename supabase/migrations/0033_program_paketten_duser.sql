-- 0033: Salon programında bir günü bitiren sporcunun aktif paketinden 1 seans düşer.
-- Kural: günün hareketlerinin en az yarısı tamamlandıysa seans yapılmış sayılır. Bir program günü (plan + hafta + gün) en çok bir kez düşer.
-- Aynı gün planlı randevu varsa ayrıca seans eklenmez, o randevu "yapıldı" olur.
-- Paketi olmayan sporcuda hiçbir şey yazılmaz. Tekrar çalıştırmak güvenli.

alter table public.appointments add column if not exists auto_key text;      -- 'fit:plan:hafta:gün'
alter table public.appointments add column if not exists auto_created boolean not null default false;
create unique index if not exists appointments_auto_key on public.appointments (auto_key);

create or replace function public.fit_day_to_package(p_plan bigint, p_week int, p_day int, p_at timestamptz)
returns void language plpgsql security definer set search_path = public as $$
declare
  k text := format('fit:%s:%s:%s', p_plan, p_week, p_day);
  ath uuid; items jsonb; total int; n int; any_done boolean;
  d date := (p_at at time zone 'Europe/Istanbul')::date;
  pkg bigint; ap bigint;
begin
  select athlete_id, days -> p_day -> 'items' into ath, items from fit_plans where id = p_plan;
  if ath is null or jsonb_typeof(items) is distinct from 'array' then return; end if;
  total := jsonb_array_length(items);
  if total = 0 then return; end if;

  select count(*) filter (where exists (select 1 from jsonb_array_elements(items) i where i ->> 'id' = l.item_id)), count(*) > 0
    into n, any_done
    from fit_logs l where l.plan_id = p_plan and l.week = p_week and l.day_idx = p_day
      and (l.done or (l.sets is null and coalesce(l.total_reps, 0) > 0));

  -- Bütün işaretler kaldırıldıysa kendiliğinden eklenen seans geri alınır
  if not any_done then
    delete from appointments where auto_key = k and auto_created and status = 'yapildi';
    return;
  end if;
  if n * 2 < total then return; end if;

  perform pg_advisory_xact_lock(hashtext('fit_paket'), hashtext(ath::text));
  if exists (select 1 from appointments where auto_key = k) then return; end if;

  -- Seansı kalan en yeni geçerli paket (ekranda "aktif" görünenle aynı)
  select p.id into pkg from packages p
    where p.athlete_id = ath and p.starts_on <= d and (p.ends_on is null or p.ends_on >= d)
      and (p.sessions_total is null or p.sessions_total >
        (select count(*) from appointments a where a.package_id = p.id and a.status in ('yapildi', 'gelmedi')))
    order by p.starts_on desc, p.id desc limit 1;

  -- Aynı günün randevusu: iki kez düşmesin
  select id into ap from appointments
    where athlete_id = ath and auto_key is null and status in ('planli', 'yapildi')
      and (starts_at at time zone 'Europe/Istanbul')::date = d
    order by (status = 'yapildi') desc, starts_at limit 1;
  if ap is not null then
    update appointments set auto_key = k, status = 'yapildi', package_id = coalesce(package_id, pkg) where id = ap;
    return;
  end if;

  if pkg is null then return; end if;
  insert into appointments (athlete_id, package_id, starts_at, status, note, auto_key, auto_created)
    values (ath, pkg, p_at, 'yapildi', 'Salon programı', k, true)
    on conflict (auto_key) do nothing;
end $$;
revoke all on function public.fit_day_to_package(bigint, int, int, timestamptz) from public, anon, authenticated;

create or replace function public.fit_logs_package()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform fit_day_to_package(new.plan_id, new.week, new.day_idx, least(coalesce(new.updated_at, now()), now()));
  return null;
exception when others then
  raise warning 'fit_logs_package: %', sqlerrm;  -- paket hesabı antrenman kaydını asla engellemez
  return null;
end $$;
revoke all on function public.fit_logs_package() from public, anon, authenticated;

drop trigger if exists fit_logs_package on public.fit_logs;
create trigger fit_logs_package after insert or update on public.fit_logs
  for each row execute function public.fit_logs_package();

-- Geçmiş: paketi başladıktan sonra yapılmış ama düşmemiş günler
do $$ declare r record; begin
  for r in select l.plan_id, l.week, l.day_idx, max(l.updated_at) as at from fit_logs l where l.done
    group by 1, 2, 3 order by 4 loop
    perform public.fit_day_to_package(r.plan_id, r.week, r.day_idx, r.at);
  end loop;
end $$;
