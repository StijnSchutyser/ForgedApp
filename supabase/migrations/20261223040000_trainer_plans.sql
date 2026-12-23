-- Lets a trainer send plans to their clients and change the plans a client has.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261223030000_professional_accounts.sql first.

alter table public.workout_plans
  -- The trainer who sent this plan; null = the user made it. The plan belongs to the client and stays
  -- when the link or the trainer's account is gone.
  add column if not exists trainer_id uuid references public.pro_accounts (user_id) on delete set null;

create index if not exists workout_plans_trainer_id_idx on public.workout_plans (trainer_id);

-- Is the signed-in user a trainer of this client right now? Used by every function for trainers.
create or replace function public.is_trainer_of(p_client_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_pro_access(auth.uid()) and exists (
    select 1 from public.trainer_clients where trainer_id = auth.uid() and client_id = p_client_id
  );
$$;

-- For the trainer: sends a new plan (p_id is null) or changes a plan the client has. Everything is
-- saved, or nothing is. p_exercises is the same list as in save_workout_plan().
create or replace function public.save_client_plan(
  p_client_id uuid,
  p_id uuid,
  p_name text,
  p_description text,
  p_tags text[],
  p_exercises jsonb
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
    insert into public.workout_plans (user_id, trainer_id, name, description, tags)
    values (p_client_id, auth.uid(), p_name, p_description, p_tags)
    returning id into saved_id;
  else
    -- user_id is what keeps a trainer out of the plans of people who aren't this client.
    update public.workout_plans
    set name = p_name, description = p_description, tags = p_tags
    where id = p_id and user_id = p_client_id
    returning id into saved_id;
    if saved_id is null then
      raise exception 'plan_not_found';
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

-- Replaces client_details(): it gave the last 30 workouts, too few for progress and records. Now up
-- to 1000, as many as the client's own app shows. Null when they aren't linked.
create or replace function public.client_details(p_client_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not coalesce(public.is_trainer_of(p_client_id), false) then
    return null;
  end if;

  return jsonb_build_object(
    'profile', (
      select jsonb_build_object(
        'first_name', p.first_name, 'last_name', p.last_name, 'avatar_url', p.avatar_url,
        'gender', p.gender, 'age', p.age, 'height_cm', p.height_cm, 'weight_kg', p.weight_kg,
        'training_experience', p.training_experience, 'goals', p.goals, 'weekly_goal', p.weekly_goal
      )
      from public.profiles p where p.id = p_client_id
    ),
    'plans', coalesce((
      select jsonb_agg(
        to_jsonb(w) - 'user_id' || jsonb_build_object('exercises', coalesce((
          select jsonb_agg(to_jsonb(e) - 'id' - 'plan_id' order by e.position)
          from public.workout_plan_exercises e where e.plan_id = w.id
        ), '[]'::jsonb))
        order by w.created_at desc
      )
      from public.workout_plans w where w.user_id = p_client_id
    ), '[]'::jsonb),
    'workouts', coalesce((
      select jsonb_agg(to_jsonb(w) - 'user_id' order by w.started_at desc)
      from (
        select * from public.workouts where user_id = p_client_id order by started_at desc limit 1000
      ) w
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function
  public.is_trainer_of(uuid), public.save_client_plan(uuid, uuid, text, text, text[], jsonb), public.client_details(uuid)
  from public, anon, authenticated;
grant execute on function
  public.save_client_plan(uuid, uuid, text, text, text[], jsonb), public.client_details(uuid)
  to authenticated;

-- Let the API pick up the new column and functions right away.
notify pgrst, 'reload schema';
