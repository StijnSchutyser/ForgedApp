-- Check-ins around a workout, for clients of a personal trainer: how they feel before the session, how
-- it went afterwards, and whether their trainer may see the workout.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261223040000_trainer_plans.sql first. Running that file again undoes a part of this one, so
-- then run this one again too.

alter table public.workouts
  -- The answers, or null when the client skipped the questions (or has no trainer).
  -- Shapes: CheckIn and Review in src/checkIns/types.ts.
  add column if not exists check_in jsonb
    check (jsonb_typeof(check_in) = 'object' and char_length(check_in::text) <= 10000),
  add column if not exists review jsonb
    check (jsonb_typeof(review) = 'object' and char_length(review::text) <= 10000),
  -- False = the client keeps this workout to themselves: no trainer sees it, or its answers.
  add column if not exists shared_with_trainer boolean not null default true;

-- Replaces my_clients(): workouts that aren't shared don't count in the trainer's list either.
create or replace function public.my_clients()
returns table (
  client_id uuid,
  first_name text,
  last_name text,
  avatar_url text,
  weekly_goal smallint,
  last_workout_at timestamptz,
  recent_workouts timestamptz[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.client_id, p.first_name, p.last_name, p.avatar_url, p.weekly_goal,
    (select max(w.started_at) from public.workouts w where w.user_id = t.client_id and w.shared_with_trainer),
    -- A bit more than a week: the app works out which ones are this week, in local time.
    array(
      select w.started_at from public.workouts w
      where w.user_id = t.client_id and w.shared_with_trainer and w.started_at > now() - interval '8 days'
      order by w.started_at desc
    )
  from public.trainer_clients t
  left join public.profiles p on p.id = t.client_id
  where t.trainer_id = auth.uid() and public.has_pro_access(auth.uid())
  order by lower(p.first_name), lower(p.last_name);
$$;

-- Replaces client_details(): only the workouts the client shares, with the answers around them.
-- Null when they aren't linked.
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
        select * from public.workouts
        where user_id = p_client_id and shared_with_trainer
        order by started_at desc limit 1000
      ) w
    ), '[]'::jsonb)
  );
end;
$$;

revoke execute on function public.my_clients(), public.client_details(uuid) from public, anon, authenticated;
grant execute on function public.my_clients(), public.client_details(uuid) to authenticated;

-- Let the API pick up the new columns and functions right away.
notify pgrst, 'reload schema';
