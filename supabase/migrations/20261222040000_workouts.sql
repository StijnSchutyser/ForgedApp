-- Logged workouts: when the user trained, and which sets they did.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  -- The plan it was started from; null = started without a plan, or the plan was deleted since.
  plan_id uuid references public.workout_plans (id) on delete set null,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  started_at timestamptz not null,
  finished_at timestamptz not null default now(),
  -- The exercises with their sets, as they were on that day. One value, so a workout is always
  -- saved completely or not at all. Shape: LoggedExercise[] in src/workouts/types.ts.
  exercises jsonb not null default '[]' check (jsonb_typeof(exercises) = 'array'),
  check (finished_at >= started_at),
  -- Saving the same workout again (after a lost connection) replaces it instead of doubling it.
  unique (user_id, started_at)
);

create index if not exists workouts_plan_id_idx on public.workouts (plan_id);

-- Row level security: every user can only see and change their own workouts.
alter table public.workouts enable row level security;

create policy "Users can read their own workouts"
  on public.workouts for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own workouts"
  on public.workouts for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own workouts"
  on public.workouts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own workouts"
  on public.workouts for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.workouts to authenticated;

-- Let the API pick up the new table right away.
notify pgrst, 'reload schema';
