-- Players can read only their own profile, and only the columns listed here.
-- This replaces the wider read access in create_profiles.sql. Friends and
-- matchmaking will need a new, deliberate way to see other players.

-- Columns: clear every right, including any inherited through "public", then
-- grant back only what's needed. A column added later stays hidden until it is
-- granted here.
revoke all on public.profiles from public, anon, authenticated;
grant select (id, username, created_at), update (username)
  on public.profiles to authenticated;

-- Rows: your own only.
drop policy "Signed-in players can view profiles" on public.profiles;

create policy "Players can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);
