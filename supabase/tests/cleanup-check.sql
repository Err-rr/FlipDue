\set ON_ERROR_STOP on
-- Run after cron-stub.sql, the migrations and rls-check.sql (users A and B
-- exist), then the nightly clean-up migration. Seeds old and recent rows and
-- checks only the old ones go.

create table if not exists cron.job_run_details (runid bigserial primary key, end_time timestamptz);
\i /tmp/flipdue-cleanup.sql
\i /tmp/flipdue-cleanup.sql

insert into cron.job_run_details (end_time) values (now() - interval '8 days'), (now() - interval '1 hour');

insert into public.todos (id, user_id, title, time_mode, due_at)
  values ('aaaaaaaa-0000-4000-8000-000000000001', '11111111-1111-1111-1111-111111111111', 'old', 'deadline', now() - interval '3 days'),
         ('aaaaaaaa-0000-4000-8000-000000000002', '11111111-1111-1111-1111-111111111111', 'soon', 'deadline', now() + interval '1 hour');
insert into public.reminder_log (todo_id, anchor_at, minutes_before)
  values ('aaaaaaaa-0000-4000-8000-000000000001', now() - interval '3 days', 10),
         ('aaaaaaaa-0000-4000-8000-000000000002', now() + interval '1 hour', 10);

insert into public.telegram_link_codes (code, user_id, expires_at)
  values ('expired', '11111111-1111-1111-1111-111111111111', now() - interval '1 minute'),
         ('fresh', '22222222-2222-2222-2222-222222222222', now() + interval '10 minutes');

delete from public.timer_pings;
insert into public.timer_pings (user_id, kind, ends_at)
  values ('11111111-1111-1111-1111-111111111111', 'countdown', now() - interval '2 days'),
         ('22222222-2222-2222-2222-222222222222', 'countdown', now() + interval '5 minutes');

-- Exactly one job, and running it removes only the old rows.
do $$
declare todos_before int := (select count(*) from public.todos);
begin
  assert (select count(*) from cron.jobs where name = 'flipdue-nightly-cleanup') = 1, 'one cleanup job';
  execute (select command from cron.jobs where name = 'flipdue-nightly-cleanup');
  assert (select count(*) from cron.job_run_details) = 1, 'old run log gone, recent kept';
  assert (select count(*) from public.reminder_log) = 1, 'old reminder record gone';
  assert exists (select from public.reminder_log where todo_id = 'aaaaaaaa-0000-4000-8000-000000000002'), 'upcoming reminder record kept';
  assert (select array_agg(code) from public.telegram_link_codes) = '{fresh}', 'only the live link code kept';
  assert (select count(*) from public.timer_pings) = 1, 'only the live timer ping kept';
  assert (select count(*) from public.todos) = todos_before, 'no to-dos touched';
  raise notice 'nightly cleanup: ok';
end $$;

-- Signed-in users can't run it from the website.
set role authenticated;
do $$
begin
  begin
    perform public.flipdue_nightly_cleanup();
    raise exception 'FAIL: a signed-in user could run the cleanup';
  exception when insufficient_privilege then null;
  end;
  raise notice 'cleanup is scheduler-only: ok';
end $$;
reset role;
