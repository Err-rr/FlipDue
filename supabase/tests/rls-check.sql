\set ON_ERROR_STOP on
-- No blanket grants here: the migrations must grant exactly what the app needs.
insert into auth.users (id, email, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', 'a@example.com', '{"full_name":"Asha"}'),
  ('22222222-2222-2222-2222-222222222222', 'b@example.com', '{}');
select id, display_name from public.profiles order by id;

-- Act as user A.
set role authenticated;
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
insert into public.todos (title) values ('Plain task');
insert into public.todos (title, time_mode, due_at) values ('Submit assignment', 'deadline', now() + interval '2 hours');
insert into public.todos (title, time_mode, starts_at, due_at) values ('Gym', 'window', now(), now() + interval '1 hour');
select count(*) as a_sees from public.todos;

-- Bad shapes are rejected.
do $$ begin
  insert into public.todos (title, time_mode) values ('No due', 'deadline');
  raise exception 'should have failed';
exception when check_violation then raise notice 'deadline without due_at rejected: ok';
end $$;
do $$ begin
  insert into public.todos (title, time_mode, starts_at, due_at) values ('Backwards', 'window', now(), now() - interval '1 hour');
  raise exception 'should have failed';
exception when check_violation then raise notice 'backwards window rejected: ok';
end $$;
do $$ begin
  insert into public.todos (title) values ('   ');
  raise exception 'should have failed';
exception when check_violation then raise notice 'blank title rejected: ok';
end $$;

-- Act as user B: sees nothing of A's, cannot change or steal them.
select set_config('request.jwt.claim.sub', '22222222-2222-2222-2222-222222222222', false);
select count(*) as b_sees from public.todos;
update public.todos set title = 'hacked';
delete from public.todos;
do $$ begin
  insert into public.todos (user_id, title) values ('11111111-1111-1111-1111-111111111111', 'planted');
  raise exception 'should have failed';
exception when insufficient_privilege then raise notice 'insert for someone else rejected: ok';
end $$;
select count(*) as b_profiles_visible from public.profiles;

-- Signed-out visitors can't read anything.
reset role;
set role anon;
do $$ begin
  perform 1 from public.todos;
  raise exception 'should have failed';
exception when insufficient_privilege then raise notice 'anon blocked from todos: ok';
end $$;
reset role;
set role authenticated;

-- Back to A: everything intact; updated_at moves on update.
select set_config('request.jwt.claim.sub', '11111111-1111-1111-1111-111111111111', false);
select title from public.todos order by created_at, title;
update public.todos set done_at = now() where title = 'Gym' returning (updated_at >= created_at) as touched;
reset role;
select pubname, tablename from pg_publication_tables;
