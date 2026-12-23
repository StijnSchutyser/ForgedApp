-- More options for each exercise in a workout plan: rest, tempo, a note, pyramid sets and supersets.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

alter table public.workout_plan_exercises
  -- Rest after every set; for exercises in a block, after every round.
  add column if not exists rest_seconds integer not null default 60 check (rest_seconds between 0 and 999),
  -- Seconds to lower, hold, lift and hold: "4-2-1-0".
  add column if not exists tempo text check (tempo ~ '^[0-9]-[0-9]-[0-9]-[0-9]$'),
  add column if not exists note text check (char_length(note) <= 500),
  -- Pyramid set: the reps of every set.
  add column if not exists reps_per_set integer[]
    check (cardinality(reps_per_set) between 1 and 12 and 1 <= all (reps_per_set) and 999 >= all (reps_per_set)),
  -- Exercises in a plan with the same number are done one after the other, without rest.
  add column if not exists block integer check (block > 0);

-- Replaces save_plan, which didn't know these options. Another name, so the app can never save a
-- plan and silently lose them.
drop function if exists public.save_plan(uuid, text, text, text[], jsonb);

-- Saves a plan together with its exercises: everything is saved, or nothing is.
-- Runs with the user's own rights, so the row level security applies.
-- p_id is null for a new plan. p_exercises is a list in order; every exercise has the columns of
-- workout_plan_exercises as keys, from part and exercise_id up to block.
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

  insert into public.workout_plan_exercises
    (plan_id, part, position, exercise_id, sets, reps_min, reps_max, seconds,
     rest_seconds, tempo, note, reps_per_set, block)
  select
    saved_id, e.part, item.ordinality - 1, e.exercise_id, e.sets, e.reps_min, e.reps_max, e.seconds,
    coalesce(e.rest_seconds, 60), e.tempo, e.note, e.reps_per_set, e.block
  from jsonb_array_elements(p_exercises) with ordinality as item
  cross join lateral jsonb_populate_record(null::public.workout_plan_exercises, item.value) as e;

  return saved_id;
end;
$$;

revoke execute on function public.save_workout_plan(uuid, text, text, text[], jsonb) from public, anon;
grant execute on function public.save_workout_plan(uuid, text, text, text[], jsonb) to authenticated;

-- Let the API pick up the new columns and function right away.
notify pgrst, 'reload schema';
