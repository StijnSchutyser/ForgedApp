-- For a trainer: which clients reported pain, wrote a remark or answered yes on the PAR-Q, to show in the
-- list of clients and in a notification. Everything in here was already shared with the trainer.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261225000000_client_forms.sql and 20261225180000_workout_check_ins.sql first.

create or replace function public.client_signals()
returns table (
  client_id uuid,
  first_name text,
  last_name text,
  -- Workouts of the last two weeks with pain or a remark, newest first: id, started_at, check_in and review.
  workouts jsonb,
  -- The PAR-Q: answers and submitted_at. Null when it wasn't sent.
  parq jsonb
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.client_id, p.first_name, p.last_name,
    coalesce((
      select jsonb_agg(
        jsonb_build_object('id', w.id, 'started_at', w.started_at, 'check_in', w.check_in, 'review', w.review)
        order by w.started_at desc
      )
      from public.workouts w
      where w.user_id = t.client_id
        -- What the client keeps to themselves stays out.
        and w.shared_with_trainer
        and w.started_at > now() - interval '14 days'
        and (w.check_in -> 'feelings' ? 'pain' or w.review ->> 'pain' is not null or w.review ->> 'for_trainer' is not null)
    ), '[]'::jsonb),
    (
      select jsonb_build_object('answers', f.answers, 'submitted_at', f.submitted_at)
      from public.client_forms f where f.user_id = t.client_id and f.form = 'parq'
    )
  from public.trainer_clients t
  left join public.profiles p on p.id = t.client_id
  where t.trainer_id = auth.uid() and public.has_pro_access(auth.uid());
$$;

revoke execute on function public.client_signals() from public, anon, authenticated;
grant execute on function public.client_signals() to authenticated;

-- Let the API pick up the new function right away.
notify pgrst, 'reload schema';
