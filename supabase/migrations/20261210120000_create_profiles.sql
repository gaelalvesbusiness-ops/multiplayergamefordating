-- Player profiles: one per account, created automatically on sign-up.
--
-- Signed-in players can read this whole table, so never add private data such as
-- email addresses to it.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  -- Empty until the player picks one.
  username text,
  created_at timestamptz not null default now(),
  constraint profiles_username_format check (username ~ '^[A-Za-z0-9_]{3,20}$')
);

-- "Alex" and "alex" count as the same username.
create unique index profiles_username_key on public.profiles (lower(username));

-- Access: start from nothing, then allow only what the app needs.
alter table public.profiles enable row level security;

revoke all on public.profiles from anon, authenticated;
grant select, update (username) on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles to service_role;

create policy "Signed-in players can view profiles"
  on public.profiles for select
  to authenticated
  using (true);

create policy "Players can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Create the profile when an account is created. The function lives outside the
-- public schema so it can't be called through the API.
create schema if not exists private;

create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id);
  return new;
end;
$$;

revoke execute on function private.handle_new_user() from public;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();
