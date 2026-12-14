-- How long tic-tac-toe games and the AI companion's records are kept. Provisional, like every
-- retention period so far, until the legal and privacy decisions are made.
--
-- private.delete_old_records() runs every night (delete_old_records.sql). It's as in
-- connect_interactions_to_safety.sql, plus:
--
--   * tic-tac-toe: earlier games in a room that's still open, 30 days after they finish, as for
--     the card game; the rest go with their room, which goes with its interaction;
--   * AI conversations nobody has added to for a year, with their messages;
--   * the record of each AI request (usage and cost, never text) after 90 days, and the day's
--     counts the next day;
--   * what the whole app spent on the companion each day, which says nothing about anyone, after
--     400 days;
--   * reports about the companion's replies, two years after a moderator closes them.
--
-- Deleting an account deletes its conversations, messages, requests, counts and reports with the
-- profile, and its rooms with tic-tac-toe games and moves, as before. The day's total spending
-- stays, since it says nothing about anyone.
--
-- To undo this: restore private.delete_old_records() from connect_interactions_to_safety.sql.

-- As in connect_interactions_to_safety.sql, plus what's marked "Tic-tac-toe" and "AI companion".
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
