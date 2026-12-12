-- FlipDue Phase 4: repeating to-dos.
--
-- A timed to-do can repeat daily, weekly (on chosen weekdays), monthly or
-- yearly. Ticking it done creates the next one as a new row (the done one stays
-- as history). This happens in the database, so the website and the Telegram
-- Done button behave the same.

alter table public.todos
  add column repeat text check (repeat in ('daily', 'weekly', 'monthly', 'yearly')),
  -- 0 = Sunday … 6 = Saturday, as Postgres's extract(dow) counts.
  add column repeat_weekdays smallint[] check (
    repeat_weekdays is null
    or (cardinality(repeat_weekdays) between 1 and 7 and repeat_weekdays <@ '{0,1,2,3,4,5,6}'::smallint[])
  ),
  -- The first occurrence's deadline. Monthly and yearly count from it so they
  -- don't drift: Jan 31 → Feb 28 → Mar 31, not Mar 28.
  add column series_start timestamptz,
  -- The to-do this one was created from when its predecessor was ticked done.
  add column spawned_from uuid references public.todos (id) on delete set null,
  add constraint todos_repeat_fields check (
    (repeat is null and repeat_weekdays is null)
    or (repeat is not null and time_mode <> 'none'
        and (repeat = 'weekly') = (repeat_weekdays is not null))
  );

create index todos_spawned_from_idx on public.todos (spawned_from);

-- ── When is the next one? ───────────────────────────────────────────────────
-- The first occurrence strictly after `after`, worked out in the owner's time
-- zone so "20:00 every Thursday" stays 20:00 across daylight-saving changes.
-- Missed occurrences are skipped: the answer is always in the future of `after`.
create function public.next_occurrence(
  series_start timestamptz,
  repeat text,
  weekdays smallint[],
  time_zone text,
  after timestamptz
)
returns timestamptz
language plpgsql
stable
set search_path = ''
as $$
declare
  base timestamp := series_start at time zone time_zone; -- local wall-clock time
  step interval;
  candidate timestamptz;
  day date;
  n int;
begin
  if repeat in ('monthly', 'yearly') then
    step := case repeat when 'monthly' then interval '1 month' else interval '1 year' end;
    -- Jump close to `after`, then walk; always count from the series start.
    n := greatest(1, floor(extract(epoch from (after - series_start)) / extract(epoch from step * 1.0) * 0.9)::int);
    for i in 0..1000 loop
      candidate := (base + step * (n + i)) at time zone time_zone;
      if candidate > after then return candidate; end if;
    end loop;
  elsif repeat in ('daily', 'weekly') then
    day := greatest((after at time zone time_zone)::date, base::date);
    for i in 0..400 loop
      candidate := ((day + i) + base::time) at time zone time_zone;
      if candidate > after
         and (repeat = 'daily' or extract(dow from day + i)::smallint = any (weekdays)) then
        return candidate;
      end if;
    end loop;
  end if;
  return null;
end;
$$;

-- ── Keep series_start in step with what the person set ─────────────────────
create function public.set_series_start()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.repeat is null then
    new.series_start := null;
  elsif tg_op = 'INSERT' then
    new.series_start := coalesce(new.series_start, new.due_at);
  elsif new.due_at is distinct from old.due_at
     or new.repeat is distinct from old.repeat
     or new.repeat_weekdays is distinct from old.repeat_weekdays then
    -- The person changed the time or the rule: the series restarts here.
    new.series_start := new.due_at;
  end if;
  return new;
end;
$$;

create trigger todos_set_series_start
  before insert or update on public.todos
  for each row execute function public.set_series_start();

-- ── Tick → next one appears; untick → it goes away again ───────────────────
create function public.roll_repeating_todo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  zone text;
  next_due timestamptz;
begin
  -- Unticked: remove the copy it created, if that copy is still untouched.
  if old.done_at is not null and new.done_at is null then
    delete from public.todos
    where spawned_from = new.id
      and user_id = new.user_id
      and done_at is null
      and updated_at = created_at;
    return null;
  end if;

  if not (old.done_at is null and new.done_at is not null and new.repeat is not null) then
    return null;
  end if;
  -- Already rolled (ticked, unticked after editing the copy, ticked again).
  if exists (select 1 from public.todos where spawned_from = new.id) then
    return null;
  end if;

  select coalesce(p.time_zone, 'UTC') into zone from public.profiles p where p.id = new.user_id;
  next_due := public.next_occurrence(
    new.series_start, new.repeat, new.repeat_weekdays, coalesce(zone, 'UTC'), greatest(now(), new.due_at)
  );
  if next_due is null then
    return null;
  end if;

  insert into public.todos (
    user_id, title, time_mode, starts_at, due_at, remind_minutes,
    repeat, repeat_weekdays, series_start, spawned_from
  ) values (
    new.user_id, new.title, new.time_mode,
    case when new.time_mode = 'window' then next_due - (new.due_at - new.starts_at) end,
    next_due, new.remind_minutes,
    new.repeat, new.repeat_weekdays, new.series_start, new.id
  );
  return null;
end;
$$;

create trigger todos_roll_repeating
  after update of done_at on public.todos
  for each row execute function public.roll_repeating_todo();

revoke execute on function public.roll_repeating_todo() from public, anon, authenticated;

-- ── Access ──────────────────────────────────────────────────────────────────
-- People may set the repeat rule; series_start and spawned_from are the
-- database's own bookkeeping. (Table-wide grants would let anyone write them.)
revoke insert, update on public.todos from authenticated;
grant insert (title, time_mode, starts_at, due_at, done_at, remind_minutes, repeat, repeat_weekdays)
  on public.todos to authenticated;
grant update (title, time_mode, starts_at, due_at, done_at, remind_minutes, snoozed_until, repeat, repeat_weekdays)
  on public.todos to authenticated;
