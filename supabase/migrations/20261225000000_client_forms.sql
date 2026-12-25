-- The forms a client fills in for their trainer: the PAR-Q and the intake form.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261223040000_trainer_plans.sql first.
--
-- The answers are medical data. A client only reaches their own rows; a trainer only reaches them
-- through the functions below, which check the link every time, so access ends with the link.

create table if not exists public.client_forms (
  user_id uuid not null references auth.users (id) on delete cascade,
  form text not null check (form in ('parq', 'intake')),
  -- {"question id": true | 7 | "text"}. The questions are in src/forms/questions.ts.
  answers jsonb not null check (jsonb_typeof(answers) = 'object' and length(answers::text) <= 100000),
  -- When the current answers were sent; changes when the client sends them again.
  submitted_at timestamptz not null default now(),
  primary key (user_id, form)
);

alter table public.client_forms enable row level security;

-- Supabase gives the app every right on new tables. Sending goes through submit_client_form().
revoke all on public.client_forms from public, anon, authenticated;
grant select on public.client_forms to authenticated;

drop policy if exists "Users can read their own forms" on public.client_forms;
create policy "Users can read their own forms"
  on public.client_forms for select to authenticated
  using ((select auth.uid()) = user_id);

-- For the client: sends a form, or replaces the answers they sent before.
create or replace function public.submit_client_form(p_form text, p_answers jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;
  insert into public.client_forms (user_id, form, answers)
  values (auth.uid(), p_form, p_answers)
  on conflict (user_id, form) do update set answers = excluded.answers, submitted_at = now();
end;
$$;

-- For the trainer: which forms their clients have sent, for the notifications. Without the answers.
create or replace function public.submitted_client_forms()
returns table (client_id uuid, first_name text, last_name text, form text, submitted_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select f.user_id, p.first_name, p.last_name, f.form, f.submitted_at
  from public.trainer_clients t
  join public.client_forms f on f.user_id = t.client_id
  left join public.profiles p on p.id = t.client_id
  where t.trainer_id = auth.uid() and public.has_pro_access(auth.uid())
  order by f.submitted_at;
$$;

-- For the trainer: the forms of one client, with the answers. Null when they aren't linked.
create or replace function public.client_forms_of(p_client_id uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((
    select jsonb_agg(to_jsonb(f) - 'user_id') from public.client_forms f where f.user_id = p_client_id
  ), '[]'::jsonb)
  where public.is_trainer_of(p_client_id);
$$;

revoke execute on function
  public.submit_client_form(text, jsonb), public.submitted_client_forms(), public.client_forms_of(uuid)
  from public, anon, authenticated;
grant execute on function
  public.submit_client_form(text, jsonb), public.submitted_client_forms(), public.client_forms_of(uuid)
  to authenticated;

-- Let the API pick up the new table and functions right away.
notify pgrst, 'reload schema';
