-- Lets players delete their own account.
--
-- Everything that belongs to an account is set to go with it: the profile, the
-- invitations they sent, their rooms, and the games in those rooms. Invitations
-- they accepted stay with the friend who sent them, without the player's id.
--
-- This runs with the owner's rights, so the app never needs a key that could
-- delete other accounts. It can only ever delete the account that's asking.
--
-- To undo this: drop function public.delete_account(). Accounts that have been
-- deleted can't be brought back.

create function public.delete_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  -- They must have entered their password in the last five minutes, so it isn't
  -- enough to find a phone unlocked. Supabase Auth checks the password, and puts
  -- the time in the session's token, which can't be forged.
  if not exists (
    select 1
    from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) as login
    where login ->> 'method' = 'password'
      and to_timestamp((login ->> 'timestamp')::bigint) > now() - interval '5 minutes'
  ) then
    raise exception 'password_needed';
  end if;

  -- Closing their rooms lets their friends' apps know.
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.status = 'active' and me in (r.player_one_id, r.player_two_id);

  delete from auth.users u where u.id = me;
end;
$$;

revoke execute on function public.delete_account() from public, anon, authenticated;
grant execute on function public.delete_account() to authenticated;
