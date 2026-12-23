-- Cardio is entered in minutes now. The limit of 9999 seconds stopped at 166 minutes; make it a day.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

alter table public.workout_plan_exercises
  drop constraint if exists workout_plan_exercises_seconds_check,
  add constraint workout_plan_exercises_seconds_check check (seconds between 1 and 86400);
