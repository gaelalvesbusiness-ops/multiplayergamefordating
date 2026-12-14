-- Keeps interactions within the existing safety rules, and decides how long they're kept.
--
--   * When a match ends, for any reason (removed, a block, or moderation), every request in it
--     is cancelled and every interaction ends, for both players. A game's room closes too.
--   * When a suspension or ban is recorded, every request and interaction the player has is
--     closed the same way, as their rooms already are (restrict_suspended_players.sql). Matches
--     come back when it's lifted, but interactions don't: they have to be asked for again.
--   * Reports can be made from a conversation. The report keeps which interaction it came from,
--     so a moderator can read the predefined messages, which are never free text.
--   * The nightly clean-up deletes requests that were never taken up, and old messages, but
--     keeps everything between two players while one has an open report about the other.
--
-- Deleting an account takes its interactions and messages with it, through the match and the
-- profile, and the other player's app is told. delete_account() now locks the player's profile
-- before anything else, as recording a suspension does, so it never waits for a request that's
-- waiting for it.
--
-- This changes three existing functions: report_player(), private.delete_old_records() and
-- delete_account(). Each is as before, plus what's marked "Interactions".
--
-- To undo this: drop the triggers close_interactions_with_match on public.matches and
-- close_interactions_on_restriction on public.moderation_actions, and their functions; drop
-- private.under_report(uuid, uuid); restore report_player() and private.delete_old_records()
-- from add_blocking_and_reports.sql, and delete_account() from delete_accounts.sql; drop the column player_reports.interaction_id and put back
-- player_reports_context_known without 'conversation' (after deleting or changing any report
-- made from a conversation).


-- When a match ends ---------------------------------------------------------------

-- Requests that had run out are marked expired; the rest are cancelled. Why is kept, but never
-- shown: nobody learns they were blocked.
create function private.close_interactions_with_match()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Rooms before interactions, the order in which leaving a room (close_room) takes them, so
  -- the two never wait for each other.
  perform 1 from public.game_rooms r
  join public.interactions i on i.id = r.interaction_id
  where i.match_id = new.id and r.status = 'active'
  order by r.id
  for update of r;

  update public.interactions i
  set status = case
        when i.status = 'pending' and i.expires_at <= now() then 'expired'
        when i.status = 'pending' then 'cancelled'
        else 'ended'
      end,
      closed_at = case
        when i.status = 'pending' and i.expires_at <= now() then i.expires_at
        else now()
      end,
      closed_reason = new.end_reason
  where i.match_id = new.id and i.status in ('pending', 'accepted');
  return null;
end;
$$;

revoke execute on function private.close_interactions_with_match() from public;

create trigger close_interactions_with_match
  after update of status on public.matches
  for each row
  when (old.status = 'active' and new.status = 'ended')
  execute function private.close_interactions_with_match();


-- When a suspension or ban is recorded or changed ------------------------------------

-- Runs after private.apply_restriction(), which refuses one that would start later, waits for
-- requests being made for the player (private.lock_players), and closes the player's rooms,
-- which ends their game interactions.
create function private.close_interactions_on_restriction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- Nothing to close unless it's in force now: just recorded, or changed so that it's in force
  -- again.
  if new.lifted_at is not null
    or new.starts_at > clock_timestamp()
    or (new.ends_at is not null and new.ends_at <= clock_timestamp())
  then
    return null;
  end if;

  update public.interactions i
  set status = case
        when i.status = 'pending' and i.expires_at <= now() then 'expired'
        when i.status = 'pending' then 'cancelled'
        else 'ended'
      end,
      closed_at = case
        when i.status = 'pending' and i.expires_at <= now() then i.expires_at
        else now()
      end,
      closed_reason = 'restricted'
  where new.user_id in (i.requester_id, i.recipient_id)
    and i.status in ('pending', 'accepted');
  return null;
end;
$$;

revoke execute on function private.close_interactions_on_restriction() from public;

create trigger close_interactions_on_restriction
  after insert or update on public.moderation_actions
  for each row execute function private.close_interactions_on_restriction();


-- When an account is deleted ------------------------------------------------------------

-- As in delete_accounts.sql, plus the line marked "Interactions".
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

revoke execute on function public.delete_account() from public, anon, authenticated;
grant execute on function public.delete_account() to authenticated;


-- Reports ------------------------------------------------------------------------

-- The conversation a report was made from, if it was. Cleared if the interaction is deleted
-- with an account; the report itself is kept, as before.
alter table public.player_reports
  add column interaction_id uuid references public.interactions (id) on delete set null,
  drop constraint player_reports_context_known,
  add constraint player_reports_context_known check (
    context in ('discovery', 'match', 'profile', 'conversation')
  );

create index player_reports_interaction_idx on public.player_reports (interaction_id)
  where interaction_id is not null;

-- As in add_blocking_and_reports.sql, plus what's marked "Interactions".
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
      'underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety'
    )
    or report_player.context is null
    -- Interactions: 'conversation' too.
    or report_player.context not in ('discovery', 'match', 'profile', 'conversation')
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


-- Clean-up --------------------------------------------------------------------------

-- Whether either of two players has a report about the other that a moderator hasn't closed.
create function private.under_report(one uuid, other uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.player_reports r
    where r.status in ('open', 'reviewing')
      and (
        (r.reporter_id = under_report.one and r.reported_id = under_report.other)
        or (r.reporter_id = under_report.other and r.reported_id = under_report.one)
      )
  );
$$;

revoke execute on function private.under_report(uuid, uuid) from public;

-- As in add_blocking_and_reports.sql, plus what's marked "Interactions":
--
--   * requests that were declined, cancelled or expired, 30 days after;
--   * interactions that ended, with their messages, a year after;
--   * messages more than a year old, in any interaction;
--   * everything in a match that ended, 30 days after;
--   * but nothing between two players while either has an open report about the other, and
--     no game interaction until its room has been closed for 30 days, as with invitations.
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

  -- Interactions: messages more than a year old.
  delete from public.interaction_messages msg
  using public.interactions i
  where i.id = msg.interaction_id
    and msg.created_at < now() - interval '1 year'
    and not private.under_report(i.requester_id, i.recipient_id);
end;
$$;
