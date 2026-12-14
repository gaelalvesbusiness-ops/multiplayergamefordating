-- Suspended and banned players can't play with anyone.
--
-- A suspension or ban (public.moderation_actions, from add_eligibility_checks.sql)
-- already keeps a player out of discovery and matching. This keeps them out of
-- games with other players too, at every step, whatever the app asks:
--
--   * when it's recorded, every open room the player is in closes, which ends
--     its game and tells both players' apps;
--   * they can't make invitations, or open, accept or decline anyone's
--     (add_blocking_and_reports.sql), and their own links stop working;
--   * they can't make a move in a game, and nor can anyone in a room with them;
--   * the other player in a room no longer sees them;
--   * their match partners' apps are told, so matches with them disappear at
--     once, and come back when it's lifted.
--
-- A suspension or ban takes effect when it's recorded. It can't be set to
-- start later, because nothing would close the player's rooms when it began:
-- to suspend someone from a later date, record it on that date. Changing one so
-- that it's in force again, by clearing lifted_at or moving ends_at on after it
-- had ended, closes their rooms too.
--
-- Everyone else plays as before. A suspended or banned player can still log
-- in, see their past games, change their profile, block and report players, and
-- delete their account. When a suspension ends or is lifted, they can invite
-- and accept again; rooms that were closed stay closed.
--
-- This changes three existing functions: create_invitation(), get_friend() and
-- private.lock_room(), which every move in a game goes through. Each is as
-- before, plus the checks marked "Suspended or banned".
--
-- To undo this: drop the trigger apply_restriction on public.moderation_actions
-- and the function private.apply_restriction(); restore create_invitation()
-- from create_invitations_and_rooms.sql, get_friend() from
-- show_friends_in_rooms.sql, and private.lock_room() from limit_game_actions.sql.


-- When a suspension or ban is recorded or changed ---------------------------------

create function private.apply_restriction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- It starts when it's recorded, or earlier, never later. Moderators leave
  -- starts_at out, so it's now.
  if new.starts_at > clock_timestamp()
    and (tg_op = 'INSERT' or new.starts_at is distinct from old.starts_at)
  then
    raise exception using
      errcode = 'check_violation',
      message = 'A suspension or ban can''t start in the future.',
      hint = 'Leave starts_at out, so that it starts now. To suspend someone from a later date, record it on that date.';
  end if;

  -- The player's app, and their match partners' apps, read their matches
  -- again: matches with them disappear while it's in force, and come back when
  -- it's lifted. The messages are empty, as always.
  perform realtime.send('{}'::jsonb, 'matches', 'player:' || told.player::text, true)
  from (
    select new.user_id as player
    union
    select case when m.player_one_id = new.user_id then m.player_two_id else m.player_one_id end
    from public.matches m
    where m.status = 'active' and new.user_id in (m.player_one_id, m.player_two_id)
  ) as told;

  -- Nothing to close unless it's in force now: just recorded, or changed so
  -- that it's in force again.
  if new.lifted_at is not null
    or new.starts_at > clock_timestamp()
    or (new.ends_at is not null and new.ends_at <= clock_timestamp())
  then
    return null;
  end if;

  -- An invitation being accepted for this player at the same moment finishes
  -- first, so its room is closed below; one that starts later waits, then sees
  -- the suspension and is refused.
  perform 1 from public.profiles p where p.id = new.user_id for update;

  -- Closing a room ends its game, and tells both players' apps.
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.status = 'active'
    and new.user_id in (r.player_one_id, r.player_two_id);

  return null;
end;
$$;

revoke execute on function private.apply_restriction() from public;

create trigger apply_restriction
  after insert or update on public.moderation_actions
  for each row execute function private.apply_restriction();


-- Games ---------------------------------------------------------------------------

-- As in limit_game_actions.sql, plus the checks marked "Suspended or banned".
-- Every move goes through this: getting ready, drawing, completing a turn,
-- finishing and restarting.
create or replace function private.lock_room(room_id uuid, player uuid)
returns public.game_rooms
language plpgsql
set search_path = ''
as $$
declare
  room public.game_rooms;
begin
  -- Suspended or banned: no moves at all.
  if private.is_restricted(lock_room.player) then
    raise exception 'account_restricted';
  end if;

  select r.* into room
  from public.game_rooms r
  where r.id = lock_room.room_id
    and lock_room.player in (r.player_one_id, r.player_two_id)
  for update;

  if not found then
    raise exception 'room_not_found';
  end if;
  if room.status <> 'active' then
    raise exception 'room_closed';
  end if;
  -- Suspended or banned: the other player. Their rooms close when it's
  -- recorded, so this is only a second line of defence.
  if private.is_restricted(
    case when room.player_one_id = lock_room.player then room.player_two_id
    else room.player_one_id end
  ) then
    raise exception 'room_closed';
  end if;

  perform private.count_game_action(lock_room.player);

  return room;
end;
$$;

-- As in show_friends_in_rooms.sql, plus the check marked "Suspended or banned".
create or replace function public.get_friend(room_id uuid)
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
      and me in (r.player_one_id, r.player_two_id)
      -- Suspended or banned: either player.
      and not private.is_restricted(me)
      and not private.is_restricted(p.id);
end;
$$;


-- Invitations ---------------------------------------------------------------------

-- As in create_invitations_and_rooms.sql, plus the check marked "Suspended or
-- banned". Opening, accepting and declining invitations are in
-- add_blocking_and_reports.sql.
create or replace function public.create_invitation()
returns table (id uuid, token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  -- 256 random bits, in letters that are safe in a link.
  new_token text := translate(
    encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_'
  );
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.has_finished_profile(me) then
    raise exception 'profile_incomplete';
  end if;

  -- One player's requests take turns, so sending many at once can't beat the limit.
  perform 1 from public.profiles p where p.id = me for update;

  -- Suspended or banned. Checked after the lock above, so a suspension recorded
  -- at the same moment is seen.
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;

  if (
    select count(*) from public.game_invitations i
    where i.inviter_id = me and i.created_at > now() - interval '24 hours'
  ) >= 20 then
    raise exception 'too_many_invitations';
  end if;

  return query
    insert into public.game_invitations as i (inviter_id, invitation_token_hash)
    values (me, private.hash_invitation_token(new_token))
    returning i.id, new_token, i.expires_at;
end;
$$;
