-- FlipDue: a Telegram ping when a countdown or Pomodoro timer ends.
--
-- Timers run in the browser. When one starts, the site saves when it will
-- end here; the every-minute job sends "Timer done" once that time passes,
-- even if the tab is closed or the phone is locked. Pausing, resetting or
-- skipping deletes the row, so no ping goes out. One row per person per kind.

create table public.timer_pings (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind text not null check (kind in ('countdown', 'pomodoro')),
  ends_at timestamptz not null,
  label text not null default '' check (char_length(label) <= 40),
  primary key (user_id, kind)
);

alter table public.timer_pings enable row level security;

create policy "Own timer pings only"
  on public.timer_pings for all
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

revoke all on public.timer_pings from anon;
grant select, insert, update, delete on public.timer_pings to authenticated;

-- The job claims due pings by deleting them, so each is sent once.
grant select, delete on public.timer_pings to service_role;
