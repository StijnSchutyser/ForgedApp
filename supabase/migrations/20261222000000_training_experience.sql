-- Strength training experience, asked during the onboarding.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

alter table public.profiles
  -- null = not asked yet (profiles from before this question existed)
  add column if not exists training_experience text
    check (training_experience in ('beginner', 'intermediate', 'advanced'));

-- Let the API pick up the new column right away.
notify pgrst, 'reload schema';
