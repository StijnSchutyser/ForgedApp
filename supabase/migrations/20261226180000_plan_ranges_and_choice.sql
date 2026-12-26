-- For schemas: a time and a rest from-to ("5-10 minuten", "1-3 minuten rust"), steps per set for the
-- farmer's walk, and "Client's choice", a part in which a client chooses exercises themselves.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261223040000_trainer_plans.sql first. Older versions of the app keep working.

alter table public.workout_plan_exercises
  -- The longest time and rest; null for a fixed one. seconds and rest_seconds are the shortest then.
  add column if not exists seconds_max integer check (seconds_max between 1 and 86400),
  add column if not exists rest_max_seconds integer check (rest_max_seconds between 1 and 999),
  -- Not null = counted in steps instead of time; 0 leaves the number open.
  add column if not exists steps integer check (steps between 0 and 9999);

alter table public.workout_plan_exercises
  drop constraint if exists workout_plan_exercises_time_range,
  add constraint workout_plan_exercises_time_range
    check (seconds_max is null or (seconds is not null and seconds_max > seconds)),
  drop constraint if exists workout_plan_exercises_rest_range,
  add constraint workout_plan_exercises_rest_range
    check (rest_max_seconds is null or (rest_seconds > 0 and rest_max_seconds > rest_seconds)),
  drop constraint if exists workout_plan_exercises_part_check,
  add constraint workout_plan_exercises_part_check
    check (part in ('warmup', 'balance', 'skill', 'strength', 'cardio', 'choice', 'cooldown'));

-- True = the trainer asks the client to add exercises of their own, in the part 'choice'.
alter table public.workout_plans
  add column if not exists client_choice boolean not null default false;

-- Puts these exercises in a plan instead of the ones it has. Runs with the rights of whoever calls it,
-- so for a user the row level security applies.
create or replace function public.replace_plan_exercises(p_plan_id uuid, p_exercises jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  delete from public.workout_plan_exercises where plan_id = p_plan_id;

  insert into public.workout_plan_exercises
    (plan_id, part, position, exercise_id, sets, reps_min, reps_max, seconds, seconds_max, steps,
     rest_seconds, rest_max_seconds, tempo, note, reps_per_set, block)
  select
    p_plan_id, e.part, item.ordinality - 1, e.exercise_id, e.sets, e.reps_min, e.reps_max, e.seconds, e.seconds_max,
    e.steps, coalesce(e.rest_seconds, 60), e.rest_max_seconds, e.tempo, e.note, e.reps_per_set, e.block
  from jsonb_array_elements(p_exercises) with ordinality as item
  cross join lateral jsonb_populate_record(null::public.workout_plan_exercises, item.value) as e;
end;
$$;

-- Takes over from save_workout_plan(), which doesn't know the new options. A new name, so the app can never
-- save a plan and silently lose them. The old one stays for versions of the app that are still open.
create or replace function public.save_own_plan(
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
  end if;

  perform public.replace_plan_exercises(saved_id, p_exercises);
  return saved_id;
end;
$$;

-- For the trainer: the same as save_client_plan() without p_client_choice, which stays for versions of
-- the app that are still open. No default for p_client_choice: then the API could not tell the two apart.
create or replace function public.save_client_plan(
  p_client_id uuid,
  p_id uuid,
  p_name text,
  p_description text,
  p_tags text[],
  p_exercises jsonb,
  p_client_choice boolean
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  saved_id uuid;
begin
  if not coalesce(public.is_trainer_of(p_client_id), false) then
    raise exception 'not_linked';
  end if;

  if p_id is null then
    insert into public.workout_plans (user_id, trainer_id, name, description, tags, client_choice)
    values (p_client_id, auth.uid(), p_name, p_description, p_tags, coalesce(p_client_choice, false))
    returning id into saved_id;
  else
    -- user_id is what keeps a trainer out of the plans of people who aren't this client.
    update public.workout_plans
    set name = p_name, description = p_description, tags = p_tags, client_choice = coalesce(p_client_choice, false)
    where id = p_id and user_id = p_client_id
    returning id into saved_id;
    if saved_id is null then
      raise exception 'plan_not_found';
    end if;
  end if;

  perform public.replace_plan_exercises(saved_id, p_exercises);
  return saved_id;
end;
$$;

revoke execute on function
  public.replace_plan_exercises(uuid, jsonb),
  public.save_own_plan(uuid, text, text, text[], jsonb),
  public.save_client_plan(uuid, uuid, text, text, text[], jsonb, boolean)
  from public, anon;
grant execute on function
  public.replace_plan_exercises(uuid, jsonb),
  public.save_own_plan(uuid, text, text, text[], jsonb),
  public.save_client_plan(uuid, uuid, text, text, text[], jsonb, boolean)
  to authenticated;

-- Let the API pick up the new columns and functions right away.
notify pgrst, 'reload schema';
