-- The 18+ area: themed experiences between two matched players, each with its own consent.
--
-- A themed experience is a private room for two matched players, with a theme such as "Elegant
-- lounge" or "Friendly challenges": a look, a set of predefined messages and gestures, and the
-- games it suits. Nothing in it is explicit. It's a new kind of interaction, 'experience', so it
-- goes through the same request system as the rest (add_interactions.sql): one player asks, the
-- other accepts or declines, either can leave at any time, and ending the match, a block, a
-- suspension or deleting an account closes it. Each accepted request is exactly one room: the
-- interaction itself, with at most one open per match.
--
-- On top of the interaction system's rules (verified adults in good standing, discovery on, an
-- active match, no block), entering the area needs:
--
--   * the switch 'adult_area' in private.feature_switches to be on. It's off. Turning it off
--     again closes every experience at once.
--   * an age check at the assurance the area asks for (private.experience_settings: 'high',
--     recent enough: within 24 hours) and still in force. A self-declared date of birth or a CPF
--     number never counts: only the trusted service writes age checks. An open report that the
--     player seems under 18, from someone they matched with, pauses this until a newer check.
--   * agreeing to the area's guidelines, in their current version (private.area_agreements).
--
-- And each experience needs both players' consent to that experience: to its theme, under the
-- current consent notice, recorded when each asks or accepts (private.experience_consents). A
-- match, or an earlier experience, never counts. Accepting through accept_interaction() is
-- refused, so consent can't be skipped. Withdrawing, by leaving, cancelling or declining, ends it
-- for both at once and is recorded against the player's consent.
--
-- Who may be asked is up to each player (private.experience_preferences): nobody can be invited
-- until they choose to be, and only to a theme both have chosen. Players see only the themes they
-- have in common with a match, never the rest of the other's list, and nothing at all about a
-- player who hasn't chosen to be invited. Nothing about preferences is ever broadcast.
--
-- Live updates are those of the interaction system: an empty message on each player's private
-- channel. No theme, consent, preference or message is ever sent.
--
-- Lock order, as everywhere: the player's request count, the two players, then the interaction,
-- then consents. Asking and accepting first hold the area's switch, shared (private.lock_area_switch),
-- so turning it off waits for those under way and then closes what they made. Leaving the area
-- locks the player's profile, as a suspension does, so a request can't slip in as they leave.
--
-- Times are read from the clock when each thing happens, not when its transaction began: a
-- consent is given, then the experience starts, then its messages are sent, then it closes, in
-- that order on record, whatever ran at the same moment.
--
-- To undo this: drop the triggers close_experiences_when_switched_off, record_experience_withdrawal,
-- stamp_experience_closing and check_theme_categories, and their functions; drop the functions in the public schema
-- created below, and restore get_feature_availability() from add_ai_companion.sql and
-- private.start_interaction() from add_tic_tac_toe.sql; drop the private functions created below;
-- delete the interactions of kind 'experience', drop the column interactions.theme_id and put back
-- interactions_kind_known and interactions_closed_reason_known as before; drop the tables
-- private.experience_consents, private.experience_preferences, private.area_agreements,
-- public.experience_themes and private.experience_settings; delete the predefined messages of
-- kind 'themed' and put back the three constraints on predefined_messages as in
-- add_message_catalog.sql; delete the switch 'adult_area' and put back feature_switches_name_known
-- as in add_ai_companion.sql. Experiences, their consents, agreements and preferences are lost.


-- The switch ----------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in ('discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area')
  );

-- Off. Turning it on is a decision for the project's owner, once its requirements are met
-- (docs/milestone-2/step-6/platform-compliance.md).
insert into private.feature_switches (name, enabled) values ('adult_area', false);

-- The area's switch, held while a player asks for or accepts an experience (shared), and while
-- the switch is turned off (exclusive). Turning it off waits for those under way, then closes what
-- they made; those that come after wait, then find it off.
create function private.lock_area_switch(exclusive boolean)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if lock_area_switch.exclusive then
    perform pg_advisory_xact_lock(hashtextextended('multifulgame adult_area switch', 0));
  else
    perform pg_advisory_xact_lock_shared(hashtextextended('multifulgame adult_area switch', 0));
  end if;
end;
$$;

revoke execute on function private.lock_area_switch(boolean) from public;


-- Settings ------------------------------------------------------------------------

-- One row, changed only by the project's owner in the SQL editor.
create table private.experience_settings (
  id boolean primary key default true,
  -- The age check the area needs: 'high' (a document, or CPF with face) or 'basic'.
  required_assurance text not null default 'high',
  -- How long a check counts for the area, in hours. Empty means as long as the check itself.
  -- Provisional: how often "each access" (ECA Digital Art. 9) needs a check is for the lawyer.
  check_valid_hours integer default 24,
  -- The versions of the guidelines and of the consent notice; the app's texts carry the same.
  -- Changing either asks every player to agree again.
  guidelines_version text not null default '2026-12-15-draft',
  consent_version text not null default '2026-12-15-draft',
  -- How long a request waits for an answer: an experience is for now.
  request_minutes integer not null default 60,
  -- After a player declines, how long before the one who asked can ask again in that match.
  decline_cooldown_hours integer not null default 24,
  -- How many experiences one player can ask for in one match in a day.
  requests_per_match_per_day integer not null default 3,
  updated_at timestamptz not null default now(),
  constraint experience_settings_one_row check (id),
  constraint experience_settings_assurance_known check (required_assurance in ('basic', 'high')),
  constraint experience_settings_limits check (
    (check_valid_hours is null or check_valid_hours between 1 and 8760)
    and request_minutes between 5 and 1440
    and decline_cooldown_hours between 0 and 720
    and requests_per_match_per_day between 1 and 10
  ),
  constraint experience_settings_versions check (
    guidelines_version ~ '^[A-Za-z0-9._-]{1,40}$' and consent_version ~ '^[A-Za-z0-9._-]{1,40}$'
  )
);

insert into private.experience_settings default values;

alter table private.experience_settings enable row level security;
revoke all on private.experience_settings from public, anon, authenticated, service_role;


-- Messages for themed experiences -------------------------------------------------------

-- Six more categories, of a new kind 'themed', used only in experiences. As with every message,
-- only the id is stored and sent; each app shows it in its player's language. Nothing explicit:
-- content_rating still allows only 'general'.
alter table public.predefined_messages
  drop constraint predefined_messages_category_known,
  add constraint predefined_messages_category_known check (
    category in (
      'greetings', 'introductions', 'general', 'games', 'reactions', 'responses', 'endings',
      'gestures', 'atmosphere', 'questions', 'couples', 'compliments', 'challenges', 'boundaries'
    )
  ),
  drop constraint predefined_messages_kind_known,
  add constraint predefined_messages_kind_known check (
    interaction_kind in ('conversation', 'social', 'themed')
  ),
  add constraint predefined_messages_themed_categories check (
    (interaction_kind = 'themed') = (
      category in ('atmosphere', 'questions', 'couples', 'compliments', 'challenges', 'boundaries')
    )
  );

insert into public.predefined_messages (id, category, interaction_kind, sort_order) values
  -- Atmosphere
  ('atmosphere.cozy_here', 'atmosphere', 'themed', 1),
  ('atmosphere.love_this_music', 'atmosphere', 'themed', 2),
  ('atmosphere.cheers', 'atmosphere', 'themed', 3),
  ('atmosphere.lovely_evening', 'atmosphere', 'themed', 4),
  ('atmosphere.great_spot', 'atmosphere', 'themed', 5),
  ('atmosphere.feel_relaxed', 'atmosphere', 'themed', 6),
  -- Questions, to get to know each other
  ('questions.best_memory', 'questions', 'themed', 1),
  ('questions.ideal_weekend', 'questions', 'themed', 2),
  ('questions.hidden_talent', 'questions', 'themed', 3),
  ('questions.favorite_place', 'questions', 'themed', 4),
  ('questions.dream_job', 'questions', 'themed', 5),
  ('questions.makes_you_laugh', 'questions', 'themed', 6),
  ('questions.recommend_series', 'questions', 'themed', 7),
  -- For couples, and would-be couples
  ('couples.perfect_date', 'couples', 'themed', 1),
  ('couples.first_impression', 'couples', 'themed', 2),
  ('couples.hobby_together', 'couples', 'themed', 3),
  ('couples.travel_together', 'couples', 'themed', 4),
  ('couples.little_things', 'couples', 'themed', 5),
  ('couples.show_you_care', 'couples', 'themed', 6),
  -- Compliments, all about company and taste
  ('compliments.fun_to_talk', 'compliments', 'themed', 1),
  ('compliments.great_taste', 'compliments', 'themed', 2),
  ('compliments.good_energy', 'compliments', 'themed', 3),
  ('compliments.nice_style', 'compliments', 'themed', 4),
  ('compliments.made_me_smile', 'compliments', 'themed', 5),
  ('compliments.great_company', 'compliments', 'themed', 6),
  -- Friendly challenges
  ('challenges.you_are_on', 'challenges', 'themed', 1),
  ('challenges.best_of_three', 'challenges', 'themed', 2),
  ('challenges.good_move', 'challenges', 'themed', 3),
  ('challenges.rematch', 'challenges', 'themed', 4),
  ('challenges.well_played', 'challenges', 'themed', 5),
  ('challenges.my_turn_to_win', 'challenges', 'themed', 6),
  -- Boundaries: in every theme, so either player can always say so
  ('boundaries.slow_down', 'boundaries', 'themed', 1),
  ('boundaries.not_comfortable', 'boundaries', 'themed', 2),
  ('boundaries.change_topic', 'boundaries', 'themed', 3),
  ('boundaries.need_a_break', 'boundaries', 'themed', 4),
  ('boundaries.all_good', 'boundaries', 'themed', 5),
  ('boundaries.thanks_for_respect', 'boundaries', 'themed', 6);


-- Themes --------------------------------------------------------------------------

-- Whether a theme's names and descriptions are complete: exactly pt-BR, en and es, each with a
-- name of up to 60 characters and a description of up to 240.
create function private.theme_labels_valid(labels jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  lang text;
begin
  if labels is null or jsonb_typeof(labels) <> 'object' then
    return false;
  end if;
  if (select array_agg(k order by k collate "C") from jsonb_object_keys(labels) k)
    <> array['en', 'es', 'pt-BR']
  then
    return false;
  end if;
  foreach lang in array array['pt-BR', 'en', 'es'] loop
    if jsonb_typeof(labels -> lang) is distinct from 'object'
      or jsonb_typeof(labels -> lang -> 'name') is distinct from 'string'
      or jsonb_typeof(labels -> lang -> 'description') is distinct from 'string'
      or char_length(btrim(labels -> lang ->> 'name')) not between 1 and 60
      or char_length(btrim(labels -> lang ->> 'description')) not between 1 and 240
    then
      return false;
    end if;
  end loop;
  return true;
end;
$$;

-- Whether a theme's activities and message categories make sense: known activities, each once,
-- always the conversation; at most 14 categories, each once, always 'boundaries'; and gestures
-- both as an activity and as a category, or neither.
create function private.theme_lists_valid(activities text[], categories text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select activities is not null and categories is not null
    and activities <@ array['conversation', 'gestures', 'cards', 'tic_tac_toe']
    and 'conversation' = any (activities)
    and cardinality(activities) = (select count(distinct a) from unnest(activities) a)
    and cardinality(categories) between 1 and 14
    and cardinality(categories) = (select count(distinct c) from unnest(categories) c)
    and 'boundaries' = any (categories)
    and ('gestures' = any (activities)) = ('gestures' = any (categories));
$$;

revoke execute on function
  private.theme_labels_valid(jsonb),
  private.theme_lists_valid(text[], text[])
from public;

-- The themes, changed only by the project's owner. A theme is never deleted: one that's no longer
-- wanted is switched off (is_active), and experiences that had it keep it.
create table public.experience_themes (
  -- Lower case words joined by underscores, such as 'elegant_lounge'. Never changes.
  id text primary key,
  sort_order integer not null,
  is_active boolean not null default true,
  -- Only 'general', as for messages, until a later, approved step says otherwise.
  content_rating text not null default 'general',
  -- Which look the app gives the room, such as 'lounge'. An app that doesn't know it uses its
  -- usual look.
  style text not null,
  -- {"pt-BR": {"name": ..., "description": ...}, "en": {...}, "es": {...}}
  labels jsonb not null,
  -- What the two can do in the room: 'conversation' always, and 'gestures', 'cards' or
  -- 'tic_tac_toe' (each game still needs its own interaction and switch).
  activities text[] not null,
  -- The predefined message categories offered in the room.
  message_categories text[] not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint experience_themes_id_format check (
    id ~ '^[a-z]+(_[a-z]+)*$' and char_length(id) <= 40
  ),
  constraint experience_themes_rating_known check (content_rating in ('general')),
  constraint experience_themes_style_format check (
    style ~ '^[a-z]+(_[a-z]+)*$' and char_length(style) <= 30
  ),
  constraint experience_themes_labels_valid check (private.theme_labels_valid(labels)),
  constraint experience_themes_lists_valid check (
    private.theme_lists_valid(activities, message_categories)
  )
);

create index experience_themes_order_idx on public.experience_themes (sort_order, id);

-- Players don't read the table: get_experience_themes() gives the themes to players who may enter
-- the area, and nobody else. Moderators can read it, to see what a theme is.
alter table public.experience_themes enable row level security;
revoke all on public.experience_themes from public, anon, authenticated, service_role;
grant select on public.experience_themes to service_role;

-- Every category a theme offers has messages to send.
create function private.check_theme_categories()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (
    select 1 from unnest(new.message_categories) c
    where not exists (
      select 1 from public.predefined_messages p where p.category = c and p.is_active
    )
  ) then
    raise exception 'unknown message category';
  end if;
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function private.check_theme_categories() from public;

create trigger check_theme_categories
  before insert or update on public.experience_themes
  for each row execute function private.check_theme_categories();

insert into public.experience_themes
  (id, sort_order, style, labels, activities, message_categories)
values
  (
    'romantic_atmosphere', 1, 'rose',
    '{
      "pt-BR": {"name": "Clima romântico", "description": "Uma noite tranquila, com música suave e conversa gentil. Nada explícito: só um clima agradável para os dois."},
      "en": {"name": "Romantic atmosphere", "description": "A calm evening with soft music and gentle conversation. Nothing explicit: just a pleasant mood for the two of you."},
      "es": {"name": "Ambiente romántico", "description": "Una velada tranquila, con música suave y conversación amable. Nada explícito: solo un ambiente agradable para los dos."}
    }',
    array['conversation', 'gestures'],
    array['greetings', 'atmosphere', 'compliments', 'reactions', 'responses', 'boundaries', 'endings', 'gestures']
  ),
  (
    'elegant_lounge', 2, 'lounge',
    '{
      "pt-BR": {"name": "Lounge elegante", "description": "Um lounge sofisticado para conversar sem pressa e, se quiserem, jogar uma partida de cartas."},
      "en": {"name": "Elegant lounge", "description": "A stylish lounge for an unhurried chat and, if you both like, a round of cards."},
      "es": {"name": "Lounge elegante", "description": "Un lounge con estilo para charlar sin prisa y, si quieren, jugar una partida de cartas."}
    }',
    array['conversation', 'gestures', 'cards'],
    array['greetings', 'atmosphere', 'general', 'compliments', 'reactions', 'responses', 'boundaries', 'endings', 'gestures']
  ),
  (
    'getting_to_know', 3, 'sunrise',
    '{
      "pt-BR": {"name": "Conhecendo um ao outro", "description": "Perguntas leves para descobrir preferências, histórias e o que vocês têm em comum."},
      "en": {"name": "Getting to know each other", "description": "Light questions to discover tastes, stories and what you have in common."},
      "es": {"name": "Conociéndonos", "description": "Preguntas ligeras para descubrir gustos, historias y lo que tienen en común."}
    }',
    array['conversation'],
    array['greetings', 'introductions', 'questions', 'general', 'reactions', 'responses', 'boundaries', 'endings']
  ),
  (
    'couples_conversation', 4, 'candle',
    '{
      "pt-BR": {"name": "Conversa a dois", "description": "Perguntas para casais e quase casais: planos, viagens e as pequenas coisas que deixam o dia melhor."},
      "en": {"name": "Couples’ conversation", "description": "Questions for couples and would-be couples: plans, trips and the little things that make a day better."},
      "es": {"name": "Conversación en pareja", "description": "Preguntas para parejas y casi parejas: planes, viajes y las pequeñas cosas que alegran el día."}
    }',
    array['conversation', 'gestures'],
    array['greetings', 'couples', 'questions', 'compliments', 'reactions', 'responses', 'boundaries', 'endings', 'gestures']
  ),
  (
    'friendly_challenges', 5, 'arcade',
    '{
      "pt-BR": {"name": "Desafios amigáveis", "description": "Um pouco de competição saudável: jogo da velha, cartas e muita torcida."},
      "en": {"name": "Friendly challenges", "description": "A little healthy competition: tic-tac-toe, cards and plenty of cheering."},
      "es": {"name": "Desafíos amistosos", "description": "Un poco de competencia sana: tres en raya, cartas y muchos ánimos."}
    }',
    array['conversation', 'gestures', 'cards', 'tic_tac_toe'],
    array['greetings', 'challenges', 'games', 'reactions', 'responses', 'boundaries', 'endings', 'gestures']
  ),
  (
    'relaxed_social', 6, 'garden',
    '{
      "pt-BR": {"name": "Bate-papo descontraído", "description": "Sem pressa e sem pressão: conversa leve, gestos simpáticos e um jogo rápido se der vontade."},
      "en": {"name": "Relaxed hangout", "description": "No rush, no pressure: easy conversation, friendly gestures and a quick game if you feel like it."},
      "es": {"name": "Charla relajada", "description": "Sin prisa y sin presión: conversación ligera, gestos amables y una partida rápida si les apetece."}
    }',
    array['conversation', 'gestures', 'tic_tac_toe'],
    array['greetings', 'introductions', 'general', 'reactions', 'responses', 'boundaries', 'endings', 'gestures']
  );


-- Experiences are interactions ------------------------------------------------------

alter table public.interactions
  -- The theme both agreed to. Only for experiences.
  add column theme_id text references public.experience_themes (id),
  drop constraint interactions_kind_known,
  add constraint interactions_kind_known check (
    kind in ('conversation', 'social', 'game', 'tic_tac_toe', 'experience')
  ),
  add constraint interactions_theme_for_experiences check (
    (kind = 'experience') = (theme_id is not null)
  ),
  -- 'unavailable': the area was switched off, or a player was paused from it.
  drop constraint interactions_closed_reason_known,
  add constraint interactions_closed_reason_known check (
    closed_reason in ('removed', 'blocked', 'moderation', 'restricted', 'room_closed', 'unavailable')
  );

create index interactions_theme_idx on public.interactions (theme_id) where theme_id is not null;


-- Agreements, consents and preferences ------------------------------------------------

-- A player's agreement to the area's guidelines. A new row each time they agree to a version;
-- withdrawing marks it. Kept until the account is deleted, as with the AI companion's consent.
create table private.area_agreements (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  guidelines_version text not null,
  -- The language the guidelines were shown in.
  language text not null,
  given_at timestamptz not null default clock_timestamp(),
  withdrawn_at timestamptz,
  constraint area_agreements_version_format check (guidelines_version ~ '^[A-Za-z0-9._-]{1,40}$'),
  constraint area_agreements_language_known check (language in ('pt-BR', 'en', 'es')),
  constraint area_agreements_withdrawn_after check (withdrawn_at is null or withdrawn_at >= given_at)
);

create unique index area_agreements_one_standing on private.area_agreements (player_id, guidelines_version)
  where withdrawn_at is null;
create index area_agreements_player_idx on private.area_agreements (player_id, given_at desc);

-- Each player's consent to one experience: its theme, under one notice. Nothing else: no reason,
-- no preference, no message. It goes with the experience.
create table private.experience_consents (
  interaction_id uuid not null references public.interactions (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  theme_id text not null references public.experience_themes (id),
  notice_version text not null,
  -- The language the notice was shown in.
  language text not null,
  given_at timestamptz not null default clock_timestamp(),
  -- When the player left, cancelled or declined, which ended the experience.
  withdrawn_at timestamptz,
  constraint experience_consents_pkey primary key (interaction_id, player_id),
  constraint experience_consents_version_format check (notice_version ~ '^[A-Za-z0-9._-]{1,40}$'),
  constraint experience_consents_language_known check (language in ('pt-BR', 'en', 'es')),
  constraint experience_consents_withdrawn_after check (
    withdrawn_at is null or withdrawn_at >= given_at
  )
);

create index experience_consents_player_idx on private.experience_consents (player_id);
create index experience_consents_theme_idx on private.experience_consents (theme_id);

-- Whether a player can be invited to experiences, and to which themes. Nobody can be until they
-- say so. Only the themes two players have in common are ever shown, to those two.
create table private.experience_preferences (
  player_id uuid primary key references public.profiles (id) on delete cascade,
  open_to_invitations boolean not null default false,
  themes text[] not null default '{}',
  updated_at timestamptz not null default now(),
  constraint experience_preferences_themes_size check (cardinality(themes) <= 20)
);

alter table private.area_agreements enable row level security;
alter table private.experience_consents enable row level security;
alter table private.experience_preferences enable row level security;
revoke all on private.area_agreements, private.experience_consents, private.experience_preferences
  from public, anon, authenticated, service_role;


-- Who may enter -----------------------------------------------------------------------

-- Until when the player's age check counts for the area, or nothing if none does now: a passed
-- check at the assurance the area needs, not undone by a later expiry or revocation, newer than
-- any open report that the player seems under 18 from someone they matched with, and recent
-- enough. Players never write age checks: only the trusted service does.
create function private.area_check_until(player uuid, settings private.experience_settings)
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select max(least(
      coalesce(v.valid_until, 'infinity'::timestamptz),
      case
        when settings.check_valid_hours is null then 'infinity'::timestamptz
        else v.checked_at + make_interval(hours => settings.check_valid_hours)
      end
    ))
  from public.age_verifications v
  where v.user_id = area_check_until.player
    and v.outcome = 'passed'
    and (settings.required_assurance = 'basic' or v.assurance = 'high')
    and not exists (
      select 1 from public.age_verifications later
      where later.user_id = v.user_id
        and later.outcome in ('expired', 'revoked')
        and (later.checked_at, later.created_at) >= (v.checked_at, v.created_at)
    )
    and v.checked_at > coalesce((
      select max(r.created_at) from public.player_reports r
      join public.matches m
        on m.player_one_id = least(r.reporter_id, r.reported_id)
        and m.player_two_id = greatest(r.reporter_id, r.reported_id)
      where r.reported_id = v.user_id
        and r.reason = 'underage'
        and r.status in ('open', 'reviewing')
    ), '-infinity'::timestamptz);
$$;

-- Whether the player's age check counts for the area now.
create function private.area_verified(player uuid, settings private.experience_settings)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.is_verified_adult(area_verified.player)
    and coalesce(private.area_check_until(area_verified.player, settings) > now(), false);
$$;

-- Where the player's agreement to the guidelines stands:
--
--   given      they agreed to the current version, and haven't withdrawn
--   renew      they agreed to an earlier version: it has changed
--   withdrawn  they withdrew, and haven't agreed since
--   needed     they've never agreed
create function private.area_agreement_state(player uuid, settings private.experience_settings)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when exists (
      select 1 from private.area_agreements a
      where a.player_id = area_agreement_state.player
        and a.guidelines_version = settings.guidelines_version
        and a.withdrawn_at is null
    ) then 'given'
    when exists (
      select 1 from private.area_agreements a
      where a.player_id = area_agreement_state.player and a.withdrawn_at is null
    ) then 'renew'
    when exists (
      select 1 from private.area_agreements a where a.player_id = area_agreement_state.player
    ) then 'withdrawn'
    else 'needed'
  end;
$$;

-- Everything needed to be in the area now: the switch, everything needed to meet players, the
-- area's age check, and the current guidelines agreed to.
create function private.can_enter_area(player uuid)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
declare
  settings private.experience_settings;
begin
  if not private.feature_is_on('adult_area') or not private.can_meet_players(can_enter_area.player) then
    return false;
  end if;
  select s.* into settings from private.experience_settings s;
  if not found then
    return false;
  end if;
  return private.area_verified(can_enter_area.player, settings)
    and private.area_agreement_state(can_enter_area.player, settings) = 'given';
end;
$$;

-- The themes `me` can ask `partner` for, best first: themes both have chosen and that are on,
-- with both open to invitations and both able to enter the area. The caller has checked `me`.
create function private.themes_between(me uuid, partner uuid)
returns table (theme_id text)
language plpgsql
stable
set search_path = ''
as $$
begin
  if not private.can_enter_area(themes_between.partner) then
    return;
  end if;
  return query
    select t.id
    from public.experience_themes t
    join private.experience_preferences mine
      on mine.player_id = themes_between.me and mine.open_to_invitations
    join private.experience_preferences theirs
      on theirs.player_id = themes_between.partner and theirs.open_to_invitations
    where t.is_active and t.id = any (mine.themes) and t.id = any (theirs.themes)
    order by t.sort_order, t.id;
end;
$$;

-- Closes every open experience of `player`, or every one if `player` is empty. With `closer`, as
-- that player leaving: their own requests cancelled, requests to them declined, experiences ended.
-- Without, as the database: `reason` is kept, and never shown. Rows are taken in order, so two of
-- these never wait for each other.
create function private.close_open_experiences(player uuid, closer uuid, reason text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.interactions i
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_open_experiences.player is null
      or close_open_experiences.player in (i.requester_id, i.recipient_id))
  order by i.id
  for update;

  update public.interactions i
  set status = case
        when i.status = 'pending' and i.expires_at <= now() then 'expired'
        when i.status = 'pending' and i.requester_id = close_open_experiences.closer then 'cancelled'
        when i.status = 'pending' and i.recipient_id = close_open_experiences.closer then 'declined'
        when i.status = 'pending' then 'cancelled'
        else 'ended'
      end,
      closed_at = case
        when i.status = 'pending' and i.expires_at <= now() then i.expires_at
        else now()
      end,
      closed_by = case
        when i.status = 'pending' and i.expires_at <= now() then null
        when close_open_experiences.closer in (i.requester_id, i.recipient_id)
          then close_open_experiences.closer
      end,
      closed_reason = case
        when close_open_experiences.closer is null then close_open_experiences.reason
      end
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_open_experiences.player is null
      or close_open_experiences.player in (i.requester_id, i.recipient_id));
end;
$$;

revoke execute on function
  private.area_check_until(uuid, private.experience_settings),
  private.area_verified(uuid, private.experience_settings),
  private.area_agreement_state(uuid, private.experience_settings),
  private.can_enter_area(uuid),
  private.themes_between(uuid, uuid),
  private.close_open_experiences(uuid, uuid, text)
from public;


-- Starting an experience ------------------------------------------------------------

-- As in add_tic_tac_toe.sql, plus what's marked "Experiences": only with the switch on, both
-- players able to enter the area, and both players' standing consent to this experience. So an
-- experience can't be started by accept_interaction(), or any other way, without them.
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

  -- Experiences: the area, and both consents.
  if interaction.kind = 'experience' then
    if not private.can_enter_area(interaction.requester_id)
      or not private.can_enter_area(interaction.recipient_id)
    then
      raise exception 'area_unavailable';
    end if;
    if (
      select count(*) from private.experience_consents c
      where c.interaction_id = interaction.id
        and c.player_id in (interaction.requester_id, interaction.recipient_id)
        and c.theme_id = interaction.theme_id
        and c.withdrawn_at is null
    ) < 2 then
      raise exception 'consent_required';
    end if;
  end if;

  update public.interactions i
  set status = 'accepted',
      -- Experiences: when it starts, after both consents, rather than when the transaction began.
      accepted_at = case when interaction.kind = 'experience' then clock_timestamp() else now() end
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


-- Functions players can call --------------------------------------------------------
--
-- Like the others, they run with the owner's rights because players have none of their own,
-- take the player from auth.uid(), and raise short codes that the app turns into messages. An
-- experience that isn't the player's is reported as missing, so ids can't be tested, and every
-- reason a player can't be invited looks the same: 'experience_unavailable'.

-- Where this player stands with the area, and their own choices:
--
--   profile_incomplete    no username or avatar yet
--   unavailable           the area, or discovery, is switched off
--   restricted            suspended or banned
--   verification_needed   no age check that counts for the area: none, not strong enough, too old,
--                         or older than an open report that they seem under 18
--   agreement_needed      hasn't agreed to the current guidelines
--   ready                 can enter
--
-- `verified_until` is when their age check stops counting for the area ('infinity' if never).
-- Themes are never here: only get_experience_themes() gives them, once the player is ready.
create function public.get_area_status()
returns table (
  status text,
  verified_until timestamptz,
  guidelines_version text,
  consent_version text,
  agreement text,
  open_to_invitations boolean,
  themes text[]
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.experience_settings;
  check_until timestamptz;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  select s.* into settings from private.experience_settings s;
  check_until := case
    when private.is_verified_adult(me) then private.area_check_until(me, settings)
  end;
  if check_until <= now() then
    check_until := null;
  end if;

  return query
    select
      case
        when not private.has_finished_profile(me) then 'profile_incomplete'
        when not private.feature_is_on('adult_area') or not private.discovery_is_open()
          then 'unavailable'
        when not private.in_good_standing(me) then 'restricted'
        when check_until is null then 'verification_needed'
        when private.area_agreement_state(me, settings) <> 'given' then 'agreement_needed'
        else 'ready'
      end,
      check_until,
      settings.guidelines_version,
      settings.consent_version,
      private.area_agreement_state(me, settings),
      coalesce(p.open_to_invitations, false),
      coalesce(p.themes, '{}'::text[])
    from (select 1) one
    left join private.experience_preferences p on p.player_id = me;
end;
$$;

-- Agrees to the area's guidelines, in `guidelines_version`, as shown in `language`. It must be the
-- current version, or it's refused with guidelines_outdated: the app has to show the current
-- guidelines. Only a player whose age check counts for the area can agree. Agreeing again changes
-- nothing.
create function public.give_area_agreement(guidelines_version text, language text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.experience_settings;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if give_area_agreement.guidelines_version is null or give_area_agreement.language is null
    or give_area_agreement.language not in ('pt-BR', 'en', 'es')
    or char_length(give_area_agreement.guidelines_version) > 40
  then
    raise exception 'invalid_request';
  end if;

  -- Counted first, then the player, as every request does (deleting an account waits for both).
  perform private.take_allowance(me, 'settings');
  perform 1 from public.profiles p where p.id = me for key share;
  if not found then
    raise exception 'not_logged_in';
  end if;

  select s.* into settings from private.experience_settings s;
  if not private.feature_is_on('adult_area') or not private.can_meet_players(me)
    or not private.area_verified(me, settings)
  then
    raise exception 'area_unavailable';
  end if;
  if give_area_agreement.guidelines_version <> settings.guidelines_version then
    raise exception 'guidelines_outdated';
  end if;

  insert into private.area_agreements (player_id, guidelines_version, language)
  values (me, settings.guidelines_version, give_area_agreement.language)
  on conflict do nothing; -- area_agreements_one_standing: already agreed
end;
$$;

-- Leaves the area: withdraws every agreement, ends every experience the player is in (and
-- cancels or declines their requests), and forgets their preferences. Works whatever the switch
-- and the player's standing, like any way of stopping.
create function public.withdraw_area_agreement()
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

  if not exists (select 1 from public.profiles p where p.id = me) then
    raise exception 'not_logged_in';
  end if;

  perform private.take_allowance(me, 'safety');
  -- The player, as a suspension does: a request or an acceptance under way, which holds them
  -- shared, finishes first and is closed below; one that comes later waits, then finds they've left.
  perform 1 from public.profiles p where p.id = me for update;

  update private.area_agreements a
  set withdrawn_at = greatest(clock_timestamp(), a.given_at)
  where a.player_id = me and a.withdrawn_at is null;

  perform private.close_open_experiences(me, me, null);

  delete from private.experience_preferences p where p.player_id = me;
end;
$$;

-- Every theme, for a player who can enter the area, in order: what each is called and offers.
-- Those switched off are included, marked, for experiences that had them; new requests can't use
-- them. Nobody else sees any theme, not even its name.
create function public.get_experience_themes()
returns table (
  theme_id text,
  is_active boolean,
  style text,
  labels jsonb,
  activities text[],
  message_categories text[]
)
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
  if not private.can_enter_area(me) then
    raise exception 'area_unavailable';
  end if;

  perform private.take_allowance(me, 'browse');

  return query
    select t.id, t.is_active, t.style, t.labels, t.activities, t.message_categories
    from public.experience_themes t
    order by t.sort_order, t.id;
end;
$$;

-- Changes whether the player can be invited to experiences, and to which themes: ids of themes
-- that are on, at most 20. Repeats are removed.
create function public.set_experience_preferences(open_to_invitations boolean, themes text[])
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
  if set_experience_preferences.open_to_invitations is null
    or set_experience_preferences.themes is null
    or cardinality(set_experience_preferences.themes) > 20
  then
    raise exception 'invalid_request';
  end if;
  if not private.can_enter_area(me) then
    raise exception 'area_unavailable';
  end if;
  if exists (
    select 1 from unnest(set_experience_preferences.themes) wanted
    where wanted is null
      or not exists (select 1 from public.experience_themes t where t.id = wanted and t.is_active)
  ) then
    raise exception 'invalid_request';
  end if;

  perform private.take_allowance(me, 'settings');

  insert into private.experience_preferences as p (player_id, open_to_invitations, themes, updated_at)
  values (
    me,
    set_experience_preferences.open_to_invitations,
    array(select distinct wanted from unnest(set_experience_preferences.themes) wanted order by 1),
    now()
  )
  on conflict on constraint experience_preferences_pkey do update
  set open_to_invitations = excluded.open_to_invitations,
      themes = excluded.themes,
      updated_at = excluded.updated_at;
end;
$$;

-- The themes this player can ask a match for: those both have chosen, if both are open to
-- invitations and can enter the area. Empty otherwise, whatever the reason.
create function public.get_experience_options(match_id uuid)
returns table (theme_id text)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.can_enter_area(me) then
    raise exception 'area_unavailable';
  end if;

  select case when m.player_one_id = me then m.player_two_id else m.player_one_id end
  into partner
  from public.matches m
  where m.id = get_experience_options.match_id and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;
  perform private.require_open_match(me, partner, get_experience_options.match_id);
  perform private.take_allowance(me, 'browse');

  return query select b.theme_id from private.themes_between(me, partner) b;
end;
$$;

-- Asks the other player in a match for an experience with `theme`, agreeing to it under the
-- consent notice `consent_version` (the current one, or consent_outdated), shown in `language`.
-- Returns it:
--
--   pending   waiting for their answer, including when this player had already asked
--   accepted  it has started: it already had, or the other player had asked for the same theme,
--             each agreeing to it, which is a yes from each
--
-- With an open experience of another theme in the match, returns that one: there's one at a time.
-- After the other player declines, the one who asked waits (decline_cooldown_hours) before asking
-- again in that match, and can ask at most requests_per_match_per_day times a day.
create function public.request_experience(
  match_id uuid,
  theme text,
  consent_version text,
  language text
)
returns table (interaction_id uuid, status text, theme_id text, is_mine boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.experience_settings;
  partner uuid;
  existing public.interactions;
  new_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if request_experience.theme is null or request_experience.consent_version is null
    or request_experience.language is null
    or request_experience.language not in ('pt-BR', 'en', 'es')
    or char_length(request_experience.theme) > 40
    or char_length(request_experience.consent_version) > 40
  then
    raise exception 'invalid_request';
  end if;
  perform private.lock_area_switch(false);
  if not private.can_enter_area(me) then
    raise exception 'area_unavailable';
  end if;

  select s.* into settings from private.experience_settings s;
  if request_experience.consent_version <> settings.consent_version then
    raise exception 'consent_outdated';
  end if;

  select case when m.player_one_id = me then m.player_two_id else m.player_one_id end
  into partner
  from public.matches m
  where m.id = request_experience.match_id and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;

  perform private.take_allowance(me, 'interaction');
  perform private.lock_players(me, partner);
  -- Checked again, now that a block, a removal or a suspension can't happen meanwhile.
  perform private.require_open_match(me, partner, request_experience.match_id);
  if not private.can_enter_area(me) then
    raise exception 'area_unavailable';
  end if;
  perform private.expire_requests(request_experience.match_id);

  select i.* into existing
  from public.interactions i
  where i.match_id = request_experience.match_id
    and i.kind = 'experience'
    and i.status in ('pending', 'accepted')
  for update;

  if found then
    -- Both asked for the same experience, each agreeing to it: that's a yes from each.
    if existing.status = 'pending' and existing.recipient_id = me
      and existing.theme_id = request_experience.theme
    then
      if not exists (
        select 1 from private.themes_between(me, partner) b
        where b.theme_id = request_experience.theme
      ) then
        raise exception 'experience_unavailable';
      end if;
      insert into private.experience_consents
        (interaction_id, player_id, theme_id, notice_version, language)
      values (existing.id, me, existing.theme_id, settings.consent_version, request_experience.language)
      on conflict on constraint experience_consents_pkey do nothing;
      perform private.start_interaction(existing);
    end if;
    return query
      select i.id, i.status, i.theme_id, i.requester_id = me
      from public.interactions i
      where i.id = existing.id;
    return;
  end if;

  if not exists (
    select 1 from private.themes_between(me, partner) b where b.theme_id = request_experience.theme
  ) then
    raise exception 'experience_unavailable';
  end if;

  if exists (
    select 1 from public.interactions i
    where i.match_id = request_experience.match_id
      and i.kind = 'experience'
      and i.requester_id = me
      and i.status = 'declined'
      and i.closed_at > now() - make_interval(hours => settings.decline_cooldown_hours)
  ) then
    raise exception 'experience_cooldown';
  end if;

  if (
    select count(*) from public.interactions i
    where i.match_id = request_experience.match_id
      and i.kind = 'experience'
      and i.requester_id = me
      and i.created_at > now() - interval '24 hours'
  ) >= settings.requests_per_match_per_day
  -- And the limit on every kind of request in a match, as in add_interactions.sql.
  or (
    select count(*) from public.interactions i
    where i.match_id = request_experience.match_id
      and i.requester_id = me
      and i.created_at > now() - interval '24 hours'
  ) >= 10 then
    raise exception 'too_many_requests';
  end if;

  insert into public.interactions as i
    (match_id, kind, theme_id, requester_id, recipient_id, expires_at)
  values (
    request_experience.match_id, 'experience', request_experience.theme, me, partner,
    now() + make_interval(mins => settings.request_minutes)
  )
  returning i.id into new_id;

  insert into private.experience_consents
    (interaction_id, player_id, theme_id, notice_version, language)
  values (new_id, me, request_experience.theme, settings.consent_version, request_experience.language);

  return query select new_id, 'pending'::text, request_experience.theme, true;
end;
$$;

-- Accepts an experience the other player asked for, agreeing to it under the consent notice
-- `consent_version` (the current one, or consent_outdated), shown in `language`. It has started
-- by the time this returns. Accepting again returns the same.
create function public.accept_experience(interaction_id uuid, consent_version text, language text)
returns table (status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.experience_settings;
  request public.interactions;
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if accept_experience.consent_version is null or accept_experience.language is null
    or accept_experience.language not in ('pt-BR', 'en', 'es')
    or char_length(accept_experience.consent_version) > 40
  then
    raise exception 'invalid_request';
  end if;
  perform private.lock_area_switch(false);
  if not private.can_enter_area(me) then
    raise exception 'area_unavailable';
  end if;

  select s.* into settings from private.experience_settings s;
  if accept_experience.consent_version <> settings.consent_version then
    raise exception 'consent_outdated';
  end if;

  select i.* into request
  from public.interactions i
  where i.id = accept_experience.interaction_id
    and i.kind = 'experience'
    and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  partner := case when request.requester_id = me then request.recipient_id else request.requester_id end;

  perform private.take_allowance(me, 'interaction');
  perform private.lock_players(me, partner);

  select i.* into request
  from public.interactions i
  where i.id = accept_experience.interaction_id
  for update;

  if request.status = 'accepted' then
    perform private.require_open_match(me, partner, request.match_id);
    return query select 'accepted'::text;
    return;
  end if;
  if request.requester_id = me then
    raise exception 'own_request';
  end if;
  perform private.require_pending(request);
  perform private.require_open_match(me, partner, request.match_id);
  if not private.can_enter_area(me) then
    raise exception 'area_unavailable';
  end if;
  -- The other player can still enter, and the theme is still on.
  if not private.can_enter_area(partner)
    or not exists (
      select 1 from public.experience_themes t where t.id = request.theme_id and t.is_active
    )
  then
    raise exception 'experience_unavailable';
  end if;

  insert into private.experience_consents
    (interaction_id, player_id, theme_id, notice_version, language)
  values (request.id, me, request.theme_id, settings.consent_version, accept_experience.language)
  on conflict on constraint experience_consents_pkey do nothing;

  perform private.start_interaction(request);

  return query select 'accepted'::text;
end;
$$;

-- Withdraws this player's consent to an experience, which ends it for both at once: their own
-- request is cancelled, a request to them declined (the other player isn't told why), one that
-- has started ended. Doing it again, or after it has closed, changes nothing. Works whatever the
-- switch and the player's standing, like any way of stopping. The generic decline_interaction(),
-- cancel_interaction() and end_interaction() do the same for an experience.
create function public.withdraw_experience_consent(interaction_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_experience public.interactions;
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  select i.* into found_experience
  from public.interactions i
  where i.id = withdraw_experience_consent.interaction_id
    and i.kind = 'experience'
    and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if found_experience.status not in ('pending', 'accepted') then
    return;
  end if;
  partner := case
    when found_experience.requester_id = me then found_experience.recipient_id
    else found_experience.requester_id
  end;

  perform private.take_allowance(me, 'safety');
  perform private.lock_players(me, partner);

  select i.* into found_experience
  from public.interactions i
  where i.id = withdraw_experience_consent.interaction_id
  for update;

  if not found or found_experience.status not in ('pending', 'accepted') then
    return;
  end if;

  -- The consent is marked withdrawn too (record_experience_withdrawal, below).
  update public.interactions i
  set status = case
        when i.status = 'pending' and i.expires_at <= now() then 'expired'
        when i.status = 'pending' and i.requester_id = me then 'cancelled'
        when i.status = 'pending' then 'declined'
        else 'ended'
      end,
      closed_at = case
        when i.status = 'pending' and i.expires_at <= now() then i.expires_at
        else now()
      end,
      closed_by = case when i.status = 'pending' and i.expires_at <= now() then null else me end
  where i.id = found_experience.id;

  -- A request that had run out is expired, not withdrawn, but the player has still said so.
  update private.experience_consents c
  set withdrawn_at = greatest(clock_timestamp(), c.given_at)
  where c.interaction_id = found_experience.id and c.player_id = me and c.withdrawn_at is null;
end;
$$;

-- The player's experiences: every request and experience still open, and those that closed in
-- the last day, so the app can say what happened. At most 100, open ones first, then newest first.
-- Like get_my_interactions(), only in active matches with a partner who can meet players and
-- isn't blocked either way.
create function public.get_my_experiences()
returns table (
  interaction_id uuid,
  match_id uuid,
  theme_id text,
  status text,
  is_mine boolean,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  unread_count integer,
  last_message_at timestamptz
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
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'conversation');

  return query
    select v.interaction_id, v.match_id, i.theme_id, v.status, v.is_mine, v.created_at,
      v.expires_at, v.accepted_at, v.closed_at, v.closed_by_me, v.unread_count, v.last_message_at
    from private.interactions_for(me) v
    join public.interactions i on i.id = v.interaction_id
    where v.kind = 'experience'
      and (v.status in ('pending', 'accepted') or v.closed_at > now() - interval '24 hours')
    order by v.status in ('pending', 'accepted') desc, v.created_at desc, v.interaction_id
    limit 100;
end;
$$;

-- Sends a predefined message, or a gesture, in an experience that has started: one from a
-- category its theme offers, and switched on. Both players must still be able to enter the area,
-- and both consents must stand. `client_id` is chosen by the app for each message: sending it
-- again returns the message already stored, even if the experience has ended since.
create function public.send_experience_message(interaction_id uuid, message_id text, client_id uuid)
returns table (id uuid, created_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_experience public.interactions;
  partner uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if send_experience_message.message_id is null or send_experience_message.client_id is null then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select i.* into found_experience
  from public.interactions i
  where i.id = send_experience_message.interaction_id
    and i.kind = 'experience'
    and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  if not exists (
    select 1
    from public.predefined_messages p
    join public.experience_themes t on t.id = found_experience.theme_id
    where p.id = send_experience_message.message_id
      and p.is_active
      and p.content_rating = 'general'
      and p.category = any (t.message_categories)
  ) then
    raise exception 'invalid_message';
  end if;
  partner := case
    when found_experience.requester_id = me then found_experience.recipient_id
    else found_experience.requester_id
  end;

  perform private.take_allowance(me, 'message');
  perform private.lock_players(me, partner);

  -- The same message again, after a reply was lost.
  return query
    select msg.id, msg.created_at
    from public.interaction_messages msg
    where msg.interaction_id = found_experience.id
      and msg.sender_id = me
      and msg.client_id = send_experience_message.client_id;
  if found then
    return;
  end if;

  -- Leaving waits for a message being sent, and a message waits for leaving.
  select i.* into found_experience
  from public.interactions i
  where i.id = found_experience.id
  for share;

  if found_experience.status <> 'accepted' then
    raise exception using message = 'interaction_' || found_experience.status;
  end if;
  perform private.require_open_match(me, partner, found_experience.match_id);
  if not private.can_enter_area(me) or not private.can_enter_area(partner) then
    raise exception 'area_unavailable';
  end if;
  perform 1 from private.experience_consents c
  where c.interaction_id = found_experience.id and c.withdrawn_at is null
  for share;
  if not found or (
    select count(*) from private.experience_consents c
    where c.interaction_id = found_experience.id
      and c.player_id in (found_experience.requester_id, found_experience.recipient_id)
      and c.withdrawn_at is null
  ) < 2 then
    raise exception 'consent_required';
  end if;
  perform private.touch_activity(me);

  return query
    -- Stamped when it's stored, after the checks: never before the experience started, or after
    -- it closed.
    insert into public.interaction_messages as msg
      (interaction_id, sender_id, message_id, client_id, created_at)
    values (
      found_experience.id, me, send_experience_message.message_id, send_experience_message.client_id,
      clock_timestamp()
    )
    returning msg.id, msg.created_at;
end;
$$;

-- An experience's messages, oldest first. A page holds at most 50:
--
--   neither id   the newest messages
--   before_id    the ones just before that message, to read further back
--   after_id     the ones just after it, to catch up after being offline
create function public.get_experience_messages(
  interaction_id uuid,
  before_id uuid default null,
  after_id uuid default null,
  page_size integer default 30
)
returns table (
  id uuid,
  is_mine boolean,
  message_id text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_experience public.interactions;
  partner uuid;
  anchor_at timestamptz;
  anchor_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if page_size is null or page_size not between 1 and 50
    or (before_id is not null and after_id is not null)
  then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select i.* into found_experience
  from public.interactions i
  where i.id = get_experience_messages.interaction_id
    and i.kind = 'experience'
    and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  partner := case
    when found_experience.requester_id = me then found_experience.recipient_id
    else found_experience.requester_id
  end;
  perform private.require_open_match(me, partner, found_experience.match_id);
  perform private.take_allowance(me, 'conversation');

  if coalesce(before_id, after_id) is not null then
    select msg.created_at, msg.id into anchor_at, anchor_id
    from public.interaction_messages msg
    where msg.id = coalesce(before_id, after_id)
      and msg.interaction_id = found_experience.id;

    if not found then
      raise exception 'invalid_request';
    end if;
  end if;

  if after_id is not null then
    return query
      select msg.id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      where msg.interaction_id = found_experience.id
        and (msg.created_at, msg.id) > (anchor_at, anchor_id)
      order by msg.created_at, msg.id
      limit page_size;
    return;
  end if;

  return query
    select page.* from (
      select msg.id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      where msg.interaction_id = found_experience.id
        and (anchor_at is null or (msg.created_at, msg.id) < (anchor_at, anchor_id))
      order by msg.created_at desc, msg.id desc
      limit page_size
    ) page
    order by page.created_at, page.id;
end;
$$;

-- Notes that the player has read an experience's messages, on every device. The other player
-- isn't told.
create function public.mark_experience_read(interaction_id uuid)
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

  perform private.take_allowance(me, 'conversation');

  -- Only where there's something new, so reading changes nothing otherwise.
  update public.interactions i
  set requester_read_at = case when i.requester_id = me then now() else i.requester_read_at end,
      recipient_read_at = case when i.recipient_id = me then now() else i.recipient_read_at end
  where i.id = mark_experience_read.interaction_id
    and i.kind = 'experience'
    and me in (i.requester_id, i.recipient_id)
    and exists (
      select 1 from public.interaction_messages msg
      where msg.interaction_id = i.id
        and msg.sender_id <> me
        and msg.created_at > coalesce(
          case when i.requester_id = me then i.requester_read_at else i.recipient_read_at end,
          '-infinity'
        )
    );
end;
$$;

-- As in add_ai_companion.sql, plus the area: whether the switch is on and the player can meet
-- players. Whether they can enter is get_area_status()'s to say.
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
    select 'adult_area'::text, private.feature_is_on('adult_area') and private.can_meet_players(me);
end;
$$;

revoke execute on function
  public.get_area_status(),
  public.give_area_agreement(text, text),
  public.withdraw_area_agreement(),
  public.get_experience_themes(),
  public.set_experience_preferences(boolean, text[]),
  public.get_experience_options(uuid),
  public.request_experience(uuid, text, text, text),
  public.accept_experience(uuid, text, text),
  public.withdraw_experience_consent(uuid),
  public.get_my_experiences(),
  public.send_experience_message(uuid, text, uuid),
  public.get_experience_messages(uuid, uuid, uuid, integer),
  public.mark_experience_read(uuid)
-- Only for players: the secret key has no use for them, since each acts as the player asking.
from public, anon, authenticated, service_role;

grant execute on function
  public.get_area_status(),
  public.give_area_agreement(text, text),
  public.withdraw_area_agreement(),
  public.get_experience_themes(),
  public.set_experience_preferences(boolean, text[]),
  public.get_experience_options(uuid),
  public.request_experience(uuid, text, text, text),
  public.accept_experience(uuid, text, text),
  public.withdraw_experience_consent(uuid),
  public.get_my_experiences(),
  public.send_experience_message(uuid, text, uuid),
  public.get_experience_messages(uuid, uuid, uuid, integer),
  public.mark_experience_read(uuid)
to authenticated;


-- Ending experiences --------------------------------------------------------------------

-- A player who leaves, cancels or declines an experience, by any function, has withdrawn their
-- consent to it: it's marked. When the database closes it, nobody has.
create function private.record_experience_withdrawal()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update private.experience_consents c
  set withdrawn_at = greatest(clock_timestamp(), c.given_at)
  where c.interaction_id = new.id and c.player_id = new.closed_by and c.withdrawn_at is null;
  return null;
end;
$$;

-- Switching the area off closes every experience at once.
create function private.close_experiences_when_switched_off()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.lock_area_switch(true);
  perform private.close_open_experiences(null, null, 'unavailable');
  return null;
end;
$$;

-- An experience closes when it's closed, by any function, not when the transaction closing it
-- began: the messages sent before it, which that transaction waited for, are never stamped after
-- it. A request that ran out keeps the time it ran out.
create function private.stamp_experience_closing()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.closed_at := clock_timestamp();
  return new;
end;
$$;

revoke execute on function
  private.record_experience_withdrawal(),
  private.close_experiences_when_switched_off(),
  private.stamp_experience_closing()
from public;

create trigger stamp_experience_closing
  before update of status on public.interactions
  for each row
  when (
    new.kind = 'experience'
    and old.status in ('pending', 'accepted')
    and new.status in ('declined', 'cancelled', 'ended')
  )
  execute function private.stamp_experience_closing();

create trigger record_experience_withdrawal
  after update of status on public.interactions
  for each row
  when (
    new.kind = 'experience'
    and old.status in ('pending', 'accepted')
    and new.status in ('declined', 'cancelled', 'ended')
    and new.closed_by is not null
  )
  execute function private.record_experience_withdrawal();

create trigger close_experiences_when_switched_off
  after update of enabled on private.feature_switches
  for each row
  when (new.name = 'adult_area' and old.enabled and not new.enabled)
  execute function private.close_experiences_when_switched_off();
