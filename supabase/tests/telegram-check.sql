\set ON_ERROR_STOP on
-- Run after rls-check.sql. Users A and B already exist.

-- A asks for a link code; B cannot redeem it, and nobody but the server can link.
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select public.create_telegram_link_code() as code \gset
select length(:'code') = 32 as code_ok;
do $$ begin
  perform public.link_telegram('x', 1);
  raise exception 'should have failed';
exception when insufficient_privilege then raise notice 'users cannot call link_telegram: ok';
end $$;
do $$ begin
  update public.profiles set telegram_chat_id = 999;
  raise exception 'should have failed';
exception when insufficient_privilege then raise notice 'users cannot set their chat id: ok';
end $$;
update public.profiles set time_zone = 'Europe/London';
do $$ begin
  perform 1 from public.telegram_link_codes;
  raise exception 'should have failed';
exception when insufficient_privilege then raise notice 'users cannot read link codes: ok';
end $$;

-- The server redeems it once.
reset role;
set role service_role;
select public.link_telegram(:'code', 555) as linked_name;
select public.link_telegram(:'code', 555) is null as second_use_rejected;
select telegram_chat_id, time_zone from public.profiles where id = '11111111-1111-1111-1111-111111111111';

-- Reminder claims are one-shot.
insert into public.reminder_log (todo_id, anchor_at, minutes_before)
  select id, due_at, 10 from public.todos where title = 'Submit assignment';
insert into public.reminder_log (todo_id, anchor_at, minutes_before)
  select id, due_at, 10 from public.todos where title = 'Submit assignment'
  on conflict do nothing;
select count(*) as claims from public.reminder_log;

-- Bad reminder settings are rejected.
do $$ begin
  update public.todos set remind_minutes = '{0}' where title = 'Plain task';
  raise exception 'should have failed';
exception when check_violation then raise notice 'zero-minute reminder rejected: ok';
end $$;

-- A disconnects.
reset role;
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select public.disconnect_telegram();
select telegram_chat_id is null as disconnected from public.profiles;
reset role;
