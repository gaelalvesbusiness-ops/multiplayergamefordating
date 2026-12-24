-- Verdade ou Desafio: a truth-or-dare game for two players, around a wheel.
--
--   * A player invites someone they can play with: one of their matches, a friend, or the other
--     player in a room from an invitation link they're both in. The server decides which, in that
--     order, as it does for Entre Nós (private.quiz_connection, add_quiz.sql). The other player
--     accepts or declines within an hour, as with the other games' requests. Two players have one
--     game open at a time; if each invites the other, the game starts.
--   * Before the first spin, each player chooses, privately, how far the game may go: 1 Leve,
--     2 Divertido, 3 Provocante, 4 Íntimo. The game starts once both have chosen, at the lower of
--     the two. Neither player ever learns the other's choice, only the level the game is at.
--     Levels 3 and 4 need both players to be able to enter the 18+ area: the 'adult_area' switch,
--     a recent high-assurance age check and the area's guidelines accepted
--     (private.can_enter_area, add_themed_experiences.sql). If either stops being able to, the
--     game drops to level 2 at once.
--   * During the game either player can lower the level, at once and alone. Going up takes both:
--     one asks, the other says yes or no.
--   * The players take turns, the one who invited first. On their turn, a player spins the wheel.
--     The server picks where it stops, and what it asks, and keeps both; each device only shows
--     it, so both players see the same result and a modified app can't choose. The spin carries
--     the turn's number, so a second tap, a retry or both devices at once spin once.
--   * The wheel's segments: Verdade (a question for the player whose turn it is), Desafio
--     (something for them to do), Surpresa (something quick for both), Pergunta especial (a
--     question both answer) and Escolha do parceiro (the other player chooses truth or dare).
--     Two more, a view-once photo and a couples challenge, are listed but off: later steps build
--     them and turn them on (private.truth_or_dare_segment_ready). A segment is on the wheel only
--     if it's on and has something to ask at the game's level.
--   * The player whose turn it is says they did it. Either player can skip a prompt, or decline
--     it so the two never get it again. Nothing counts against anyone, and either can leave the
--     game at any time. The game is complete after its number of turns (10 unless the player who
--     invites chooses).
--   * Prompts are ids, never text: each player reads them in their own language, from the app
--     (src/content/truthOrDare). The same prompt doesn't come back in a game while there are
--     others, then those the two had longest ago come first. Prompts are drawn at the game's
--     level first, then the levels below.
--   * Nothing here is shown or done unless the 'truth_or_dare' switch is on. It's off.
--   * A game ends, for both, when the two can no longer play together: their match ends, they're
--     no longer friends, their room closes (for a game from a room), either blocks the other, or
--     either is suspended or banned. Nobody learns why. Deleting an account deletes its games.
--   * The clean-up job delete-old-truth-or-dare, each night, expires invitations nobody answered,
--     ends games nobody has played for a day, and deletes completed games after 180 days and the
--     rest 30 days after they end, but keeps everything between two players while one has an open
--     report about the other.
--
-- Players have no rights on the tables: everything goes through the functions below, which check
-- who's asking. Limits on requests are those that already exist: 'interaction' for invitations,
-- answers to them and levels, the game moves' limit (private.count_game_action) for spins, choices
-- and outcomes, 'browse' and 'conversation' for reading.
--
-- Lock order, as everywhere: the player's request count, the two players, then the game.
--
-- Nothing else changes, except get_feature_availability(), which also says whether the game is
-- available, and the list of switch names.
--
-- To undo this: unschedule delete-old-truth-or-dare; drop the triggers end_truth_or_dare_on_block
-- on public.player_blocks, end_truth_or_dare_with_match on public.matches,
-- end_truth_or_dare_on_restriction on public.moderation_actions,
-- end_truth_or_dare_with_friendship on public.friendships and end_truth_or_dare_with_room on
-- public.game_rooms; drop the tables public.truth_or_dare_turns, public.truth_or_dare_games,
-- public.truth_or_dare_prompts, public.truth_or_dare_segments and private.truth_or_dare_settings;
-- drop the functions created below; restore get_feature_availability() from add_quiz.sql; delete
-- the 'truth_or_dare' switch and put back feature_switches_name_known as in add_quiz.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare'
    )
  );

-- Off. Turning it on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values ('truth_or_dare', false);


-- Settings -------------------------------------------------------------------------------------

create table private.truth_or_dare_settings (
  id boolean primary key default true,
  -- How many turns a game has, unless the player who invites chooses: half each.
  turn_count integer not null default 10,
  -- How long an invitation waits for an answer, as the other games' requests do.
  invitation_minutes integer not null default 60,
  -- After a player declines, how long before the one who invited can invite them again.
  decline_cooldown_hours integer not null default 1,
  -- How many invitations to the same player may come to nothing in a day.
  unanswered_invitations_per_day integer not null default 10,
  -- A game nobody has played for this long ends.
  inactive_hours integer not null default 24,
  -- How long a completed game is kept, for both players' history, and the rest after they end.
  keep_completed_days integer not null default 180,
  keep_closed_days integer not null default 30,
  updated_at timestamptz not null default now(),
  constraint truth_or_dare_settings_one_row check (id),
  constraint truth_or_dare_settings_limits check (
    turn_count between 2 and 40 and turn_count % 2 = 0
    and invitation_minutes between 5 and 1440
    and decline_cooldown_hours between 0 and 720
    and unanswered_invitations_per_day between 1 and 100
    and inactive_hours between 1 and 720
    and keep_completed_days between 1 and 730
    and keep_closed_days between 1 and 365
  )
);

insert into private.truth_or_dare_settings default values;


-- The catalogue --------------------------------------------------------------------------------

-- The wheel's segments, in order around it. Ids only: their names are the app's.
create table public.truth_or_dare_segments (
  id text primary key,
  sort_order integer not null,
  -- The kind of prompt landing on it draws. Empty for the partner's choice, which waits for the
  -- other player to choose truth or dare, and for segments later steps handle themselves.
  prompt_kind text,
  -- A switch it needs, besides the game's: for the segments of later steps.
  needs_feature text,
  -- Off until it's built: the view-once photo and the couples challenge come in later steps.
  is_active boolean not null default true,
  constraint truth_or_dare_segments_id_format check (id ~ '^[a-z][a-z_]{0,39}$'),
  constraint truth_or_dare_segments_order_key unique (sort_order),
  constraint truth_or_dare_segments_kind_known check (
    prompt_kind in ('truth', 'dare', 'special', 'surprise')
  )
);

insert into public.truth_or_dare_segments (id, sort_order, prompt_kind, is_active) values
  ('truth', 1, 'truth', true),
  ('dare', 2, 'dare', true),
  ('surprise', 3, 'surprise', true),
  ('special', 4, 'special', true),
  ('partner_choice', 5, null, true),
  -- Integration points for later steps: listed, never on the wheel until they're built.
  ('view_once_photo', 6, null, false),
  ('couples_challenge', 7, null, false);

-- The prompts. Ids only: the texts, in every language, are the app's (src/content/truthOrDare).
create table public.truth_or_dare_prompts (
  -- '<kind>.<name>', as in the app.
  id text primary key,
  kind text not null,
  -- 1 Leve, 2 Divertido, 3 Provocante, 4 Íntimo.
  level smallint not null,
  is_active boolean not null default true,
  constraint truth_or_dare_prompts_id_format check (
    id ~ '^[a-z]+\.[a-z][a-z0-9_]{0,59}$' and split_part(id, '.', 1) = kind
  ),
  constraint truth_or_dare_prompts_kind_known check (kind in ('truth', 'dare', 'special', 'surprise')),
  constraint truth_or_dare_prompts_level_known check (level between 1 and 4)
);

create index truth_or_dare_prompts_kind_idx on public.truth_or_dare_prompts (kind, level)
  where is_active;


-- Games ----------------------------------------------------------------------------------------

create table public.truth_or_dare_games (
  id uuid primary key default gen_random_uuid(),
  -- How the two can play together: 'match', 'friend' or 'room', decided when the invitation is
  -- made. The game lasts as long as it does.
  context text not null,
  match_id uuid references public.matches (id) on delete cascade,
  room_id uuid references public.game_rooms (id) on delete set null,
  -- The player who invited, who spins first, and the one invited.
  player_one_id uuid not null references public.profiles (id) on delete cascade,
  player_two_id uuid not null references public.profiles (id) on delete cascade,
  turn_count integer not null,
  -- invited: waiting for the other player. setup: both choosing a level. active: being played.
  -- completed: every turn played. declined, cancelled, expired, ended: closed before the end.
  status text not null default 'invited',
  -- Each player's choice of level. Private: neither ever sees the other's.
  player_one_level smallint,
  player_two_level smallint,
  -- The level the game is at: never above either player's choice, and never above 2 unless both
  -- can enter the 18+ area. Set when both have chosen.
  level smallint,
  -- A request to go up, until the other player says yes or no.
  proposed_level smallint,
  proposed_by uuid references public.profiles (id) on delete cascade,
  -- The wheel's segments, in order: those on, with something to ask at the game's level.
  segments text[] not null default '{}',
  -- The turn being played: odd turns are player one's, even turns player two's.
  turn_number integer not null default 1,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  closed_at timestamptz,
  closed_by uuid references public.profiles (id) on delete set null,
  -- Never shown to players, so nobody learns they were blocked.
  closed_reason text,
  updated_at timestamptz not null default now(),
  constraint truth_or_dare_games_two_players check (player_one_id <> player_two_id),
  constraint truth_or_dare_games_context_known check (context in ('match', 'friend', 'room')),
  constraint truth_or_dare_games_context_has_origin check (
    (context = 'match') = (match_id is not null) and (context = 'room' or room_id is null)
  ),
  constraint truth_or_dare_games_status_known check (
    status in ('invited', 'setup', 'active', 'completed', 'declined', 'cancelled', 'expired', 'ended')
  ),
  constraint truth_or_dare_games_turn_count check (turn_count between 2 and 40 and turn_count % 2 = 0),
  constraint truth_or_dare_games_turn_range check (turn_number between 1 and turn_count),
  constraint truth_or_dare_games_levels_known check (
    coalesce(player_one_level, 1) between 1 and 4
    and coalesce(player_two_level, 1) between 1 and 4
    and coalesce(level, 1) between 1 and 4
    and coalesce(proposed_level, 2) between 2 and 4
  ),
  -- Once started, the game is never above either player's choice.
  constraint truth_or_dare_games_level_agreed check (
    (level is not null) = (status in ('active', 'completed') or started_at is not null)
    and (level is null or (level <= player_one_level and level <= player_two_level))
  ),
  constraint truth_or_dare_games_proposal check (
    (proposed_level is null) = (proposed_by is null)
    and (proposed_level is null or (status = 'active' and proposed_level > level))
    and (proposed_by is null or proposed_by in (player_one_id, player_two_id))
  ),
  constraint truth_or_dare_games_times_match_status check (
    (status in ('setup', 'active', 'completed')) <= (accepted_at is not null)
    and (status in ('active', 'completed')) <= (started_at is not null)
    and (status = 'completed') = (completed_at is not null)
    and (status in ('declined', 'cancelled', 'expired', 'ended')) = (closed_at is not null)
  ),
  constraint truth_or_dare_games_reason_known check (
    closed_reason in (
      'declined', 'cancelled', 'expired', 'left', 'inactive', 'match_ended', 'friend_removed',
      'room_closed', 'blocked', 'restricted'
    )
  )
);

-- Two players have one game invited or under way at a time.
create unique index truth_or_dare_games_one_open_per_pair
  on public.truth_or_dare_games (
    least(player_one_id, player_two_id), greatest(player_one_id, player_two_id)
  )
  where status in ('invited', 'setup', 'active');
create index truth_or_dare_games_player_one_idx
  on public.truth_or_dare_games (player_one_id, created_at desc);
create index truth_or_dare_games_player_two_idx
  on public.truth_or_dare_games (player_two_id, created_at desc);
create index truth_or_dare_games_match_idx on public.truth_or_dare_games (match_id)
  where match_id is not null;
create index truth_or_dare_games_room_idx on public.truth_or_dare_games (room_id)
  where room_id is not null;
create index truth_or_dare_games_open_idx on public.truth_or_dare_games (status, updated_at)
  where status in ('invited', 'setup', 'active');
create index truth_or_dare_games_closed_idx on public.truth_or_dare_games (closed_at)
  where closed_at is not null;
create index truth_or_dare_games_completed_idx on public.truth_or_dare_games (completed_at)
  where completed_at is not null;

-- One row per turn that has been spun.
create table public.truth_or_dare_turns (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.truth_or_dare_games (id) on delete cascade,
  turn_number integer not null,
  -- Whose turn it is: the player who spun.
  player_id uuid not null references public.profiles (id) on delete cascade,
  segment_id text not null references public.truth_or_dare_segments (id),
  -- Where in its segment the wheel stops, between 0 and 1, so it stops in the same place on both
  -- players' screens.
  landing real not null,
  -- For the partner's choice: 'truth' or 'dare', as the other player chose.
  chosen_kind text,
  -- Empty while the other player chooses.
  prompt_id text references public.truth_or_dare_prompts (id),
  -- The game's level when the prompt was drawn.
  level smallint not null,
  -- choosing: the other player is choosing truth or dare. open: the prompt is on screen.
  -- done: the player whose turn it was did it. skipped: either player passed on it.
  -- declined: either player didn't want it, and the two won't get it again.
  status text not null,
  resolved_by uuid references public.profiles (id) on delete set null,
  spun_at timestamptz not null default now(),
  resolved_at timestamptz,
  constraint truth_or_dare_turns_number_key unique (game_id, turn_number),
  constraint truth_or_dare_turns_number_range check (turn_number between 1 and 40),
  constraint truth_or_dare_turns_landing_range check (landing > 0 and landing < 1),
  constraint truth_or_dare_turns_level_known check (level between 1 and 4),
  constraint truth_or_dare_turns_status_known check (
    status in ('choosing', 'open', 'done', 'skipped', 'declined')
  ),
  constraint truth_or_dare_turns_chosen_kind check (chosen_kind in ('truth', 'dare')),
  -- Only the partner's choice waits without a prompt, until the other player chooses, and keeps
  -- none if it's skipped first. Anything done or declined had a prompt.
  constraint truth_or_dare_turns_prompt check (
    (status = 'choosing') <= (prompt_id is null and chosen_kind is null)
    and (status in ('open', 'done', 'declined')) <= (prompt_id is not null)
    and (prompt_id is not null or segment_id = 'partner_choice')
    and (chosen_kind is null or segment_id = 'partner_choice')
  ),
  constraint truth_or_dare_turns_resolved check (
    (status in ('done', 'skipped', 'declined')) = (resolved_at is not null)
  )
);

create index truth_or_dare_turns_game_idx on public.truth_or_dare_turns (game_id, turn_number);
create index truth_or_dare_turns_player_idx on public.truth_or_dare_turns (player_id);
create index truth_or_dare_turns_prompt_idx on public.truth_or_dare_turns (prompt_id)
  where prompt_id is not null;

-- Players read and change games only through the functions below. Moderators can read them:
-- prompts are ids, never text.
alter table public.truth_or_dare_segments enable row level security;
alter table public.truth_or_dare_prompts enable row level security;
alter table public.truth_or_dare_games enable row level security;
alter table public.truth_or_dare_turns enable row level security;
revoke all on public.truth_or_dare_segments, public.truth_or_dare_prompts,
  public.truth_or_dare_games, public.truth_or_dare_turns
from public, anon, authenticated;
grant select on public.truth_or_dare_segments, public.truth_or_dare_prompts,
  public.truth_or_dare_games, public.truth_or_dare_turns
to service_role;


-- Helpers --------------------------------------------------------------------------------------

-- Stops unless the game is on and the player can use it.
create function private.require_truth_or_dare_player(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if player is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('truth_or_dare') then
    raise exception 'truth_or_dare_unavailable';
  end if;
  if private.is_restricted(player) then
    raise exception 'account_restricted';
  end if;
end;
$$;

-- The highest level a player may choose: 4 if they can enter the 18+ area now, otherwise 2.
create function private.truth_or_dare_max_level(player uuid)
returns smallint
language sql
stable
set search_path = ''
as $$
  select case when private.can_enter_area(truth_or_dare_max_level.player) then 4 else 2 end::smallint;
$$;

-- Whether the two players of a game can still play it, as it began: their match is still active
-- and both can meet players, they're still friends, or their room is still open. As for a quiz.
create function private.truth_or_dare_connected(game public.truth_or_dare_games)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if private.blocked_between(game.player_one_id, game.player_two_id)
    or private.is_restricted(game.player_one_id)
    or private.is_restricted(game.player_two_id)
  then
    return false;
  end if;

  return case game.context
    when 'match' then
      private.can_meet_players(game.player_one_id)
      and private.can_meet_players(game.player_two_id)
      and exists (select 1 from public.matches m where m.id = game.match_id and m.status = 'active')
    when 'friend' then
      exists (
        select 1 from public.friendships f
        where f.player_one_id = least(game.player_one_id, game.player_two_id)
          and f.player_two_id = greatest(game.player_one_id, game.player_two_id)
      )
    when 'room' then
      exists (select 1 from public.game_rooms r where r.id = game.room_id and r.status = 'active')
    else false
  end;
end;
$$;

-- Invitations between two players that nobody answered in time.
create function private.expire_truth_or_dare_invitations(one uuid, other uuid)
returns void
language sql
set search_path = ''
as $$
  update public.truth_or_dare_games g
  set status = 'expired', closed_at = g.expires_at, closed_reason = 'expired', updated_at = now()
  where g.status = 'invited'
    and g.expires_at <= now()
    and least(g.player_one_id, g.player_two_id) = least(expire_truth_or_dare_invitations.one, expire_truth_or_dare_invitations.other)
    and greatest(g.player_one_id, g.player_two_id) = greatest(expire_truth_or_dare_invitations.one, expire_truth_or_dare_invitations.other);
$$;

-- Whose turn `turn_number` is: odd turns are the player who invited, even turns the other.
create function private.truth_or_dare_turn_player(game public.truth_or_dare_games, turn_number integer)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case when truth_or_dare_turn_player.turn_number % 2 = 1 then game.player_one_id
    else game.player_two_id end;
$$;

-- The prompt of `kind` to ask next in a game, at its level or below, or nothing. Prompts either
-- player declined in any of their games never come back. The rest: those not yet asked in this
-- game first; then at the game's level before the levels below; then those the two had longest
-- ago, or never; then at random.
create function private.draw_truth_or_dare_prompt(game public.truth_or_dare_games, kind text, level smallint)
returns text
language sql
volatile
set search_path = ''
as $$
  with pair_turns as (
    select t.prompt_id, t.status, t.game_id, t.spun_at
    from public.truth_or_dare_turns t
    join public.truth_or_dare_games g on g.id = t.game_id
    where t.prompt_id is not null
      and least(g.player_one_id, g.player_two_id) = least(game.player_one_id, game.player_two_id)
      and greatest(g.player_one_id, g.player_two_id) = greatest(game.player_one_id, game.player_two_id)
  ),
  used as (
    select pt.prompt_id, max(pt.spun_at) as last_used, bool_or(pt.game_id = game.id) as in_game
    from pair_turns pt
    group by pt.prompt_id
  )
  select p.id
  from public.truth_or_dare_prompts p
  left join used u on u.prompt_id = p.id
  where p.is_active
    and p.kind = draw_truth_or_dare_prompt.kind
    and p.level <= draw_truth_or_dare_prompt.level
    and not exists (
      select 1 from pair_turns d where d.prompt_id = p.id and d.status = 'declined'
    )
  order by coalesce(u.in_game, false), p.level desc, u.last_used asc nulls first, random()
  limit 1;
$$;

-- Whether a segment can be on a game's wheel. The integration point for later steps: the
-- view-once photo and the couples challenge are off (is_active) until their step builds them, and
-- that step adds here what each needs from both players.
create function private.truth_or_dare_segment_ready(game public.truth_or_dare_games, segment public.truth_or_dare_segments)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if not segment.is_active
    or (segment.needs_feature is not null and not private.feature_is_on(segment.needs_feature))
  then
    return false;
  end if;
  if segment.prompt_kind is not null then
    return private.draw_truth_or_dare_prompt(game, segment.prompt_kind, game.level) is not null;
  end if;
  if segment.id = 'partner_choice' then
    return private.draw_truth_or_dare_prompt(game, 'truth', game.level) is not null
      and private.draw_truth_or_dare_prompt(game, 'dare', game.level) is not null;
  end if;
  -- A segment nothing here knows how to play yet.
  return false;
end;
$$;

-- The segments on a game's wheel now, in order.
create function private.truth_or_dare_segments_for(game public.truth_or_dare_games)
returns text[]
language sql
set search_path = ''
as $$
  select coalesce(array_agg(s.id order by s.sort_order), '{}')
  from public.truth_or_dare_segments s
  where private.truth_or_dare_segment_ready(game, s);
$$;

-- A game the player is in, locked, after locking the two players: what every change starts with.
-- Stops with 'truth_or_dare_not_found' unless the game is theirs.
create function private.lock_truth_or_dare(player uuid, game_id uuid)
returns public.truth_or_dare_games
language plpgsql
set search_path = ''
as $$
declare
  game public.truth_or_dare_games;
begin
  select g.* into game
  from public.truth_or_dare_games g
  where g.id = lock_truth_or_dare.game_id and lock_truth_or_dare.player in (g.player_one_id, g.player_two_id);
  if not found then
    raise exception 'truth_or_dare_not_found';
  end if;

  perform private.lock_players(game.player_one_id, game.player_two_id);
  perform private.expire_truth_or_dare_invitations(game.player_one_id, game.player_two_id);

  select g.* into game from public.truth_or_dare_games g where g.id = lock_truth_or_dare.game_id for update;
  return game;
end;
$$;

-- Stops unless a locked game is being played and its players can still play together.
create function private.require_truth_or_dare_active(game public.truth_or_dare_games)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if game.status in ('invited', 'setup') then
    raise exception 'truth_or_dare_not_started';
  end if;
  if game.status = 'completed' then
    raise exception 'truth_or_dare_completed';
  end if;
  if game.status <> 'active' then
    raise exception 'truth_or_dare_closed';
  end if;
  if not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;
end;
$$;

-- Puts a locked game at `new_level`, if that's no higher than it is, and makes it `player`'s own
-- choice too, if a player is given. Going down drops any request to go up, and a lower prompt
-- replaces one on screen that's now above the game. Returns the game as it is now.
create function private.lower_truth_or_dare(
  game public.truth_or_dare_games,
  new_level smallint,
  player uuid default null
)
returns public.truth_or_dare_games
language plpgsql
set search_path = ''
as $$
declare
  current_turn public.truth_or_dare_turns;
  kind text;
  replacement text;
  changed public.truth_or_dare_games;
begin
  if game.level is null or new_level > game.level then
    return game;
  end if;

  -- One statement, so the game is never above either player's choice.
  update public.truth_or_dare_games g
  set level = new_level,
      player_one_level = case when g.player_one_id = player then new_level else g.player_one_level end,
      player_two_level = case when g.player_two_id = player then new_level else g.player_two_level end,
      proposed_level = case
        when new_level < g.level or g.proposed_by = player then null else g.proposed_level end,
      proposed_by = case
        when new_level < g.level or g.proposed_by = player then null else g.proposed_by end,
      updated_at = now()
  where g.id = game.id
  returning g.* into changed;

  if new_level = game.level then
    return changed;
  end if;

  changed.segments := private.truth_or_dare_segments_for(changed);
  update public.truth_or_dare_games g set segments = changed.segments where g.id = changed.id;

  select t.* into current_turn
  from public.truth_or_dare_turns t
  where t.game_id = changed.id and t.turn_number = changed.turn_number and t.status = 'open'
  for update;
  if found and current_turn.level > new_level then
    kind := coalesce(
      current_turn.chosen_kind,
      (select s.prompt_kind from public.truth_or_dare_segments s where s.id = current_turn.segment_id)
    );
    replacement := private.draw_truth_or_dare_prompt(changed, kind, new_level);
    if replacement is not null then
      update public.truth_or_dare_turns t
      set prompt_id = replacement, level = new_level
      where t.id = current_turn.id;
    else
      changed := private.finish_truth_or_dare_turn(changed, current_turn, 'skipped', null);
    end if;
  end if;
  return changed;
end;
$$;

-- Ends the turn being played with `outcome`, and moves to the next, or completes the game after
-- the last. Returns the game as it is now.
create function private.finish_truth_or_dare_turn(
  game public.truth_or_dare_games,
  turn public.truth_or_dare_turns,
  outcome text,
  player uuid
)
returns public.truth_or_dare_games
language plpgsql
set search_path = ''
as $$
declare
  changed public.truth_or_dare_games;
begin
  update public.truth_or_dare_turns t
  set status = outcome, resolved_by = player, resolved_at = now()
  where t.id = turn.id;

  if game.turn_number >= game.turn_count then
    update public.truth_or_dare_games g
    set status = 'completed', completed_at = now(), proposed_level = null, proposed_by = null,
        updated_at = now()
    where g.id = game.id
    returning g.* into changed;
  else
    update public.truth_or_dare_games g
    set turn_number = g.turn_number + 1, updated_at = now()
    where g.id = game.id
    returning g.* into changed;
  end if;
  return changed;
end;
$$;

-- Keeps a locked game within what both players can be offered now: above level 2 only while both
-- can enter the 18+ area. Returns the game as it is now.
create function private.fit_truth_or_dare(game public.truth_or_dare_games)
returns public.truth_or_dare_games
language plpgsql
set search_path = ''
as $$
declare
  allowed smallint;
begin
  if game.status <> 'active' then
    return game;
  end if;
  allowed := least(
    private.truth_or_dare_max_level(game.player_one_id),
    private.truth_or_dare_max_level(game.player_two_id)
  );
  if game.proposed_level > allowed then
    update public.truth_or_dare_games g
    set proposed_level = null, proposed_by = null, updated_at = now()
    where g.id = game.id
    returning g.* into game;
  end if;
  if game.level > allowed then
    return private.lower_truth_or_dare(game, allowed);
  end if;
  return game;
end;
$$;

-- What a player may see of a game they're in. Never the other player's choice of level: only
-- whether they've made it.
create function private.truth_or_dare_for(viewer uuid, game public.truth_or_dare_games)
returns table (
  game_id uuid,
  context text,
  match_id uuid,
  room_id uuid,
  partner_id uuid,
  partner_username text,
  partner_avatar_id text,
  invited_by_me boolean,
  status text,
  turn_count integer,
  turn_number integer,
  my_turn boolean,
  turn_status text,
  level smallint,
  my_level smallint,
  partner_has_chosen boolean,
  max_level smallint,
  proposed_level smallint,
  proposed_by_me boolean,
  segments text[],
  done_count integer,
  passed_count integer,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  last_activity_at timestamptz
)
language sql
stable
set search_path = ''
as $$
  select
    game.id,
    game.context,
    game.match_id,
    game.room_id,
    p.id,
    p.username,
    p.avatar_id,
    game.player_one_id = viewer,
    game.status,
    game.turn_count,
    game.turn_number,
    private.truth_or_dare_turn_player(game, game.turn_number) = viewer,
    (
      select t.status from public.truth_or_dare_turns t
      where t.game_id = game.id and t.turn_number = game.turn_number
    ),
    game.level,
    case when game.player_one_id = viewer then game.player_one_level else game.player_two_level end,
    case when game.player_one_id = viewer then game.player_two_level else game.player_one_level end
      is not null,
    private.truth_or_dare_max_level(viewer),
    game.proposed_level,
    coalesce(game.proposed_by = viewer, false),
    game.segments,
    coalesce(counts.done, 0)::integer,
    coalesce(counts.passed, 0)::integer,
    game.created_at,
    game.expires_at,
    game.accepted_at,
    game.started_at,
    game.completed_at,
    game.closed_at,
    coalesce(game.closed_by = viewer, false),
    game.updated_at
  from public.profiles p
  left join lateral (
    select
      count(*) filter (where t.status = 'done') as done,
      count(*) filter (where t.status in ('skipped', 'declined')) as passed
    from public.truth_or_dare_turns t
    where t.game_id = game.id
  ) as counts on true
  where p.id = case when game.player_one_id = viewer then game.player_two_id else game.player_one_id end;
$$;

revoke execute on function
  private.require_truth_or_dare_player(uuid),
  private.truth_or_dare_max_level(uuid),
  private.truth_or_dare_connected(public.truth_or_dare_games),
  private.expire_truth_or_dare_invitations(uuid, uuid),
  private.truth_or_dare_turn_player(public.truth_or_dare_games, integer),
  private.draw_truth_or_dare_prompt(public.truth_or_dare_games, text, smallint),
  private.truth_or_dare_segment_ready(public.truth_or_dare_games, public.truth_or_dare_segments),
  private.truth_or_dare_segments_for(public.truth_or_dare_games),
  private.lock_truth_or_dare(uuid, uuid),
  private.require_truth_or_dare_active(public.truth_or_dare_games),
  private.lower_truth_or_dare(public.truth_or_dare_games, smallint, uuid),
  private.finish_truth_or_dare_turn(public.truth_or_dare_games, public.truth_or_dare_turns, text, uuid),
  private.fit_truth_or_dare(public.truth_or_dare_games),
  private.truth_or_dare_for(uuid, public.truth_or_dare_games)
from public;


-- For players: invitations ---------------------------------------------------------------------

-- The players the player can invite, the ones they last played with first, and how: 'match',
-- 'friend' or 'room', as invite_to_truth_or_dare() would decide. room_id is the room from an
-- invitation link the two are both in, if there's one, so the room can offer the game.
create function public.get_truth_or_dare_partners()
returns table (player_id uuid, username text, avatar_id text, context text, room_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  me_can_meet boolean;
begin
  perform private.require_truth_or_dare_player(me);
  perform private.take_allowance(me, 'browse');
  me_can_meet := private.can_meet_players(me);

  return query
    with candidates as (
      select
        case when m.player_one_id = me then m.player_two_id else m.player_one_id end as partner,
        'match'::text as how,
        1 as rank,
        m.created_at as since
      from public.matches m
      where me_can_meet and m.status = 'active' and me in (m.player_one_id, m.player_two_id)
      union all
      select
        case when f.player_one_id = me then f.player_two_id else f.player_one_id end,
        'friend', 2, f.last_room_at
      from public.friendships f
      where me in (f.player_one_id, f.player_two_id)
      union all
      select
        case when r.player_one_id = me then r.player_two_id else r.player_one_id end,
        'room', 3, r.created_at
      from public.game_rooms r
      where r.status = 'active' and r.invitation_id is not null
        and me in (r.player_one_id, r.player_two_id)
    ),
    usable as (
      select distinct on (c.partner) c.partner, c.how, c.since
      from candidates c
      where not private.blocked_between(me, c.partner)
        and not private.is_restricted(c.partner)
        and (c.how <> 'match' or private.can_meet_players(c.partner))
      order by c.partner, c.rank
    )
    select p.id, p.username, p.avatar_id, u.how, shared.id
    from usable u
    join public.profiles p on p.id = u.partner
    left join lateral (
      select r.id
      from public.game_rooms r
      where r.status = 'active'
        and r.invitation_id is not null
        and (
          (r.player_one_id = me and r.player_two_id = p.id)
          or (r.player_one_id = p.id and r.player_two_id = me)
        )
      order by r.created_at desc
      limit 1
    ) as shared on true
    where p.username is not null
    order by u.since desc, p.username
    limit 300;
end;
$$;

-- Invites `partner_id` to a game of `turn_count` turns (empty for the usual number). Returns the
-- game. If the partner has already invited the player, that's a yes from each: both choose their
-- level next. Inviting again returns the same invitation.
create function public.invite_to_truth_or_dare(partner_id uuid, turn_count integer default null)
returns table (game_id uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  partner uuid := invite_to_truth_or_dare.partner_id;
  settings private.truth_or_dare_settings;
  how record;
  existing public.truth_or_dare_games;
  new_id uuid;
begin
  perform private.require_truth_or_dare_player(me);
  if partner is null or partner = me then
    raise exception 'invalid_request';
  end if;
  if invite_to_truth_or_dare.turn_count is not null and (
    invite_to_truth_or_dare.turn_count not between 2 and 40
    or invite_to_truth_or_dare.turn_count % 2 <> 0
  ) then
    raise exception 'invalid_request';
  end if;

  perform private.take_allowance(me, 'interaction');
  if not exists (select 1 from public.profiles p where p.id = partner) then
    raise exception 'truth_or_dare_partner_not_found';
  end if;
  perform private.lock_players(me, partner);
  perform private.expire_truth_or_dare_invitations(me, partner);

  -- Checked now that a block, a removal or a suspension can't happen meanwhile.
  select * into how from private.quiz_connection(me, partner) limit 1;
  if not found then
    raise exception 'truth_or_dare_partner_not_found';
  end if;

  select g.* into existing
  from public.truth_or_dare_games g
  where least(g.player_one_id, g.player_two_id) = least(me, partner)
    and greatest(g.player_one_id, g.player_two_id) = greatest(me, partner)
    and g.status in ('invited', 'setup', 'active')
  for update;

  if found then
    if not private.truth_or_dare_connected(existing) then
      raise exception 'truth_or_dare_partner_not_found';
    end if;
    if existing.status = 'invited' then
      -- Both asked for a game: a yes from each.
      if existing.player_two_id = me then
        update public.truth_or_dare_games g
        set status = 'setup', accepted_at = now(), updated_at = now()
        where g.id = existing.id;
        return query select existing.id, 'setup'::text;
        return;
      end if;
      return query select existing.id, existing.status;
      return;
    end if;
    raise exception 'truth_or_dare_already_open';
  end if;

  select * into settings from private.truth_or_dare_settings;

  if exists (
    select 1 from public.truth_or_dare_games g
    where g.player_one_id = me
      and g.player_two_id = partner
      and g.status = 'declined'
      and g.closed_at > now() - make_interval(hours => settings.decline_cooldown_hours)
  ) then
    raise exception 'request_cooldown';
  end if;

  if (
    select count(*) from public.truth_or_dare_games g
    where g.player_one_id = me
      and g.player_two_id = partner
      and g.status in ('declined', 'cancelled', 'expired')
      and g.created_at > now() - interval '24 hours'
  ) >= settings.unanswered_invitations_per_day then
    raise exception 'too_many_requests';
  end if;

  insert into public.truth_or_dare_games as g (
    context, match_id, room_id, player_one_id, player_two_id, turn_count, expires_at
  )
  values (
    how.context, how.match_id, how.room_id, me, partner,
    coalesce(invite_to_truth_or_dare.turn_count, settings.turn_count),
    now() + make_interval(mins => settings.invitation_minutes)
  )
  returning g.id into new_id;

  return query select new_id, 'invited'::text;
end;
$$;

-- Accepts an invitation from the other player: both choose their level next. Accepting again is
-- fine.
create function public.accept_truth_or_dare(game_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
begin
  perform private.require_truth_or_dare_player(me);
  perform private.take_allowance(me, 'interaction');
  game := private.lock_truth_or_dare(me, accept_truth_or_dare.game_id);

  if game.status in ('setup', 'active', 'completed') then
    if not private.truth_or_dare_connected(game) then
      raise exception 'truth_or_dare_not_found';
    end if;
    return game.status;
  end if;
  if game.status <> 'invited' then
    raise exception using message = 'truth_or_dare_' || game.status;
  end if;
  if game.player_one_id = me then
    raise exception 'own_request';
  end if;
  if not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;

  update public.truth_or_dare_games g
  set status = 'setup', accepted_at = now(), updated_at = now()
  where g.id = game.id;
  return 'setup';
end;
$$;

-- Says no to a game: declines an invitation from the other player, cancels the player's own, or
-- leaves a game being set up or played, for both, without any penalty. Saying no always works,
-- switch or not. Doing it again, or to a game that's over, changes nothing.
create function public.close_truth_or_dare(game_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  outcome text;
  reason text;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');
  game := private.lock_truth_or_dare(me, close_truth_or_dare.game_id);

  if game.status = 'invited' and game.player_two_id = me then
    outcome := 'declined';
    reason := 'declined';
  elsif game.status = 'invited' then
    outcome := 'cancelled';
    reason := 'cancelled';
  elsif game.status in ('setup', 'active') then
    outcome := 'ended';
    reason := 'left';
  else
    return game.status;
  end if;

  update public.truth_or_dare_games g
  set status = outcome, closed_at = now(), closed_by = me, closed_reason = reason,
      proposed_level = null, proposed_by = null, updated_at = now()
  where g.id = game.id;
  return outcome;
end;
$$;


-- For players: levels --------------------------------------------------------------------------

-- The player's level, 1 to 4. While the game is being set up, it's their choice; once both have
-- chosen, the game starts at the lower of the two. During the game, a level below the game's
-- lowers it at once; one above it asks the other player, who says yes or no
-- (answer_truth_or_dare_raise). Levels above 2 need the player to be able to enter the 18+ area,
-- and going above 2 needs both. Returns the game's status, its level and the request to go up.
create function public.set_truth_or_dare_level(game_id uuid, level integer)
returns table (status text, game_level smallint, proposed_level smallint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  wanted smallint;
  game public.truth_or_dare_games;
  is_one boolean;
begin
  perform private.require_truth_or_dare_player(me);
  if set_truth_or_dare_level.level is null or set_truth_or_dare_level.level not between 1 and 4 then
    raise exception 'invalid_request';
  end if;
  wanted := set_truth_or_dare_level.level::smallint;

  perform private.take_allowance(me, 'interaction');
  game := private.lock_truth_or_dare(me, set_truth_or_dare_level.game_id);
  is_one := game.player_one_id = me;

  if game.status = 'setup' then
    if not private.truth_or_dare_connected(game) then
      raise exception 'truth_or_dare_not_found';
    end if;
    if wanted > private.truth_or_dare_max_level(me) then
      raise exception 'level_unavailable';
    end if;

    if is_one then
      update public.truth_or_dare_games g
      set player_one_level = wanted, updated_at = now()
      where g.id = game.id
      returning g.* into game;
    else
      update public.truth_or_dare_games g
      set player_two_level = wanted, updated_at = now()
      where g.id = game.id
      returning g.* into game;
    end if;

    -- Both have chosen: the game starts at the lower, and never above what both may play.
    if game.player_one_level is not null and game.player_two_level is not null then
      update public.truth_or_dare_games g
      set status = 'active',
          started_at = now(),
          level = least(
            g.player_one_level, g.player_two_level,
            private.truth_or_dare_max_level(g.player_one_id),
            private.truth_or_dare_max_level(g.player_two_id)
          ),
          updated_at = now()
      where g.id = game.id
      returning g.* into game;

      update public.truth_or_dare_games g
      set segments = private.truth_or_dare_segments_for(game)
      where g.id = game.id
      returning g.* into game;
    end if;

    return query select game.status, game.level, game.proposed_level;
    return;
  end if;

  perform private.require_truth_or_dare_active(game);
  game := private.fit_truth_or_dare(game);

  if wanted <= game.level then
    -- Lower: at once, without asking. The same level takes back the player's own request to go
    -- up.
    game := private.lower_truth_or_dare(game, wanted, me);
    return query select game.status, game.level, game.proposed_level;
    return;
  end if;

  -- Higher: a request to the other player, unless they've asked for something already.
  if game.proposed_by is not null and game.proposed_by <> me then
    raise exception 'raise_pending';
  end if;
  if wanted > least(
    private.truth_or_dare_max_level(game.player_one_id),
    private.truth_or_dare_max_level(game.player_two_id)
  ) then
    raise exception 'level_unavailable';
  end if;

  update public.truth_or_dare_games g
  set player_one_level = case when is_one then greatest(g.player_one_level, wanted) else g.player_one_level end,
      player_two_level = case when is_one then g.player_two_level else greatest(g.player_two_level, wanted) end,
      proposed_level = wanted,
      proposed_by = me,
      updated_at = now()
  where g.id = game.id
  returning g.* into game;
  return query select game.status, game.level, game.proposed_level;
end;
$$;

-- Answers the other player's request to go up: yes puts the game at the level they asked for, as
-- long as both may play it; no leaves it where it is. Either way, nothing else changes.
create function public.answer_truth_or_dare_raise(game_id uuid, accept boolean)
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  asked smallint;
begin
  perform private.require_truth_or_dare_player(me);
  if answer_truth_or_dare_raise.accept is null then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'interaction');
  game := private.lock_truth_or_dare(me, answer_truth_or_dare_raise.game_id);
  perform private.require_truth_or_dare_active(game);
  game := private.fit_truth_or_dare(game);

  -- Nothing asked, or asked by this player: there's nothing to answer.
  if game.proposed_by is null or game.proposed_by = me then
    return game.level;
  end if;
  asked := game.proposed_level;

  if not answer_truth_or_dare_raise.accept then
    update public.truth_or_dare_games g
    set proposed_level = null, proposed_by = null, updated_at = now()
    where g.id = game.id;
    return game.level;
  end if;

  update public.truth_or_dare_games g
  set level = asked,
      player_one_level = greatest(g.player_one_level, asked),
      player_two_level = greatest(g.player_two_level, asked),
      proposed_level = null,
      proposed_by = null,
      updated_at = now()
  where g.id = game.id
  returning g.* into game;

  update public.truth_or_dare_games g
  set segments = private.truth_or_dare_segments_for(game)
  where g.id = game.id;
  return asked;
end;
$$;


-- For players: turns ---------------------------------------------------------------------------

-- Spins the wheel for turn `turn_number`, which must be the player's. The server picks the
-- segment, where in it the wheel stops, and the prompt, and keeps them: both players' screens show
-- the same. Spinning the same turn again returns the same spin.
create function public.spin_truth_or_dare(game_id uuid, turn_number integer)
returns table (spun_turn integer, segment_id text, landing real, turn_status text, prompt_id text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  existing public.truth_or_dare_turns;
  segment public.truth_or_dare_segments;
  wheel text[];
  chosen text;
  drawn text;
begin
  perform private.require_truth_or_dare_player(me);
  if spin_truth_or_dare.turn_number is null then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, spin_truth_or_dare.game_id);

  -- The same spin again (a second tap, a retry): the same result, whatever has happened since.
  select t.* into existing
  from public.truth_or_dare_turns t
  where t.game_id = game.id and t.turn_number = spin_truth_or_dare.turn_number;
  if found then
    if existing.player_id <> me then
      raise exception 'not_your_turn';
    end if;
    return query select existing.turn_number, existing.segment_id, existing.landing, existing.status, existing.prompt_id;
    return;
  end if;

  perform private.require_truth_or_dare_active(game);
  if spin_truth_or_dare.turn_number <> game.turn_number then
    raise exception 'turn_over';
  end if;
  if private.truth_or_dare_turn_player(game, game.turn_number) <> me then
    raise exception 'not_your_turn';
  end if;

  game := private.fit_truth_or_dare(game);
  wheel := private.truth_or_dare_segments_for(game);
  if wheel is distinct from game.segments then
    update public.truth_or_dare_games g set segments = wheel where g.id = game.id;
  end if;
  if cardinality(wheel) = 0 then
    raise exception 'invalid_request';
  end if;

  -- Once, here: random() in a query's condition would be drawn again for every row.
  chosen := wheel[1 + floor(random() * cardinality(wheel))::integer];
  select s.* into segment from public.truth_or_dare_segments s where s.id = chosen;

  if segment.prompt_kind is not null then
    drawn := private.draw_truth_or_dare_prompt(game, segment.prompt_kind, game.level);
  end if;

  insert into public.truth_or_dare_turns as t (
    game_id, turn_number, player_id, segment_id, landing, prompt_id, level, status
  )
  values (
    game.id, game.turn_number, me, segment.id,
    -- Away from the edges, so it's clear where it stopped.
    (0.15 + random() * 0.7)::real,
    drawn, game.level,
    case when drawn is null then 'choosing' else 'open' end
  )
  returning t.* into existing;

  update public.truth_or_dare_games g set updated_at = now() where g.id = game.id;

  return query select existing.turn_number, existing.segment_id, existing.landing, existing.status, existing.prompt_id;
end;
$$;

-- On a partner's choice, the other player chooses 'truth' or 'dare' for the player whose turn it
-- is, and the server draws it. Choosing the same again changes nothing.
create function public.choose_truth_or_dare_for_partner(game_id uuid, turn_number integer, kind text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  turn public.truth_or_dare_turns;
  drawn text;
begin
  perform private.require_truth_or_dare_player(me);
  if choose_truth_or_dare_for_partner.kind is null
    or choose_truth_or_dare_for_partner.kind not in ('truth', 'dare')
    or choose_truth_or_dare_for_partner.turn_number is null
  then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, choose_truth_or_dare_for_partner.game_id);

  select t.* into turn
  from public.truth_or_dare_turns t
  where t.game_id = game.id and t.turn_number = choose_truth_or_dare_for_partner.turn_number
  for update;
  if not found or turn.segment_id <> 'partner_choice' then
    raise exception 'invalid_request';
  end if;
  if turn.player_id = me then
    raise exception 'not_your_turn';
  end if;
  if turn.chosen_kind is not null then
    if turn.chosen_kind = choose_truth_or_dare_for_partner.kind then
      return turn.prompt_id;
    end if;
    raise exception 'turn_over';
  end if;
  if turn.status <> 'choosing' then
    raise exception 'turn_over';
  end if;

  perform private.require_truth_or_dare_active(game);
  game := private.fit_truth_or_dare(game);
  drawn := private.draw_truth_or_dare_prompt(game, choose_truth_or_dare_for_partner.kind, game.level);
  if drawn is null then
    raise exception 'invalid_request';
  end if;

  update public.truth_or_dare_turns t
  set chosen_kind = choose_truth_or_dare_for_partner.kind, prompt_id = drawn, level = game.level,
      status = 'open'
  where t.id = turn.id;
  update public.truth_or_dare_games g set updated_at = now() where g.id = game.id;
  return drawn;
end;
$$;

-- Ends turn `turn_number`: 'done' (only the player whose turn it is), 'skipped' or 'declined'
-- (either player, whenever they like, with no penalty; a declined prompt never comes back for the
-- two). Then it's the other player's turn, or the game is complete after the last. Ending the same
-- turn the same way again changes nothing. Returns the game's status.
create function public.resolve_truth_or_dare_turn(game_id uuid, turn_number integer, outcome text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  turn public.truth_or_dare_turns;
begin
  perform private.require_truth_or_dare_player(me);
  if resolve_truth_or_dare_turn.outcome is null
    or resolve_truth_or_dare_turn.outcome not in ('done', 'skipped', 'declined')
    or resolve_truth_or_dare_turn.turn_number is null
  then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, resolve_truth_or_dare_turn.game_id);

  select t.* into turn
  from public.truth_or_dare_turns t
  where t.game_id = game.id and t.turn_number = resolve_truth_or_dare_turn.turn_number
  for update;
  if not found then
    if resolve_truth_or_dare_turn.turn_number < game.turn_number then
      raise exception 'turn_over';
    end if;
    raise exception 'invalid_request';
  end if;

  -- Already over: the same answer again (a second tap, a retry) is fine.
  if turn.status in ('done', 'skipped', 'declined') then
    if turn.status = resolve_truth_or_dare_turn.outcome and turn.resolved_by = me then
      return game.status;
    end if;
    raise exception 'turn_over';
  end if;

  perform private.require_truth_or_dare_active(game);
  if resolve_truth_or_dare_turn.outcome = 'done' and turn.player_id <> me then
    raise exception 'not_your_turn';
  end if;
  if turn.status = 'choosing' and resolve_truth_or_dare_turn.outcome <> 'skipped' then
    -- Nothing to do or decline yet: only skipping the whole turn.
    raise exception 'invalid_request';
  end if;

  game := private.finish_truth_or_dare_turn(game, turn, resolve_truth_or_dare_turn.outcome, me);
  return game.status;
end;
$$;


-- For players: reading -------------------------------------------------------------------------

-- The player's games, the latest first: invitations, games being set up or played, and their
-- history. Only those with players they can still play with.
create function public.get_my_truth_or_dare_games()
returns table (
  game_id uuid,
  context text,
  match_id uuid,
  room_id uuid,
  partner_id uuid,
  partner_username text,
  partner_avatar_id text,
  invited_by_me boolean,
  status text,
  turn_count integer,
  turn_number integer,
  my_turn boolean,
  turn_status text,
  level smallint,
  my_level smallint,
  partner_has_chosen boolean,
  max_level smallint,
  proposed_level smallint,
  proposed_by_me boolean,
  segments text[],
  done_count integer,
  passed_count integer,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  started_at timestamptz,
  completed_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  last_activity_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  open_game public.truth_or_dare_games;
begin
  perform private.require_truth_or_dare_player(me);
  perform private.take_allowance(me, 'browse');

  update public.truth_or_dare_games g
  set status = 'expired', closed_at = g.expires_at, closed_reason = 'expired', updated_at = now()
  where me in (g.player_one_id, g.player_two_id)
    and g.status = 'invited'
    and g.expires_at <= now();

  -- A game above level 2 drops as soon as either player can't enter the 18+ area. Locked as
  -- every change is: the two players, then the game.
  for open_game in
    select g.* from public.truth_or_dare_games g
    where me in (g.player_one_id, g.player_two_id) and g.status = 'active' and g.level > 2
  loop
    open_game := private.lock_truth_or_dare(me, open_game.id);
    perform private.fit_truth_or_dare(open_game);
  end loop;

  return query
    select v.*
    from public.truth_or_dare_games g
    cross join lateral private.truth_or_dare_for(me, g) as v
    where me in (g.player_one_id, g.player_two_id)
      and private.truth_or_dare_connected(g)
    order by v.last_activity_at desc
    limit 200;
end;
$$;

-- Every turn of a game the player is in, in order.
create function public.get_truth_or_dare_turns(game_id uuid)
returns table (
  turn_number integer,
  by_me boolean,
  segment_id text,
  landing real,
  chosen_kind text,
  prompt_id text,
  level smallint,
  status text,
  resolved_by_me boolean,
  spun_at timestamptz,
  resolved_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
begin
  perform private.require_truth_or_dare_player(me);
  perform private.take_allowance(me, 'conversation');

  select g.* into game
  from public.truth_or_dare_games g
  where g.id = get_truth_or_dare_turns.game_id and me in (g.player_one_id, g.player_two_id);
  if not found or not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;

  return query
    select t.turn_number, t.player_id = me, t.segment_id, t.landing, t.chosen_kind, t.prompt_id,
      t.level, t.status, coalesce(t.resolved_by = me, false), t.spun_at, t.resolved_at
    from public.truth_or_dare_turns t
    where t.game_id = game.id
    order by t.turn_number;
end;
$$;

revoke execute on function
  public.get_truth_or_dare_partners(),
  public.invite_to_truth_or_dare(uuid, integer),
  public.accept_truth_or_dare(uuid),
  public.close_truth_or_dare(uuid),
  public.set_truth_or_dare_level(uuid, integer),
  public.answer_truth_or_dare_raise(uuid, boolean),
  public.spin_truth_or_dare(uuid, integer),
  public.choose_truth_or_dare_for_partner(uuid, integer, text),
  public.resolve_truth_or_dare_turn(uuid, integer, text),
  public.get_my_truth_or_dare_games(),
  public.get_truth_or_dare_turns(uuid)
from public, anon, authenticated;

grant execute on function
  public.get_truth_or_dare_partners(),
  public.invite_to_truth_or_dare(uuid, integer),
  public.accept_truth_or_dare(uuid),
  public.close_truth_or_dare(uuid),
  public.set_truth_or_dare_level(uuid, integer),
  public.answer_truth_or_dare_raise(uuid, boolean),
  public.spin_truth_or_dare(uuid, integer),
  public.choose_truth_or_dare_for_partner(uuid, integer, text),
  public.resolve_truth_or_dare_turn(uuid, integer, text),
  public.get_my_truth_or_dare_games(),
  public.get_truth_or_dare_turns(uuid)
to authenticated;


-- What's available -----------------------------------------------------------------------------

-- As in add_quiz.sql, plus the game: whether the switch is on and the player isn't suspended or
-- banned. Whom they can play with, and at which levels, is for the functions above to say.
create or replace function public.get_feature_availability()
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
    select 'tic_tac_toe'::text, private.feature_is_on('tic_tac_toe') and private.can_meet_players(me)
    union all
    select 'ai_companion'::text, private.ai_companion_ready() and private.can_use_ai_companion(me)
    union all
    select 'adult_area'::text, private.feature_is_on('adult_area') and private.can_meet_players(me)
    union all
    select 'quiz'::text, private.feature_is_on('quiz') and not private.is_restricted(me)
    union all
    select 'truth_or_dare'::text, private.feature_is_on('truth_or_dare') and not private.is_restricted(me);
end;
$$;


-- When two players can no longer play together -------------------------------------------------

-- Ends those of `game_ids` that are invited, being set up or played, as `reason`. An invitation
-- that had already run out is marked expired instead.
create function private.end_truth_or_dare_games(game_ids uuid[], reason text)
returns void
language sql
set search_path = ''
as $$
  update public.truth_or_dare_games g
  set status = case when g.status = 'invited' and g.expires_at <= now() then 'expired' else 'ended' end,
      closed_at = case when g.status = 'invited' and g.expires_at <= now() then g.expires_at else now() end,
      closed_reason = case when g.status = 'invited' and g.expires_at <= now() then 'expired' else end_truth_or_dare_games.reason end,
      proposed_level = null,
      proposed_by = null,
      updated_at = now()
  where g.id = any (end_truth_or_dare_games.game_ids)
    and g.status in ('invited', 'setup', 'active');
$$;

-- A block: every open game between the two ends. Blocks are made only by block_player(), which
-- locks the two players first, as the functions above do.
create function private.end_truth_or_dare_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_truth_or_dare_games(array(
    select g.id from public.truth_or_dare_games g
    where g.status in ('invited', 'setup', 'active')
      and least(g.player_one_id, g.player_two_id) = least(new.blocker_id, new.blocked_id)
      and greatest(g.player_one_id, g.player_two_id) = greatest(new.blocker_id, new.blocked_id)
  ), 'blocked');
  return null;
end;
$$;

-- A match has ended, for any reason: its games end.
create function private.end_truth_or_dare_with_match()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_truth_or_dare_games(array(
    select g.id from public.truth_or_dare_games g
    where g.match_id = new.id and g.status in ('invited', 'setup', 'active')
  ), 'match_ended');
  return null;
end;
$$;

-- A suspension or ban in force now: every open game the player has ends.
create function private.end_truth_or_dare_on_restriction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.lifted_at is not null
    or new.starts_at > clock_timestamp()
    or (new.ends_at is not null and new.ends_at <= clock_timestamp())
  then
    return null;
  end if;

  perform private.end_truth_or_dare_games(array(
    select g.id from public.truth_or_dare_games g
    where g.status in ('invited', 'setup', 'active') and new.user_id in (g.player_one_id, g.player_two_id)
  ), 'restricted');
  return null;
end;
$$;

-- Two players are no longer friends: their games as friends end.
create function private.end_truth_or_dare_with_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_truth_or_dare_games(array(
    select g.id from public.truth_or_dare_games g
    where g.context = 'friend'
      and g.status in ('invited', 'setup', 'active')
      and least(g.player_one_id, g.player_two_id) = old.player_one_id
      and greatest(g.player_one_id, g.player_two_id) = old.player_two_id
  ), 'friend_removed');
  return null;
end;
$$;

-- A room has closed: games from it end.
create function private.end_truth_or_dare_with_room()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_truth_or_dare_games(array(
    select g.id from public.truth_or_dare_games g
    where g.room_id = new.id and g.context = 'room' and g.status in ('invited', 'setup', 'active')
  ), 'room_closed');
  return null;
end;
$$;

revoke execute on function
  private.end_truth_or_dare_games(uuid[], text),
  private.end_truth_or_dare_on_block(),
  private.end_truth_or_dare_with_match(),
  private.end_truth_or_dare_on_restriction(),
  private.end_truth_or_dare_with_friendship(),
  private.end_truth_or_dare_with_room()
from public;

create trigger end_truth_or_dare_on_block
  after insert on public.player_blocks
  for each row execute function private.end_truth_or_dare_on_block();

create trigger end_truth_or_dare_with_match
  after update of status on public.matches
  for each row
  when (old.status = 'active' and new.status = 'ended')
  execute function private.end_truth_or_dare_with_match();

create trigger end_truth_or_dare_on_restriction
  after insert or update on public.moderation_actions
  for each row execute function private.end_truth_or_dare_on_restriction();

create trigger end_truth_or_dare_with_friendship
  after delete on public.friendships
  for each row execute function private.end_truth_or_dare_with_friendship();

create trigger end_truth_or_dare_with_room
  after update of status on public.game_rooms
  for each row
  when (old.status = 'active' and new.status = 'closed')
  execute function private.end_truth_or_dare_with_room();


-- Live updates ---------------------------------------------------------------------------------

-- On each player's private channel, 'player:<id>', which only they can join
-- (send_live_updates_privately.sql). As always, the message is empty: its event, 'truth_or_dare',
-- tells the app to read its games, and the one it's showing, again, through the functions above.
-- The spin's result is read the same way by both players, so both see the same.

-- A game or one of its turns changes: both players are told.
create function private.announce_truth_or_dare()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  players record;
begin
  if tg_table_name = 'truth_or_dare_turns' then
    select g.player_one_id, g.player_two_id into players
    from public.truth_or_dare_games g
    where g.id = new.game_id;
    if not found then
      return null;
    end if;
  elsif tg_op = 'DELETE' then
    select old.player_one_id, old.player_two_id into players;
  else
    select new.player_one_id, new.player_two_id into players;
  end if;

  perform realtime.send('{}'::jsonb, 'truth_or_dare', 'player:' || players.player_one_id::text, true);
  perform realtime.send('{}'::jsonb, 'truth_or_dare', 'player:' || players.player_two_id::text, true);
  return null;
end;
$$;

revoke execute on function private.announce_truth_or_dare() from public;

create trigger announce_truth_or_dare
  after insert or update or delete on public.truth_or_dare_games
  for each row execute function private.announce_truth_or_dare();

create trigger announce_truth_or_dare_turn
  after insert or update on public.truth_or_dare_turns
  for each row execute function private.announce_truth_or_dare();


-- Clean-up -------------------------------------------------------------------------------------

-- Each night: invitations nobody answered are marked expired, games nobody has played for a while
-- end, and old games are deleted, except between two players while one has an open report about
-- the other.
create function private.delete_old_truth_or_dare()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.truth_or_dare_settings;
begin
  select * into settings from private.truth_or_dare_settings;

  update public.truth_or_dare_games g
  set status = 'expired', closed_at = g.expires_at, closed_reason = 'expired', updated_at = now()
  where g.status = 'invited' and g.expires_at <= now();

  update public.truth_or_dare_games g
  set status = 'ended', closed_at = now(), closed_reason = 'inactive', proposed_level = null,
      proposed_by = null, updated_at = now()
  where g.status in ('setup', 'active')
    and g.updated_at < now() - make_interval(hours => settings.inactive_hours)
    and not exists (
      select 1 from public.truth_or_dare_turns t
      where t.game_id = g.id
        and greatest(t.spun_at, t.resolved_at) >= now() - make_interval(hours => settings.inactive_hours)
    );

  delete from public.truth_or_dare_games g
  where (
      (g.status = 'completed' and g.completed_at < now() - make_interval(days => settings.keep_completed_days))
      or (g.closed_at is not null and g.closed_at < now() - make_interval(days => settings.keep_closed_days))
    )
    and not private.under_report(g.player_one_id, g.player_two_id);
end;
$$;

revoke execute on function private.delete_old_truth_or_dare() from public;

select cron.schedule('delete-old-truth-or-dare', '50 3 * * *', 'select private.delete_old_truth_or_dare()');


-- The prompts ----------------------------------------------------------------------------------

-- Generated from src/content/truthOrDare: the same ids, kinds and levels. A test checks the two
-- agree.
insert into public.truth_or_dare_prompts (id, kind, level) values
  ('truth.laughed_until_you_cried', 'truth', 1),
  ('truth.smell_that_feels_like_home', 'truth', 1),
  ('truth.place_you_would_return_to', 'truth', 1),
  ('truth.first_live_show', 'truth', 1),
  ('truth.speciality_in_the_kitchen', 'truth', 1),
  ('truth.advice_you_still_follow', 'truth', 1),
  ('truth.last_first_time', 'truth', 1),
  ('truth.film_or_series_for_everyone', 'truth', 1),
  ('truth.small_win_this_week', 'truth', 1),
  ('truth.most_used_emoji', 'truth', 1),
  ('truth.embarrassing_moment_now_funny', 'truth', 2),
  ('truth.cheesy_song_you_know_by_heart', 'truth', 2),
  ('truth.swap_lives_with_someone_famous', 'truth', 2),
  ('truth.odd_food_combination', 'truth', 2),
  ('truth.most_random_online_search', 'truth', 2),
  ('truth.most_useless_talent', 'truth', 2),
  ('truth.pretended_to_be_an_expert', 'truth', 2),
  ('truth.role_in_a_zombie_apocalypse', 'truth', 2),
  ('truth.message_to_the_wrong_person', 'truth', 2),
  ('truth.biggest_fuss_over_nothing', 'truth', 2),
  ('truth.most_creative_chat_up_line', 'truth', 3),
  ('truth.secret_flirting_weapon', 'truth', 3),
  ('truth.outfit_that_boosts_confidence', 'truth', 3),
  ('truth.fictional_character_crush', 'truth', 3),
  ('truth.flirting_by_message_or_in_person', 'truth', 3),
  ('truth.secret_crush_kept_for_ages', 'truth', 3),
  ('truth.most_romantic_thing_you_did', 'truth', 3),
  ('truth.what_makes_you_blush', 'truth', 3),
  ('truth.flirting_noticed_much_later', 'truth', 3),
  ('truth.perfect_first_kiss_setting', 'truth', 3),
  ('truth.gesture_that_makes_you_feel_wanted', 'truth', 4),
  ('truth.hug_that_disarms_you', 'truth', 4),
  ('truth.tender_words_you_keep_to_yourself', 'truth', 4),
  ('truth.understood_without_explaining', 'truth', 4),
  ('truth.side_shown_only_with_trust', 'truth', 4),
  ('truth.beauty_of_someone_opening_up', 'truth', 4),
  ('truth.how_you_know_you_are_falling', 'truth', 4),
  ('truth.words_that_would_melt_you', 'truth', 4),
  ('truth.kiss_that_says_the_most', 'truth', 4),
  ('truth.showing_you_miss_someone', 'truth', 4),
  ('dare.mood_weather_forecast', 'dare', 1),
  ('dare.object_with_a_story', 'dare', 1),
  ('dare.hidden_small_talent', 'dare', 1),
  ('dare.mime_dream_job', 'dare', 1),
  ('dare.hometown_three_reasons', 'dare', 1),
  ('dare.two_truths_one_lie', 'dare', 1),
  ('dare.gold_medal_victory_pose', 'dare', 1),
  ('dare.hobby_without_hands', 'dare', 1),
  ('dare.motto_for_today', 'dare', 1),
  ('dare.good_morning_many_languages', 'dare', 1),
  ('dare.toothbrushing_opera', 'dare', 2),
  ('dare.tragic_to_do_list_monologue', 'dare', 2),
  ('dare.object_grumbles_about_life', 'dare', 2),
  ('dare.jingle_about_the_other_person', 'dare', 2),
  ('dare.celebrity_impression_guess', 'dare', 2),
  ('dare.funniest_face_ten_seconds', 'dare', 2),
  ('dare.signature_dance_move', 'dare', 2),
  ('dare.wildlife_documentary_narration', 'dare', 2),
  ('dare.tongue_twister_faster', 'dare', 2),
  ('dare.useless_superpower_origin', 'dare', 2),
  ('dare.slowest_charming_wink', 'dare', 3),
  ('dare.late_night_radio_compliment', 'dare', 3),
  ('dare.original_chat_up_line', 'dare', 3),
  ('dare.plan_perfect_date_for_two', 'dare', 3),
  ('dare.across_a_crowded_room_look', 'dare', 3),
  ('dare.romantic_film_line_delivery', 'dare', 3),
  ('dare.smile_as_travel_attraction', 'dare', 3),
  ('dare.period_drama_flirting', 'dare', 3),
  ('dare.eyebrow_teasing', 'dare', 3),
  ('dare.name_three_ways', 'dare', 3),
  ('dare.eye_contact_what_caught_you', 'dare', 4),
  ('dare.whisper_what_brings_closeness', 'dare', 4),
  ('dare.ideal_first_kiss_three_words', 'dare', 4),
  ('dare.blown_kiss_with_message', 'dare', 4),
  ('dare.describe_hug_you_would_give', 'dare', 4),
  ('dare.verse_for_this_moment', 'dare', 4),
  ('dare.love_letter_opening_lines', 'dare', 4),
  ('dare.what_charms_you_about_their_voice', 'dare', 4),
  ('dare.small_promise_you_can_keep', 'dare', 4),
  ('dare.hope_you_never_forget', 'dare', 4),
  ('special.what_you_have_in_common', 'special', 1),
  ('special.rare_thing_you_value_in_a_friendship', 'special', 1),
  ('special.what_to_know_about_you_from_the_start', 'special', 1),
  ('special.film_genre_of_your_duo', 'special', 2),
  ('special.guess_the_other_persons_habit', 'special', 2),
  ('special.who_would_get_lost_first', 'special', 2),
  ('special.one_word_for_the_other_persons_charm', 'special', 3),
  ('special.direct_subtle_or_playful_flirting', 'special', 3),
  ('special.moment_in_this_game_that_made_you_smile', 'special', 3),
  ('special.attraction_versus_connection', 'special', 4),
  ('special.simple_moment_over_grand_gestures', 'special', 4),
  ('special.taking_good_care_of_your_heart', 'special', 4),
  ('surprise.countdown_favourite_time_of_day', 'surprise', 1),
  ('surprise.rock_paper_scissors_best_of_three', 'surprise', 1),
  ('surprise.three_things_in_common_race', 'surprise', 1),
  ('surprise.staring_contest_first_blink', 'surprise', 2),
  ('surprise.mirror_game', 'surprise', 2),
  ('surprise.four_line_duet_song', 'surprise', 2),
  ('surprise.one_word_for_the_mood', 'surprise', 3),
  ('surprise.soundtrack_for_this_scene', 'surprise', 3),
  ('surprise.compliment_duel', 'surprise', 3),
  ('surprise.breathe_in_sync', 'surprise', 4),
  ('surprise.sweet_nicknames_for_each_other', 'surprise', 4),
  ('surprise.eyes_closed_picture_a_smile', 'surprise', 4);
