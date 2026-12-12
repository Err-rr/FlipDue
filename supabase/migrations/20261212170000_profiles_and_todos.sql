-- FlipDue: profiles and to-dos.
-- Every table has row-level security: a person can only ever read or change their own rows.

-- ── Profiles ────────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  avatar_url text,
  time_zone text not null default 'Asia/Kolkata',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "Read own profile" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

create policy "Update own profile" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create a profile automatically the first time someone signs in.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', new.email),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── To-dos ──────────────────────────────────────────────────────────────────

-- none:     no time attached
-- deadline: must be done before due_at
-- window:   must be done between starts_at and due_at
create type public.todo_time_mode as enum ('none', 'deadline', 'window');

create table public.todos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 200),
  time_mode public.todo_time_mode not null default 'none',
  starts_at timestamptz,
  due_at timestamptz,
  done_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint todos_time_fields check (
    (time_mode = 'none' and starts_at is null and due_at is null)
    or (time_mode = 'deadline' and starts_at is null and due_at is not null)
    or (time_mode = 'window' and starts_at is not null and due_at is not null and starts_at < due_at)
  )
);

create index todos_user_due_idx on public.todos (user_id, due_at);

alter table public.todos enable row level security;

create policy "Read own to-dos" on public.todos
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Add own to-dos" on public.todos
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Change own to-dos" on public.todos
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Delete own to-dos" on public.todos
  for delete to authenticated using ((select auth.uid()) = user_id);

-- Keep updated_at current.
create function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger todos_touch_updated_at
  before update on public.todos
  for each row execute function public.touch_updated_at();

-- Live sync: send to-do changes to the person's other open devices.
alter publication supabase_realtime add table public.todos;
