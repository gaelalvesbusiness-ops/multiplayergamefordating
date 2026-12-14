-- Limits how often a player can act in a game.
--
-- Every action writes to the database and sends a live update to both players.
-- Nobody playing by hand gets near these limits, but without them, one player's
-- script could flood both.
--
-- To undo this, restore lock_room() from create_card_game.sql, then drop
-- count_game_action() and game_action_counts. No game data is involved.

-- One row per player, so it never grows. The private schema isn't part of the API.
create table private.game_action_counts (
  player_id uuid primary key references auth.users (id) on delete cascade,
  minute timestamptz not null,
  actions_this_minute integer not null,
  day date not null,
  actions_today integer not null
);

alter table private.game_action_counts enable row level security;
revoke all on private.game_action_counts from public, anon, authenticated, service_role;

-- Counts an action, or stops it if the player has made too many. An action that
-- fails isn't counted, because it doesn't change anything.
create function private.count_game_action(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  this_minute timestamptz := date_trunc('minute', clock_timestamp());
  today date := (clock_timestamp() at time zone 'utc')::date;
  counts private.game_action_counts;
begin
  insert into private.game_action_counts as c
    (player_id, minute, actions_this_minute, day, actions_today)
  values (count_game_action.player, this_minute, 1, today, 1)
  on conflict (player_id) do update
  -- A request that had to wait may be from the minute before, so never go back.
  set minute = greatest(c.minute, excluded.minute),
      actions_this_minute =
        case when excluded.minute > c.minute then 1 else c.actions_this_minute + 1 end,
      day = greatest(c.day, excluded.day),
      actions_today = case when excluded.day > c.day then 1 else c.actions_today + 1 end
  returning c.* into counts;

  if counts.actions_this_minute > 120 or counts.actions_today > 2000 then
    raise exception 'too_many_actions';
  end if;
end;
$$;

revoke execute on function private.count_game_action(uuid) from public;

-- The same as before, except for the last step. Every game action comes through
-- here, so this limits them all.
create or replace function private.lock_room(room_id uuid, player uuid)
returns public.game_rooms
language plpgsql
set search_path = ''
as $$
declare
  room public.game_rooms;
begin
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

  perform private.count_game_action(lock_room.player);

  return room;
end;
$$;
