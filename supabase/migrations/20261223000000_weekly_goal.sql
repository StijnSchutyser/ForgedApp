-- How many days a week the user wants to train, asked in the onboarding.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

alter table public.profiles
  -- null = not asked yet (profiles from before this question)
  add column if not exists weekly_goal smallint check (weekly_goal between 1 and 7);

-- Let the API pick up the new column right away.
notify pgrst, 'reload schema';
