-- The predefined messages that matched players can send each other.
--
-- Players never type their own text. They pick a message from this list, and only its id is
-- stored and sent, such as 'greetings.hello'. Each app shows it in its own player's language
-- (src/i18n/locales/*/messages.ts), so a player using Portuguese who sends "Olá!" is read as
-- "Hello!" by one using English. Changing language changes how a conversation reads, never what
-- was said.
--
-- Two kinds of interaction use the list (add_interactions.sql):
--
--   conversation  messages in seven categories, from greetings to goodbyes
--   social        friendly gestures, such as a wave or a thumbs up
--
-- Ids never change and are never reused. A message that's no longer wanted is switched off
-- (is_active), so messages already sent keep their meaning. Every message here is suitable for
-- everyone: content_rating allows only 'general' until a later step says otherwise.
--
-- To undo this: drop table public.predefined_messages (after add_interactions.sql has been
-- undone).

create table public.predefined_messages (
  -- '<category>.<name>', in lower case.
  id text primary key,
  category text not null,
  -- Which interaction it's for.
  interaction_kind text not null,
  content_rating text not null default 'general',
  -- The order within its category.
  sort_order integer not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  constraint predefined_messages_id_format check (
    id ~ '^[a-z]+\.[a-z]+(_[a-z]+)*$' and char_length(id) <= 60
  ),
  constraint predefined_messages_id_in_category check (split_part(id, '.', 1) = category),
  constraint predefined_messages_category_known check (
    category in (
      'greetings', 'introductions', 'general', 'games', 'reactions', 'responses', 'endings',
      'gestures'
    )
  ),
  constraint predefined_messages_kind_known check (interaction_kind in ('conversation', 'social')),
  -- Gestures are the social interaction. Everything else is for conversations.
  constraint predefined_messages_kind_matches_category check (
    (interaction_kind = 'social') = (category = 'gestures')
  ),
  constraint predefined_messages_rating_known check (content_rating in ('general'))
);

-- Players don't read this: their app has the same list, with the texts. Moderators can, to see
-- what an id means.
alter table public.predefined_messages enable row level security;
revoke all on public.predefined_messages from public, anon, authenticated, service_role;
grant select on public.predefined_messages to service_role;

insert into public.predefined_messages (id, category, interaction_kind, sort_order) values
  -- Greetings
  ('greetings.hello', 'greetings', 'conversation', 1),
  ('greetings.hi_there', 'greetings', 'conversation', 2),
  ('greetings.good_morning', 'greetings', 'conversation', 3),
  ('greetings.good_afternoon', 'greetings', 'conversation', 4),
  ('greetings.good_evening', 'greetings', 'conversation', 5),
  -- Introductions
  ('introductions.nice_to_meet_you', 'introductions', 'conversation', 1),
  ('introductions.new_here', 'introductions', 'conversation', 2),
  ('introductions.love_games', 'introductions', 'conversation', 3),
  ('introductions.love_music', 'introductions', 'conversation', 4),
  ('introductions.love_travel', 'introductions', 'conversation', 5),
  ('introductions.love_movies', 'introductions', 'conversation', 6),
  ('introductions.love_sports', 'introductions', 'conversation', 7),
  -- General conversation
  ('general.how_are_you', 'general', 'conversation', 1),
  ('general.how_is_your_day', 'general', 'conversation', 2),
  ('general.what_games', 'general', 'conversation', 3),
  ('general.what_music', 'general', 'conversation', 4),
  ('general.favorite_food', 'general', 'conversation', 5),
  ('general.weekend_plans', 'general', 'conversation', 6),
  ('general.for_fun', 'general', 'conversation', 7),
  ('general.dream_trip', 'general', 'conversation', 8),
  -- Game invitations
  ('games.want_to_play', 'games', 'conversation', 1),
  ('games.play_cards', 'games', 'conversation', 2),
  ('games.ready_when_you_are', 'games', 'conversation', 3),
  ('games.one_more_round', 'games', 'conversation', 4),
  -- Reactions
  ('reactions.that_was_fun', 'reactions', 'conversation', 1),
  ('reactions.haha', 'reactions', 'conversation', 2),
  ('reactions.wow', 'reactions', 'conversation', 3),
  ('reactions.thats_great', 'reactions', 'conversation', 4),
  ('reactions.interesting', 'reactions', 'conversation', 5),
  ('reactions.me_too', 'reactions', 'conversation', 6),
  ('reactions.good_game', 'reactions', 'conversation', 7),
  -- Friendly responses
  ('responses.doing_well', 'responses', 'conversation', 1),
  ('responses.thank_you', 'responses', 'conversation', 2),
  ('responses.yes', 'responses', 'conversation', 3),
  ('responses.no_thanks', 'responses', 'conversation', 4),
  ('responses.maybe_later', 'responses', 'conversation', 5),
  ('responses.sounds_good', 'responses', 'conversation', 6),
  ('responses.you_too', 'responses', 'conversation', 7),
  ('responses.not_sure', 'responses', 'conversation', 8),
  -- Conversation endings
  ('endings.see_you_soon', 'endings', 'conversation', 1),
  ('endings.talk_later', 'endings', 'conversation', 2),
  ('endings.nice_day', 'endings', 'conversation', 3),
  ('endings.good_night', 'endings', 'conversation', 4),
  ('endings.bye', 'endings', 'conversation', 5),
  ('endings.have_to_go', 'endings', 'conversation', 6),
  -- Friendly gestures, for the social interaction
  ('gestures.wave', 'gestures', 'social', 1),
  ('gestures.fist_bump', 'gestures', 'social', 2),
  ('gestures.thumbs_up', 'gestures', 'social', 3),
  ('gestures.smile', 'gestures', 'social', 4),
  ('gestures.laugh', 'gestures', 'social', 5),
  ('gestures.celebrate', 'gestures', 'social', 6),
  ('gestures.good_luck', 'gestures', 'social', 7),
  ('gestures.cheer', 'gestures', 'social', 8);
