-- Lets a signed-in user delete their own account from the app.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
--
-- The app removes the user's profile photos first (storage API), then calls this function.
-- Deleting the auth user also deletes their row in public.profiles (on delete cascade).
-- "security definer" runs the function with the owner's rights, because users may not
-- delete from auth.users themselves; it only ever deletes the caller's own account.

create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id uuid := auth.uid();
begin
  if current_user_id is null then
    raise exception 'Not signed in';
  end if;

  delete from auth.users where id = current_user_id;
end;
$$;

-- Only signed-in users may call it; nobody else.
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;
