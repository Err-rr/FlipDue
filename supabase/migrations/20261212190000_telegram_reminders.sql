-- FlipDue Phase 3: Telegram reminders.

-- ── Telegram link on the profile ────────────────────────────────────────────

alter table public.profiles add column telegram_chat_id bigint unique;

-- People may change their name and time zone, but not which chat gets their
-- reminders: that only changes through the bot (link) or disconnect_telegram().
revoke update on public.profiles from authenticated;
grant update (display_name, time_zone) on public.profiles to authenticated;

-- ── Reminder settings on to-dos ─────────────────────────────────────────────

-- remind_minutes: how long before the deadline (or a window's start) to message.
-- snoozed_until:  set by the Snooze button; the bot messages again at that time.
alter table public.todos
  add column remind_minutes int[] not null default '{10}'
    check (cardinality(remind_minutes) <= 5 and 1 <= all (remind_minutes) and 1440 >= all (remind_minutes)),
  add column snoozed_until timestamptz;

-- ── One-time codes that link a Telegram chat to an account ──────────────────

create table public.telegram_link_codes (
  code text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '15 minutes'
);

-- No policies: only the functions below and the server can touch it.
alter table public.telegram_link_codes enable row level security;

-- Called from the website: make a fresh code for the signed-in person.
create function public.create_telegram_link_code()
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_code text;
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from public.telegram_link_codes where user_id = auth.uid() or expires_at < now();
  new_code := replace(gen_random_uuid()::text, '-', '');
  insert into public.telegram_link_codes (code, user_id) values (new_code, auth.uid());
  return new_code;
end;
$$;

-- Called from the website: stop sending reminders to Telegram.
create function public.disconnect_telegram()
returns void
language sql
security definer
set search_path = ''
as $$
  update public.profiles set telegram_chat_id = null where id = auth.uid();
$$;

-- Called by the bot (server only) when someone opens the bot with their code.
-- Returns the person's name, or null if the code is unknown or expired.
create function public.link_telegram(link_code text, chat bigint)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid;
  name text;
begin
  delete from public.telegram_link_codes
    where code = link_code and expires_at > now()
    returning user_id into uid;
  if uid is null then
    return null;
  end if;
  -- One chat belongs to one account: move it if it was linked elsewhere.
  update public.profiles set telegram_chat_id = null where telegram_chat_id = chat and id <> uid;
  update public.profiles set telegram_chat_id = chat where id = uid
    returning coalesce(display_name, '') into name;
  return name;
end;
$$;

revoke execute on function public.create_telegram_link_code() from public, anon;
revoke execute on function public.disconnect_telegram() from public, anon;
revoke execute on function public.link_telegram(text, bigint) from public, anon, authenticated;
grant execute on function public.create_telegram_link_code() to authenticated;
grant execute on function public.disconnect_telegram() to authenticated;
grant execute on function public.link_telegram(text, bigint) to service_role;

-- ── Which reminders have gone out ───────────────────────────────────────────

-- The server claims a row here before sending, so a reminder is sent once even
-- if two runs overlap. anchor_at is part of the key: moving a deadline re-arms it.
create table public.reminder_log (
  todo_id uuid not null references public.todos (id) on delete cascade,
  anchor_at timestamptz not null,
  minutes_before int not null,
  sent_at timestamptz not null default now(),
  primary key (todo_id, anchor_at, minutes_before)
);

alter table public.reminder_log enable row level security;

-- ── Server access (the reminder job and the bot use the secret key) ─────────

grant usage on schema public to service_role;
grant select, update on public.profiles to service_role;
grant select, update on public.todos to service_role;
grant select, insert, delete on public.reminder_log to service_role;
grant select, insert, delete on public.telegram_link_codes to service_role;
