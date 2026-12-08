-- Claude Code Academy — initial schema (prd.md §4.5).
-- Writes to attempts, attempt_answers and track_progress happen only on the
-- server with the service role; authenticated users can only read their rows.

-- ───────────────────────────── profiles ─────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  nickname text unique check (char_length(nickname) between 3 and 20),
  show_in_ranking boolean not null default false,
  guest_unlocks_imported_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);

-- Users may only change their own nickname / ranking opt-in. The server
-- action validates input; this column-level grant keeps the client from
-- touching anything else through the API.
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

revoke update on public.profiles from authenticated, anon;
grant update (nickname, show_in_ranking) on public.profiles to authenticated;

-- Create a profile row for every new auth user.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ───────────────────────────── attempts ─────────────────────────────
create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  track text not null check (track in ('iniciante','intermediario','avancado','especialista')),
  question_ids text[] not null check (cardinality(question_ids) = 10),
  status text not null default 'in_progress' check (status in ('in_progress','completed','abandoned')),
  score int check (score between 0 and 10),
  started_at timestamptz not null default now(),
  finished_at timestamptz
);

create index attempts_user_started_idx on public.attempts (user_id, started_at desc);

alter table public.attempts enable row level security;

create policy "attempts: read own" on public.attempts
  for select to authenticated using ((select auth.uid()) = user_id);

-- ────────────────────────── attempt_answers ─────────────────────────
create table public.attempt_answers (
  attempt_id uuid references public.attempts on delete cascade,
  question_id text not null,
  user_answer boolean not null,
  is_correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (attempt_id, question_id)
);

alter table public.attempt_answers enable row level security;

create policy "attempt_answers: read own" on public.attempt_answers
  for select to authenticated using (
    exists (
      select 1 from public.attempts a
      where a.id = attempt_id and a.user_id = (select auth.uid())
    )
  );

-- ────────────────────────── track_progress ──────────────────────────
create table public.track_progress (
  user_id uuid references auth.users on delete cascade,
  track text not null check (track in ('iniciante','intermediario','avancado','especialista')),
  best_score int not null default 0 check (best_score between 0 and 10),
  best_duration_seconds int,
  best_achieved_at timestamptz,
  unlocked boolean not null default false,
  primary key (user_id, track)
);

alter table public.track_progress enable row level security;

create policy "track_progress: read own" on public.track_progress
  for select to authenticated using ((select auth.uid()) = user_id);

-- No insert/update/delete policies on attempts, attempt_answers or
-- track_progress: only the service role (server) writes them.

-- ───────────────────────────── ranking ──────────────────────────────
-- Score = sum of best scores per track (max 40). Tie-breaks: lower total
-- duration of the best attempts, then whoever reached the score first.
-- Only opted-in users with a nickname appear. Never exposes email/user_id.

create function public.get_leaderboard(p_limit int default 50)
returns table (rank_position bigint, nickname text, total_score int)
language sql
stable
security definer
set search_path = ''
as $$
  with totals as (
    select
      p.nickname,
      sum(tp.best_score)::int as total_score,
      coalesce(sum(tp.best_duration_seconds), 0) as total_duration,
      max(tp.best_achieved_at) as reached_at
    from public.profiles p
    join public.track_progress tp on tp.user_id = p.id
    where p.show_in_ranking and p.nickname is not null
    group by p.id, p.nickname
    having sum(tp.best_score) > 0
  )
  select
    row_number() over (order by total_score desc, total_duration asc, reached_at asc) as rank_position,
    nickname,
    total_score
  from totals
  order by rank_position
  limit least(greatest(coalesce(p_limit, 50), 1), 100);
$$;

-- The caller's own position, or no row if they aren't in the ranking.
create function public.get_my_ranking()
returns table (rank_position bigint, nickname text, total_score int)
language sql
stable
security definer
set search_path = ''
as $$
  with totals as (
    select
      p.id,
      p.nickname,
      sum(tp.best_score)::int as total_score,
      coalesce(sum(tp.best_duration_seconds), 0) as total_duration,
      max(tp.best_achieved_at) as reached_at
    from public.profiles p
    join public.track_progress tp on tp.user_id = p.id
    where p.show_in_ranking and p.nickname is not null
    group by p.id, p.nickname
    having sum(tp.best_score) > 0
  ),
  ranked as (
    select
      id,
      row_number() over (order by total_score desc, total_duration asc, reached_at asc) as rank_position,
      nickname,
      total_score
    from totals
  )
  select rank_position, nickname, total_score
  from ranked
  where id = (select auth.uid());
$$;

revoke execute on function public.get_leaderboard(int) from public;
revoke execute on function public.get_my_ranking() from public;
grant execute on function public.get_leaderboard(int) to anon, authenticated;
grant execute on function public.get_my_ranking() to authenticated;
