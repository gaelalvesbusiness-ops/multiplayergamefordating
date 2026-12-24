-- Foto de visualização única: a photo on Verdade ou Desafio's wheel that the other player can see
-- once, taken with the app's private camera (Milestone 3, Step 5).
--
--   * The wheel's 'view_once_photo' segment, listed but off since add_truth_or_dare.sql, comes on.
--     It draws a 'photo' prompt: an ordinary picture (the view, something nearby, a funny face).
--     Photo prompts are only ever at levels 1 and 2, whatever the game's level.
--   * It's on a game's wheel only while all of this holds: the 'view_once_photos' switch is on, as
--     well as the game's; both players are verified adults (private.is_verified_adult); both have
--     agreed, for this game, to send and receive view-once photos, having read the notice of the
--     version in force; and the two can still play together (private.truth_or_dare_connected).
--   * On a photo turn, the player whose turn it is takes the photo in the app, or chooses one, and
--     sends it. The app makes it a new JPEG, which leaves out what the original carried (where
--     and when it was taken, the camera). The server checks that it is one: a baseline JPEG no
--     larger than max_bytes and max_side, with no Exif, XMP, IPTC, comment or any other segment
--     that could carry more than the picture (private.inspect_photo). Sending it ends the turn as
--     done; a photo turn can end as done in no other way. Either player can skip it, or decline it
--     so it doesn't come back, as with any prompt.
--   * The other player sees that a photo is waiting, with no preview. They open it, once, or
--     decline it. Opening returns the picture in the same transaction that marks it opened, so a
--     second request, from any device, gets nothing. If the connection drops then, it still
--     counts as opened. After it's opened, the picture is kept, hidden from both, for
--     report_window_minutes, so it can be reported; then it's deleted.
--   * The sender can take back a photo that's still waiting. Either player can withdraw their
--     agreement at any time, switch or not: the game's waiting photos are removed, both ways, and
--     a photo turn on screen is skipped.
--   * A photo nobody opens is deleted after unopened_hours. Waiting photos are removed at once when
--     their game ends before its last turn or either player blocks the other, and within five
--     minutes (the clean-up below) whenever the two can no longer share photos: their match ended,
--     they're no longer friends, an age check lapsed, a suspension, or a switch was turned off.
--     A completed game's photo can still be opened until it expires.
--   * Reports: the player who received a photo can report it, opened or not (a waiting photo is
--     declined too). The report is an ordinary player_reports row, with context 'photo', and the
--     photo points to it. While the report is open, the picture is kept for moderators, who read
--     it in the SQL editor; once a moderator closes it, the next clean-up deletes the picture. The
--     sender is never told.
--   * Limits: photos_per_day for each sender, the game moves' limit (private.count_game_action)
--     for agreeing and sending, 'conversation' for reading and opening, 'report' for reports.
--   * Nothing can stop a screenshot, a screen recording or another phone's camera. The app says
--     so, and never claims otherwise.
--   * The pictures are kept in the database (private.view_once_photo_images), not in Storage, so
--     the one-time rule, the checks and the deletion happen in one transaction, and nothing else
--     can serve them. A deleted picture can remain in the database's backups for as long as those
--     are kept: the privacy notice must say so. Players have no rights on any of these tables.
--   * Nothing here is shown or done unless the 'view_once_photos' switch is on. It's off. There is
--     no automatic image moderation (it needs a paid provider), so the native apps don't include
--     the feature at all, and the website shouldn't have it on until moderation is decided.
--
-- Lock order, as everywhere: the player's request count, the two players, the game, its turn,
-- then the photo.
--
-- Also changed: the prompt and segment kinds (plus 'photo'), private.truth_or_dare_segment_ready()
-- (plus the photo segment), report_player() and the reports' contexts (plus 'photo'),
-- get_feature_availability() (plus 'view_once_photos') and the list of switch names.
--
-- To undo this: unschedule delete-old-photos; drop the triggers guard_truth_or_dare_photo_turn on
-- public.truth_or_dare_turns, remove_truth_or_dare_photos_with_game on
-- public.truth_or_dare_games, remove_truth_or_dare_photos_on_block on public.player_blocks,
-- announce_truth_or_dare_photo on public.view_once_photos and announce_truth_or_dare_photo_consent
-- on public.view_once_photo_consents; drop the tables private.view_once_photo_images,
-- public.view_once_photos, public.view_once_photo_consents and private.photo_settings; drop the
-- functions created below; put the 'view_once_photo' segment back as it was (prompt_kind null,
-- needs_feature null, is_active false); delete the 'photo' prompts, and any turns that used them;
-- restore truth_or_dare_segment_ready() and get_feature_availability() from add_couples_mode.sql,
-- and report_player() from refuse_requests_from_deleted_accounts.sql; put back
-- truth_or_dare_prompts_kind_known and truth_or_dare_segments_kind_known as in
-- add_truth_or_dare.sql (dropping truth_or_dare_prompts_photo_levels), and
-- player_reports_context_known as in connect_experiences_to_safety.sql (after deleting or changing
-- any report with context 'photo'); delete the 'view_once_photos' switch and put back
-- feature_switches_name_known as in add_couples_mode.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos'
    )
  );

-- Off. Turning it on is a decision for the project's owner, once moderation is decided.
insert into private.feature_switches (name, enabled) values ('view_once_photos', false);


-- Settings -------------------------------------------------------------------------------------

create table private.photo_settings (
  id boolean primary key default true,
  -- The notice players read before agreeing. A new version asks everyone again.
  notice_version text not null default '2026-12-22-draft',
  -- The largest picture accepted, in bytes, and on its longer side, in pixels. The app sends
  -- pictures of at most 1280 pixels, usually well under 500 KB.
  max_bytes integer not null default 1048576,
  max_side integer not null default 2048,
  -- How many photos a player may send in a day, in all their games.
  photos_per_day integer not null default 20,
  -- How long a photo waits to be opened.
  unopened_hours integer not null default 24,
  -- After it's opened, how long the picture is kept, hidden from both, so it can be reported.
  report_window_minutes integer not null default 10,
  -- How long a photo's record (never its picture) is kept after it's opened or closed, unless
  -- its game goes first.
  keep_records_days integer not null default 30,
  updated_at timestamptz not null default now(),
  constraint photo_settings_one_row check (id),
  constraint photo_settings_limits check (
    char_length(notice_version) between 1 and 40
    and max_bytes between 16384 and 4194304
    and max_side between 320 and 4096
    and photos_per_day between 1 and 200
    and unopened_hours between 1 and 168
    and report_window_minutes between 1 and 1440
    and keep_records_days between 1 and 365
  )
);

insert into private.photo_settings default values;

revoke all on private.photo_settings from public, anon, authenticated, service_role;


-- The prompts and the segment ------------------------------------------------------------------

alter table public.truth_or_dare_prompts
  drop constraint truth_or_dare_prompts_kind_known,
  add constraint truth_or_dare_prompts_kind_known check (
    kind in ('truth', 'dare', 'special', 'surprise', 'photo')
  ),
  -- Photos stay ordinary: never above Divertido, whatever the game's level.
  add constraint truth_or_dare_prompts_photo_levels check (kind <> 'photo' or level <= 2);

alter table public.truth_or_dare_segments
  drop constraint truth_or_dare_segments_kind_known,
  add constraint truth_or_dare_segments_kind_known check (
    prompt_kind in ('truth', 'dare', 'special', 'surprise', 'photo')
  );

-- Generated from src/content/truthOrDare/prompts/photos.ts: the same ids and levels. A test
-- checks the two agree.
insert into public.truth_or_dare_prompts (id, kind, level) values
  ('photo.view_from_where_you_are', 'photo', 1),
  ('photo.something_that_made_you_smile', 'photo', 1),
  ('photo.mug_you_use_most', 'photo', 1),
  ('photo.something_in_your_favourite_colour', 'photo', 1),
  ('photo.sky_right_now', 'photo', 1),
  ('photo.object_with_a_story', 'photo', 1),
  ('photo.most_dramatic_face', 'photo', 2),
  ('photo.strangest_thing_within_reach', 'photo', 2),
  ('photo.copy_an_emoji', 'photo', 2),
  ('photo.tiny_work_of_art', 'photo', 2),
  ('photo.shoes_as_film_characters', 'photo', 2),
  ('photo.mystery_close_up', 'photo', 2);

-- On, behind its own switch, and only for two players who can share photos (see
-- private.truth_or_dare_segment_ready() below).
update public.truth_or_dare_segments
set prompt_kind = 'photo', needs_feature = 'view_once_photos', is_active = true
where id = 'view_once_photo';


-- Agreements and photos ------------------------------------------------------------------------

-- Each player's agreement, for one game, to send and receive view-once photos: the notice's
-- version and the language it was read in, and when it was given and withdrawn. As Modo Casal
-- keeps its consents.
create table public.view_once_photo_consents (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.truth_or_dare_games (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  version text not null,
  language text not null,
  given_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  constraint view_once_photo_consents_language_known check (language in ('pt-BR', 'en', 'es')),
  constraint view_once_photo_consents_version_length check (char_length(version) between 1 and 40),
  constraint view_once_photo_consents_withdrawn_later check (
    withdrawn_at is null or withdrawn_at >= given_at
  )
);

-- One in force at a time, for each player in each game.
create unique index view_once_photo_consents_current
  on public.view_once_photo_consents (game_id, player_id)
  where withdrawn_at is null;
create index view_once_photo_consents_player_idx on public.view_once_photo_consents (player_id);

-- One photo per photo turn. The record only: the picture is kept apart, below.
create table public.view_once_photos (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.truth_or_dare_games (id) on delete cascade,
  turn_number integer not null,
  sender_id uuid not null references public.profiles (id) on delete cascade,
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  prompt_id text references public.truth_or_dare_prompts (id),
  -- waiting: sent, not yet opened. opened: opened, once. declined: the recipient didn't want to
  -- open it, or reported it unopened. expired: nobody opened it in time. removed: taken back,
  -- agreement withdrawn, the game ended, a block, or the two could no longer share photos.
  status text not null default 'waiting',
  -- For removed photos only. Never shown to players.
  removed_reason text,
  byte_size integer not null,
  width integer not null,
  height integer not null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  opened_at timestamptz,
  -- When it stopped waiting.
  closed_at timestamptz,
  -- The recipient's report, which keeps the picture for moderators while it's open.
  report_id uuid references public.player_reports (id) on delete set null,
  reported_at timestamptz,
  constraint view_once_photos_turn_key unique (game_id, turn_number),
  constraint view_once_photos_turn_fkey foreign key (game_id, turn_number)
    references public.truth_or_dare_turns (game_id, turn_number) on delete cascade,
  constraint view_once_photos_two_players check (sender_id <> recipient_id),
  constraint view_once_photos_status_known check (
    status in ('waiting', 'opened', 'declined', 'expired', 'removed')
  ),
  constraint view_once_photos_removed_reason check (
    (status = 'removed') = (removed_reason is not null)
    and removed_reason in ('unsent', 'withdrawn', 'game_ended', 'blocked', 'not_allowed')
  ),
  constraint view_once_photos_times_match_status check (
    (status = 'waiting') = (closed_at is null)
    and (status = 'opened') = (opened_at is not null)
  ),
  constraint view_once_photos_size check (byte_size > 0 and width > 0 and height > 0)
);

create index view_once_photos_game_idx on public.view_once_photos (game_id, turn_number);
create index view_once_photos_sender_idx on public.view_once_photos (sender_id, created_at desc);
create index view_once_photos_recipient_idx on public.view_once_photos (recipient_id);
create index view_once_photos_waiting_idx on public.view_once_photos (expires_at)
  where status = 'waiting';
create index view_once_photos_closed_idx on public.view_once_photos (closed_at)
  where closed_at is not null;
create index view_once_photos_report_idx on public.view_once_photos (report_id)
  where report_id is not null;

-- The pictures themselves, while they may still be seen or are kept for a report. Deleted as soon
-- as neither holds.
create table private.view_once_photo_images (
  photo_id uuid primary key references public.view_once_photos (id) on delete cascade,
  image bytea not null,
  -- Once the photo is no longer waiting, the picture goes after this, unless a report keeps it.
  delete_after timestamptz not null
);

-- A JPEG is already compressed.
alter table private.view_once_photo_images alter column image set storage external;

-- Players read and change these only through the functions below. Moderators can read the
-- records with the secret key, and the pictures in the SQL editor.
alter table public.view_once_photo_consents enable row level security;
alter table public.view_once_photos enable row level security;
revoke all on public.view_once_photo_consents, public.view_once_photos
from public, anon, authenticated;
grant select on public.view_once_photo_consents, public.view_once_photos to service_role;
revoke all on private.view_once_photo_images from public, anon, authenticated, service_role;


-- Reports --------------------------------------------------------------------------------------

alter table public.player_reports
  drop constraint player_reports_context_known,
  add constraint player_reports_context_known check (
    context in ('discovery', 'match', 'profile', 'conversation', 'experience', 'photo')
  );

-- As in refuse_requests_from_deleted_accounts.sql, plus what's marked "Photos".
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
    -- Experiences: 'experience' too. Photos: 'photo' too.
    or report_player.context not in (
      'discovery', 'match', 'profile', 'conversation', 'experience', 'photo'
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

  -- Photos: the photo points to the report instead (report_truth_or_dare_photo below).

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

-- Stops unless photos are on and the player can use them.
create function private.require_photo_player(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform private.require_truth_or_dare_player(player);
  if not private.feature_is_on('view_once_photos') then
    raise exception 'photos_unavailable';
  end if;
end;
$$;

-- Whether a player's agreement to photos in a game is in force, for the notice in force.
create function private.photos_agreed(game_id uuid, player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.view_once_photo_consents k
    join private.photo_settings s on s.notice_version = k.version
    where k.game_id = photos_agreed.game_id
      and k.player_id = photos_agreed.player
      and k.withdrawn_at is null
  );
$$;

-- Whether the two players of a game can send each other view-once photos now: both switches are
-- on, both are verified adults, both agreed for this game, and they can still play together
-- (which also means neither has blocked the other or is suspended or banned).
create function private.photos_allowed(game public.truth_or_dare_games)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  return private.feature_is_on('truth_or_dare')
    and private.feature_is_on('view_once_photos')
    and private.is_verified_adult(game.player_one_id)
    and private.is_verified_adult(game.player_two_id)
    and private.photos_agreed(game.id, game.player_one_id)
    and private.photos_agreed(game.id, game.player_two_id)
    and private.truth_or_dare_connected(game);
end;
$$;

-- Whether a report still keeps a photo's picture: it's open, or being reviewed.
create function private.photo_kept(report_id uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select photo_kept.report_id is not null and exists (
    select 1 from public.player_reports r
    where r.id = photo_kept.report_id and r.status in ('open', 'reviewing')
  );
$$;

-- Deletes the pictures of those of `photo_ids` that nobody may see any more: no longer waiting,
-- past the report window if opened, and not kept by an open report.
create function private.forget_photo_images(photo_ids uuid[])
returns void
language sql
set search_path = ''
as $$
  delete from private.view_once_photo_images i
  using public.view_once_photos p
  where p.id = i.photo_id
    and p.id = any (forget_photo_images.photo_ids)
    and p.status <> 'waiting'
    and (p.status <> 'opened' or i.delete_after <= now())
    and not private.photo_kept(p.report_id);
$$;

-- Removes those of `photo_ids` still waiting, as `reason`, and their pictures.
create function private.remove_truth_or_dare_photos(photo_ids uuid[], reason text)
returns void
language sql
set search_path = ''
as $$
  update public.view_once_photos p
  set status = 'removed', removed_reason = remove_truth_or_dare_photos.reason, closed_at = now()
  where p.id = any (remove_truth_or_dare_photos.photo_ids) and p.status = 'waiting';

  select private.forget_photo_images(remove_truth_or_dare_photos.photo_ids);
$$;

-- A locked game, kept within what its two players can share now: a photo turn on screen that's no
-- longer allowed is skipped, with no penalty, and the wheel is drawn again. Returns the game as
-- it is now.
create function private.refit_truth_or_dare_photos(game public.truth_or_dare_games)
returns public.truth_or_dare_games
language plpgsql
set search_path = ''
as $$
declare
  turn public.truth_or_dare_turns;
begin
  if game.status <> 'active' then
    return game;
  end if;

  select t.* into turn
  from public.truth_or_dare_turns t
  where t.game_id = game.id
    and t.turn_number = game.turn_number
    and t.segment_id = 'view_once_photo'
    and t.status = 'open'
  for update;
  if found and not private.photos_allowed(game) then
    game := private.finish_truth_or_dare_turn(game, turn, 'skipped', null);
  end if;

  update public.truth_or_dare_games g
  set segments = private.truth_or_dare_segments_for(game)
  where g.id = game.id and g.status = 'active';

  select g.* into game from public.truth_or_dare_games g where g.id = game.id;
  return game;
end;
$$;

-- The width and height of `image` if it's a picture the app sends, or nothing if it isn't: a
-- baseline JPEG (what browsers make from a canvas) with nothing in it but the picture. Before the
-- picture's data, only these segments are allowed: a JFIF header with no thumbnail, a colour
-- profile, Adobe's colour transform, quantization and Huffman tables, a restart interval, and the
-- frame (once). Anything else, Exif and XMP (APP1) above all, where a camera writes the place,
-- the time and itself, is refused, as are comments. In the data, 0xFF is only ever followed by
-- 0x00 or a restart marker, and the picture ends with 0xFFD9, so nothing can follow it either.
create function private.inspect_photo(image bytea, out width integer, out height integer)
language plpgsql
immutable
set search_path = ''
as $$
declare
  size integer := coalesce(length(inspect_photo.image), 0);
  pos integer := 2;
  marker integer;
  segment_length integer;
  found_width integer;
  found_height integer;
  data text;
begin
  width := null;
  height := null;
  if size < 4 or get_byte(image, 0) <> 255 or get_byte(image, 1) <> 216 then
    return;
  end if;

  -- The segments before the picture's data. Positions count from 0, substring() from 1.
  loop
    if pos + 4 > size or get_byte(image, pos) <> 255 then
      return;
    end if;
    marker := get_byte(image, pos + 1);
    segment_length := get_byte(image, pos + 2) * 256 + get_byte(image, pos + 3);
    if segment_length < 2 or pos + 2 + segment_length > size then
      return;
    end if;

    if marker = 224 then
      -- APP0: a JFIF header, with no thumbnail.
      if segment_length <> 16
        or substring(image from pos + 5 for 5) <> '\x4a46494600'::bytea
        or get_byte(image, pos + 16) <> 0
        or get_byte(image, pos + 17) <> 0
      then
        return;
      end if;
    elsif marker = 226 then
      -- APP2: only a colour profile.
      if segment_length < 16
        or substring(image from pos + 5 for 12) <> '\x4943435f50524f46494c4500'::bytea
      then
        return;
      end if;
    elsif marker = 238 then
      -- APP14: Adobe's colour transform, always 12 bytes.
      if segment_length <> 14 or substring(image from pos + 5 for 5) <> '\x41646f6265'::bytea then
        return;
      end if;
    elsif marker in (196, 219, 221) then
      -- Huffman tables, quantization tables, a restart interval.
      null;
    elsif marker = 192 then
      -- The frame, baseline, 8 bits: once.
      if found_width is not null or segment_length < 11 or get_byte(image, pos + 4) <> 8 then
        return;
      end if;
      found_height := get_byte(image, pos + 5) * 256 + get_byte(image, pos + 6);
      found_width := get_byte(image, pos + 7) * 256 + get_byte(image, pos + 8);
      if found_width = 0 or found_height = 0 then
        return;
      end if;
    elsif marker = 218 then
      -- The scan: the picture's data follows, to the end.
      if found_width is null then
        return;
      end if;
      pos := pos + 2 + segment_length;
      exit;
    else
      -- APP1 (Exif, XMP), the other application segments, comments, progressive frames, anything
      -- else.
      return;
    end if;
    pos := pos + 2 + segment_length;
  end loop;

  if size - pos < 2 or get_byte(image, size - 2) <> 255 or get_byte(image, size - 1) <> 217 then
    return;
  end if;
  -- The data, as text: 0xFF is \377, 0x00 \000 and the restart markers \320 to \327. A byte that
  -- is a backslash comes out as two, made '#' first so nothing can pass for an escape. Every \377
  -- must be followed by one of those.
  data := replace(encode(substring(image from pos + 1 for size - pos - 2), 'escape'), '\\', '#');
  if regexp_count(data, '\\377') <> regexp_count(data, '\\377(\\000|\\32[0-7])') then
    return;
  end if;

  width := found_width;
  height := found_height;
end;
$$;

revoke execute on function
  private.require_photo_player(uuid),
  private.photos_agreed(uuid, uuid),
  private.photos_allowed(public.truth_or_dare_games),
  private.photo_kept(uuid),
  private.forget_photo_images(uuid[]),
  private.remove_truth_or_dare_photos(uuid[], text),
  private.refit_truth_or_dare_photos(public.truth_or_dare_games),
  private.inspect_photo(bytea)
from public;

-- As in add_couples_mode.sql, plus the view-once photo: on the wheel only while the two can share
-- photos, and there's a photo prompt to draw.
create or replace function private.truth_or_dare_segment_ready(game public.truth_or_dare_games, segment public.truth_or_dare_segments)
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

-- A photo turn ends as done only once its photo has been sent: send_truth_or_dare_photo() below,
-- never resolve_truth_or_dare_turn().
create function private.guard_truth_or_dare_photo_turn()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.view_once_photos p
    where p.game_id = new.game_id and p.turn_number = new.turn_number
  ) then
    raise exception 'photo_not_sent';
  end if;
  return new;
end;
$$;

revoke execute on function private.guard_truth_or_dare_photo_turn() from public;

create trigger guard_truth_or_dare_photo_turn
  before update of status on public.truth_or_dare_turns
  for each row
  when (new.status = 'done' and old.status <> 'done' and new.segment_id = 'view_once_photo')
  execute function private.guard_truth_or_dare_photo_turn();


-- For players ----------------------------------------------------------------------------------

-- Whether photos could be offered in a game being set up or played, whether the player is a
-- verified adult, whether each player has agreed, and the notice's version to read. Not
-- available means the app offers nothing.
create function public.get_truth_or_dare_photo_consent(game_id uuid)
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
    private.feature_is_on('view_once_photos')
      and game.status in ('setup', 'active')
      and private.truth_or_dare_connected(game),
    private.is_verified_adult(me),
    private.photos_agreed(game.id, me),
    private.photos_agreed(game.id, partner),
    (select s.notice_version from private.photo_settings s);
end;
$$;

-- Agrees, for a game being set up or played, to send and receive view-once photos, having read
-- the notice of `notice_version` in `language`; or, with `agree` false, withdraws it. Once both
-- have agreed, and both are verified adults, the photo can come up on the wheel. Withdrawing
-- always works, switch or not: the game's waiting photos are removed, both ways, and a photo turn
-- on screen is skipped. Returns the segments on the game's wheel.
create function public.set_truth_or_dare_photos(
  game_id uuid,
  agree boolean,
  notice_version text default null,
  language text default null
)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  settings private.photo_settings;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if set_truth_or_dare_photos.agree is null then
    raise exception 'invalid_request';
  end if;

  if set_truth_or_dare_photos.agree then
    perform private.require_photo_player(me);
    if set_truth_or_dare_photos.notice_version is null
      or set_truth_or_dare_photos.language is null
      or set_truth_or_dare_photos.language not in ('pt-BR', 'en', 'es')
      or char_length(set_truth_or_dare_photos.notice_version) > 40
    then
      raise exception 'invalid_request';
    end if;
    perform private.count_game_action(me);
    game := private.lock_truth_or_dare(me, set_truth_or_dare_photos.game_id);
    if game.status not in ('setup', 'active') then
      perform private.require_truth_or_dare_active(game);
    end if;
    if not private.truth_or_dare_connected(game) then
      raise exception 'truth_or_dare_not_found';
    end if;
    if not private.is_verified_adult(me) then
      raise exception 'photo_age_check_needed';
    end if;
    select * into settings from private.photo_settings;
    if set_truth_or_dare_photos.notice_version <> settings.notice_version then
      raise exception 'photo_notice_outdated';
    end if;

    if not private.photos_agreed(game.id, me) then
      -- An older version's, if any, is replaced.
      update public.view_once_photo_consents k
      set withdrawn_at = now()
      where k.game_id = game.id and k.player_id = me and k.withdrawn_at is null;
      insert into public.view_once_photo_consents (game_id, player_id, version, language)
      values (game.id, me, settings.notice_version, set_truth_or_dare_photos.language);
    end if;
  else
    -- Withdrawing: no limit, no switch, whatever the game's state.
    game := private.lock_truth_or_dare(me, set_truth_or_dare_photos.game_id);
    update public.view_once_photo_consents k
    set withdrawn_at = now()
    where k.game_id = game.id and k.player_id = me and k.withdrawn_at is null;
    perform private.remove_truth_or_dare_photos(array(
      select p.id from public.view_once_photos p where p.game_id = game.id and p.status = 'waiting'
    ), 'withdrawn');
  end if;

  game := private.refit_truth_or_dare_photos(game);
  return game.segments;
end;
$$;

-- The photos of a game the player is in, by turn. Never the picture: open_truth_or_dare_photo()
-- gives it, once, to the player it was sent to. Only the recipient learns whether they reported
-- it.
create function public.get_truth_or_dare_photos(game_id uuid)
returns table (
  photo_id uuid,
  turn_number integer,
  sent_by_me boolean,
  prompt_id text,
  status text,
  width integer,
  height integer,
  created_at timestamptz,
  expires_at timestamptz,
  opened_at timestamptz,
  closed_at timestamptz,
  reported_by_me boolean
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
  where g.id = get_truth_or_dare_photos.game_id and me in (g.player_one_id, g.player_two_id);
  if not found or not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;

  return query
    select p.id, p.turn_number, p.sender_id = me, p.prompt_id,
      -- A waiting photo past its time is expired, even before the clean-up marks it.
      case when p.status = 'waiting' and p.expires_at <= now() then 'expired' else p.status end,
      p.width, p.height, p.created_at, p.expires_at, p.opened_at, p.closed_at,
      p.recipient_id = me and p.report_id is not null
    from public.view_once_photos p
    where p.game_id = game.id
    order by p.turn_number;
end;
$$;

-- Sends the photo for turn `turn_number`, a photo turn of the player's that's on screen: `image`
-- is a JPEG, in base64, as the app makes it. The turn ends as done. Sending the same turn again (a
-- second tap, a retry) changes nothing and returns the same photo. Returns its id.
create function public.send_truth_or_dare_photo(game_id uuid, turn_number integer, image text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.photo_settings;
  game public.truth_or_dare_games;
  turn public.truth_or_dare_turns;
  existing public.view_once_photos;
  picture bytea;
  size record;
  photo_id uuid;
begin
  perform private.require_photo_player(me);
  if send_truth_or_dare_photo.turn_number is null or send_truth_or_dare_photo.image is null then
    raise exception 'invalid_request';
  end if;
  select * into settings from private.photo_settings;
  -- Before decoding anything: base64 is four characters for every three bytes.
  if char_length(send_truth_or_dare_photo.image) > (settings.max_bytes / 3 + 1) * 4 + 1024 then
    raise exception 'photo_too_large';
  end if;
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, send_truth_or_dare_photo.game_id);

  -- The same photo again: the same answer, whatever has happened since.
  select p.* into existing
  from public.view_once_photos p
  where p.game_id = game.id and p.turn_number = send_truth_or_dare_photo.turn_number;
  if found then
    if existing.sender_id <> me then
      raise exception 'not_your_turn';
    end if;
    return existing.id;
  end if;

  select t.* into turn
  from public.truth_or_dare_turns t
  where t.game_id = game.id and t.turn_number = send_truth_or_dare_photo.turn_number
  for update;
  if not found then
    if send_truth_or_dare_photo.turn_number < game.turn_number then
      raise exception 'turn_over';
    end if;
    raise exception 'invalid_request';
  end if;
  if turn.status <> 'open' then
    raise exception 'turn_over';
  end if;
  perform private.require_truth_or_dare_active(game);
  if turn.segment_id <> 'view_once_photo' then
    raise exception 'invalid_request';
  end if;
  if turn.player_id <> me then
    raise exception 'not_your_turn';
  end if;
  if not private.photos_allowed(game) then
    raise exception 'photos_not_allowed';
  end if;
  if (
    select count(*) from public.view_once_photos p
    where p.sender_id = me and p.created_at > now() - interval '1 day'
  ) >= settings.photos_per_day then
    raise exception 'too_many_photos';
  end if;

  begin
    picture := decode(send_truth_or_dare_photo.image, 'base64');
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
    game_id, turn_number, sender_id, recipient_id, prompt_id, byte_size, width, height, expires_at
  )
  values (
    game.id, turn.turn_number, me,
    case when game.player_one_id = me then game.player_two_id else game.player_one_id end,
    turn.prompt_id, length(picture), size.width, size.height,
    now() + make_interval(hours => settings.unopened_hours)
  )
  returning p.id into photo_id;
  insert into private.view_once_photo_images (photo_id, image, delete_after)
  values (photo_id, picture, now() + make_interval(hours => settings.unopened_hours));

  game := private.finish_truth_or_dare_turn(game, turn, 'done', me);
  return photo_id;
end;
$$;

-- Opens a photo sent to the player: the picture, in base64, the first time, and never again. Any
-- later request, from any device, gets its status and no picture. Only while the two can still
-- share photos.
create function public.open_truth_or_dare_photo(photo_id uuid)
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

-- Closes a waiting photo without it being seen: the player it was sent to declines it, or the
-- one who sent it takes it back. Always works, switch or not. Returns the photo's status.
create function public.close_truth_or_dare_photo(photo_id uuid)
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
  if close_truth_or_dare_photo.photo_id is null then
    raise exception 'invalid_request';
  end if;

  select p.* into photo
  from public.view_once_photos p
  where p.id = close_truth_or_dare_photo.photo_id and me in (p.sender_id, p.recipient_id);
  if not found then
    raise exception 'photo_not_found';
  end if;
  perform private.lock_truth_or_dare(me, photo.game_id);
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

-- Reports the player who sent a photo to the player, opened or not, with one of report_player()'s
-- reasons. A waiting photo is declined too. While the report is open, the picture, if it's still
-- there, is kept for moderators. If the player already has an open report about the sender, the
-- photo joins it. The sender is never told.
create function public.report_truth_or_dare_photo(photo_id uuid, reason text, details text default null)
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
  if report_truth_or_dare_photo.photo_id is null then
    raise exception 'invalid_request';
  end if;

  select p.* into photo
  from public.view_once_photos p
  where p.id = report_truth_or_dare_photo.photo_id and p.recipient_id = me;
  if not found then
    raise exception 'photo_not_found';
  end if;

  -- report_player() checks the reason and the details, counts the report and locks the two
  -- players. An open report already there is fine: the photo joins it.
  begin
    perform public.report_player(
      photo.sender_id, report_truth_or_dare_photo.reason, report_truth_or_dare_photo.details,
      'photo'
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
  public.get_truth_or_dare_photo_consent(uuid),
  public.set_truth_or_dare_photos(uuid, boolean, text, text),
  public.get_truth_or_dare_photos(uuid),
  public.send_truth_or_dare_photo(uuid, integer, text),
  public.open_truth_or_dare_photo(uuid),
  public.close_truth_or_dare_photo(uuid),
  public.report_truth_or_dare_photo(uuid, text, text)
from public, anon, authenticated;

grant execute on function
  public.get_truth_or_dare_photo_consent(uuid),
  public.set_truth_or_dare_photos(uuid, boolean, text, text),
  public.get_truth_or_dare_photos(uuid),
  public.send_truth_or_dare_photo(uuid, integer, text),
  public.open_truth_or_dare_photo(uuid),
  public.close_truth_or_dare_photo(uuid),
  public.report_truth_or_dare_photo(uuid, text, text)
to authenticated;


-- What's available -----------------------------------------------------------------------------

-- As in add_couples_mode.sql, plus view-once photos: whether both switches are on and the player
-- isn't suspended or banned. Whom they can share photos with is for the functions above to say.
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
        and not private.is_restricted(me);
end;
$$;


-- When photos must go --------------------------------------------------------------------------

-- A game ends before its last turn (declined, cancelled, expired, left, a match ended, a block, a
-- suspension, nobody playing): its waiting photos are removed. A completed game's stay, until
-- they're opened or expire.
create function private.remove_truth_or_dare_photos_with_game()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.remove_truth_or_dare_photos(array(
    select p.id from public.view_once_photos p where p.game_id = new.id and p.status = 'waiting'
  ), 'game_ended');
  return null;
end;
$$;

-- A block: every waiting photo between the two is removed, in any game, completed ones too.
create function private.remove_truth_or_dare_photos_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.remove_truth_or_dare_photos(array(
    select p.id from public.view_once_photos p
    where p.status = 'waiting'
      and (
        (p.sender_id = new.blocker_id and p.recipient_id = new.blocked_id)
        or (p.sender_id = new.blocked_id and p.recipient_id = new.blocker_id)
      )
  ), 'blocked');
  return null;
end;
$$;

revoke execute on function
  private.remove_truth_or_dare_photos_with_game(),
  private.remove_truth_or_dare_photos_on_block()
from public;

create trigger remove_truth_or_dare_photos_with_game
  after update of status on public.truth_or_dare_games
  for each row
  when (
    old.status in ('invited', 'setup', 'active')
    and new.status in ('declined', 'cancelled', 'expired', 'ended')
  )
  execute function private.remove_truth_or_dare_photos_with_game();

create trigger remove_truth_or_dare_photos_on_block
  after insert on public.player_blocks
  for each row execute function private.remove_truth_or_dare_photos_on_block();


-- Live updates ---------------------------------------------------------------------------------

-- As for the game (add_truth_or_dare.sql): an empty 'truth_or_dare' message on both players'
-- private channels whenever a photo or an agreement changes, so both apps read the game again.
create function private.announce_truth_or_dare_photo()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  players record;
begin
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

revoke execute on function private.announce_truth_or_dare_photo() from public;

create trigger announce_truth_or_dare_photo
  after insert or update on public.view_once_photos
  for each row execute function private.announce_truth_or_dare_photo();

create trigger announce_truth_or_dare_photo_consent
  after insert or update on public.view_once_photo_consents
  for each row execute function private.announce_truth_or_dare_photo();


-- Clean-up -------------------------------------------------------------------------------------

-- Every five minutes: photos nobody opened in time expire; waiting photos the two can no longer
-- share are removed; pictures nobody may see any more are deleted (opened ones once the report
-- window has passed), except while an open report keeps them; and photos' records go after
-- keep_records_days, except while an open report points to them.
create function private.delete_old_photos()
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

revoke execute on function private.delete_old_photos() from public;

select cron.schedule('delete-old-photos', '*/5 * * * *', 'select private.delete_old_photos()');
