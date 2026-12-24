-- Friends: players who have played together through an invitation link.
--
--   * When a player accepts another's invitation and their room opens, the two become friends,
--     for both of them (the trigger befriend_room_players on public.game_rooms). Rooms from a game
--     request between matches don't count: matched players have their matches.
--   * get_my_friends(): the player's friends, the one they played with last first. For each, only
--     their name and picture, since when they've been friends, when they last played together, and
--     the open room they share, if there is one. Friends who are suspended or banned aren't
--     listed while it lasts, as they aren't shown in rooms. A suspended or banned player is told
--     'account_restricted', as when they try to invite someone.
--   * remove_friend(player_id): takes a friend off both lists. Their rooms stay as they are. A new
--     invitation that either of them accepts makes them friends again. Removing someone who isn't
--     a friend changes nothing and says nothing, so ids can't be tested.
--   * Blocking a player removes them as a friend, for both (the trigger unfriend_on_block on
--     public.player_blocks), which looks the same as being removed: nobody learns they were
--     blocked. While the block lasts, neither can accept the other's invitation, as before.
--   * Deleting an account deletes its friendships.
--   * Each change is announced on both players' private channels as 'friends', and so is a
--     suspension or ban, to the player and their friends, so their apps read their lists again.
--     The messages are empty, as always.
--   * Players who already have a room from an invitation become friends now, unless one of them
--     has blocked the other.
--
-- Nothing else changes: no existing function or table is altered.
--
-- To undo this: drop the triggers befriend_room_players on public.game_rooms, unfriend_on_block
-- on public.player_blocks and announce_restriction_to_friends on public.moderation_actions; drop
-- table public.friendships; then drop the functions public.get_my_friends(),
-- public.remove_friend(uuid), private.befriend_room_players(), private.unfriend_on_block(),
-- private.announce_friendship() and private.announce_restriction_to_friends().


-- Friendships ----------------------------------------------------------------------------------

create table public.friendships (
  id uuid primary key default gen_random_uuid(),
  -- The pair in a fixed order, so the same two players can't be friends twice.
  player_one_id uuid not null references public.profiles (id) on delete cascade,
  player_two_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  -- When their latest room from an invitation opened.
  last_room_at timestamptz not null default now(),
  constraint friendships_pair_key unique (player_one_id, player_two_id),
  constraint friendships_pair_in_order check (player_one_id < player_two_id)
);

create index friendships_player_two_idx on public.friendships (player_two_id);

-- Players read their friends through get_my_friends(), which shows only what they may see.
alter table public.friendships enable row level security;
revoke all on public.friendships from public, anon, authenticated;


-- Becoming friends -----------------------------------------------------------------------------

-- A room from an invitation has opened: its two players are friends, or still are. It runs inside
-- accept_invitation(), after the two players are locked, so a block at the same moment waits for
-- it, then removes the friendship it made.
create function private.befriend_room_players()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.friendships as f (player_one_id, player_two_id, created_at, last_room_at)
  values (
    least(new.player_one_id, new.player_two_id),
    greatest(new.player_one_id, new.player_two_id),
    new.created_at,
    new.created_at
  )
  on conflict on constraint friendships_pair_key do update
  set last_room_at = greatest(f.last_room_at, excluded.last_room_at);
  return null;
end;
$$;

-- Blocking a player ends the friendship, for both. Blocks are made only by block_player(), which
-- locks the two players first, as accepting an invitation does.
create function private.unfriend_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from public.friendships f
  where f.player_one_id = least(new.blocker_id, new.blocked_id)
    and f.player_two_id = greatest(new.blocker_id, new.blocked_id);
  return null;
end;
$$;

revoke execute on function
  private.befriend_room_players(),
  private.unfriend_on_block()
from public;

create trigger befriend_room_players
  after insert on public.game_rooms
  for each row
  when (new.invitation_id is not null)
  execute function private.befriend_room_players();

create trigger unfriend_on_block
  after insert on public.player_blocks
  for each row execute function private.unfriend_on_block();


-- Players who have already played together ---------------------------------------------------

-- Before the live updates below, so nobody's app is told about it: they read their lists when they
-- open them.
insert into public.friendships (player_one_id, player_two_id, created_at, last_room_at)
select
  least(r.player_one_id, r.player_two_id),
  greatest(r.player_one_id, r.player_two_id),
  min(r.created_at),
  max(r.created_at)
from public.game_rooms r
where r.invitation_id is not null
  and exists (select 1 from public.profiles p where p.id = r.player_one_id)
  and exists (select 1 from public.profiles p where p.id = r.player_two_id)
  and not private.blocked_between(r.player_one_id, r.player_two_id)
group by 1, 2
on conflict on constraint friendships_pair_key do nothing;


-- For players ----------------------------------------------------------------------------------

-- The player's friends, the one they played with last first. When they last played is when their
-- latest room from an invitation opened, or a card game in one started, whichever came later. A
-- room's records are deleted 30 days after it closes, so the date stays at the latest it knew.
create function public.get_my_friends()
returns table (
  player_id uuid,
  username text,
  avatar_id text,
  friends_since timestamptz,
  last_played_at timestamptz,
  room_id uuid
)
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

  perform private.take_allowance(me, 'browse');
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;

  return query
    select
      p.id,
      p.username,
      p.avatar_id,
      f.created_at,
      greatest(f.last_room_at, played.last_started),
      open_room.id
    from public.friendships f
    join public.profiles p
      on p.id = case when f.player_one_id = me then f.player_two_id else f.player_one_id end
    left join lateral (
      select max(s.started_at) as last_started
      from public.game_rooms r
      join public.game_sessions s on s.room_id = r.id
      where r.invitation_id is not null
        and (
          (r.player_one_id = me and r.player_two_id = p.id)
          or (r.player_one_id = p.id and r.player_two_id = me)
        )
    ) as played on true
    left join lateral (
      select r.id
      from public.game_rooms r
      where r.status = 'active'
        and r.invitation_id is not null
        and (
          (r.player_one_id = me and r.player_two_id = p.id)
          or (r.player_one_id = p.id and r.player_two_id = me)
        )
      order by r.created_at desc
      limit 1
    ) as open_room on true
    where me in (f.player_one_id, f.player_two_id)
      and not private.is_restricted(p.id)
      and not private.blocked_between(me, p.id)
    order by greatest(f.last_room_at, played.last_started) desc, p.username
    limit 200;
end;
$$;

-- Takes a friend off both players' lists.
create function public.remove_friend(player_id uuid)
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

  perform private.take_allowance(me, 'safety');
  if remove_friend.player_id is null or remove_friend.player_id = me then
    return;
  end if;
  -- Waits for an invitation between the two being accepted, or a block, that's under way.
  perform private.lock_pair(me, remove_friend.player_id);

  delete from public.friendships f
  where f.player_one_id = least(me, remove_friend.player_id)
    and f.player_two_id = greatest(me, remove_friend.player_id);
end;
$$;

revoke execute on function
  public.get_my_friends(),
  public.remove_friend(uuid)
from public, anon, authenticated;

grant execute on function
  public.get_my_friends(),
  public.remove_friend(uuid)
to authenticated;


-- Live updates ---------------------------------------------------------------------------------

-- On each player's private channel, 'player:<id>', which only they can join
-- (send_live_updates_privately.sql). The message is empty and its event is 'friends': the app
-- reads the list again through get_my_friends(), which decides what it may see.

-- Two players have become friends, played again, or stopped being friends: both are told.
create function private.announce_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed public.friendships;
begin
  if tg_op = 'DELETE' then
    changed := old;
  else
    changed := new;
  end if;

  perform realtime.send('{}'::jsonb, 'friends', 'player:' || changed.player_one_id::text, true);
  perform realtime.send('{}'::jsonb, 'friends', 'player:' || changed.player_two_id::text, true);
  return null;
end;
$$;

-- A suspension or ban was recorded or changed: the player and their friends are told, so friends
-- with them disappear while it's in force, and come back when it's lifted.
create function private.announce_restriction_to_friends()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'friends', 'player:' || told.player::text, true)
  from (
    select new.user_id as player
    union
    select case when f.player_one_id = new.user_id then f.player_two_id else f.player_one_id end
    from public.friendships f
    where new.user_id in (f.player_one_id, f.player_two_id)
  ) as told;
  return null;
end;
$$;

revoke execute on function
  private.announce_friendship(),
  private.announce_restriction_to_friends()
from public;

create trigger announce_friendship
  after insert or update or delete on public.friendships
  for each row execute function private.announce_friendship();

create trigger announce_restriction_to_friends
  after insert or update on public.moderation_actions
  for each row execute function private.announce_restriction_to_friends();
