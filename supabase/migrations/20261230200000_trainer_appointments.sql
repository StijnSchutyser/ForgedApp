-- Planning for personal trainers: their own appointments, with or without a linked client.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- Needs 20261223040000_trainer_plans.sql first. Older versions of the app keep working.
--
-- A client sees when they have an appointment and with whom, through my_appointments(). The note is only
-- for the trainer, and so are appointments without this client.

create table if not exists public.trainer_appointments (
  id uuid primary key default gen_random_uuid(),
  trainer_id uuid not null default auth.uid() references public.pro_accounts (user_id) on delete cascade,
  -- null = without a client, or with someone who deleted their account since. So no check that there is
  -- a client or a title: it would stop that person from deleting their account.
  client_id uuid references auth.users (id) on delete set null,
  -- What it is about, for an appointment without a client.
  title text check (char_length(btrim(title)) between 1 and 60),
  note text check (char_length(btrim(note)) between 1 and 500),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  created_at timestamptz not null default now(),
  constraint trainer_appointments_times_check
    check (ends_at > starts_at and ends_at <= starts_at + interval '25 hours')
);

create index if not exists trainer_appointments_trainer_id_starts_at_idx
  on public.trainer_appointments (trainer_id, starts_at);
create index if not exists trainer_appointments_client_id_idx on public.trainer_appointments (client_id);

alter table public.trainer_appointments enable row level security;

revoke all on public.trainer_appointments from public, anon, authenticated;
grant select, delete on public.trainer_appointments to authenticated;
grant insert (client_id, title, note, starts_at, ends_at), update (client_id, title, note, starts_at, ends_at)
  on public.trainer_appointments to authenticated;

drop policy if exists "Trainers can manage their own appointments" on public.trainer_appointments;
create policy "Trainers can manage their own appointments"
  on public.trainer_appointments for all to authenticated
  using ((select auth.uid()) = trainer_id)
  with check ((select auth.uid()) = trainer_id);

-- Only a linked client can be chosen. An appointment that is there already stays, and can still be moved,
-- after the link has stopped.
create or replace function public.check_appointment_client()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.client_id is not null
    and (tg_op = 'INSERT' or new.client_id is distinct from old.client_id)
    and not coalesce(public.is_trainer_of(new.client_id), false) then
    raise exception 'not_linked';
  end if;
  return new;
end;
$$;

drop trigger if exists check_appointment_client on public.trainer_appointments;
create trigger check_appointment_client
  before insert or update on public.trainer_appointments
  for each row execute function public.check_appointment_client();

revoke execute on function public.check_appointment_client() from public, anon, authenticated;

-- For the client: what is still to come, with each trainer they are linked to. Never the note.
create or replace function public.my_appointments()
returns table (
  id uuid,
  trainer_id uuid,
  trainer_name text,
  trainer_avatar_url text,
  starts_at timestamptz,
  ends_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select a.id, a.trainer_id,
    coalesce(pro.business_name, nullif(concat_ws(' ', p.first_name, p.last_name), '')),
    p.avatar_url, a.starts_at, a.ends_at
  from public.trainer_appointments a
  join public.trainer_clients t on t.trainer_id = a.trainer_id and t.client_id = a.client_id
  join public.pro_accounts pro on pro.user_id = a.trainer_id
  left join public.profiles p on p.id = a.trainer_id
  where a.client_id = auth.uid() and a.ends_at > now()
  order by a.starts_at
  limit 200;
$$;

revoke execute on function public.my_appointments() from public, anon, authenticated;
grant execute on function public.my_appointments() to authenticated;

-- Let the API pick up the new table and function right away.
notify pgrst, 'reload schema';
