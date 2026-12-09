-- Explicit table privileges. Newer Supabase projects no longer grant
-- anon/authenticated/service_role access to new tables in `public` by
-- default, so RLS policies alone are not enough: without a GRANT the query
-- fails with 42501 before RLS is evaluated.

-- authenticated: read-only (RLS limits rows to the user's own).
grant select on public.profiles        to authenticated;
grant select on public.attempts        to authenticated;
grant select on public.attempt_answers to authenticated;
grant select on public.track_progress  to authenticated;
-- profiles update stays restricted to (nickname, show_in_ranking), granted
-- in the initial migration.

-- anon: no direct table access (ranking goes through security definer
-- functions).
revoke all on public.profiles, public.attempts, public.attempt_answers, public.track_progress from anon;

-- service_role: the server (src/lib/supabase/admin.ts) writes attempts,
-- answers and progress, and updates profiles (guest import).
grant select, insert, update, delete on
  public.profiles, public.attempts, public.attempt_answers, public.track_progress
  to service_role;
