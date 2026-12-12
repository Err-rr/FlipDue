-- Stand-ins for Supabase's pg_cron, pg_net and Vault, just to check the SQL.
drop schema if exists cron, net, vault cascade;
create schema cron; create schema net; create schema vault;
create table cron.jobs (name text primary key, schedule text, command text);
create function cron.schedule(n text, s text, c text) returns bigint language sql as
  $$ insert into cron.jobs values (n, s, c) on conflict (name) do update set schedule = excluded.schedule, command = excluded.command; select 1::bigint $$;
create table net.calls (url text, headers jsonb, body jsonb, timeout int);
create function net.http_post(url text, headers jsonb, body jsonb, timeout_milliseconds int) returns bigint language sql as
  $$ insert into net.calls values (url, headers, body, timeout_milliseconds); select 1::bigint $$;
create view vault.decrypted_secrets as select 'flipdue_cron_secret'::text as name, 's3cret'::text as decrypted_secret;
