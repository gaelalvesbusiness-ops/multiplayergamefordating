-- Limits how often a player can edit their profile.
--
-- Edits count towards the same limits as game actions: 120 a minute and 2,000 a
-- day. See limit_game_actions.sql.
--
-- To undo this, drop the trigger, then the function.

-- Runs with the owner's rights, because players can't use the private schema.
create function private.count_profile_edit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Nobody is logged in when a migration or the dashboard makes the change.
  if auth.uid() is not null then
    perform private.count_game_action(auth.uid());
  end if;
  return new;
end;
$$;

revoke execute on function private.count_profile_edit() from public;

create trigger count_profile_edit
  before update on public.profiles
  for each row execute function private.count_profile_edit();
