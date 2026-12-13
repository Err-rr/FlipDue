\set ON_ERROR_STOP on
-- Run last (after the other checks). Users A and B already exist.

set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);

-- A made-up time zone is refused; a real one is kept.
do $$
begin
  begin
    update public.profiles set time_zone = 'Mars/Olympus';
    raise exception 'FAIL: bad time zone was accepted';
  exception when check_violation then null;
  end;
  update public.profiles set time_zone = 'Europe/London';
  assert (select time_zone from public.profiles) = 'Europe/London', 'real time zone kept';
  raise notice 'time zone check: ok';
end $$;

-- Long names are trimmed to 100 characters, not refused.
update public.profiles set display_name = repeat('x', 300);
do $$ begin
  assert (select char_length(display_name) from public.profiles) = 100, 'name trimmed';
  raise notice 'name trim: ok';
end $$;

-- 60 new to-dos a minute is fine; the 61st is refused.
do $$
begin
  for i in 1..60 loop
    insert into public.todos (title) values ('burst ' || i);
  end loop;
  begin
    insert into public.todos (title) values ('one too many');
    raise exception 'FAIL: 61st to-do in a minute was accepted';
  exception when check_violation then null;
  end;
  raise notice 'per-minute limit: ok';
end $$;

-- The limit is per person: user A can still add one.
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into public.todos (title) values ('A is not affected');

-- 1000 in total. Backdate B's rows (as the owner) so only the total limit applies.
reset role;
update public.todos set created_at = now() - interval '1 hour'
  where user_id = '22222222-2222-2222-2222-222222222222';
insert into public.todos (user_id, title, created_at)
  select '22222222-2222-2222-2222-222222222222', 'old ' || g, now() - interval '1 hour'
  from generate_series(1, 940) g;
set role authenticated;
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
do $$
begin
  assert (select count(*) from public.todos) = 1000, 'B has 1000';
  begin
    insert into public.todos (title) values ('number 1001');
    raise exception 'FAIL: 1001st to-do was accepted';
  exception when check_violation then null;
  end;
  raise notice 'total limit: ok';
end $$;
reset role;
