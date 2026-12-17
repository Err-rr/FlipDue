-- FlipDue: a missed repeating to-do moves on to its next date.
--
-- Until now the next copy of a repeating to-do only appeared when the current
-- one was ticked done. Miss a day and yesterday's copy stayed, marked late,
-- and today's never appeared. Now, once the person's local day of a repeating
-- to-do is over and it still isn't done, it moves forward to its next
-- occurrence on or after today: "Dsa, daily before 22:00" missed on Wednesday
-- becomes Thursday's "Dsa before 22:00". It is moved in place (same row), so
-- it keeps its title, reminders and repeat rule; its reminders start afresh
-- because they are keyed by the deadline. One-off to-dos are never touched.

-- Moving a to-do changes its deadline, which normally restarts the series
-- (the person changed the time). A roll must not do that, or monthly ones
-- would drift (Jan 31 → Feb 28 → Mar 28). The roll sets a flag for its own
-- transaction, and this trigger leaves series_start alone while it is set.
create or replace function public.set_series_start()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.repeat is null then
    new.series_start := null;
  elsif tg_op = 'INSERT' then
    new.series_start := coalesce(new.series_start, new.due_at);
  elsif coalesce(current_setting('flipdue.rolling', true), '') = 'on' then
    null; -- moved forward by the roll: same series
  elsif new.due_at is distinct from old.due_at
     or new.repeat is distinct from old.repeat
     or new.repeat_weekdays is distinct from old.repeat_weekdays then
    -- The person changed the time or the rule: the series restarts here.
    new.series_start := new.due_at;
  end if;
  return new;
end;
$$;

create or replace function public.flipdue_roll_missed_repeats()
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  today_start timestamptz;
  next_due timestamptz;
  moved int := 0;
begin
  perform set_config('flipdue.rolling', 'on', true);

  for r in
    select t.id, t.due_at, t.starts_at, t.time_mode, t.repeat, t.repeat_weekdays,
           coalesce(t.series_start, t.due_at) as series_start,
           coalesce(p.time_zone, 'UTC') as zone
    from public.todos t
    left join public.profiles p on p.id = t.user_id
    where t.repeat is not null
      and t.done_at is null
      and t.due_at is not null
      and t.due_at < now()
  loop
    -- Its local day must be over: due on an earlier date than today, there.
    continue when (r.due_at at time zone r.zone)::date >= (now() at time zone r.zone)::date;

    -- First occurrence from the start of today (local), so today's copy shows
    -- even if its time has already passed.
    today_start := ((now() at time zone r.zone)::date)::timestamp at time zone r.zone;
    next_due := public.next_occurrence(
      r.series_start, r.repeat, r.repeat_weekdays, r.zone, today_start - interval '1 microsecond'
    );
    continue when next_due is null;

    update public.todos
    set due_at = next_due,
        starts_at = case when r.time_mode = 'window' and r.starts_at is not null
                         then next_due - (r.due_at - r.starts_at) end,
        snoozed_until = null
    where id = r.id;
    moved := moved + 1;
  end loop;

  perform set_config('flipdue.rolling', '', true);
  return moved;
end;
$$;

-- Only the scheduler runs it, never the website.
revoke execute on function public.flipdue_roll_missed_repeats() from public, anon, authenticated;

-- Every 15 minutes, so it happens soon after midnight in every time zone
-- (some are offset by 30 or 45 minutes). Scheduling under an existing name
-- replaces that job, so this file is safe to re-run. It also runs once now,
-- so to-dos already missed move straight away.
select cron.schedule('flipdue-roll-repeats', '*/15 * * * *', 'select public.flipdue_roll_missed_repeats()');
select public.flipdue_roll_missed_repeats();

-- To stop it:  select cron.unschedule('flipdue-roll-repeats');
