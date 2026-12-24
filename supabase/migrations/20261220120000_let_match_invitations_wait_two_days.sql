-- Invitations between matched players to talk or to swap gestures wait 48 hours for an answer,
-- instead of 24.
--
-- The client asked for this on 17 December 2026: the other player may not open the app on the
-- same day, and miss the invitation. Only how long a new request waits changes:
--
--   * 'conversation' and 'social' requests wait 48 hours. They waited 24.
--   * 'game' and 'tic_tac_toe' requests still wait 1 hour. A game is for playing now.
--   * Nothing else changes. Invitation links still last 24 hours (public.game_invitations). 18+
--     experience invitations still wait private.experience_settings.request_minutes. The limits
--     are the same: 10 requests a day in a match, and an hour's wait after a "not now".
--
-- Requests already waiting keep the time they were given. The app shows each request's own
-- expiry time, so no text changes.
--
-- To undo this: put back private.interaction_lifetime() as in add_tic_tac_toe.sql.

-- As in add_tic_tac_toe.sql, with 48 hours instead of 24.
create or replace function private.interaction_lifetime(kind text)
returns interval
language sql
immutable
set search_path = ''
as $$
  select case
    when interaction_lifetime.kind in ('game', 'tic_tac_toe') then interval '1 hour'
    else interval '48 hours'
  end;
$$;
