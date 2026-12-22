-- Workout plans ("schema's") the user makes: a name, an optional description and tags.
-- The exercises per part (warm-up, strength, ...) get their own table with the exercise library.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

create table if not exists public.workout_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 60),
  description text check (char_length(description) <= 300),
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);

create index if not exists workout_plans_user_id_idx on public.workout_plans (user_id);

-- Row level security: every user can only see and change their own plans.
alter table public.workout_plans enable row level security;

create policy "Users can read their own plans"
  on public.workout_plans for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own plans"
  on public.workout_plans for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own plans"
  on public.workout_plans for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own plans"
  on public.workout_plans for delete to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.workout_plans to authenticated;

-- Let the API pick up the new table right away.
notify pgrst, 'reload schema';
