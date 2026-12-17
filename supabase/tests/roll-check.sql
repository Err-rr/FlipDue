\set ON_ERROR_STOP on
-- Run after cron-stub.sql, the migrations and rls-check.sql (users A and B
-- exist), then the roll-missed-repeats migration (twice: it must be safe to
-- re-run). Checks that missed repeating to-dos move to today, and nothing else.

update public.profiles set time_zone = 'Asia/Kolkata' where id = '11111111-1111-1111-1111-111111111111';
update public.profiles set time_zone = 'America/Los_Angeles' where id = '22222222-2222-2222-2222-222222222222';

-- Local "today at HH:MM" / "N days ago at HH:MM" in a zone.
create function pg_temp.at_local(zone text, days_ago int, t time) returns timestamptz
  language sql as $$ select (((now() at time zone zone)::date - days_ago) + t) at time zone zone $$;

delete from public.todos;
insert into public.todos (id, user_id, title, time_mode, starts_at, due_at, repeat, repeat_weekdays, done_at, snoozed_until) values
  -- A (India)
  ('bbbbbbbb-0000-4000-8000-000000000001', '11111111-1111-1111-1111-111111111111', 'daily missed', 'deadline', null,
     pg_temp.at_local('Asia/Kolkata', 1, '22:00'), 'daily', null, null, now() - interval '1 hour'),
  ('bbbbbbbb-0000-4000-8000-000000000002', '11111111-1111-1111-1111-111111111111', 'daily late today', 'deadline', null,
     now() - interval '1 minute', 'daily', null, null, null),
  ('bbbbbbbb-0000-4000-8000-000000000003', '11111111-1111-1111-1111-111111111111', 'weekly on today', 'deadline', null,
     pg_temp.at_local('Asia/Kolkata', 7, '20:00'), 'weekly',
     array[extract(dow from (now() at time zone 'Asia/Kolkata'))::smallint], null, null),
  ('bbbbbbbb-0000-4000-8000-000000000004', '11111111-1111-1111-1111-111111111111', 'weekly on tomorrow', 'deadline', null,
     pg_temp.at_local('Asia/Kolkata', 6, '20:00'), 'weekly',
     array[extract(dow from (now() at time zone 'Asia/Kolkata') + interval '1 day')::smallint], null, null),
  ('bbbbbbbb-0000-4000-8000-000000000005', '11111111-1111-1111-1111-111111111111', 'daily window missed', 'window',
     pg_temp.at_local('Asia/Kolkata', 2, '18:00'), pg_temp.at_local('Asia/Kolkata', 2, '19:00'), 'daily', null, null, null),
  ('bbbbbbbb-0000-4000-8000-000000000006', '11111111-1111-1111-1111-111111111111', 'monthly missed', 'deadline', null,
     pg_temp.at_local('Asia/Kolkata', 40, '09:00'), 'monthly', null, null, null),
  ('bbbbbbbb-0000-4000-8000-000000000007', '11111111-1111-1111-1111-111111111111', 'daily done yesterday', 'deadline', null,
     pg_temp.at_local('Asia/Kolkata', 1, '10:00'), 'daily', null, now() - interval '20 hours', null),
  ('bbbbbbbb-0000-4000-8000-000000000008', '11111111-1111-1111-1111-111111111111', 'one-off missed', 'deadline', null,
     pg_temp.at_local('Asia/Kolkata', 2, '10:00'), null, null, null, null),
  ('bbbbbbbb-0000-4000-8000-000000000009', '11111111-1111-1111-1111-111111111111', 'anytime', 'none', null,
     null, null, null, null, null),
  -- B (Los Angeles)
  ('bbbbbbbb-0000-4000-8000-00000000000a', '22222222-2222-2222-2222-222222222222', 'LA daily missed', 'deadline', null,
     pg_temp.at_local('America/Los_Angeles', 1, '07:30'), 'daily', null, null, null);

create temp table before_roll as select * from public.todos;

-- Running the migration file again also runs the roll once.
\i /tmp/flipdue-roll.sql

do $$
declare
  t record;
  monthly_start timestamptz := (select series_start from before_roll where title = 'monthly missed');
begin
  assert (select count(*) from cron.jobs where name = 'flipdue-roll-repeats') = 1, 'one roll job';
  assert (select schedule from cron.jobs where name = 'flipdue-roll-repeats') = '*/15 * * * *', 'every 15 minutes';

  select * into t from public.todos where title = 'daily missed';
  assert t.due_at = pg_temp.at_local('Asia/Kolkata', 0, '22:00'), 'daily missed -> today 22:00, got ' || t.due_at;
  assert t.snoozed_until is null, 'snooze cleared';
  assert t.series_start = (select series_start from before_roll where title = 'daily missed'), 'daily series kept';

  assert (select due_at from public.todos where title = 'daily late today')
       = (select due_at from before_roll where title = 'daily late today'), 'late today stays put';

  assert (select due_at from public.todos where title = 'weekly on today') = pg_temp.at_local('Asia/Kolkata', 0, '20:00'),
    'weekly -> today 20:00';
  assert (select due_at from public.todos where title = 'weekly on tomorrow') = pg_temp.at_local('Asia/Kolkata', -1, '20:00'),
    'weekly -> tomorrow 20:00';

  select * into t from public.todos where title = 'daily window missed';
  assert t.starts_at = pg_temp.at_local('Asia/Kolkata', 0, '18:00'), 'window start -> today 18:00';
  assert t.due_at = pg_temp.at_local('Asia/Kolkata', 0, '19:00'), 'window end -> today 19:00';

  select * into t from public.todos where title = 'monthly missed';
  assert t.series_start = monthly_start, 'monthly series_start unchanged (no drift)';
  assert t.due_at >= pg_temp.at_local('Asia/Kolkata', 0, '00:00'), 'monthly moved to today or later';
  assert t.due_at = public.next_occurrence(monthly_start, 'monthly', null, 'Asia/Kolkata',
                      pg_temp.at_local('Asia/Kolkata', 0, '00:00') - interval '1 microsecond'), 'monthly on its next date';
  assert (t.due_at at time zone 'Asia/Kolkata')::time = '09:00', 'monthly keeps 09:00';

  assert (select due_at from public.todos where title = 'daily done yesterday')
       = (select due_at from before_roll where title = 'daily done yesterday'), 'done ones untouched';
  assert (select due_at from public.todos where title = 'one-off missed')
       = (select due_at from before_roll where title = 'one-off missed'), 'one-off untouched';
  assert (select count(*) from public.todos) = 10, 'no rows added or removed';

  assert (select due_at from public.todos where title = 'LA daily missed') = pg_temp.at_local('America/Los_Angeles', 0, '07:30'),
    'LA daily -> today 07:30 in LA';

  -- Second run: nothing left to move.
  assert public.flipdue_roll_missed_repeats() = 0, 'second run moves nothing';
  raise notice 'roll missed repeats: ok';
end $$;

-- A person editing the time still restarts the series (flag not leaking).
update public.todos set due_at = due_at + interval '1 hour' where title = 'daily missed';
do $$ begin
  assert (select series_start = due_at from public.todos where title = 'daily missed'), 'manual edit restarts series';
  raise notice 'manual edit still restarts series: ok';
end $$;

-- Ticking a rolled one still creates the next copy.
update public.todos set done_at = now() where title = 'weekly on today';
do $$ begin
  assert (select count(*) from public.todos where title = 'weekly on today' and done_at is null) = 1, 'next weekly copy created';
  raise notice 'tick after roll still repeats: ok';
end $$;

-- Signed-in users can't run it.
set role authenticated;
do $$ begin
  begin
    perform public.flipdue_roll_missed_repeats();
    raise exception 'FAIL: a signed-in user could run the roll';
  exception when insufficient_privilege then null;
  end;
  raise notice 'roll is scheduler-only: ok';
end $$;
reset role;
