-- Shows which files in supabase/migrations still have to run. It only looks, and changes nothing.
-- Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Run every file marked "NOG UITVOEREN", from top to bottom. Running a file again does no harm, as
-- long as the files below it run again too.

with files (file, done) as (
  values
    ('20261222050000_plan_exercise_targets.sql', exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'workout_plan_exercises' and column_name = 'sets')),
    ('20261223000000_weekly_goal.sql', exists (
      select 1 from information_schema.columns
      where table_schema = 'public' and table_name = 'profiles' and column_name = 'weekly_goal')),
    ('20261223010000_plan_exercise_options.sql',
      to_regprocedure('public.save_workout_plan(uuid, text, text, text[], jsonb)') is not null
      and (select count(*) = 5 from information_schema.columns
        where table_schema = 'public' and table_name = 'workout_plan_exercises'
          and column_name in ('rest_seconds', 'tempo', 'note', 'reps_per_set', 'block'))),
    ('20261223020000_longer_cardio.sql', exists (
      select 1 from pg_constraint
      where conrelid = to_regclass('public.workout_plan_exercises')
        and conname = 'workout_plan_exercises_seconds_check'
        and pg_get_constraintdef(oid) like '%86400%')),
    ('20261223030000_professional_accounts.sql',
      to_regprocedure('public.my_clients()') is not null),
    ('20261223040000_trainer_plans.sql',
      to_regprocedure('public.save_client_plan(uuid, uuid, text, text, text[], jsonb)') is not null
      and exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = 'workout_plans' and column_name = 'trainer_id')),
    ('20261225000000_client_forms.sql',
      to_regprocedure('public.submitted_client_forms()') is not null),
    -- Also looks inside the functions: running an older file again puts the old ones back.
    ('20261225180000_workout_check_ins.sql', (
      select count(*) = 3 from information_schema.columns
      where table_schema = 'public' and table_name = 'workouts'
        and column_name in ('check_in', 'review', 'shared_with_trainer'))
      and (
        select count(*) = 2 from pg_proc
        where oid in (to_regprocedure('public.my_clients()'), to_regprocedure('public.client_details(uuid)'))
          and prosrc like '%shared_with_trainer%')),
    ('20261225220000_client_reports.sql',
      to_regprocedure('public.send_client_report(uuid, text, jsonb)') is not null
      and to_regprocedure('public.client_reports_of(uuid)') is not null),
    ('20261226000000_client_signals.sql',
      to_regprocedure('public.client_signals()') is not null),
    ('20261226010000_workout_replies.sql',
      to_regprocedure('public.reply_to_workout(uuid, uuid, text)') is not null
      and to_regprocedure('public.workout_replies_of(uuid)') is not null),
    ('20261226180000_plan_ranges_and_choice.sql',
      to_regprocedure('public.save_own_plan(uuid, text, text, text[], jsonb)') is not null
      and to_regprocedure('public.save_client_plan(uuid, uuid, text, text, text[], jsonb, boolean)') is not null
      and exists (
        select 1 from information_schema.columns
        where table_schema = 'public' and table_name = 'workout_plans' and column_name = 'client_choice')),
    ('20261230180000_client_plan_archive.sql',
      to_regprocedure('public.archive_client_plan(uuid, uuid, boolean)') is not null
      and to_regprocedure('public.delete_client_plan(uuid, uuid)') is not null
      and exists (
        select 1 from pg_policies
        where schemaname = 'public' and tablename = 'workout_plans' and qual like '%archived_at%')),
    ('20261230200000_trainer_appointments.sql',
      to_regclass('public.trainer_appointments') is not null
      and to_regprocedure('public.my_appointments()') is not null)
)
select file as bestand, case when done then 'in orde' else 'NOG UITVOEREN' end as status
from files
order by file;
