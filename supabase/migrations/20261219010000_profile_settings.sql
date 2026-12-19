-- Name, profile photo and language for the profile and settings screens.
-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.

alter table public.profiles
  add column if not exists first_name text check (char_length(first_name) <= 50),
  add column if not exists last_name text check (char_length(last_name) <= 50),
  add column if not exists avatar_url text,
  add column if not exists language text not null default 'nl' check (language in ('nl', 'en'));

-- Storage for profile photos: max 2 MB, images only.
-- Public bucket, so the app can show a photo with a plain URL.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

-- Every user may only write into their own folder: avatars/<user id>/...
create policy "Users can see their own avatar files"
  on storage.objects for select to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can upload their own avatar"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can replace their own avatar"
  on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Users can delete their own avatar"
  on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
