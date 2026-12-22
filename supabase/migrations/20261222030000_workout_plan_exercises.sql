-- The exercises in a workout plan, per part (warm-up, strength, ...) and in order.
-- exercise_id is the id from the library in the app (src/exercises/library.ts).
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

create table if not exists public.workout_plan_exercises (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.workout_plans (id) on delete cascade,
  part text not null check (part in ('warmup', 'balance', 'skill', 'strength', 'cardio', 'cooldown')),
  position integer not null check (position >= 0),
  exercise_id text not null check (char_length(exercise_id) between 1 and 80),
  -- Also the index for looking up a plan's exercises.
  unique (plan_id, part, exercise_id)
);

-- Row level security: the exercises follow the plan, so only its owner can see and change them.
alter table public.workout_plan_exercises enable row level security;

drop policy if exists "Users can manage exercises in their own plans" on public.workout_plan_exercises;
create policy "Users can manage exercises in their own plans"
  on public.workout_plan_exercises for all to authenticated
  using (exists (select 1 from public.workout_plans p where p.id = plan_id and p.user_id = (select auth.uid())))
  with check (exists (select 1 from public.workout_plans p where p.id = plan_id and p.user_id = (select auth.uid())));

grant select, insert, update, delete on public.workout_plan_exercises to authenticated;

-- Saves a plan together with its exercises: everything is saved, or nothing is.
-- Runs with the user's own rights, so the row level security above applies.
-- p_id is null for a new plan. p_exercises is a list in order: [{"part": "strength", "exercise_id": "deadlift"}].
create or replace function public.save_workout_plan(
  p_id uuid,
  p_name text,
  p_description text,
  p_tags text[],
  p_exercises jsonb
) returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if p_id is null then
    insert into public.workout_plans (name, description, tags)
    values (p_name, p_description, p_tags)
    returning id into saved_id;
  else
    update public.workout_plans
    set name = p_name, description = p_description, tags = p_tags
    where id = p_id
    returning id into saved_id;
    if saved_id is null then
      raise exception 'Workout plan not found';
    end if;
    delete from public.workout_plan_exercises where plan_id = saved_id;
  end if;

  insert into public.workout_plan_exercises (plan_id, part, position, exercise_id)
  select saved_id, item.value ->> 'part', item.ordinality - 1, item.value ->> 'exercise_id'
  from jsonb_array_elements(p_exercises) with ordinality as item;

  return saved_id;
end;
$$;

revoke execute on function public.save_workout_plan(uuid, text, text, text[], jsonb) from public, anon;
grant execute on function public.save_workout_plan(uuid, text, text, text[], jsonb) to authenticated;

-- Let the API pick up the new table and function right away.
notify pgrst, 'reload schema';
