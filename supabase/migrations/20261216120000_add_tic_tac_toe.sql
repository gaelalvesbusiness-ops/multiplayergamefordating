-- Tic-tac-toe (Jogo da Velha, Tres en raya) between two matched players.
--
-- A new kind of interaction, 'tic_tac_toe', as Step 4 planned for ("Adding a kind later"). One
-- player asks, the other accepts, and accepting opens a private room for the two, as the card game
-- does, with the first game in it. Rooms keep which game they're for: the new column
-- game_rooms.game is 'cards' for every room so far and for invitation links, and 'tic_tac_toe' only
-- for rooms opened this way. A card game can't start in a tic-tac-toe room, nor the other way round.
--
-- The database plays referee. The app sends only which square, and which move it thinks it is;
-- the board, whose turn it is, the winner, a draw and the winning line are all worked out here, in
-- one transaction that holds the room, so a modified app can't cheat and two moves at once can't
-- both land. A game is:
--
--   waiting    the room has opened; it starts once both players are in it
--   active     X moves first, then the players take turns
--   completed  someone made three in a row (winner_id, winning_line)
--   draw       the board filled up with no three in a row
--   abandoned  the room closed during the game: a player left, or the database closed it (the
--              match ended, a block, a suspension or an account being deleted)
--   cancelled  the room closed before the game started
--
-- After a game, either player can ask for a rematch; the next game starts once both have, in the
-- same room, with the symbols swapped so the other player starts. Leaving is closing the room
-- (close_room), as for the card game.
--
-- Everything else is the interaction system's: both players must be verified adults in good
-- standing with discovery on, in an active match, neither blocking the other; ending the match, a
-- block, a suspension or deleting an account closes the room, which ends the game. On top of that,
-- the switch 'tic_tac_toe' in private.feature_switches must be on to ask for a game, accept one or
-- start a rematch. It's off. A game already being played can finish if it's turned off.
--
-- Lock order, as everywhere: the player's request count, the two players, the room, then the game.
--
-- To undo this: drop the functions in the public schema created below (join_tic_tac_toe,
-- play_tic_tac_toe, request_tic_tac_toe_rematch, get_feature_availability); restore
-- request_interaction(), private.start_interaction() and private.interaction_lifetime() from
-- add_interactions.sql; drop the trigger close_room_with_interaction and create it again as in
-- add_interactions.sql; drop the triggers abandon_tic_tac_toe, announce_tic_tac_toe,
-- check_tic_tac_toe_room and keep_cards_in_card_rooms, and their functions; drop the tables
-- tic_tac_toe_moves and tic_tac_toe_games; delete the interactions of kind 'tic_tac_toe' (their
-- rooms go with them) and put back interactions_kind_known without it; drop the column
-- game_rooms.game; drop private.lock_tic_tac_toe(), private.tic_tac_toe_line(),
-- private.tic_tac_toe_winners() and private.feature_is_on(); delete the switch 'tic_tac_toe' and
-- put back feature_switches_name_known as in add_eligibility_checks.sql. Tic-tac-toe games are lost.


-- The switch ----------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (name in ('discovery', 'tic_tac_toe'));

-- Off. Turning it on is a decision for the project's owner, with discovery.
insert into private.feature_switches (name, enabled) values ('tic_tac_toe', false);

-- Whether a project-wide switch is on. One that isn't there is off.
create function private.feature_is_on(feature text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (select s.enabled from private.feature_switches s where s.name = feature_is_on.feature),
    false
  );
$$;

revoke execute on function private.feature_is_on(text) from public;


-- Rooms ---------------------------------------------------------------------------

-- Every room so far is for the card game. Players can read the column, so the app knows which
-- game to show.
alter table public.game_rooms
  add column game text not null default 'cards',
  add constraint game_rooms_game_known check (game in ('cards', 'tic_tac_toe')),
  -- Tic-tac-toe rooms come only from interactions, never from invitation links.
  add constraint game_rooms_tic_tac_toe_from_interaction check (
    game = 'cards' or interaction_id is not null
  );

grant select (game) on public.game_rooms to authenticated;


-- The board -----------------------------------------------------------------------

-- Squares are numbered 0 to 8, row by row from the top left. A board is nine characters, one per
-- square: '-' empty, 'x' or 'o'.

-- The first line of three of the same symbol on a board, or nothing.
create function private.tic_tac_toe_line(board text)
returns smallint[]
language sql
immutable
set search_path = ''
as $$
  select l.line
  from (
    values
      (1, array[0, 1, 2]::smallint[]), (2, array[3, 4, 5]::smallint[]),
      (3, array[6, 7, 8]::smallint[]), (4, array[0, 3, 6]::smallint[]),
      (5, array[1, 4, 7]::smallint[]), (6, array[2, 5, 8]::smallint[]),
      (7, array[0, 4, 8]::smallint[]), (8, array[2, 4, 6]::smallint[])
  ) as l (position, line)
  where substr(tic_tac_toe_line.board, l.line[1] + 1, 1) in ('x', 'o')
    and substr(tic_tac_toe_line.board, l.line[1] + 1, 1)
      = substr(tic_tac_toe_line.board, l.line[2] + 1, 1)
    and substr(tic_tac_toe_line.board, l.line[2] + 1, 1)
      = substr(tic_tac_toe_line.board, l.line[3] + 1, 1)
  order by l.position
  limit 1;
$$;

-- How many symbols have a line of three: never more than one in a real game.
create function private.tic_tac_toe_winners(board text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select count(distinct substr(tic_tac_toe_winners.board, l.line[1] + 1, 1))::integer
  from (
    values
      (array[0, 1, 2]), (array[3, 4, 5]), (array[6, 7, 8]), (array[0, 3, 6]),
      (array[1, 4, 7]), (array[2, 5, 8]), (array[0, 4, 8]), (array[2, 4, 6])
  ) as l (line)
  where substr(tic_tac_toe_winners.board, l.line[1] + 1, 1) in ('x', 'o')
    and substr(tic_tac_toe_winners.board, l.line[1] + 1, 1)
      = substr(tic_tac_toe_winners.board, l.line[2] + 1, 1)
    and substr(tic_tac_toe_winners.board, l.line[2] + 1, 1)
      = substr(tic_tac_toe_winners.board, l.line[3] + 1, 1);
$$;

revoke execute on function
  private.tic_tac_toe_line(text),
  private.tic_tac_toe_winners(text)
from public;


-- Tables --------------------------------------------------------------------------

create table public.tic_tac_toe_games (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.game_rooms (id) on delete cascade,
  -- 1 for the first game in a room, then one more for each rematch.
  round integer not null default 1,
  -- X moves first. The players swap symbols for each rematch.
  player_x_id uuid not null references public.profiles (id) on delete cascade,
  player_o_id uuid not null references public.profiles (id) on delete cascade,
  board text not null default '---------',
  move_count integer not null default 0,
  status text not null default 'waiting',
  -- Whether each player has come into the room, while it's waiting.
  x_joined boolean not null default false,
  o_joined boolean not null default false,
  -- Who made three in a row, and the three squares, in order.
  winner_id uuid,
  winning_line smallint[],
  -- Who left during the game. Empty when the database closed the room.
  ended_by uuid,
  -- Who wants another game, once it's over.
  x_wants_rematch boolean not null default false,
  o_wants_rematch boolean not null default false,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  updated_at timestamptz not null default now(),
  constraint tic_tac_toe_games_round_key unique (room_id, round),
  constraint tic_tac_toe_games_round_positive check (round >= 1),
  constraint tic_tac_toe_games_two_players check (player_x_id <> player_o_id),
  constraint tic_tac_toe_games_status_known check (
    status in ('waiting', 'active', 'completed', 'draw', 'abandoned', 'cancelled')
  ),
  constraint tic_tac_toe_games_board_valid check (board ~ '^[-xo]{9}$'),
  -- The moves so far are the squares taken, X first, then turn about.
  constraint tic_tac_toe_games_moves_match_board check (
    move_count = char_length(replace(board, '-', ''))
  ),
  constraint tic_tac_toe_games_turns_alternate check (
    char_length(replace(replace(board, '-', ''), 'o', ''))
      - char_length(replace(replace(board, '-', ''), 'x', '')) in (0, 1)
  ),
  -- A line of three ends the game at once, so only a completed game has one, and only one
  -- symbol ever does.
  constraint tic_tac_toe_games_line_means_completed check (
    (status = 'completed') = (private.tic_tac_toe_line(board) is not null)
  ),
  constraint tic_tac_toe_games_one_winner check (private.tic_tac_toe_winners(board) <= 1),
  constraint tic_tac_toe_games_winner_matches_line check (
    (status = 'completed') = (winner_id is not null)
    and (winning_line is null or winning_line = private.tic_tac_toe_line(board))
    and (winning_line is not null) = (winner_id is not null)
    and (
      winner_id is null
      or winner_id = case substr(board, winning_line[1] + 1, 1)
        when 'x' then player_x_id
        else player_o_id
      end
    )
  ),
  constraint tic_tac_toe_games_draw_is_full check (status <> 'draw' or move_count = 9),
  constraint tic_tac_toe_games_waiting_is_empty check (
    status not in ('waiting', 'cancelled') or move_count = 0
  ),
  constraint tic_tac_toe_games_started_when_both_in check (
    status in ('waiting', 'cancelled') or (x_joined and o_joined)
  ),
  constraint tic_tac_toe_games_ended_by_a_player check (
    ended_by is null or (ended_by in (player_x_id, player_o_id) and status in ('abandoned', 'cancelled'))
  ),
  constraint tic_tac_toe_games_rematch_when_over check (
    not (x_wants_rematch or o_wants_rematch) or status in ('completed', 'draw')
  ),
  constraint tic_tac_toe_games_times_match_status check (
    (status in ('waiting', 'cancelled')) = (started_at is null)
    and (status in ('completed', 'draw', 'abandoned', 'cancelled')) = (finished_at is not null)
  )
);

-- One game at a time in each room, however many rematches are asked for at once.
create unique index tic_tac_toe_games_one_open_per_room on public.tic_tac_toe_games (room_id)
  where status in ('waiting', 'active');
create index tic_tac_toe_games_player_x_idx on public.tic_tac_toe_games (player_x_id);
create index tic_tac_toe_games_player_o_idx on public.tic_tac_toe_games (player_o_id);

-- Each move, once: no square twice, no move number twice.
create table public.tic_tac_toe_moves (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.tic_tac_toe_games (id) on delete cascade,
  move_number integer not null,
  square smallint not null,
  player_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint tic_tac_toe_moves_number_key unique (game_id, move_number),
  constraint tic_tac_toe_moves_square_key unique (game_id, square),
  constraint tic_tac_toe_moves_number_valid check (move_number between 1 and 9),
  constraint tic_tac_toe_moves_square_valid check (square between 0 and 8)
);

create index tic_tac_toe_moves_player_idx on public.tic_tac_toe_moves (player_id);

-- Players can read their own games, which hold everything the app shows, and nothing else. They
-- change them only through the functions below. The moves are for checking and for moderators.
alter table public.tic_tac_toe_games enable row level security;
alter table public.tic_tac_toe_moves enable row level security;
revoke all on public.tic_tac_toe_games, public.tic_tac_toe_moves
  from public, anon, authenticated, service_role;
grant select on public.tic_tac_toe_games, public.tic_tac_toe_moves to service_role;

grant select (
  id, room_id, round, player_x_id, player_o_id, board, move_count, status, x_joined, o_joined,
  winner_id, winning_line, ended_by, x_wants_rematch, o_wants_rematch, created_at, started_at,
  finished_at, updated_at
) on public.tic_tac_toe_games to authenticated;

create policy "Players can view their own tic-tac-toe games"
  on public.tic_tac_toe_games for select
  to authenticated
  using ((select auth.uid()) in (player_x_id, player_o_id));


-- Keeping each game in its own rooms -------------------------------------------------

-- A tic-tac-toe game only in an open tic-tac-toe room, between its two players.
create function private.check_tic_tac_toe_room()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.game_rooms r
    where r.id = new.room_id
      and r.game = 'tic_tac_toe'
      and r.status = 'active'
      and least(new.player_x_id, new.player_o_id) = least(r.player_one_id, r.player_two_id)
      and greatest(new.player_x_id, new.player_o_id) = greatest(r.player_one_id, r.player_two_id)
  ) then
    raise exception 'room_not_found';
  end if;
  return new;
end;
$$;

-- And no card game in a tic-tac-toe room, whatever asks for one.
create function private.keep_cards_in_card_rooms()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.game_rooms r where r.id = new.room_id and r.game <> 'cards'
  ) then
    raise exception 'wrong_game';
  end if;
  return new;
end;
$$;

revoke execute on function
  private.check_tic_tac_toe_room(),
  private.keep_cards_in_card_rooms()
from public;

create trigger check_tic_tac_toe_room
  before insert on public.tic_tac_toe_games
  for each row execute function private.check_tic_tac_toe_room();

create trigger keep_cards_in_card_rooms
  before insert on public.game_sessions
  for each row execute function private.keep_cards_in_card_rooms();


-- Interactions --------------------------------------------------------------------

alter table public.interactions
  drop constraint interactions_kind_known,
  add constraint interactions_kind_known check (
    kind in ('conversation', 'social', 'game', 'tic_tac_toe')
  );

-- As in add_interactions.sql, plus tic-tac-toe: a game, so the request waits an hour.
create or replace function private.interaction_lifetime(kind text)
returns interval
language sql
immutable
set search_path = ''
as $$
  select case
    when interaction_lifetime.kind in ('game', 'tic_tac_toe') then interval '1 hour'
    else interval '24 hours'
  end;
$$;

-- As in add_interactions.sql, plus what's marked "Tic-tac-toe": its room, with the first game,
-- the player who asked as X. Accepting is refused while the switch is off.
create or replace function private.start_interaction(interaction public.interactions)
returns void
language plpgsql
set search_path = ''
as $$
declare
  room_id uuid;
begin
  -- Tic-tac-toe: only while it's switched on.
  if interaction.kind = 'tic_tac_toe' and not private.feature_is_on('tic_tac_toe') then
    raise exception 'feature_unavailable';
  end if;

  update public.interactions i
  set status = 'accepted', accepted_at = now()
  where i.id = interaction.id;

  if interaction.kind = 'game' then
    insert into public.game_rooms (player_one_id, player_two_id, interaction_id)
    values (interaction.requester_id, interaction.recipient_id, interaction.id);
  end if;

  -- Tic-tac-toe: the room and its first game, together.
  if interaction.kind = 'tic_tac_toe' then
    insert into public.game_rooms as r (player_one_id, player_two_id, interaction_id, game)
    values (interaction.requester_id, interaction.recipient_id, interaction.id, 'tic_tac_toe')
    returning r.id into room_id;

    insert into public.tic_tac_toe_games (room_id, player_x_id, player_o_id)
    values (room_id, interaction.requester_id, interaction.recipient_id);
  end if;
end;
$$;

-- As in add_interactions.sql, plus what's marked "Tic-tac-toe".
create or replace function public.request_interaction(match_id uuid, kind text)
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
  -- Tic-tac-toe: one more kind.
  if wanted is null or wanted not in ('conversation', 'social', 'game', 'tic_tac_toe') then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;
  -- Tic-tac-toe: only while it's switched on.
  if wanted = 'tic_tac_toe' and not private.feature_is_on('tic_tac_toe') then
    raise exception 'feature_unavailable';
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

-- Ending a tic-tac-toe interaction closes its room too, as for the card game.
drop trigger close_room_with_interaction on public.interactions;

create trigger close_room_with_interaction
  after update of status on public.interactions
  for each row
  when (
    new.kind in ('game', 'tic_tac_toe') and old.status = 'accepted' and new.status = 'ended'
  )
  execute function private.close_room_with_interaction();


-- Helpers for the functions below ---------------------------------------------------

-- Every change to a game goes through this. It checks the player, then takes the room as every
-- card game move does (private.lock_room: not suspended or banned, the room open, the other player
-- not suspended either, and the move counted against the player's limit), then the game.
create function private.lock_tic_tac_toe(game_id uuid, player uuid)
returns public.tic_tac_toe_games
language plpgsql
set search_path = ''
as $$
declare
  room_id uuid;
  game public.tic_tac_toe_games;
begin
  if private.is_restricted(lock_tic_tac_toe.player) then
    raise exception 'account_restricted';
  end if;

  select g.room_id into room_id
  from public.tic_tac_toe_games g
  where g.id = lock_tic_tac_toe.game_id
    and lock_tic_tac_toe.player in (g.player_x_id, g.player_o_id);

  if not found then
    raise exception 'game_not_found';
  end if;

  perform private.lock_room(room_id, lock_tic_tac_toe.player);

  select g.* into game
  from public.tic_tac_toe_games g
  where g.id = lock_tic_tac_toe.game_id
  for update;

  -- A block closes the room, so this is only a second line of defence.
  if private.blocked_between(game.player_x_id, game.player_o_id) then
    raise exception 'room_closed';
  end if;

  return game;
end;
$$;

revoke execute on function private.lock_tic_tac_toe(uuid, uuid) from public;


-- Functions players can call --------------------------------------------------------
--
-- Each takes the player from auth.uid(), changes only a game they play in, and raises short codes
-- that the app turns into messages. Another player's game is reported as missing.

-- Says the player has come into the room. The game starts once both have. Coming in again, or
-- after it has started, changes nothing.
create function public.join_tic_tac_toe(game_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.tic_tac_toe_games;
  x_in boolean;
  o_in boolean;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if join_tic_tac_toe.game_id is null then
    raise exception 'game_not_found';
  end if;

  game := private.lock_tic_tac_toe(join_tic_tac_toe.game_id, me);
  if game.status <> 'waiting' then
    return;
  end if;

  x_in := game.x_joined or me = game.player_x_id;
  o_in := game.o_joined or me = game.player_o_id;

  update public.tic_tac_toe_games g
  set x_joined = x_in,
      o_joined = o_in,
      status = case when x_in and o_in then 'active' else 'waiting' end,
      started_at = case when x_in and o_in then now() end,
      updated_at = now()
  where g.id = game.id;
end;
$$;

-- Plays a square, 0 to 8. `move_number` is the move the app thinks it's making, one more than the
-- moves so far: a move made on an out-of-date board is refused, and the same move sent again after
-- a lost reply changes nothing. Everything else comes from the game itself: whose turn it is, the
-- symbol, and whether the move wins or draws.
create function public.play_tic_tac_toe(game_id uuid, square integer, move_number integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.tic_tac_toe_games;
  symbol text;
  next_board text;
  line smallint[];
  moves integer;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if play_tic_tac_toe.game_id is null then
    raise exception 'game_not_found';
  end if;
  if play_tic_tac_toe.square is null or play_tic_tac_toe.square not between 0 and 8
    or play_tic_tac_toe.move_number is null or play_tic_tac_toe.move_number not between 1 and 9
  then
    raise exception 'invalid_move';
  end if;

  game := private.lock_tic_tac_toe(play_tic_tac_toe.game_id, me);

  -- The same move again, after a lost reply.
  if exists (
    select 1 from public.tic_tac_toe_moves m
    where m.game_id = game.id
      and m.move_number = play_tic_tac_toe.move_number
      and m.square = play_tic_tac_toe.square
      and m.player_id = me
  ) then
    return;
  end if;

  if game.status = 'waiting' then
    raise exception 'game_not_started';
  end if;
  if game.status <> 'active' then
    raise exception 'game_over';
  end if;
  if play_tic_tac_toe.move_number <> game.move_count + 1 then
    raise exception 'move_out_of_date';
  end if;

  symbol := case when game.move_count % 2 = 0 then 'x' else 'o' end;
  if me <> (case symbol when 'x' then game.player_x_id else game.player_o_id end) then
    raise exception 'not_your_turn';
  end if;
  if substr(game.board, play_tic_tac_toe.square + 1, 1) <> '-' then
    raise exception 'square_taken';
  end if;

  next_board := overlay(game.board placing symbol from play_tic_tac_toe.square + 1 for 1);
  line := private.tic_tac_toe_line(next_board);
  moves := game.move_count + 1;

  insert into public.tic_tac_toe_moves (game_id, move_number, square, player_id)
  values (game.id, moves, play_tic_tac_toe.square, me);

  update public.tic_tac_toe_games g
  set board = next_board,
      move_count = moves,
      status = case
        when line is not null then 'completed'
        when moves = 9 then 'draw'
        else 'active'
      end,
      winner_id = case when line is not null then me end,
      winning_line = line,
      finished_at = case when line is not null or moves = 9 then now() end,
      updated_at = now()
  where g.id = game.id;
end;
$$;

-- Asks for another game, once this one is over, or takes the request back (`wanted` false). The
-- next game starts as soon as both have asked, with the symbols swapped. Asking again, or after
-- the next game has started, changes nothing.
create function public.request_tic_tac_toe_rematch(game_id uuid, wanted boolean default true)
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

-- What this player can use now: each feature, and whether it's available to them. The app shows
-- only what is, so nothing is offered that would be refused. A switch that is off, or a player
-- who can't meet players, makes a feature unavailable; neither says which.
create function public.get_feature_availability()
returns table (feature text, available boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  return query
    select 'tic_tac_toe'::text, private.feature_is_on('tic_tac_toe') and private.can_meet_players(me);
end;
$$;

revoke execute on function
  public.join_tic_tac_toe(uuid),
  public.play_tic_tac_toe(uuid, integer, integer),
  public.request_tic_tac_toe_rematch(uuid, boolean),
  public.get_feature_availability()
from public, anon, authenticated, service_role;

grant execute on function
  public.join_tic_tac_toe(uuid),
  public.play_tic_tac_toe(uuid, integer, integer),
  public.request_tic_tac_toe_rematch(uuid, boolean),
  public.get_feature_availability()
to authenticated;


-- When a room closes ------------------------------------------------------------------

-- Ends the room's game, for any reason the room closes. A player leaving is kept, so the other
-- player's app can say they left; the database closing it isn't, so nobody learns why.
create function private.abandon_tic_tac_toe()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.tic_tac_toe_games g
  set status = case when g.status = 'waiting' then 'cancelled' else 'abandoned' end,
      ended_by = case when auth.uid() in (g.player_x_id, g.player_o_id) then auth.uid() end,
      finished_at = now(),
      updated_at = now()
  where g.room_id = new.id and g.status in ('waiting', 'active');

  -- A rematch can't be asked for once the room has closed.
  update public.tic_tac_toe_games g
  set x_wants_rematch = false, o_wants_rematch = false, updated_at = now()
  where g.room_id = new.id and (g.x_wants_rematch or g.o_wants_rematch);
  return null;
end;
$$;

create trigger abandon_tic_tac_toe
  after update of status on public.game_rooms
  for each row when (old.status = 'active' and new.status = 'closed' and new.game = 'tic_tac_toe')
  execute function private.abandon_tic_tac_toe();


-- Live updates ------------------------------------------------------------------------

-- As for the card game: an empty message on the room's private channel, 'room:<id>', which only
-- its two players can join while it's open. The event, 'changed', tells the app to read the game
-- again. No move, board or player is ever sent.
create function private.announce_tic_tac_toe()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'room:' || new.room_id::text, true);
  return null;
end;
$$;

create trigger announce_tic_tac_toe
  after insert or update on public.tic_tac_toe_games
  for each row execute function private.announce_tic_tac_toe();

revoke execute on function
  private.abandon_tic_tac_toe(),
  private.announce_tic_tac_toe()
from public;
