-- Lets players who share an open room see each other's username and avatar.
--
-- The access rules on profiles don't change: players still can't read anyone
-- else's. This returns only those two values, and only for that one other player.

-- Returns no rows if it isn't one of this player's open rooms.
create function public.get_friend(room_id uuid)
returns table (username text, avatar_id text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  return query
    select p.username, p.avatar_id
    from public.game_rooms r
    join public.profiles p
      on p.id = case me when r.player_one_id then r.player_two_id else r.player_one_id end
    where r.id = get_friend.room_id
      and r.status = 'active'
      and me in (r.player_one_id, r.player_two_id);
end;
$$;

revoke execute on function public.get_friend(uuid) from public, anon, authenticated;
grant execute on function public.get_friend(uuid) to authenticated;
