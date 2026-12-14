-- The card game: two players in a room take turns drawing from a shared deck.
--
-- Each time they play is a session, with one of these statuses:
--
--   waiting    The players are getting ready. It starts once they both are.
--   active     They're taking turns: one draws a card and completes it, then the other.
--   completed  One of them finished the game, or they played every card.
--   abandoned  They restarted partway through, or the room closed.
--
-- As with rooms, players can only read. Every change goes through the functions
-- below, which check who is asking and what the game is up to.


-- Tables ---------------------------------------------------------------------

-- The deck. Sessions refer to cards by id, so never change an id. To retire a
-- card, make it inactive.
create table public.game_cards (
  id text primary key,
  category text not null,
  body text not null,
  is_active boolean not null default true,
  constraint game_cards_category_known check (category in ('question', 'challenge')),
  constraint game_cards_body_length check (char_length(body) between 1 and 200)
);

-- Lets a session prove that its players are the ones in its room.
alter table public.game_rooms
  add constraint game_rooms_players_key unique (id, player_one_id, player_two_id);

create table public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null,
  player_one_id uuid not null,
  player_two_id uuid not null,
  status text not null default 'waiting',
  player_one_ready boolean not null default false,
  player_two_ready boolean not null default false,
  -- Whose turn it is.
  current_player_id uuid,
  -- The card they've drawn, until they complete it.
  current_card_id text references public.game_cards (id),
  -- Every card so far, in order.
  drawn_card_ids text[] not null default '{}',
  completed_turns integer not null default 0,
  -- How many cards there were to play when the game started.
  deck_size integer,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  constraint game_sessions_room_fkey foreign key (room_id, player_one_id, player_two_id)
    references public.game_rooms (id, player_one_id, player_two_id) on delete cascade,
  constraint game_sessions_status_known check (
    status in ('waiting', 'active', 'completed', 'abandoned')
  ),
  constraint game_sessions_starts_when_ready check (
    status <> 'active' or (player_one_ready and player_two_ready)
  ),
  constraint game_sessions_turn_matches_status check (
    (status = 'active') = (current_player_id is not null)
  ),
  constraint game_sessions_turn_is_a_players check (
    current_player_id in (player_one_id, player_two_id)
  ),
  constraint game_sessions_card_matches_status check (
    current_card_id is null or status = 'active'
  ),
  constraint game_sessions_card_is_last_drawn check (
    current_card_id is null or current_card_id = drawn_card_ids[cardinality(drawn_card_ids)]
  ),
  -- Every card drawn was completed, except perhaps the last.
  constraint game_sessions_turns_match_cards check (
    cardinality(drawn_card_ids) - completed_turns in (0, 1)
  ),
  constraint game_sessions_times_match_status check (
    (status <> 'waiting' or started_at is null)
    and (status not in ('active', 'completed') or started_at is not null)
    and (status in ('completed', 'abandoned')) = (finished_at is not null)
  )
);

-- Only one game at a time in each room.
create unique index game_sessions_one_per_room on public.game_sessions (room_id)
  where status in ('waiting', 'active');
create index game_sessions_room_idx on public.game_sessions (room_id, created_at desc);
create index game_sessions_current_card_idx on public.game_sessions (current_card_id);


-- Access ---------------------------------------------------------------------

alter table public.game_cards enable row level security;
alter table public.game_sessions enable row level security;

revoke all on public.game_cards, public.game_sessions from public, anon, authenticated;

grant select (id, category, body) on public.game_cards to authenticated;
grant select (
  id, room_id, status, player_one_ready, player_two_ready, current_player_id,
  current_card_id, completed_turns, deck_size, created_at, started_at
) on public.game_sessions to authenticated;

create policy "Players can view their own games"
  on public.game_sessions for select
  to authenticated
  using ((select auth.uid()) in (player_one_id, player_two_id));

-- The policy above still applies to the games looked up here, so a player only
-- sees cards from their own. The rest of the deck stays a surprise.
create policy "Players can view the card in play"
  on public.game_cards for select
  to authenticated
  using (
    exists (select 1 from public.game_sessions s where s.current_card_id = game_cards.id)
  );


-- Helpers for the functions below. The private schema isn't part of the API. ---

-- Everything that changes a game locks its room first. If both players do
-- something at once, the second request waits and then sees what the first did.
create function private.lock_room(room_id uuid, player uuid)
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

  return room;
end;
$$;

create function private.lock_game(session_id uuid, player uuid)
returns public.game_sessions
language plpgsql
set search_path = ''
as $$
declare
  game public.game_sessions;
begin
  select s.* into game
  from public.game_sessions s
  where s.id = lock_game.session_id
    and lock_game.player in (s.player_one_id, s.player_two_id);

  if not found then
    raise exception 'game_not_found';
  end if;

  perform private.lock_room(game.room_id, lock_game.player);

  -- Read it again, in case it changed while waiting for the lock.
  select s.* into game from public.game_sessions s where s.id = lock_game.session_id;
  return game;
end;
$$;

-- Stops unless this is the player's turn. They say which turn they think it is,
-- so a repeated or delayed request can't act on a later one.
create function private.require_turn(game public.game_sessions, player uuid, turn integer)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if game.status <> 'active' then
    raise exception 'game_not_active';
  end if;
  if game.current_player_id <> player then
    raise exception 'not_your_turn';
  end if;
  if turn is distinct from game.completed_turns + 1 then
    raise exception 'turn_over';
  end if;
end;
$$;

-- Cards that haven't come up yet in a game.
create function private.cards_left(game public.game_sessions)
returns setof text
language sql
stable
set search_path = ''
as $$
  select c.id from public.game_cards c
  where c.is_active and c.id <> all (game.drawn_card_ids);
$$;

-- Marks a player as ready, or not, for the next game. It starts once both are.
create function private.mark_ready(room public.game_rooms, player uuid, ready boolean)
returns void
language plpgsql
set search_path = ''
as $$
declare
  game public.game_sessions;
begin
  select s.* into game
  from public.game_sessions s
  where s.room_id = room.id and s.status in ('waiting', 'active');

  if not found then
    insert into public.game_sessions as s (room_id, player_one_id, player_two_id)
    values (room.id, room.player_one_id, room.player_two_id)
    returning s.* into game;
  elsif game.status = 'active' then
    -- It has started already.
    return;
  end if;

  update public.game_sessions s
  set player_one_ready = case when player = s.player_one_id then ready else s.player_one_ready end,
      player_two_ready = case when player = s.player_two_id then ready else s.player_two_ready end
  where s.id = game.id
  returning s.* into game;

  if game.player_one_ready and game.player_two_ready then
    -- The player who sent the invitation goes first.
    update public.game_sessions s
    set status = 'active',
        current_player_id = s.player_one_id,
        deck_size = (select count(*) from private.cards_left(game)),
        started_at = now()
    where s.id = game.id;
  end if;
end;
$$;

revoke execute on function
  private.lock_room(uuid, uuid),
  private.lock_game(uuid, uuid),
  private.require_turn(public.game_sessions, uuid, integer),
  private.cards_left(public.game_sessions),
  private.mark_ready(public.game_rooms, uuid, boolean)
from public;


-- Functions players can call ---------------------------------------------------

-- Says whether this player is ready. The game starts by itself once both are.
create function public.set_ready(room_id uuid, ready boolean)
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

  perform private.mark_ready(
    private.lock_room(set_ready.room_id, me), me, coalesce(set_ready.ready, false)
  );
end;
$$;

-- Turns over a card that hasn't come up yet, for both players to see.
create function public.draw_card(session_id uuid, turn integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  card_id text;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  game := private.lock_game(draw_card.session_id, me);
  perform private.require_turn(game, me, draw_card.turn);
  if game.current_card_id is not null then
    raise exception 'card_already_drawn';
  end if;

  select c into card_id from private.cards_left(game) c order by random() limit 1;
  if card_id is null then
    raise exception 'deck_finished';
  end if;

  update public.game_sessions s
  set current_card_id = card_id, drawn_card_ids = s.drawn_card_ids || card_id
  where s.id = game.id;
end;
$$;

-- Completes the card, and passes the turn to the other player. After the last
-- card, the game is complete.
create function public.complete_turn(session_id uuid, turn integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  was_last_card boolean;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  game := private.lock_game(complete_turn.session_id, me);
  perform private.require_turn(game, me, complete_turn.turn);
  if game.current_card_id is null then
    raise exception 'no_card_drawn';
  end if;

  was_last_card := not exists (select 1 from private.cards_left(game));

  update public.game_sessions s
  set completed_turns = s.completed_turns + 1,
      current_card_id = null,
      current_player_id = case
        when was_last_card then null
        when me = s.player_one_id then s.player_two_id
        else s.player_one_id
      end,
      status = case when was_last_card then 'completed' else 'active' end,
      finished_at = case when was_last_card then now() end
  where s.id = game.id;
end;
$$;

-- Either player can finish the game. If both do at once, that's fine.
create function public.finish_game(session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  game := private.lock_game(finish_game.session_id, me);
  if game.status = 'completed' then
    return;
  end if;
  if game.status <> 'active' then
    raise exception 'game_not_active';
  end if;

  update public.game_sessions s
  set status = 'completed', current_player_id = null, current_card_id = null, finished_at = now()
  where s.id = game.id;
end;
$$;

-- Leaves this game and gets ready for a new one. It starts once the other player
-- is ready too, so nobody is put into a game they haven't agreed to.
create function public.restart_game(session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  room public.game_rooms;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  game := private.lock_game(restart_game.session_id, me);

  update public.game_sessions s
  set status = 'abandoned', current_player_id = null, current_card_id = null, finished_at = now()
  where s.id = game.id and s.status = 'active';

  select r.* into room from public.game_rooms r where r.id = game.room_id;
  perform private.mark_ready(room, me, true);
end;
$$;

-- Postgres lets everyone run a new function, so take that away first.
revoke execute on function
  public.set_ready(uuid, boolean),
  public.draw_card(uuid, integer),
  public.complete_turn(uuid, integer),
  public.finish_game(uuid),
  public.restart_game(uuid)
from public, anon, authenticated;

grant execute on function
  public.set_ready(uuid, boolean),
  public.draw_card(uuid, integer),
  public.complete_turn(uuid, integer),
  public.finish_game(uuid),
  public.restart_game(uuid)
to authenticated;


-- Triggers -------------------------------------------------------------------

-- Closing a room ends its game. This runs as part of close_room().
create function private.abandon_game()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  update public.game_sessions s
  set status = 'abandoned', current_player_id = null, current_card_id = null, finished_at = now()
  where s.room_id = new.id and s.status in ('waiting', 'active');
  return null;
end;
$$;

create trigger abandon_game
  after update of status on public.game_rooms
  for each row when (new.status = 'closed')
  execute function private.abandon_game();

-- Tells whoever is in the room to read the game again. The message is empty, and
-- goes to the room's private channel, which only its two players can join.
create function private.announce_game()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'room:' || new.room_id::text, true);
  return null;
end;
$$;

create trigger announce_game
  after insert or update on public.game_sessions
  for each row execute function private.announce_game();

revoke execute on function private.abandon_game(), private.announce_game() from public;
