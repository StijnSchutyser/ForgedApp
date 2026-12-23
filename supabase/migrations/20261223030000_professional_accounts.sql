-- Forged voor professionals: professional accounts for personal trainers, and the link between a
-- trainer and a client, made by scanning the client's QR code.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
--
-- A trainer never reads the tables of a client directly. Everything goes through the functions
-- below, which check the link every time. So the existing "only your own rows" rules stay as they
-- are, and a trainer loses access the moment the link is removed.

-- A professional account belongs to the same login as the user's own account.
create table if not exists public.pro_accounts (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  -- Shown to clients instead of the trainer's own name; null = not filled in.
  business_name text check (char_length(btrim(business_name)) between 1 and 60),
  -- The subscription. Users can't change it themselves (see the grants); billing will.
  plan text not null default 'early_access',
  created_at timestamptz not null default now()
);

create table if not exists public.trainer_clients (
  trainer_id uuid not null references public.pro_accounts (user_id) on delete cascade,
  client_id uuid not null references auth.users (id) on delete cascade,
  linked_at timestamptz not null default now(),
  primary key (trainer_id, client_id),
  check (trainer_id <> client_id)
);

create index if not exists trainer_clients_client_id_idx on public.trainer_clients (client_id);

-- The code in a client's QR code: one per client, works once, and only for a short while.
create table if not exists public.link_codes (
  client_id uuid primary key references auth.users (id) on delete cascade,
  code text not null unique,
  expires_at timestamptz not null
);

alter table public.pro_accounts enable row level security;
alter table public.trainer_clients enable row level security;
alter table public.link_codes enable row level security;

-- Supabase gives the app every right on new tables; start from nothing instead. Links and codes
-- have no rights and no policies at all: only the functions below can reach them.
revoke all on public.pro_accounts, public.trainer_clients, public.link_codes from public, anon, authenticated;
grant select, delete on public.pro_accounts to authenticated;
grant insert (business_name), update (business_name) on public.pro_accounts to authenticated;

drop policy if exists "Users can read their own professional account" on public.pro_accounts;
create policy "Users can read their own professional account"
  on public.pro_accounts for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can create their own professional account" on public.pro_accounts;
create policy "Users can create their own professional account"
  on public.pro_accounts for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own professional account" on public.pro_accounts;
create policy "Users can update their own professional account"
  on public.pro_accounts for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own professional account" on public.pro_accounts;
create policy "Users can delete their own professional account"
  on public.pro_accounts for delete to authenticated
  using ((select auth.uid()) = user_id);

-- May this user use the professional features? The one place to also check the subscription later.
create or replace function public.has_pro_access(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.pro_accounts where user_id = p_user_id);
$$;

-- For the client: a new code for the QR code. The previous one stops working.
create or replace function public.create_link_code()
returns table (code text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  -- 32 characters, without 0/O and 1/I, so the code can also be read out and typed.
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  random_bytes bytea;
  new_code text := '';
begin
  if auth.uid() is null then
    raise exception 'not_signed_in';
  end if;

  random_bytes := decode(replace(gen_random_uuid()::text, '-', ''), 'hex');
  -- Bytes 6 and 8 of a uuid are partly fixed; the others are random.
  for i in 0..7 loop
    new_code := new_code
      || substr(alphabet, get_byte(random_bytes, case when i < 6 then i else i + 4 end) % 32 + 1, 1);
  end loop;

  return query
    insert into public.link_codes as c (client_id, code, expires_at)
    values (auth.uid(), new_code, now() + interval '10 minutes')
    on conflict (client_id) do update set code = excluded.code, expires_at = excluded.expires_at
    returning c.code, c.expires_at;
end;
$$;

-- For the trainer: links the client whose code this is, and returns the client's id.
create or replace function public.redeem_link_code(p_code text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  found_client uuid;
begin
  if auth.uid() is null or not public.has_pro_access(auth.uid()) then
    raise exception 'no_pro_access';
  end if;
  if exists (select 1 from public.link_codes where code = p_code and client_id = auth.uid()) then
    raise exception 'own_code';
  end if;

  -- Deleting it is what makes a code work only once, also when two people scan at the same time.
  delete from public.link_codes
  where code = p_code and expires_at > now()
  returning client_id into found_client;
  if found_client is null then
    raise exception 'invalid_code';
  end if;

  insert into public.trainer_clients (trainer_id, client_id)
  values (auth.uid(), found_client)
  on conflict (trainer_id, client_id) do update set linked_at = now();
  return found_client;
end;
$$;

-- For the client: the trainers who can see their data.
create or replace function public.my_trainers()
returns table (trainer_id uuid, name text, avatar_url text, linked_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select t.trainer_id,
    coalesce(a.business_name, nullif(concat_ws(' ', p.first_name, p.last_name), '')),
    p.avatar_url,
    t.linked_at
  from public.trainer_clients t
  join public.pro_accounts a on a.user_id = t.trainer_id
  left join public.profiles p on p.id = t.trainer_id
  where t.client_id = auth.uid()
  order by t.linked_at desc;
$$;

-- For the trainer: the list of clients, with when they trained lately.
create or replace function public.my_clients()
returns table (
  client_id uuid,
  first_name text,
  last_name text,
  avatar_url text,
  weekly_goal smallint,
  last_workout_at timestamptz,
  recent_workouts timestamptz[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select t.client_id, p.first_name, p.last_name, p.avatar_url, p.weekly_goal,
    (select max(w.started_at) from public.workouts w where w.user_id = t.client_id),
    -- A bit more than a week: the app works out which ones are this week, in local time.
    array(
      select w.started_at from public.workouts w
      where w.user_id = t.client_id and w.started_at > now() - interval '8 days'
      order by w.started_at desc
    )
  from public.trainer_clients t
  left join public.profiles p on p.id = t.client_id
  where t.trainer_id = auth.uid() and public.has_pro_access(auth.uid())
  order by lower(p.first_name), lower(p.last_name);
$$;

-- For the trainer: everything the app shows about one client. Null when they aren't linked.
create or replace function public.client_details(p_client_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.has_pro_access(auth.uid()) or not exists (
    select 1 from public.trainer_clients where trainer_id = auth.uid() and client_id = p_client_id
  ) then
    return null;
  end if;

  return jsonb_build_object(
    'profile', (
      select jsonb_build_object(
        'first_name', p.first_name, 'last_name', p.last_name, 'avatar_url', p.avatar_url,
        'gender', p.gender, 'age', p.age, 'height_cm', p.height_cm, 'weight_kg', p.weight_kg,
        'training_experience', p.training_experience, 'goals', p.goals, 'weekly_goal', p.weekly_goal
      )
      from public.profiles p where p.id = p_client_id
    ),
    'plans', coalesce((
      select jsonb_agg(
        to_jsonb(w) - 'user_id' || jsonb_build_object('exercises', coalesce((
          select jsonb_agg(to_jsonb(e) - 'id' - 'plan_id' order by e.position)
          from public.workout_plan_exercises e where e.plan_id = w.id
        ), '[]'::jsonb))
        order by w.created_at desc
      )
      from public.workout_plans w where w.user_id = p_client_id
    ), '[]'::jsonb),
    'workouts', coalesce((
      select jsonb_agg(to_jsonb(w) - 'user_id' order by w.started_at desc)
      from (
        select * from public.workouts where user_id = p_client_id order by started_at desc limit 30
      ) w
    ), '[]'::jsonb)
  );
end;
$$;

-- For both: ends the link. Either side can do this at any moment.
create or replace function public.unlink_trainer_client(p_trainer_id uuid, p_client_id uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  delete from public.trainer_clients
  where trainer_id = p_trainer_id and client_id = p_client_id and auth.uid() in (trainer_id, client_id);
$$;

revoke execute on function
  public.has_pro_access(uuid), public.create_link_code(), public.redeem_link_code(text), public.my_trainers(),
  public.my_clients(), public.client_details(uuid), public.unlink_trainer_client(uuid, uuid)
  from public, anon, authenticated;
grant execute on function
  public.create_link_code(), public.redeem_link_code(text), public.my_trainers(),
  public.my_clients(), public.client_details(uuid), public.unlink_trainer_client(uuid, uuid)
  to authenticated;

-- Let the API pick up the new tables and functions right away.
notify pgrst, 'reload schema';
