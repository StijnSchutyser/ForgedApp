-- Replies: a trainer writes back on a workout a client shared, for example on a question.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261225180000_workout_check_ins.sql first.

create table if not exists public.workout_replies (
  id uuid primary key default gen_random_uuid(),
  workout_id uuid not null references public.workouts (id) on delete cascade,
  client_id uuid not null references auth.users (id) on delete cascade,
  trainer_id uuid references auth.users (id) on delete set null,
  -- A copy: the client still sees who wrote it after the trainer is gone.
  trainer_name text,
  message text not null check (char_length(btrim(message)) between 1 and 500),
  sent_at timestamptz not null default now(),
  -- One per trainer: writing again changes it.
  unique (workout_id, trainer_id)
);

create index if not exists workout_replies_client_id_idx on public.workout_replies (client_id, sent_at desc);
create index if not exists workout_replies_trainer_id_idx on public.workout_replies (trainer_id);

alter table public.workout_replies enable row level security;

-- Supabase gives the app every right on new tables. Writing goes through reply_to_workout().
revoke all on public.workout_replies from public, anon, authenticated;
grant select on public.workout_replies to authenticated;

drop policy if exists "Clients can read the replies on their workouts" on public.workout_replies;
create policy "Clients can read the replies on their workouts"
  on public.workout_replies for select to authenticated
  using ((select auth.uid()) = client_id);

-- For the trainer: writes back on a workout, or changes what they wrote. An empty message takes it away.
create or replace function public.reply_to_workout(p_client_id uuid, p_workout_id uuid, p_message text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_message constant text := nullif(btrim(p_message), '');
begin
  if not coalesce(public.is_trainer_of(p_client_id), false) then
    raise exception 'not_linked';
  end if;

  -- Only a workout of this client, and only one they share.
  if not exists (
    select 1 from public.workouts w
    where w.id = p_workout_id and w.user_id = p_client_id and w.shared_with_trainer
  ) then
    raise exception 'no_workout';
  end if;

  if new_message is null then
    delete from public.workout_replies r where r.workout_id = p_workout_id and r.trainer_id = auth.uid();
    return;
  end if;

  insert into public.workout_replies as r (workout_id, client_id, trainer_id, trainer_name, message)
  values (
    p_workout_id,
    p_client_id,
    auth.uid(),
    -- The same name as in my_trainers().
    (select coalesce(a.business_name, nullif(concat_ws(' ', p.first_name, p.last_name), ''))
      from public.pro_accounts a left join public.profiles p on p.id = a.user_id
      where a.user_id = auth.uid()),
    new_message
  )
  on conflict (workout_id, trainer_id) do update
    set message = excluded.message, trainer_name = excluded.trainer_name, sent_at = now()
    -- The same text again is no news.
    where r.message <> excluded.message;
end;
$$;

-- For the trainer: what they wrote back to one client. Null when they aren't linked.
create or replace function public.workout_replies_of(p_client_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select jsonb_agg(to_jsonb(r) - 'client_id' order by r.sent_at desc)
    from public.workout_replies r
    join public.workouts w on w.id = r.workout_id and w.shared_with_trainer
    where r.client_id = p_client_id and r.trainer_id = auth.uid()
  ), '[]'::jsonb)
  where public.is_trainer_of(p_client_id);
$$;

revoke execute on function
  public.reply_to_workout(uuid, uuid, text), public.workout_replies_of(uuid)
  from public, anon, authenticated;
grant execute on function
  public.reply_to_workout(uuid, uuid, text), public.workout_replies_of(uuid)
  to authenticated;

-- Let the API pick up the new table and functions right away.
notify pgrst, 'reload schema';
