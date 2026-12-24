-- A switch of its own for photos in Cartas da Sedução (Milestone 3, final review of 24 December
-- 2026). Until now, a card game's view-once photos were on whenever both 'seduction_cards' and
-- 'view_once_photos' were: on a project where photos are already on for Verdade ou Desafio,
-- turning the card game on would have turned its photos on too, without a decision of their own.
--
--   * 'card_game_photos', off. Photos in a card game (and the camera for them, which also needs
--     'private_camera') now need it as well as the two switches they needed before. Nothing else
--     changes: each game still needs both players' agreement, both verified adults, and the two
--     still able to play together; photos stay optional, view-once and never worth points.
--   * With it off, nothing about a card game's photos is shown, no photo can be agreed to or sent,
--     and get_feature_availability() says 'seduction_card_photos' and 'seduction_card_camera' are
--     unavailable, as when 'view_once_photos' is off. Closing, reporting and the clean-up work as
--     before, whatever the switch.
--
-- Rollback: put back private.require_card_photo_player(), private.card_photos_allowed() and
-- private.card_game_photos_for() from add_photos_to_card_game.sql and get_feature_availability()
-- from add_game_responses.sql; delete the 'card_game_photos' switch and put back
-- feature_switches_name_known as in add_game_responses.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards', 'game_responses', 'card_game_photos'
    )
  );

-- Off. Turning it on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values ('card_game_photos', false);


-- Helpers, as in add_photos_to_card_game.sql, plus the switch ------------------------------------

-- Whether photos can be used in Cartas da Sedução at all: its three switches are on.
create function private.card_game_photos_on()
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.feature_is_on('seduction_cards')
    and private.feature_is_on('view_once_photos')
    and private.feature_is_on('card_game_photos');
$$;

-- Stops unless Cartas da Sedução and its photos are on and the player can use them.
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
  if not private.feature_is_on('view_once_photos') or not private.feature_is_on('card_game_photos')
  then
    raise exception 'photos_unavailable';
  end if;
  if private.is_restricted(player) then
    raise exception 'account_restricted';
  end if;
end;
$$;

-- Whether the two players of a Cartas da Sedução game can send each other view-once photos now:
-- its three switches are on, both are verified adults, both agreed for this game, and they can
-- still play together.
create or replace function private.card_photos_allowed(game public.game_sessions)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  return game.deck = 'seduction'
    and private.card_game_photos_on()
    and private.is_verified_adult(game.player_one_id)
    and private.is_verified_adult(game.player_two_id)
    and private.card_photos_agreed(game.id, game.player_one_id)
    and private.card_photos_agreed(game.id, game.player_two_id)
    and private.card_game_connected(game);
end;
$$;

-- What a player sees of a card game's photos, with the game (get_card_game). Nothing while any of
-- its three switches is off.
create or replace function private.card_game_photos_for(viewer uuid, game public.game_sessions)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  partner uuid;
begin
  if not private.card_game_photos_on() then
    return null;
  end if;
  partner := case when game.player_one_id = viewer then game.player_two_id else game.player_one_id end;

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

revoke execute on function private.card_game_photos_on() from public, anon, authenticated;


-- What's available -----------------------------------------------------------------------------

-- As in add_game_responses.sql, with the card game's photos (and their camera) needing their own
-- switch too.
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
      private.card_game_photos_on() and not private.is_restricted(me)
    union all
    select 'seduction_card_camera'::text,
      private.card_game_photos_on() and private.feature_is_on('private_camera')
        and not private.is_restricted(me)
    union all
    select 'game_responses'::text,
      private.feature_is_on('game_responses')
        and (private.feature_is_on('truth_or_dare') or private.feature_is_on('seduction_cards'))
        and not private.is_restricted(me);
end;
$$;
