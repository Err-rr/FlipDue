\set ON_ERROR_STOP on
-- Run after rls-check.sql and telegram-check.sql. Users A and B already exist.
-- Each check raises an error (and stops the run) if it fails.

-- ── next_occurrence: pure date maths ────────────────────────────────────────
do $$
declare
  f constant text := 'Asia/Kolkata';
begin
  -- Daily at 20:00 IST.
  assert public.next_occurrence('2026-12-10 14:30Z', 'daily', null, f, '2026-12-12 15:00Z') = '2026-12-13 14:30Z', 'daily';
  -- Exactly at an occurrence: the next one, not the same one.
  assert public.next_occurrence('2026-12-10 14:30Z', 'daily', null, f, '2026-12-12 14:30Z') = '2026-12-13 14:30Z', 'daily, on the dot';
  -- Weekly Mon/Wed/Fri from Friday 11 Dec: wraps over the weekend to Monday.
  assert public.next_occurrence('2026-12-11 14:30Z', 'weekly', '{1,3,5}', f, '2026-12-11 14:30Z') = '2026-12-14 14:30Z', 'weekly wrap';
  assert public.next_occurrence('2026-12-11 14:30Z', 'weekly', '{1,3,5}', f, '2026-12-14 14:30Z') = '2026-12-16 14:30Z', 'weekly next day in list';
  -- Weekly, a single day (Thursday), many weeks later: missed weeks skipped.
  assert public.next_occurrence('2026-12-10 14:30Z', 'weekly', '{4}', f, '2027-02-01 00:00Z') = '2027-02-04 14:30Z', 'weekly skip missed';
  -- Monthly from the 31st doesn't drift.
  assert public.next_occurrence('2026-01-31 09:00Z', 'monthly', null, 'UTC', '2026-01-31 09:00Z') = '2026-02-28 09:00Z', 'monthly to Feb';
  assert public.next_occurrence('2026-01-31 09:00Z', 'monthly', null, 'UTC', '2026-02-28 09:00Z') = '2026-03-31 09:00Z', 'monthly back to 31st';
  assert public.next_occurrence('2026-01-31 09:00Z', 'monthly', null, 'UTC', '2029-06-15 00:00Z') = '2029-06-30 09:00Z', 'monthly years later';
  -- Yearly from 29 Feb.
  assert public.next_occurrence('2028-02-29 09:00Z', 'yearly', null, 'UTC', '2028-02-29 09:00Z') = '2029-02-28 09:00Z', 'yearly leap';
  assert public.next_occurrence('2028-02-29 09:00Z', 'yearly', null, 'UTC', '2031-03-01 00:00Z') = '2032-02-29 09:00Z', 'yearly back to leap';
  -- Daylight saving (New York springs forward on 8 Mar 2026): stays 20:00 local.
  assert public.next_occurrence('2026-03-08 01:00Z', 'daily', null, 'America/New_York', '2026-03-08 01:00Z') = '2026-03-09 00:00Z', 'DST';
  raise notice 'next_occurrence: ok';
end $$;

-- ── The trigger, as user A (IST) ────────────────────────────────────────────
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
update public.profiles set time_zone = 'Asia/Kolkata';

-- Thursday 3 Jan 2030, before 20:00 IST, every Thursday.
insert into public.todos (title, time_mode, due_at, remind_minutes, repeat, repeat_weekdays)
  values ('Send Loom to Sud', 'deadline', '2030-01-03 14:30Z', '{10,5}', 'weekly', '{4}');
-- A window, daily 18:00–19:00 IST.
insert into public.todos (title, time_mode, starts_at, due_at, repeat)
  values ('Gym daily', 'window', '2030-01-03 12:30Z', '2030-01-03 13:30Z', 'daily');

do $$ begin
  update public.todos set series_start = now() where title = 'Gym daily';
  raise exception 'should have failed';
exception when insufficient_privilege then raise notice 'users cannot set series_start: ok';
end $$;
do $$ begin
  insert into public.todos (title, time_mode, due_at, repeat) values ('No days', 'deadline', now(), 'weekly');
  raise exception 'should have failed';
exception when check_violation then raise notice 'weekly without days rejected: ok';
end $$;
do $$ begin
  insert into public.todos (title, repeat) values ('No time', 'daily');
  raise exception 'should have failed';
exception when check_violation then raise notice 'repeat without a time rejected: ok';
end $$;

-- Tick: the next Thursday appears, with the same settings.
update public.todos set done_at = now() where title = 'Send Loom to Sud' and due_at = '2030-01-03 14:30Z';
do $$
declare r record;
begin
  select * into r from public.todos where title = 'Send Loom to Sud' and done_at is null;
  assert r.due_at = '2030-01-10 14:30Z', 'next Thursday';
  assert r.remind_minutes = '{10,5}' and r.repeat = 'weekly' and r.repeat_weekdays = '{4}', 'settings copied';
  assert r.series_start = '2030-01-03 14:30Z', 'series start kept';
  assert r.spawned_from is not null, 'linked to its predecessor';
  raise notice 'tick spawns next: ok';
end $$;

-- Untick: the untouched copy goes away. Tick again: it comes back, once.
update public.todos set done_at = null where title = 'Send Loom to Sud' and due_at = '2030-01-03 14:30Z';
do $$ begin
  assert (select count(*) from public.todos where title = 'Send Loom to Sud') = 1, 'untick removes copy';
  raise notice 'untick removes copy: ok';
end $$;
update public.todos set done_at = now() where title = 'Send Loom to Sud' and due_at = '2030-01-03 14:30Z';
do $$ begin
  assert (select count(*) from public.todos where title = 'Send Loom to Sud') = 2, 'retick spawns once';
  raise notice 'retick spawns once: ok';
end $$;

-- If the copy was edited, unticking keeps it, and ticking again doesn't duplicate.
update public.todos set title = 'Send Loom to Sud', remind_minutes = '{30}' where due_at = '2030-01-10 14:30Z';
update public.todos set done_at = null where due_at = '2030-01-03 14:30Z' and title = 'Send Loom to Sud';
update public.todos set done_at = now() where due_at = '2030-01-03 14:30Z' and title = 'Send Loom to Sud';
do $$ begin
  assert (select count(*) from public.todos where title = 'Send Loom to Sud') = 2, 'edited copy kept, no duplicate';
  raise notice 'edited copy kept: ok';
end $$;

-- A window keeps its length.
update public.todos set done_at = now() where title = 'Gym daily';
do $$
declare r record;
begin
  select * into r from public.todos where title = 'Gym daily' and done_at is null;
  assert r.starts_at = '2030-01-04 12:30Z' and r.due_at = '2030-01-04 13:30Z', 'window moved a day, same length';
  raise notice 'window keeps length: ok';
end $$;

-- A to-do that doesn't repeat doesn't spawn anything.
insert into public.todos (title, time_mode, due_at) values ('One-off', 'deadline', '2030-01-03 14:30Z');
update public.todos set done_at = now() where title = 'One-off';
do $$ begin
  assert (select count(*) from public.todos where title = 'One-off') = 1, 'one-off';
  raise notice 'one-off does not repeat: ok';
end $$;

-- Changing the time restarts the series from the new time.
insert into public.todos (title, time_mode, due_at, repeat) values ('Monthly rent', 'deadline', '2030-01-31 04:30Z', 'monthly');
update public.todos set due_at = '2030-01-30 04:30Z' where title = 'Monthly rent';
do $$ begin
  assert (select series_start from public.todos where title = 'Monthly rent') = '2030-01-30 04:30Z', 'series restarts';
  raise notice 'editing the time restarts the series: ok';
end $$;

-- ── User B sees none of it ──────────────────────────────────────────────────
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
do $$ begin
  assert (select count(*) from public.todos where title in ('Send Loom to Sud', 'Gym daily')) = 0, 'B sees nothing';
  raise notice 'other users see no copies: ok';
end $$;

-- ── The Telegram Done button (server role) rolls it too ─────────────────────
reset role;
set role service_role;
update public.todos set done_at = now(), snoozed_until = null where title = 'Gym daily' and done_at is null;
do $$ begin
  assert exists (select 1 from public.todos where title = 'Gym daily' and done_at is null and due_at = '2030-01-05 13:30Z'), 'server tick';
  assert (select user_id from public.todos where title = 'Gym daily' and done_at is null) = '11111111-1111-1111-1111-111111111111', 'owner kept';
  raise notice 'server tick spawns for the owner: ok';
end $$;
reset role;
