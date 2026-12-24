-- Respostas na rodada: written answers, sent in the game, round by round, for two players who
-- aren't in the same place (Milestone 3, client feedback of 24 December 2026: "open your eyes and
-- tell what you saw", with nowhere to tell it).
--
--   * Not a chat. An answer belongs to one round of one game: a Verdade ou Desafio turn, or the
--     card on screen in Cartas da Sedução. Each player sends at most one per round, plain text,
--     at most max_length characters (300), and only while the round is being played. Once the
--     round is over, nothing more can be sent to it. Answers are never translated: each is shown
--     as it was written, in the language it was written in.
--   * Verdade ou Desafio. Each prompt now says how it's answered at a distance (response_type,
--     responders, choice_count, reveal_together), as in src/content/truthOrDare/responses.ts (a
--     test checks the two agree): a written answer by the player whose turn it is, or by both; one
--     of a few answers to choose from; a confirmation, with nothing written; a view-once photo
--     (as before); or in person only. A game is played at a distance unless both players say
--     they're together (set_truth_or_dare_in_person below, or Modo Casal's "together" for a
--     couple). At a distance, prompts for in person only are never drawn, and one on screen when
--     a player says they're apart is skipped, with no penalty. A prompt that takes answers is
--     done once the answers it needs have been sent, and then either player can move on. Prompts
--     both answer "at the same moment" (reveal_together) keep each answer hidden from the other
--     player until both have answered, or the round is over. Skipping or declining is as before:
--     either player, at any time, with no penalty. Together, the game is played as before.
--   * Cartas da Sedução. Options that ask to answer, tell, describe or explain
--     (seduction_cards.option_a_answer, option_b_answer, as in
--     src/content/seductionCards/responses.ts) can have a written answer from whoever does the
--     card, once the option is chosen. It's optional: turns, points and "done" are as before.
--   * Delivery: when the other player's app reads the game, their answers are marked delivered,
--     and the sender's app is told, so it can say so.
--   * Privacy and safety. Players have no rights on the table: they send, read, take back and
--     report answers only through the functions below, which check who is asking, the game, the
--     round and the switch. The player who received an answer can report it (an ordinary
--     player_reports row, context 'response'); it's then hidden from them and kept for moderators
--     while the report is open. The author can take an answer back at any time: it's hidden from
--     both, and its text is deleted unless it's under report. A block deletes every answer
--     between the two at once, unless one has an open report about the other. Games end, as
--     before, when the two can no longer play together (a block, a suspension, a match or
--     friendship that ended, a room that closed), and a deleted account deletes its answers.
--     Answers are deleted keep_days (7) after their game ends, a taken-back answer keep_days after
--     it was taken back, and any answer 30 days after it was sent, except between two players
--     while one has an open report about the other (delete_old_game_responses below). The text is
--     never written to the logs: errors carry codes only.
--   * Limits: responses_per_day for each player, the game moves' limit
--     (private.count_game_action) for sending and taking back, 'conversation' for reading, as
--     before, and 'report' for reports.
--   * Nothing new is shown or done unless the 'game_responses' switch is on. It's off. With it
--     off, every game is played as before (the prompts' own texts, said out loud), and answers
--     already sent aren't shown; taking one back and reporting one still work.
--
-- Lock order, as everywhere: Verdade ou Desafio, the player's request count, the two players,
-- the game, its turn, then the answers; the card game, the room, the game, then the answers.
--
-- Also changed: private.draw_truth_or_dare_prompt() (prompts for in person only only when
-- together), resolve_truth_or_dare_turn() (answers needed at a distance), get_truth_or_dare_turns()
-- and get_card_game_turns() (plus each round's answers, so they're dropped and created again),
-- get_card_game() (plus the answers), report_player() and the reports' contexts (plus
-- 'response'), get_feature_availability() (plus 'game_responses') and the list of switch names.
--
-- To undo this: unschedule delete-old-game-responses; drop the triggers
-- remove_game_responses_on_block on public.player_blocks and refit_truth_or_dare_distance on
-- public.truth_or_dare_games; drop the table public.game_round_responses and
-- private.game_response_settings; drop the functions created below; drop and create again
-- get_truth_or_dare_turns() from add_couples_mode.sql and get_card_game_turns() from
-- add_seduction_cards.sql, with their grants; restore draw_truth_or_dare_prompt() and
-- resolve_truth_or_dare_turn() from add_truth_or_dare.sql, get_card_game() from
-- add_seduction_cards.sql, report_player() from add_view_once_photos.sql and
-- get_feature_availability() from add_photos_to_card_game.sql; put back
-- player_reports_context_known as in add_view_once_photos.sql (after deleting or changing any
-- report with context 'response'); drop the columns added to public.truth_or_dare_prompts,
-- public.truth_or_dare_games and public.seduction_cards, with their constraints; delete the
-- 'game_responses' switch and put back feature_switches_name_known as in
-- add_seduction_cards.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards', 'game_responses'
    )
  );

-- Off. Turning it on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values ('game_responses', false);


-- Settings -------------------------------------------------------------------------------------

create table private.game_response_settings (
  id boolean primary key default true,
  -- The most characters in an answer, after it's cleaned (see private.clean_response).
  max_length integer not null default 300,
  -- How many answers a player may send in a day, in every game.
  responses_per_day integer not null default 300,
  -- How long answers are kept after their game ends, or after they're taken back.
  keep_days integer not null default 7,
  updated_at timestamptz not null default now(),
  constraint game_response_settings_one_row check (id),
  constraint game_response_settings_limits check (
    max_length between 20 and 1000
    and responses_per_day between 10 and 5000
    and keep_days between 1 and 30
  )
);

insert into private.game_response_settings default values;

revoke all on private.game_response_settings from public, anon, authenticated, service_role;


-- How each prompt is answered ------------------------------------------------------------------

alter table public.truth_or_dare_prompts
  -- text_response: the player whose turn it is writes. both_players_response: both write.
  -- multiple_choice: one of choice_count answers, the app's. confirmation: done alone, nothing
  -- written. photo_challenge: a view-once photo. in_person_only: drawn only when together.
  add column response_type text not null default 'text_response',
  -- Who answers: 'player', whose turn it is, or 'both'.
  add column responders text not null default 'player',
  add column choice_count smallint,
  -- Each answer hidden from the other player until both have answered.
  add column reveal_together boolean not null default false,
  add constraint truth_or_dare_prompts_response_type_known check (
    response_type in (
      'text_response', 'both_players_response', 'multiple_choice', 'confirmation',
      'photo_challenge', 'in_person_only'
    )
  ),
  add constraint truth_or_dare_prompts_responders_known check (responders in ('player', 'both')),
  add constraint truth_or_dare_prompts_choices check (
    (response_type = 'multiple_choice') = (choice_count is not null)
    and coalesce(choice_count, 2) between 2 and 6
  ),
  add constraint truth_or_dare_prompts_both_answer check (
    (response_type = 'both_players_response') <= (responders = 'both')
    and (response_type = 'text_response') <= (responders = 'player')
    and reveal_together <= (responders = 'both')
  );

-- Generated from src/content/truthOrDare/responses.ts: every prompt by its kind, then those that
-- differ. tests/gameResponses.test.ts checks the two agree.
update public.truth_or_dare_prompts
set response_type = 'both_players_response', responders = 'both', reveal_together = true
where kind in ('special', 'surprise');

update public.truth_or_dare_prompts
set response_type = 'photo_challenge', responders = 'player'
where kind = 'photo';

update public.truth_or_dare_prompts
set response_type = 'multiple_choice', responders = 'player', choice_count = 3,
    reveal_together = false
where id in (
  'truth.perfect_first_kiss_setting',
  'truth.kiss_that_says_the_most'
);

update public.truth_or_dare_prompts
set response_type = 'in_person_only', responders = 'both', choice_count = null,
    reveal_together = false
where id in (
  'dare.hidden_small_talent',
  'dare.gold_medal_victory_pose',
  'dare.hobby_without_hands',
  'dare.celebrity_impression_guess',
  'dare.funniest_face_ten_seconds',
  'dare.signature_dance_move',
  'dare.slowest_charming_wink',
  'dare.across_a_crowded_room_look',
  'dare.eyebrow_teasing',
  'dare.what_charms_you_about_their_voice',
  'surprise.staring_contest_first_blink',
  'surprise.mirror_game'
);

update public.truth_or_dare_prompts
set response_type = 'confirmation', responders = 'player', choice_count = null,
    reveal_together = false
where id in (
  'dare.tongue_twister_faster'
);

update public.truth_or_dare_prompts
set response_type = 'both_players_response', responders = 'both', choice_count = null,
    reveal_together = false
where id in (
  'dare.two_truths_one_lie',
  'dare.mime_dream_job',
  'surprise.four_line_duet_song'
);

-- Dares to say, sing or show: written instead, by the player whose turn it is (the app shows the
-- written version at a distance). As truths and dares are by default; listed for the record.
update public.truth_or_dare_prompts
set response_type = 'text_response', responders = 'player', choice_count = null,
    reveal_together = false
where id in (
  'dare.mood_weather_forecast',
  'dare.object_with_a_story',
  'dare.motto_for_today',
  'dare.good_morning_many_languages',
  'dare.toothbrushing_opera',
  'dare.tragic_to_do_list_monologue',
  'dare.object_grumbles_about_life',
  'dare.jingle_about_the_other_person',
  'dare.wildlife_documentary_narration',
  'dare.late_night_radio_compliment',
  'dare.original_chat_up_line',
  'dare.romantic_film_line_delivery',
  'dare.period_drama_flirting',
  'dare.name_three_ways',
  'dare.eye_contact_what_caught_you',
  'dare.whisper_what_brings_closeness',
  'dare.ideal_first_kiss_three_words',
  'dare.blown_kiss_with_message',
  'dare.verse_for_this_moment',
  'dare.love_letter_opening_lines'
);

update public.truth_or_dare_prompts
set response_type = 'multiple_choice', responders = 'both', choice_count = 3,
    reveal_together = true
where id in (
  'special.direct_subtle_or_playful_flirting',
  'surprise.rock_paper_scissors_best_of_three'
);

update public.truth_or_dare_prompts
set response_type = 'both_players_response', responders = 'both', choice_count = null,
    reveal_together = true
where id in (
  'surprise.countdown_favourite_time_of_day',
  'surprise.three_things_in_common_race',
  'surprise.one_word_for_the_mood',
  'surprise.soundtrack_for_this_scene',
  'surprise.compliment_duel',
  'surprise.breathe_in_sync',
  'surprise.sweet_nicknames_for_each_other',
  'surprise.eyes_closed_picture_a_smile'
);


-- Photos are answered with a photo, and nothing else is.
alter table public.truth_or_dare_prompts
  add constraint truth_or_dare_prompts_photo_answers check (
    (kind = 'photo') = (response_type = 'photo_challenge')
  );

-- Together or apart ----------------------------------------------------------------------------

-- Whether each player has said, for this game, that the two are in the same place. Both must,
-- for the game to be played in person. Modo Casal's player_one_together_at and
-- player_two_together_at (add_couples_mode.sql) count too.
alter table public.truth_or_dare_games
  add column player_one_in_person_at timestamptz,
  add column player_two_in_person_at timestamptz;


-- Which card options take an answer --------------------------------------------------------------

-- Whether each option of a standard card asks to answer, tell, describe or explain, so it can
-- have a written answer. Generated from src/content/seductionCards/responses.ts; a test checks
-- the two agree.
alter table public.seduction_cards
  add column option_a_answer boolean not null default false,
  add column option_b_answer boolean not null default false,
  add constraint seduction_cards_answers_on_options check (
    kind = 'standard' or (not option_a_answer and not option_b_answer)
  );

update public.seduction_cards c
set option_a_answer = v.a, option_b_answer = v.b
from (values
  ('romance.first_impression', true, true),
  ('romance.perfect_date', true, true),
  ('romance.song_for_you', true, true),
  ('romance.little_gestures', true, true),
  ('romance.three_words', true, true),
  ('romance.ideal_sunday', true, true),
  ('romance.love_language', true, true),
  ('romance.romantic_memory', true, true),
  ('romance.love_story_film', true, true),
  ('romance.noticed_something', true, true),
  ('romance.getaway', true, true),
  ('romance.cook_to_impress', true, true),
  ('romance.pet_name', true, true),
  ('romance.what_you_see', true, true),
  ('romance.love_letter', false, true),
  ('flirt.pickup_line', true, false),
  ('flirt.most_attractive', true, true),
  ('flirt.charming_voice', true, true),
  ('flirt.without_words', true, true),
  ('flirt.wink', false, false),
  ('flirt.crush', true, true),
  ('flirt.unforgettable_compliment', true, false),
  ('flirt.first_message', true, true),
  ('flirt.dance_floor', true, false),
  ('flirt.keep_the_mystery', true, true),
  ('flirt.bold_move', true, true),
  ('flirt.hold_the_gaze', false, true),
  ('flirt.smiling_at_the_screen', true, true),
  ('flirt.first_move', true, false),
  ('flirt.chemistry', true, true),
  ('provocative.unshared_wish', false, true),
  ('provocative.weak_spot', true, true),
  ('provocative.perfect_kiss', true, true),
  ('provocative.slowly', true, true),
  ('provocative.boldest_date', true, true),
  ('provocative.seduction_style', true, false),
  ('provocative.daring_secret', true, true),
  ('provocative.double_meaning', false, true),
  ('provocative.beyond_looks', true, true),
  ('provocative.unforgettable_night', true, true),
  ('provocative.confession', true, true),
  ('provocative.rule_to_break', true, true),
  ('provocative.slow_burn', true, true),
  ('provocative.seductive_line', true, true),
  ('provocative.look_as_invitation', true, true),
  ('couples.how_we_met', true, false),
  ('couples.secret_name', true, true),
  ('couples.thank_you', false, true),
  ('couples.future_dream', true, true),
  ('couples.mirror_habit', false, true),
  ('couples.promises', false, false),
  ('couples.eyes_minute', true, true),
  ('couples.date_night', false, true),
  ('couples.surprise_plan', true, true),
  ('couples.closer', true, true)
) as v (id, a, b)
where c.id = v.id;


-- Answers --------------------------------------------------------------------------------------

create table public.game_round_responses (
  id uuid primary key default gen_random_uuid(),
  -- 'truth_or_dare' or 'seduction_cards', and the game: exactly one of the two below.
  game_kind text not null,
  truth_or_dare_game_id uuid references public.truth_or_dare_games (id) on delete cascade,
  card_session_id uuid references public.game_sessions (id) on delete cascade,
  -- The round: the Verdade ou Desafio turn, or the card game's turn (its completed turns + 1).
  turn_number integer not null,
  author_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  -- What was answered: the prompt, or the card and its option.
  prompt_id text references public.truth_or_dare_prompts (id),
  card_id text references public.seduction_cards (id),
  card_option text,
  -- Plain text, cleaned (private.clean_response). Empty once taken back, unless under report.
  body text,
  -- For a multiple choice: the answer's position, from 1. The answers are the app's.
  choice smallint,
  -- Made by the app for each answer, so a retry sends it once.
  client_id uuid not null,
  created_at timestamptz not null default now(),
  -- When the other player's app first read it.
  delivered_at timestamptz,
  withdrawn_at timestamptz,
  reported_at timestamptz,
  report_id uuid references public.player_reports (id) on delete set null,
  constraint game_round_responses_kind_known check (game_kind in ('truth_or_dare', 'seduction_cards')),
  constraint game_round_responses_one_game check (
    (game_kind = 'truth_or_dare') = (truth_or_dare_game_id is not null)
    and (game_kind = 'seduction_cards') = (card_session_id is not null)
  ),
  constraint game_round_responses_what_was_answered check (
    case game_kind
      when 'truth_or_dare' then prompt_id is not null and card_id is null and card_option is null
      else prompt_id is null and card_id is not null and card_option in ('a', 'b') and choice is null
    end
  ),
  constraint game_round_responses_turn_range check (turn_number between 1 and 1000),
  constraint game_round_responses_two_players check (author_id <> recipient_id),
  constraint game_round_responses_body_length check (body is null or char_length(body) between 1 and 1000),
  constraint game_round_responses_choice_range check (choice between 1 and 6),
  constraint game_round_responses_has_answer check (
    withdrawn_at is not null or body is not null or choice is not null
  ),
  constraint game_round_responses_report check ((report_id is null) or (reported_at is not null))
);

-- One answer from each player in each round, besides those taken back.
create unique index game_round_responses_one_per_round
  on public.game_round_responses (truth_or_dare_game_id, turn_number, author_id)
  where truth_or_dare_game_id is not null and withdrawn_at is null;
create unique index game_round_responses_one_per_card
  on public.game_round_responses (card_session_id, turn_number, author_id)
  where card_session_id is not null and withdrawn_at is null;
create unique index game_round_responses_client_key
  on public.game_round_responses (author_id, client_id);
create index game_round_responses_game_idx
  on public.game_round_responses (truth_or_dare_game_id, turn_number)
  where truth_or_dare_game_id is not null;
create index game_round_responses_card_session_idx
  on public.game_round_responses (card_session_id, turn_number)
  where card_session_id is not null;
create index game_round_responses_author_day_idx
  on public.game_round_responses (author_id, created_at desc);
create index game_round_responses_recipient_idx on public.game_round_responses (recipient_id);
create index game_round_responses_prompt_idx on public.game_round_responses (prompt_id)
  where prompt_id is not null;
create index game_round_responses_card_idx on public.game_round_responses (card_id)
  where card_id is not null;
create index game_round_responses_report_idx on public.game_round_responses (report_id)
  where report_id is not null;

-- Players read and change answers only through the functions below. Moderators can read them
-- with the secret key.
alter table public.game_round_responses enable row level security;
revoke all on public.game_round_responses from public, anon, authenticated;
grant select on public.game_round_responses to service_role;


-- Reports --------------------------------------------------------------------------------------

alter table public.player_reports
  drop constraint player_reports_context_known,
  add constraint player_reports_context_known check (
    context in ('discovery', 'match', 'profile', 'conversation', 'experience', 'photo', 'response')
  );

-- As in add_view_once_photos.sql, plus what's marked "Answers".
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
  player uuid;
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
    -- Experiences: 'experience' too. Photos: 'photo' too. Answers: 'response' too.
    or report_player.context not in (
      'discovery', 'match', 'profile', 'conversation', 'experience', 'photo', 'response'
    )
    or char_length(cleaned) > 1000
  then
    raise exception 'invalid_report';
  end if;

  perform private.take_allowance(me, 'report');

  -- Deleted accounts: the two players, in order, before anything names them. A player reported
  -- as seeming under 18 is locked for the report itself, as pausing them does
  -- (pause_area_on_underage_report), so two such reports take turns.
  for player in select unnest(array[least(me, target), greatest(me, target)]) loop
    if player = target and report_player.reason = 'underage' then
      perform 1 from public.profiles p where p.id = player for update;
    else
      perform 1 from public.profiles p where p.id = player for key share;
    end if;
  end loop;
  -- Deleted accounts: their account was deleted meanwhile.
  if not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'player_not_found';
  end if;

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

  -- Photos: the photo points to the report instead (report_truth_or_dare_photo).
  -- Answers: likewise, the answer points to the report (report_game_response below).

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


-- Helpers --------------------------------------------------------------------------------------

-- Stops unless answers are on.
create function private.require_game_responses(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if player is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('game_responses') then
    raise exception 'game_responses_unavailable';
  end if;
end;
$$;

create function private.response_settings()
returns private.game_response_settings
language sql
stable
set search_path = ''
as $$
  select s.* from private.game_response_settings s;
$$;

-- Whether both players of a game have said they're in the same place: for this game, or as a
-- couple in Modo Casal.
create function private.truth_or_dare_in_person(game public.truth_or_dare_games)
returns boolean
language sql
stable
set search_path = ''
as $$
  select (game.player_one_in_person_at is not null and game.player_two_in_person_at is not null)
    or (game.player_one_together_at is not null and game.player_two_together_at is not null);
$$;

-- Whether a game is played at a distance now: answers are on, and the two aren't together.
create function private.truth_or_dare_remote(game public.truth_or_dare_games)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.feature_is_on('game_responses') and not private.truth_or_dare_in_person(game);
$$;

-- An answer as it's kept: line breaks made plain, invisible and direction-changing characters
-- removed (they could make it look like something else), at most one blank line in a row,
-- without spaces around it. Stops with 'response_empty' if nothing is left, or
-- 'response_too_long' if it's longer than `max_length` characters.
create function private.clean_response(body text, max_length integer)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  cleaned text;
begin
  if body is null then
    raise exception 'response_empty';
  end if;
  -- Far too long to be worth cleaning.
  if char_length(body) > max_length * 4 then
    raise exception 'response_too_long';
  end if;
  cleaned := replace(replace(body, E'\r\n', E'\n'), E'\r', E'\n');
  cleaned := replace(cleaned, E'\t', ' ');
  cleaned := regexp_replace(
    cleaned,
    '[\u0001-\u0009\u000B-\u001F\u007F-\u009F\u00AD\u061C\u180E\u200B\u200E\u200F\u2028\u2029\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\uFFF9-\uFFFB]',
    '',
    'g'
  );
  cleaned := regexp_replace(cleaned, E'\n[ ]*\n([ ]*\n)+', E'\n\n', 'g');
  cleaned := btrim(cleaned, E' \n');
  if cleaned = '' then
    raise exception 'response_empty';
  end if;
  if char_length(cleaned) > max_length then
    raise exception 'response_too_long';
  end if;
  return cleaned;
end;
$$;

-- Stops with 'too_many_responses' once the player has sent responses_per_day answers in a day.
create function private.count_game_response(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if (
    select count(*) from public.game_round_responses r
    where r.author_id = count_game_response.player and r.created_at > now() - interval '1 day'
  ) >= (private.response_settings()).responses_per_day then
    raise exception 'too_many_responses';
  end if;
end;
$$;

-- What `viewer` sees of a list of answers: theirs, and the other player's, except what they
-- reported (hidden from them) and, for a prompt both answer at once, the other player's answer
-- while the round is open and the viewer hasn't answered.
create function private.game_responses_json(viewer uuid, responses public.game_round_responses[], reveal boolean)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'id', r.id,
      'byMe', r.author_id = viewer,
      'body', case when shown.visible then r.body end,
      'choice', case when shown.visible then r.choice end,
      'hidden', not shown.visible and r.reported_at is null,
      'reported', r.author_id <> viewer and r.reported_at is not null,
      'sentAt', r.created_at,
      'deliveredAt', r.delivered_at
    ) order by r.created_at, r.id), '[]'::jsonb)
  from unnest(responses) as r
  cross join lateral (
    select r.author_id = viewer
      or (r.reported_at is null and reveal) as visible
  ) as shown
  where r.withdrawn_at is null;
$$;

-- A Verdade ou Desafio turn's answers, as `viewer` sees them.
create function private.truth_or_dare_responses_for(viewer uuid, turn public.truth_or_dare_turns)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select private.game_responses_json(
    viewer,
    array(
      select r from public.game_round_responses r
      where r.truth_or_dare_game_id = turn.game_id and r.turn_number = turn.turn_number
    ),
    -- Shown once the viewer has answered too, or the round is over, unless both answer at once.
    turn.status <> 'open'
      or not coalesce((
        select p.reveal_together from public.truth_or_dare_prompts p where p.id = turn.prompt_id
      ), false)
      or exists (
        select 1 from public.game_round_responses mine
        where mine.truth_or_dare_game_id = turn.game_id
          and mine.turn_number = turn.turn_number
          and mine.author_id = viewer
          and mine.withdrawn_at is null
      )
  );
$$;

-- A card game turn's answers, as `viewer` sees them.
create function private.card_responses_for(viewer uuid, session_id uuid, turn_number integer)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select private.game_responses_json(
    viewer,
    array(
      select r from public.game_round_responses r
      where r.card_session_id = card_responses_for.session_id
        and r.turn_number = card_responses_for.turn_number
    ),
    true
  );
$$;

-- Whether a Verdade ou Desafio turn has the answers its prompt needs: the player whose turn it
-- is, or both.
create function private.truth_or_dare_answered(game public.truth_or_dare_games, turn public.truth_or_dare_turns, prompt public.truth_or_dare_prompts)
returns boolean
language sql
stable
set search_path = ''
as $$
  select count(distinct r.author_id) >= case when prompt.responders = 'both' then 2 else 1 end
    and (prompt.responders = 'both' or bool_or(r.author_id = turn.player_id))
  from public.game_round_responses r
  where r.truth_or_dare_game_id = game.id
    and r.turn_number = turn.turn_number
    and r.withdrawn_at is null;
$$;

revoke execute on function
  private.require_game_responses(uuid),
  private.response_settings(),
  private.truth_or_dare_in_person(public.truth_or_dare_games),
  private.truth_or_dare_remote(public.truth_or_dare_games),
  private.clean_response(text, integer),
  private.count_game_response(uuid),
  private.game_responses_json(uuid, public.game_round_responses[], boolean),
  private.truth_or_dare_responses_for(uuid, public.truth_or_dare_turns),
  private.card_responses_for(uuid, uuid, integer),
  private.truth_or_dare_answered(public.truth_or_dare_games, public.truth_or_dare_turns, public.truth_or_dare_prompts)
from public;


-- Verdade ou Desafio at a distance ---------------------------------------------------------------

-- As in add_truth_or_dare.sql, except that prompts for in person only are drawn only while both
-- players say they're together, or answers are off.
create or replace function private.draw_truth_or_dare_prompt(game public.truth_or_dare_games, kind text, level smallint)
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
  ),
  distance as (
    select private.truth_or_dare_remote(game) as remote
  )
  select p.id
  from public.truth_or_dare_prompts p
  cross join distance
  left join used u on u.prompt_id = p.id
  where p.is_active
    and p.kind = draw_truth_or_dare_prompt.kind
    and p.level <= draw_truth_or_dare_prompt.level
    and (p.response_type <> 'in_person_only' or not distance.remote)
    and not exists (
      select 1 from pair_turns d where d.prompt_id = p.id and d.status = 'declined'
    )
  order by coalesce(u.in_game, false), p.level desc, u.last_used asc nulls first, random()
  limit 1;
$$;

-- Whenever either player says they're together or apart, for this game or as a couple: at a
-- distance, a prompt for in person only on screen is skipped, with no penalty, and the wheel is
-- drawn again for what can come up now.
create function private.refit_truth_or_dare_distance()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  game public.truth_or_dare_games := new;
  turn public.truth_or_dare_turns;
begin
  if private.truth_or_dare_remote(game) then
    select t.* into turn
    from public.truth_or_dare_turns t
    join public.truth_or_dare_prompts p on p.id = t.prompt_id
    where t.game_id = game.id
      and t.turn_number = game.turn_number
      and t.status = 'open'
      and p.response_type = 'in_person_only'
    for update of t;
    if found then
      game := private.finish_truth_or_dare_turn(game, turn, 'skipped', null);
    end if;
  end if;

  update public.truth_or_dare_games g
  set segments = private.truth_or_dare_segments_for(game)
  where g.id = game.id and g.status = 'active';
  return null;
end;
$$;

revoke execute on function private.refit_truth_or_dare_distance() from public;

create trigger refit_truth_or_dare_distance
  after update of player_one_in_person_at, player_two_in_person_at, player_one_together_at,
    player_two_together_at
  on public.truth_or_dare_games
  for each row
  when (
    new.status = 'active'
    and (
      old.player_one_in_person_at is distinct from new.player_one_in_person_at
      or old.player_two_in_person_at is distinct from new.player_two_in_person_at
      or old.player_one_together_at is distinct from new.player_one_together_at
      or old.player_two_together_at is distinct from new.player_two_together_at
    )
  )
  execute function private.refit_truth_or_dare_distance();

-- As in add_truth_or_dare.sql, except at a distance: a prompt that takes answers is done once the
-- answers it needs have been sent, and then either player can say so. Ending the same turn the
-- same way again changes nothing.
create or replace function public.resolve_truth_or_dare_turn(game_id uuid, turn_number integer, outcome text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  turn public.truth_or_dare_turns;
  prompt public.truth_or_dare_prompts;
  answers boolean := false;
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

  if turn.prompt_id is not null then
    select p.* into prompt from public.truth_or_dare_prompts p where p.id = turn.prompt_id;
    answers := prompt.response_type in ('text_response', 'both_players_response', 'multiple_choice')
      and private.truth_or_dare_remote(game);
  end if;

  -- Already over: the same answer again (a second tap, a retry) is fine, and, for answers, from
  -- either player, since both can move on.
  if turn.status in ('done', 'skipped', 'declined') then
    if turn.status = resolve_truth_or_dare_turn.outcome
      and (turn.resolved_by = me or (turn.status = 'done' and answers))
    then
      return game.status;
    end if;
    raise exception 'turn_over';
  end if;

  perform private.require_truth_or_dare_active(game);
  if resolve_truth_or_dare_turn.outcome = 'done' then
    if answers then
      if not private.truth_or_dare_answered(game, turn, prompt) then
        raise exception 'responses_missing';
      end if;
    elsif turn.player_id <> me then
      raise exception 'not_your_turn';
    end if;
  end if;
  if turn.status = 'choosing' and resolve_truth_or_dare_turn.outcome <> 'skipped' then
    -- Nothing to do or decline yet: only skipping the whole turn.
    raise exception 'invalid_request';
  end if;

  game := private.finish_truth_or_dare_turn(game, turn, resolve_truth_or_dare_turn.outcome, me);
  return game.status;
end;
$$;

-- How a game the player is in is played now: whether answers are on, whether the two are
-- together (both said so), whether each said so, and the most characters in an answer.
create function public.get_truth_or_dare_mode(game_id uuid)
returns table (
  responses_on boolean,
  in_person boolean,
  me_in_person boolean,
  partner_in_person boolean,
  max_length integer
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  is_one boolean;
begin
  perform private.require_truth_or_dare_player(me);
  select g.* into game
  from public.truth_or_dare_games g
  where g.id = get_truth_or_dare_mode.game_id and me in (g.player_one_id, g.player_two_id);
  if not found or not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;
  is_one := game.player_one_id = me;

  return query select
    private.feature_is_on('game_responses'),
    private.truth_or_dare_in_person(game),
    case when is_one then coalesce(game.player_one_in_person_at, game.player_one_together_at)
      else coalesce(game.player_two_in_person_at, game.player_two_together_at) end is not null,
    case when is_one then coalesce(game.player_two_in_person_at, game.player_two_together_at)
      else coalesce(game.player_one_in_person_at, game.player_one_together_at) end is not null,
    (private.response_settings()).max_length;
end;
$$;

-- Says, for a game being set up or played, whether the player is in the same place as the other
-- player. Once both say yes, the game is played in person: answers aloud, as before, and prompts
-- for in person only can come up. Saying no makes it a game at a distance at once, clears what
-- both had said, and skips a prompt for in person only on screen. Returns whether the game is
-- played in person now.
create function public.set_truth_or_dare_in_person(game_id uuid, in_person boolean)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if set_truth_or_dare_in_person.in_person is null then
    raise exception 'invalid_request';
  end if;
  if set_truth_or_dare_in_person.in_person then
    perform private.require_truth_or_dare_player(me);
    perform private.require_game_responses(me);
  end if;
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, set_truth_or_dare_in_person.game_id);

  if game.status not in ('setup', 'active') then
    if set_truth_or_dare_in_person.in_person then
      perform private.require_truth_or_dare_active(game);
    end if;
    return private.truth_or_dare_in_person(game);
  end if;
  if set_truth_or_dare_in_person.in_person and not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;

  -- refit_truth_or_dare_distance, above, skips a prompt for in person only and draws the wheel
  -- again. Together needs both to say so; apart needs only one, and clears what both said, so
  -- neither screen still reads "you said you're together". Apart, the player's own "together"
  -- of Modo Casal goes too, with what it allowed.
  update public.truth_or_dare_games g
  set player_one_in_person_at = case
        when not set_truth_or_dare_in_person.in_person then null
        when g.player_one_id = me then coalesce(g.player_one_in_person_at, now())
        else g.player_one_in_person_at end,
      player_two_in_person_at = case
        when not set_truth_or_dare_in_person.in_person then null
        when g.player_two_id = me then coalesce(g.player_two_in_person_at, now())
        else g.player_two_in_person_at end,
      player_one_together_at = case
        when g.player_one_id = me and not set_truth_or_dare_in_person.in_person then null
        else g.player_one_together_at end,
      player_one_packs = case
        when g.player_one_id = me and not set_truth_or_dare_in_person.in_person then '{}'
        else g.player_one_packs end,
      player_two_together_at = case
        when g.player_two_id = me and not set_truth_or_dare_in_person.in_person then null
        else g.player_two_together_at end,
      player_two_packs = case
        when g.player_two_id = me and not set_truth_or_dare_in_person.in_person then '{}'
        else g.player_two_packs end,
      updated_at = now()
  where g.id = game.id;
  if not set_truth_or_dare_in_person.in_person then
    -- A couples challenge on screen, which needs both together, is skipped.
    perform private.refit_truth_or_dare_couple(game.player_one_id, game.player_two_id);
  end if;

  select g.* into game from public.truth_or_dare_games g where g.id = game.id;
  return private.truth_or_dare_in_person(game);
end;
$$;

-- Sends the player's answer to turn `turn_number`, while it's on screen and the game is played at
-- a distance: `body`, plain text, and for a multiple choice `choice`, the answer's position from 1
-- (`body` is then optional). `client_id`, made by the app, makes a retry return the same answer.
-- Returns the answer's id and when it was sent.
create function public.send_truth_or_dare_response(
  game_id uuid,
  turn_number integer,
  client_id uuid,
  body text default null,
  choice integer default null
)
returns table (response_id uuid, sent_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.game_response_settings := private.response_settings();
  game public.truth_or_dare_games;
  turn public.truth_or_dare_turns;
  prompt public.truth_or_dare_prompts;
  existing public.game_round_responses;
  cleaned text;
begin
  perform private.require_truth_or_dare_player(me);
  perform private.require_game_responses(me);
  if send_truth_or_dare_response.turn_number is null or send_truth_or_dare_response.client_id is null then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, send_truth_or_dare_response.game_id);

  -- The same answer again (a retry after a lost connection): the same result.
  select r.* into existing
  from public.game_round_responses r
  where r.author_id = me and r.client_id = send_truth_or_dare_response.client_id;
  if found then
    if existing.truth_or_dare_game_id is distinct from game.id
      or existing.turn_number <> send_truth_or_dare_response.turn_number
    then
      raise exception 'invalid_request';
    end if;
    return query select existing.id, existing.created_at;
    return;
  end if;

  perform private.require_truth_or_dare_active(game);
  if send_truth_or_dare_response.turn_number <> game.turn_number then
    raise exception 'turn_over';
  end if;
  select t.* into turn
  from public.truth_or_dare_turns t
  where t.game_id = game.id and t.turn_number = game.turn_number
  for update;
  if not found or turn.status = 'choosing' then
    raise exception 'invalid_request';
  end if;
  if turn.status <> 'open' then
    raise exception 'turn_over';
  end if;
  if turn.prompt_id is null or not private.truth_or_dare_remote(game) then
    raise exception 'response_not_needed';
  end if;
  select p.* into prompt from public.truth_or_dare_prompts p where p.id = turn.prompt_id;
  if prompt.response_type not in ('text_response', 'both_players_response', 'multiple_choice') then
    raise exception 'response_not_needed';
  end if;
  if prompt.responders = 'player' and turn.player_id <> me then
    raise exception 'not_your_turn';
  end if;

  if prompt.response_type = 'multiple_choice' then
    if send_truth_or_dare_response.choice is null
      or send_truth_or_dare_response.choice not between 1 and prompt.choice_count
    then
      raise exception 'invalid_choice';
    end if;
    if nullif(btrim(send_truth_or_dare_response.body), '') is not null then
      cleaned := private.clean_response(send_truth_or_dare_response.body, settings.max_length);
    end if;
  else
    if send_truth_or_dare_response.choice is not null then
      raise exception 'invalid_request';
    end if;
    cleaned := private.clean_response(send_truth_or_dare_response.body, settings.max_length);
  end if;

  if exists (
    select 1 from public.game_round_responses r
    where r.truth_or_dare_game_id = game.id
      and r.turn_number = game.turn_number
      and r.author_id = me
      and r.withdrawn_at is null
  ) then
    raise exception 'response_already_sent';
  end if;
  perform private.count_game_response(me);

  insert into public.game_round_responses as r (
    game_kind, truth_or_dare_game_id, turn_number, author_id, recipient_id, prompt_id, body,
    choice, client_id
  )
  values (
    'truth_or_dare', game.id, game.turn_number, me,
    case when game.player_one_id = me then game.player_two_id else game.player_one_id end,
    turn.prompt_id, cleaned, send_truth_or_dare_response.choice::smallint,
    send_truth_or_dare_response.client_id
  )
  returning r.* into existing;

  -- Both apps read the game again (announce_truth_or_dare).
  update public.truth_or_dare_games g set updated_at = now() where g.id = game.id;

  return query select existing.id, existing.created_at;
end;
$$;

-- As in add_couples_mode.sql, plus each turn's answers (see private.game_responses_json). The
-- other player's answers are marked delivered as this player reads them, and the other player's
-- app is told.
drop function public.get_truth_or_dare_turns(uuid);

create function public.get_truth_or_dare_turns(game_id uuid)
returns table (
  turn_number integer,
  by_me boolean,
  segment_id text,
  landing real,
  chosen_kind text,
  prompt_id text,
  activity_id text,
  level smallint,
  status text,
  resolved_by_me boolean,
  spun_at timestamptz,
  resolved_at timestamptz,
  responses jsonb
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  responses_on boolean := private.feature_is_on('game_responses');
begin
  perform private.require_truth_or_dare_player(me);
  perform private.take_allowance(me, 'conversation');

  select g.* into game
  from public.truth_or_dare_games g
  where g.id = get_truth_or_dare_turns.game_id and me in (g.player_one_id, g.player_two_id);
  if not found or not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;

  if responses_on and exists (
    select 1 from public.game_round_responses r
    where r.truth_or_dare_game_id = game.id
      and r.recipient_id = me
      and r.delivered_at is null
      and r.withdrawn_at is null
  ) then
    -- In the lock order, so this never waits on a move that waits on it.
    game := private.lock_truth_or_dare(me, game.id);
    update public.game_round_responses r
    set delivered_at = now()
    where r.truth_or_dare_game_id = game.id
      and r.recipient_id = me
      and r.delivered_at is null
      and r.withdrawn_at is null;
    if found then
      update public.truth_or_dare_games g set updated_at = now() where g.id = game.id;
    end if;
  end if;

  return query
    select t.turn_number, t.player_id = me, t.segment_id, t.landing, t.chosen_kind, t.prompt_id,
      t.activity_id, t.level, t.status, coalesce(t.resolved_by = me, false), t.spun_at,
      t.resolved_at,
      case when responses_on then private.truth_or_dare_responses_for(me, t) else '[]'::jsonb end
    from public.truth_or_dare_turns t
    where t.game_id = game.id
    order by t.turn_number;
end;
$$;


-- Cartas da Sedução --------------------------------------------------------------------------------

-- Sends the player's answer to the card on screen, turn `turn`, once its option is chosen and if
-- that option takes an answer: from whoever does the card. Optional: the turn is played the same
-- without it. `client_id`, made by the app, makes a retry return the same answer. Returns the
-- answer's id and when it was sent; nothing if the game moved on meanwhile.
create function public.send_card_game_response(session_id uuid, turn integer, body text, client_id uuid)
returns table (response_id uuid, sent_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.game_response_settings := private.response_settings();
  game public.game_sessions;
  fitted public.game_sessions;
  existing public.game_round_responses;
  doer uuid;
  takes_answer boolean;
  cleaned text;
begin
  perform private.require_seduction_cards(me);
  perform private.require_game_responses(me);
  if send_card_game_response.turn is null or send_card_game_response.client_id is null then
    raise exception 'invalid_request';
  end if;
  -- The room, then the game; it counts the move (private.lock_room).
  game := private.lock_seduction_game(send_card_game_response.session_id, me);

  select r.* into existing
  from public.game_round_responses r
  where r.author_id = me and r.client_id = send_card_game_response.client_id;
  if found then
    if existing.card_session_id is distinct from game.id
      or existing.turn_number <> send_card_game_response.turn
    then
      raise exception 'invalid_request';
    end if;
    return query select existing.id, existing.created_at;
    return;
  end if;

  fitted := private.fit_card_game(game);
  if private.card_game_moved(game, fitted) then
    return;
  end if;
  game := fitted;
  perform private.require_card_turn(game, send_card_game_response.turn);
  if game.turn_card_id is null then
    raise exception 'no_card_drawn';
  end if;
  if game.turn_option is null then
    raise exception 'option_not_chosen';
  end if;
  select case when game.turn_option = 'a' then c.option_a_answer else c.option_b_answer end
  into takes_answer
  from public.seduction_cards c
  where c.id = game.turn_card_id;
  if not coalesce(takes_answer, false) then
    raise exception 'response_not_needed';
  end if;
  doer := case game.turn_actor
    when 'current' then game.current_player_id
    when 'partner' then case when game.current_player_id = game.player_one_id
      then game.player_two_id else game.player_one_id end
  end;
  if doer is not null and doer <> me then
    raise exception 'not_your_turn';
  end if;

  cleaned := private.clean_response(send_card_game_response.body, settings.max_length);
  if exists (
    select 1 from public.game_round_responses r
    where r.card_session_id = game.id
      and r.turn_number = game.completed_turns + 1
      and r.author_id = me
      and r.withdrawn_at is null
  ) then
    raise exception 'response_already_sent';
  end if;
  perform private.count_game_response(me);

  insert into public.game_round_responses as r (
    game_kind, card_session_id, turn_number, author_id, recipient_id, card_id, card_option, body,
    client_id
  )
  values (
    'seduction_cards', game.id, game.completed_turns + 1, me,
    case when game.player_one_id = me then game.player_two_id else game.player_one_id end,
    game.turn_card_id, game.turn_option, cleaned, send_card_game_response.client_id
  )
  returning r.* into existing;

  perform realtime.send('{}'::jsonb, 'changed', 'room:' || game.room_id::text, true);
  return query select existing.id, existing.created_at;
end;
$$;

-- As in add_seduction_cards.sql, plus the answers to the card on screen (turn.responses) and to
-- the last card played (lastTurn.responses), whether answers are on, and their most characters.
-- The other player's answers are marked delivered as this player reads them, and the room is
-- told.
create or replace function public.get_card_game(room_id uuid)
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
  responses_on boolean := private.feature_is_on('game_responses');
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

  -- Answers: delivered, now that this player's app reads them.
  if responses_on and game.deck = 'seduction' then
    update public.game_round_responses r
    set delivered_at = now()
    where r.card_session_id = game.id
      and r.recipient_id = me
      and r.delivered_at is null
      and r.withdrawn_at is null;
    if found then
      perform realtime.send('{}'::jsonb, 'changed', 'room:' || game.room_id::text, true);
    end if;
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
      'playerTwoPoints', t.player_two_points,
      'responses', case when responses_on
        then private.card_responses_for(me, game.id, t.turn_number) else '[]'::jsonb end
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
      'option', game.turn_option,
      'responses', case when responses_on
        then private.card_responses_for(me, game.id, game.completed_turns + 1) else '[]'::jsonb end
    ) end,
    'lastTurn', last_turn,
    'photos', case when game.deck = 'seduction' then private.card_game_photos_for(me, game) end,
    'responsesOn', responses_on and game.deck = 'seduction',
    'responseLimit', (private.response_settings()).max_length
  );
end;
$$;

-- As in add_seduction_cards.sql, plus each turn's answers.
drop function public.get_card_game_turns(uuid);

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
  resolved_at timestamptz,
  responses jsonb
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  responses_on boolean := private.feature_is_on('game_responses');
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
      t.multiplier, t.option, t.outcome, t.player_one_points, t.player_two_points, t.resolved_at,
      case when responses_on
        then private.card_responses_for(me, t.session_id, t.turn_number) else '[]'::jsonb end
    from public.card_game_turns t
    where t.session_id = get_card_game_turns.session_id
    order by t.turn_number;
end;
$$;


-- Taking back and reporting ----------------------------------------------------------------------

-- Takes back one of the player's own answers, at any time, switch or not: it's hidden from both
-- players at once, and its text is deleted unless it's under report. The player can then answer
-- the same round again, if it's still on screen.
create function public.withdraw_game_response(response_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  response public.game_round_responses;
  room uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if withdraw_game_response.response_id is null then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);

  select r.* into response
  from public.game_round_responses r
  where r.id = withdraw_game_response.response_id and r.author_id = me;
  if not found then
    raise exception 'response_not_found';
  end if;

  if response.truth_or_dare_game_id is not null then
    -- In the lock order: the two players, the game, then the answer.
    perform private.lock_truth_or_dare(me, response.truth_or_dare_game_id);
  end if;

  -- private.photo_kept() says whether a report is still open, whatever it's about.
  update public.game_round_responses r
  set withdrawn_at = coalesce(r.withdrawn_at, now()),
      body = case when private.photo_kept(r.report_id) then r.body end,
      choice = case when private.photo_kept(r.report_id) then r.choice end
  where r.id = response.id
  returning r.* into response;

  if response.truth_or_dare_game_id is not null then
    update public.truth_or_dare_games g set updated_at = now() where g.id = response.truth_or_dare_game_id;
  else
    select s.room_id into room from public.game_sessions s where s.id = response.card_session_id;
    if room is not null then
      perform realtime.send('{}'::jsonb, 'changed', 'room:' || room::text, true);
    end if;
  end if;
end;
$$;

-- Reports an answer the player received, switch or not: an ordinary report about its author
-- (context 'response'), which the answer points to. It's hidden from the player, and kept for
-- moderators while the report is open. The author is never told.
create function public.report_game_response(response_id uuid, reason text, details text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  response public.game_round_responses;
  report uuid;
  room uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if report_game_response.response_id is null then
    raise exception 'invalid_request';
  end if;

  select r.* into response
  from public.game_round_responses r
  where r.id = report_game_response.response_id and r.recipient_id = me;
  if not found then
    raise exception 'response_not_found';
  end if;

  -- report_player() checks the reason and the details, counts the report and locks the two
  -- players. An open report already there is fine: the answer joins it.
  begin
    perform public.report_player(
      response.author_id, report_game_response.reason, report_game_response.details, 'response'
    );
  exception when raise_exception then
    if sqlerrm <> 'already_reported' then
      raise;
    end if;
  end;

  select r.id into report
  from public.player_reports r
  where r.reporter_id = me and r.reported_id = response.author_id and r.status in ('open', 'reviewing');

  update public.game_round_responses r
  set report_id = coalesce(report, r.report_id),
      reported_at = coalesce(r.reported_at, now())
  where r.id = response.id;

  -- The apps read the round again, so the reporter's stops showing the answer at once. The
  -- author's reading doesn't change: only the reporter's hides it. (After report_player's locks
  -- on the two players, as the lock order wants.)
  if response.truth_or_dare_game_id is not null then
    update public.truth_or_dare_games g set updated_at = now() where g.id = response.truth_or_dare_game_id;
  else
    select s.room_id into room from public.game_sessions s where s.id = response.card_session_id;
    if room is not null then
      perform realtime.send('{}'::jsonb, 'changed', 'room:' || room::text, true);
    end if;
  end if;
end;
$$;


-- Who can run what -----------------------------------------------------------------------------

revoke execute on function
  public.get_truth_or_dare_mode(uuid),
  public.set_truth_or_dare_in_person(uuid, boolean),
  public.send_truth_or_dare_response(uuid, integer, uuid, text, integer),
  public.get_truth_or_dare_turns(uuid),
  public.send_card_game_response(uuid, integer, text, uuid),
  public.get_card_game_turns(uuid),
  public.withdraw_game_response(uuid),
  public.report_game_response(uuid, text, text)
from public, anon, authenticated, service_role;

grant execute on function
  public.get_truth_or_dare_mode(uuid),
  public.set_truth_or_dare_in_person(uuid, boolean),
  public.send_truth_or_dare_response(uuid, integer, uuid, text, integer),
  public.get_truth_or_dare_turns(uuid),
  public.send_card_game_response(uuid, integer, text, uuid),
  public.get_card_game_turns(uuid),
  public.withdraw_game_response(uuid),
  public.report_game_response(uuid, text, text)
to authenticated;


-- What's available -----------------------------------------------------------------------------

-- As in add_photos_to_card_game.sql, plus answers: whether their switch is on, as well as one of
-- the games', and the player isn't suspended or banned.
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
      private.feature_is_on('seduction_cards') and not private.is_restricted(me)
    union all
    select 'seduction_card_photos'::text,
      private.feature_is_on('seduction_cards') and private.feature_is_on('view_once_photos')
        and not private.is_restricted(me)
    union all
    select 'seduction_card_camera'::text,
      private.feature_is_on('seduction_cards') and private.feature_is_on('view_once_photos')
        and private.feature_is_on('private_camera') and not private.is_restricted(me)
    union all
    select 'game_responses'::text,
      private.feature_is_on('game_responses')
        and (private.feature_is_on('truth_or_dare') or private.feature_is_on('seduction_cards'))
        and not private.is_restricted(me);
end;
$$;


-- When answers must go -------------------------------------------------------------------------

-- A block: every answer between the two is deleted at once, in every game, unless one has an open
-- report about the other (kept for moderators; the clean-up below deletes them once it's closed).
create function private.remove_game_responses_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.under_report(new.blocker_id, new.blocked_id) then
    return null;
  end if;
  delete from public.game_round_responses r
  where (r.author_id = new.blocker_id and r.recipient_id = new.blocked_id)
    or (r.author_id = new.blocked_id and r.recipient_id = new.blocker_id);
  return null;
end;
$$;

revoke execute on function private.remove_game_responses_on_block() from public;

create trigger remove_game_responses_on_block
  after insert on public.player_blocks
  for each row execute function private.remove_game_responses_on_block();

-- Each night: answers keep_days after their game ended, taken back keep_days ago, or sent more
-- than 30 days ago, except between two players while one has an open report about the other.
create function private.delete_old_game_responses()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  keep interval := make_interval(days => (private.response_settings()).keep_days);
begin
  delete from public.game_round_responses r
  where not private.under_report(r.author_id, r.recipient_id)
    and (
      r.created_at < now() - interval '30 days'
      or r.withdrawn_at < now() - keep
      or exists (
        select 1 from public.truth_or_dare_games g
        where g.id = r.truth_or_dare_game_id
          and coalesce(g.completed_at, g.closed_at) < now() - keep
      )
      or exists (
        select 1 from public.game_sessions s
        where s.id = r.card_session_id and s.finished_at < now() - keep
      )
    );
end;
$$;

revoke execute on function private.delete_old_game_responses() from public;

select cron.schedule('delete-old-game-responses', '5 4 * * *', 'select private.delete_old_game_responses()');
