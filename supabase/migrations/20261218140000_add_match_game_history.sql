-- The games two matched players have finished together, for their match's page.
--
--   * get_match_game_history(match_id): the newest 20 finished games between the player asking
--     and their match, whichever way the room began (a game request in the match, or an
--     invitation link): Tic-tac-toe, with who won or a draw, and the card game, played to the end
--     or left. Only games that started are listed. A room's records are deleted 30 days after it
--     closes (delete_old_records.sql), so that's as far back as it goes.
--   * Only in an active match, with neither player blocking the other and both able to meet
--     players, as every request in a match. It counts towards the same allowance as reading a
--     conversation. Nothing is stored for it: it reads the games' own records.
--
-- Nothing else changes. The computer game still keeps nothing (it runs on the device).
--
-- To undo this: drop function public.get_match_game_history(uuid).

create function public.get_match_game_history(match_id uuid)
returns table (
  game text,
  room_id uuid,
  round integer,
  result text,
  started_at timestamptz,
  finished_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_match public.matches;
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  select m.* into found_match
  from public.matches m
  where m.id = get_match_game_history.match_id
    and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;
  partner := case
    when found_match.player_one_id = me then found_match.player_two_id
    else found_match.player_one_id
  end;
  perform private.require_open_match(me, partner, found_match.id);
  perform private.take_allowance(me, 'conversation');

  -- result: 'won', 'lost' or 'draw' for Tic-tac-toe; 'completed' for a card game played to the
  -- end; 'ended' for a game a player left, or that the room's closing ended.
  return query
    select h.game, h.room_id, h.round, h.result, h.started_at, h.finished_at
    from (
      select 'tic_tac_toe'::text as game, g.room_id, g.round,
        case
          when g.status = 'draw' then 'draw'
          when g.status = 'completed' and g.winner_id = me then 'won'
          when g.status = 'completed' then 'lost'
          else 'ended'
        end as result,
        g.started_at, g.finished_at
      from public.tic_tac_toe_games g
      join public.game_rooms r on r.id = g.room_id
      where me in (r.player_one_id, r.player_two_id)
        and partner in (r.player_one_id, r.player_two_id)
        and g.status in ('completed', 'draw', 'abandoned')
        and g.started_at is not null
      union all
      select 'cards'::text, s.room_id, null::integer,
        case when s.status = 'completed' then 'completed' else 'ended' end,
        s.started_at, s.finished_at
      from public.game_sessions s
      join public.game_rooms r on r.id = s.room_id
      where me in (r.player_one_id, r.player_two_id)
        and partner in (r.player_one_id, r.player_two_id)
        and s.status in ('completed', 'abandoned')
        and s.started_at is not null
    ) h
    order by h.finished_at desc, h.room_id, h.round desc nulls last
    limit 20;
end;
$$;

-- Only for players: the secret key has no use for it, since it answers for the player asking.
revoke execute on function public.get_match_game_history(uuid)
from public, anon, authenticated, service_role;
grant execute on function public.get_match_game_history(uuid) to authenticated;
