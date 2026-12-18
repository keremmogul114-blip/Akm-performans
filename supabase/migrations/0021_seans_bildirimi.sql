-- 0021: Antrenör yeni seans planlayınca sporcuya bildirim (push fonksiyonu, type = session).
create or replace function public.train_sessions_push() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.source = 'antrenor' then
    perform public.call_push(jsonb_build_object('type', 'session', 'id', new.id));
  end if;
  return new;
end $$;
revoke all on function public.train_sessions_push() from public, anon, authenticated;
drop trigger if exists train_sessions_push on public.train_sessions;
create trigger train_sessions_push after insert on public.train_sessions
  for each row execute function public.train_sessions_push();
