-- Interactions between matched players: asking, answering, and taking part.
--
-- A match doesn't allow anything by itself. One player asks for an interaction, the other
-- accepts or declines, and it starts only once accepted. Either can end it at any time. There
-- are three kinds:
--
--   conversation  predefined messages (add_message_catalog.sql); never free text
--   social        friendly gestures, such as a wave, from the same list
--   game          the existing card game: accepting opens a private room for the two
--
-- A request is 'pending' until it's 'accepted', 'declined' by the other player, 'cancelled' by
-- the player who asked, or 'expired' (after 24 hours, or 1 hour for a game). An accepted one is
-- 'ended' by either player, or by the database when the match ends, either player blocks the
-- other, either is suspended, or the game's room closes (connect_interactions_to_safety.sql).
-- Nothing ever goes back to an earlier state.
--
-- Every rule is checked here, on every request, whatever the app asks: both players may meet
-- players (add_eligibility_checks.sql: verified adults in good standing, with discovery switched
-- on), their match is active, and neither has blocked the other. Players can't read or write the
-- tables: they use the functions below, which take the player from auth.uid().
--
-- Requests between the same two players take turns (private.lock_pair), with liking, removing a
-- match and blocking. So two players asking for the same thing at the same moment get one
-- interaction, which has started: each asked, so each said yes. Asking again, accepting again,
-- or sending the same message again changes nothing and gives the same answer.
--
-- Every function that changes an interaction takes its locks in one order, so that two requests
-- never wait for each other: the player's request count (private.take_allowance), the two
-- players (private.lock_players), a game's room, then the interaction. Leaving a room, ending a
-- match and recording a suspension take rooms before interactions too.
--
-- This also lets a private room come from an accepted game interaction as well as from an
-- invitation link: game_rooms.invitation_id becomes optional, and each room has exactly one of
-- the two. Existing rooms keep their invitation. The game itself is unchanged.
--
-- To undo this (after connect_interactions_to_safety.sql has been undone): drop the triggers
-- announce_interaction, announce_interaction_message, close_room_with_interaction and
-- end_interaction_with_room, and their functions; the functions in the public schema created
-- below, and the private functions interactions_for, interaction_outcome, require_open_match, lock_players,
-- expire_requests, require_pending, start_interaction and interaction_lifetime; restore
-- private.take_allowance() from add_eligibility_checks.sql; delete the rooms that have an
-- interaction_id, drop that column and the constraint game_rooms_one_origin, and make
-- invitation_id required again; then drop the tables interaction_messages and interactions.
-- Interactions, messages and the rooms they opened are lost.


-- Tables --------------------------------------------------------------------------

create table public.interactions (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  kind text not null,
  -- Always the match's two players.
  requester_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  -- When it was declined, cancelled, expired or ended.
  closed_at timestamptz,
  -- Who declined, cancelled or ended it. Empty when the database did.
  closed_by uuid references public.profiles (id) on delete set null,
  -- Why the database closed it. Never shown to players, so nobody learns they were blocked.
  closed_reason text,
  -- When each player last read its messages, for their unread count. Never shown to the other
  -- player: there are no read receipts.
  requester_read_at timestamptz,
  recipient_read_at timestamptz,
  constraint interactions_kind_known check (kind in ('conversation', 'social', 'game')),
  constraint interactions_status_known check (
    status in ('pending', 'accepted', 'declined', 'cancelled', 'expired', 'ended')
  ),
  constraint interactions_two_players check (requester_id <> recipient_id),
  constraint interactions_expires_later check (expires_at > created_at),
  constraint interactions_accepted_matches_status check (
    (accepted_at is not null) = (status in ('accepted', 'ended'))
  ),
  constraint interactions_closed_matches_status check (
    (closed_at is not null) = (status in ('declined', 'cancelled', 'expired', 'ended'))
  ),
  constraint interactions_closed_by_when_closed check (closed_by is null or closed_at is not null),
  constraint interactions_closed_reason_known check (
    closed_reason in ('removed', 'blocked', 'moderation', 'restricted', 'room_closed')
  )
);

-- One open request or interaction of each kind per match, however many times it's asked for.
create unique index interactions_one_open_per_kind on public.interactions (match_id, kind)
  where status in ('pending', 'accepted');
create index interactions_match_idx on public.interactions (match_id, kind, created_at desc);
create index interactions_requester_idx on public.interactions (requester_id);
create index interactions_recipient_idx on public.interactions (recipient_id);
create index interactions_closed_idx on public.interactions (closed_at) where closed_at is not null;

create table public.interaction_messages (
  id uuid primary key default gen_random_uuid(),
  interaction_id uuid not null references public.interactions (id) on delete cascade,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  -- An id from the list, never text. A message in the list is never deleted.
  message_id text not null references public.predefined_messages (id),
  -- Chosen by the app, so a message sent again after a lost reply is stored once.
  client_id uuid not null,
  created_at timestamptz not null default now(),
  constraint interaction_messages_client_key unique (interaction_id, sender_id, client_id)
);

create index interaction_messages_history_idx
  on public.interaction_messages (interaction_id, created_at, id);
create index interaction_messages_sender_idx on public.interaction_messages (sender_id);
create index interaction_messages_message_idx on public.interaction_messages (message_id);
create index interaction_messages_created_idx on public.interaction_messages (created_at);

-- Players have no rights at all: everything goes through the functions below. Moderators can
-- read them with the secret key, to look into a report.
alter table public.interactions enable row level security;
alter table public.interaction_messages enable row level security;
revoke all on public.interactions, public.interaction_messages
  from public, anon, authenticated, service_role;
grant select on public.interactions, public.interaction_messages to service_role;


-- Rooms from interactions ---------------------------------------------------------------

-- A room comes from an invitation link, as before, or from an accepted game interaction. It
-- goes with whichever it came from.
alter table public.game_rooms
  alter column invitation_id drop not null,
  add column interaction_id uuid references public.interactions (id) on delete cascade,
  -- One room per game interaction, whatever happens.
  add constraint game_rooms_interaction_key unique (interaction_id),
  add constraint game_rooms_one_origin check (num_nonnulls(invitation_id, interaction_id) = 1);

-- Players aren't given the new column: a room without an invitation came from an interaction,
-- which is all the app needs to know. The rule that players see only their own rooms is
-- unchanged.


-- Limits --------------------------------------------------------------------------

-- As in add_eligibility_checks.sql, plus three kinds:
--
--   interaction   asking for, accepting, declining or cancelling an interaction
--   message       sending a predefined message or gesture
--   conversation  reading a conversation, or marking it read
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


-- Helpers for the functions below. The private schema isn't part of the API. ------------

-- How long a request waits for an answer. A game is for playing now; a conversation can wait
-- until the other player next opens the app.
create function private.interaction_lifetime(kind text)
returns interval
language sql
immutable
set search_path = ''
as $$
  select case interaction_lifetime.kind
    when 'game' then interval '1 hour'
    else interval '24 hours'
  end;
$$;

-- Requests between two players take turns, with liking, removing a match and blocking. A
-- suspension being recorded for either, or an account being deleted, waits for the request, or
-- is waited for, so the checks after this see it.
create function private.lock_players(one uuid, other uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform private.lock_pair(lock_players.one, lock_players.other);
  perform 1 from public.profiles p
  where p.id in (lock_players.one, lock_players.other)
  order by p.id
  for key share;
end;
$$;

-- Stops unless the player may meet players, and their match with the partner is active, with
-- neither blocking the other and the partner able to meet players too. A match that has gone,
-- for any reason, looks the same: nobody learns they were blocked.
create function private.require_open_match(player uuid, partner uuid, match_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not private.can_meet_players(require_open_match.player) then
    raise exception 'discovery_unavailable';
  end if;
  if not exists (
      select 1 from public.matches m
      where m.id = require_open_match.match_id
        and m.status = 'active'
        and m.player_one_id = least(require_open_match.player, require_open_match.partner)
        and m.player_two_id = greatest(require_open_match.player, require_open_match.partner)
    )
    or private.blocked_between(require_open_match.player, require_open_match.partner)
    or not private.can_meet_players(require_open_match.partner)
  then
    raise exception 'match_not_found';
  end if;
end;
$$;

-- Requests in a match that nobody answered in time.
create function private.expire_requests(match_id uuid)
returns void
language sql
set search_path = ''
as $$
  update public.interactions i
  set status = 'expired', closed_at = i.expires_at
  where i.match_id = expire_requests.match_id
    and i.status = 'pending'
    and i.expires_at <= now();
$$;

-- Stops unless the request is still waiting for an answer.
create function private.require_pending(interaction public.interactions)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if interaction.status <> 'pending' then
    raise exception using message = 'interaction_' || interaction.status;
  end if;
  if interaction.expires_at <= now() then
    raise exception 'interaction_expired';
  end if;
end;
$$;

-- Starts an interaction that has been accepted. A game opens its room, with the player who
-- asked as player one, as with invitations. Either both happen or neither does.
create function private.start_interaction(interaction public.interactions)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.interactions i
  set status = 'accepted', accepted_at = now()
  where i.id = interaction.id;

  if interaction.kind = 'game' then
    insert into public.game_rooms (player_one_id, player_two_id, interaction_id)
    values (interaction.requester_id, interaction.recipient_id, interaction.id);
  end if;
end;
$$;

-- What a request or accept returns: whether it has started, and a game's room.
create function private.interaction_outcome(target uuid)
returns table (interaction_id uuid, status text, room_id uuid)
language sql
stable
set search_path = ''
as $$
  select i.id, i.status, r.id
  from public.interactions i
  left join public.game_rooms r on r.interaction_id = i.id
  where i.id = interaction_outcome.target;
$$;

-- Everything `viewer` may see of their interactions, and only that: those in their active
-- matches with a partner who can meet players and isn't blocked either way. A request whose
-- time has run out is shown as expired, whether or not it has been marked yet.
create function private.interactions_for(viewer uuid)
returns table (
  interaction_id uuid,
  match_id uuid,
  kind text,
  status text,
  is_mine boolean,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  room_id uuid,
  unread_count integer,
  last_message_at timestamptz
)
language sql
stable
set search_path = ''
as $$
  select
    i.id,
    i.match_id,
    i.kind,
    case when i.status = 'pending' and i.expires_at <= now() then 'expired' else i.status end,
    i.requester_id = interactions_for.viewer,
    i.created_at,
    i.expires_at,
    i.accepted_at,
    case when i.status = 'pending' and i.expires_at <= now() then i.expires_at else i.closed_at end,
    coalesce(i.closed_by = interactions_for.viewer, false),
    r.id,
    coalesce(messages.unread, 0)::integer,
    messages.latest
  from public.interactions i
  join public.matches m on m.id = i.match_id
  left join public.game_rooms r on r.interaction_id = i.id
  left join lateral (
    select
      count(*) filter (
        where msg.sender_id <> interactions_for.viewer
          and msg.created_at > coalesce(
            case when i.requester_id = interactions_for.viewer
              then i.requester_read_at else i.recipient_read_at end,
            '-infinity'
          )
      ) as unread,
      max(msg.created_at) as latest
    from public.interaction_messages msg
    where msg.interaction_id = i.id
  ) messages on true
  where interactions_for.viewer in (i.requester_id, i.recipient_id)
    and m.status = 'active'
    and private.can_meet_players(
      case when i.requester_id = interactions_for.viewer then i.recipient_id else i.requester_id end
    )
    and not private.blocked_between(i.requester_id, i.recipient_id);
$$;

revoke execute on function
  private.interaction_lifetime(text),
  private.lock_players(uuid, uuid),
  private.require_open_match(uuid, uuid, uuid),
  private.expire_requests(uuid),
  private.require_pending(public.interactions),
  private.start_interaction(public.interactions),
  private.interaction_outcome(uuid),
  private.interactions_for(uuid)
from public;


-- Functions players can call ------------------------------------------------------
--
-- Like the others, they run with the owner's rights because players have none of their own,
-- take the player from auth.uid(), and raise short codes that the app turns into messages.
-- Each returns, or changes, only the player's own interactions: another player's is reported as
-- missing, so ids can't be tested.

-- Asks the other player in a match for an interaction, and returns it:
--
--   pending   waiting for their answer, including when this player had already asked
--   accepted  it has started: it already had, or the other player had asked for the same
--             thing, which this accepts
--
-- A player whose request of a kind was declined can ask again for it an hour later, and each
-- player can ask at most 10 times a day in one match.
create function public.request_interaction(match_id uuid, kind text)
returns table (interaction_id uuid, status text, room_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  wanted text := request_interaction.kind;
  partner uuid;
  existing public.interactions;
  new_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if wanted is null or wanted not in ('conversation', 'social', 'game') then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select case when m.player_one_id = me then m.player_two_id else m.player_one_id end
  into partner
  from public.matches m
  where m.id = request_interaction.match_id and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;

  perform private.take_allowance(me, 'interaction');
  perform private.lock_players(me, partner);
  -- Checked again, now that a block, a removal or a suspension can't happen meanwhile.
  perform private.require_open_match(me, partner, request_interaction.match_id);
  perform private.expire_requests(request_interaction.match_id);

  select i.* into existing
  from public.interactions i
  where i.match_id = request_interaction.match_id
    and i.kind = wanted
    and i.status in ('pending', 'accepted')
  for update;

  if found then
    -- Both asked for the same thing: that's a yes from each.
    if existing.status = 'pending' and existing.recipient_id = me then
      perform private.start_interaction(existing);
    end if;
    return query select * from private.interaction_outcome(existing.id);
    return;
  end if;

  if exists (
    select 1 from public.interactions i
    where i.match_id = request_interaction.match_id
      and i.kind = wanted
      and i.requester_id = me
      and i.status = 'declined'
      and i.closed_at > now() - interval '1 hour'
  ) then
    raise exception 'request_cooldown';
  end if;

  if (
    select count(*) from public.interactions i
    where i.match_id = request_interaction.match_id
      and i.requester_id = me
      and i.created_at > now() - interval '24 hours'
  ) >= 10 then
    raise exception 'too_many_requests';
  end if;

  insert into public.interactions as i (match_id, kind, requester_id, recipient_id, expires_at)
  values (
    request_interaction.match_id, wanted, me, partner,
    now() + private.interaction_lifetime(wanted)
  )
  returning i.id into new_id;

  return query select * from private.interaction_outcome(new_id);
end;
$$;

-- Accepts a request from the other player, and returns the interaction, which has started. A
-- game's room is open by then: its id is room_id. Accepting again returns the same.
create function public.accept_interaction(interaction_id uuid)
returns table (status text, room_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  request public.interactions;
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select i.* into request
  from public.interactions i
  where i.id = accept_interaction.interaction_id and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  partner := case when request.requester_id = me then request.recipient_id else request.requester_id end;

  perform private.take_allowance(me, 'interaction');
  perform private.lock_players(me, partner);

  select i.* into request
  from public.interactions i
  where i.id = accept_interaction.interaction_id
  for update;

  if request.status = 'accepted' then
    perform private.require_open_match(me, partner, request.match_id);
    return query select o.status, o.room_id from private.interaction_outcome(request.id) o;
    return;
  end if;
  if request.requester_id = me then
    raise exception 'own_request';
  end if;
  perform private.require_pending(request);
  perform private.require_open_match(me, partner, request.match_id);

  perform private.start_interaction(request);

  return query select o.status, o.room_id from private.interaction_outcome(request.id) o;
end;
$$;

-- Declines a request from the other player. Declining again is fine. A request whose time has
-- run out is marked expired instead. Saying no always works: it needs no eligibility.
create function public.decline_interaction(interaction_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  request public.interactions;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  select i.* into request
  from public.interactions i
  where i.id = decline_interaction.interaction_id and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if request.requester_id = me then
    raise exception 'own_request';
  end if;
  if request.status = 'declined' then
    return;
  end if;

  perform private.take_allowance(me, 'interaction');
  perform private.lock_players(me, request.requester_id);

  select i.* into request
  from public.interactions i
  where i.id = decline_interaction.interaction_id
  for update;

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if request.status = 'declined' then
    return;
  end if;

  if request.status = 'pending' and request.expires_at <= now() then
    perform private.expire_requests(request.match_id);
    return;
  end if;
  perform private.require_pending(request);

  update public.interactions i
  set status = 'declined', closed_at = now(), closed_by = me
  where i.id = request.id;
end;
$$;

-- Withdraws this player's own request. Cancelling again is fine. A request whose time has run
-- out is marked expired instead.
create function public.cancel_interaction(interaction_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  request public.interactions;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  select i.* into request
  from public.interactions i
  where i.id = cancel_interaction.interaction_id and i.requester_id = me;

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if request.status = 'cancelled' then
    return;
  end if;

  perform private.take_allowance(me, 'interaction');
  perform private.lock_players(me, request.recipient_id);

  select i.* into request
  from public.interactions i
  where i.id = cancel_interaction.interaction_id
  for update;

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if request.status = 'cancelled' then
    return;
  end if;

  if request.status = 'pending' and request.expires_at <= now() then
    perform private.expire_requests(request.match_id);
    return;
  end if;
  perform private.require_pending(request);

  update public.interactions i
  set status = 'cancelled', closed_at = now(), closed_by = me
  where i.id = request.id;
end;
$$;

-- Ends an interaction that has started, for both players. Ending a game closes its room, which
-- ends the game. Ending again is fine. Stopping always works: it needs no eligibility.
create function public.end_interaction(interaction_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_interaction public.interactions;
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  select i.* into found_interaction
  from public.interactions i
  where i.id = end_interaction.interaction_id and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if found_interaction.status = 'ended' then
    return;
  end if;
  if found_interaction.status <> 'accepted' then
    raise exception using message = 'interaction_' || found_interaction.status;
  end if;
  partner := case
    when found_interaction.requester_id = me then found_interaction.recipient_id
    else found_interaction.requester_id
  end;

  perform private.take_allowance(me, 'safety');
  perform private.lock_players(me, partner);
  -- A game's room before the interaction: the order in which leaving the room (close_room,
  -- then end_interaction_with_room below) and a suspension (apply_restriction) take them.
  perform 1 from public.game_rooms r
  where r.interaction_id = found_interaction.id
  for update;

  select i.* into found_interaction
  from public.interactions i
  where i.id = end_interaction.interaction_id
  for update;

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if found_interaction.status = 'ended' then
    return;
  end if;
  if found_interaction.status <> 'accepted' then
    raise exception using message = 'interaction_' || found_interaction.status;
  end if;

  -- A game's room closes too (close_room_with_interaction, below).
  update public.interactions i
  set status = 'ended', closed_at = now(), closed_by = me
  where i.id = found_interaction.id;
end;
$$;

-- Sends a predefined message, or a gesture, in an interaction that has started. `message_id`
-- must be one in the list for that kind of interaction, and switched on; anything else is
-- refused, so no text of the player's own can be stored. `client_id` is chosen by the app for
-- each message: sending it again returns the message already stored, even if the interaction has
-- ended since.
create function public.send_interaction_message(interaction_id uuid, message_id text, client_id uuid)
returns table (id uuid, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_interaction public.interactions;
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if send_interaction_message.message_id is null or send_interaction_message.client_id is null then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select i.* into found_interaction
  from public.interactions i
  where i.id = send_interaction_message.interaction_id and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if not exists (
    select 1 from public.predefined_messages p
    where p.id = send_interaction_message.message_id
      and p.interaction_kind = found_interaction.kind
      and p.is_active
      and p.content_rating = 'general'
  ) then
    raise exception 'invalid_message';
  end if;
  partner := case when found_interaction.requester_id = me then found_interaction.recipient_id else found_interaction.requester_id end;

  perform private.take_allowance(me, 'message');
  perform private.lock_players(me, partner);

  -- The same message again, after a reply was lost.
  return query
    select msg.id, msg.created_at
    from public.interaction_messages msg
    where msg.interaction_id = found_interaction.id
      and msg.sender_id = me
      and msg.client_id = send_interaction_message.client_id;
  if found then
    return;
  end if;

  -- Ending waits for a message being sent, and a message waits for an ending.
  select i.* into found_interaction
  from public.interactions i
  where i.id = found_interaction.id
  for share;

  if found_interaction.status <> 'accepted' then
    raise exception using message = 'interaction_' || found_interaction.status;
  end if;
  perform private.require_open_match(me, partner, found_interaction.match_id);
  perform private.touch_activity(me);

  return query
    insert into public.interaction_messages as msg (interaction_id, sender_id, message_id, client_id)
    values (found_interaction.id, me, send_interaction_message.message_id, send_interaction_message.client_id)
    returning msg.id, msg.created_at;
end;
$$;

-- The player's interactions: every request and interaction still open, and those that closed in
-- the last day, so the app can say what happened. At most 300, open ones first, then newest first.
create function public.get_my_interactions()
returns table (
  interaction_id uuid,
  match_id uuid,
  kind text,
  status text,
  is_mine boolean,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  room_id uuid,
  unread_count integer,
  last_message_at timestamptz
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
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'conversation');

  return query
    select v.*
    from private.interactions_for(me) v
    where v.status in ('pending', 'accepted') or v.closed_at > now() - interval '24 hours'
    order by v.status in ('pending', 'accepted') desc, v.created_at desc, v.interaction_id
    limit 300;
end;
$$;

-- A match's messages of one kind ('conversation' or 'social'), across every time the two have
-- talked, oldest first. A page holds at most 50:
--
--   neither id   the newest messages
--   before_id    the ones just before that message, to read further back
--   after_id     the ones just after it, to catch up after being offline
create function public.get_interaction_messages(
  match_id uuid,
  kind text,
  before_id uuid default null,
  after_id uuid default null,
  page_size integer default 30
)
returns table (
  id uuid,
  interaction_id uuid,
  is_mine boolean,
  message_id text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  partner uuid;
  anchor_at timestamptz;
  anchor_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if get_interaction_messages.kind is null
    or get_interaction_messages.kind not in ('conversation', 'social')
    or page_size is null or page_size not between 1 and 50
    or (before_id is not null and after_id is not null)
  then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select case when m.player_one_id = me then m.player_two_id else m.player_one_id end
  into partner
  from public.matches m
  where m.id = get_interaction_messages.match_id and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;
  perform private.require_open_match(me, partner, get_interaction_messages.match_id);
  perform private.take_allowance(me, 'conversation');

  if coalesce(before_id, after_id) is not null then
    select msg.created_at, msg.id into anchor_at, anchor_id
    from public.interaction_messages msg
    join public.interactions i on i.id = msg.interaction_id
    where msg.id = coalesce(before_id, after_id)
      and i.match_id = get_interaction_messages.match_id
      and i.kind = get_interaction_messages.kind;

    if not found then
      raise exception 'invalid_request';
    end if;
  end if;

  if after_id is not null then
    return query
      select msg.id, msg.interaction_id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      join public.interactions i on i.id = msg.interaction_id
      where i.match_id = get_interaction_messages.match_id
        and i.kind = get_interaction_messages.kind
        and (msg.created_at, msg.id) > (anchor_at, anchor_id)
      order by msg.created_at, msg.id
      limit page_size;
    return;
  end if;

  return query
    select page.* from (
      select msg.id, msg.interaction_id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      join public.interactions i on i.id = msg.interaction_id
      where i.match_id = get_interaction_messages.match_id
        and i.kind = get_interaction_messages.kind
        and (anchor_at is null or (msg.created_at, msg.id) < (anchor_at, anchor_id))
      order by msg.created_at desc, msg.id desc
      limit page_size
    ) page
    order by page.created_at, page.id;
end;
$$;

-- Notes that the player has read a match's messages of one kind, on every device. The other
-- player isn't told.
create function public.mark_interactions_read(match_id uuid, kind text)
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
  if mark_interactions_read.kind is null
    or mark_interactions_read.kind not in ('conversation', 'social')
  then
    raise exception 'invalid_request';
  end if;

  perform private.take_allowance(me, 'conversation');

  -- Only where there's something new, so reading changes nothing otherwise.
  update public.interactions i
  set requester_read_at = case when i.requester_id = me then now() else i.requester_read_at end,
      recipient_read_at = case when i.recipient_id = me then now() else i.recipient_read_at end
  where i.match_id = mark_interactions_read.match_id
    and i.kind = mark_interactions_read.kind
    and me in (i.requester_id, i.recipient_id)
    and exists (
      select 1 from public.interaction_messages msg
      where msg.interaction_id = i.id
        and msg.sender_id <> me
        and msg.created_at > coalesce(
          case when i.requester_id = me then i.requester_read_at else i.recipient_read_at end,
          '-infinity'
        )
    );
end;
$$;

revoke execute on function
  public.request_interaction(uuid, text),
  public.accept_interaction(uuid),
  public.decline_interaction(uuid),
  public.cancel_interaction(uuid),
  public.end_interaction(uuid),
  public.send_interaction_message(uuid, text, uuid),
  public.get_my_interactions(),
  public.get_interaction_messages(uuid, text, uuid, uuid, integer),
  public.mark_interactions_read(uuid, text)
-- Only for players: the secret key has no use for them, since each acts as the player asking.
from public, anon, authenticated, service_role;

grant execute on function
  public.request_interaction(uuid, text),
  public.accept_interaction(uuid),
  public.decline_interaction(uuid),
  public.cancel_interaction(uuid),
  public.end_interaction(uuid),
  public.send_interaction_message(uuid, text, uuid),
  public.get_my_interactions(),
  public.get_interaction_messages(uuid, text, uuid, uuid, integer),
  public.mark_interactions_read(uuid, text)
to authenticated;


-- Rooms and games -------------------------------------------------------------------

-- Ending a game interaction closes its room, which ends its game and tells both players' apps.
create function private.close_room_with_interaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.interaction_id = new.id and r.status = 'active';
  return null;
end;
$$;

-- Closing a room that came from a game interaction, in any way, ends the interaction: leaving
-- it, a block, a suspension or an account being deleted.
create function private.end_interaction_with_room()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.interactions i
  set status = 'ended',
      closed_at = now(),
      closed_by = case when auth.uid() in (i.requester_id, i.recipient_id) then auth.uid() end,
      closed_reason = 'room_closed'
  where i.id = new.interaction_id and i.status = 'accepted';
  return null;
end;
$$;

revoke execute on function
  private.close_room_with_interaction(),
  private.end_interaction_with_room()
from public;

create trigger close_room_with_interaction
  after update of status on public.interactions
  for each row
  when (new.kind = 'game' and old.status = 'accepted' and new.status = 'ended')
  execute function private.close_room_with_interaction();

create trigger end_interaction_with_room
  after update of status on public.game_rooms
  for each row
  when (old.status = 'active' and new.status = 'closed' and new.interaction_id is not null)
  execute function private.end_interaction_with_room();


-- Live updates ------------------------------------------------------------------------

-- On each player's private channel, 'player:<id>', which only they can join
-- (send_live_updates_privately.sql). As always, the message is empty: its event,
-- 'interactions', tells the app to read its interactions, and any conversation it's showing,
-- again, through the functions above. No message, gesture or id is ever sent.

-- A request is made, answered, cancelled, expired or ended, or deleted with an account: both
-- players are told. When a player has only read their messages, just they are, for their other
-- devices: the other player isn't told when they read them.
create function private.announce_interaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed public.interactions;
begin
  if tg_op = 'DELETE' then
    changed := old;
  else
    changed := new;
  end if;

  if tg_op = 'UPDATE' and old.status = new.status then
    if old.requester_read_at is distinct from new.requester_read_at then
      perform realtime.send('{}'::jsonb, 'interactions', 'player:' || new.requester_id::text, true);
    end if;
    if old.recipient_read_at is distinct from new.recipient_read_at then
      perform realtime.send('{}'::jsonb, 'interactions', 'player:' || new.recipient_id::text, true);
    end if;
    return null;
  end if;

  perform realtime.send('{}'::jsonb, 'interactions', 'player:' || changed.requester_id::text, true);
  perform realtime.send('{}'::jsonb, 'interactions', 'player:' || changed.recipient_id::text, true);
  return null;
end;
$$;

-- A message or gesture is sent: both players are told, the sender for their other devices.
create function private.announce_interaction_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  players record;
begin
  select i.requester_id, i.recipient_id into players
  from public.interactions i
  where i.id = new.interaction_id;

  perform realtime.send('{}'::jsonb, 'interactions', 'player:' || players.requester_id::text, true);
  perform realtime.send('{}'::jsonb, 'interactions', 'player:' || players.recipient_id::text, true);
  return null;
end;
$$;

revoke execute on function
  private.announce_interaction(),
  private.announce_interaction_message()
from public;

create trigger announce_interaction
  after insert or update or delete on public.interactions
  for each row execute function private.announce_interaction();

create trigger announce_interaction_message
  after insert on public.interaction_messages
  for each row execute function private.announce_interaction_message();
