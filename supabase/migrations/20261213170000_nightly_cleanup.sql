-- FlipDue: a nightly clean-up, so the free database never slowly fills up.
--
-- The every-minute reminder job leaves a log row each run (about 1,440 a
-- day), and sent reminders, link codes and old timer pings pile up too. Once
-- a night this deletes what is no longer needed. It never touches to-dos,
-- profiles, or anything still in use.

create or replace function public.flipdue_nightly_cleanup()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Scheduler run history: keep a week, for checking problems.
  delete from cron.job_run_details where end_time < now() - interval '7 days';

  -- Sent-reminder records whose deadline is two days gone. The job only looks
  -- at deadlines still ahead, so these can never be needed again.
  delete from public.reminder_log where anchor_at < now() - interval '2 days';

  -- Telegram link codes that have expired (they only last 15 minutes).
  delete from public.telegram_link_codes where expires_at < now();

  -- Timer pings a day past their end (normally sent and gone within a minute).
  delete from public.timer_pings where ends_at < now() - interval '1 day';
end;
$$;

-- Only the scheduler runs it, never the website.
revoke execute on function public.flipdue_nightly_cleanup() from public, anon, authenticated;

-- 21:30 UTC is 03:00 in India. Scheduling under an existing name replaces
-- that job, so this file is safe to re-run.
select cron.schedule('flipdue-nightly-cleanup', '30 21 * * *', 'select public.flipdue_nightly_cleanup()');

-- To stop it:  select cron.unschedule('flipdue-nightly-cleanup');
-- To run now:  select public.flipdue_nightly_cleanup();
