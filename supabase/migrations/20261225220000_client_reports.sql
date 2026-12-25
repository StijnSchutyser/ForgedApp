-- Reports: a trainer sends a client how they are doing, with a message.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261225180000_workout_check_ins.sql first.
--
-- A report is a copy of the numbers on that day, so it stays the same when workouts are added or
-- removed later. The client keeps their reports when the link ends; the trainer can't reach them then.

create table if not exists public.client_reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users (id) on delete cascade,
  trainer_id uuid references auth.users (id) on delete set null,
  -- A copy too: the client still sees who sent it after the trainer is gone.
  trainer_name text,
  message text check (char_length(btrim(message)) between 1 and 1000),
  -- The numbers. Shape: ReportContent in src/reports/types.ts.
  content jsonb not null check (jsonb_typeof(content) = 'object' and length(content::text) <= 200000),
  created_at timestamptz not null default now()
);

create index if not exists client_reports_client_id_idx on public.client_reports (client_id, created_at desc);
create index if not exists client_reports_trainer_id_idx on public.client_reports (trainer_id);

alter table public.client_reports enable row level security;

-- Supabase gives the app every right on new tables. Sending goes through send_client_report().
revoke all on public.client_reports from public, anon, authenticated;
grant select on public.client_reports to authenticated;

drop policy if exists "Clients can read their own reports" on public.client_reports;
create policy "Clients can read their own reports"
  on public.client_reports for select to authenticated
  using ((select auth.uid()) = client_id);

-- For the trainer: sends a report to a client, and returns its id.
create or replace function public.send_client_report(p_client_id uuid, p_message text, p_content jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_message constant text := nullif(btrim(p_message), '');
  report_id uuid;
begin
  if not coalesce(public.is_trainer_of(p_client_id), false) then
    raise exception 'not_linked';
  end if;

  -- One at a time per client, so tapping twice can't slip past the check below.
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text || p_client_id::text, 0));

  -- Sent again because the answer got lost on the way: that is still the same report.
  select r.id into report_id from public.client_reports r
  where r.client_id = p_client_id and r.trainer_id = auth.uid()
    and r.message is not distinct from new_message and r.content = p_content
    and r.created_at > now() - interval '10 minutes';
  if report_id is not null then
    return report_id;
  end if;

  insert into public.client_reports (client_id, trainer_id, trainer_name, message, content)
  values (
    p_client_id,
    auth.uid(),
    -- The same name as in my_trainers().
    (select coalesce(a.business_name, nullif(concat_ws(' ', p.first_name, p.last_name), ''))
      from public.pro_accounts a left join public.profiles p on p.id = a.user_id
      where a.user_id = auth.uid()),
    new_message,
    p_content
  )
  returning id into report_id;
  return report_id;
end;
$$;

-- For the trainer: the reports they sent to one client, newest first. Null when they aren't linked.
create or replace function public.client_reports_of(p_client_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select jsonb_agg(to_jsonb(r) - 'client_id' order by r.created_at desc)
    from public.client_reports r
    where r.client_id = p_client_id and r.trainer_id = auth.uid()
  ), '[]'::jsonb)
  where public.is_trainer_of(p_client_id);
$$;

revoke execute on function
  public.send_client_report(uuid, text, jsonb), public.client_reports_of(uuid)
  from public, anon, authenticated;
grant execute on function
  public.send_client_report(uuid, text, jsonb), public.client_reports_of(uuid)
  to authenticated;

-- Let the API pick up the new table and functions right away.
notify pgrst, 'reload schema';
