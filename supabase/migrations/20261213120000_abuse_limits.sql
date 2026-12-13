-- FlipDue: limits that stop one account from flooding the database or breaking
-- shared work. The website talks to the database directly, so these limits live
-- here, where nobody can skip them.

-- ── To-dos: at most 1000 per person, and at most 60 new ones a minute ────────

create function public.limit_todos()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select count(*) from public.todos where user_id = new.user_id) >= 1000 then
    raise exception 'To-do limit reached (1000). Delete some old ones first.'
      using errcode = 'check_violation';
  end if;
  if (select count(*) from public.todos
      where user_id = new.user_id and created_at > now() - interval '1 minute') >= 60 then
    raise exception 'Too many new to-dos in a minute. Try again shortly.'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke execute on function public.limit_todos() from public, anon, authenticated;

create trigger todos_limit
  before insert on public.todos
  for each row execute function public.limit_todos();

-- ── Profiles: a real time zone and a sensible name length ────────────────────
-- A made-up time zone would make date maths fail, so refuse it when it's saved.
-- Long names are trimmed rather than refused, so signing up can never fail on it.

create function public.check_profile()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from pg_catalog.pg_timezone_names where name = new.time_zone) then
    raise exception 'Unknown time zone: %', left(new.time_zone, 64)
      using errcode = 'check_violation';
  end if;
  new.display_name := left(new.display_name, 100);
  return new;
end;
$$;

revoke execute on function public.check_profile() from public, anon, authenticated;

create trigger profiles_check
  before insert or update of time_zone, display_name on public.profiles
  for each row execute function public.check_profile();
