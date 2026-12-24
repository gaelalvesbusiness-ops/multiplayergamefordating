-- View-once photos in Cartas da Sedução (Milestone 3): the photo challenge some cards offer.
--
--   * Some cards (seduction_cards.has_photo) offer an optional view-once photo of something
--     ordinary: a place, an object, a funny face, never anyone else and never intimate. While
--     the card is on screen, the player who does it may send one. It earns no points and the
--     turn ends the same with it or without it: skipping a photo never costs anything.
--   * Everything else is as in add_view_once_photos.sql, in the same tables, with the same rules:
--     both players are verified adults (private.is_verified_adult) and both agreed, for this
--     game, having read the notice of the version in force; the picture is a new JPEG with
--     nothing in it but the picture (private.inspect_photo); the other player opens it once, or
--     declines it; it's deleted after the report window, or after unopened_hours if nobody opens
--     it; the sender can take it back while it waits; either player can withdraw their agreement
--     at any time, switch or not, which removes the game's waiting photos, both ways; reports go
--     to player_reports with context 'photo'; the same photos_per_day for each sender, whatever
--     the game. Nothing can stop a screenshot, and the app says so.
--   * The two can share photos only while their room is open and neither has blocked the other
--     or is suspended or banned. Waiting photos are removed at once when the game ends before its
--     last card (restarted, or its room closed) or either blocks the other, and within five
--     minutes whenever the two can no longer share photos (delete_old_photos below). A completed
--     game's photo can still be opened until it expires.
--   * Nothing here is shown or done unless the 'seduction_cards' and 'view_once_photos' switches
--     are both on. Both are off by default. The store builds of the Android and iOS apps don't
--     include view-once photos at all (src/lib/nativeBuild.ts).
--
-- A photo or an agreement belongs to a Verdade ou Desafio game or to a card game, never both.
-- Players have no rights on any of these tables, as before. A card game's photos are read with
-- the game, in get_card_game() (private.card_game_photos_for, below), so they cost no request of
-- their own.
--
-- Lock order, as everywhere in the card game: the room, the game, then the photo.
--
-- Also changed: private.card_game_photos_for() (from add_seduction_cards.sql),
-- private.announce_truth_or_dare_photo() (a card game's photos are announced on its room's
-- channel), private.delete_old_photos() (plus card games) and get_feature_availability() (plus
-- 'seduction_card_photos' and 'seduction_card_camera').
--
-- To undo this: drop the trigger remove_card_game_photos_with_game on public.game_sessions;
-- delete every photo and agreement with a card_session_id; drop the columns and constraints added
-- below and put game_id's not-null back; drop the functions created below; restore
-- private.card_game_photos_for() and get_feature_availability() from add_seduction_cards.sql, and
-- private.announce_truth_or_dare_photo() and private.delete_old_photos() from
-- add_view_once_photos.sql.


-- Agreements and photos: a second kind of game ------------------------------------------------

alter table public.view_once_photo_consents
  alter column game_id drop not null,
  add column card_session_id uuid references public.game_sessions (id) on delete cascade,
  add constraint view_once_photo_consents_one_game check (
    (game_id is null) <> (card_session_id is null)
  );

-- One in force at a time, for each player in each card game.
create unique index view_once_photo_consents_card_current
  on public.view_once_photo_consents (card_session_id, player_id)
  where withdrawn_at is null and card_session_id is not null;
create index view_once_photo_consents_card_idx on public.view_once_photo_consents (card_session_id)
  where card_session_id is not null;

alter table public.view_once_photos
  alter column game_id drop not null,
  add column card_session_id uuid references public.game_sessions (id) on delete cascade,
  -- The card the photo was for.
  add column card_id text references public.seduction_cards (id),
  add constraint view_once_photos_one_game check ((game_id is null) <> (card_session_id is null)),
  add constraint view_once_photos_card_named check ((card_session_id is null) = (card_id is null)),
  -- One photo per turn of a card game, as for Verdade ou Desafio.
  add constraint view_once_photos_card_turn_key unique (card_session_id, turn_number);

create index view_once_photos_card_idx on public.view_once_photos (card_id)
  where card_id is not null;


-- Helpers --------------------------------------------------------------------------------------

-- Stops unless Cartas da Sedução and photos are on and the player can use them.
create function private.require_card_photo_player(player uuid)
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
  if not private.feature_is_on('view_once_photos') then
    raise exception 'photos_unavailable';
  end if;
  if private.is_restricted(player) then
    raise exception 'account_restricted';
  end if;
end;
$$;

-- Whether a player's agreement to photos in a card game is in force, for the notice in force.
create function private.card_photos_agreed(session_id uuid, player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.view_once_photo_consents k
    join private.photo_settings s on s.notice_version = k.version
    where k.card_session_id = card_photos_agreed.session_id
      and k.player_id = card_photos_agreed.player
      and k.withdrawn_at is null
  );
$$;

-- Whether the two players of a card game can still play together: their room is open, and
-- neither has blocked the other or is suspended or banned.
create function private.card_game_connected(game public.game_sessions)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.game_rooms r
    where r.id = game.room_id and r.status = 'active'
  )
    and not private.blocked_between(game.player_one_id, game.player_two_id)
    and not private.is_restricted(game.player_one_id)
    and not private.is_restricted(game.player_two_id);
$$;

-- Whether the two players of a Cartas da Sedução game can send each other view-once photos now:
-- both switches are on, both are verified adults, both agreed for this game, and they can still
-- play together.
create function private.card_photos_allowed(game public.game_sessions)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  return game.deck = 'seduction'
    and private.feature_is_on('seduction_cards')
    and private.feature_is_on('view_once_photos')
    and private.is_verified_adult(game.player_one_id)
    and private.is_verified_adult(game.player_two_id)
    and private.card_photos_agreed(game.id, game.player_one_id)
    and private.card_photos_agreed(game.id, game.player_two_id)
    and private.card_game_connected(game);
end;
$$;

-- Who may send the photo for the card on screen: the player who does it, or, after Desafio em
-- dupla, the player whose turn it is.
create function private.card_photo_sender(game public.game_sessions)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case
    when game.turn_actor = 'partner' then
      case when game.current_player_id = game.player_one_id then game.player_two_id
      else game.player_one_id end
    else game.current_player_id
  end;
$$;

-- Locks a card game's room and the game, for a change to its photos, without the checks of
-- private.lock_room(): withdrawing and closing always work, even once the room has closed.
-- Stops with 'game_not_found' unless the game is the player's.
create function private.lock_card_game_for_photos(session_id uuid, player uuid)
returns public.game_sessions
language plpgsql
set search_path = ''
as $$
declare
  game public.game_sessions;
begin
  select s.* into game
  from public.game_sessions s
  where s.id = lock_card_game_for_photos.session_id
    and lock_card_game_for_photos.player in (s.player_one_id, s.player_two_id);
  if not found then
    raise exception 'game_not_found';
  end if;
  perform 1 from public.game_rooms r where r.id = game.room_id for update;
  select s.* into game from public.game_sessions s where s.id = game.id for update;
  return game;
end;
$$;

-- What a player sees of a card game's photos, with the game (get_card_game): whether photos can
-- be offered, whether the player is a verified adult, whether each has agreed, the notice's
-- version to read, whether the two can share photos now, and the photos, never the pictures.
-- Nothing while photos are switched off. As in add_seduction_cards.sql, it was empty.
create or replace function private.card_game_photos_for(viewer uuid, game public.game_sessions)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  partner uuid;
begin
  if not private.feature_is_on('seduction_cards') or not private.feature_is_on('view_once_photos')
  then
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

revoke execute on function
  private.require_card_photo_player(uuid),
  private.card_photos_agreed(uuid, uuid),
  private.card_game_connected(public.game_sessions),
  private.card_photos_allowed(public.game_sessions),
  private.card_photo_sender(public.game_sessions),
  private.lock_card_game_for_photos(uuid, uuid),
  private.card_game_photos_for(uuid, public.game_sessions)
from public;


-- For players ----------------------------------------------------------------------------------

-- Agrees, for a Cartas da Sedução game being set up or played, to send and receive view-once
-- photos, having read the notice of `notice_version` in `language`; or, with `agree` false,
-- withdraws it. Withdrawing always works, switch or not, room open or not: the game's waiting
-- photos are removed, both ways. Returns whether the two can share photos now.
create function public.set_card_game_photos(
  session_id uuid,
  agree boolean,
  notice_version text default null,
  language text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.game_sessions;
  settings private.photo_settings;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if set_card_game_photos.agree is null then
    raise exception 'invalid_request';
  end if;

  if set_card_game_photos.agree then
    perform private.require_card_photo_player(me);
    if set_card_game_photos.notice_version is null
      or set_card_game_photos.language is null
      or set_card_game_photos.language not in ('pt-BR', 'en', 'es')
      or char_length(set_card_game_photos.notice_version) > 40
    then
      raise exception 'invalid_request';
    end if;
    -- Locks the room, with its checks, and counts the move.
    game := private.lock_game(set_card_game_photos.session_id, me);
    if game.deck <> 'seduction' then
      raise exception 'invalid_request';
    end if;
    if game.status not in ('waiting', 'active') then
      raise exception 'game_not_active';
    end if;
    if not private.card_game_connected(game) then
      raise exception 'room_closed';
    end if;
    if not private.is_verified_adult(me) then
      raise exception 'photo_age_check_needed';
    end if;
    select * into settings from private.photo_settings;
    if set_card_game_photos.notice_version <> settings.notice_version then
      raise exception 'photo_notice_outdated';
    end if;

    if not private.card_photos_agreed(game.id, me) then
      -- An older version's, if any, is replaced.
      update public.view_once_photo_consents k
      set withdrawn_at = now()
      where k.card_session_id = game.id and k.player_id = me and k.withdrawn_at is null;
      insert into public.view_once_photo_consents (card_session_id, player_id, version, language)
      values (game.id, me, settings.notice_version, set_card_game_photos.language);
    end if;
  else
    -- Withdrawing: no limit, no switch, whatever the game's or the room's state.
    game := private.lock_card_game_for_photos(set_card_game_photos.session_id, me);
    update public.view_once_photo_consents k
    set withdrawn_at = now()
    where k.card_session_id = game.id and k.player_id = me and k.withdrawn_at is null;
    perform private.remove_truth_or_dare_photos(array(
      select p.id from public.view_once_photos p
      where p.card_session_id = game.id and p.status = 'waiting'
    ), 'withdrawn');
  end if;

  return private.card_photos_allowed(game);
end;
$$;

-- Sends the photo for turn `turn_number`, the card on screen, which must offer one: `image` is a
-- JPEG, in base64, as the app makes it, checked as for Verdade ou Desafio. Only the player who
-- does the card sends it. The turn goes on: the player still says it's done, or skips it, and a
-- photo earns no points. Sending the same turn again (a second tap, a retry) changes nothing and
-- returns the same photo. Returns its id.
create function public.send_card_game_photo(session_id uuid, turn_number integer, image text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.photo_settings;
  game public.game_sessions;
  existing public.view_once_photos;
  picture bytea;
  size record;
  photo_id uuid;
begin
  perform private.require_card_photo_player(me);
  if send_card_game_photo.turn_number is null or send_card_game_photo.image is null then
    raise exception 'invalid_request';
  end if;
  select * into settings from private.photo_settings;
  -- Before decoding anything: base64 is four characters for every three bytes.
  if char_length(send_card_game_photo.image) > (settings.max_bytes / 3 + 1) * 4 + 1024 then
    raise exception 'photo_too_large';
  end if;
  -- Locks the room, with its checks, and counts the move.
  game := private.lock_game(send_card_game_photo.session_id, me);
  if game.deck <> 'seduction' then
    raise exception 'invalid_request';
  end if;

  -- The same photo again: the same answer, whatever has happened since.
  select p.* into existing
  from public.view_once_photos p
  where p.card_session_id = game.id and p.turn_number = send_card_game_photo.turn_number;
  if found then
    if existing.sender_id <> me then
      raise exception 'not_your_turn';
    end if;
    return existing.id;
  end if;

  if game.status <> 'active' then
    raise exception 'game_not_active';
  end if;
  if send_card_game_photo.turn_number <> game.completed_turns + 1 then
    raise exception 'turn_over';
  end if;
  if game.turn_card_id is null then
    raise exception 'no_card_drawn';
  end if;
  if not (select c.has_photo from public.seduction_cards c where c.id = game.turn_card_id) then
    raise exception 'invalid_request';
  end if;
  if private.card_photo_sender(game) <> me then
    raise exception 'not_your_turn';
  end if;
  if not private.card_photos_allowed(game) then
    raise exception 'photos_not_allowed';
  end if;
  if (
    select count(*) from public.view_once_photos p
    where p.sender_id = me and p.created_at > now() - interval '1 day'
  ) >= settings.photos_per_day then
    raise exception 'too_many_photos';
  end if;

  begin
    picture := decode(send_card_game_photo.image, 'base64');
  exception when others then
    raise exception 'invalid_photo';
  end;
  if length(picture) > settings.max_bytes then
    raise exception 'photo_too_large';
  end if;
  select * into size from private.inspect_photo(picture);
  if size.width is null then
    raise exception 'invalid_photo';
  end if;
  if greatest(size.width, size.height) > settings.max_side then
    raise exception 'photo_too_large';
  end if;

  insert into public.view_once_photos as p (
    card_session_id, card_id, turn_number, sender_id, recipient_id, byte_size, width, height,
    expires_at
  )
  values (
    game.id, game.turn_card_id, send_card_game_photo.turn_number, me,
    case when game.player_one_id = me then game.player_two_id else game.player_one_id end,
    length(picture), size.width, size.height,
    now() + make_interval(hours => settings.unopened_hours)
  )
  returning p.id into photo_id;
  insert into private.view_once_photo_images (photo_id, image, delete_after)
  values (photo_id, picture, now() + make_interval(hours => settings.unopened_hours));

  return photo_id;
end;
$$;

-- Opens a card game's photo sent to the player: the picture, in base64, the first time, and
-- never again, as open_truth_or_dare_photo() does. Its answer is never cached.
create function public.open_card_game_photo(photo_id uuid)
returns table (status text, image text, width integer, height integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.photo_settings;
  photo public.view_once_photos;
  game public.game_sessions;
  picture bytea;
begin
  -- PostgREST adds these headers to the HTTP response.
  perform set_config('response.headers', '[{"Cache-Control": "no-store"}]', true);

  perform private.require_card_photo_player(me);
  if open_card_game_photo.photo_id is null then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'conversation');

  select p.* into photo
  from public.view_once_photos p
  where p.id = open_card_game_photo.photo_id and p.recipient_id = me and p.card_session_id is not null;
  if not found then
    raise exception 'photo_not_found';
  end if;
  game := private.lock_card_game_for_photos(photo.card_session_id, me);
  select p.* into photo from public.view_once_photos p where p.id = photo.id for update;

  if photo.status = 'waiting' and photo.expires_at <= now() then
    update public.view_once_photos p
    set status = 'expired', closed_at = now()
    where p.id = photo.id
    returning p.* into photo;
    perform private.forget_photo_images(array[photo.id]);
  end if;
  if photo.status <> 'waiting' then
    return query select photo.status, null::text, photo.width, photo.height;
    return;
  end if;
  if not private.card_photos_allowed(game) then
    raise exception 'photo_unavailable';
  end if;

  select * into settings from private.photo_settings;
  update public.view_once_photos p
  set status = 'opened', opened_at = now(), closed_at = now()
  where p.id = photo.id;
  update private.view_once_photo_images i
  set delete_after = now() + make_interval(mins => settings.report_window_minutes)
  where i.photo_id = photo.id
  returning i.image into picture;
  if picture is null then
    -- Already gone: a moderator removed it.
    return query select 'opened'::text, null::text, photo.width, photo.height;
    return;
  end if;

  return query select 'opened'::text, translate(encode(picture, 'base64'), E'\n', ''),
    photo.width, photo.height;
end;
$$;

-- Closes a card game's waiting photo without it being seen: the player it was sent to declines
-- it, or the one who sent it takes it back. Always works, switch or not. Returns its status.
create function public.close_card_game_photo(photo_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  photo public.view_once_photos;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if close_card_game_photo.photo_id is null then
    raise exception 'invalid_request';
  end if;

  select p.* into photo
  from public.view_once_photos p
  where p.id = close_card_game_photo.photo_id
    and me in (p.sender_id, p.recipient_id)
    and p.card_session_id is not null;
  if not found then
    raise exception 'photo_not_found';
  end if;
  perform private.lock_card_game_for_photos(photo.card_session_id, me);
  select p.* into photo from public.view_once_photos p where p.id = photo.id for update;

  if photo.status = 'waiting' then
    if photo.recipient_id = me then
      update public.view_once_photos p
      set status = 'declined', closed_at = now()
      where p.id = photo.id
      returning p.* into photo;
    else
      update public.view_once_photos p
      set status = 'removed', removed_reason = 'unsent', closed_at = now()
      where p.id = photo.id
      returning p.* into photo;
    end if;
  end if;
  perform private.forget_photo_images(array[photo.id]);
  return photo.status;
end;
$$;

-- Reports the player who sent a card game's photo to the player, opened or not, as
-- report_truth_or_dare_photo() does: a waiting photo is declined too, the picture is kept for
-- moderators while the report is open, and the sender is never told.
create function public.report_card_game_photo(photo_id uuid, reason text, details text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  photo public.view_once_photos;
  report uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if report_card_game_photo.photo_id is null then
    raise exception 'invalid_request';
  end if;

  select p.* into photo
  from public.view_once_photos p
  where p.id = report_card_game_photo.photo_id and p.recipient_id = me and p.card_session_id is not null;
  if not found then
    raise exception 'photo_not_found';
  end if;

  -- report_player() checks the reason and the details, counts the report and locks the two
  -- players. An open report already there is fine: the photo joins it.
  begin
    perform public.report_player(
      photo.sender_id, report_card_game_photo.reason, report_card_game_photo.details, 'photo'
    );
  exception when raise_exception then
    if sqlerrm <> 'already_reported' then
      raise;
    end if;
  end;

  select r.id into report
  from public.player_reports r
  where r.reporter_id = me and r.reported_id = photo.sender_id and r.status in ('open', 'reviewing');

  update public.view_once_photos p
  set report_id = report,
      reported_at = coalesce(p.reported_at, now()),
      status = case when p.status = 'waiting' then 'declined' else p.status end,
      closed_at = coalesce(p.closed_at, now())
  where p.id = photo.id;
end;
$$;


-- Who can run what -----------------------------------------------------------------------------

revoke execute on function
  public.set_card_game_photos(uuid, boolean, text, text),
  public.send_card_game_photo(uuid, integer, text),
  public.open_card_game_photo(uuid),
  public.close_card_game_photo(uuid),
  public.report_card_game_photo(uuid, text, text)
from public, anon, authenticated, service_role;

grant execute on function
  public.set_card_game_photos(uuid, boolean, text, text),
  public.send_card_game_photo(uuid, integer, text),
  public.open_card_game_photo(uuid),
  public.close_card_game_photo(uuid),
  public.report_card_game_photo(uuid, text, text)
to authenticated;


-- What's available -----------------------------------------------------------------------------

-- As in add_seduction_cards.sql, plus the card game's photos and camera: on only while
-- Cartas da Sedução and view-once photos are both on (and, for the camera, the private camera).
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
        and private.feature_is_on('private_camera') and not private.is_restricted(me);
end;
$$;


-- When photos must go --------------------------------------------------------------------------

-- A card game ends before its last card (restarted, or its room closed): its waiting photos are
-- removed. A completed game's stay, until they're opened or expire. Blocks are covered by
-- remove_truth_or_dare_photos_on_block (add_view_once_photos.sql), which removes every waiting
-- photo between the two, whatever the game.
create function private.remove_card_game_photos_with_game()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.remove_truth_or_dare_photos(array(
    select p.id from public.view_once_photos p
    where p.card_session_id = new.id and p.status = 'waiting'
  ), 'game_ended');
  return null;
end;
$$;

revoke execute on function private.remove_card_game_photos_with_game() from public;

create trigger remove_card_game_photos_with_game
  after update of status on public.game_sessions
  for each row
  when (old.status in ('waiting', 'active') and new.status = 'abandoned')
  execute function private.remove_card_game_photos_with_game();


-- Live updates ---------------------------------------------------------------------------------

-- As in add_view_once_photos.sql, and a card game's photo or agreement is announced as its game
-- is: an empty 'changed' message on its room's channel (create_card_game.sql).
create or replace function private.announce_truth_or_dare_photo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  players record;
  room uuid;
begin
  if new.card_session_id is not null then
    select s.room_id into room from public.game_sessions s where s.id = new.card_session_id;
    if found then
      perform realtime.send('{}'::jsonb, 'changed', 'room:' || room::text, true);
    end if;
    return null;
  end if;

  select g.player_one_id, g.player_two_id into players
  from public.truth_or_dare_games g
  where g.id = new.game_id;
  if not found then
    return null;
  end if;

  perform realtime.send('{}'::jsonb, 'truth_or_dare', 'player:' || players.player_one_id::text, true);
  perform realtime.send('{}'::jsonb, 'truth_or_dare', 'player:' || players.player_two_id::text, true);
  return null;
end;
$$;


-- Clean-up -------------------------------------------------------------------------------------

-- As in add_view_once_photos.sql, and a card game's waiting photos the two can no longer share
-- are removed too.
create or replace function private.delete_old_photos()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.photo_settings;
begin
  select * into settings from private.photo_settings;

  update public.view_once_photos p
  set status = 'expired', closed_at = now()
  where p.status = 'waiting' and p.expires_at <= now();

  update public.view_once_photos p
  set status = 'removed', removed_reason = 'not_allowed', closed_at = now()
  from public.truth_or_dare_games g
  where g.id = p.game_id and p.status = 'waiting' and not private.photos_allowed(g);

  update public.view_once_photos p
  set status = 'removed', removed_reason = 'not_allowed', closed_at = now()
  from public.game_sessions s
  where s.id = p.card_session_id and p.status = 'waiting' and not private.card_photos_allowed(s);

  delete from private.view_once_photo_images i
  using public.view_once_photos p
  where p.id = i.photo_id
    and p.status <> 'waiting'
    and (p.status <> 'opened' or i.delete_after <= now())
    and not private.photo_kept(p.report_id);

  delete from public.view_once_photos p
  where p.closed_at < now() - make_interval(days => settings.keep_records_days)
    and not private.photo_kept(p.report_id);
end;
$$;
