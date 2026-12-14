-- FlipDue: daily and weekly Telegram summaries ("Today: 3/5 done").
--
-- Each person chooses, in their own time zone, when (or whether) to get them.
-- A null time means that summary is off. The every-minute job sends each one
-- once and records the local date it was sent for, so nothing goes out twice.

alter table public.profiles
  add column daily_summary_at time,
  add column weekly_summary_day smallint check (weekly_summary_day between 0 and 6), -- 0 = Sunday
  add column weekly_summary_at time,
  add column daily_summary_sent date,
  add column weekly_summary_sent date;

-- People choose their own times; only the server records what was sent.
grant update (daily_summary_at, weekly_summary_day, weekly_summary_at) on public.profiles to authenticated;
