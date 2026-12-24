-- Designated testers (Milestone 3, 24 December 2026): four switches that are off for everyone can
-- be on for chosen accounts only, so the client's testers can use what's built without it being
-- open to every account on the project.
--
--   * The four: 'view_once_photos', 'private_camera', 'card_game_photos' and
--     'personalized_quiz_questions'. No other switch can have testers.
--   * Two things are needed, both written by the project's administrators (the database's owner,
--     as for every switch and every moderation action), never by the app or a player:
--       - the switch's new column `designated_testers` on; and
--       - an account's grant for that feature in private.feature_testers: who, which feature,
--         optionally until when, who granted it and why. A grant can be revoked at once
--         (revoked_at), and a revoked or expired grant counts for nothing. One grant in force per
--         account and feature. Nothing is granted automatically: a new account has none.
--     private.grant_feature_tester() and private.revoke_feature_tester() do both safely.
--   * A switch that's on (`enabled`) is on for everyone, as before. `designated_testers` adds
--     nothing to it. To turn a feature off for everyone, testers included, at once: `enabled` and
--     `designated_testers` off. To turn off every tester's access to every feature at once:
--     `update private.feature_switches set designated_testers = false`.
--   * Shared things need both players to qualify: a photo in a game of Verdade ou Desafio or
--     Cartas da Sedução (the wheel's photo segment, agreeing to the photos being useful, sending,
--     opening), and a written question being asked in a quiz, or a question being skipped. Writing
--     a question and the camera are the player's own. Everything that was needed before still is:
--     the game's switch, both players verified adults, both agreeing for that game, the two able
--     to play together (no block, suspension or ban), the 18+ rules, reports, the clean-ups.
--     Withdrawing, declining, taking back, reporting and the clean-up work as before, whatever
--     the switches and grants; a photo waiting between two players who no longer both qualify is
--     removed by the next clean-up, as when the switch goes off.
--   * Minha curiosidade needs an app that knows written questions (1.0-test.8, version code 8, or
--     later): an older app can't show one and stops at the results. The server can't tell which
--     app a player uses, so a grant for 'personalized_quiz_questions' must record the version the
--     tester confirmed on every phone they use (app_version_code, 8 or more): it's refused
--     without it.
--   * Nothing tells a player who is a tester. Players have no rights on private.feature_testers,
--     which also has row-level security with no policy; the functions answer only for the player
--     who asks (get_feature_availability, get_quiz_question_status), or for a game as a whole
--     (available or not), never why.
--
-- Changes, each as in its latest version with only its switch check changed: on Verdade ou
-- Desafio, private.require_photo_player(), private.photos_allowed(),
-- get_truth_or_dare_photo_consent() and private.truth_or_dare_segment_ready() (from
-- add_view_once_photos.sql); in Cartas da Sedução, private.require_card_photo_player(),
-- private.card_photos_allowed() and private.card_game_photos_for() (from
-- add_card_game_photos_switch.sql); for Minha curiosidade, private.require_quiz_question_player(),
-- get_quiz_question_status(), invite_to_quiz() and submit_quiz_answer(); and
-- get_feature_availability() (from add_personalized_quiz_questions.sql). Everything that called
-- them (sending, opening, the wheel, get_card_game, the clean-up of photos) follows. New:
-- can_skip_quiz_questions(), for apps from 1.0-test.9 to offer skipping only where it works.
--
-- Needs add_personalized_quiz_questions.sql.
--
-- Rollback: put back the functions above from the migrations named; drop
-- public.can_skip_quiz_questions(), private.card_game_photos_on_for(), private.feature_is_on_for_both(),
-- private.feature_is_on_for(), private.is_feature_tester(), private.grant_feature_tester() and
-- private.revoke_feature_tester(); drop the table private.feature_testers; drop the constraint
-- feature_switches_testers_known and the column designated_testers of private.feature_switches.


-- The switches ---------------------------------------------------------------------------------

alter table private.feature_switches
  add column designated_testers boolean not null default false,
  add constraint feature_switches_testers_known check (
    not designated_testers
    or name in ('view_once_photos', 'private_camera', 'card_game_photos', 'personalized_quiz_questions')
  );


-- The grants -----------------------------------------------------------------------------------

create table private.feature_testers (
  id uuid primary key default gen_random_uuid(),
  feature text not null,
  player_id uuid not null references public.profiles (id) on delete cascade,
  -- For 'personalized_quiz_questions': the app's version code the tester confirmed on every phone
  -- they use (1.0-test.8 is 8).
  app_version_code integer,
  -- Why, for the record. Never shown to players.
  note text,
  -- Which administrator, for the record. Never shown to players.
  granted_by text not null,
  granted_at timestamptz not null default now(),
  -- Empty means until it's revoked.
  expires_at timestamptz,
  revoked_by text,
  revoked_at timestamptz,
  constraint feature_testers_feature_known check (
    feature in ('view_once_photos', 'private_camera', 'card_game_photos', 'personalized_quiz_questions')
  ),
  constraint feature_testers_app_version check (
    feature <> 'personalized_quiz_questions' or coalesce(app_version_code, 0) >= 8
  ),
  constraint feature_testers_expires_later check (expires_at is null or expires_at > granted_at),
  constraint feature_testers_revoked_both check ((revoked_at is null) = (revoked_by is null)),
  constraint feature_testers_granted_by_length check (char_length(granted_by) between 1 and 100),
  constraint feature_testers_revoked_by_length check (char_length(revoked_by) between 1 and 100),
  constraint feature_testers_note_length check (char_length(note) <= 500)
);

-- One grant in force per account and feature.
create unique index feature_testers_one_in_force
  on private.feature_testers (feature, player_id) where revoked_at is null;
create index feature_testers_player_idx on private.feature_testers (player_id);

alter table private.feature_testers enable row level security;
revoke all on private.feature_testers from public, anon, authenticated;


-- Reading them ---------------------------------------------------------------------------------

-- Whether a player holds a grant in force for a feature: not revoked, not expired.
create function private.is_feature_tester(feature text, player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select is_feature_tester.player is not null and exists (
    select 1 from private.feature_testers t
    where t.feature = is_feature_tester.feature
      and t.player_id = is_feature_tester.player
      and t.revoked_at is null
      and (t.expires_at is null or t.expires_at > now())
  );
$$;

-- Whether a switch is on for a player: on for everyone, or the switch takes designated testers
-- and the player is one. For a switch that takes none, the same as private.feature_is_on().
create function private.feature_is_on_for(feature text, player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (
      select s.enabled
        or (s.designated_testers and private.is_feature_tester(s.name, feature_is_on_for.player))
      from private.feature_switches s
      where s.name = feature_is_on_for.feature
    ),
    false
  );
$$;

-- Whether a switch is on for both players of something shared.
create function private.feature_is_on_for_both(feature text, one uuid, other uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.feature_is_on_for(feature_is_on_for_both.feature, feature_is_on_for_both.one)
    and private.feature_is_on_for(feature_is_on_for_both.feature, feature_is_on_for_both.other);
$$;


-- Granting and revoking: for administrators only -------------------------------------------------

-- Grants `tester` the feature, until `until_time` if it's given, replacing (revoking) a grant in
-- force for the same feature. For 'personalized_quiz_questions', `version_code` must be the app's
-- version code the tester confirmed on every phone they use: 8 (1.0-test.8) or more. Doesn't turn
-- the switch's designated_testers on: that's a separate, deliberate step. Returns the grant's id.
create function private.grant_feature_tester(
  feature_name text,
  tester uuid,
  by_whom text,
  until_time timestamptz default null,
  version_code integer default null,
  why text default null
)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if not exists (select 1 from public.profiles p where p.id = grant_feature_tester.tester) then
    raise exception 'player_not_found';
  end if;
  if grant_feature_tester.until_time is not null and grant_feature_tester.until_time <= now() then
    raise exception 'invalid_request';
  end if;
  update private.feature_testers t
  set revoked_at = now(), revoked_by = grant_feature_tester.by_whom
  where t.feature = grant_feature_tester.feature_name
    and t.player_id = grant_feature_tester.tester
    and t.revoked_at is null;
  insert into private.feature_testers (feature, player_id, app_version_code, note, granted_by, expires_at)
  values (
    grant_feature_tester.feature_name,
    grant_feature_tester.tester,
    grant_feature_tester.version_code,
    grant_feature_tester.why,
    grant_feature_tester.by_whom,
    grant_feature_tester.until_time
  )
  returning id into new_id;
  return new_id;
end;
$$;

-- Revokes, at once, `tester`'s grant for a feature, or for every feature if `feature_name` is
-- null. Returns how many were revoked. What a revoked tester was using stops with their next
-- request; waiting photos go with the next clean-up.
create function private.revoke_feature_tester(feature_name text, tester uuid, by_whom text)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  revoked integer;
begin
  update private.feature_testers t
  set revoked_at = now(), revoked_by = revoke_feature_tester.by_whom
  where (revoke_feature_tester.feature_name is null or t.feature = revoke_feature_tester.feature_name)
    and t.player_id = revoke_feature_tester.tester
    and t.revoked_at is null;
  get diagnostics revoked = row_count;
  return revoked;
end;
$$;

revoke execute on function
  private.is_feature_tester(text, uuid),
  private.feature_is_on_for(text, uuid),
  private.feature_is_on_for_both(text, uuid, uuid),
  private.grant_feature_tester(text, uuid, text, timestamptz, integer, text),
  private.revoke_feature_tester(text, uuid, text)
from public, anon, authenticated;

-- Verdade ou Desafio's photos -----------------------------------------------------------------

-- As in add_view_once_photos.sql, with the switch on for this player: for everyone, or as a
-- designated tester.
create or replace function private.require_photo_player(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform private.require_truth_or_dare_player(player);
  if not private.feature_is_on_for('view_once_photos', player) then
    raise exception 'photos_unavailable';
  end if;
end;
$$;

-- As in add_view_once_photos.sql, with the switch on for both players: for everyone, or because
-- both are designated testers.
create or replace function private.photos_allowed(game public.truth_or_dare_games)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  return private.feature_is_on('truth_or_dare')
    and private.feature_is_on_for_both('view_once_photos', game.player_one_id, game.player_two_id)
    and private.is_verified_adult(game.player_one_id)
    and private.is_verified_adult(game.player_two_id)
    and private.photos_agreed(game.id, game.player_one_id)
    and private.photos_agreed(game.id, game.player_two_id)
    and private.truth_or_dare_connected(game);
end;
$$;

-- As in add_view_once_photos.sql: photos are available in a game only if the switch is on for
-- both players. It says nothing about why not.
create or replace function public.get_truth_or_dare_photo_consent(game_id uuid)
returns table (
  available boolean,
  age_checked boolean,
  my_agreed boolean,
  partner_agreed boolean,
  notice_version text
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  partner uuid;
begin
  perform private.require_truth_or_dare_player(me);
  select g.* into game
  from public.truth_or_dare_games g
  where g.id = get_truth_or_dare_photo_consent.game_id and me in (g.player_one_id, g.player_two_id);
  if not found then
    raise exception 'truth_or_dare_not_found';
  end if;
  partner := case when game.player_one_id = me then game.player_two_id else game.player_one_id end;

  return query select
    private.feature_is_on_for_both('view_once_photos', game.player_one_id, game.player_two_id)
      and game.status in ('setup', 'active')
      and private.truth_or_dare_connected(game),
    private.is_verified_adult(me),
    private.photos_agreed(game.id, me),
    private.photos_agreed(game.id, partner),
    (select s.notice_version from private.photo_settings s);
end;
$$;

-- As in add_view_once_photos.sql, with a segment's switch on for both players of the game. For a
-- switch that has no designated testers (the couples challenge's), that's the switch itself.
create or replace function private.truth_or_dare_segment_ready(game public.truth_or_dare_games, segment public.truth_or_dare_segments)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if not segment.is_active
    or (segment.needs_feature is not null and not private.feature_is_on_for_both(segment.needs_feature, game.player_one_id, game.player_two_id))
  then
    return false;
  end if;
  if segment.id = 'view_once_photo' and not private.photos_allowed(game) then
    return false;
  end if;
  if segment.prompt_kind is not null then
    return private.draw_truth_or_dare_prompt(game, segment.prompt_kind, game.level) is not null;
  end if;
  if segment.id = 'partner_choice' then
    return private.draw_truth_or_dare_prompt(game, 'truth', game.level) is not null
      and private.draw_truth_or_dare_prompt(game, 'dare', game.level) is not null;
  end if;
  if segment.id = 'couples_challenge' then
    return private.draw_truth_or_dare_activity(game) is not null;
  end if;
  -- A segment nothing here knows how to play yet.
  return false;
end;
$$;


-- Cartas da Sedução's photos ------------------------------------------------------------------

-- Whether photos can be used in Cartas da Sedução by this player: the card game is on, and photos
-- and card photos are on for them (for everyone, or as a designated tester).
create function private.card_game_photos_on_for(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.feature_is_on('seduction_cards')
    and private.feature_is_on_for('view_once_photos', card_game_photos_on_for.player)
    and private.feature_is_on_for('card_game_photos', card_game_photos_on_for.player);
$$;

revoke execute on function private.card_game_photos_on_for(uuid) from public, anon, authenticated;

-- As in add_card_game_photos_switch.sql, with the switches on for this player.
create or replace function private.require_card_photo_player(player uuid)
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
  if not private.feature_is_on_for('view_once_photos', player)
    or not private.feature_is_on_for('card_game_photos', player)
  then
    raise exception 'photos_unavailable';
  end if;
  if private.is_restricted(player) then
    raise exception 'account_restricted';
  end if;
end;
$$;

-- As in add_card_game_photos_switch.sql, with the switches on for both players.
create or replace function private.card_photos_allowed(game public.game_sessions)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  return game.deck = 'seduction'
    and private.card_game_photos_on_for(game.player_one_id)
    and private.card_game_photos_on_for(game.player_two_id)
    and private.is_verified_adult(game.player_one_id)
    and private.is_verified_adult(game.player_two_id)
    and private.card_photos_agreed(game.id, game.player_one_id)
    and private.card_photos_agreed(game.id, game.player_two_id)
    and private.card_game_connected(game);
end;
$$;

-- As in add_card_game_photos_switch.sql: nothing about a game's photos unless the switches are on
-- for both players, as when they're off.
create or replace function private.card_game_photos_for(viewer uuid, game public.game_sessions)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  partner uuid;
begin
  partner := case when game.player_one_id = viewer then game.player_two_id else game.player_one_id end;
  if not private.card_game_photos_on_for(viewer) or not private.card_game_photos_on_for(partner) then
    return null;
  end if;

  return jsonb_build_object(
    'available', game.status in ('waiting', 'active') and private.card_game_connected(game),
    'ageChecked', private.is_verified_adult(viewer),
    'myAgreed', private.card_photos_agreed(game.id, viewer),
    'partnerAgreed', private.card_photos_agreed(game.id, partner),
    'noticeVersion', (select s.notice_version from private.photo_settings s),
    'allowed', private.card_photos_allowed(game),
    'list', coalesce((
      select jsonb_agg(jsonb_build_object(
        'photoId', p.id,
        'turnNumber', p.turn_number,
        'sentByMe', p.sender_id = viewer,
        'cardId', p.card_id,
        -- A waiting photo past its time is expired, even before the clean-up marks it.
        'status', case when p.status = 'waiting' and p.expires_at <= now() then 'expired'
          else p.status end,
        'width', p.width,
        'height', p.height,
        'createdAt', p.created_at,
        'expiresAt', p.expires_at,
        'openedAt', p.opened_at,
        'closedAt', p.closed_at,
        'reportedByMe', p.recipient_id = viewer and p.report_id is not null
      ) order by p.turn_number)
      from public.view_once_photos p
      where p.card_session_id = game.id
    ), '[]'::jsonb)
  );
end;
$$;


-- Minha curiosidade ------------------------------------------------------------------------

-- As in add_personalized_quiz_questions.sql, with the switch on for this player.
create or replace function private.require_quiz_question_player(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform private.require_quiz_player(player);
  if not private.feature_is_on_for('personalized_quiz_questions', player) then
    raise exception 'quiz_questions_unavailable';
  end if;
end;
$$;

-- As in add_personalized_quiz_questions.sql, with the switch on for this player.
create or replace function public.get_quiz_question_status()
returns table (
  available boolean,
  per_day integer,
  remaining integer,
  max_length integer,
  option_max_length integer,
  receive boolean,
  resets_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.quiz_question_settings := private.quiz_question_settings();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  return query select
    private.feature_is_on('quiz') and private.feature_is_on_for('personalized_quiz_questions', me)
      and not private.is_restricted(me),
    settings.per_day,
    private.quiz_questions_left(me),
    settings.max_length,
    settings.option_max_length,
    private.receives_quiz_questions(me),
    ((private.quiz_question_day() + 1)::timestamp at time zone settings.day_zone);
end;
$$;

-- As in add_personalized_quiz_questions.sql: a written question is asked only if the switch is on
-- for both players.
create or replace function public.invite_to_quiz(
  partner_id uuid,
  category_id text default null,
  question_count integer default null
)
returns table (session_id uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  partner uuid := invite_to_quiz.partner_id;
  wanted_category text := invite_to_quiz.category_id;
  settings private.quiz_settings;
  how record;
  existing public.quiz_sessions;
  questions text[];
  new_id uuid;
  -- Questions: the written question asked in this quiz, if there's one, and where.
  written public.quiz_custom_questions;
  place integer;
begin
  perform private.require_quiz_player(me);
  if partner is null or partner = me then
    raise exception 'invalid_request';
  end if;
  if wanted_category is not null and not exists (
    select 1 from public.quiz_categories c where c.id = wanted_category and c.is_active
  ) then
    raise exception 'invalid_request';
  end if;
  if invite_to_quiz.question_count is not null
    and invite_to_quiz.question_count not between 3 and 10
  then
    raise exception 'invalid_request';
  end if;

  perform private.take_allowance(me, 'interaction');
  if not exists (select 1 from public.profiles p where p.id = partner) then
    raise exception 'quiz_partner_not_found';
  end if;
  perform private.lock_players(me, partner);
  perform private.expire_quiz_invitations(me, partner);

  -- Checked now that a block, a removal or a suspension can't happen meanwhile.
  select * into how from private.quiz_connection(me, partner) limit 1;
  if not found then
    raise exception 'quiz_partner_not_found';
  end if;

  select s.* into existing
  from public.quiz_sessions s
  where least(s.player_one_id, s.player_two_id) = least(me, partner)
    and greatest(s.player_one_id, s.player_two_id) = greatest(me, partner)
    and s.status in ('invited', 'active')
  for update;

  if found then
    if not private.quiz_connected(existing) then
      raise exception 'quiz_partner_not_found';
    end if;
    if existing.status = 'invited' and existing.category_id is not distinct from wanted_category then
      -- Both asked for the same quiz: a yes from each.
      if existing.player_two_id = me then
        update public.quiz_sessions s
        set status = 'active', accepted_at = now()
        where s.id = existing.id;
        return query select existing.id, 'active'::text;
        return;
      end if;
      return query select existing.id, existing.status;
      return;
    end if;
    raise exception 'quiz_already_open';
  end if;

  select * into settings from private.quiz_settings;

  if exists (
    select 1 from public.quiz_sessions s
    where s.player_one_id = me
      and s.player_two_id = partner
      and s.status = 'declined'
      and s.closed_at > now() - make_interval(hours => settings.decline_cooldown_hours)
  ) then
    raise exception 'request_cooldown';
  end if;

  if (
    select count(*) from public.quiz_sessions s
    where s.player_one_id = me
      and s.player_two_id = partner
      and s.status in ('declined', 'cancelled', 'expired')
      and s.created_at > now() - interval '24 hours'
  ) >= settings.unanswered_invitations_per_day then
    raise exception 'too_many_requests';
  end if;

  questions := private.draw_quiz_questions(
    me, partner, wanted_category, coalesce(invite_to_quiz.question_count, settings.question_count)
  );
  if cardinality(questions) = 0 then
    raise exception 'invalid_request';
  end if;

  -- Questions: at most one written question waiting for the two, by either, takes the place of
  -- a drawn one, at random. The one whose last question was asked longest ago goes first, then
  -- the oldest. Locked as it's taken: it can't be asked twice.
  if private.feature_is_on_for_both('personalized_quiz_questions', me, partner)
    and private.receives_quiz_questions(me)
    and private.receives_quiz_questions(partner)
    and not private.under_report(me, partner)
  then
    select c.* into written
    from public.quiz_custom_questions c
    where c.status = 'queued'
      and (
        (c.author_id = me and c.partner_id = partner)
        or (c.author_id = partner and c.partner_id = me)
      )
      and c.created_at > now() - make_interval(days => (private.quiz_question_settings()).queue_days)
    order by
      (
        select max(u.used_at) from public.quiz_custom_questions u
        where u.author_id = c.author_id and u.partner_id = c.partner_id and u.status = 'used'
      ) asc nulls first,
      c.created_at,
      c.id
    limit 1
    for update of c skip locked;
    if found then
      place := 1 + floor(random() * cardinality(questions))::integer;
      questions[place] := written.question_id;
    end if;
  end if;

  insert into public.quiz_sessions as s (
    context, match_id, room_id, player_one_id, player_two_id, category_id, question_ids,
    expires_at
  )
  values (
    how.context, how.match_id, how.room_id, me, partner, wanted_category, questions,
    now() + make_interval(hours => settings.invitation_hours)
  )
  returning s.id into new_id;

  -- Questions: asked in this quiz.
  if written.id is not null then
    update public.quiz_custom_questions c
    set status = 'used', session_id = new_id, used_at = now()
    where c.id = written.id;
  end if;

  return query select new_id, 'invited'::text;
end;
$$;

-- As in add_personalized_quiz_questions.sql: a question can be skipped only if the switch is on
-- for both players of the quiz.
create or replace function public.submit_quiz_answer(
  session_id uuid,
  question_number integer,
  option_id text,
  client_id uuid
)
returns table (answered_at timestamptz, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  quiz public.quiz_sessions;
  kept public.quiz_answers;
  question public.quiz_questions;
  answered integer;
  partner_answered integer;
  total integer;
  outcome text;
begin
  perform private.require_quiz_player(me);
  if submit_quiz_answer.client_id is null
    or submit_quiz_answer.question_number is null
    or submit_quiz_answer.option_id is null
  then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'message');
  quiz := private.lock_quiz(me, submit_quiz_answer.session_id);

  -- The same answer again.
  select a.* into kept
  from public.quiz_answers a
  where a.session_id = quiz.id and a.player_id = me and a.client_id = submit_quiz_answer.client_id;
  if found then
    return query select kept.created_at, quiz.status;
    return;
  end if;

  if quiz.status = 'invited' then
    raise exception 'quiz_not_started';
  end if;
  if quiz.status = 'completed' then
    raise exception 'quiz_completed';
  end if;
  if quiz.status <> 'active' then
    raise exception 'quiz_closed';
  end if;
  if not private.quiz_connected(quiz) then
    raise exception 'quiz_not_found';
  end if;

  total := cardinality(quiz.question_ids);
  if submit_quiz_answer.question_number not between 1 and total then
    raise exception 'invalid_request';
  end if;

  select count(*) filter (where a.player_id = me), count(*) filter (where a.player_id <> me)
  into answered, partner_answered
  from public.quiz_answers a
  where a.session_id = quiz.id;

  if submit_quiz_answer.question_number <= answered then
    raise exception 'already_answered';
  end if;
  if submit_quiz_answer.question_number <> answered + 1 then
    raise exception 'invalid_request';
  end if;

  select q.* into question
  from public.quiz_questions q
  where q.id = quiz.question_ids[submit_quiz_answer.question_number];
  -- Questions: with written questions on, any question can be skipped, with no penalty.
  if not coalesce(submit_quiz_answer.option_id = any (question.option_ids), false)
    and not (
      submit_quiz_answer.option_id = 'skipped'
      and question.id is not null
      and private.feature_is_on_for_both('personalized_quiz_questions', quiz.player_one_id, quiz.player_two_id)
    )
  then
    raise exception 'invalid_request';
  end if;

  insert into public.quiz_answers as a (
    session_id, player_id, question_number, question_id, option_id, client_id
  )
  values (
    quiz.id, me, submit_quiz_answer.question_number, question.id, submit_quiz_answer.option_id,
    submit_quiz_answer.client_id
  )
  returning a.* into kept;

  outcome := 'active';
  if answered + 1 = total and partner_answered = total then
    update public.quiz_sessions s
    set status = 'completed', completed_at = now()
    where s.id = quiz.id;
    outcome := 'completed';
  end if;

  return query select kept.created_at, outcome;
end;
$$;


-- What's available ---------------------------------------------------------------------------

-- As in add_personalized_quiz_questions.sql, with the four switches that can have designated
-- testers read for this player: on for everyone, or for them as a tester. Nothing here says
-- whether anyone else is one.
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
      private.feature_is_on('truth_or_dare') and private.feature_is_on_for('view_once_photos', me)
        and not private.is_restricted(me)
    union all
    select 'private_camera'::text,
      private.feature_is_on('truth_or_dare') and private.feature_is_on_for('view_once_photos', me)
        and private.feature_is_on_for('private_camera', me) and not private.is_restricted(me)
    union all
    select 'seduction_cards'::text,
      private.feature_is_on('seduction_cards') and not private.is_restricted(me)
    union all
    select 'seduction_card_photos'::text,
      private.card_game_photos_on_for(me) and not private.is_restricted(me)
    union all
    select 'seduction_card_camera'::text,
      private.card_game_photos_on_for(me) and private.feature_is_on_for('private_camera', me)
        and not private.is_restricted(me)
    union all
    select 'game_responses'::text,
      private.feature_is_on('game_responses')
        and (private.feature_is_on('truth_or_dare') or private.feature_is_on('seduction_cards'))
        and not private.is_restricted(me)
    union all
    select 'personalized_quiz_questions'::text,
      private.feature_is_on('quiz') and private.feature_is_on_for('personalized_quiz_questions', me)
        and not private.is_restricted(me);
end;
$$;

-- Skipping in a quiz ---------------------------------------------------------------------------

-- Whether a quiz's questions can be skipped: Minha curiosidade on for both its players. Only the
-- quiz's two players can ask, while they can still play it (not suspended, not blocked), and it
-- says no more than the quiz shows them anyway: a skip goes through, or it doesn't. Apps from
-- 1.0-test.9 ask, and offer "Pular pergunta" only when it's true. test.8 offers it whenever the
-- feature is on for the player, and a skip the quiz doesn't allow is refused with
-- invalid_request, as before: a code test.8 knows, so it drops the skip and says so, instead of
-- keeping it to send again.
create function public.can_skip_quiz_questions(session_id uuid)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  quiz public.quiz_sessions;
begin
  perform private.require_quiz_player(me);
  select s.* into quiz
  from public.quiz_sessions s
  where s.id = can_skip_quiz_questions.session_id and me in (s.player_one_id, s.player_two_id);
  if not found or not private.quiz_connected(quiz) then
    raise exception 'quiz_not_found';
  end if;
  return private.feature_is_on_for_both(
    'personalized_quiz_questions', quiz.player_one_id, quiz.player_two_id
  );
end;
$$;

revoke all on function public.can_skip_quiz_questions(uuid) from public, anon;
grant execute on function public.can_skip_quiz_questions(uuid) to authenticated;
