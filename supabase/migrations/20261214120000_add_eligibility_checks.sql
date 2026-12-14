-- Who may use discovery and matching. Only the server decides.
--
-- Meeting new people needs three things, all checked by the database on every
-- request, never by the app:
--
--   1. Discovery is switched on for the whole project. It starts switched off,
--      and stays off until age verification works (see
--      docs/milestone-2/step-3/security-and-privacy.md).
--   2. The player is a verified adult: a trusted service has recorded that they
--      passed an age check. The date of birth typed at sign-up doesn't count,
--      and nor does a CPF number. Players can't write these records.
--   3. The player is in good standing: their profile is finished, and no
--      suspension or ban is in force.
--
-- A suspension or ban also keeps the player out of games with other players:
-- see restrict_suspended_players.sql.
--
-- Nothing here changes an existing table, row or rule.
--
-- To undo this:
--   drop function private.can_meet_players(uuid), private.in_good_standing(uuid),
--     private.is_restricted(uuid), private.is_verified_adult(uuid),
--     private.discovery_is_open(), private.take_allowance(uuid, text);
--   drop table private.request_counts, public.moderation_actions,
--     public.age_verifications, private.feature_switches;


-- The switch ------------------------------------------------------------------

-- Project-wide switches, changed only by the project's owner in the SQL editor.
-- The private schema isn't part of the API.
create table private.feature_switches (
  name text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  constraint feature_switches_name_known check (name in ('discovery'))
);

alter table private.feature_switches enable row level security;
revoke all on private.feature_switches from public, anon, authenticated, service_role;

-- Off. Turning it on is a decision for the project's owner, once age verification
-- and moderation are working.
insert into private.feature_switches (name, enabled) values ('discovery', false);

create function private.discovery_is_open()
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (select s.enabled from private.feature_switches s where s.name = 'discovery'),
    false
  );
$$;


-- Age verification records ----------------------------------------------------

-- The outcome of an age check by an outside provider, written only by the
-- trusted service that receives the provider's signed result (an Edge Function
-- with the secret key, still to be built). No images, documents, CPF numbers,
-- names or dates of birth are ever stored here.
--
-- A row is never changed. An expiry or a revocation is a new row.
create table public.age_verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  provider text not null,
  -- The provider's own id for the check, so the same result can't be recorded twice.
  provider_reference text not null,
  method text not null,
  outcome text not null,
  assurance text not null default 'basic',
  checked_at timestamptz not null default now(),
  -- Empty means it doesn't expire.
  valid_until timestamptz,
  created_at timestamptz not null default now(),
  constraint age_verifications_reference_key unique (provider, provider_reference, outcome),
  constraint age_verifications_provider_length check (char_length(provider) between 1 and 50),
  constraint age_verifications_reference_length check (
    char_length(provider_reference) between 1 and 200
  ),
  constraint age_verifications_method_known check (
    method in (
      'facial_estimation', 'document_liveness', 'government_database', 'platform_signal',
      'card_check'
    )
  ),
  constraint age_verifications_outcome_known check (
    outcome in ('pending', 'passed', 'failed', 'needs_review', 'expired', 'revoked')
  ),
  constraint age_verifications_assurance_known check (assurance in ('basic', 'high')),
  constraint age_verifications_valid_after_check check (
    valid_until is null or valid_until > checked_at
  )
);

create index age_verifications_user_idx on public.age_verifications (user_id, checked_at desc);

-- Players can't read or write it. They see their own standing through
-- get_discovery_status(). The trusted service writes with the secret key.
alter table public.age_verifications enable row level security;
revoke all on public.age_verifications from public, anon, authenticated, service_role;
grant select, insert on public.age_verifications to service_role;

-- A passed check that hasn't expired, and hasn't been followed by an expiry or a
-- revocation. A failed attempt after a pass doesn't undo it: being an adult
-- doesn't wear off.
create function private.is_verified_adult(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (
      select v.outcome = 'passed' and (v.valid_until is null or v.valid_until > now())
      from public.age_verifications v
      where v.user_id = is_verified_adult.player
        and v.outcome in ('passed', 'expired', 'revoked')
      order by v.checked_at desc, v.created_at desc
      limit 1
    ),
    false
  );
$$;


-- Moderation ------------------------------------------------------------------

-- Suspensions and bans, written by moderators (see the moderation workflow in
-- docs/milestone-2/step-3/security-and-privacy.md). A player who is suspended
-- or banned disappears from discovery and matches, can't like anyone, and can't
-- play with anyone (restrict_suspended_players.sql).
create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  action text not null,
  reason text not null,
  -- The report that led to it, if any.
  report_id uuid,
  -- Now, or earlier. Never later: restrict_suspended_players.sql refuses that.
  starts_at timestamptz not null default now(),
  -- Empty means until it's lifted.
  ends_at timestamptz,
  lifted_at timestamptz,
  -- Which moderator, for the record. Never shown to players.
  created_by text not null,
  created_at timestamptz not null default now(),
  constraint moderation_actions_action_known check (action in ('suspend', 'ban')),
  constraint moderation_actions_reason_length check (char_length(reason) between 1 and 500),
  constraint moderation_actions_created_by_length check (char_length(created_by) between 1 and 100),
  constraint moderation_actions_ends_after_start check (ends_at is null or ends_at > starts_at)
);

create index moderation_actions_user_idx on public.moderation_actions (user_id);

alter table public.moderation_actions enable row level security;
revoke all on public.moderation_actions from public, anon, authenticated, service_role;
grant select, insert, update on public.moderation_actions to service_role;

-- A suspension or ban is in force: it has started, hasn't ended, and hasn't
-- been lifted.
--
-- By the clock, not by now(), which is when the calling transaction began. A
-- call that had to wait while a suspension was being recorded (see
-- restrict_suspended_players.sql) began before it, but must still count it.
-- That's also why this is volatile.
create function private.is_restricted(player uuid)
returns boolean
language sql
volatile
set search_path = ''
as $$
  select exists (
    select 1 from public.moderation_actions m
    where m.user_id = is_restricted.player
      and m.lifted_at is null
      and m.starts_at <= clock_timestamp()
      and (m.ends_at is null or m.ends_at > clock_timestamp())
  );
$$;

-- A finished profile, and no suspension or ban in force.
create function private.in_good_standing(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.has_finished_profile(in_good_standing.player)
    and not private.is_restricted(in_good_standing.player);
$$;

-- Everything needed to meet other players, whether or not they've chosen to
-- appear in discovery themselves.
create function private.can_meet_players(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.discovery_is_open()
    and private.in_good_standing(can_meet_players.player)
    and private.is_verified_adult(can_meet_players.player);
$$;


-- Limits ----------------------------------------------------------------------

-- How many requests of each kind a player has made this minute and today. One
-- row per player and kind, so it never grows. Like game_action_counts, which
-- the game keeps using.
create table private.request_counts (
  player_id uuid not null references auth.users (id) on delete cascade,
  kind text not null,
  minute timestamptz not null,
  this_minute integer not null,
  day date not null,
  today integer not null,
  primary key (player_id, kind)
);

alter table private.request_counts enable row level security;
revoke all on private.request_counts from public, anon, authenticated, service_role;

-- Counts a request, or stops it if the player has made too many of that kind.
-- A request that's stopped isn't counted, because nothing it did is kept.
--
--   browse    reading discovery or matches
--   swipe     liking or skipping
--   like      liking
--   safety    blocking, unblocking or removing a match
--   report    reporting a player
--   settings  changing discovery settings
create function private.take_allowance(player uuid, kind text)
returns void
language plpgsql
set search_path = ''
as $$
declare
  current_minute timestamptz := date_trunc('minute', clock_timestamp());
  current_day date := (clock_timestamp() at time zone 'utc')::date;
  minute_limit integer;
  day_limit integer;
  counts private.request_counts;
begin
  select limits.per_minute, limits.per_day into minute_limit, day_limit
  from (values
    ('browse', 60, 2000),
    ('swipe', 60, 1000),
    ('like', 30, 200),
    ('safety', 20, 200),
    ('report', 3, 10),
    ('settings', 30, 500)
  ) as limits (name, per_minute, per_day)
  where limits.name = take_allowance.kind;

  if not found then
    raise exception 'unknown allowance %', take_allowance.kind;
  end if;

  insert into private.request_counts as c (player_id, kind, minute, this_minute, day, today)
  values (take_allowance.player, take_allowance.kind, current_minute, 1, current_day, 1)
  on conflict on constraint request_counts_pkey do update
  -- A request that had to wait may be from the minute before, so never go back.
  set minute = greatest(c.minute, excluded.minute),
      this_minute = case when excluded.minute > c.minute then 1 else c.this_minute + 1 end,
      day = greatest(c.day, excluded.day),
      today = case when excluded.day > c.day then 1 else c.today + 1 end
  returning c.* into counts;

  if counts.this_minute > minute_limit or counts.today > day_limit then
    raise exception using message = case
      when take_allowance.kind = 'report' then 'too_many_reports'
      else 'too_many_requests'
    end;
  end if;
end;
$$;

revoke execute on function
  private.discovery_is_open(),
  private.is_verified_adult(uuid),
  private.is_restricted(uuid),
  private.in_good_standing(uuid),
  private.can_meet_players(uuid),
  private.take_allowance(uuid, text)
from public;
