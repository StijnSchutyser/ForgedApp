-- Lets the app suggest a higher experience level, based on how the user trains in Forged.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

alter table public.profiles
  -- When the current level was set; training in Forged counts from here.
  add column if not exists training_experience_since timestamptz,
  -- Highest level the user turned down, so the app doesn't keep asking.
  add column if not exists training_experience_declined text
    check (training_experience_declined in ('intermediate', 'advanced'));

-- Let the API pick up the new columns right away.
notify pgrst, 'reload schema';
