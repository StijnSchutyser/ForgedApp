-- Sets and reps (or a rep range, or seconds) for each exercise in a workout plan.
-- Empty means the plan leaves it open, as in plans made before this.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

alter table public.workout_plan_exercises
  add column if not exists sets integer check (sets between 1 and 99),
  add column if not exists reps_min integer check (reps_min between 1 and 999),
  add column if not exists reps_max integer check (reps_max between 1 and 999),
  add column if not exists seconds integer check (seconds between 1 and 9999);

alter table public.workout_plan_exercises drop constraint if exists workout_plan_exercises_rep_range;
alter table public.workout_plan_exercises
  add constraint workout_plan_exercises_rep_range
  check (reps_max is null or (reps_min is not null and reps_max > reps_min));

-- Replaces save_workout_plan, which didn't know sets and reps. A new name, so the app can never
-- save a plan and silently lose them.
drop function if exists public.save_workout_plan(uuid, text, text, text[], jsonb);

-- Saves a plan together with its exercises: everything is saved, or nothing is.
-- Runs with the user's own rights, so the row level security applies.
-- p_id is null for a new plan. p_exercises is a list in order:
-- [{"part": "strength", "exercise_id": "deadlift", "sets": 3, "reps_min": 8, "reps_max": 12, "seconds": null}].
create or replace function public.save_plan(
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

  insert into public.workout_plan_exercises
    (plan_id, part, position, exercise_id, sets, reps_min, reps_max, seconds)
  select
    saved_id,
    item.value ->> 'part',
    item.ordinality - 1,
    item.value ->> 'exercise_id',
    (item.value ->> 'sets')::integer,
    (item.value ->> 'reps_min')::integer,
    (item.value ->> 'reps_max')::integer,
    (item.value ->> 'seconds')::integer
  from jsonb_array_elements(p_exercises) with ordinality as item;

  return saved_id;
end;
$$;

revoke execute on function public.save_plan(uuid, text, text, text[], jsonb) from public, anon;
grant execute on function public.save_plan(uuid, text, text, text[], jsonb) to authenticated;

-- Let the API pick up the new columns and function right away.
notify pgrst, 'reload schema';
