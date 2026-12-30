-- Lets a trainer archive a plan of a client (only the trainer still sees it) or delete it for both.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261226180000_plan_ranges_and_choice.sql first. Older versions of the app keep working.

alter table public.workout_plans
  -- When a trainer archived it; null = not archived. client_details() gives it to the trainer.
  add column if not exists archived_at timestamptz;

-- Hides archived plans from the client, in every version of the app. Changing or deleting one, and
-- reading its exercises, goes through this rule too.
drop policy if exists "Users can read their own plans" on public.workout_plans;
create policy "Users can read their own plans"
  on public.workout_plans for select to authenticated
  using ((select auth.uid()) = user_id and archived_at is null);

-- For the trainer: archives a plan of a client, or gives it back.
create or replace function public.archive_client_plan(p_client_id uuid, p_id uuid, p_archived boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not coalesce(public.is_trainer_of(p_client_id), false) then
    raise exception 'not_linked';
  end if;

  -- user_id is what keeps a trainer out of the plans of people who aren't this client.
  update public.workout_plans
  set archived_at = case when p_archived then coalesce(archived_at, now()) end
  where id = p_id and user_id = p_client_id;
  if not found then
    raise exception 'plan_not_found';
  end if;
end;
$$;

-- For the trainer: deletes a plan of a client for good. Logged workouts stay. No error when it is
-- already gone.
create or replace function public.delete_client_plan(p_client_id uuid, p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not coalesce(public.is_trainer_of(p_client_id), false) then
    raise exception 'not_linked';
  end if;

  delete from public.workout_plans where id = p_id and user_id = p_client_id;
end;
$$;

-- Without a trainer nobody could reach an archived plan any more. So once a client has no trainer
-- left, they get back the plans they made themselves.
create or replace function public.restore_own_plans()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from public.trainer_clients where client_id = old.client_id) then
    update public.workout_plans
    set archived_at = null
    where user_id = old.client_id and trainer_id is null and archived_at is not null;
  end if;
  return null;
end;
$$;

drop trigger if exists restore_own_plans on public.trainer_clients;
create trigger restore_own_plans
  after delete on public.trainer_clients
  for each row execute function public.restore_own_plans();

revoke execute on function
  public.archive_client_plan(uuid, uuid, boolean), public.delete_client_plan(uuid, uuid), public.restore_own_plans()
  from public, anon, authenticated;
grant execute on function
  public.archive_client_plan(uuid, uuid, boolean), public.delete_client_plan(uuid, uuid)
  to authenticated;

-- Let the API pick up the new column and functions right away.
notify pgrst, 'reload schema';
