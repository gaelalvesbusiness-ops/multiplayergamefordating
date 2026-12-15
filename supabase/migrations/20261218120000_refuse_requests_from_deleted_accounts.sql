-- Deleting an account while the same player, on another device, or a match is doing something.
--
--   * Every request a player makes passes through the player's gate first
--     (private.enter_player_gate, below). Deleting the account takes the gate for itself
--     (delete_account(), connect_experiences_to_safety.sql). A request that's already through
--     finishes first, and the deletion waits for it. A request that comes while the account is
--     being deleted, or after, stops at once with 'account_deleted', which the app explains
--     before logging out. Before, it waited for the deletion, then failed with a foreign-key
--     error (23503) that the app could only call unexpected.
--   * Going through the gate never waits: it's tried, and a request that can't go through
--     stops. So it can't make anything wait for anything else, and the counters reached after
--     other locks can use it too: game moves and profile edits (private.count_game_action) and
--     the companion (private.take_ai_allowance).
--   * Creating a game invitation and accepting one go through the gate too.
--   * Accepting a game invitation locks the two players before the invitation, as every request
--     between two players does. Before, accepting an invitation at the moment its sender deleted
--     their account could leave each waiting for the other until the database stopped one (found
--     by the Step 7 tests; it was there since add_blocking_and_reports.sql).
--   * Reporting, blocking or passing on a player, and asking for another round of Tic-tac-toe,
--     lock the other player before storing anything that names them, as every request between
--     two players does. A deletion of the other player's account at the same moment finishes
--     first, and then they answer that the player isn't there, or waits for them. Before, they
--     could fail with a foreign-key error, and the rematch could leave both waiting for each other
--     (found by the Step 7 tests; there since Steps 3 and 5).
--   * A move in a game, and a change a player makes to their own profile (name, picture, language),
--     go through the gate before anything else too, so they also stop at once. Before, they waited
--     for the deletion to finish, then answered that the room had gone or changed nothing.
--   * A report that a player seems under 18 locks that player for itself before it's stored, not
--     after, and both players in order. So two such reports about one player at the same moment,
--     or two players reporting each other, take turns. Before, each could wait for the other until
--     the database stopped one (found by the Step 7 tests; there since
--     connect_experiences_to_safety.sql).
--
-- Nothing else changes: the same checks, limits and answers as before. No table changes.
--
-- This changes ten existing functions: private.take_allowance(), private.count_game_action(),
-- private.take_ai_allowance(), private.lock_room(), public.create_invitation(),
-- public.accept_invitation(), public.report_player(), public.block_player(), public.skip_player()
-- and public.request_tic_tac_toe_rematch(). Each is as before, plus what's marked "Deleted
-- accounts". It adds private.enter_player_gate(uuid), and the trigger gate_profile_edits on
-- public.profiles with its function, private.gate_profile_edits().
--
-- To undo this: drop the trigger gate_profile_edits on public.profiles and the function
-- private.gate_profile_edits(); restore private.take_allowance() and public.report_player() from
-- connect_experiences_to_safety.sql, private.count_game_action() from limit_game_actions.sql,
-- private.take_ai_allowance() from add_ai_companion.sql, private.lock_room() and
-- public.create_invitation() from restrict_suspended_players.sql, public.accept_invitation() and
-- public.block_player() from add_blocking_and_reports.sql, public.skip_player() from
-- add_discovery_and_matching.sql and public.request_tic_tac_toe_rematch() from
-- add_tic_tac_toe.sql; then drop private.enter_player_gate(uuid).
-- docs/milestone-2/step-7/rollback.sql does all of it.


-- The gate ---------------------------------------------------------------------------------

-- Lets a request through for the player, or stops it with 'account_deleted' if their account is
-- being deleted, or has been. Once through, the request holds the gate, shared with the player's
-- other requests, until it ends, and deleting the account waits for it.
--
-- It's tried, never waited for: a deletion that holds the gate, or is waiting for it, stops the
-- request at once. Then the account is looked for, after the gate, so a deletion that finished
-- just before is seen.
create function private.enter_player_gate(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  entered boolean;
begin
  entered := pg_try_advisory_xact_lock_shared(
    hashtextextended('multifulgame player ' || enter_player_gate.player::text, 0)
  );
  if not entered then
    raise exception 'account_deleted';
  end if;
  -- A statement of its own, so it reads what was committed before the gate was taken.
  if not exists (select 1 from auth.users u where u.id = enter_player_gate.player) then
    raise exception 'account_deleted';
  end if;
end;
$$;

revoke execute on function private.enter_player_gate(uuid) from public;


-- Counting requests ------------------------------------------------------------------------

-- As in connect_experiences_to_safety.sql, plus what's marked "Deleted accounts".
create or replace function private.take_allowance(player uuid, kind text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  current_minute timestamptz := date_trunc('minute', clock_timestamp());
  current_day date := (clock_timestamp() at time zone 'utc')::date;
  minute_limit integer;
  day_limit integer;
  counts private.request_counts;
begin
  -- Deleted accounts: the player's gate, tried, never waited for, and held until the end.
  perform private.enter_player_gate(take_allowance.player);

  select limits.per_minute, limits.per_day into minute_limit, day_limit
  from (values
    ('browse', 60, 2000),
    ('swipe', 60, 1000),
    ('like', 30, 200),
    ('safety', 20, 200),
    ('report', 3, 10),
    ('settings', 30, 500),
    ('interaction', 20, 300),
    ('message', 30, 1000),
    ('conversation', 120, 5000)
  ) as limits (name, per_minute, per_day)
  where limits.name = take_allowance.kind;

  if not found then
    raise exception 'unknown allowance %', take_allowance.kind;
  end if;

  insert into private.request_counts as c (player_id, kind, minute, this_minute, day, today)
  values (take_allowance.player, take_allowance.kind, current_minute, 1, current_day, 1)
  on conflict on constraint request_counts_pkey do update
  -- A request that had to wait may be from the minute before, so never go back.
  set minute = greatest(c.minute, excluded.minute),
      this_minute = case when excluded.minute > c.minute then 1 else c.this_minute + 1 end,
      day = greatest(c.day, excluded.day),
      today = case when excluded.day > c.day then 1 else c.today + 1 end
  returning c.* into counts;

  if counts.this_minute > minute_limit or counts.today > day_limit then
    raise exception using message = case
      when take_allowance.kind = 'report' then 'too_many_reports'
      when take_allowance.kind = 'message' then 'too_many_messages'
      else 'too_many_requests'
    end;
  end if;
end;
$$;

-- As in limit_game_actions.sql, plus what's marked "Deleted accounts". It's reached after the
-- room is locked (private.lock_room), or the profile (count_profile_edit), which is why the gate
-- is never waited for.
create or replace function private.count_game_action(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  this_minute timestamptz := date_trunc('minute', clock_timestamp());
  today date := (clock_timestamp() at time zone 'utc')::date;
  counts private.game_action_counts;
begin
  -- Deleted accounts: the player's gate.
  perform private.enter_player_gate(count_game_action.player);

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

-- As in add_ai_companion.sql, plus what's marked "Deleted accounts".
create or replace function private.take_ai_allowance(player uuid, settings private.ai_settings)
returns void
language plpgsql
set search_path = ''
as $$
declare
  current_minute timestamptz := date_trunc('minute', clock_timestamp());
  current_day date := (clock_timestamp() at time zone 'utc')::date;
  counts private.ai_usage_counts;
begin
  -- Deleted accounts: the player's gate.
  perform private.enter_player_gate(take_ai_allowance.player);

  insert into private.ai_usage_counts as c (player_id, minute, this_minute, day, today)
  values (take_ai_allowance.player, current_minute, 1, current_day, 1)
  on conflict (player_id) do update
  -- A request that had to wait may be from the minute before, so never go back.
  set minute = greatest(c.minute, excluded.minute),
      this_minute = case when excluded.minute > c.minute then 1 else c.this_minute + 1 end,
      day = greatest(c.day, excluded.day),
      today = case when excluded.day > c.day then 1 else c.today + 1 end
  returning c.* into counts;

  if counts.today > settings.per_day then
    raise exception 'ai_daily_limit';
  end if;
  if counts.this_minute > settings.per_minute then
    raise exception 'ai_rate_limited';
  end if;
end;
$$;


-- Game invitations -------------------------------------------------------------------------

-- As in restrict_suspended_players.sql, plus what's marked "Deleted accounts".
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
  -- Deleted accounts: the player's gate.
  perform private.enter_player_gate(me);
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

-- As in add_blocking_and_reports.sql, plus what's marked "Deleted accounts".
create or replace function public.accept_invitation(invitation_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  invitation public.game_invitations;
  new_room_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  -- Deleted accounts: the player's gate.
  perform private.enter_player_gate(me);
  if not private.has_finished_profile(me) then
    raise exception 'profile_incomplete';
  end if;
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;

  -- Deleted accounts: found first without locking it, so the players can be locked before it.
  select i.* into invitation
  from public.game_invitations i
  where i.invitation_token_hash = private.hash_invitation_token(invitation_token);

  if not found then
    raise exception 'invitation_not_found';
  end if;
  if invitation.inviter_id = me then
    raise exception 'own_invitation';
  end if;

  -- A block or a suspension recorded at the same moment as this waits, or is
  -- waited for, so the checks below see it, or it sees the new room and closes it.
  perform private.lock_pair(me, invitation.inviter_id);
  perform 1 from public.profiles p
  where p.id in (me, invitation.inviter_id)
  order by p.id
  for share;

  -- Deleted accounts: then the invitation, which has gone if its sender deleted their account
  -- meanwhile. Two players accepting it at once still take turns here.
  select i.* into invitation
  from public.game_invitations i
  where i.id = invitation.id
  for update;

  if not found then
    raise exception 'invitation_not_found';
  end if;

  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;
  if private.blocked_between(me, invitation.inviter_id)
    or private.is_restricted(invitation.inviter_id)
  then
    raise exception 'invitation_not_found';
  end if;
  perform private.require_open_invitation(invitation);

  update public.game_invitations i
  set status = 'accepted', accepted_by = me, accepted_at = now()
  where i.id = invitation.id;

  insert into public.game_rooms as r (player_one_id, player_two_id, invitation_id)
  values (invitation.inviter_id, me, invitation.id)
  returning r.id into new_room_id;

  return new_room_id;
end;
$$;


-- Safety and discovery ---------------------------------------------------------------------

-- As in connect_experiences_to_safety.sql, plus what's marked "Deleted accounts".
create or replace function public.report_player(
  target uuid,
  reason text,
  details text default null,
  context text default 'profile'
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  cleaned text := nullif(btrim(report_player.details), '');
  conversation uuid;
  player uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if target is null or not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'player_not_found';
  end if;
  if target = me then
    raise exception 'own_profile';
  end if;
  if report_player.reason is null
    or report_player.reason not in (
      'underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety',
      -- Experiences: two more reasons.
      'unwanted_interaction', 'consent_violation'
    )
    or report_player.context is null
    -- Experiences: 'experience' too.
    or report_player.context not in ('discovery', 'match', 'profile', 'conversation', 'experience')
    or char_length(cleaned) > 1000
  then
    raise exception 'invalid_report';
  end if;

  perform private.take_allowance(me, 'report');

  -- Deleted accounts: the two players, in order, before anything names them. A player reported
  -- as seeming under 18 is locked for the report itself, as pausing them does
  -- (pause_area_on_underage_report), so two such reports take turns.
  for player in select unnest(array[least(me, target), greatest(me, target)]) loop
    if player = target and report_player.reason = 'underage' then
      perform 1 from public.profiles p where p.id = player for update;
    else
      perform 1 from public.profiles p where p.id = player for key share;
    end if;
  end loop;
  -- Deleted accounts: their account was deleted meanwhile.
  if not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'player_not_found';
  end if;

  -- Interactions: the latest conversation or social interaction between the two, so a
  -- moderator can find its messages.
  if report_player.context = 'conversation' then
    select i.id into conversation
    from public.interactions i
    where i.kind in ('conversation', 'social')
      and (
        (i.requester_id = me and i.recipient_id = target)
        or (i.requester_id = target and i.recipient_id = me)
      )
    order by i.created_at desc
    limit 1;
  end if;

  -- Experiences: the latest experience between the two, with its messages and consents.
  if report_player.context = 'experience' then
    select i.id into conversation
    from public.interactions i
    where i.kind = 'experience'
      and (
        (i.requester_id = me and i.recipient_id = target)
        or (i.requester_id = target and i.recipient_id = me)
      )
    order by i.created_at desc
    limit 1;
  end if;

  begin
    insert into public.player_reports (
      reporter_id, reported_id, reason, details, context, interaction_id
    )
    values (me, target, report_player.reason, cleaned, report_player.context, conversation);
  exception when unique_violation then
    raise exception 'already_reported';
  end;
end;
$$;

-- As in add_blocking_and_reports.sql, plus what's marked "Deleted accounts".
create or replace function public.block_player(target uuid)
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
  if target is null or not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'player_not_found';
  end if;
  if target = me then
    raise exception 'own_profile';
  end if;

  perform private.take_allowance(me, 'safety');
  -- Waits for a like, a removal or an invitation between the two that's under
  -- way, so it can't miss a match or a room made at the same moment.
  -- Deleted accounts: the two players too (private.lock_players), and the other is still there.
  perform private.lock_players(me, target);
  if not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'player_not_found';
  end if;

  insert into public.player_blocks (blocker_id, blocked_id)
  values (me, target)
  on conflict (blocker_id, blocked_id) do nothing;

  update public.matches m
  set status = 'ended', ended_at = now(), ended_by = me, end_reason = 'blocked'
  where m.player_one_id = least(me, target)
    and m.player_two_id = greatest(me, target)
    and m.status = 'active';

  -- Closing a room ends its game, and tells both players' apps.
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.status = 'active'
    and (
      (r.player_one_id = me and r.player_two_id = target)
      or (r.player_one_id = target and r.player_two_id = me)
    );
end;
$$;

-- As in add_discovery_and_matching.sql, plus what's marked "Deleted accounts".
create or replace function public.skip_player(target uuid)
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
  if target is null then
    raise exception 'player_unavailable';
  end if;
  if target = me then
    raise exception 'own_profile';
  end if;
  if not private.can_use_discovery(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'swipe');

  -- Deleted accounts: the other player, so a deletion of their account finishes first, or waits.
  perform 1 from public.profiles p where p.id = target for key share;

  if not private.is_discoverable_by(me, target) then
    raise exception 'player_unavailable';
  end if;

  perform private.touch_activity(me);

  -- A like stays a like.
  insert into public.discovery_actions as a (player_id, target_id, action)
  values (me, target, 'skip')
  on conflict (player_id, target_id) do update
  set created_at = now()
  where a.action = 'skip';
end;
$$;


-- Tic-tac-toe -------------------------------------------------------------------------------

-- As in add_tic_tac_toe.sql, plus what's marked "Deleted accounts".
create or replace function public.request_tic_tac_toe_rematch(game_id uuid, wanted boolean default true)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.tic_tac_toe_games;
  wants boolean := coalesce(request_tic_tac_toe_rematch.wanted, true);
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if request_tic_tac_toe_rematch.game_id is null then
    raise exception 'game_not_found';
  end if;

  -- Deleted accounts: the two players before the room, as every request between two players
  -- does, since the next game names them both. A deletion under way finishes first, or waits.
  perform private.enter_player_gate(me);
  select g.* into game
  from public.tic_tac_toe_games g
  where g.id = request_tic_tac_toe_rematch.game_id and me in (g.player_x_id, g.player_o_id);
  if found then
    perform private.lock_players(game.player_x_id, game.player_o_id);
  end if;

  game := private.lock_tic_tac_toe(request_tic_tac_toe_rematch.game_id, me);

  -- The next game has started already.
  if exists (
    select 1 from public.tic_tac_toe_games g
    where g.room_id = game.room_id and g.round > game.round
  ) then
    return;
  end if;
  if game.status not in ('completed', 'draw') then
    raise exception 'game_not_over';
  end if;
  if wants and not private.feature_is_on('tic_tac_toe') then
    raise exception 'feature_unavailable';
  end if;

  update public.tic_tac_toe_games g
  set x_wants_rematch = case when me = g.player_x_id then wants else g.x_wants_rematch end,
      o_wants_rematch = case when me = g.player_o_id then wants else g.o_wants_rematch end,
      updated_at = now()
  where g.id = game.id
  returning g.* into game;

  if game.x_wants_rematch and game.o_wants_rematch then
    -- Both are in the room already, so it starts at once, and the other player goes first.
    insert into public.tic_tac_toe_games (
      room_id, round, player_x_id, player_o_id, status, x_joined, o_joined, started_at
    )
    values (
      game.room_id, game.round + 1, game.player_o_id, game.player_x_id, 'active', true, true, now()
    );
  end if;
end;
$$;


-- Games and the profile -------------------------------------------------------------------

-- As in restrict_suspended_players.sql, plus what's marked "Deleted accounts".
create or replace function private.lock_room(room_id uuid, player uuid)
returns public.game_rooms
language plpgsql
set search_path = ''
as $$
declare
  room public.game_rooms;
begin
  -- Deleted accounts: before the room, which a deletion under way may have locked to close it.
  -- private.count_game_action() below goes through the gate again, which changes nothing.
  perform private.enter_player_gate(lock_room.player);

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

-- A player's own change to their profile goes through the gate once, before any row: a deletion
-- under way has locked the row, and Postgres waits for a row before its row triggers run
-- (count_profile_edit, in limit_profile_edits.sql). Nobody is logged in when a migration or the
-- dashboard makes the change. Nothing in the database updates a profile as part of a deletion:
-- the row goes with auth.users.
create function private.gate_profile_edits()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is not null then
    perform private.enter_player_gate(auth.uid());
  end if;
  return null;
end;
$$;

revoke execute on function private.gate_profile_edits() from public;

create trigger gate_profile_edits
  before update on public.profiles
  for each statement execute function private.gate_profile_edits();
