\set ON_ERROR_STOP on
-- Run after rls-check.sql (users A and B exist) and the summaries migration.

set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);

-- A can turn summaries on, pick times, and turn them off again.
update public.profiles set daily_summary_at = '21:00', weekly_summary_day = 0, weekly_summary_at = '20:30';
do $$ begin
  assert (select daily_summary_at from public.profiles) = '21:00', 'daily time saved';
  assert (select weekly_summary_day from public.profiles) = 0, 'weekly day saved';
  raise notice 'choose summary times: ok';
end $$;
update public.profiles set daily_summary_at = null;

-- A can't pick a day that doesn't exist, or mark summaries as sent.
do $$
begin
  begin
    update public.profiles set weekly_summary_day = 7;
    raise exception 'FAIL: weekday 7 was accepted';
  exception when check_violation then null;
  end;
  begin
    update public.profiles set daily_summary_sent = current_date;
    raise exception 'FAIL: a user could mark a summary as sent';
  exception when insufficient_privilege then null;
  end;
  raise notice 'summary limits: ok';
end $$;

-- B can't change A's settings.
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
update public.profiles set daily_summary_at = '06:00' where id = '11111111-1111-1111-1111-111111111111';
reset role;
do $$ begin
  assert (select daily_summary_at from public.profiles where id = '11111111-1111-1111-1111-111111111111') is null, 'B could not change A';
  raise notice 'settings are private: ok';
end $$;

-- The server claims a summary by recording the date; a second claim gets nothing.
set role service_role;
do $$
declare n int;
begin
  with c as (update public.profiles set weekly_summary_sent = '2026-12-13'
             where id = '11111111-1111-1111-1111-111111111111' and weekly_summary_sent is distinct from '2026-12-13' returning 1)
  select count(*) into n from c;
  assert n = 1, 'first claim wins';
  with c as (update public.profiles set weekly_summary_sent = '2026-12-13'
             where id = '11111111-1111-1111-1111-111111111111' and weekly_summary_sent is distinct from '2026-12-13' returning 1)
  select count(*) into n from c;
  assert n = 0, 'second claim gets nothing';
  raise notice 'server claim: ok';
end $$;
reset role;
