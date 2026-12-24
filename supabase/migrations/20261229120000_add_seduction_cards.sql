-- Cartas da Sedução: a second deck for the card game, with two options on every card, points,
-- levels both players agree to, and special cards (Milestone 3).
--
--   * The card game keeps its rooms, sessions and functions. A session now has a deck: 'classic'
--     (the game as it was, with game_cards) or 'seduction'. Everything about the classic deck is
--     unchanged, and old apps keep working: their set_ready() always means the classic deck.
--   * While getting ready, each player says which deck they want and, for Cartas da Sedução, the
--     highest level the game may reach: 1 Leve (+1), 2 Flertante (+2), 3 Provocante (+3). Neither
--     learns the other's choice, only the level the game is dealt at: the lower of the two. Level
--     3 needs both players to be able to enter the 18+ area (private.can_enter_area, as Verdade ou
--     Desafio's levels 3 and 4). If either stops being able to, the game drops to level 2 at its
--     next move. A player who changes the deck makes the other player ready again only if they
--     agree to it: the other player's "ready" is taken back.
--   * When both are ready, the server deals the deck, in an order kept where players can't read it
--     (private.seduction_card_decks): turn_count standard cards at or below the game's level,
--     those the two haven't had, or had longest ago, first; couples cards only to two players in
--     Modo Casal together; web-only cards only to two players whose apps both say they can show
--     them (there are none). special_count of the five special cards come before some of them.
--   * The players take turns, the one who sent the invitation first. Each turn: the player whose
--     turn it is draws; both see the same card, and the special card before it, if any. Whoever
--     the card says chooses option A or B (the player, or the other player after Troca de vez or
--     Escolha do parceiro; the server picks after Pergunta surpresa), and both see the choice at
--     once. Then the player who does it says it's done, and gets the option's level in points
--     (double after Carta coringa; both players after Desafio em dupla). Either player can skip
--     a card instead: no points, and nothing counts against anyone. Each request carries the
--     turn's number, so a second tap, a retry or both devices at once count once.
--   * Either player can lower the level at any time, at once and alone: cards above it leave the
--     deck, and a card on screen above it goes too, with no points and no penalty, and the same
--     player has the next turn. Going up takes a new game, which both choose for again.
--   * Either player can finish the game at any time. Restarting deals a new game with the same
--     deck and each player's last level. The game is complete when the deck runs out.
--   * Cards are ids, never text: each player reads them in their own language, from the app
--     (src/content/seductionCards). The catalogue below is generated from those files, and
--     tests/seductionCardsContent.test.ts checks the two agree.
--   * A game ends with its room, as before: the room closes when either player blocks the other,
--     is suspended or banned, or deletes their account (which deletes the room and its games).
--   * Nothing here is shown or done unless the 'seduction_cards' switch is on. It's off. With it
--     off, choosing the deck, drawing, choosing an option and resolving a card are refused
--     (seduction_cards_unavailable); a game already being played can still be read, lowered and
--     ended. The classic deck needs no switch, as before.
--
-- Players read a game through get_card_game(), one request with everything the app shows (the
-- classic card too), and change it only through the functions below, which check who is asking
-- and what the game is up to. Limits on requests are those that already exist: the game moves'
-- limit (private.count_game_action, through private.lock_room) for every move, 'conversation' for
-- reading.
--
-- Lock order, as everywhere in the card game: the room, then the game.
--
-- Also changed: private.mark_ready() (now the classic deck's case of mark_card_game_ready()),
-- restart_game() (keeps the deck), draw_card() and complete_turn() (classic deck only),
-- get_feature_availability() (plus 'seduction_cards') and the list of switch names.
--
-- To undo this: drop the trigger clear_card_turn on public.game_sessions; drop the tables
-- public.card_game_turns, private.seduction_card_decks and private.seduction_card_settings; drop
-- the functions created below; delete every session with deck 'seduction'; drop the columns added
-- to public.game_sessions, and the table public.seduction_cards; restore private.mark_ready(),
-- restart_game(), draw_card() and complete_turn() from create_card_game.sql, and
-- get_feature_availability() from harden_view_once_photos.sql; delete the 'seduction_cards'
-- switch and put back feature_switches_name_known as in harden_view_once_photos.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards'
    )
  );

-- Off. Turning it on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values ('seduction_cards', false);


-- Settings -------------------------------------------------------------------------------------

create table private.seduction_card_settings (
  id boolean primary key default true,
  -- How many standard cards a game deals, one a turn: fewer if the two can't be dealt that many.
  turn_count integer not null default 16,
  -- How many special cards come with them, each just before a standard card.
  special_count integer not null default 3,
  updated_at timestamptz not null default now(),
  constraint seduction_card_settings_one_row check (id),
  constraint seduction_card_settings_limits check (
    turn_count between 4 and 60 and special_count between 0 and 5 and special_count < turn_count
  )
);

insert into private.seduction_card_settings default values;

revoke all on private.seduction_card_settings from public, anon, authenticated;


-- The catalogue --------------------------------------------------------------------------------

-- Ids only: the texts, in every language, are the app's. A card's levels are its options' points.
-- Never change an id; to retire a card, make it inactive.
create table public.seduction_cards (
  id text primary key,
  kind text not null,
  -- Standard cards only.
  category text,
  option_a_level smallint,
  option_b_level smallint,
  -- Special cards only.
  special_effect text,
  -- Whether the card offers an optional view-once photo. It earns no points.
  has_photo boolean not null default false,
  -- general: levels 1 and 2. restricted: a level 3 option, mature and never explicit, for two
  -- players who can both enter the 18+ area. web_only: reviewed for the website only, dealt only
  -- to two players whose apps both say they can show it (there are none).
  classification text not null default 'general',
  is_active boolean not null default true,
  constraint seduction_cards_kind_known check (kind in ('standard', 'special')),
  constraint seduction_cards_id_format check (
    (kind = 'standard' and id ~ '^(romance|flirt|provocative|couples)\.[a-z][a-z0-9_]{0,59}$'
      and category = split_part(id, '.', 1))
    or (kind = 'special' and id ~ '^special\.[a-z_]{1,40}$' and special_effect = split_part(id, '.', 2))
  ),
  constraint seduction_cards_standard check (
    kind <> 'standard' or (
      category in ('romance', 'flirt', 'provocative', 'couples')
      and option_a_level between 1 and 3
      and option_b_level between 1 and 3
      and special_effect is null
    )
  ),
  constraint seduction_cards_special check (
    kind <> 'special' or (
      special_effect in (
        'swap_turn', 'partner_choice', 'surprise_question', 'wild_card', 'pair_challenge'
      )
      and category is null and option_a_level is null and option_b_level is null
      and not has_photo and classification = 'general'
    )
  ),
  constraint seduction_cards_classification_known check (
    classification in ('general', 'restricted', 'web_only')
  ),
  -- A level 3 option makes a card restricted, unless it's for the website only.
  constraint seduction_cards_classification_matches_levels check (
    kind <> 'standard' or classification = 'web_only'
    or (classification = 'restricted') = (greatest(option_a_level, option_b_level) = 3)
  )
);

-- Generated from src/content/seductionCards: the same ids, levels and photos.
insert into public.seduction_cards
  (id, kind, category, option_a_level, option_b_level, special_effect, has_photo, classification)
values
  ('romance.first_impression', 'standard', 'romance', 1, 2, null, false, 'general'),
  ('romance.perfect_date', 'standard', 'romance', 1, 1, null, true, 'general'),
  ('romance.song_for_you', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.little_gestures', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.three_words', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.ideal_sunday', 'standard', 'romance', 1, 1, null, true, 'general'),
  ('romance.love_language', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.romantic_memory', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.love_story_film', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.noticed_something', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.getaway', 'standard', 'romance', 1, 1, null, false, 'general'),
  ('romance.cook_to_impress', 'standard', 'romance', 1, 1, null, true, 'general'),
  ('romance.pet_name', 'standard', 'romance', 1, 2, null, false, 'general'),
  ('romance.what_you_see', 'standard', 'romance', 1, 2, null, false, 'general'),
  ('romance.love_letter', 'standard', 'romance', 1, 2, null, false, 'general'),
  ('flirt.pickup_line', 'standard', 'flirt', 1, 2, null, false, 'general'),
  ('flirt.most_attractive', 'standard', 'flirt', 2, 2, null, false, 'general'),
  ('flirt.charming_voice', 'standard', 'flirt', 1, 2, null, false, 'general'),
  ('flirt.without_words', 'standard', 'flirt', 2, 2, null, false, 'general'),
  ('flirt.wink', 'standard', 'flirt', 1, 2, null, true, 'general'),
  ('flirt.crush', 'standard', 'flirt', 2, 2, null, false, 'general'),
  ('flirt.unforgettable_compliment', 'standard', 'flirt', 1, 2, null, false, 'general'),
  ('flirt.first_message', 'standard', 'flirt', 2, 2, null, false, 'general'),
  ('flirt.dance_floor', 'standard', 'flirt', 1, 2, null, true, 'general'),
  ('flirt.keep_the_mystery', 'standard', 'flirt', 2, 2, null, false, 'general'),
  ('flirt.bold_move', 'standard', 'flirt', 2, 2, null, false, 'general'),
  ('flirt.hold_the_gaze', 'standard', 'flirt', 1, 2, null, false, 'general'),
  ('flirt.smiling_at_the_screen', 'standard', 'flirt', 2, 2, null, true, 'general'),
  ('flirt.first_move', 'standard', 'flirt', 1, 2, null, false, 'general'),
  ('flirt.chemistry', 'standard', 'flirt', 2, 2, null, false, 'general'),
  ('provocative.unshared_wish', 'standard', 'provocative', 1, 3, null, false, 'restricted'),
  ('provocative.weak_spot', 'standard', 'provocative', 2, 3, null, false, 'restricted'),
  ('provocative.perfect_kiss', 'standard', 'provocative', 2, 3, null, false, 'restricted'),
  ('provocative.slowly', 'standard', 'provocative', 2, 3, null, false, 'restricted'),
  ('provocative.boldest_date', 'standard', 'provocative', 3, 3, null, false, 'restricted'),
  ('provocative.seduction_style', 'standard', 'provocative', 2, 3, null, false, 'restricted'),
  ('provocative.daring_secret', 'standard', 'provocative', 3, 3, null, false, 'restricted'),
  ('provocative.double_meaning', 'standard', 'provocative', 2, 3, null, false, 'restricted'),
  ('provocative.beyond_looks', 'standard', 'provocative', 3, 3, null, false, 'restricted'),
  ('provocative.unforgettable_night', 'standard', 'provocative', 2, 3, null, false, 'restricted'),
  ('provocative.confession', 'standard', 'provocative', 3, 3, null, false, 'restricted'),
  ('provocative.rule_to_break', 'standard', 'provocative', 3, 3, null, false, 'restricted'),
  ('provocative.slow_burn', 'standard', 'provocative', 2, 3, null, false, 'restricted'),
  ('provocative.seductive_line', 'standard', 'provocative', 3, 3, null, false, 'restricted'),
  ('provocative.look_as_invitation', 'standard', 'provocative', 3, 3, null, false, 'restricted'),
  ('couples.how_we_met', 'standard', 'couples', 1, 2, null, false, 'general'),
  ('couples.secret_name', 'standard', 'couples', 1, 2, null, false, 'general'),
  ('couples.thank_you', 'standard', 'couples', 1, 2, null, false, 'general'),
  ('couples.future_dream', 'standard', 'couples', 1, 2, null, true, 'general'),
  ('couples.mirror_habit', 'standard', 'couples', 2, 2, null, false, 'general'),
  ('couples.promises', 'standard', 'couples', 2, 2, null, true, 'general'),
  ('couples.eyes_minute', 'standard', 'couples', 2, 2, null, false, 'general'),
  ('couples.date_night', 'standard', 'couples', 2, 3, null, false, 'restricted'),
  ('couples.surprise_plan', 'standard', 'couples', 2, 3, null, false, 'restricted'),
  ('couples.closer', 'standard', 'couples', 2, 3, null, false, 'restricted'),
  ('special.swap_turn', 'special', null, null, null, 'swap_turn', false, 'general'),
  ('special.partner_choice', 'special', null, null, null, 'partner_choice', false, 'general'),
  ('special.surprise_question', 'special', null, null, null, 'surprise_question', false, 'general'),
  ('special.wild_card', 'special', null, null, null, 'wild_card', false, 'general'),
  ('special.pair_challenge', 'special', null, null, null, 'pair_challenge', false, 'general');

-- Players have no rights on it: the app has the cards, and get_card_game() says which is in play.
alter table public.seduction_cards enable row level security;
revoke all on public.seduction_cards from public, anon, authenticated;
grant select on public.seduction_cards to service_role;


-- Sessions -------------------------------------------------------------------------------------

alter table public.game_sessions
  add column deck text not null default 'classic',
  -- The level the game is dealt at, once it has started. Cartas da Sedução only.
  add column level smallint,
  -- Each player's own choice of the highest level. Never shown to the other player.
  add column player_one_level smallint,
  add column player_two_level smallint,
  -- Whether each player's app can show web-only cards.
  add column player_one_web_content boolean not null default false,
  add column player_two_web_content boolean not null default false,
  -- Whether the deck has couples cards: the two were in Modo Casal together when it was dealt.
  add column couples_cards boolean not null default false,
  -- The turn being played, once its card is drawn: the card, the special card before it, who
  -- chooses the option, who does it ('current', the player whose turn it is; 'partner'; 'both'),
  -- what its points are multiplied by, and the option chosen.
  add column turn_card_id text references public.seduction_cards (id),
  add column turn_special_id text references public.seduction_cards (id),
  add column turn_chooser_id uuid,
  add column turn_actor text,
  add column turn_multiplier smallint,
  add column turn_option text,
  add column turn_drawn_at timestamptz,
  add column player_one_score integer not null default 0,
  add column player_two_score integer not null default 0,
  add constraint game_sessions_deck_known check (deck in ('classic', 'seduction')),
  add constraint game_sessions_levels_known check (
    level between 1 and 3 and player_one_level between 1 and 3 and player_two_level between 1 and 3
  ),
  add constraint game_sessions_classic_unchanged check (
    deck = 'seduction' or (
      level is null and player_one_level is null and player_two_level is null
      and turn_card_id is null and player_one_score = 0 and player_two_score = 0
    )
  ),
  add constraint game_sessions_seduction_has_no_classic_card check (
    deck = 'classic' or current_card_id is null
  ),
  add constraint game_sessions_level_once_started check (
    deck = 'classic' or started_at is null or level is not null
  ),
  -- A turn is open exactly while its card is the last drawn and not yet completed.
  add constraint game_sessions_turn_matches_cards check (
    deck = 'classic' or (
      (turn_card_id is not null) = (cardinality(drawn_card_ids) > completed_turns)
      and (turn_card_id is null or turn_card_id = drawn_card_ids[cardinality(drawn_card_ids)])
    )
  ),
  add constraint game_sessions_turn_complete check (
    (turn_card_id is null) = (turn_chooser_id is null)
    and (turn_card_id is null) = (turn_actor is null)
    and (turn_card_id is null) = (turn_multiplier is null)
    and (turn_card_id is null) = (turn_drawn_at is null)
    and (turn_card_id is not null or (turn_special_id is null and turn_option is null))
    and (turn_card_id is null or status = 'active')
    and turn_actor in ('current', 'partner', 'both')
    and turn_multiplier in (1, 2)
    and turn_option in ('a', 'b')
    and turn_chooser_id in (player_one_id, player_two_id)
  ),
  add constraint game_sessions_scores_count_up check (player_one_score >= 0 and player_two_score >= 0);

-- Which cards two players have had before: their earlier games of Cartas da Sedução.
create index game_sessions_seduction_players_idx
  on public.game_sessions (player_one_id, player_two_id)
  where deck = 'seduction';
create index game_sessions_turn_card_idx on public.game_sessions (turn_card_id)
  where turn_card_id is not null;
create index game_sessions_turn_special_idx on public.game_sessions (turn_special_id)
  where turn_special_id is not null;

-- The cards still to come in each game, in order, and the special card before each, if any. Only
-- the database reads it: the rest of the deck stays a surprise. A card leaves it when it's drawn,
-- or when the level goes below it.
create table private.seduction_card_decks (
  session_id uuid not null references public.game_sessions (id) on delete cascade,
  position integer not null,
  card_id text not null references public.seduction_cards (id),
  special_id text references public.seduction_cards (id),
  primary key (session_id, position)
);

create index seduction_card_decks_card_idx on private.seduction_card_decks (card_id);
create index seduction_card_decks_special_idx on private.seduction_card_decks (special_id)
  where special_id is not null;

revoke all on private.seduction_card_decks from public, anon, authenticated, service_role;

-- Every turn played, in order: what was drawn and chosen, how it ended, and the points it gave.
-- done: the player who did it said so. skipped: either player skipped it. removed: the level went
-- below the card while it was on screen.
create table public.card_game_turns (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions (id) on delete cascade,
  turn_number integer not null,
  -- The player whose turn it was.
  player_id uuid not null references public.profiles (id) on delete cascade,
  card_id text not null references public.seduction_cards (id),
  special_id text references public.seduction_cards (id),
  chooser_id uuid not null references public.profiles (id) on delete cascade,
  actor text not null,
  multiplier smallint not null,
  option text,
  outcome text not null,
  player_one_points integer not null default 0,
  player_two_points integer not null default 0,
  resolved_by uuid references public.profiles (id) on delete set null,
  drawn_at timestamptz not null,
  resolved_at timestamptz not null default now(),
  constraint card_game_turns_turn_key unique (session_id, turn_number),
  constraint card_game_turns_turn_positive check (turn_number > 0),
  constraint card_game_turns_actor_known check (actor in ('current', 'partner', 'both')),
  constraint card_game_turns_multiplier_known check (multiplier in (1, 2)),
  constraint card_game_turns_option_known check (option in ('a', 'b')),
  constraint card_game_turns_outcome_known check (outcome in ('done', 'skipped', 'removed')),
  -- Points only for a card done, with an option chosen.
  constraint card_game_turns_points check (
    player_one_points between 0 and 6 and player_two_points between 0 and 6
    and (outcome = 'done' or (player_one_points = 0 and player_two_points = 0))
    and (outcome <> 'done' or option is not null)
  )
);

create index card_game_turns_player_idx on public.card_game_turns (player_id);
create index card_game_turns_chooser_idx on public.card_game_turns (chooser_id);
create index card_game_turns_resolved_by_idx on public.card_game_turns (resolved_by)
  where resolved_by is not null;
create index card_game_turns_card_idx on public.card_game_turns (card_id);
create index card_game_turns_special_idx on public.card_game_turns (special_id)
  where special_id is not null;

-- Players read turns only through get_card_game() and get_card_game_turns(). Moderators can read
-- them with the secret key.
alter table public.card_game_turns enable row level security;
revoke all on public.card_game_turns from public, anon, authenticated;
grant select on public.card_game_turns to service_role;

-- A game that stops being played (finished, restarted, its room closed) has no turn on screen:
-- the turn's columns are cleared however it stopped, by these functions or create_card_game.sql's.
-- A turn left open earns nothing and isn't recorded.
create function private.clear_card_turn()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status <> 'active' and new.turn_card_id is not null then
    new.turn_card_id := null;
    new.turn_special_id := null;
    new.turn_chooser_id := null;
    new.turn_actor := null;
    new.turn_multiplier := null;
    new.turn_option := null;
    new.turn_drawn_at := null;
    -- The card drawn wasn't completed: it doesn't count as drawn.
    new.drawn_card_ids := new.drawn_card_ids[1:new.completed_turns];
  end if;
  return new;
end;
$$;

revoke execute on function private.clear_card_turn() from public;

create trigger clear_card_turn
  before update of status on public.game_sessions
  for each row execute function private.clear_card_turn();


-- Helpers --------------------------------------------------------------------------------------

-- The highest level a player may choose: 3 if they can enter the 18+ area now, otherwise 2.
create function private.seduction_max_level(player uuid)
returns smallint
language sql
stable
set search_path = ''
as $$
  select case when private.can_enter_area(seduction_max_level.player) then 3 else 2 end::smallint;
$$;

-- A standard card's level: its higher option's.
create function private.seduction_card_level(card public.seduction_cards)
returns smallint
language sql
immutable
set search_path = ''
as $$
  select greatest(card.option_a_level, card.option_b_level);
$$;

-- How many cards are still to come in a game.
create function private.seduction_cards_left(game public.game_sessions)
returns integer
language sql
stable
set search_path = ''
as $$
  select count(*)::integer from private.seduction_card_decks d where d.session_id = game.id;
$$;

-- Deals a game that has just started: turn_count standard cards the two can be dealt at the
-- game's level, those they haven't had, or had longest ago, first, in a random order; then
-- special_count special cards, each before a different one of them. Returns how many cards.
create function private.deal_seduction_cards(game public.game_sessions)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  settings private.seduction_card_settings;
  dealt integer;
begin
  select * into settings from private.seduction_card_settings;

  insert into private.seduction_card_decks (session_id, position, card_id)
  select game.id, row_number() over (order by random()), chosen.id
  from (
    select c.id
    from public.seduction_cards c
    left join lateral (
      select max(t.resolved_at) as last_had
      from public.card_game_turns t
      join public.game_sessions s on s.id = t.session_id
      where t.card_id = c.id
        and s.deck = 'seduction'
        and (
          (s.player_one_id = game.player_one_id and s.player_two_id = game.player_two_id)
          or (s.player_one_id = game.player_two_id and s.player_two_id = game.player_one_id)
        )
    ) had on true
    where c.kind = 'standard'
      and c.is_active
      and private.seduction_card_level(c) <= game.level
      and (c.category <> 'couples' or game.couples_cards)
      and (c.classification <> 'web_only'
        or (game.player_one_web_content and game.player_two_web_content))
    order by had.last_had nulls first, random()
    limit settings.turn_count
  ) chosen;

  get diagnostics dealt = row_count;
  if dealt = 0 then
    raise exception 'deck_unavailable';
  end if;

  -- The special cards, never before the first card: the first turn is an ordinary one.
  update private.seduction_card_decks d
  set special_id = picked.special_id
  from (
    select s.id as special_id, p.position
    from (
      select c.id, row_number() over (order by random()) as n
      from public.seduction_cards c
      where c.kind = 'special' and c.is_active
    ) s
    join (
      select d2.position, row_number() over (order by random()) as n
      from private.seduction_card_decks d2
      where d2.session_id = game.id and d2.position > 1
    ) p on p.n = s.n
    where s.n <= settings.special_count
  ) picked
  where d.session_id = game.id and d.position = picked.position;

  return dealt;
end;
$$;

-- Marks a player as ready, or not, for the next game in a room, with the deck and, for Cartas da
-- Sedução, the highest level they choose and whether their app can show web-only cards. The game
-- starts once both are ready for the same deck. The room is locked.
create function private.mark_card_game_ready(
  room public.game_rooms,
  player uuid,
  ready boolean,
  deck text,
  level smallint,
  web_content boolean
)
returns void
language plpgsql
set search_path = ''
as $$
declare
  game public.game_sessions;
  is_one boolean := mark_card_game_ready.player = room.player_one_id;
  game_level smallint;
begin
  if mark_card_game_ready.deck = 'seduction' then
    if not private.feature_is_on('seduction_cards') then
      raise exception 'seduction_cards_unavailable';
    end if;
    if mark_card_game_ready.level is null or mark_card_game_ready.level not between 1 and 3 then
      raise exception 'invalid_request';
    end if;
    if mark_card_game_ready.level > private.seduction_max_level(mark_card_game_ready.player) then
      raise exception 'level_unavailable';
    end if;
  end if;

  select s.* into game
  from public.game_sessions s
  where s.room_id = room.id and s.status in ('waiting', 'active')
  for update;

  if not found then
    insert into public.game_sessions as s (room_id, player_one_id, player_two_id, deck)
    values (room.id, room.player_one_id, room.player_two_id, mark_card_game_ready.deck)
    returning s.* into game;
  elsif game.status = 'active' then
    -- It has started already.
    return;
  elsif game.deck <> mark_card_game_ready.deck then
    -- Another deck: the other player hasn't agreed to it, so they're no longer ready.
    update public.game_sessions s
    set deck = mark_card_game_ready.deck,
        player_one_ready = case when is_one then s.player_one_ready else false end,
        player_two_ready = case when is_one then false else s.player_two_ready end,
        player_one_level = null,
        player_two_level = null
    where s.id = game.id
    returning s.* into game;
  end if;

  update public.game_sessions s
  set player_one_ready = case when is_one then mark_card_game_ready.ready else s.player_one_ready end,
      player_two_ready = case when is_one then s.player_two_ready else mark_card_game_ready.ready end,
      player_one_level = case
        when is_one and s.deck = 'seduction' then mark_card_game_ready.level else s.player_one_level end,
      player_two_level = case
        when not is_one and s.deck = 'seduction' then mark_card_game_ready.level else s.player_two_level end,
      player_one_web_content = case
        when is_one then coalesce(mark_card_game_ready.web_content, false) else s.player_one_web_content end,
      player_two_web_content = case
        when is_one then s.player_two_web_content else coalesce(mark_card_game_ready.web_content, false) end
  where s.id = game.id
  returning s.* into game;

  if not (game.player_one_ready and game.player_two_ready) then
    return;
  end if;

  if game.deck = 'classic' then
    -- As in create_card_game.sql. The player who sent the invitation goes first.
    update public.game_sessions s
    set status = 'active',
        current_player_id = s.player_one_id,
        deck_size = (select count(*) from private.cards_left(game)),
        started_at = now()
    where s.id = game.id;
    return;
  end if;

  -- The lower of the two choices, and never above what both may play now.
  game_level := least(
    game.player_one_level, game.player_two_level,
    private.seduction_max_level(game.player_one_id),
    private.seduction_max_level(game.player_two_id)
  );
  update public.game_sessions s
  set status = 'active',
      current_player_id = s.player_one_id,
      level = game_level,
      couples_cards = coalesce(
        private.couple_open(private.couple_of(s.player_one_id, s.player_two_id)), false
      ),
      started_at = now()
  where s.id = game.id
  returning s.* into game;

  update public.game_sessions s
  set deck_size = private.deal_seduction_cards(game)
  where s.id = game.id;
end;
$$;

-- As in create_card_game.sql, for the classic deck: what old apps' set_ready() means.
create or replace function private.mark_ready(room public.game_rooms, player uuid, ready boolean)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform private.mark_card_game_ready(room, player, ready, 'classic', null, false);
end;
$$;

-- Ends the turn on screen with `outcome`, giving its points, and passes the turn to the other
-- player, or, for a card removed, keeps it with the same one. After the last card, the game is
-- complete. `player` is who ended it, if anyone did. Returns the game as it is now.
create function private.finish_card_turn(
  game public.game_sessions,
  outcome text,
  player uuid,
  one_points integer,
  two_points integer
)
returns public.game_sessions
language plpgsql
set search_path = ''
as $$
declare
  is_last boolean;
  changed public.game_sessions;
begin
  insert into public.card_game_turns (
    session_id, turn_number, player_id, card_id, special_id, chooser_id, actor, multiplier,
    option, outcome, player_one_points, player_two_points, resolved_by, drawn_at
  )
  values (
    game.id, game.completed_turns + 1, game.current_player_id, game.turn_card_id,
    game.turn_special_id, game.turn_chooser_id, game.turn_actor, game.turn_multiplier,
    game.turn_option, outcome, one_points, two_points, player, game.turn_drawn_at
  );

  is_last := private.seduction_cards_left(game) = 0;

  update public.game_sessions s
  set completed_turns = s.completed_turns + 1,
      player_one_score = s.player_one_score + one_points,
      player_two_score = s.player_two_score + two_points,
      turn_card_id = null,
      turn_special_id = null,
      turn_chooser_id = null,
      turn_actor = null,
      turn_multiplier = null,
      turn_option = null,
      turn_drawn_at = null,
      current_player_id = case
        when is_last then null
        when outcome = 'removed' then s.current_player_id
        when s.current_player_id = s.player_one_id then s.player_two_id
        else s.player_one_id
      end,
      status = case when is_last then 'completed' else 'active' end,
      finished_at = case when is_last then now() end
  where s.id = game.id
  returning s.* into changed;
  return changed;
end;
$$;

-- Puts a locked game at `new_level`, if that's lower than it is, and makes it `player`'s own
-- choice too, if a player is given: the cards above it leave the deck, and a card on screen above
-- it is removed, with no points, and the same player has the next turn. Returns the game as it
-- is now.
create function private.lower_card_game(game public.game_sessions, new_level smallint, player uuid)
returns public.game_sessions
language plpgsql
set search_path = ''
as $$
declare
  changed public.game_sessions;
begin
  if game.deck <> 'seduction' or game.status <> 'active' or new_level >= game.level then
    return game;
  end if;

  update public.game_sessions s
  set level = new_level,
      player_one_level = case when s.player_one_id = player then new_level else s.player_one_level end,
      player_two_level = case when s.player_two_id = player then new_level else s.player_two_level end
  where s.id = game.id
  returning s.* into changed;

  delete from private.seduction_card_decks d
  using public.seduction_cards c
  where d.session_id = changed.id
    and c.id = d.card_id
    and private.seduction_card_level(c) > new_level;

  if changed.turn_card_id is not null and (
    select private.seduction_card_level(c) from public.seduction_cards c where c.id = changed.turn_card_id
  ) > new_level then
    return private.finish_card_turn(changed, 'removed', player, 0, 0);
  end if;

  -- Nothing left to play.
  if changed.turn_card_id is null and private.seduction_cards_left(changed) = 0 then
    update public.game_sessions s
    set status = 'completed', current_player_id = null, finished_at = now()
    where s.id = changed.id
    returning s.* into changed;
  end if;
  return changed;
end;
$$;

-- Keeps a locked game within what both players can be dealt now: above level 2 only while both
-- can enter the 18+ area. Returns the game as it is now.
create function private.fit_card_game(game public.game_sessions)
returns public.game_sessions
language plpgsql
set search_path = ''
as $$
declare
  allowed smallint;
begin
  if game.deck <> 'seduction' or game.status <> 'active' or game.level <= 2 then
    return game;
  end if;
  allowed := least(
    private.seduction_max_level(game.player_one_id),
    private.seduction_max_level(game.player_two_id)
  );
  if game.level > allowed then
    return private.lower_card_game(game, allowed, null);
  end if;
  return game;
end;
$$;

-- Stops a move while Cartas da Sedução is switched off: drawing, choosing and resolving a card.
-- Reading a game, lowering its level and ending it never wait for the switch, so a game already
-- being played when the switch goes off can still be made milder or ended.
create function private.require_seduction_cards(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if player is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('seduction_cards') then
    raise exception 'seduction_cards_unavailable';
  end if;
end;
$$;

-- A Cartas da Sedução game the player is in, locked, and being played: what every move starts
-- with, before private.fit_card_game().
create function private.lock_seduction_game(session_id uuid, player uuid)
returns public.game_sessions
language plpgsql
set search_path = ''
as $$
declare
  game public.game_sessions;
begin
  if player is null then
    raise exception 'not_logged_in';
  end if;
  game := private.lock_game(session_id, player);
  if game.deck <> 'seduction' then
    raise exception 'invalid_request';
  end if;
  if game.status <> 'active' then
    raise exception 'game_not_active';
  end if;
  return game;
end;
$$;

-- Whether fitting a game (private.fit_card_game) moved it on: it removed the card on screen or
-- completed the game. The move asked for is then out of date, and it stops without an error, so
-- what fitting did is kept; both apps read the game again.
create function private.card_game_moved(before public.game_sessions, after public.game_sessions)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select after.status <> before.status or after.completed_turns <> before.completed_turns;
$$;

-- Stops unless `turn` is the turn being played. They say which turn they think it is, so a
-- repeated or delayed request can't act on a later one.
create function private.require_card_turn(game public.game_sessions, turn integer)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if turn is distinct from game.completed_turns + 1 then
    raise exception 'turn_over';
  end if;
end;
$$;

-- The integration point for view-once photos in the card game: what a player sees of a game's
-- photos. Nothing here; add_photos_to_card_game.sql fills it in.
create function private.card_game_photos_for(viewer uuid, game public.game_sessions)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select null::jsonb;
$$;

revoke execute on function
  private.seduction_max_level(uuid),
  private.seduction_card_level(public.seduction_cards),
  private.seduction_cards_left(public.game_sessions),
  private.deal_seduction_cards(public.game_sessions),
  private.mark_card_game_ready(public.game_rooms, uuid, boolean, text, smallint, boolean),
  private.finish_card_turn(public.game_sessions, text, uuid, integer, integer),
  private.lower_card_game(public.game_sessions, smallint, uuid),
  private.fit_card_game(public.game_sessions),
  private.require_seduction_cards(uuid),
  private.lock_seduction_game(uuid, uuid),
  private.card_game_moved(public.game_sessions, public.game_sessions),
  private.require_card_turn(public.game_sessions, integer),
  private.card_game_photos_for(uuid, public.game_sessions)
from public;


-- For players: getting ready -------------------------------------------------------------------

-- Says whether this player is ready for the next game in a room, and with which deck: 'classic',
-- or 'seduction' with the highest level they choose, 1 to 3. Saying it again with another level
-- changes their choice. `web_content` says whether the app can show web-only cards. The game
-- starts by itself once both are ready for the same deck.
create function public.set_card_game_ready(
  room_id uuid,
  deck text,
  ready boolean,
  level integer default null,
  web_content boolean default false
)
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
  if set_card_game_ready.deck is null or set_card_game_ready.deck not in ('classic', 'seduction')
    or set_card_game_ready.ready is null
    or (set_card_game_ready.level is not null and set_card_game_ready.level not between 1 and 3)
  then
    raise exception 'invalid_request';
  end if;
  if set_card_game_ready.deck = 'seduction' and not private.feature_is_on('seduction_cards') then
    raise exception 'seduction_cards_unavailable';
  end if;

  perform private.mark_card_game_ready(
    private.lock_room(set_card_game_ready.room_id, me),
    me,
    set_card_game_ready.ready,
    set_card_game_ready.deck,
    set_card_game_ready.level::smallint,
    coalesce(set_card_game_ready.web_content, false)
  );
end;
$$;

-- As in create_card_game.sql, and the new game has the same deck, with this player ready at their
-- last level. If Cartas da Sedução has been switched off since, the new game is a classic one.
create or replace function public.restart_game(session_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  room public.game_rooms;
  my_level smallint;
  web boolean;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  game := private.lock_game(restart_game.session_id, me);

  update public.game_sessions s
  set status = 'abandoned', current_player_id = null, current_card_id = null, finished_at = now()
  where s.id = game.id and s.status = 'active';

  select r.* into room from public.game_rooms r where r.id = game.room_id;
  if game.deck = 'seduction' and private.feature_is_on('seduction_cards') then
    my_level := least(
      coalesce(
        case when game.player_one_id = me then game.player_one_level else game.player_two_level end,
        game.level, 1
      ),
      private.seduction_max_level(me)
    );
    web := case when game.player_one_id = me then game.player_one_web_content
      else game.player_two_web_content end;
    perform private.mark_card_game_ready(room, me, true, 'seduction', my_level, web);
  else
    perform private.mark_card_game_ready(room, me, true, 'classic', null, false);
  end if;
end;
$$;

-- As in create_card_game.sql, for the classic deck only. An app that doesn't know Cartas da
-- Sedução can't draw from it.
create or replace function public.draw_card(session_id uuid, turn integer)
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
  if game.deck <> 'classic' then
    raise exception 'update_required';
  end if;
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

-- As in create_card_game.sql, for the classic deck only.
create or replace function public.complete_turn(session_id uuid, turn integer)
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
  if game.deck <> 'classic' then
    raise exception 'update_required';
  end if;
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


-- For players: turns ---------------------------------------------------------------------------

-- Draws the card for turn `turn`, which must be the player's: the next in the deck, and the
-- special card before it, if any, which says who chooses, who does it and what it's worth. After
-- Pergunta surpresa, the server picks the option too. Both players see the same.
create function public.draw_seduction_card(session_id uuid, turn integer)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  fitted public.game_sessions;
  next_card private.seduction_card_decks;
  effect text;
  partner uuid;
begin
  perform private.require_seduction_cards(me);
  game := private.lock_seduction_game(draw_seduction_card.session_id, me);
  fitted := private.fit_card_game(game);
  if private.card_game_moved(game, fitted) then
    return;
  end if;
  game := fitted;
  perform private.require_turn(game, me, draw_seduction_card.turn);
  if game.turn_card_id is not null then
    raise exception 'card_already_drawn';
  end if;

  select d.* into next_card
  from private.seduction_card_decks d
  where d.session_id = game.id
  order by d.position
  limit 1
  for update;
  if not found then
    raise exception 'deck_finished';
  end if;
  delete from private.seduction_card_decks d
  where d.session_id = game.id and d.position = next_card.position;

  select c.special_effect into effect
  from public.seduction_cards c
  where c.id = next_card.special_id;
  partner := case when game.player_one_id = me then game.player_two_id else game.player_one_id end;

  update public.game_sessions s
  set turn_card_id = next_card.card_id,
      turn_special_id = next_card.special_id,
      turn_chooser_id = case when effect in ('swap_turn', 'partner_choice') then partner else me end,
      turn_actor = case effect when 'swap_turn' then 'partner' when 'pair_challenge' then 'both'
        else 'current' end,
      turn_multiplier = case when effect = 'wild_card' then 2 else 1 end,
      turn_option = case when effect = 'surprise_question' then
        (array['a', 'b'])[1 + floor(random() * 2)::integer] end,
      turn_drawn_at = now(),
      drawn_card_ids = s.drawn_card_ids || next_card.card_id
  where s.id = game.id;
end;
$$;

-- Chooses option 'a' or 'b' of the card on screen in turn `turn`: only the player the card says
-- chooses. Choosing the same again changes nothing; the choice can't be changed.
create function public.choose_card_option(session_id uuid, turn integer, option text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  fitted public.game_sessions;
begin
  perform private.require_seduction_cards(me);
  if choose_card_option.option is null or choose_card_option.option not in ('a', 'b') then
    raise exception 'invalid_request';
  end if;
  game := private.lock_seduction_game(choose_card_option.session_id, me);
  fitted := private.fit_card_game(game);
  if private.card_game_moved(game, fitted) then
    return null;
  end if;
  game := fitted;
  perform private.require_card_turn(game, choose_card_option.turn);
  if game.turn_card_id is null then
    raise exception 'no_card_drawn';
  end if;
  if game.turn_option is not null then
    if game.turn_option = choose_card_option.option then
      return game.turn_option;
    end if;
    raise exception 'option_already_chosen';
  end if;
  if game.turn_chooser_id <> me then
    raise exception 'not_your_choice';
  end if;

  update public.game_sessions s
  set turn_option = choose_card_option.option
  where s.id = game.id;
  return choose_card_option.option;
end;
$$;

-- Ends turn `turn`: 'done', only once an option has been chosen and only by the player who does
-- it (either player after Desafio em dupla), which gives its points; or 'skipped', by either
-- player at any time, which gives none. Then it's the other player's turn, or the game is
-- complete after the last card.
create function public.resolve_card_turn(session_id uuid, turn integer, outcome text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  fitted public.game_sessions;
  points integer;
  doer uuid;
  one_points integer := 0;
  two_points integer := 0;
begin
  perform private.require_seduction_cards(me);
  if resolve_card_turn.outcome is null or resolve_card_turn.outcome not in ('done', 'skipped') then
    raise exception 'invalid_request';
  end if;
  game := private.lock_seduction_game(resolve_card_turn.session_id, me);
  fitted := private.fit_card_game(game);
  if private.card_game_moved(game, fitted) then
    return;
  end if;
  game := fitted;
  perform private.require_card_turn(game, resolve_card_turn.turn);
  if game.turn_card_id is null then
    raise exception 'no_card_drawn';
  end if;

  if resolve_card_turn.outcome = 'done' then
    if game.turn_option is null then
      raise exception 'option_not_chosen';
    end if;
    doer := case game.turn_actor
      when 'current' then game.current_player_id
      when 'partner' then case when game.current_player_id = game.player_one_id
        then game.player_two_id else game.player_one_id end
    end;
    if doer is not null and doer <> me then
      raise exception 'not_your_turn';
    end if;

    select case when game.turn_option = 'a' then c.option_a_level else c.option_b_level end
      * game.turn_multiplier
    into points
    from public.seduction_cards c
    where c.id = game.turn_card_id;

    if game.turn_actor = 'both' then
      one_points := points;
      two_points := points;
    elsif doer = game.player_one_id then
      one_points := points;
    else
      two_points := points;
    end if;
  end if;

  perform private.finish_card_turn(game, resolve_card_turn.outcome, me, one_points, two_points);
end;
$$;

-- Lowers the game to `level`, at once and alone, while it's being played: cards above it leave
-- the deck, and a card on screen above it is removed, with no points and no penalty. Going up
-- takes a new game. Returns the game's level.
create function public.lower_card_game_level(session_id uuid, level integer)
returns smallint
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
begin
  if lower_card_game_level.level is null or lower_card_game_level.level not between 1 and 3 then
    raise exception 'invalid_request';
  end if;
  game := private.fit_card_game(private.lock_seduction_game(lower_card_game_level.session_id, me));
  if game.status <> 'active' then
    return game.level;
  end if;
  if lower_card_game_level.level > game.level then
    raise exception 'level_unavailable';
  end if;
  game := private.lower_card_game(game, lower_card_game_level.level::smallint, me);
  return game.level;
end;
$$;


-- For players: reading -------------------------------------------------------------------------

-- The latest game in a room the player is in, with everything the app shows, in one request:
-- null if there hasn't been one. Never the other player's choice of level, only whether they've
-- made one, and never the cards still to come, only how many. Nothing for a suspended or banned
-- player, whose rooms have closed.
create function public.get_card_game(room_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  is_one boolean;
  classic_card jsonb;
  last_turn jsonb;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;
  perform private.take_allowance(me, 'conversation');

  if not exists (
    select 1 from public.game_rooms r
    where r.id = get_card_game.room_id and me in (r.player_one_id, r.player_two_id)
  ) then
    raise exception 'room_not_found';
  end if;

  select s.* into game
  from public.game_sessions s
  where s.room_id = get_card_game.room_id
  order by s.created_at desc
  limit 1;
  if not found then
    return null;
  end if;
  is_one := game.player_one_id = me;

  if game.current_card_id is not null then
    select jsonb_build_object(
      'id', c.id, 'category', c.category, 'text', c.body, 'translations', c.translations
    ) into classic_card
    from public.game_cards c
    where c.id = game.current_card_id;
  end if;

  if game.deck = 'seduction' then
    select jsonb_build_object(
      'turnNumber', t.turn_number,
      'playerId', t.player_id,
      'cardId', t.card_id,
      'specialId', t.special_id,
      'chooserId', t.chooser_id,
      'actor', t.actor,
      'multiplier', t.multiplier,
      'option', t.option,
      'outcome', t.outcome,
      'playerOnePoints', t.player_one_points,
      'playerTwoPoints', t.player_two_points
    ) into last_turn
    from public.card_game_turns t
    where t.session_id = game.id
    order by t.turn_number desc
    limit 1;
  end if;

  return jsonb_build_object(
    'id', game.id,
    'status', game.status,
    'deck', game.deck,
    'playerOneId', game.player_one_id,
    'playerTwoId', game.player_two_id,
    'playerOneReady', game.player_one_ready,
    'playerTwoReady', game.player_two_ready,
    'currentPlayerId', game.current_player_id,
    'completedTurns', game.completed_turns,
    'deckSize', game.deck_size,
    'startedAt', game.started_at,
    'finishedAt', game.finished_at,
    'card', classic_card,
    'level', game.level,
    'myLevel', case when is_one then game.player_one_level else game.player_two_level end,
    'partnerChoseLevel',
      (case when is_one then game.player_two_level else game.player_one_level end) is not null,
    'maxLevel', private.seduction_max_level(me),
    'couplesCards', game.couples_cards,
    'playerOneScore', game.player_one_score,
    'playerTwoScore', game.player_two_score,
    'cardsLeft', case when game.deck = 'seduction' then private.seduction_cards_left(game) end,
    'turn', case when game.turn_card_id is not null then jsonb_build_object(
      'cardId', game.turn_card_id,
      'specialId', game.turn_special_id,
      'chooserId', game.turn_chooser_id,
      'actor', game.turn_actor,
      'multiplier', game.turn_multiplier,
      'option', game.turn_option
    ) end,
    'lastTurn', last_turn,
    'photos', case when game.deck = 'seduction' then private.card_game_photos_for(me, game) end
  );
end;
$$;

-- Every turn of a Cartas da Sedução game the player is in, in order: for the results.
create function public.get_card_game_turns(session_id uuid)
returns table (
  turn_number integer,
  player_id uuid,
  card_id text,
  special_id text,
  chooser_id uuid,
  actor text,
  multiplier smallint,
  option text,
  outcome text,
  player_one_points integer,
  player_two_points integer,
  resolved_at timestamptz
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
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;
  perform private.take_allowance(me, 'conversation');
  if not exists (
    select 1 from public.game_sessions s
    where s.id = get_card_game_turns.session_id and me in (s.player_one_id, s.player_two_id)
  ) then
    raise exception 'game_not_found';
  end if;

  return query
    select t.turn_number, t.player_id, t.card_id, t.special_id, t.chooser_id, t.actor,
      t.multiplier, t.option, t.outcome, t.player_one_points, t.player_two_points, t.resolved_at
    from public.card_game_turns t
    where t.session_id = get_card_game_turns.session_id
    order by t.turn_number;
end;
$$;


-- Who can run what -----------------------------------------------------------------------------

revoke execute on function
  public.set_card_game_ready(uuid, text, boolean, integer, boolean),
  public.draw_seduction_card(uuid, integer),
  public.choose_card_option(uuid, integer, text),
  public.resolve_card_turn(uuid, integer, text),
  public.lower_card_game_level(uuid, integer),
  public.get_card_game(uuid),
  public.get_card_game_turns(uuid)
from public, anon, authenticated, service_role;

grant execute on function
  public.set_card_game_ready(uuid, text, boolean, integer, boolean),
  public.draw_seduction_card(uuid, integer),
  public.choose_card_option(uuid, integer, text),
  public.resolve_card_turn(uuid, integer, text),
  public.lower_card_game_level(uuid, integer),
  public.get_card_game(uuid),
  public.get_card_game_turns(uuid)
to authenticated;


-- What's available -----------------------------------------------------------------------------

-- As in harden_view_once_photos.sql, plus Cartas da Sedução: whether its switch is on and the
-- player isn't suspended or banned.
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
    select 'truth_or_dare'::text, private.feature_is_on('truth_or_dare') and not private.is_restricted(me)
    union all
    select 'couples_mode'::text, private.feature_is_on('couples_mode') and not private.is_restricted(me)
    union all
    select 'couple_activities'::text,
      private.feature_is_on('couples_mode') and private.feature_is_on('couple_activities')
        and not private.is_restricted(me)
    union all
    select 'view_once_photos'::text,
      private.feature_is_on('truth_or_dare') and private.feature_is_on('view_once_photos')
        and not private.is_restricted(me)
    union all
    select 'private_camera'::text,
      private.feature_is_on('truth_or_dare') and private.feature_is_on('view_once_photos')
        and private.feature_is_on('private_camera') and not private.is_restricted(me)
    union all
    select 'seduction_cards'::text,
      private.feature_is_on('seduction_cards') and not private.is_restricted(me);
end;
$$;
