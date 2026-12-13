\set ON_ERROR_STOP on
-- Run after rls-check.sql (users A and B exist).

set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);

-- A can save, move and cancel their own ping.
insert into public.timer_pings (kind, ends_at, label) values ('countdown', now() + interval '5 minutes', '5 min');
insert into public.timer_pings (kind, ends_at, label) values ('countdown', now() + interval '9 minutes', '9 min')
  on conflict (user_id, kind) do update set ends_at = excluded.ends_at, label = excluded.label;
insert into public.timer_pings (kind, ends_at, label) values ('pomodoro', now() + interval '25 minutes', 'focus');
do $$ begin
  assert (select count(*) from public.timer_pings) = 2, 'A has one ping per kind';
  assert (select label from public.timer_pings where kind = 'countdown') = '9 min', 'upsert moved it';
  raise notice 'own pings: ok';
end $$;

-- A can't save a ping for B, an unknown kind, or a huge label.
do $$
begin
  begin
    insert into public.timer_pings (user_id, kind, ends_at) values ('22222222-2222-2222-2222-222222222222', 'countdown', now());
    raise exception 'FAIL: ping for someone else was accepted';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.timer_pings (kind, ends_at) values ('alarm', now());
    raise exception 'FAIL: unknown kind was accepted';
  exception when check_violation then null;
  end;
  begin
    update public.timer_pings set label = repeat('x', 41) where kind = 'pomodoro';
    raise exception 'FAIL: long label was accepted';
  exception when check_violation then null;
  end;
  raise notice 'ping limits: ok';
end $$;

-- B sees none of A's pings and can't delete them.
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
delete from public.timer_pings;
do $$ begin
  assert (select count(*) from public.timer_pings) = 0, 'B sees nothing';
  raise notice 'pings are private: ok';
end $$;

-- Signed-out visitors can't read the table at all.
reset role;
set role anon;
do $$
begin
  begin
    perform 1 from public.timer_pings;
    raise exception 'FAIL: anon could read pings';
  exception when insufficient_privilege then null;
  end;
  raise notice 'anon blocked: ok';
end $$;

-- The server claims due pings by deleting them; A's two are still there.
reset role;
set role service_role;
do $$
declare n int;
begin
  with gone as (delete from public.timer_pings where ends_at <= now() + interval '10 minutes' returning 1)
  select count(*) into n from gone;
  assert n = 1, 'only the due ping is claimed';
  assert (select count(*) from public.timer_pings) = 1, 'the later one stays';
  raise notice 'server claim: ok';
end $$;
reset role;
