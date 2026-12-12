-- Let signed-in people reach these tables through the website (Supabase's Data API).
-- Newer Supabase projects don't grant this automatically. Row-level security still
-- limits every query to the person's own rows; these grants only open the door.

grant usage on schema public to authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.todos to authenticated;

-- Signed-out visitors get nothing.
revoke all on public.profiles from anon;
revoke all on public.todos from anon;
