-- Corrections to view-once photos after Step 5's review (Milestone 3, Step 5):
--
--   * The private camera gets a switch of its own, 'private_camera', off. The camera never sends
--     anything by itself: a photo reaches the database only through send_truth_or_dare_photo,
--     which needs 'view_once_photos' (and the database can't tell, and doesn't need to know,
--     whether a picture came from the camera or was chosen). So the switch says whether the app
--     offers the in-app camera at all, and get_feature_availability() reports it available only
--     while photos are available too. With it off, the app offers only choosing a picture.
--   * The one response that carries a picture, open_truth_or_dare_photo's, now tells the API to
--     send "Cache-Control: no-store" (PostgREST's response.headers setting), so no browser,
--     proxy or app cache keeps it. Browsers don't keep answers to POST requests anyway; this
--     makes it explicit. Nothing else about opening changes.
--
-- Nothing here changes how long anything is kept.
--
-- To undo this: restore get_feature_availability() and open_truth_or_dare_photo() from
-- add_view_once_photos.sql; delete the 'private_camera' switch and put back
-- feature_switches_name_known as in add_view_once_photos.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera'
    )
  );

-- Off. The camera is offered only while it's on and photos are available.
insert into private.feature_switches (name, enabled) values ('private_camera', false);


-- What's available -----------------------------------------------------------------------------

-- As in add_view_once_photos.sql, plus the private camera: on only while view-once photos are
-- available too.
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
        and private.feature_is_on('private_camera') and not private.is_restricted(me);
end;
$$;


-- Opening a photo ------------------------------------------------------------------------------

-- As in add_view_once_photos.sql, and its answer is never cached: it's the only one that carries
-- a picture.
create or replace function public.open_truth_or_dare_photo(photo_id uuid)
returns table (status text, image text, width integer, height integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.photo_settings;
  photo public.view_once_photos;
  game public.truth_or_dare_games;
  picture bytea;
begin
  -- PostgREST adds these headers to the HTTP response.
  perform set_config('response.headers', '[{"Cache-Control": "no-store"}]', true);

  perform private.require_photo_player(me);
  if open_truth_or_dare_photo.photo_id is null then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'conversation');

  select p.* into photo
  from public.view_once_photos p
  where p.id = open_truth_or_dare_photo.photo_id and p.recipient_id = me;
  if not found then
    raise exception 'photo_not_found';
  end if;
  game := private.lock_truth_or_dare(me, photo.game_id);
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
  if not private.photos_allowed(game) then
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
