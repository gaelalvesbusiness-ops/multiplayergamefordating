-- Reports from the 18+ area, and how long its records are kept.
--
--   * Two more reasons to report a player: 'unwanted_interaction' (asked again and again, or kept
--     on after being told no) and 'consent_violation' (went on after the other withdrew, or
--     pressed for consent). The rest stay: 'underage' is "seems to be under 18".
--   * Reports can be made from an experience. The report keeps which experience it came from, so
--     a moderator can read its predefined messages and both consent records, never free text.
--     As before, the reported player is never told who reported them, or that they were.
--   * A report that a player seems under 18, from someone they matched with, pauses that player's
--     access to the area at once: every experience they're in closes, and they need a new age
--     check, newer than the report, to come back (add_themed_experiences.sql). It closes when a
--     moderator closes the report, too. Nothing else changes for them until a moderator decides.
--   * The nightly clean-up deletes experiences that took place 90 days after they end, with their
--     messages and consents. Invitations that never started (declined, withdrawn or expired) go
--     after 30 days, as every request does, and so does everything in a match that ended 30 days
--     ago (connect_interactions_to_safety.sql). Everything between two players is kept while one
--     has an open report about the other, as before.
--   * Deleting an account at the same moment as one of the player's own requests, from another
--     device, can no longer leave each waiting for the other: the request finishes first, or
--     fails once the account has gone.
--
-- This changes four existing functions: report_player(), private.delete_old_records(),
-- private.take_allowance() and delete_account(). Each is as before, plus what's marked
-- "Experiences".
--
-- To undo this: drop the trigger pause_area_on_underage_report and its function; restore
-- report_player() and delete_account() from connect_interactions_to_safety.sql,
-- private.take_allowance() from add_interactions.sql and private.delete_old_records() from
-- keep_step_5_records_for_a_while.sql; put back player_reports_reason_known and
-- player_reports_context_known as before (after deleting or changing any report that uses the
-- new reasons or the context 'experience').


-- Reports ------------------------------------------------------------------------

alter table public.player_reports
  drop constraint player_reports_reason_known,
  add constraint player_reports_reason_known check (
    reason in (
      'underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety',
      'unwanted_interaction', 'consent_violation'
    )
  ),
  drop constraint player_reports_context_known,
  add constraint player_reports_context_known check (
    context in ('discovery', 'match', 'profile', 'conversation', 'experience')
  );

-- The moderators' queue for the area: reports made there, and those about a player seeming under
-- 18, first.
create index player_reports_underage_idx on public.player_reports (reported_id, created_at)
  where reason = 'underage' and status in ('open', 'reviewing');

-- As in connect_interactions_to_safety.sql, plus what's marked "Experiences".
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


-- A player who seems under 18 ---------------------------------------------------------

-- A report that a player seems under 18, from someone they matched with, closes every experience
-- the player is in at once, as the database: the other players see only that it ended. Their
-- access to the area is paused by the report itself (private.area_check_until()).
create function private.pause_area_on_underage_report()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.matches m
    where m.player_one_id = least(new.reporter_id, new.reported_id)
      and m.player_two_id = greatest(new.reporter_id, new.reported_id)
  ) then
    -- The player, as a suspension does: a request or an acceptance of theirs under way finishes
    -- first and is closed below; one that comes later waits, then finds them paused.
    perform 1 from public.profiles p where p.id = new.reported_id for update;
    perform private.close_open_experiences(new.reported_id, null, 'unavailable');
  end if;
  return null;
end;
$$;

revoke execute on function private.pause_area_on_underage_report() from public;

create trigger pause_area_on_underage_report
  after insert on public.player_reports
  for each row
  when (new.reason = 'underage' and new.reporter_id is not null and new.reported_id is not null)
  execute function private.pause_area_on_underage_report();


-- Clean-up --------------------------------------------------------------------------

-- As in keep_step_5_records_for_a_while.sql, plus what's marked "Experiences".
create or replace function private.delete_old_records()
returns void
language plpgsql
set search_path = ''
as $$
declare
  cutoff timestamptz := now() - interval '30 days';
begin
  -- An accepted invitation's room and games go with it, so it has to wait for
  -- the room to close. If the room has gone already, its friend deleted their account.
  delete from public.game_invitations i
  where case i.status
      when 'pending' then i.expires_at
      when 'declined' then i.declined_at
      when 'cancelled' then i.cancelled_at
      else i.accepted_at
    end < cutoff
    and not exists (
      select 1 from public.game_rooms r
      where r.invitation_id = i.id
        and (r.status = 'active' or r.closed_at >= cutoff)
    );

  delete from public.game_sessions s
  where s.status in ('completed', 'abandoned')
    and s.finished_at < cutoff
    and exists (
      select 1 from public.game_sessions newer
      where newer.room_id = s.room_id and newer.created_at > s.created_at
    );

  -- These only matter on the day itself.
  delete from private.game_action_counts c
  where c.day < (now() at time zone 'utc')::date;

  delete from private.request_counts c
  where c.day < (now() at time zone 'utc')::date;

  delete from public.discovery_actions a
  where a.action = 'skip' and a.created_at < cutoff;

  delete from public.discovery_actions a
  where a.action = 'like'
    and a.created_at < now() - interval '180 days'
    and not exists (
      select 1 from public.matches m
      where m.player_one_id = least(a.player_id, a.target_id)
        and m.player_two_id = greatest(a.player_id, a.target_id)
    );

  delete from public.player_reports r
  where r.status in ('actioned', 'dismissed')
    and r.reviewed_at < now() - interval '2 years';

  -- Interactions: requests nobody answered in time.
  update public.interactions i
  set status = 'expired', closed_at = i.expires_at
  where i.status = 'pending' and i.expires_at <= now();

  -- Experiences that took place: 90 days after they end, with their messages and consents,
  -- unless either player has an open report about the other. Those that never started go with
  -- the other requests, below, after 30 days.
  delete from public.interactions i
  where i.kind = 'experience'
    and i.status in ('declined', 'cancelled', 'expired', 'ended')
    and i.closed_at < now() - interval '90 days'
    and not private.under_report(i.requester_id, i.recipient_id);

  -- Interactions: a game's room, and its games, go with it.
  delete from public.interactions i
  where (
      (i.status in ('declined', 'cancelled', 'expired') and i.closed_at < cutoff)
      or (i.status = 'ended' and i.closed_at < now() - interval '1 year')
      or exists (
        select 1 from public.matches m
        where m.id = i.match_id and m.status = 'ended' and m.ended_at < cutoff
      )
    )
    and not private.under_report(i.requester_id, i.recipient_id)
    and not exists (
      select 1 from public.game_rooms r
      where r.interaction_id = i.id
        and (r.status = 'active' or r.closed_at >= cutoff)
    );

  -- Tic-tac-toe: earlier games in a room that's still open, 30 days after they finish, as for the
  -- card game. The rest go with their room. Their moves go with them.
  delete from public.tic_tac_toe_games g
  where g.status in ('completed', 'draw', 'abandoned', 'cancelled')
    and g.finished_at < cutoff
    and exists (
      select 1 from public.tic_tac_toe_games newer
      where newer.room_id = g.room_id and newer.round > g.round
    );

  -- AI companion: conversations nobody has added to for a year, with their messages.
  delete from public.ai_conversations c
  where c.last_message_at < now() - interval '1 year';

  -- AI companion: the records of each request (no text, only usage and cost), after 90 days.
  delete from private.ai_requests r
  where r.status <> 'reserved' and r.created_at < now() - interval '90 days';

  -- AI companion: counts only matter on the day itself.
  delete from private.ai_usage_counts c
  where c.day < (now() at time zone 'utc')::date;

  -- AI companion: what the whole app spent each day, without saying on whom, for 400 days.
  delete from private.ai_spend s
  where s.day < (now() at time zone 'utc')::date - 400;

  -- AI companion: reports a moderator has closed, two years after, as for reports about players.
  delete from public.ai_message_reports r
  where r.status in ('actioned', 'dismissed')
    and r.reviewed_at < now() - interval '2 years';

  -- Interactions: messages more than a year old.
  delete from public.interaction_messages msg
  using public.interactions i
  where i.id = msg.interaction_id
    and msg.created_at < now() - interval '1 year'
    and not private.under_report(i.requester_id, i.recipient_id);
end;
$$;


-- Deleting an account at the moment of a request --------------------------------------------

-- A player's request counts itself first (private.take_allowance), then locks the two players
-- (private.lock_players). Deleting an account locked the profile first, then, by cascade, the
-- player's counts: a request of theirs from another device, counted but not yet at the players,
-- could each wait for the other until the database stopped one (found by the Step 6 tests; it
-- was there since connect_interactions_to_safety.sql). Now every request holds a gate for its
-- player, shared, from the moment it counts itself, and deleting the account takes that gate
-- for itself before anything else: a request that has counted finishes first, and one that
-- comes later waits until the account has gone, and then fails.

-- As in add_interactions.sql, plus what's marked "Experiences".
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

-- As in connect_interactions_to_safety.sql, plus what's marked "Experiences".
create or replace function public.delete_account()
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

  -- Experiences: the player's gate (private.take_allowance), before anything else. Their
  -- requests that have counted themselves finish first; later ones wait until the account
  -- has gone.
  perform pg_advisory_xact_lock(hashtextextended('multifulgame player ' || me::text, 0));

  -- Interactions: the profile first, as private.apply_restriction() does. Requests being made
  -- for the player (private.lock_players) finish first, or wait until the account has gone;
  -- either way, nobody waits for the other while holding what the other needs.
  perform 1 from public.profiles p where p.id = me for update;

  -- Closing their rooms lets their friends' apps know.
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.status = 'active' and me in (r.player_one_id, r.player_two_id);

  delete from auth.users u where u.id = me;
end;
$$;
