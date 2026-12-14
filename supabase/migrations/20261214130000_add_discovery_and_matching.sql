-- Discovery and mutual matching.
--
-- Players who choose to appear in discovery can see each other's cards: a
-- username, an avatar, their availability, and their country and whether
-- they're online only if they've chosen to show them. They like or skip each
-- other. When two players have both liked each other, the database makes one
-- match between them, and tells both apps.
--
-- Nobody can read another player's profile, settings, likes or skips. Cards
-- and matches come only from the functions below, which check every rule on
-- every request: who's asking, that they and the other player may meet people
-- (add_eligibility_checks.sql), that neither has blocked the other, and the
-- limits on how often they can ask.
--
-- Existing players keep everything they have. Nobody appears in discovery
-- until they choose to.
--
-- To undo this, drop, in this order: the triggers announce_match and
-- announce_partner_change, and their functions; the functions in the public
-- schema created below, and private.find_candidates(uuid),
-- private.is_discoverable_by(uuid, uuid), private.can_use_discovery(uuid),
-- private.blocked_between(uuid, uuid), private.touch_activity(uuid),
-- private.lock_pair(uuid, uuid); the tables
-- matches, discovery_actions, player_blocks and discovery_preferences; then
-- the columns added to public_profiles. Likes, skips, matches and blocks are
-- lost.


-- What other players may see ---------------------------------------------------

-- Languages are ISO 639-1 codes: the languages a player is happy to talk in,
-- chosen by them. The app's language says nothing about this. 'ja', 'fr', 'de'
-- and 'it' are allowed now so that adding them later needs no migration.
alter table public.public_profiles
  -- Off until the player chooses to appear.
  add column discoverable boolean not null default false,
  add column languages text[] not null default '{}',
  -- Off until the player chooses to show it.
  add column show_online boolean not null default false,
  -- When they last used discovery or their matches. Never shown: others see
  -- only "online", and only if show_online is on.
  add column last_active_at timestamptz,
  add constraint public_profiles_languages_known check (
    languages <@ array['pt', 'en', 'es', 'ja', 'fr', 'de', 'it']::text[]
    and cardinality(languages) <= 7
  );

grant select (discoverable, languages, show_online)
  on public.public_profiles to authenticated;

create index public_profiles_discoverable_idx on public.public_profiles (id)
  where discoverable and availability_status = 'available';


-- Who a player wants to meet. Private to them.
create table public.discovery_preferences (
  id uuid primary key references public.profiles (id) on delete cascade,
  -- Only players who talk in this language. Empty means anyone, with those who
  -- share one of the player's languages first.
  language text,
  -- Only players who show this country. Players who keep their country private
  -- never match a country, so the filter can't reveal it.
  country_code text,
  updated_at timestamptz not null default now(),
  constraint discovery_preferences_language_known check (
    language in ('pt', 'en', 'es', 'ja', 'fr', 'de', 'it')
  ),
  -- The same list as public_profiles and src/lib/countries.ts.
  constraint discovery_preferences_country_known check (
    country_code in (
      'AD', 'AE', 'AF', 'AG', 'AI', 'AL', 'AM', 'AO', 'AQ', 'AR', 'AS', 'AT', 'AU', 'AW',
      'AX', 'AZ', 'BA', 'BB', 'BD', 'BE', 'BF', 'BG', 'BH', 'BI', 'BJ', 'BL', 'BM', 'BN',
      'BO', 'BQ', 'BR', 'BS', 'BT', 'BV', 'BW', 'BY', 'BZ', 'CA', 'CC', 'CD', 'CF', 'CG',
      'CH', 'CI', 'CK', 'CL', 'CM', 'CN', 'CO', 'CR', 'CU', 'CV', 'CW', 'CX', 'CY', 'CZ',
      'DE', 'DJ', 'DK', 'DM', 'DO', 'DZ', 'EC', 'EE', 'EG', 'EH', 'ER', 'ES', 'ET', 'FI',
      'FJ', 'FK', 'FM', 'FO', 'FR', 'GA', 'GB', 'GD', 'GE', 'GF', 'GG', 'GH', 'GI', 'GL',
      'GM', 'GN', 'GP', 'GQ', 'GR', 'GS', 'GT', 'GU', 'GW', 'GY', 'HK', 'HM', 'HN', 'HR',
      'HT', 'HU', 'ID', 'IE', 'IL', 'IM', 'IN', 'IO', 'IQ', 'IR', 'IS', 'IT', 'JE', 'JM',
      'JO', 'JP', 'KE', 'KG', 'KH', 'KI', 'KM', 'KN', 'KP', 'KR', 'KW', 'KY', 'KZ', 'LA',
      'LB', 'LC', 'LI', 'LK', 'LR', 'LS', 'LT', 'LU', 'LV', 'LY', 'MA', 'MC', 'MD', 'ME',
      'MF', 'MG', 'MH', 'MK', 'ML', 'MM', 'MN', 'MO', 'MP', 'MQ', 'MR', 'MS', 'MT', 'MU',
      'MV', 'MW', 'MX', 'MY', 'MZ', 'NA', 'NC', 'NE', 'NF', 'NG', 'NI', 'NL', 'NO', 'NP',
      'NR', 'NU', 'NZ', 'OM', 'PA', 'PE', 'PF', 'PG', 'PH', 'PK', 'PL', 'PM', 'PN', 'PR',
      'PS', 'PT', 'PW', 'PY', 'QA', 'RE', 'RO', 'RS', 'RU', 'RW', 'SA', 'SB', 'SC', 'SD',
      'SE', 'SG', 'SH', 'SI', 'SJ', 'SK', 'SL', 'SM', 'SN', 'SO', 'SR', 'SS', 'ST', 'SV',
      'SX', 'SY', 'SZ', 'TC', 'TD', 'TF', 'TG', 'TH', 'TJ', 'TK', 'TL', 'TM', 'TN', 'TO',
      'TR', 'TT', 'TV', 'TW', 'TZ', 'UA', 'UG', 'UM', 'US', 'UY', 'UZ', 'VA', 'VC', 'VE',
      'VG', 'VI', 'VN', 'VU', 'WF', 'WS', 'YE', 'YT', 'ZA', 'ZM', 'ZW'
    )
  )
);

alter table public.discovery_preferences enable row level security;
revoke all on public.discovery_preferences from public, anon, authenticated;


-- Likes and skips ---------------------------------------------------------------

-- Nobody can read this table, so players never learn who liked or skipped them.
create table public.discovery_actions (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  target_id uuid not null references public.profiles (id) on delete cascade,
  action text not null,
  created_at timestamptz not null default now(),
  constraint discovery_actions_pair_key unique (player_id, target_id),
  constraint discovery_actions_action_known check (action in ('like', 'skip')),
  constraint discovery_actions_not_self check (player_id <> target_id)
);

-- For "has the other player already liked me?".
create index discovery_actions_target_idx on public.discovery_actions (target_id, player_id)
  where action = 'like';
create index discovery_actions_created_idx on public.discovery_actions (created_at);

alter table public.discovery_actions enable row level security;
revoke all on public.discovery_actions from public, anon, authenticated;


-- Matches ---------------------------------------------------------------------

-- One row per pair of players, ever. A removed match stays, ended, so the two
-- aren't shown to each other again or matched again by old likes.
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  -- The pair in a fixed order, so the same two players can't have two matches.
  player_one_id uuid not null references public.profiles (id) on delete cascade,
  player_two_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  ended_at timestamptz,
  ended_by uuid references public.profiles (id) on delete set null,
  -- Never shown to players, so nobody learns they were blocked.
  end_reason text,
  -- When each player first saw the match, so the app shows it once, on any device.
  player_one_seen_at timestamptz,
  player_two_seen_at timestamptz,
  constraint matches_pair_key unique (player_one_id, player_two_id),
  constraint matches_pair_in_order check (player_one_id < player_two_id),
  constraint matches_status_known check (status in ('active', 'ended')),
  constraint matches_end_reason_known check (end_reason in ('removed', 'blocked', 'moderation')),
  constraint matches_end_matches_status check (
    (status = 'ended') = (ended_at is not null)
    and (status = 'ended') = (end_reason is not null)
  )
);

create index matches_player_two_idx on public.matches (player_two_id);

-- Players read their matches through get_my_matches(), which shows only what
-- they may see of the other player.
alter table public.matches enable row level security;
revoke all on public.matches from public, anon, authenticated;


-- Blocks ----------------------------------------------------------------------

-- The functions that block and unblock are in add_blocking_and_reports.sql.
-- The table is here because discovery and matching check it.
create table public.player_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references public.profiles (id) on delete cascade,
  blocked_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint player_blocks_pair_key unique (blocker_id, blocked_id),
  constraint player_blocks_not_self check (blocker_id <> blocked_id)
);

create index player_blocks_blocked_idx on public.player_blocks (blocked_id, blocker_id);

-- A blocked player never learns that they were blocked.
alter table public.player_blocks enable row level security;
revoke all on public.player_blocks from public, anon, authenticated;


-- Checks used by the functions below ---------------------------------------------

-- Requests that could change whether two players are matched take turns: liking,
-- removing a match, blocking and unblocking. The second waits until the first has
-- finished, then sees what it did. Without this, a block and a like at the same
-- moment could each miss the other, and leave a match between players who have
-- blocked each other.
create function private.lock_pair(one uuid, other uuid)
returns void
language sql
set search_path = ''
as $$
  select pg_advisory_xact_lock(
    hashtextextended(least(one, other)::text || greatest(one, other)::text, 0)
  );
$$;

-- Either player has blocked the other.
create function private.blocked_between(one uuid, other uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.player_blocks b
    where (b.blocker_id = blocked_between.one and b.blocked_id = blocked_between.other)
       or (b.blocker_id = blocked_between.other and b.blocked_id = blocked_between.one)
  );
$$;

-- May meet players, has chosen to appear in discovery, and has said which
-- languages they talk in.
create function private.can_use_discovery(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.can_meet_players(can_use_discovery.player)
    and exists (
      select 1 from public.public_profiles pp
      where pp.id = can_use_discovery.player
        and pp.discoverable
        and cardinality(pp.languages) > 0
    );
$$;

-- Whether `target` may be shown to, liked or skipped by `viewer`: eligible,
-- available, not blocked either way, and never matched with them before.
create function private.is_discoverable_by(viewer uuid, target uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select is_discoverable_by.viewer <> is_discoverable_by.target
    and private.can_use_discovery(is_discoverable_by.target)
    and exists (
      select 1 from public.public_profiles pp
      where pp.id = is_discoverable_by.target and pp.availability_status = 'available'
    )
    and not private.blocked_between(is_discoverable_by.viewer, is_discoverable_by.target)
    and not exists (
      select 1 from public.matches m
      where m.player_one_id = least(is_discoverable_by.viewer, is_discoverable_by.target)
        and m.player_two_id = greatest(is_discoverable_by.viewer, is_discoverable_by.target)
    );
$$;

-- Notes that the player is using discovery, at most once a minute. Others see
-- only "online", and only if the player shows it.
create function private.touch_activity(player uuid)
returns void
language sql
set search_path = ''
as $$
  update public.public_profiles pp
  set last_active_at = now()
  where pp.id = touch_activity.player
    and (pp.last_active_at is null or pp.last_active_at < now() - interval '1 minute');
$$;

-- Everyone `viewer` may be shown now, with their own filters applied, and only
-- what they may see of each. Skipped players come back after 30 days. Liked
-- players don't come back: a match, or nothing, follows.
create function private.find_candidates(viewer uuid)
returns table (
  id uuid,
  username text,
  avatar_id text,
  availability text,
  online boolean,
  country_code text,
  languages text[],
  shares_language boolean
)
language sql
stable
set search_path = ''
as $$
  with me as (
    select
      coalesce(pp.languages, '{}') as languages,
      dp.language as wanted_language,
      dp.country_code as wanted_country
    from public.public_profiles pp
    left join public.discovery_preferences dp on dp.id = pp.id
    where pp.id = find_candidates.viewer
  )
  select
    p.id,
    p.username,
    p.avatar_id,
    pp.availability_status,
    pp.show_online and coalesce(pp.last_active_at > now() - interval '5 minutes', false),
    case when pp.show_country then pp.country_code end,
    pp.languages,
    pp.languages && me.languages
  from me
  join public.public_profiles pp on pp.discoverable and pp.availability_status = 'available'
  join public.profiles p on p.id = pp.id
  where pp.id <> find_candidates.viewer
    and cardinality(pp.languages) > 0
    and (me.wanted_language is null or me.wanted_language = any (pp.languages))
    and (me.wanted_country is null or (pp.show_country and pp.country_code = me.wanted_country))
    and private.in_good_standing(pp.id)
    and private.is_verified_adult(pp.id)
    and not private.blocked_between(find_candidates.viewer, pp.id)
    and not exists (
      select 1 from public.matches m
      where m.player_one_id = least(find_candidates.viewer, pp.id)
        and m.player_two_id = greatest(find_candidates.viewer, pp.id)
    )
    and not exists (
      select 1 from public.discovery_actions a
      where a.player_id = find_candidates.viewer
        and a.target_id = pp.id
        and (a.action = 'like' or a.created_at > now() - interval '30 days')
    );
$$;

revoke execute on function
  private.lock_pair(uuid, uuid),
  private.blocked_between(uuid, uuid),
  private.can_use_discovery(uuid),
  private.is_discoverable_by(uuid, uuid),
  private.touch_activity(uuid),
  private.find_candidates(uuid)
from public;


-- Functions players can call ---------------------------------------------------
--
-- Like the others, they run with the owner's rights because players have none of
-- their own, take the player from auth.uid(), and raise short codes that the app
-- turns into messages.

-- What the player has chosen, and whether they can use discovery now:
--
--   profile_incomplete  no username or avatar yet
--   closed              discovery is switched off for everyone
--   restricted          suspended or banned
--   unverified          no age check has been passed
--   not_opted_in        hasn't chosen to appear, or to say which languages they talk in
--   ready               can use discovery
create function public.get_discovery_status()
returns table (
  status text,
  discoverable boolean,
  languages text[],
  show_online boolean,
  filter_language text,
  filter_country text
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

  return query
    select
      case
        when not private.has_finished_profile(me) then 'profile_incomplete'
        when not private.discovery_is_open() then 'closed'
        when not private.in_good_standing(me) then 'restricted'
        when not private.is_verified_adult(me) then 'unverified'
        when not (pp.discoverable and cardinality(pp.languages) > 0) then 'not_opted_in'
        else 'ready'
      end,
      pp.discoverable,
      pp.languages,
      pp.show_online,
      dp.language,
      dp.country_code
    from public.public_profiles pp
    left join public.discovery_preferences dp on dp.id = pp.id
    where pp.id = me;

  if not found then
    raise exception 'profile_not_found';
  end if;
end;
$$;

-- Changes the player's own discovery settings. `changes` holds only the ones to
-- change, any of:
--
--   discoverable     true or false
--   languages        a list of language codes; repeats are removed
--   show_online      true or false
--   filter_language  a language code, or null for any
--   filter_country   a country code, or null for anywhere
--
-- Appearing in discovery needs at least one language. Returns the same as
-- get_discovery_status().
create function public.update_discovery_settings(changes jsonb)
returns table (
  status text,
  discoverable boolean,
  languages text[],
  show_online boolean,
  filter_language text,
  filter_country text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  new_languages text[];
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  if jsonb_typeof(changes) is distinct from 'object' then
    raise exception 'invalid_settings';
  end if;
  if exists (
      select 1 from jsonb_object_keys(changes) as setting
      where setting not in (
        'discoverable', 'languages', 'show_online', 'filter_language', 'filter_country'
      )
    )
    or jsonb_typeof(changes -> 'discoverable') <> 'boolean'
    or jsonb_typeof(changes -> 'show_online') <> 'boolean'
    or jsonb_typeof(changes -> 'languages') <> 'array'
    or jsonb_typeof(changes -> 'filter_language') not in ('string', 'null')
    or jsonb_typeof(changes -> 'filter_country') not in ('string', 'null')
    or (
      changes ? 'languages'
      and (
        jsonb_array_length(changes -> 'languages') > 7
        or exists (
          select 1 from jsonb_array_elements(changes -> 'languages') as language
          where jsonb_typeof(language) <> 'string'
        )
      )
    )
  then
    raise exception 'invalid_settings';
  end if;

  perform private.take_allowance(me, 'settings');

  if changes ? 'languages' then
    select coalesce(array_agg(distinct language order by language), '{}')
    into new_languages
    from jsonb_array_elements_text(changes -> 'languages') as language;
  end if;

  begin
    update public.public_profiles pp
    set discoverable = case
          when changes ? 'discoverable' then (changes ->> 'discoverable')::boolean
          else pp.discoverable
        end,
        languages = case when changes ? 'languages' then new_languages else pp.languages end,
        show_online = case
          when changes ? 'show_online' then (changes ->> 'show_online')::boolean
          else pp.show_online
        end,
        updated_at = now()
    where pp.id = me
    returning pp.languages into new_languages;

    if not found then
      raise exception 'profile_not_found';
    end if;

    if changes ? 'filter_language' or changes ? 'filter_country' then
      insert into public.discovery_preferences as dp (id, language, country_code)
      values (me, changes ->> 'filter_language', changes ->> 'filter_country')
      on conflict (id) do update
      set language = case
            when changes ? 'filter_language' then excluded.language else dp.language
          end,
          country_code = case
            when changes ? 'filter_country' then excluded.country_code else dp.country_code
          end,
          updated_at = now();
    end if;
  exception when check_violation then
    raise exception 'invalid_settings';
  end;

  -- Appearing without a language would mean nobody could find a way to talk.
  if exists (
    select 1 from public.public_profiles pp
    where pp.id = me and pp.discoverable and cardinality(pp.languages) = 0
  ) then
    raise exception 'languages_needed';
  end if;

  return query select * from public.get_discovery_status();
end;
$$;

-- The next cards to show, at most 20 at a time. `exclude_ids` lists the cards the app
-- already has, so it can ask for more without getting the same ones; at most 100.
-- Players who share one of the asker's languages come first. Within that, the
-- order is mixed differently for each player and each day.
create function public.get_discovery_candidates(page_size integer default 10, exclude_ids uuid[] default '{}')
returns table (
  id uuid,
  username text,
  avatar_id text,
  availability text,
  online boolean,
  country_code text,
  languages text[],
  shares_language boolean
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
  if page_size is null or page_size not between 1 and 20
    or exclude_ids is null or cardinality(exclude_ids) > 100
  then
    raise exception 'invalid_request';
  end if;
  if not private.can_use_discovery(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'browse');
  perform private.touch_activity(me);

  return query
    select c.*
    from private.find_candidates(me) c
    where not (c.id = any (exclude_ids))
    order by c.shares_language desc, md5(c.id::text || me::text || current_date::text), c.id
    limit page_size;
end;
$$;

-- One eligible player, picked at random, for someone with nobody to invite. It
-- only shows a card: liking still has to be mutual.
create function public.get_random_candidate()
returns table (
  id uuid,
  username text,
  avatar_id text,
  availability text,
  online boolean,
  country_code text,
  languages text[],
  shares_language boolean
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
  if not private.can_use_discovery(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'browse');
  perform private.touch_activity(me);

  return query
    select c.*
    from private.find_candidates(me) c
    order by c.shares_language desc, random()
    limit 1;
end;
$$;

-- Likes a player. If they've already liked the asker, makes the match, once,
-- and returns it:
--
--   outcome 'liked'    waiting for the other player
--   outcome 'matched'  both like each other; match_id is the match
--
-- Liking again, for example when a reply was lost, changes nothing and returns
-- the same answer.
create function public.like_player(target uuid)
returns table (outcome text, match_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  existing public.matches;
  new_match_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if target is null then
    raise exception 'player_unavailable';
  end if;
  if target = me then
    raise exception 'own_profile';
  end if;
  if not private.can_use_discovery(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'swipe');
  perform private.take_allowance(me, 'like');

  -- Two players liking each other at the same moment take turns here, so the
  -- second one always sees the first one's like, and exactly one match is made.
  perform private.lock_pair(me, target);

  select m.* into existing
  from public.matches m
  where m.player_one_id = least(me, target) and m.player_two_id = greatest(me, target);

  -- An existing match is shown only as get_my_matches() would: not once it has
  -- ended, either player has blocked the other, or the other can't meet
  -- players any more, such as while suspended.
  if found then
    if existing.status = 'active'
      and not private.blocked_between(me, target)
      and private.can_meet_players(target)
    then
      return query select 'matched', existing.id;
      return;
    end if;
    raise exception 'player_unavailable';
  end if;

  if not private.is_discoverable_by(me, target) then
    raise exception 'player_unavailable';
  end if;

  perform private.touch_activity(me);

  insert into public.discovery_actions as a (player_id, target_id, action)
  values (me, target, 'like')
  on conflict (player_id, target_id) do update
  set action = 'like', created_at = now()
  where a.action = 'skip';

  if not exists (
    select 1 from public.discovery_actions a
    where a.player_id = target and a.target_id = me and a.action = 'like'
  ) then
    return query select 'liked', null::uuid;
    return;
  end if;

  insert into public.matches (player_one_id, player_two_id)
  values (least(me, target), greatest(me, target))
  returning id into new_match_id;

  return query select 'matched', new_match_id;
end;
$$;

-- Skips a player, so they're not shown again for 30 days.
create function public.skip_player(target uuid)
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
  if target is null then
    raise exception 'player_unavailable';
  end if;
  if target = me then
    raise exception 'own_profile';
  end if;
  if not private.can_use_discovery(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'swipe');

  if not private.is_discoverable_by(me, target) then
    raise exception 'player_unavailable';
  end if;

  perform private.touch_activity(me);

  -- A like stays a like.
  insert into public.discovery_actions as a (player_id, target_id, action)
  values (me, target, 'skip')
  on conflict (player_id, target_id) do update
  set created_at = now()
  where a.action = 'skip';
end;
$$;

-- The player's current matches, newest first, with what they may see of each
-- other player. Matches with someone who can't meet players any more, such as
-- a suspended player, aren't shown.
create function public.get_my_matches()
returns table (
  match_id uuid,
  player_id uuid,
  username text,
  avatar_id text,
  availability text,
  online boolean,
  country_code text,
  created_at timestamptz,
  is_new boolean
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

  perform private.take_allowance(me, 'browse');
  perform private.touch_activity(me);

  return query
    select
      m.id,
      p.id,
      p.username,
      p.avatar_id,
      -- "Hidden" means they don't want to be found, so it isn't shown as such.
      case when pp.availability_status = 'hidden' then null else pp.availability_status end,
      pp.show_online and coalesce(pp.last_active_at > now() - interval '5 minutes', false),
      case when pp.show_country then pp.country_code end,
      m.created_at,
      case when m.player_one_id = me then m.player_one_seen_at else m.player_two_seen_at end is null
    from public.matches m
    join public.profiles p
      on p.id = case when m.player_one_id = me then m.player_two_id else m.player_one_id end
    join public.public_profiles pp on pp.id = p.id
    where me in (m.player_one_id, m.player_two_id)
      and m.status = 'active'
      and private.can_meet_players(p.id)
      and not private.blocked_between(me, p.id)
    order by m.created_at desc
    limit 200;
end;
$$;

-- Notes that the player has seen a match, so it isn't announced again.
create function public.mark_match_seen(match_id uuid)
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

  update public.matches m
  set player_one_seen_at = case
        when m.player_one_id = me then coalesce(m.player_one_seen_at, now())
        else m.player_one_seen_at
      end,
      player_two_seen_at = case
        when m.player_two_id = me then coalesce(m.player_two_seen_at, now())
        else m.player_two_seen_at
      end
  where m.id = mark_match_seen.match_id and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;
end;
$$;

-- Ends a match, for both players. They aren't shown to each other again, and
-- old likes can't match them again. Removing it twice is fine. Another
-- player's match is reported as missing, so ids can't be tested.
create function public.remove_match(match_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  other uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;

  select case when m.player_one_id = me then m.player_two_id else m.player_one_id end
  into other
  from public.matches m
  where m.id = remove_match.match_id and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;

  perform private.take_allowance(me, 'safety');
  -- Waits for a like or a block between the two that's under way.
  perform private.lock_pair(me, other);

  update public.matches m
  set status = 'ended', ended_at = now(), ended_by = me, end_reason = 'removed'
  where m.id = remove_match.match_id and m.status = 'active';
end;
$$;

revoke execute on function
  public.get_discovery_status(),
  public.update_discovery_settings(jsonb),
  public.get_discovery_candidates(integer, uuid[]),
  public.get_random_candidate(),
  public.like_player(uuid),
  public.skip_player(uuid),
  public.get_my_matches(),
  public.mark_match_seen(uuid),
  public.remove_match(uuid)
from public, anon, authenticated;

grant execute on function
  public.get_discovery_status(),
  public.update_discovery_settings(jsonb),
  public.get_discovery_candidates(integer, uuid[]),
  public.get_random_candidate(),
  public.like_player(uuid),
  public.skip_player(uuid),
  public.get_my_matches(),
  public.mark_match_seen(uuid),
  public.remove_match(uuid)
to authenticated;


-- Live updates ------------------------------------------------------------------

-- On each player's private channel, 'player:<id>', which only they can join
-- (send_live_updates_privately.sql). The message is empty and its event is
-- 'matches': the app reads its matches again through get_my_matches(), which
-- decides what it may see. Nothing about likes or reports is ever sent.

-- A match is made, ended or deleted with an account: both players are told.
-- When a player has only seen it, just they are, for their other devices: the
-- other player isn't told when it was seen.
create function private.announce_match()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed public.matches;
begin
  if tg_op = 'DELETE' then
    changed := old;
  else
    changed := new;
  end if;

  if tg_op = 'UPDATE' and old.status = new.status then
    if old.player_one_seen_at is distinct from new.player_one_seen_at then
      perform realtime.send('{}'::jsonb, 'matches', 'player:' || new.player_one_id::text, true);
    end if;
    if old.player_two_seen_at is distinct from new.player_two_seen_at then
      perform realtime.send('{}'::jsonb, 'matches', 'player:' || new.player_two_id::text, true);
    end if;
    return null;
  end if;

  perform realtime.send('{}'::jsonb, 'matches', 'player:' || changed.player_one_id::text, true);
  perform realtime.send('{}'::jsonb, 'matches', 'player:' || changed.player_two_id::text, true);
  return null;
end;
$$;

-- Something a match partner may see has changed, such as their availability.
create function private.announce_partner_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  partner uuid;
begin
  -- Not while they're suspended or banned: their partners can't see them.
  if private.is_restricted(new.id) then
    return null;
  end if;

  for partner in
    select case when m.player_one_id = new.id then m.player_two_id else m.player_one_id end
    from public.matches m
    where m.status = 'active' and new.id in (m.player_one_id, m.player_two_id)
  loop
    perform realtime.send('{}'::jsonb, 'matches', 'player:' || partner::text, true);
  end loop;
  return null;
end;
$$;

revoke execute on function private.announce_match(), private.announce_partner_change() from public;

create trigger announce_match
  after insert or update or delete on public.matches
  for each row execute function private.announce_match();

create trigger announce_partner_change
  after update of availability_status, show_country, country_code, show_online
  on public.public_profiles
  for each row
  when (
    old.availability_status is distinct from new.availability_status
    or old.show_country is distinct from new.show_country
    or old.country_code is distinct from new.country_code
    or old.show_online is distinct from new.show_online
  )
  execute function private.announce_partner_change();
