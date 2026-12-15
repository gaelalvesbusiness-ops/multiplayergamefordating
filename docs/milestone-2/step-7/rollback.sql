-- Undoes Milestone 2 Step 7: the four migrations
-- 20261218120000_refuse_requests_from_deleted_accounts.sql,
-- 20261218130000_close_experiences_when_access_lapses.sql,
-- 20261218140000_add_match_game_history.sql and
-- 20261218150000_let_area_lookups_count_requests.sql, newest first, as their headers describe. Each
-- function Step 7 changed is put back exactly as the migration before it had it (copied here from
-- that migration, named above each one).
--
-- Run it as `postgres` (the SQL editor, or psql), only after a backup (see applying-migrations.md),
-- and only if Step 7 has to be taken away. It runs in one transaction: if any line fails, nothing
-- changes.
--
-- What's lost: no data. Step 7 adds no table and no column. Experiences that Step 7 closed stay
-- closed (as 'unavailable', by nobody, which Step 6 knows). A match's game history is read from the
-- games, which stay. Afterwards, an experience is again closed only when something happens to it
-- (as in Step 6), not when an age check runs out; a request that comes while its player's account
-- is being deleted waits for the deletion again; the app shows no game history (it hides the
-- section when the function is missing); and the 18+ area's themes and options are declared stable
-- again, as Step 6 had them, so the API can't run them (only matters with the area switched on).
--
-- Afterwards, tell the Supabase CLI they're no longer applied, and take the four files out of
-- supabase/migrations: see "Rolling back" in applying-migrations.md.

begin;

-- 4. 20261218150000_let_area_lookups_count_requests.sql ----------------------------------------------

alter function public.get_experience_themes() stable;
alter function public.get_experience_options(uuid) stable;


-- 3. 20261218140000_add_match_game_history.sql -----------------------------------------------------

drop function public.get_match_game_history(uuid);


-- 2. 20261218130000_close_experiences_when_access_lapses.sql ---------------------------------------

select cron.unschedule('close-lapsed-experiences');

drop trigger close_experiences_on_settings_change on private.experience_settings;
drop trigger close_experiences_on_age_check on public.age_verifications;
drop function private.close_experiences_on_settings_change();
drop function private.close_experiences_on_age_check();
drop function private.close_lapsed_experiences(uuid);
drop index public.interactions_open_experiences_idx;

-- private.close_open_experiences, as in 20261217120000_add_themed_experiences.sql.
create or replace function private.close_open_experiences(player uuid, closer uuid, reason text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.interactions i
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_open_experiences.player is null
      or close_open_experiences.player in (i.requester_id, i.recipient_id))
  order by i.id
  for update;

  update public.interactions i
  set status = case
        when i.status = 'pending' and i.expires_at <= now() then 'expired'
        when i.status = 'pending' and i.requester_id = close_open_experiences.closer then 'cancelled'
        when i.status = 'pending' and i.recipient_id = close_open_experiences.closer then 'declined'
        when i.status = 'pending' then 'cancelled'
        else 'ended'
      end,
      closed_at = case
        when i.status = 'pending' and i.expires_at <= now() then i.expires_at
        else now()
      end,
      closed_by = case
        when i.status = 'pending' and i.expires_at <= now() then null
        when close_open_experiences.closer in (i.requester_id, i.recipient_id)
          then close_open_experiences.closer
      end,
      closed_reason = case
        when close_open_experiences.closer is null then close_open_experiences.reason
      end
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_open_experiences.player is null
      or close_open_experiences.player in (i.requester_id, i.recipient_id));
end;
$$;

-- public.get_experience_messages, as in 20261217120000_add_themed_experiences.sql.
create or replace function public.get_experience_messages(
  interaction_id uuid,
  before_id uuid default null,
  after_id uuid default null,
  page_size integer default 30
)
returns table (
  id uuid,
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
  found_experience public.interactions;
  partner uuid;
  anchor_at timestamptz;
  anchor_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if page_size is null or page_size not between 1 and 50
    or (before_id is not null and after_id is not null)
  then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select i.* into found_experience
  from public.interactions i
  where i.id = get_experience_messages.interaction_id
    and i.kind = 'experience'
    and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  partner := case
    when found_experience.requester_id = me then found_experience.recipient_id
    else found_experience.requester_id
  end;
  perform private.require_open_match(me, partner, found_experience.match_id);
  perform private.take_allowance(me, 'conversation');

  if coalesce(before_id, after_id) is not null then
    select msg.created_at, msg.id into anchor_at, anchor_id
    from public.interaction_messages msg
    where msg.id = coalesce(before_id, after_id)
      and msg.interaction_id = found_experience.id;

    if not found then
      raise exception 'invalid_request';
    end if;
  end if;

  if after_id is not null then
    return query
      select msg.id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      where msg.interaction_id = found_experience.id
        and (msg.created_at, msg.id) > (anchor_at, anchor_id)
      order by msg.created_at, msg.id
      limit page_size;
    return;
  end if;

  return query
    select page.* from (
      select msg.id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      where msg.interaction_id = found_experience.id
        and (anchor_at is null or (msg.created_at, msg.id) < (anchor_at, anchor_id))
      order by msg.created_at desc, msg.id desc
      limit page_size
    ) page
    order by page.created_at, page.id;
end;
$$;

-- It loses the column closed_by_partner, so it's dropped and made again, with its grant.
drop function public.get_my_experiences();

-- public.get_my_experiences, as in 20261217120000_add_themed_experiences.sql.
create function public.get_my_experiences()
returns table (
  interaction_id uuid,
  match_id uuid,
  theme_id text,
  status text,
  is_mine boolean,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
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
    select v.interaction_id, v.match_id, i.theme_id, v.status, v.is_mine, v.created_at,
      v.expires_at, v.accepted_at, v.closed_at, v.closed_by_me, v.unread_count, v.last_message_at
    from private.interactions_for(me) v
    join public.interactions i on i.id = v.interaction_id
    where v.kind = 'experience'
      and (v.status in ('pending', 'accepted') or v.closed_at > now() - interval '24 hours')
    order by v.status in ('pending', 'accepted') desc, v.created_at desc, v.interaction_id
    limit 100;
end;
$$;

revoke execute on function public.get_my_experiences() from public, anon, authenticated, service_role;
grant execute on function public.get_my_experiences() to authenticated;


-- 1. 20261218120000_refuse_requests_from_deleted_accounts.sql --------------------------------------

drop trigger gate_profile_edits on public.profiles;
drop function private.gate_profile_edits();

-- private.take_allowance, as in 20261217130000_connect_experiences_to_safety.sql.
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
  -- Experiences: the player's gate, shared with their other requests, and held until the end.
  perform pg_advisory_xact_lock_shared(
    hashtextextended('multifulgame player ' || take_allowance.player::text, 0)
  );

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

-- private.count_game_action, as in 20261210210000_limit_game_actions.sql.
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

-- private.take_ai_allowance, as in 20261216130000_add_ai_companion.sql.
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

-- private.lock_room, as in 20261214150000_restrict_suspended_players.sql.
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

-- public.create_invitation, as in 20261214150000_restrict_suspended_players.sql.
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

-- public.accept_invitation, as in 20261214140000_add_blocking_and_reports.sql.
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
  if not private.has_finished_profile(me) then
    raise exception 'profile_incomplete';
  end if;
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;

  select i.* into invitation
  from public.game_invitations i
  where i.invitation_token_hash = private.hash_invitation_token(invitation_token)
  for update;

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

-- public.report_player, as in 20261217130000_connect_experiences_to_safety.sql.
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

-- public.block_player, as in 20261214140000_add_blocking_and_reports.sql.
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
  perform private.lock_pair(me, target);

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

-- public.skip_player, as in 20261214130000_add_discovery_and_matching.sql.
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

-- public.request_tic_tac_toe_rematch, as in 20261216120000_add_tic_tac_toe.sql.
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

-- Nothing calls the gate now.
drop function private.enter_player_gate(uuid);

commit;
