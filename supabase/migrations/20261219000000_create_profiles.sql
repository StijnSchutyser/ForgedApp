-- Profile per user, filled in by the onboarding flow.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- null = "liever niet zeggen"
  gender text check (gender in ('female', 'male')),
  -- null = "liever niet zeggen"
  age smallint check (age between 13 and 120),
  height_cm numeric(4, 1) check (height_cm between 50 and 272),
  -- null = user does not know their weight
  weight_kg numeric(4, 1) check (weight_kg between 20 and 400),
  unit_system text not null default 'metric' check (unit_system in ('metric', 'imperial')),
  goals text[] not null default '{}',
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now()
);

-- Row level security: every user can only see and change their own profile.
alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users can create their own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

grant select, insert, update on public.profiles to authenticated;
