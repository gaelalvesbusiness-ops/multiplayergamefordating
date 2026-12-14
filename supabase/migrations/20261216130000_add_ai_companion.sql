-- The AI companion: something to do when there's nobody to meet, clearly an AI and never a player.
--
-- Players write to the companion in their own words, only here: conversations between players stay
-- predefined (add_message_catalog.sql). The companion's replies come from an AI provider, called by
-- the Edge Function 'ai-companion' (supabase/functions), never by the app. That function checks who
-- is asking, screens what they wrote, and uses the functions marked "For the Edge Function" below,
-- which only the secret key can run:
--
--   ai_begin_turn    checks everything, counts the request, reserves its cost, and stores what the
--                    player wrote, all at once; or returns the reply already stored for it
--   ai_finish_turn   stores the reply that passed the safety checks (or that it was withheld), and
--                    puts the real cost in place of the reservation
--   ai_fail_turn     records that the provider failed, timed out, or that what the player wrote
--                    was unsafe, and settles the cost
--   ai_record_blocked  counts a message stopped before reaching anyone, without storing it
--
-- Players read and manage their own conversations with the functions marked "Players". Reading,
-- ending and deleting always work, whatever else is switched off, as do reports: they're the
-- player's own data and their own safety.
--
-- Who can talk to the companion: the switch 'ai_companion' is on, and the player is a verified
-- adult in good standing (the same as for meeting players, without discovery having to be on).
-- Replies come from an outside provider only while the switch 'ai_provider' is on too, and from the
-- test provider ('mock') only where ai_settings.allow_mock_replies is true, which it never is on
-- the live project. All three are off.
--
-- Consent: nothing a player writes is sent to a provider until they've agreed to the notice that
-- names it (give_ai_consent), for the provider set up in ai_settings.provider and the notice
-- version in ai_settings.consent_version. A new provider or notice version asks everyone again.
-- They can withdraw at any time (withdraw_ai_consent). ai_begin_turn and ai_record_blocked refuse
-- without it, and a withdrawal waits for a message being counted at that moment, so each message is
-- either sent with consent or refused. Consent to the test provider never counts for a real one.
--
-- Costs and limits are in private.ai_settings, which only the project's owner can change, in the
-- SQL editor. Every request is checked and counted in the transaction that reserves its cost, so
-- requests made at the same moment can't get past a limit together:
--
--   per player   a few a minute, more a day, one at a time, each message and reply of bounded length
--   whole app    a number at a time, and a daily and a monthly spending cap: a request is refused
--                unless its reservation fits under both, with everything spent and reserved
--
-- A request that doesn't finish in time (stale_after_seconds) is counted as interrupted, and its
-- whole reservation as spent, since the provider may have charged for it.
--
-- Lock order, so that two requests never wait for each other: the player's profile, their consent
-- (shared), their request count, the conversation, the request, then ai_settings (one row, held
-- briefly by every request and reply, which makes the spending checks happen one at a time).
-- Deleting an account takes the profile first, withdrawing consent the profile then the consent,
-- and deleting a conversation the conversation first.
--
-- To undo this: drop the functions in the public schema created below whose names start with ai_,
-- and get_ai_companion_status, give_ai_consent, withdraw_ai_consent, get_ai_conversations,
-- get_ai_messages, end_ai_conversation, delete_ai_conversation, delete_ai_history and
-- report_ai_message; restore get_feature_availability() from add_tic_tac_toe.sql; drop the private
-- functions can_use_ai_companion, ai_companion_ready, ai_consent_state, require_ai_consent,
-- take_ai_allowance and expire_ai_requests; drop the tables ai_message_reports,
-- private.ai_requests, ai_messages, ai_conversations, private.ai_usage_counts, private.ai_spend,
-- private.ai_consents and private.ai_settings; delete the switches 'ai_companion' and
-- 'ai_provider' and put back feature_switches_name_known as in add_tic_tac_toe.sql.
-- Conversations with the companion, their reports, consents and the usage records are lost.


-- Switches --------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in ('discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider')
  );

-- Off. Turning on the companion, and paying for an outside provider, are decisions for the
-- project's owner.
insert into private.feature_switches (name, enabled) values ('ai_companion', false), ('ai_provider', false);


-- Settings ----------------------------------------------------------------------------

-- One row. Money is in millionths of a US dollar.
create table private.ai_settings (
  id boolean primary key default true,
  per_minute integer not null default 6,
  per_day integer not null default 50,
  in_flight_per_player integer not null default 1,
  in_flight_total integer not null default 25,
  max_input_chars integer not null default 500,
  max_reply_chars integer not null default 1500,
  max_reply_tokens integer not null default 350,
  context_messages integer not null default 12,
  context_chars integer not null default 6000,
  max_messages_per_conversation integer not null default 200,
  max_conversations integer not null default 20,
  max_attempts integer not null default 3,
  daily_budget_microusd bigint not null default 2000000,
  monthly_budget_microusd bigint not null default 30000000,
  min_reservation_microusd bigint not null default 1000,
  max_cost_per_turn_microusd bigint not null default 100000,
  stale_after_seconds integer not null default 90,
  -- Only where the test provider may be used: never on the live project.
  allow_mock_replies boolean not null default false,
  -- The provider the Edge Function is set up with, which players are told about and agree to:
  -- 'none' until one is chosen. The Edge Function's own setting must match it.
  provider text not null default 'none',
  -- The version of the consent notice players agree to (the app's texts carry the same one).
  -- Changing it, or the provider, asks every player to agree again.
  consent_version text not null default '2026-12-14-draft',
  updated_at timestamptz not null default now(),
  constraint ai_settings_one_row check (id),
  constraint ai_settings_limits_positive check (
    per_minute > 0 and per_day > 0 and in_flight_per_player > 0 and in_flight_total > 0
    and max_input_chars between 1 and 2000 and max_reply_chars between 1 and 4000
    and max_reply_tokens between 16 and 4000 and context_messages between 0 and 50
    and context_chars between 0 and 50000 and max_messages_per_conversation > 1
    and max_conversations > 0 and max_attempts between 1 and 5
    and daily_budget_microusd >= 0 and monthly_budget_microusd >= 0
    and min_reservation_microusd > 0 and max_cost_per_turn_microusd >= min_reservation_microusd
    and stale_after_seconds between 10 and 3600
  ),
  constraint ai_settings_provider check (provider in ('none', 'mock', 'anthropic')),
  constraint ai_settings_consent_version check (consent_version ~ '^[A-Za-z0-9._-]{1,40}$')
);

insert into private.ai_settings default values;

alter table private.ai_settings enable row level security;
revoke all on private.ai_settings from public, anon, authenticated, service_role;


-- Tables ------------------------------------------------------------------------------

-- A conversation with the companion. Each player has at most one open at a time.
create table public.ai_conversations (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'open',
  message_count integer not null default 0,
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now(),
  ended_at timestamptz,
  constraint ai_conversations_status_known check (status in ('open', 'ended')),
  constraint ai_conversations_ended_matches_status check ((status = 'ended') = (ended_at is not null)),
  constraint ai_conversations_count_valid check (message_count >= 0)
);

create unique index ai_conversations_one_open on public.ai_conversations (player_id)
  where status = 'open';
create index ai_conversations_player_idx on public.ai_conversations (player_id, last_message_at desc);
create index ai_conversations_last_idx on public.ai_conversations (last_message_at);

-- What the player wrote, and the companion's replies. A message belongs to its conversation, and
-- so to its player. Each request has at most one of each.
--
-- A player's message is 'pending' while its reply is being written, then 'answered'; 'failed' if
-- the provider failed (it can be sent again); 'blocked' if it was unsafe, when its text is
-- removed. A reply is 'shown', or 'withheld' if it failed the safety checks, when it has no text.
create table public.ai_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.ai_conversations (id) on delete cascade,
  request_id uuid not null,
  role text not null,
  body text not null,
  status text not null,
  -- The app's language when it was sent; the reply is written in it.
  language text not null,
  -- A reply from the test provider, which the app labels as such.
  is_mock boolean not null default false,
  created_at timestamptz not null default clock_timestamp(),
  updated_at timestamptz not null default clock_timestamp(),
  constraint ai_messages_one_per_role unique (request_id, role),
  constraint ai_messages_role_known check (role in ('player', 'companion')),
  constraint ai_messages_status_known check (
    (role = 'player' and status in ('pending', 'answered', 'failed', 'blocked'))
    or (role = 'companion' and status in ('shown', 'withheld'))
  ),
  constraint ai_messages_language_known check (language in ('pt-BR', 'en', 'es')),
  constraint ai_messages_body_length check (char_length(body) <= 4000),
  constraint ai_messages_no_text_when_hidden check (
    status not in ('blocked', 'withheld') or body = ''
  ),
  constraint ai_messages_mock_only_replies check (not is_mock or role = 'companion')
);

create index ai_messages_history_idx on public.ai_messages (conversation_id, created_at, id);

-- A request to the companion: one per message the player sends, chosen by the app, so sending
-- again after a lost reply doesn't call the provider twice. Usage and cost, never any text. Kept
-- for a while after the conversation is deleted, for the spending checks.
create table private.ai_requests (
  id uuid primary key,
  player_id uuid not null references public.profiles (id) on delete cascade,
  conversation_id uuid references public.ai_conversations (id) on delete set null,
  message_id uuid references public.ai_messages (id) on delete set null,
  status text not null default 'reserved',
  failure_reason text,
  provider text not null,
  model text,
  attempt integer not null default 1,
  reserved_microusd bigint not null default 0,
  cost_microusd bigint not null default 0,
  input_tokens integer not null default 0,
  output_tokens integer not null default 0,
  -- The day its cost counts on.
  spend_day date not null,
  created_at timestamptz not null default now(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  constraint ai_requests_status_known check (
    status in ('reserved', 'completed', 'failed', 'interrupted', 'blocked')
  ),
  constraint ai_requests_finished_matches_status check (
    (status = 'reserved') = (finished_at is null)
  ),
  constraint ai_requests_amounts_valid check (
    attempt between 1 and 5 and reserved_microusd >= 0 and cost_microusd >= 0
    and input_tokens >= 0 and output_tokens >= 0
  )
);

create index ai_requests_reserved_idx on private.ai_requests (started_at) where status = 'reserved';
create index ai_requests_player_idx on private.ai_requests (player_id, created_at);
create index ai_requests_conversation_idx on private.ai_requests (conversation_id);
create index ai_requests_message_idx on private.ai_requests (message_id);
create index ai_requests_created_idx on private.ai_requests (created_at);

-- How many requests each player has made this minute and today. One row per player.
create table private.ai_usage_counts (
  player_id uuid primary key references public.profiles (id) on delete cascade,
  minute timestamptz not null,
  this_minute integer not null,
  day date not null,
  today integer not null
);

-- A player's consent to sending their messages to a provider: for one version of the notice and
-- one provider, so a new notice or another provider needs a new consent. The record of what they
-- agreed to, when and in which language, kept while the account exists. Never changed but to note
-- a withdrawal: agreeing again after withdrawing adds a row, so each period a player's messages
-- were sent with their consent stays on record, from agreed_at until withdrawn_at. At most one
-- stands at a time for a notice and a provider. Consent to the test provider ('mock') is test
-- consent: it never counts for a real provider.
create table private.ai_consents (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  notice_version text not null,
  provider text not null,
  language text not null,
  agreed_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  constraint ai_consents_provider_known check (provider in ('mock', 'anthropic')),
  constraint ai_consents_language_known check (language in ('pt-BR', 'en', 'es')),
  constraint ai_consents_version_format check (notice_version ~ '^[A-Za-z0-9._-]{1,40}$'),
  constraint ai_consents_withdrawn_after check (withdrawn_at is null or withdrawn_at >= agreed_at)
);
-- One standing consent per notice and provider: agreeing twice at once records it once.
create unique index ai_consents_one_standing on private.ai_consents (player_id, notice_version, provider)
  where withdrawn_at is null;
create index ai_consents_player_idx on private.ai_consents (player_id, agreed_at);

-- What the whole app has spent each day, without saying on whom.
create table private.ai_spend (
  day date primary key,
  spent_microusd bigint not null default 0,
  requests integer not null default 0,
  input_tokens bigint not null default 0,
  output_tokens bigint not null default 0
);

-- A player's report about a reply, for moderators. It keeps the reply's text, so it can be looked
-- into after the conversation is deleted, and nothing the player wrote.
create table public.ai_message_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  message_id uuid references public.ai_messages (id) on delete set null,
  reason text not null,
  details text,
  reply_text text not null,
  status text not null default 'open',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint ai_message_reports_once unique (reporter_id, message_id),
  constraint ai_message_reports_reason_known check (
    reason in ('unsafe', 'inappropriate', 'inaccurate', 'other')
  ),
  constraint ai_message_reports_details_length check (char_length(details) <= 1000),
  constraint ai_message_reports_status_known check (
    status in ('open', 'reviewing', 'actioned', 'dismissed')
  )
);

create index ai_message_reports_reporter_idx on public.ai_message_reports (reporter_id);
create index ai_message_reports_message_idx on public.ai_message_reports (message_id);
create index ai_message_reports_open_idx on public.ai_message_reports (created_at)
  where status in ('open', 'reviewing');

-- Players have no rights at all: everything goes through the functions below. Moderators can read
-- reports with the secret key.
alter table public.ai_conversations enable row level security;
alter table public.ai_messages enable row level security;
alter table public.ai_message_reports enable row level security;
alter table private.ai_requests enable row level security;
alter table private.ai_usage_counts enable row level security;
alter table private.ai_spend enable row level security;
alter table private.ai_consents enable row level security;
revoke all on public.ai_conversations, public.ai_messages, public.ai_message_reports
  from public, anon, authenticated, service_role;
revoke all on private.ai_requests, private.ai_usage_counts, private.ai_spend, private.ai_consents
  from public, anon, authenticated, service_role;
grant select on public.ai_message_reports to service_role;


-- Helpers ------------------------------------------------------------------------------

-- Whether the companion can answer anyone at all: it's switched on, and the provider set up in
-- private.ai_settings may write replies: the real one with the switch 'ai_provider' on, the test
-- one only where test replies are allowed, and with no provider, nobody.
create function private.ai_companion_ready()
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.feature_is_on('ai_companion')
    and coalesce((
      select case s.provider
        when 'anthropic' then private.feature_is_on('ai_provider')
        when 'mock' then s.allow_mock_replies
        else false
      end
      from private.ai_settings s
    ), false);
$$;

-- Whether this player may talk to the companion: a verified adult in good standing, with a
-- finished profile and no suspension or ban.
create function private.can_use_ai_companion(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.feature_is_on('ai_companion')
    and private.in_good_standing(can_use_ai_companion.player)
    and private.is_verified_adult(can_use_ai_companion.player);
$$;

-- Where this player's consent stands, for the provider and notice in `settings`:
--
--   given      they agreed to this notice and this provider, and haven't withdrawn
--   renew      they agreed to an earlier notice or another provider: something has changed
--   withdrawn  they withdrew, and haven't agreed since
--   needed     they've never agreed
create function private.ai_consent_state(player uuid, settings private.ai_settings)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when exists (
      select 1 from private.ai_consents c
      where c.player_id = ai_consent_state.player
        and c.notice_version = settings.consent_version
        and c.provider = settings.provider
        and c.withdrawn_at is null
    ) then 'given'
    when exists (
      select 1 from private.ai_consents c
      where c.player_id = ai_consent_state.player and c.withdrawn_at is null
    ) then 'renew'
    when exists (
      select 1 from private.ai_consents c where c.player_id = ai_consent_state.player
    ) then 'withdrawn'
    else 'needed'
  end;
$$;

-- Stops a request unless the player has agreed to the notice and the provider now set up, and
-- keeps their consent from being withdrawn until this transaction ends: a message is either
-- counted as sent with consent, or refused.
create function private.require_ai_consent(player uuid, settings private.ai_settings)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from private.ai_consents c
  where c.player_id = require_ai_consent.player
    and c.notice_version = settings.consent_version
    and c.provider = settings.provider
    and c.withdrawn_at is null
  for share;
  if not found then
    raise exception 'ai_consent_required';
  end if;
end;
$$;

-- Counts a request, or stops it if the player has made too many. A request that's refused isn't
-- counted. The player's row stays locked until the end, so their requests take turns.
create function private.take_ai_allowance(player uuid, settings private.ai_settings)
returns void
language plpgsql
set search_path = ''
as $$
declare
  current_minute timestamptz := date_trunc('minute', clock_timestamp());
  current_day date := (clock_timestamp() at time zone 'utc')::date;
  counts private.ai_usage_counts;
begin
  insert into private.ai_usage_counts as c (player_id, minute, this_minute, day, today)
  values (take_ai_allowance.player, current_minute, 1, current_day, 1)
  on conflict (player_id) do update
  -- A request that had to wait may be from the minute before, so never go back.
  set minute = greatest(c.minute, excluded.minute),
      this_minute = case when excluded.minute > c.minute then 1 else c.this_minute + 1 end,
      day = greatest(c.day, excluded.day),
      today = case when excluded.day > c.day then 1 else c.today + 1 end
  returning c.* into counts;

  if counts.today > settings.per_day then
    raise exception 'ai_daily_limit';
  end if;
  if counts.this_minute > settings.per_minute then
    raise exception 'ai_rate_limited';
  end if;
end;
$$;

-- Requests that have been waiting too long for a reply: the reply is lost, and the whole
-- reservation counts as spent. Run while holding ai_settings. Requests being finished at this
-- moment are skipped, never waited for.
create function private.expire_ai_requests(settings private.ai_settings)
returns void
language plpgsql
set search_path = ''
as $$
begin
  with stale as (
    select r.id
    from private.ai_requests r
    where r.status = 'reserved'
      and r.started_at < now() - make_interval(secs => settings.stale_after_seconds)
    for update skip locked
  ), expired as (
    update private.ai_requests r
    set status = 'interrupted',
        failure_reason = 'timeout',
        cost_microusd = r.cost_microusd + r.reserved_microusd,
        finished_at = now()
    from stale
    where r.id = stale.id
    returning r.spend_day, r.reserved_microusd
  )
  insert into private.ai_spend as s (day, spent_microusd, requests)
  select e.spend_day, sum(e.reserved_microusd), count(*)
  from expired e
  group by e.spend_day
  on conflict (day) do update
  set spent_microusd = s.spent_microusd + excluded.spent_microusd,
      requests = s.requests + excluded.requests;
end;
$$;

-- A player message's status as the player sees it: one whose reply never came is interrupted.
create function private.ai_message_status(status text, request_id uuid, stale_after_seconds integer)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when ai_message_status.status = 'pending' and not exists (
      select 1 from private.ai_requests r
      where r.id = ai_message_status.request_id
        and r.status = 'reserved'
        and r.started_at >= now() - make_interval(secs => ai_message_status.stale_after_seconds)
    ) then 'interrupted'
    else ai_message_status.status
  end;
$$;

-- The reply stored for a request, as the Edge Function returns it.
create function private.ai_reply_json(request_id uuid)
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', m.id,
    'body', m.body,
    'status', m.status,
    'is_mock', m.is_mock,
    'created_at', m.created_at
  )
  from public.ai_messages m
  where m.request_id = ai_reply_json.request_id and m.role = 'companion';
$$;

revoke execute on function
  private.ai_companion_ready(),
  private.can_use_ai_companion(uuid),
  private.ai_consent_state(uuid, private.ai_settings),
  private.require_ai_consent(uuid, private.ai_settings),
  private.take_ai_allowance(uuid, private.ai_settings),
  private.expire_ai_requests(private.ai_settings),
  private.ai_message_status(text, uuid, integer),
  private.ai_reply_json(uuid)
from public;


-- For the Edge Function ------------------------------------------------------------------
--
-- Only the secret key can run these, so a player can never call them, nor record a reply. The
-- Edge Function passes the player it has checked the login of. Each validates every argument.

-- Starts a turn: checks the player, the switches, the limits and the budget, counts the request,
-- reserves its cost, and stores the player's message. Returns
--
--   outcome 'started'    call the provider, then ai_finish_turn or ai_fail_turn
--   outcome 'duplicate'  this request has a reply already, in `reply`: don't call the provider
--
-- with the conversation, the message, the earlier messages to send as context (oldest first,
-- bounded by context_messages and context_chars, never anything unsafe or withheld) and the
-- longest reply allowed. Sending a request again after the provider failed, or after it was
-- interrupted, retries it, up to max_attempts, with the message already stored. Without a
-- conversation, this starts a new one, ending the open one, and keeps only the newest
-- max_conversations.
create function public.ai_begin_turn(
  player_id uuid,
  request_id uuid,
  conversation_id uuid,
  body text,
  language text,
  provider text,
  model text,
  reserve_microusd bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.ai_settings;
  cleaned text := btrim(ai_begin_turn.body);
  existing private.ai_requests;
  conversation public.ai_conversations;
  message public.ai_messages;
  reservation bigint;
  today date := (now() at time zone 'utc')::date;
  in_flight integer;
  reserved_total bigint;
  spent_today bigint;
  spent_month bigint;
  context jsonb;
begin
  if ai_begin_turn.player_id is null or ai_begin_turn.request_id is null
    or ai_begin_turn.language is null or ai_begin_turn.language not in ('pt-BR', 'en', 'es')
    or ai_begin_turn.provider is null or ai_begin_turn.provider !~ '^[a-z][a-z0-9_-]{1,30}$'
    or char_length(ai_begin_turn.model) > 100
    or ai_begin_turn.reserve_microusd is null or ai_begin_turn.reserve_microusd < 0
  then
    raise exception 'invalid_request';
  end if;

  -- The player first, as deleting an account does: neither waits for the other.
  perform 1 from public.profiles p where p.id = ai_begin_turn.player_id for key share;
  if not found then
    raise exception 'ai_not_eligible';
  end if;
  if not private.feature_is_on('ai_companion') then
    raise exception 'ai_unavailable';
  end if;
  if not private.can_use_ai_companion(ai_begin_turn.player_id) then
    raise exception 'ai_not_eligible';
  end if;

  select s.* into settings from private.ai_settings s;
  -- Only the provider players were told about and agreed to: the Edge Function's setting must
  -- match the database's.
  if ai_begin_turn.provider <> settings.provider or settings.provider = 'none' then
    raise exception 'ai_unavailable';
  end if;
  -- The test provider never answers where it isn't allowed, and an outside one only while it's
  -- switched on. Nothing falls back to the other.
  if settings.provider = 'mock' then
    if not settings.allow_mock_replies then
      raise exception 'ai_unavailable';
    end if;
  elsif not private.feature_is_on('ai_provider') then
    raise exception 'ai_unavailable';
  end if;
  -- Then the player's agreement, once the provider can answer at all: nobody is asked to agree to
  -- one that can't, as the app doesn't show the notice then either (ai_companion_ready).
  perform private.require_ai_consent(ai_begin_turn.player_id, settings);

  -- Sent again after its reply was stored: the same reply, with nothing counted.
  select r.* into existing from private.ai_requests r where r.id = ai_begin_turn.request_id;
  if found then
    if existing.player_id <> ai_begin_turn.player_id then
      raise exception 'invalid_request';
    end if;
    if existing.status = 'completed' and private.ai_reply_json(existing.id) is not null then
      return jsonb_build_object(
        'outcome', 'duplicate',
        'conversation_id', existing.conversation_id,
        'message_id', existing.message_id,
        'reply', private.ai_reply_json(existing.id)
      );
    end if;
    if existing.status = 'blocked' or existing.message_id is null then
      raise exception 'ai_message_blocked';
    end if;
  elsif cleaned is null or cleaned = '' then
    raise exception 'ai_message_empty';
  elsif char_length(cleaned) > settings.max_input_chars then
    raise exception 'ai_message_too_long';
  end if;

  perform private.take_ai_allowance(ai_begin_turn.player_id, settings);

  -- A copy of this request sent at the same moment, which got here first: counting the request
  -- made this one wait until that one was stored. Refusing undoes the count.
  if existing.id is null
    and exists (select 1 from private.ai_requests r where r.id = ai_begin_turn.request_id)
  then
    raise exception 'ai_in_progress';
  end if;

  -- One at a time for each player. Their earlier requests that never finished don't count.
  select count(*) into in_flight
  from private.ai_requests r
  where r.player_id = ai_begin_turn.player_id
    and r.status = 'reserved'
    and r.id <> ai_begin_turn.request_id
    and r.started_at >= now() - make_interval(secs => settings.stale_after_seconds);
  if in_flight >= settings.in_flight_per_player then
    raise exception 'ai_busy';
  end if;

  -- The conversation.
  if existing.id is not null then
    select c.* into conversation
    from public.ai_conversations c
    where c.id = existing.conversation_id
    for update;
    if not found then
      raise exception 'ai_conversation_not_found';
    end if;
  elsif ai_begin_turn.conversation_id is not null then
    select c.* into conversation
    from public.ai_conversations c
    where c.id = ai_begin_turn.conversation_id and c.player_id = ai_begin_turn.player_id
    for update;
    if not found then
      raise exception 'ai_conversation_not_found';
    end if;
    if conversation.status <> 'open' then
      raise exception 'ai_conversation_ended';
    end if;
    if conversation.message_count + 2 > settings.max_messages_per_conversation then
      raise exception 'ai_conversation_full';
    end if;
  else
    update public.ai_conversations c
    set status = 'ended', ended_at = now()
    where c.player_id = ai_begin_turn.player_id and c.status = 'open';

    -- Only the newest are kept: the oldest go, with their messages.
    delete from public.ai_conversations c
    where c.id in (
      select old.id from public.ai_conversations old
      where old.player_id = ai_begin_turn.player_id
      order by old.last_message_at desc, old.id desc
      offset settings.max_conversations - 1
    );

    insert into public.ai_conversations as c (player_id)
    values (ai_begin_turn.player_id)
    returning c.* into conversation;
  end if;

  -- The request, sent again.
  if existing.id is not null then
    select r.* into existing
    from private.ai_requests r
    where r.id = existing.id
    for update;

    if existing.status = 'completed' then
      return jsonb_build_object(
        'outcome', 'duplicate',
        'conversation_id', existing.conversation_id,
        'message_id', existing.message_id,
        'reply', private.ai_reply_json(existing.id)
      );
    end if;
    if existing.status = 'reserved'
      and existing.started_at >= now() - make_interval(secs => settings.stale_after_seconds)
    then
      raise exception 'ai_in_progress';
    end if;
    if existing.status = 'blocked' or existing.message_id is null then
      raise exception 'ai_message_blocked';
    end if;
    if existing.attempt >= settings.max_attempts then
      raise exception 'ai_retry_limit';
    end if;
  end if;

  -- The whole app, one request at a time from here.
  select s.* into settings from private.ai_settings s for update;
  perform private.expire_ai_requests(settings);

  select count(*), coalesce(sum(r.reserved_microusd), 0) into in_flight, reserved_total
  from private.ai_requests r
  where r.status = 'reserved' and r.id <> ai_begin_turn.request_id;
  if in_flight >= settings.in_flight_total then
    raise exception 'ai_capacity';
  end if;

  reservation := least(
    greatest(ai_begin_turn.reserve_microusd, settings.min_reservation_microusd),
    settings.max_cost_per_turn_microusd
  );
  select coalesce(sum(s.spent_microusd) filter (where s.day = today), 0),
         coalesce(sum(s.spent_microusd), 0)
  into spent_today, spent_month
  from private.ai_spend s
  where s.day >= date_trunc('month', today)::date;
  if spent_today + reserved_total + reservation > settings.daily_budget_microusd
    or spent_month + reserved_total + reservation > settings.monthly_budget_microusd
  then
    raise exception 'ai_budget_reached';
  end if;

  if existing.id is not null then
    update public.ai_messages m
    set status = 'pending', language = ai_begin_turn.language, updated_at = clock_timestamp()
    where m.id = existing.message_id
    returning m.* into message;

    update private.ai_requests r
    set status = 'reserved',
        failure_reason = null,
        provider = ai_begin_turn.provider,
        model = ai_begin_turn.model,
        attempt = r.attempt + 1,
        reserved_microusd = reservation,
        spend_day = today,
        started_at = now(),
        finished_at = null
    where r.id = existing.id
    returning r.* into existing;
  else
    insert into public.ai_messages as m (conversation_id, request_id, role, body, status, language)
    values (
      conversation.id, ai_begin_turn.request_id, 'player', cleaned, 'pending', ai_begin_turn.language
    )
    returning m.* into message;

    insert into private.ai_requests as r (
      id, player_id, conversation_id, message_id, provider, model, reserved_microusd, spend_day
    )
    values (
      ai_begin_turn.request_id, ai_begin_turn.player_id, conversation.id, message.id,
      ai_begin_turn.provider, ai_begin_turn.model, reservation, today
    )
    returning r.* into existing;

    update public.ai_conversations c
    set message_count = c.message_count + 1, last_message_at = message.created_at
    where c.id = conversation.id;
  end if;

  -- What came before, newest kept first, within the limits, then oldest first.
  select coalesce(jsonb_agg(jsonb_build_object('role', kept.role, 'body', kept.body)
           order by kept.created_at, kept.id), '[]'::jsonb)
  into context
  from (
    select recent.*,
           sum(char_length(recent.body)) over (order by recent.created_at desc, recent.id desc)
             as running_chars
    from (
      select m.id, m.role, m.body, m.created_at
      from public.ai_messages m
      where m.conversation_id = conversation.id
        and m.id <> message.id
        and (
          (m.role = 'player' and m.status = 'answered')
          or (m.role = 'companion' and m.status = 'shown')
        )
        and (m.created_at, m.id) < (message.created_at, message.id)
      order by m.created_at desc, m.id desc
      limit settings.context_messages
    ) recent
  ) kept
  where kept.running_chars <= settings.context_chars;

  return jsonb_build_object(
    'outcome', 'started',
    'conversation_id', conversation.id,
    'message_id', message.id,
    'body', message.body,
    'attempt', existing.attempt,
    'context', context,
    'max_reply_tokens', settings.max_reply_tokens,
    'max_reply_chars', settings.max_reply_chars
  );
end;
$$;

-- Finishes a turn with a reply that passed the safety checks, or with none (`withheld`), and puts
-- the real cost in place of the reservation. A request that was interrupted, or tried again since
-- (`attempt`), or whose conversation was deleted meanwhile, keeps nothing but its cost. Returns
-- outcome 'completed' with the reply, 'duplicate' if it was finished already, or 'discarded'.
create function public.ai_finish_turn(
  request_id uuid,
  attempt integer,
  reply text,
  withheld boolean,
  input_tokens integer,
  output_tokens integer,
  cost_microusd bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.ai_settings;
  request private.ai_requests;
  player_message public.ai_messages;
  cleaned text := btrim(ai_finish_turn.reply);
  hidden boolean := coalesce(ai_finish_turn.withheld, false);
  owner_conversation uuid;
  cost bigint;
  stored public.ai_messages;
begin
  if ai_finish_turn.request_id is null or ai_finish_turn.attempt is null
    or ai_finish_turn.input_tokens is null or ai_finish_turn.input_tokens < 0
    or ai_finish_turn.output_tokens is null or ai_finish_turn.output_tokens < 0
    or ai_finish_turn.cost_microusd is null or ai_finish_turn.cost_microusd < 0
  then
    raise exception 'invalid_request';
  end if;

  -- The conversation first, as deleting it does.
  select r.conversation_id into owner_conversation
  from private.ai_requests r where r.id = ai_finish_turn.request_id;
  if owner_conversation is not null then
    perform 1 from public.ai_conversations c where c.id = owner_conversation for key share;
  end if;

  select r.* into request from private.ai_requests r where r.id = ai_finish_turn.request_id for update;
  select s.* into settings from private.ai_settings s;
  cost := least(ai_finish_turn.cost_microusd, settings.max_cost_per_turn_microusd);

  if request.id is null then
    -- The account was deleted meanwhile: only the cost is kept.
    select s.* into settings from private.ai_settings s for update;
    insert into private.ai_spend as s (day, spent_microusd, requests)
    values ((now() at time zone 'utc')::date, cost, 1)
    on conflict (day) do update
    set spent_microusd = s.spent_microusd + excluded.spent_microusd, requests = s.requests + 1;
    return jsonb_build_object('outcome', 'discarded');
  end if;
  if request.status = 'completed' and request.attempt = ai_finish_turn.attempt then
    return jsonb_build_object('outcome', 'duplicate', 'reply', private.ai_reply_json(request.id));
  end if;
  if request.status <> 'reserved' or request.attempt <> ai_finish_turn.attempt then
    -- Its reservation was settled already.
    return jsonb_build_object('outcome', 'discarded');
  end if;

  -- Never a test reply where they aren't allowed, whatever the Edge Function was set up with.
  if request.provider = 'mock' and not settings.allow_mock_replies then
    raise exception 'ai_unavailable';
  end if;
  if not hidden and (cleaned is null or cleaned = '' or char_length(cleaned) > settings.max_reply_chars)
  then
    hidden := true;
  end if;

  select s.* into settings from private.ai_settings s for update;
  insert into private.ai_spend as s (day, spent_microusd, requests, input_tokens, output_tokens)
  values (request.spend_day, cost, 1, ai_finish_turn.input_tokens, ai_finish_turn.output_tokens)
  on conflict (day) do update
  set spent_microusd = s.spent_microusd + excluded.spent_microusd,
      requests = s.requests + 1,
      input_tokens = s.input_tokens + excluded.input_tokens,
      output_tokens = s.output_tokens + excluded.output_tokens;

  update private.ai_requests r
  set status = 'completed',
      cost_microusd = r.cost_microusd + cost,
      input_tokens = r.input_tokens + ai_finish_turn.input_tokens,
      output_tokens = r.output_tokens + ai_finish_turn.output_tokens,
      finished_at = now()
  where r.id = request.id;

  select m.* into player_message
  from public.ai_messages m
  where m.id = request.message_id;
  if not found or request.conversation_id is null then
    -- The conversation was deleted while the reply was being written.
    return jsonb_build_object('outcome', 'discarded');
  end if;

  update public.ai_messages m
  set status = 'answered', updated_at = clock_timestamp()
  where m.id = player_message.id;

  insert into public.ai_messages as m (
    conversation_id, request_id, role, body, status, language, is_mock
  )
  values (
    request.conversation_id, request.id, 'companion',
    case when hidden then '' else cleaned end,
    case when hidden then 'withheld' else 'shown' end,
    player_message.language,
    request.provider = 'mock'
  )
  returning m.* into stored;

  update public.ai_conversations c
  set message_count = c.message_count + 1, last_message_at = stored.created_at
  where c.id = request.conversation_id;

  return jsonb_build_object('outcome', 'completed', 'reply', private.ai_reply_json(request.id));
end;
$$;

-- Ends a turn without a reply, and settles its cost: what the calls made really cost, or, when
-- that isn't known (a timeout, or the player leaving), the whole reservation. `reason` says why:
-- 'unsafe_input' when what the player wrote failed the safety checks, which removes its text;
-- otherwise the message can be sent again. Returns outcome 'failed' or 'discarded'.
create function public.ai_fail_turn(
  request_id uuid,
  attempt integer,
  reason text,
  cost_microusd bigint
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.ai_settings;
  request private.ai_requests;
  owner_conversation uuid;
  cost bigint;
begin
  if ai_fail_turn.request_id is null or ai_fail_turn.attempt is null
    or ai_fail_turn.reason is null or ai_fail_turn.reason not in (
      'provider_error', 'timeout', 'rate_limited', 'rejected', 'cancelled',
      'moderation_unavailable', 'unsafe_input', 'invalid_reply', 'configuration'
    )
    or ai_fail_turn.cost_microusd < 0
  then
    raise exception 'invalid_request';
  end if;

  select r.conversation_id into owner_conversation
  from private.ai_requests r where r.id = ai_fail_turn.request_id;
  if owner_conversation is not null then
    perform 1 from public.ai_conversations c where c.id = owner_conversation for key share;
  end if;

  select r.* into request from private.ai_requests r where r.id = ai_fail_turn.request_id for update;
  if request.id is null then
    return jsonb_build_object('outcome', 'discarded');
  end if;
  if request.status <> 'reserved' or request.attempt <> ai_fail_turn.attempt then
    return jsonb_build_object('outcome', 'discarded');
  end if;

  select s.* into settings from private.ai_settings s for update;
  cost := least(
    coalesce(ai_fail_turn.cost_microusd, request.reserved_microusd),
    settings.max_cost_per_turn_microusd
  );

  if cost > 0 then
    insert into private.ai_spend as s (day, spent_microusd, requests)
    values (request.spend_day, cost, 1)
    on conflict (day) do update
    set spent_microusd = s.spent_microusd + excluded.spent_microusd, requests = s.requests + 1;
  end if;

  update private.ai_requests r
  set status = case when ai_fail_turn.reason = 'unsafe_input' then 'blocked' else 'failed' end,
      failure_reason = ai_fail_turn.reason,
      cost_microusd = r.cost_microusd + cost,
      finished_at = now()
  where r.id = request.id;

  update public.ai_messages m
  set status = case when ai_fail_turn.reason = 'unsafe_input' then 'blocked' else 'failed' end,
      body = case when ai_fail_turn.reason = 'unsafe_input' then '' else m.body end,
      updated_at = clock_timestamp()
  where m.id = request.message_id;

  return jsonb_build_object('outcome', 'failed');
end;
$$;

-- Counts a message the Edge Function stopped before it reached the provider, such as one with an
-- email address or a CPF number in it. Nothing the player wrote is stored. `reason` is the kind of
-- problem. Sending it again changes nothing.
create function public.ai_record_blocked(player_id uuid, request_id uuid, reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.ai_settings;
begin
  if ai_record_blocked.player_id is null or ai_record_blocked.request_id is null
    or ai_record_blocked.reason is null or ai_record_blocked.reason !~ '^[a-z_]{1,40}$'
  then
    raise exception 'invalid_request';
  end if;

  perform 1 from public.profiles p where p.id = ai_record_blocked.player_id for key share;
  if not found then
    raise exception 'ai_not_eligible';
  end if;
  if not private.feature_is_on('ai_companion') then
    raise exception 'ai_unavailable';
  end if;
  if not private.can_use_ai_companion(ai_record_blocked.player_id) then
    raise exception 'ai_not_eligible';
  end if;
  select s.* into settings from private.ai_settings s;
  -- As ai_begin_turn: nothing is recorded while no provider could answer, then only with consent.
  if settings.provider = 'none'
    or (settings.provider = 'mock' and not settings.allow_mock_replies)
    or (settings.provider <> 'mock' and not private.feature_is_on('ai_provider'))
  then
    raise exception 'ai_unavailable';
  end if;
  perform private.require_ai_consent(ai_record_blocked.player_id, settings);
  if exists (select 1 from private.ai_requests r where r.id = ai_record_blocked.request_id) then
    if exists (
      select 1 from private.ai_requests r
      where r.id = ai_record_blocked.request_id and r.player_id <> ai_record_blocked.player_id
    ) then
      raise exception 'invalid_request';
    end if;
    return;
  end if;

  perform private.take_ai_allowance(ai_record_blocked.player_id, settings);

  insert into private.ai_requests (
    id, player_id, status, failure_reason, provider, spend_day, finished_at
  )
  values (
    ai_record_blocked.request_id, ai_record_blocked.player_id, 'blocked',
    ai_record_blocked.reason, 'none', (now() at time zone 'utc')::date, now()
  )
  on conflict (id) do nothing;
end;
$$;

revoke execute on function
  public.ai_begin_turn(uuid, uuid, uuid, text, text, text, text, bigint),
  public.ai_finish_turn(uuid, integer, text, boolean, integer, integer, bigint),
  public.ai_fail_turn(uuid, integer, text, bigint),
  public.ai_record_blocked(uuid, uuid, text)
from public, anon, authenticated, service_role;

grant execute on function
  public.ai_begin_turn(uuid, uuid, uuid, text, text, text, text, bigint),
  public.ai_finish_turn(uuid, integer, text, boolean, integer, integer, bigint),
  public.ai_fail_turn(uuid, integer, text, bigint),
  public.ai_record_blocked(uuid, uuid, text)
to service_role;


-- Players --------------------------------------------------------------------------------
--
-- Each takes the player from auth.uid() and touches only their own conversations: another
-- player's is reported as missing.

-- Whether the companion can talk to this player now, their open conversation, their limits, the
-- provider their messages would go to, and whether they need to agree to that first
-- (private.ai_consent_state), for the notice version in `consent_version`.
create function public.get_ai_companion_status()
returns table (
  available boolean,
  conversation_id uuid,
  daily_limit integer,
  used_today integer,
  max_message_length integer,
  minute_limit integer,
  provider text,
  consent_version text,
  consent text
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
      private.ai_companion_ready() and private.can_use_ai_companion(me),
      (select c.id from public.ai_conversations c where c.player_id = me and c.status = 'open'),
      s.per_day,
      coalesce((
        select u.today from private.ai_usage_counts u
        where u.player_id = me and u.day = (clock_timestamp() at time zone 'utc')::date
      ), 0),
      s.max_input_chars,
      s.per_minute,
      s.provider,
      s.consent_version,
      private.ai_consent_state(me, s)
    from private.ai_settings s;
end;
$$;

-- Agrees to send this player's messages to `provider`, under the notice `notice_version`, as shown
-- to them in `language`. Both must be the ones set up now (private.ai_settings), or it's refused
-- with ai_consent_outdated: the app has to show the current notice. Agreeing again changes nothing;
-- after withdrawing, it records when they agreed again.
create function public.give_ai_consent(notice_version text, provider text, language text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.ai_settings;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if give_ai_consent.notice_version is null or give_ai_consent.provider is null
    or give_ai_consent.language is null
    or give_ai_consent.language not in ('pt-BR', 'en', 'es')
    or char_length(give_ai_consent.notice_version) > 40
    or char_length(give_ai_consent.provider) > 40
  then
    raise exception 'invalid_request';
  end if;

  -- The player first, as deleting an account does.
  perform 1 from public.profiles p where p.id = me for key share;
  if not found then
    raise exception 'not_logged_in';
  end if;
  if not private.ai_companion_ready() then
    raise exception 'ai_unavailable';
  end if;
  if not private.can_use_ai_companion(me) then
    raise exception 'ai_not_eligible';
  end if;

  select s.* into settings from private.ai_settings s;
  if settings.provider = 'none' then
    raise exception 'ai_unavailable';
  end if;
  if give_ai_consent.notice_version <> settings.consent_version
    or give_ai_consent.provider <> settings.provider
  then
    raise exception 'ai_consent_outdated';
  end if;

  -- A new row, unless this consent already stands: an earlier, withdrawn one stays as it was.
  insert into private.ai_consents (player_id, notice_version, provider, language)
  values (me, settings.consent_version, settings.provider, give_ai_consent.language)
  on conflict do nothing; -- ai_consents_one_standing: the only unique rule a new row can meet
end;
$$;

-- Withdraws every consent this player has given: nothing more of theirs is sent to a provider
-- until they agree again. Their conversations stay, to read or delete. Works whatever the
-- switches and the player's standing, like deleting.
create function public.withdraw_ai_consent()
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

  perform 1 from public.profiles p where p.id = me for key share;
  if not found then
    raise exception 'not_logged_in';
  end if;

  -- The time it actually ends: after any message already holding it (require_ai_consent) has
  -- gone through, so every message on record was sent before its consent's withdrawn_at.
  update private.ai_consents c
  set withdrawn_at = clock_timestamp()
  where c.player_id = me and c.withdrawn_at is null;
end;
$$;

-- The player's conversations, newest first. There are never more than max_conversations.
create function public.get_ai_conversations()
returns table (
  id uuid,
  status text,
  message_count integer,
  preview text,
  created_at timestamptz,
  last_message_at timestamptz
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
    select c.id, c.status, c.message_count,
      (
        select left(m.body, 80) from public.ai_messages m
        where m.conversation_id = c.id and m.role = 'player' and m.body <> ''
        order by m.created_at, m.id
        limit 1
      ),
      c.created_at, c.last_message_at
    from public.ai_conversations c
    where c.player_id = me
    order by c.last_message_at desc, c.id desc
    limit 50;
end;
$$;

-- A page of a conversation's messages, oldest first: the newest `page_size` (at most 50), or those
-- just before the message `before`.
create function public.get_ai_messages(
  conversation_id uuid,
  before uuid default null,
  page_size integer default 30
)
returns table (
  id uuid,
  request_id uuid,
  role text,
  body text,
  status text,
  language text,
  is_mock boolean,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.ai_settings;
  size integer := least(greatest(coalesce(get_ai_messages.page_size, 30), 1), 50);
  anchor public.ai_messages;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if get_ai_messages.conversation_id is null or not exists (
    select 1 from public.ai_conversations c
    where c.id = get_ai_messages.conversation_id and c.player_id = me
  ) then
    raise exception 'ai_conversation_not_found';
  end if;
  if get_ai_messages.before is not null then
    select m.* into anchor
    from public.ai_messages m
    where m.id = get_ai_messages.before and m.conversation_id = get_ai_messages.conversation_id;
    if not found then
      raise exception 'ai_conversation_not_found';
    end if;
  end if;

  select s.* into settings from private.ai_settings s;

  return query
    select page.id, page.request_id, page.role, page.body,
      private.ai_message_status(page.status, page.request_id, settings.stale_after_seconds), page.language, page.is_mock, page.created_at
    from (
      select m.*
      from public.ai_messages m
      where m.conversation_id = get_ai_messages.conversation_id
        and (anchor.id is null or (m.created_at, m.id) < (anchor.created_at, anchor.id))
      order by m.created_at desc, m.id desc
      limit size
    ) page
    order by page.created_at, page.id;
end;
$$;

-- Ends a conversation: it stays in the player's history, and the next message starts a new one.
-- Ending again is fine.
create function public.end_ai_conversation(conversation_id uuid)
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

  update public.ai_conversations c
  set status = 'ended', ended_at = now()
  where c.id = end_ai_conversation.conversation_id and c.player_id = me and c.status = 'open';

  if not found and not exists (
    select 1 from public.ai_conversations c
    where c.id = end_ai_conversation.conversation_id and c.player_id = me
  ) then
    raise exception 'ai_conversation_not_found';
  end if;
end;
$$;

-- Deletes a conversation and all its messages, for good. A reply being written for it is thrown
-- away. Reports about its replies are kept, with the reply's text, for moderators.
create function public.delete_ai_conversation(conversation_id uuid)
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

  perform 1 from public.ai_conversations c
  where c.id = delete_ai_conversation.conversation_id and c.player_id = me
  for update;
  if not found then
    raise exception 'ai_conversation_not_found';
  end if;

  delete from public.ai_conversations c where c.id = delete_ai_conversation.conversation_id;
end;
$$;

-- Deletes all the player's conversations with the companion.
create function public.delete_ai_history()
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

  perform 1 from public.ai_conversations c
  where c.player_id = me
  order by c.id
  for update;

  delete from public.ai_conversations c where c.player_id = me;
end;
$$;

-- Reports one of the companion's replies to the player, for moderators. Once per reply.
create function public.report_ai_message(message_id uuid, reason text, details text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  cleaned text := nullif(btrim(report_ai_message.details), '');
  reported public.ai_messages;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if report_ai_message.reason is null
    or report_ai_message.reason not in ('unsafe', 'inappropriate', 'inaccurate', 'other')
    or char_length(cleaned) > 1000
  then
    raise exception 'invalid_report';
  end if;

  select m.* into reported
  from public.ai_messages m
  join public.ai_conversations c on c.id = m.conversation_id
  where m.id = report_ai_message.message_id
    and m.role = 'companion'
    and c.player_id = me;
  if not found then
    raise exception 'ai_message_not_found';
  end if;

  perform private.take_allowance(me, 'report');

  begin
    insert into public.ai_message_reports (reporter_id, message_id, reason, details, reply_text)
    values (me, reported.id, report_ai_message.reason, cleaned, reported.body);
  exception when unique_violation then
    raise exception 'already_reported';
  end;
end;
$$;

-- As in add_tic_tac_toe.sql, plus the companion.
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
    select 'ai_companion'::text, private.ai_companion_ready() and private.can_use_ai_companion(me);
end;
$$;

revoke execute on function
  public.get_ai_companion_status(),
  public.give_ai_consent(text, text, text),
  public.withdraw_ai_consent(),
  public.get_ai_conversations(),
  public.get_ai_messages(uuid, uuid, integer),
  public.end_ai_conversation(uuid),
  public.delete_ai_conversation(uuid),
  public.delete_ai_history(),
  public.report_ai_message(uuid, text, text)
from public, anon, authenticated, service_role;

grant execute on function
  public.get_ai_companion_status(),
  public.give_ai_consent(text, text, text),
  public.withdraw_ai_consent(),
  public.get_ai_conversations(),
  public.get_ai_messages(uuid, uuid, integer),
  public.end_ai_conversation(uuid),
  public.delete_ai_conversation(uuid),
  public.delete_ai_history(),
  public.report_ai_message(uuid, text, text)
to authenticated;
