-- FlipDue Phase 3: run the reminder check every minute.
--
-- Supabase's scheduler (pg_cron) calls the site's /api/cron/reminders endpoint
-- through pg_net. The endpoint only answers when it gets the same CRON_SECRET
-- that is set in Vercel; here it is read from Supabase Vault, so the secret
-- never appears in this file or in the cron table.
--
-- Before running this, store the secret once (SQL Editor):
--   select vault.create_secret('<the CRON_SECRET value>', 'flipdue_cron_secret');

create extension if not exists pg_cron with schema pg_catalog;
create extension if not exists pg_net with schema extensions;

-- Scheduling under an existing name replaces that job, so this is safe to re-run.
select cron.schedule(
  'flipdue-reminders',
  '* * * * *',
  $job$
  select net.http_post(
    url := 'https://flipdue.vercel.app/api/cron/reminders',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'Authorization', 'Bearer ' || (
        select decrypted_secret from vault.decrypted_secrets where name = 'flipdue_cron_secret'
      )
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 10000
  );
  $job$
);

-- To stop it:   select cron.unschedule('flipdue-reminders');
-- To check it:  select * from cron.job_run_details order by start_time desc limit 5;
--               select status_code, content from net._http_response order by created desc limit 5;
