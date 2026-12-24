-- Modo Casal: a private mode for two people who already know each other, with couples challenges.
--
--   * A player invites one partner: with a private link, as for a room (the link's secret is kept
--     only as its SHA-256, as game_invitations does), or directly, if the other is a friend or
--     shares an open room from an invitation link with them. Never a match: what Modo Casal
--     offers is only for partners linked by invitation, never for players who met through
--     discovery (docs/milestone-2/apple-app-store-investigation.md, rows 26 and 27).
--   * The partner accepts or declines. Accepting links the two, and makes them friends if they
--     weren't, as accepting any invitation link does. Being friends never makes anyone a couple.
--   * Both then confirm that they want to take part, each against the current version of Modo
--     Casal's notice (couple_consents, like Step 6's consents). Only then is the couple's dashboard
--     open, to both. Either can leave at any time (their confirmation is withdrawn, the link stays
--     until one of them removes it), or remove the partner, which ends the link for both and
--     deletes what they did together in Modo Casal.
--   * A player has one partner in Modo Casal at a time. Nothing else about their account changes:
--     discovery, matches, friends and every other game stay as they were, and nothing about Modo
--     Casal is shown to anyone but the two partners.
--   * Couples challenges: activities for two people in the same place, drawn one at a time by the
--     server, so both see the same card. Each partner agrees to them once (couple_consents again),
--     chooses privately which focuses they're open to, and, for each session, privately how far
--     it may go and that the two are together. A session goes no further than the lower of the
--     two choices. Either partner can complete, skip, draw the next or end, with no penalty.
--   * Activities come in packs. Restricted packs (the most intimate, level 3) need both partners to
--     be able to enter the 18+ area: the 'adult_area' switch, a recent high-assurance age check and
--     the guidelines (private.can_enter_area). The first restricted pack, 'intimate', starts off
--     (couple_activity_packs.is_active) until it has been reviewed; the Android and iOS builds
--     leave its text out altogether (src/content/coupleActivities/nativeBuild.ts). Each app says
--     which packs it can show, and the server only draws from packs both can.
--   * Verdade ou Desafio's couples challenge segment ("Desafio para casais") is on the wheel only
--     for a couple who are both in Modo Casal and have both agreed to couples challenges, and only
--     once both say, for that game, that they're together. It draws an activity, at a level that
--     follows the game's.
--   * Either partner can open a card-game room for the two of them from the dashboard: it is made
--     as an invitation from them that the other accepted, marked as from Modo Casal so it isn't
--     listed among the invitations they sent.
--   * A couple ends, for both, when either blocks the other, is suspended or banned, or removes
--     the other as a friend; and when either deletes their account. The other only learns it has
--     ended. Their open sessions end with it, and the couples challenge leaves their wheel.
--   * Nothing here is shown or done unless the 'couples_mode' switch is on, and couples challenges
--     also need 'couple_activities'. Both are off. Leaving, removing a partner, withdrawing
--     agreement and ending a session always work, whatever the switches.
--   * The clean-up job delete-old-couples, each night, expires invitations nobody answered, ends
--     sessions nobody has used for a while, deletes ended sessions after 180 days and ended
--     couples after 30, but keeps everything between two players while one has an open report
--     about the other.
--
-- Players have no rights on the tables, except reading their own row of couple_members, which
-- the live-updates channel for the two partners needs. Everything else goes through the functions
-- below. Limits on requests are those that already exist: 'interaction' for invitations, answers,
-- joining and leaving, the game moves' limit (private.count_game_action) for drawing and resolving
-- activities, 'browse' and 'conversation' for reading.
--
-- Lock order, as everywhere: the player's request count, the two players, the couple, then a
-- session or a game.
--
-- This also changes: the list of switch names; get_feature_availability(); the policy on
-- game_invitations (a room opened from Modo Casal isn't listed as an invitation sent); Verdade ou
-- Desafio's couples challenge segment, its turns' check, private.truth_or_dare_segment_ready(),
-- spin_truth_or_dare() and get_truth_or_dare_turns() (both of which gain an activity_id column,
-- so they're dropped and created again).
--
-- To undo this: unschedule delete-old-couples; drop the triggers end_couple_on_block,
-- end_couple_on_restriction, end_couple_with_friendship, fit_couple_sessions_on_age_check,
-- fit_couple_sessions_on_agreement, announce_couple, announce_couple_member, announce_couple_consent,
-- announce_couple_session and announce_couple_card; drop the realtime policies "Partners can see
-- each other in Modo Casal" and "Partners can show that they are in Modo Casal"; restore the
-- game_invitations policy, private.truth_or_dare_segment_ready(), spin_truth_or_dare(),
-- get_truth_or_dare_turns() and get_feature_availability() from add_truth_or_dare.sql; put back
-- the couples challenge segment (off, no switch) and the turns' check; drop the new columns of
-- truth_or_dare_games, truth_or_dare_turns and game_invitations; drop the tables
-- couple_session_cards, couple_sessions, couple_consents, couple_members, couples,
-- couple_activities, couple_activity_packs and private.couple_settings; drop the functions
-- created below; delete the two switches and put back feature_switches_name_known as in
-- add_truth_or_dare.sql.


-- The switches ---------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities'
    )
  );

-- Off. Turning them on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values
  ('couples_mode', false),
  ('couple_activities', false);


-- Settings -------------------------------------------------------------------------------------

create table private.couple_settings (
  id boolean primary key default true,
  -- How long an invitation waits for an answer, link or direct.
  invitation_hours integer not null default 48,
  -- After a player declines a direct invitation, how long before the one who invited can invite
  -- them again.
  decline_cooldown_hours integer not null default 24,
  -- How many invitations a player may send in a day that come to nothing.
  unanswered_invitations_per_day integer not null default 10,
  -- The versions of the notices each partner confirms: to take part in Modo Casal, and to take
  -- part in couples challenges. A new version asks both to confirm again.
  participation_version text not null default '2026-12-22-draft',
  activities_version text not null default '2026-12-22-draft',
  -- A session nobody has used for this long ends.
  session_inactive_hours integer not null default 6,
  -- How long an ended session is kept, for the two partners' history, and an ended couple.
  keep_sessions_days integer not null default 180,
  keep_ended_days integer not null default 30,
  updated_at timestamptz not null default now(),
  constraint couple_settings_one_row check (id),
  constraint couple_settings_limits check (
    invitation_hours between 1 and 720
    and decline_cooldown_hours between 0 and 720
    and unanswered_invitations_per_day between 1 and 100
    and char_length(participation_version) between 1 and 40
    and char_length(activities_version) between 1 and 40
    and session_inactive_hours between 1 and 168
    and keep_sessions_days between 1 and 730
    and keep_ended_days between 1 and 365
  )
);

insert into private.couple_settings default values;


-- The catalogue --------------------------------------------------------------------------------

-- Packs of activities. Ids only: their names are the app's.
create table public.couple_activity_packs (
  id text primary key,
  sort_order integer not null,
  -- Restricted packs need both partners to be able to enter the 18+ area.
  restricted boolean not null,
  -- Off until it has been reviewed, for a restricted pack.
  is_active boolean not null default true,
  constraint couple_activity_packs_id_format check (id ~ '^[a-z][a-z_]{0,39}$'),
  constraint couple_activity_packs_order_key unique (sort_order)
);

insert into public.couple_activity_packs (id, sort_order, restricted, is_active) values
  ('essentials', 1, false, true),
  -- Restricted, and off until the client, the lawyer and each store's rules have been reviewed.
  ('intimate', 2, true, false);

-- The activities. Ids only: the texts, in every language, are the app's
-- (src/content/coupleActivities).
create table public.couple_activities (
  -- '<pack>.<name>', as in the app.
  id text primary key,
  pack_id text not null references public.couple_activity_packs (id),
  -- What it's about.
  focus text not null,
  -- 1 Suave, 2 Próximo, 3 Íntimo.
  level smallint not null,
  is_active boolean not null default true,
  constraint couple_activities_id_format check (
    id ~ '^[a-z][a-z_]{0,39}\.[a-z][a-z0-9_]{0,59}$' and split_part(id, '.', 1) = pack_id
  ),
  constraint couple_activities_focus_known check (
    focus in ('connection', 'affection', 'communication', 'trust', 'comfort', 'romance')
  ),
  constraint couple_activities_level_known check (level between 1 and 3)
);

create index couple_activities_pack_idx on public.couple_activities (pack_id, level) where is_active;

insert into public.couple_activities (id, pack_id, focus, level) values
  ('essentials.three_good_things', 'essentials', 'connection', 1),
  ('essentials.eye_contact_minute', 'essentials', 'connection', 1),
  ('essentials.first_impressions', 'essentials', 'connection', 1),
  ('essentials.breathing_together', 'essentials', 'connection', 2),
  ('essentials.soundtrack_for_two', 'essentials', 'connection', 2),
  ('essentials.map_of_us', 'essentials', 'connection', 2),
  ('essentials.long_hug', 'essentials', 'affection', 1),
  ('essentials.compliment_exchange', 'essentials', 'affection', 1),
  ('essentials.hand_lines', 'essentials', 'affection', 1),
  ('essentials.forehead_to_forehead', 'essentials', 'affection', 2),
  ('essentials.head_in_your_lap', 'essentials', 'affection', 2),
  ('essentials.kitchen_slow_dance', 'essentials', 'affection', 2),
  ('essentials.best_and_hardest', 'essentials', 'communication', 1),
  ('essentials.mirror_listening', 'essentials', 'communication', 1),
  ('essentials.one_wish_this_week', 'essentials', 'communication', 1),
  ('essentials.feeling_loved', 'essentials', 'communication', 2),
  ('essentials.note_read_aloud', 'essentials', 'communication', 2),
  ('essentials.zero_to_ten', 'essentials', 'communication', 2),
  ('essentials.guided_walk', 'essentials', 'trust', 1),
  ('essentials.few_people_know', 'essentials', 'trust', 1),
  ('essentials.small_promise', 'essentials', 'trust', 1),
  ('essentials.lean_back', 'essentials', 'trust', 2),
  ('essentials.share_a_worry', 'essentials', 'trust', 2),
  ('essentials.felt_safe', 'essentials', 'trust', 2),
  ('essentials.cosy_corner', 'essentials', 'comfort', 1),
  ('essentials.drink_just_right', 'essentials', 'comfort', 1),
  ('essentials.comfort_signal', 'essentials', 'comfort', 1),
  ('essentials.hand_massage', 'essentials', 'comfort', 2),
  ('essentials.feet_in_your_lap', 'essentials', 'comfort', 2),
  ('essentials.quiet_together', 'essentials', 'comfort', 2),
  ('essentials.first_date_again', 'essentials', 'romance', 1),
  ('essentials.toast_to_us', 'essentials', 'romance', 1),
  ('essentials.photo_with_a_story', 'essentials', 'romance', 1),
  ('essentials.by_candlelight', 'essentials', 'romance', 2),
  ('essentials.hidden_love_note', 'essentials', 'romance', 2),
  ('essentials.kiss_on_the_hand', 'essentials', 'romance', 2),
  ('intimate.just_the_two_of_us', 'intimate', 'connection', 3),
  ('intimate.breath_close', 'intimate', 'connection', 3),
  ('intimate.kisses_by_invitation', 'intimate', 'affection', 3),
  ('intimate.written_on_your_back', 'intimate', 'affection', 3),
  ('intimate.yes_no_maybe', 'intimate', 'communication', 3),
  ('intimate.desire_in_three_words', 'intimate', 'communication', 3),
  ('intimate.eyes_closed_guide', 'intimate', 'trust', 3),
  ('intimate.pause_word', 'intimate', 'trust', 3),
  ('intimate.shoulder_massage', 'intimate', 'comfort', 3),
  ('intimate.warm_bath_ritual', 'intimate', 'comfort', 3),
  ('intimate.close_slow_dance', 'intimate', 'romance', 3),
  ('intimate.first_kiss_again', 'intimate', 'romance', 3);


-- Couples --------------------------------------------------------------------------------------

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  -- The player who invited.
  inviter_id uuid not null references public.profiles (id) on delete cascade,
  -- The player invited: chosen at once for a direct invitation; for a link, whoever accepts it.
  partner_id uuid references public.profiles (id) on delete cascade,
  -- How: 'link', or directly to a 'friend' or the other player in a 'room'.
  invited_via text not null,
  -- SHA-256 of a link's secret token. The token itself is never kept. Links only.
  invitation_token_hash bytea,
  -- invited: waiting for an answer. linked: the two are partners. declined, cancelled, expired:
  -- an invitation that came to nothing. ended: removed by either, or ended by a block, a
  -- suspension or the end of their friendship.
  status text not null default 'invited',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  accepted_at timestamptz,
  -- When both had confirmed, the first time.
  started_at timestamptz,
  closed_at timestamptz,
  closed_by uuid references public.profiles (id) on delete set null,
  -- Why it closed. Never shown to the other partner.
  closed_reason text,
  updated_at timestamptz not null default now(),
  constraint couples_token_hash_key unique (invitation_token_hash),
  constraint couples_two_players check (partner_id is null or partner_id <> inviter_id),
  constraint couples_via_known check (invited_via in ('link', 'friend', 'room')),
  constraint couples_link_has_token check (
    (invited_via = 'link') = (invitation_token_hash is not null)
    and (invitation_token_hash is null or octet_length(invitation_token_hash) = 32)
  ),
  constraint couples_direct_has_partner check (invited_via = 'link' or partner_id is not null),
  constraint couples_status_known check (
    status in ('invited', 'linked', 'declined', 'cancelled', 'expired', 'ended')
  ),
  constraint couples_linked_has_partner check (
    status not in ('linked', 'ended') or (partner_id is not null and accepted_at is not null)
  ),
  constraint couples_closed check (
    (status in ('declined', 'cancelled', 'expired', 'ended')) = (closed_at is not null)
  ),
  constraint couples_started check (started_at is null or status in ('linked', 'ended'))
);

create index couples_inviter_idx on public.couples (inviter_id, status);
create index couples_partner_idx on public.couples (partner_id, status);
create index couples_closed_idx on public.couples (closed_at) where closed_at is not null;
-- One invitation waiting at a time from each player: a new one replaces it.
create unique index couples_one_invitation_per_inviter on public.couples (inviter_id)
  where status = 'invited';

-- The two partners of each linked couple, and each one's private choices. A player is in one
-- linked couple at most: Modo Casal has one partner at a time.
create table public.couple_members (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  -- The focuses they're open to in couples challenges. Never shown to the other partner.
  focuses text[] not null default
    '{connection,affection,communication,trust,comfort,romance}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint couple_members_one_couple_key unique (player_id),
  constraint couple_members_pair_key unique (couple_id, player_id),
  constraint couple_members_focuses_known check (
    focuses <@ array['connection', 'affection', 'communication', 'trust', 'comfort', 'romance']
    and cardinality(focuses) between 1 and 6
  )
);

-- Each confirmation a partner gave: to take part in Modo Casal ('participation'), and to take
-- part in couples challenges ('activities'). The notice's version and the language it was read
-- in, and when it was given and withdrawn. As Step 6 keeps its consents.
create table public.couple_consents (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null,
  version text not null,
  language text not null,
  given_at timestamptz not null default now(),
  withdrawn_at timestamptz,
  constraint couple_consents_kind_known check (kind in ('participation', 'activities')),
  constraint couple_consents_language_known check (language in ('pt-BR', 'en', 'es')),
  constraint couple_consents_version_length check (char_length(version) between 1 and 40),
  constraint couple_consents_withdrawn_later check (withdrawn_at is null or withdrawn_at >= given_at)
);

-- One in force at a time, for each partner and kind.
create unique index couple_consents_current on public.couple_consents (couple_id, player_id, kind)
  where withdrawn_at is null;
create index couple_consents_player_idx on public.couple_consents (player_id);

-- Couples challenges: one session at a time, then the cards drawn in it.
create table public.couple_sessions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples (id) on delete cascade,
  -- The partner who started it, then the other.
  player_one_id uuid not null references public.profiles (id) on delete cascade,
  player_two_id uuid not null references public.profiles (id) on delete cascade,
  -- waiting: until both have joined. active: drawing. ended: by either, or because it couldn't
  -- go on.
  status text not null default 'waiting',
  -- Each partner's private choice of level. Never shown to the other.
  player_one_level smallint,
  player_two_level smallint,
  -- When each said that the two are together, in the same place.
  player_one_together_at timestamptz,
  player_two_together_at timestamptz,
  -- The packs each partner's app said it can show.
  player_one_packs text[] not null default '{}',
  player_two_packs text[] not null default '{}',
  -- The level the session plays at: the lower of the two choices, or lower.
  level smallint,
  -- How many cards have been drawn: the one on screen is this number.
  card_number integer not null default 0,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  ended_at timestamptz,
  ended_by uuid references public.profiles (id) on delete set null,
  -- 'ended', 'left', 'removed', 'consent_withdrawn' or 'inactive'. Never shown.
  end_reason text,
  updated_at timestamptz not null default now(),
  constraint couple_sessions_two_players check (player_one_id <> player_two_id),
  constraint couple_sessions_status_known check (status in ('waiting', 'active', 'ended')),
  constraint couple_sessions_levels_known check (
    coalesce(player_one_level, 1) between 1 and 3
    and coalesce(player_two_level, 1) between 1 and 3
    and coalesce(level, 1) between 1 and 3
  ),
  constraint couple_sessions_level_agreed check (
    (status <> 'active' or level is not null)
    and (level is null or (level <= player_one_level and level <= player_two_level))
    and (status = 'waiting') <= (level is null)
  ),
  constraint couple_sessions_joined check (
    (player_one_level is null) = (player_one_together_at is null)
    and (player_two_level is null) = (player_two_together_at is null)
  ),
  constraint couple_sessions_ended check ((status = 'ended') = (ended_at is not null)),
  constraint couple_sessions_cards check (card_number between 0 and 1000)
);

create unique index couple_sessions_one_open on public.couple_sessions (couple_id)
  where status in ('waiting', 'active');
create index couple_sessions_couple_idx on public.couple_sessions (couple_id, created_at desc);
create index couple_sessions_ended_idx on public.couple_sessions (ended_at) where ended_at is not null;

create table public.couple_session_cards (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.couple_sessions (id) on delete cascade,
  card_number integer not null,
  activity_id text not null references public.couple_activities (id),
  -- The session's level when it was drawn.
  level smallint not null,
  -- open: on screen. done or skipped: by either partner. withdrawn: no longer allowed for the two
  -- (an age check that lapsed, a level lowered, a focus left out), so it was taken away.
  status text not null default 'open',
  drawn_by uuid references public.profiles (id) on delete set null,
  resolved_by uuid references public.profiles (id) on delete set null,
  drawn_at timestamptz not null default now(),
  resolved_at timestamptz,
  constraint couple_session_cards_number_key unique (session_id, card_number),
  constraint couple_session_cards_number_range check (card_number between 1 and 1000),
  constraint couple_session_cards_level_known check (level between 1 and 3),
  constraint couple_session_cards_status_known check (
    status in ('open', 'done', 'skipped', 'withdrawn')
  ),
  constraint couple_session_cards_resolved check ((status = 'open') = (resolved_at is null))
);

create index couple_session_cards_activity_idx on public.couple_session_cards (activity_id);

-- Players read and change all of this only through the functions below, except their own row of
-- couple_members: the live-updates channel of the two partners checks it. Moderators can read
-- everything: activities are ids, never text, and nobody writes anything free.
alter table public.couple_activity_packs enable row level security;
alter table public.couple_activities enable row level security;
alter table public.couples enable row level security;
alter table public.couple_members enable row level security;
alter table public.couple_consents enable row level security;
alter table public.couple_sessions enable row level security;
alter table public.couple_session_cards enable row level security;
revoke all on public.couple_activity_packs, public.couple_activities, public.couples,
  public.couple_members, public.couple_consents, public.couple_sessions,
  public.couple_session_cards
from public, anon, authenticated;
grant select on public.couple_activity_packs, public.couple_activities, public.couples,
  public.couple_members, public.couple_consents, public.couple_sessions,
  public.couple_session_cards
to service_role;

grant select (couple_id, player_id) on public.couple_members to authenticated;

create policy "Partners can see that they are in their couple"
  on public.couple_members for select
  to authenticated
  using ((select auth.uid()) = player_id);


-- Card games from Modo Casal -------------------------------------------------------------------

-- A room opened from the dashboard is an invitation the other partner accepted at once: it's
-- marked, so it isn't listed among the invitations the player sent.
alter table public.game_invitations
  add column opened_in_couples_mode boolean not null default false;

drop policy "Players can view the invitations they sent" on public.game_invitations;

create policy "Players can view the invitations they sent"
  on public.game_invitations for select
  to authenticated
  using ((select auth.uid()) = inviter_id and not opened_in_couples_mode);


-- Verdade ou Desafio's couples challenge -------------------------------------------------------

-- Whether each player has said, for this game, that the two are together, and the packs their
-- app can show. Only for a couple: see private.truth_or_dare_couple_available().
alter table public.truth_or_dare_games
  add column player_one_together_at timestamptz,
  add column player_two_together_at timestamptz,
  add column player_one_packs text[] not null default '{}',
  add column player_two_packs text[] not null default '{}';

-- A couples challenge draws an activity, not a prompt.
alter table public.truth_or_dare_turns
  add column activity_id text references public.couple_activities (id);

create index truth_or_dare_turns_activity_idx on public.truth_or_dare_turns (activity_id)
  where activity_id is not null;

-- As in add_truth_or_dare.sql, plus the couples challenge, which always has an activity and
-- never a prompt.
alter table public.truth_or_dare_turns
  drop constraint truth_or_dare_turns_prompt,
  add constraint truth_or_dare_turns_prompt check (
    (status = 'choosing') <= (prompt_id is null and chosen_kind is null and activity_id is null)
    and (status in ('open', 'done', 'declined')) <= (prompt_id is not null or activity_id is not null)
    and (prompt_id is null or activity_id is null)
    and (
      prompt_id is not null
      or segment_id = 'partner_choice'
      or (segment_id = 'couples_challenge' and activity_id is not null)
    )
    and (chosen_kind is null or segment_id = 'partner_choice')
    and ((activity_id is not null) = (segment_id = 'couples_challenge'))
  );

-- On, for couples only: it needs the couples challenges' switch, and both partners (see
-- private.truth_or_dare_segment_ready() below).
update public.truth_or_dare_segments
set is_active = true, needs_feature = 'couple_activities'
where id = 'couples_challenge';


-- Helpers --------------------------------------------------------------------------------------

-- Stops unless Modo Casal is on and the player can use it.
create function private.require_couples_player(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if player is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('couples_mode') then
    raise exception 'couples_unavailable';
  end if;
  if private.is_restricted(player) then
    raise exception 'account_restricted';
  end if;
end;
$$;

-- Stops unless couples challenges are on too.
create function private.require_couple_activities(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform private.require_couples_player(player);
  if not private.feature_is_on('couple_activities') then
    raise exception 'couple_activities_unavailable';
  end if;
end;
$$;

-- The other partner of a couple.
create function private.couple_partner(couple public.couples, player uuid)
returns uuid
language sql
immutable
set search_path = ''
as $$
  select case when couple.inviter_id = couple_partner.player then couple.partner_id
    else couple.inviter_id end;
$$;

-- Whether a partner's confirmation of `kind` is in force, for the notice's current version.
create function private.couple_consented(couple_id uuid, player uuid, kind text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.couple_consents c
    cross join private.couple_settings s
    where c.couple_id = couple_consented.couple_id
      and c.player_id = couple_consented.player
      and c.kind = couple_consented.kind
      and c.withdrawn_at is null
      and c.version = case when couple_consented.kind = 'participation'
        then s.participation_version else s.activities_version end
  );
$$;

-- Whether the two of a couple are still partners who can be in Modo Casal together: linked,
-- neither blocking the other, neither suspended or banned.
create function private.couple_connected(couple public.couples)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    couple.status = 'linked'
      and couple.partner_id is not null
      and not private.blocked_between(couple.inviter_id, couple.partner_id)
      and not private.is_restricted(couple.inviter_id)
      and not private.is_restricted(couple.partner_id),
    false
  );
$$;

-- Modo Casal is open to the two: connected, and both have confirmed they're taking part.
create function private.couple_open(couple public.couples)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.couple_connected(couple)
    and private.couple_consented(couple.id, couple.inviter_id, 'participation')
    and private.couple_consented(couple.id, couple.partner_id, 'participation');
$$;

-- Couples challenges are open to the two: Modo Casal is, their switch is on, and both agreed.
create function private.couple_activities_open(couple public.couples)
returns boolean
language sql
stable
set search_path = ''
as $$
  select private.feature_is_on('couple_activities')
    and private.couple_open(couple)
    and private.couple_consented(couple.id, couple.inviter_id, 'activities')
    and private.couple_consented(couple.id, couple.partner_id, 'activities');
$$;

-- The linked couple of two players, if they are one; otherwise a couple with no id.
create function private.couple_of(one uuid, other uuid)
returns public.couples
language sql
stable
set search_path = ''
as $$
  select c.*
  from public.couples c
  where c.status = 'linked'
    and (
      (c.inviter_id = couple_of.one and c.partner_id = couple_of.other)
      or (c.inviter_id = couple_of.other and c.partner_id = couple_of.one)
    )
  limit 1;
$$;

-- Whether two players can invite each other directly: friends, or the two players of an open
-- room from an invitation link. Never a match.
create function private.couple_connection(player uuid, partner uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when exists (
      select 1 from public.friendships f
      where f.player_one_id = least(couple_connection.player, couple_connection.partner)
        and f.player_two_id = greatest(couple_connection.player, couple_connection.partner)
    ) then 'friend'
    when exists (
      select 1 from public.game_rooms r
      where r.status = 'active'
        and r.invitation_id is not null
        and (
          (r.player_one_id = couple_connection.player and r.player_two_id = couple_connection.partner)
          or (r.player_one_id = couple_connection.partner and r.player_two_id = couple_connection.player)
        )
    ) then 'room'
  end;
$$;

-- The highest level of couples challenges a player may choose: 3 if they can enter the 18+ area
-- now, otherwise 2.
create function private.couple_max_level(player uuid)
returns smallint
language sql
stable
set search_path = ''
as $$
  select case when private.can_enter_area(couple_max_level.player) then 3 else 2 end::smallint;
$$;

-- Invitations from or to a player that nobody answered in time.
create function private.expire_couple_invitations(player uuid)
returns void
language sql
set search_path = ''
as $$
  update public.couples c
  set status = 'expired', closed_at = c.expires_at, closed_reason = 'expired', updated_at = now()
  where c.status = 'invited'
    and c.expires_at <= now()
    and expire_couple_invitations.player in (c.inviter_id, c.partner_id);
$$;

-- A couple the player is in, locked after its two players: what every change to it starts with.
-- Stops with 'couple_not_found' unless it's theirs.
create function private.lock_couple(player uuid, couple_id uuid)
returns public.couples
language plpgsql
set search_path = ''
as $$
declare
  couple public.couples;
begin
  select c.* into couple
  from public.couples c
  where c.id = lock_couple.couple_id and lock_couple.player in (c.inviter_id, c.partner_id);
  if not found then
    raise exception 'couple_not_found';
  end if;

  if couple.partner_id is not null then
    perform private.lock_players(couple.inviter_id, couple.partner_id);
  end if;
  perform private.expire_couple_invitations(couple.inviter_id);

  select c.* into couple from public.couples c where c.id = lock_couple.couple_id for update;
  if not found then
    raise exception 'couple_not_found';
  end if;
  return couple;
end;
$$;

-- Stops unless a locked couple is linked and its partners can be in Modo Casal together. With
-- `open`, both must have confirmed too.
create function private.require_couple(couple public.couples, open boolean default true)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if not private.couple_connected(couple) then
    raise exception 'couple_not_found';
  end if;
  if require_couple.open and not private.couple_open(couple) then
    raise exception 'couple_not_joined';
  end if;
end;
$$;

-- Links the two of an invitation: they're partners from now on, and friends if they weren't.
-- Their other invitations waiting for an answer are cancelled. The caller holds both players.
create function private.link_couple(couple public.couples, partner uuid)
returns public.couples
language plpgsql
set search_path = ''
as $$
declare
  linked public.couples;
begin
  if exists (select 1 from public.couple_members m where m.player_id = link_couple.partner) then
    raise exception 'couple_already_linked';
  end if;
  if exists (select 1 from public.couple_members m where m.player_id = couple.inviter_id) then
    raise exception 'couple_invitation_cancelled';
  end if;

  update public.couples c
  set partner_id = link_couple.partner, status = 'linked', accepted_at = now(), updated_at = now()
  where c.id = couple.id
  returning c.* into linked;

  begin
    insert into public.couple_members (couple_id, player_id)
    values (linked.id, linked.inviter_id), (linked.id, linked.partner_id);
  exception when unique_violation then
    -- Linked with someone else at the same moment.
    raise exception 'couple_already_linked';
  end;

  -- As accepting any invitation link does.
  insert into public.friendships (player_one_id, player_two_id)
  values (least(linked.inviter_id, linked.partner_id), greatest(linked.inviter_id, linked.partner_id))
  on conflict on constraint friendships_pair_key do nothing;

  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_reason = 'cancelled', updated_at = now()
  where c.status = 'invited'
    and c.id <> linked.id
    and c.inviter_id in (linked.inviter_id, linked.partner_id);

  return linked;
end;
$$;

-- Ends a couple's open sessions, as `reason`, and takes the couples challenge off the wheel of
-- their Verdade ou Desafio games. The caller holds both players.
create function private.stop_couple_activities(couple public.couples, reason text, closer uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.couple_sessions s
  set status = 'ended', ended_at = now(), ended_by = stop_couple_activities.closer,
      end_reason = stop_couple_activities.reason, updated_at = now()
  where s.couple_id = couple.id and s.status in ('waiting', 'active');
  perform private.refit_truth_or_dare_couple(couple.inviter_id, couple.partner_id);
end;
$$;

-- Ends a linked couple, for both, as `reason`, which is kept and never shown to the other. Their
-- confirmations are withdrawn, their choices and their sessions deleted, and the couples
-- challenge leaves their wheels. The caller holds both players, or is a trigger whose change
-- does.
create function private.end_couple(couple public.couples, reason text, closer uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if couple.status <> 'linked' then
    return;
  end if;
  update public.couples c
  set status = 'ended', closed_at = now(), closed_by = end_couple.closer,
      closed_reason = end_couple.reason, updated_at = now()
  where c.id = couple.id;
  update public.couple_consents k
  set withdrawn_at = now()
  where k.couple_id = couple.id and k.withdrawn_at is null;
  delete from public.couple_sessions s where s.couple_id = couple.id;
  delete from public.couple_members m where m.couple_id = couple.id;
  perform private.refit_truth_or_dare_couple(couple.inviter_id, couple.partner_id);
end;
$$;

-- The activities two partners can be offered now, with `packs` the packs both apps can show: on,
-- in a pack that's on, up to `max_level`, about a focus both are open to, and from a restricted
-- pack only if both can enter the 18+ area.
create function private.couple_activities_for(couple public.couples, packs text[], max_level smallint)
returns table (activity_id text, level smallint)
language sql
stable
set search_path = ''
as $$
  select a.id, a.level
  from public.couple_activities a
  join public.couple_activity_packs p on p.id = a.pack_id
  where a.is_active
    and p.is_active
    and p.id = any (couple_activities_for.packs)
    and a.level <= couple_activities_for.max_level
    and (
      not p.restricted
      or (private.can_enter_area(couple.inviter_id) and private.can_enter_area(couple.partner_id))
    )
    and exists (
      select 1 from public.couple_members m
      where m.couple_id = couple.id and m.player_id = couple.inviter_id and a.focus = any (m.focuses)
    )
    and exists (
      select 1 from public.couple_members m
      where m.couple_id = couple.id and m.player_id = couple.partner_id and a.focus = any (m.focuses)
    );
$$;

-- The packs both of two lists have.
create function private.common_packs(one text[], other text[])
returns text[]
language sql
immutable
set search_path = ''
as $$
  select coalesce(array_agg(distinct x order by x), '{}')
  from unnest(common_packs.one) x
  where x = any (common_packs.other);
$$;

-- When each activity last came up for two partners, in a session or on the wheel.
create function private.couple_activity_history(couple public.couples)
returns table (activity_id text, last_seen timestamptz)
language sql
stable
set search_path = ''
as $$
  select h.activity_id, max(h.seen_at)
  from (
    select k.activity_id, k.drawn_at as seen_at
    from public.couple_session_cards k
    join public.couple_sessions s on s.id = k.session_id
    where s.couple_id = couple.id
    union all
    select t.activity_id, t.spun_at
    from public.truth_or_dare_turns t
    join public.truth_or_dare_games g on g.id = t.game_id
    where t.activity_id is not null
      and least(g.player_one_id, g.player_two_id) = least(couple.inviter_id, couple.partner_id)
      and greatest(g.player_one_id, g.player_two_id) = greatest(couple.inviter_id, couple.partner_id)
  ) h
  group by h.activity_id;
$$;

-- The next activity for a session, or nothing: of those the two can be offered, one not drawn in
-- this session; first those they've never had, then those they had longest ago, here or on the
-- wheel; then at random. Activities either declined on the wheel never come back.
create function private.draw_couple_activity(activity_session public.couple_sessions, couple public.couples)
returns text
language sql
volatile
set search_path = ''
as $$
  select e.activity_id
  from private.couple_activities_for(
    couple,
    private.common_packs(activity_session.player_one_packs, activity_session.player_two_packs),
    activity_session.level
  ) e
  left join private.couple_activity_history(couple) h on h.activity_id = e.activity_id
  where not exists (
      select 1 from public.couple_session_cards k
      where k.session_id = activity_session.id and k.activity_id = e.activity_id
    )
    and not exists (
      select 1
      from public.truth_or_dare_turns t
      join public.truth_or_dare_games g on g.id = t.game_id
      where t.activity_id = e.activity_id
        and t.status = 'declined'
        and least(g.player_one_id, g.player_two_id) = least(couple.inviter_id, couple.partner_id)
        and greatest(g.player_one_id, g.player_two_id) = greatest(couple.inviter_id, couple.partner_id)
    )
  order by h.last_seen asc nulls first, random()
  limit 1;
$$;

-- Keeps a locked session within what both partners can have now: its level no higher than both
-- may choose, and the card on screen withdrawn if it's no longer one they can be offered. Returns
-- the session as it is now.
create function private.fit_couple_session(activity_session public.couple_sessions, couple public.couples)
returns public.couple_sessions
language plpgsql
set search_path = ''
as $$
declare
  allowed smallint;
  card public.couple_session_cards;
begin
  if activity_session.status <> 'active' then
    return activity_session;
  end if;

  allowed := least(
    private.couple_max_level(activity_session.player_one_id),
    private.couple_max_level(activity_session.player_two_id)
  );
  if activity_session.level > allowed then
    update public.couple_sessions s
    set level = allowed, updated_at = now()
    where s.id = activity_session.id
    returning s.* into activity_session;
  end if;

  select k.* into card
  from public.couple_session_cards k
  where k.session_id = activity_session.id
    and k.card_number = activity_session.card_number
    and k.status = 'open'
  for update;
  if found and not exists (
    select 1
    from private.couple_activities_for(
      couple,
      private.common_packs(activity_session.player_one_packs, activity_session.player_two_packs),
      activity_session.level
    ) e
    where e.activity_id = card.activity_id
  ) then
    update public.couple_session_cards k
    set status = 'withdrawn', resolved_at = now()
    where k.id = card.id;
    update public.couple_sessions s set updated_at = now() where s.id = activity_session.id;
  end if;
  return activity_session;
end;
$$;

-- Sessions of a couple that nobody has used for a while end.
create function private.expire_couple_sessions(couple_id uuid)
returns void
language sql
set search_path = ''
as $$
  update public.couple_sessions s
  set status = 'ended', ended_at = now(), end_reason = 'inactive', updated_at = now()
  from private.couple_settings settings
  where s.couple_id = expire_couple_sessions.couple_id
    and s.status in ('waiting', 'active')
    and s.updated_at <= now() - make_interval(hours => settings.session_inactive_hours);
$$;

-- A session of the player's couple, locked after the two players and the couple: what every
-- change to it starts with. Stops with 'couple_not_found' unless it's theirs.
create function private.lock_couple_session(player uuid, session_id uuid)
returns public.couple_sessions
language plpgsql
set search_path = ''
as $$
declare
  found_session public.couple_sessions;
begin
  select s.* into found_session
  from public.couple_sessions s
  where s.id = lock_couple_session.session_id
    and lock_couple_session.player in (s.player_one_id, s.player_two_id);
  if not found then
    raise exception 'couple_not_found';
  end if;

  perform private.lock_players(found_session.player_one_id, found_session.player_two_id);
  perform 1 from public.couples c where c.id = found_session.couple_id for update;
  perform private.expire_couple_sessions(found_session.couple_id);

  select s.* into found_session
  from public.couple_sessions s
  where s.id = lock_couple_session.session_id
  for update;
  if not found then
    raise exception 'couple_not_found';
  end if;
  return found_session;
end;
$$;

-- What a player may see of a couple they're in, or have been invited to. Never the other
-- partner's choices: only whether they've confirmed and agreed. An invitation nobody answered in
-- time shows as expired, even before anything has marked it so.
create function private.couple_for(viewer uuid, couple public.couples)
returns table (
  couple_id uuid,
  status text,
  invited_by_me boolean,
  invited_via text,
  partner_id uuid,
  partner_username text,
  partner_avatar_id text,
  my_joined boolean,
  partner_joined boolean,
  my_activities boolean,
  partner_activities boolean,
  my_focuses text[],
  my_max_level smallint,
  both_in_area boolean,
  match_id uuid,
  room_id uuid,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  started_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  updated_at timestamptz
)
language sql
stable
set search_path = ''
as $$
  select
    couple.id,
    case when couple.status = 'invited' and couple.expires_at <= now() then 'expired'
      else couple.status end,
    couple.inviter_id = viewer,
    couple.invited_via,
    p.id,
    p.username,
    p.avatar_id,
    private.couple_consented(couple.id, viewer, 'participation'),
    p.id is not null and private.couple_consented(couple.id, p.id, 'participation'),
    private.couple_consented(couple.id, viewer, 'activities'),
    p.id is not null and private.couple_consented(couple.id, p.id, 'activities'),
    (select m.focuses from public.couple_members m where m.couple_id = couple.id and m.player_id = viewer),
    private.couple_max_level(viewer),
    p.id is not null and couple.status = 'linked'
      and private.can_enter_area(viewer) and private.can_enter_area(p.id),
    (
      select m.id from public.matches m
      where couple.status = 'linked'
        and m.status = 'active'
        and m.player_one_id = least(viewer, p.id)
        and m.player_two_id = greatest(viewer, p.id)
        and private.can_meet_players(viewer)
        and private.can_meet_players(p.id)
    ),
    (
      select r.id from public.game_rooms r
      where couple.status = 'linked'
        and r.status = 'active'
        and r.invitation_id is not null
        and r.game = 'cards'
        and (
          (r.player_one_id = viewer and r.player_two_id = p.id)
          or (r.player_one_id = p.id and r.player_two_id = viewer)
        )
      order by r.created_at desc
      limit 1
    ),
    couple.created_at,
    couple.expires_at,
    couple.accepted_at,
    couple.started_at,
    couple.closed_at,
    coalesce(couple.closed_by = viewer, false),
    couple.updated_at
  from (select 1) as one_row
  left join public.profiles p on p.id = private.couple_partner(couple, viewer);
$$;

revoke execute on function
  private.require_couples_player(uuid),
  private.require_couple_activities(uuid),
  private.couple_partner(public.couples, uuid),
  private.couple_consented(uuid, uuid, text),
  private.couple_connected(public.couples),
  private.couple_open(public.couples),
  private.couple_activities_open(public.couples),
  private.couple_of(uuid, uuid),
  private.couple_connection(uuid, uuid),
  private.couple_max_level(uuid),
  private.expire_couple_invitations(uuid),
  private.lock_couple(uuid, uuid),
  private.require_couple(public.couples, boolean),
  private.link_couple(public.couples, uuid),
  private.stop_couple_activities(public.couples, text, uuid),
  private.end_couple(public.couples, text, uuid),
  private.couple_activities_for(public.couples, text[], smallint),
  private.common_packs(text[], text[]),
  private.couple_activity_history(public.couples),
  private.draw_couple_activity(public.couple_sessions, public.couples),
  private.fit_couple_session(public.couple_sessions, public.couples),
  private.expire_couple_sessions(uuid),
  private.lock_couple_session(uuid, uuid),
  private.couple_for(uuid, public.couples)
from public;


-- Verdade ou Desafio: helpers ------------------------------------------------------------------

-- The highest activity level for a game's level: Leve and Divertido 1, Provocante 2, Íntimo 3.
create function private.truth_or_dare_activity_level(level smallint)
returns smallint
language sql
immutable
set search_path = ''
as $$
  select case when truth_or_dare_activity_level.level >= 4 then 3
    when truth_or_dare_activity_level.level = 3 then 2 else 1 end::smallint;
$$;

-- Whether the two players of a game could have couples challenges on its wheel: they're a couple
-- in Modo Casal, with couples challenges open to both.
create function private.truth_or_dare_couple_available(game public.truth_or_dare_games)
returns boolean
language plpgsql
stable
set search_path = ''
as $$
declare
  couple public.couples;
begin
  if not private.feature_is_on('couples_mode') then
    return false;
  end if;
  couple := private.couple_of(game.player_one_id, game.player_two_id);
  return couple.id is not null and private.couple_activities_open(couple);
end;
$$;

-- Whether a game's wheel can have the couples challenge now: available, and both players have
-- said, for this game, that they're together.
create function private.truth_or_dare_couple_ready(game public.truth_or_dare_games)
returns boolean
language sql
stable
set search_path = ''
as $$
  select game.player_one_together_at is not null
    and game.player_two_together_at is not null
    and private.truth_or_dare_couple_available(game);
$$;

-- The activities a game can draw now, at the game's level.
create function private.truth_or_dare_activities_for(game public.truth_or_dare_games)
returns table (activity_id text)
language plpgsql
stable
set search_path = ''
as $$
declare
  couple public.couples;
begin
  if game.level is null or not private.truth_or_dare_couple_ready(game) then
    return;
  end if;
  couple := private.couple_of(game.player_one_id, game.player_two_id);
  return query
    select e.activity_id
    from private.couple_activities_for(
      couple,
      private.common_packs(game.player_one_packs, game.player_two_packs),
      private.truth_or_dare_activity_level(game.level)
    ) e;
end;
$$;

-- The activity to draw for a couples challenge, or nothing. Activities either declined on the
-- wheel never come back; those not yet drawn in this game come first, then those the two had
-- longest ago, here or in a session; then at random.
create function private.draw_truth_or_dare_activity(game public.truth_or_dare_games)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  couple public.couples;
begin
  if not private.truth_or_dare_couple_ready(game) then
    return null;
  end if;
  couple := private.couple_of(game.player_one_id, game.player_two_id);
  return (
    select e.activity_id
    from private.truth_or_dare_activities_for(game) e
    left join private.couple_activity_history(couple) h on h.activity_id = e.activity_id
    where not exists (
      select 1
      from public.truth_or_dare_turns t
      join public.truth_or_dare_games g on g.id = t.game_id
      where t.activity_id = e.activity_id
        and t.status = 'declined'
        and least(g.player_one_id, g.player_two_id) = least(game.player_one_id, game.player_two_id)
        and greatest(g.player_one_id, g.player_two_id) = greatest(game.player_one_id, game.player_two_id)
    )
    order by exists (
        select 1 from public.truth_or_dare_turns t
        where t.game_id = game.id and t.activity_id = e.activity_id
      ),
      h.last_seen asc nulls first,
      random()
    limit 1
  );
end;
$$;

-- Keeps the couples challenge on the wheels of two players' games only while both can have it.
-- A game being played draws its wheel again, and a couples challenge on screen that's no longer
-- allowed is skipped, with no penalty. When the two can no longer have couples challenges, their
-- answers to "are you together?" are cleared too. The caller holds both players.
create function private.refit_truth_or_dare_couple(one uuid, other uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  game public.truth_or_dare_games;
  turn public.truth_or_dare_turns;
begin
  if refit_truth_or_dare_couple.one is null or refit_truth_or_dare_couple.other is null then
    return;
  end if;

  for game in
    select g.* from public.truth_or_dare_games g
    where least(g.player_one_id, g.player_two_id) = least(refit_truth_or_dare_couple.one, refit_truth_or_dare_couple.other)
      and greatest(g.player_one_id, g.player_two_id) = greatest(refit_truth_or_dare_couple.one, refit_truth_or_dare_couple.other)
      and g.status in ('setup', 'active')
    order by g.id
    for update
  loop
    if not private.truth_or_dare_couple_available(game) then
      update public.truth_or_dare_games g
      set player_one_together_at = null, player_two_together_at = null,
          player_one_packs = '{}', player_two_packs = '{}', updated_at = now()
      where g.id = game.id
      returning g.* into game;
    end if;
    continue when game.status <> 'active';

    select t.* into turn
    from public.truth_or_dare_turns t
    where t.game_id = game.id
      and t.turn_number = game.turn_number
      and t.segment_id = 'couples_challenge'
      and t.status = 'open'
    for update;
    if found and not exists (
      select 1 from private.truth_or_dare_activities_for(game) e where e.activity_id = turn.activity_id
    ) then
      game := private.finish_truth_or_dare_turn(game, turn, 'skipped', null);
    end if;

    update public.truth_or_dare_games g
    set segments = private.truth_or_dare_segments_for(game)
    where g.id = game.id and g.status = 'active';
  end loop;
end;
$$;

revoke execute on function
  private.truth_or_dare_activity_level(smallint),
  private.truth_or_dare_couple_available(public.truth_or_dare_games),
  private.truth_or_dare_couple_ready(public.truth_or_dare_games),
  private.truth_or_dare_activities_for(public.truth_or_dare_games),
  private.draw_truth_or_dare_activity(public.truth_or_dare_games),
  private.refit_truth_or_dare_couple(uuid, uuid)
from public;

-- As in add_truth_or_dare.sql, plus the couples challenge: on the wheel only while its game can
-- draw an activity for the two.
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


-- For players: invitations ---------------------------------------------------------------------

-- A private link to invite a partner. The token is the secret part of the link: this is the only
-- time it can be read. A new invitation replaces the player's previous one, if it's waiting.
create function public.create_couple_link()
returns table (couple_id uuid, token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.couple_settings;
  new_token text := translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_');
  new_couple public.couples;
begin
  perform private.require_couples_player(me);
  perform private.take_allowance(me, 'interaction');
  if not private.has_finished_profile(me) then
    raise exception 'profile_incomplete';
  end if;
  perform private.expire_couple_invitations(me);
  if exists (select 1 from public.couple_members m where m.player_id = me) then
    raise exception 'couple_already_linked';
  end if;

  select * into settings from private.couple_settings;
  if (
    select count(*) from public.couples c
    where c.inviter_id = me
      and c.status in ('declined', 'cancelled', 'expired')
      and c.created_at > now() - interval '24 hours'
  ) >= settings.unanswered_invitations_per_day then
    raise exception 'too_many_requests';
  end if;

  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_by = me, closed_reason = 'replaced',
      updated_at = now()
  where c.inviter_id = me and c.status = 'invited';

  insert into public.couples as c (inviter_id, invited_via, invitation_token_hash, expires_at)
  values (
    me, 'link', private.hash_invitation_token(new_token),
    now() + make_interval(hours => settings.invitation_hours)
  )
  returning c.* into new_couple;

  return query select new_couple.id, new_token, new_couple.expires_at;
end;
$$;

-- What a partner link is, for whoever opened it: nothing if there's no such link, or if it's from
-- a player they can't be partners with (blocked, suspended or banned), which looks the same. Who
-- sent it is shown only while it can still be accepted, or to the player who accepted it.
create function public.check_couple_link(invitation_token text)
returns table (
  couple_id uuid,
  status text,
  expires_at timestamptz,
  is_own boolean,
  inviter_username text,
  inviter_avatar_id text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  shown text;
  inviter public.profiles;
begin
  perform private.require_couples_player(me);
  if check_couple_link.invitation_token is null then
    return;
  end if;
  perform private.take_allowance(me, 'browse');

  select c.* into couple
  from public.couples c
  where c.invitation_token_hash = private.hash_invitation_token(check_couple_link.invitation_token);
  if not found
    or (couple.inviter_id <> me and (
      private.blocked_between(me, couple.inviter_id) or private.is_restricted(couple.inviter_id)
    ))
  then
    return;
  end if;

  shown := case
    when couple.status = 'invited' and couple.expires_at <= now() then 'expired'
    when couple.status in ('linked', 'ended') and couple.partner_id = me then couple.status
    when couple.status in ('linked', 'ended') then 'used'
    else couple.status
  end;
  select p.* into inviter from public.profiles p where p.id = couple.inviter_id;

  return query select
    case when couple.inviter_id = me or couple.partner_id = me then couple.id end,
    shown,
    couple.expires_at,
    couple.inviter_id = me,
    case when shown = 'invited' or couple.partner_id = me then inviter.username end,
    case when shown = 'invited' or couple.partner_id = me then inviter.avatar_id end;
end;
$$;

-- Accepts or declines a partner link. Accepting links the two; declining tells the player who
-- sent it only that it was declined, not by whom. Declining always works, switch or not. Doing
-- the same again changes nothing.
create function public.answer_couple_link(invitation_token text, accept boolean)
returns table (couple_id uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_id uuid;
  couple public.couples;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if answer_couple_link.accept is null or answer_couple_link.invitation_token is null then
    raise exception 'invalid_request';
  end if;
  if answer_couple_link.accept then
    perform private.require_couples_player(me);
    if not private.has_finished_profile(me) then
      raise exception 'profile_incomplete';
    end if;
  end if;
  perform private.take_allowance(me, 'interaction');

  select c.id into found_id
  from public.couples c
  where c.invitation_token_hash = private.hash_invitation_token(answer_couple_link.invitation_token);
  if not found then
    raise exception 'couple_invitation_not_found';
  end if;

  select c.* into couple from public.couples c where c.id = found_id;
  if couple.inviter_id = me then
    raise exception 'own_invitation';
  end if;
  perform private.lock_players(me, couple.inviter_id);
  perform private.expire_couple_invitations(couple.inviter_id);
  select c.* into couple from public.couples c where c.id = found_id for update;

  if private.blocked_between(me, couple.inviter_id) or private.is_restricted(couple.inviter_id) then
    raise exception 'couple_invitation_not_found';
  end if;

  if couple.status in ('linked', 'ended') then
    if couple.partner_id = me then
      return query select couple.id, couple.status;
      return;
    end if;
    raise exception 'couple_invitation_used';
  end if;
  if couple.status = 'declined' and not answer_couple_link.accept then
    return query select null::uuid, couple.status;
    return;
  end if;
  if couple.status <> 'invited' then
    raise exception using message = 'couple_invitation_' || couple.status;
  end if;

  if not answer_couple_link.accept then
    update public.couples c
    set status = 'declined', closed_at = now(), closed_reason = 'declined', updated_at = now()
    where c.id = couple.id;
    return query select null::uuid, 'declined'::text;
    return;
  end if;

  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;
  couple := private.link_couple(couple, me);
  return query select couple.id, couple.status;
end;
$$;

-- Invites a friend, or the other player of an open room from an invitation link, to be the
-- player's partner. Never a match. If they've already invited the player, that's a yes from each:
-- the two are linked. Inviting the same player again returns the same invitation. A new
-- invitation replaces the player's previous one, if it's waiting. Whether the other player is
-- already in Modo Casal with someone else is never said: the invitation waits like any other.
create function public.invite_couple_partner(partner_id uuid)
returns table (couple_id uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  partner uuid := invite_couple_partner.partner_id;
  settings private.couple_settings;
  via text;
  existing public.couples;
  new_id uuid;
begin
  perform private.require_couples_player(me);
  if partner is null or partner = me then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'interaction');
  if not exists (select 1 from public.profiles p where p.id = partner) then
    raise exception 'couple_partner_not_found';
  end if;
  perform private.lock_players(me, partner);
  perform private.expire_couple_invitations(me);
  perform private.expire_couple_invitations(partner);

  if private.blocked_between(me, partner) or private.is_restricted(partner) then
    raise exception 'couple_partner_not_found';
  end if;
  via := private.couple_connection(me, partner);
  if via is null then
    raise exception 'couple_partner_not_found';
  end if;
  if exists (select 1 from public.couple_members m where m.player_id = me) then
    raise exception 'couple_already_linked';
  end if;

  -- They asked first: a yes from each.
  select c.* into existing
  from public.couples c
  where c.inviter_id = partner and c.partner_id = me and c.status = 'invited'
  for update;
  if found then
    existing := private.link_couple(existing, me);
    return query select existing.id, existing.status;
    return;
  end if;

  select c.* into existing
  from public.couples c
  where c.inviter_id = me and c.partner_id = partner and c.status = 'invited';
  if found then
    return query select existing.id, existing.status;
    return;
  end if;

  select * into settings from private.couple_settings;
  if exists (
    select 1 from public.couples c
    where c.inviter_id = me
      and c.partner_id = partner
      and c.status = 'declined'
      and c.closed_at > now() - make_interval(hours => settings.decline_cooldown_hours)
  ) then
    raise exception 'couple_request_cooldown';
  end if;
  if (
    select count(*) from public.couples c
    where c.inviter_id = me
      and c.status in ('declined', 'cancelled', 'expired')
      and c.created_at > now() - interval '24 hours'
  ) >= settings.unanswered_invitations_per_day then
    raise exception 'too_many_requests';
  end if;

  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_by = me, closed_reason = 'replaced',
      updated_at = now()
  where c.inviter_id = me and c.status = 'invited';

  insert into public.couples as c (inviter_id, partner_id, invited_via, expires_at)
  values (me, partner, via, now() + make_interval(hours => settings.invitation_hours))
  returning c.id into new_id;

  return query select new_id, 'invited'::text;
end;
$$;

-- Accepts or declines a direct invitation from the other player. Declining always works, switch
-- or not. Doing the same again changes nothing. Returns the couple's status.
create function public.answer_couple_invitation(couple_id uuid, accept boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if answer_couple_invitation.accept is null then
    raise exception 'invalid_request';
  end if;
  if answer_couple_invitation.accept then
    perform private.require_couples_player(me);
  end if;
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, answer_couple_invitation.couple_id);

  if couple.inviter_id = me then
    raise exception 'own_invitation';
  end if;
  if couple.status = 'linked' then
    perform private.require_couple(couple, false);
    return couple.status;
  end if;
  if couple.status = 'ended' then
    -- Accepted once, and over since: there's nothing to answer.
    raise exception 'couple_not_found';
  end if;
  if couple.status = 'declined' and not answer_couple_invitation.accept then
    return couple.status;
  end if;
  if couple.status <> 'invited' then
    raise exception using message = 'couple_invitation_' || couple.status;
  end if;

  if not answer_couple_invitation.accept then
    update public.couples c
    set status = 'declined', closed_at = now(), closed_by = me, closed_reason = 'declined',
        updated_at = now()
    where c.id = couple.id;
    return 'declined';
  end if;

  if private.blocked_between(me, couple.inviter_id)
    or private.is_restricted(couple.inviter_id)
    or private.couple_connection(me, couple.inviter_id) is null
  then
    raise exception 'couple_invitation_not_found';
  end if;
  couple := private.link_couple(couple, me);
  return couple.status;
end;
$$;

-- Cancels the player's own invitation, link or direct, while it's waiting. Always works, switch
-- or not. Returns the couple's status.
create function public.cancel_couple_invitation(couple_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, cancel_couple_invitation.couple_id);
  if couple.inviter_id <> me then
    raise exception 'couple_not_found';
  end if;
  if couple.status <> 'invited' then
    return couple.status;
  end if;
  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_by = me, closed_reason = 'cancelled',
      updated_at = now()
  where c.id = couple.id;
  return 'cancelled';
end;
$$;


-- For players: taking part ---------------------------------------------------------------------

-- Confirms that the player takes part in Modo Casal with their partner, having read the notice of
-- `notice_version` in `language`. Once both have, the dashboard is open to both. Confirming again
-- changes nothing. Returns whether both have confirmed.
create function public.join_couples_mode(couple_id uuid, notice_version text, language text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.couple_settings;
  couple public.couples;
begin
  perform private.require_couples_player(me);
  if join_couples_mode.notice_version is null
    or join_couples_mode.language is null
    or join_couples_mode.language not in ('pt-BR', 'en', 'es')
    or char_length(join_couples_mode.notice_version) > 40
  then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, join_couples_mode.couple_id);
  perform private.require_couple(couple, false);

  select * into settings from private.couple_settings;
  if join_couples_mode.notice_version <> settings.participation_version then
    raise exception 'couple_notice_outdated';
  end if;

  if not private.couple_consented(couple.id, me, 'participation') then
    -- An older version's, if any, is replaced.
    update public.couple_consents k
    set withdrawn_at = now()
    where k.couple_id = couple.id and k.player_id = me and k.kind = 'participation'
      and k.withdrawn_at is null;
    insert into public.couple_consents (couple_id, player_id, kind, version, language)
    values (couple.id, me, 'participation', settings.participation_version, join_couples_mode.language);
  end if;

  if private.couple_open(couple) then
    if couple.started_at is null then
      update public.couples c set started_at = now(), updated_at = now() where c.id = couple.id;
    end if;
    return true;
  end if;
  update public.couples c set updated_at = now() where c.id = couple.id;
  return false;
end;
$$;

-- Leaves Modo Casal: the player's confirmations are withdrawn, so the dashboard closes for both,
-- open sessions end, and the couples challenge leaves their wheels. The two stay linked, so the
-- player can come back by confirming again, or either can remove the link. Always works, switch
-- or not. Doing it again changes nothing.
create function public.leave_couples_mode(couple_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, leave_couples_mode.couple_id);
  if couple.status <> 'linked' then
    return couple.status;
  end if;

  update public.couple_consents k
  set withdrawn_at = now()
  where k.couple_id = couple.id and k.player_id = me and k.withdrawn_at is null;
  perform private.stop_couple_activities(couple, 'left', me);
  update public.couples c set updated_at = now() where c.id = couple.id;
  return couple.status;
end;
$$;

-- Removes the partner: the link ends for both, and what the two did in Modo Casal is deleted.
-- Always works, switch or not. Doing it again changes nothing. Returns the couple's status.
create function public.remove_couple_partner(couple_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, remove_couple_partner.couple_id);
  if couple.status <> 'linked' then
    return couple.status;
  end if;
  perform private.end_couple(couple, 'removed', me);
  return 'ended';
end;
$$;


-- For players: couples challenges --------------------------------------------------------------

-- Agrees to couples challenges with the partner, having read the notice of `notice_version` in
-- `language`. Both must, before either can start a session or the wheel can draw one. Agreeing
-- again changes nothing. Returns whether both have agreed.
create function public.join_couple_activities(couple_id uuid, notice_version text, language text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.couple_settings;
  couple public.couples;
begin
  perform private.require_couple_activities(me);
  if join_couple_activities.notice_version is null
    or join_couple_activities.language is null
    or join_couple_activities.language not in ('pt-BR', 'en', 'es')
    or char_length(join_couple_activities.notice_version) > 40
  then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, join_couple_activities.couple_id);
  perform private.require_couple(couple);

  select * into settings from private.couple_settings;
  if join_couple_activities.notice_version <> settings.activities_version then
    raise exception 'couple_notice_outdated';
  end if;

  if not private.couple_consented(couple.id, me, 'activities') then
    update public.couple_consents k
    set withdrawn_at = now()
    where k.couple_id = couple.id and k.player_id = me and k.kind = 'activities'
      and k.withdrawn_at is null;
    insert into public.couple_consents (couple_id, player_id, kind, version, language)
    values (couple.id, me, 'activities', settings.activities_version, join_couple_activities.language);
  end if;
  update public.couples c set updated_at = now() where c.id = couple.id;
  perform private.refit_truth_or_dare_couple(couple.inviter_id, couple.partner_id);
  return private.couple_activities_open(couple);
end;
$$;

-- Withdraws the player's agreement to couples challenges: an open session ends, and the couples
-- challenge leaves the two's wheels. Always works, switch or not. Doing it again changes
-- nothing.
create function public.leave_couple_activities(couple_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, leave_couple_activities.couple_id);
  if couple.status <> 'linked' then
    return;
  end if;
  update public.couple_consents k
  set withdrawn_at = now()
  where k.couple_id = couple.id and k.player_id = me and k.kind = 'activities'
    and k.withdrawn_at is null;
  perform private.stop_couple_activities(couple, 'consent_withdrawn', me);
  update public.couples c set updated_at = now() where c.id = couple.id;
end;
$$;

-- The focuses the player is open to in couples challenges, at least one. Private: the partner
-- never learns them, only that some activities don't come up. A card on screen about a focus now
-- left out is withdrawn.
create function public.set_couple_focuses(couple_id uuid, focuses text[])
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  chosen text[];
  open_session public.couple_sessions;
begin
  perform private.require_couples_player(me);
  if set_couple_focuses.focuses is null then
    raise exception 'invalid_request';
  end if;
  chosen := array(select distinct f from unnest(set_couple_focuses.focuses) f order by f);
  if cardinality(chosen) = 0
    or not chosen <@ array['connection', 'affection', 'communication', 'trust', 'comfort', 'romance']
  then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'settings');
  couple := private.lock_couple(me, set_couple_focuses.couple_id);
  perform private.require_couple(couple);

  update public.couple_members m
  set focuses = chosen, updated_at = now()
  where m.couple_id = couple.id and m.player_id = me;

  select s.* into open_session
  from public.couple_sessions s
  where s.couple_id = couple.id and s.status = 'active'
  for update;
  if found then
    perform private.fit_couple_session(open_session, couple);
  end if;
  perform private.refit_truth_or_dare_couple(couple.inviter_id, couple.partner_id);
  return chosen;
end;
$$;

-- Starts a session of couples challenges, or returns the one already open. Both partners then
-- join it, each choosing a level and saying they're together.
create function public.start_couple_session(couple_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  existing uuid;
  new_id uuid;
begin
  perform private.require_couple_activities(me);
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, start_couple_session.couple_id);
  perform private.require_couple(couple);
  if not private.couple_activities_open(couple) then
    raise exception 'couple_activities_not_joined';
  end if;
  perform private.expire_couple_sessions(couple.id);

  select s.id into existing
  from public.couple_sessions s
  where s.couple_id = couple.id and s.status in ('waiting', 'active');
  if found then
    return existing;
  end if;

  insert into public.couple_sessions as s (couple_id, player_one_id, player_two_id)
  values (couple.id, me, private.couple_partner(couple, me))
  returning s.id into new_id;
  return new_id;
end;
$$;

-- Joins a session, or changes the player's choice in it: `level` (1 to 3, privately), that the
-- two are `together` (it must be true), and the packs the player's app can show. Once both have
-- joined, the session plays at the lower of the two levels. A lower level takes effect at once;
-- a higher one only goes as far as the partner's choice. Returns the session's status and level.
create function public.join_couple_session(session_id uuid, level integer, together boolean, packs text[])
returns table (status text, session_level smallint)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  activity_session public.couple_sessions;
  couple public.couples;
  chosen smallint;
  shown text[];
begin
  perform private.require_couple_activities(me);
  if join_couple_session.level is null
    or join_couple_session.level not between 1 and 3
    or join_couple_session.together is null
    or not join_couple_session.together
    or join_couple_session.packs is null
    or cardinality(join_couple_session.packs) > 20
  then
    raise exception 'invalid_request';
  end if;
  chosen := join_couple_session.level::smallint;
  shown := array(
    select p.id from public.couple_activity_packs p
    where p.id = any (join_couple_session.packs) order by p.id
  );
  perform private.take_allowance(me, 'interaction');
  activity_session := private.lock_couple_session(me, join_couple_session.session_id);
  select c.* into couple from public.couples c where c.id = activity_session.couple_id;
  perform private.require_couple(couple);
  if not private.couple_activities_open(couple) then
    raise exception 'couple_activities_not_joined';
  end if;
  if activity_session.status = 'ended' then
    raise exception 'couple_session_over';
  end if;
  if chosen > private.couple_max_level(me) then
    raise exception 'couple_level_unavailable';
  end if;

  update public.couple_sessions s
  set player_one_level = case when s.player_one_id = me then chosen else s.player_one_level end,
      player_one_together_at = case when s.player_one_id = me
        then coalesce(s.player_one_together_at, now()) else s.player_one_together_at end,
      player_one_packs = case when s.player_one_id = me then shown else s.player_one_packs end,
      player_two_level = case when s.player_two_id = me then chosen else s.player_two_level end,
      player_two_together_at = case when s.player_two_id = me
        then coalesce(s.player_two_together_at, now()) else s.player_two_together_at end,
      player_two_packs = case when s.player_two_id = me then shown else s.player_two_packs end,
      -- One statement, so the session is never above either player's choice.
      level = case when s.status = 'active' then least(
          s.level,
          case when s.player_one_id = me then chosen else s.player_one_level end,
          case when s.player_two_id = me then chosen else s.player_two_level end
        ) else s.level end,
      updated_at = now()
  where s.id = activity_session.id
  returning s.* into activity_session;

  if activity_session.player_one_level is not null and activity_session.player_two_level is not null then
    update public.couple_sessions s
    set status = 'active',
        level = least(
          s.player_one_level, s.player_two_level,
          private.couple_max_level(s.player_one_id), private.couple_max_level(s.player_two_id)
        ),
        started_at = coalesce(s.started_at, now())
    where s.id = activity_session.id
    returning s.* into activity_session;
    activity_session := private.fit_couple_session(activity_session, couple);
  end if;

  return query select activity_session.status, activity_session.level;
end;
$$;

-- Draws card `card_number`, the next one, once the one on screen is done, skipped or withdrawn.
-- The server picks it, so both partners see the same. Drawing the same number again returns the
-- same card.
create function public.draw_couple_activity(session_id uuid, card_number integer)
returns table (drawn_card integer, activity_id text, card_status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  activity_session public.couple_sessions;
  couple public.couples;
  card public.couple_session_cards;
  drawn text;
begin
  perform private.require_couple_activities(me);
  if draw_couple_activity.card_number is null then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);
  activity_session := private.lock_couple_session(me, draw_couple_activity.session_id);

  select k.* into card
  from public.couple_session_cards k
  where k.session_id = activity_session.id and k.card_number = draw_couple_activity.card_number;
  if found then
    return query select card.card_number, card.activity_id, card.status;
    return;
  end if;

  select c.* into couple from public.couples c where c.id = activity_session.couple_id;
  perform private.require_couple(couple);
  if not private.couple_activities_open(couple) then
    raise exception 'couple_activities_not_joined';
  end if;
  if activity_session.status = 'waiting' then
    raise exception 'couple_session_not_started';
  end if;
  if activity_session.status = 'ended' then
    raise exception 'couple_session_over';
  end if;
  if draw_couple_activity.card_number <> activity_session.card_number + 1 then
    raise exception 'turn_over';
  end if;

  activity_session := private.fit_couple_session(activity_session, couple);
  if exists (
    select 1 from public.couple_session_cards k
    where k.session_id = activity_session.id
      and k.card_number = activity_session.card_number
      and k.status = 'open'
  ) then
    -- The card on screen first: done or skipped.
    raise exception 'invalid_request';
  end if;

  drawn := private.draw_couple_activity(activity_session, couple);
  if drawn is null then
    raise exception 'couple_no_activities';
  end if;

  insert into public.couple_session_cards as k (session_id, card_number, activity_id, level, drawn_by)
  values (activity_session.id, draw_couple_activity.card_number, drawn, activity_session.level, me)
  returning k.* into card;
  update public.couple_sessions s
  set card_number = card.card_number, updated_at = now()
  where s.id = activity_session.id;

  return query select card.card_number, card.activity_id, card.status;
end;
$$;

-- Ends card `card_number`: 'done' or 'skipped', by either partner, whenever they like, with no
-- penalty. Ending it the same way again changes nothing. Returns the card's status.
create function public.resolve_couple_activity(session_id uuid, card_number integer, outcome text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  activity_session public.couple_sessions;
  couple public.couples;
  card public.couple_session_cards;
begin
  perform private.require_couple_activities(me);
  if resolve_couple_activity.outcome is null
    or resolve_couple_activity.outcome not in ('done', 'skipped')
    or resolve_couple_activity.card_number is null
  then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);
  activity_session := private.lock_couple_session(me, resolve_couple_activity.session_id);

  select k.* into card
  from public.couple_session_cards k
  where k.session_id = activity_session.id and k.card_number = resolve_couple_activity.card_number
  for update;
  if not found then
    raise exception 'invalid_request';
  end if;
  if card.status <> 'open' then
    if card.status = resolve_couple_activity.outcome then
      return card.status;
    end if;
    raise exception 'turn_over';
  end if;

  select c.* into couple from public.couples c where c.id = activity_session.couple_id;
  perform private.require_couple(couple);
  if activity_session.status <> 'active' then
    raise exception 'couple_session_over';
  end if;
  activity_session := private.fit_couple_session(activity_session, couple);
  select k.* into card from public.couple_session_cards k where k.id = card.id;
  if card.status <> 'open' then
    -- Withdrawn just now: it's no longer one the two can have.
    return card.status;
  end if;

  update public.couple_session_cards k
  set status = resolve_couple_activity.outcome, resolved_by = me, resolved_at = now()
  where k.id = card.id;
  update public.couple_sessions s set updated_at = now() where s.id = activity_session.id;
  return resolve_couple_activity.outcome;
end;
$$;

-- Ends a session, for both, whenever either likes. Always works, switch or not. Ending it again
-- changes nothing.
create function public.end_couple_session(session_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  activity_session public.couple_sessions;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');
  activity_session := private.lock_couple_session(me, end_couple_session.session_id);
  if activity_session.status = 'ended' then
    return activity_session.status;
  end if;
  update public.couple_sessions s
  set status = 'ended', ended_at = now(), ended_by = me, end_reason = 'ended', updated_at = now()
  where s.id = activity_session.id;
  return 'ended';
end;
$$;


-- For players: the card game -------------------------------------------------------------------

-- A card-game room for the two partners: their open one, if they have one, or a new one, made as
-- an invitation from the player that the partner accepted, since both already agreed to play
-- together in Modo Casal. Returns the room.
create function public.open_couple_room(couple_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  partner uuid;
  room uuid;
  invitation uuid;
begin
  perform private.require_couples_player(me);
  perform private.take_allowance(me, 'interaction');
  couple := private.lock_couple(me, open_couple_room.couple_id);
  perform private.require_couple(couple);
  partner := private.couple_partner(couple, me);

  select r.id into room
  from public.game_rooms r
  where r.status = 'active'
    and r.invitation_id is not null
    and r.game = 'cards'
    and ((r.player_one_id = me and r.player_two_id = partner)
      or (r.player_one_id = partner and r.player_two_id = me))
  order by r.created_at desc
  limit 1;
  if found then
    return room;
  end if;

  insert into public.game_invitations as i (
    inviter_id, invitation_token_hash, status, accepted_by, accepted_at, opened_in_couples_mode
  )
  values (
    me,
    -- A token nobody is given: the invitation is accepted already.
    private.hash_invitation_token(
      translate(encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_')
    ),
    'accepted', partner, now(), true
  )
  returning i.id into invitation;

  insert into public.game_rooms as r (player_one_id, player_two_id, invitation_id)
  values (me, partner, invitation)
  returning r.id into room;
  return room;
end;
$$;


-- For players: reading -------------------------------------------------------------------------

-- The player's couples: their partner, if they have one; the invitations waiting, sent and
-- received; and those that ended or came to nothing recently, so the app can say so. Never one
-- with a player they've blocked or who has blocked them, or who is suspended or banned.
create function public.get_my_couples()
returns table (
  couple_id uuid,
  status text,
  invited_by_me boolean,
  invited_via text,
  partner_id uuid,
  partner_username text,
  partner_avatar_id text,
  my_joined boolean,
  partner_joined boolean,
  my_activities boolean,
  partner_activities boolean,
  my_focuses text[],
  my_max_level smallint,
  both_in_area boolean,
  match_id uuid,
  room_id uuid,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  started_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  perform private.require_couples_player(me);
  perform private.take_allowance(me, 'browse');

  return query
    select f.*
    from public.couples c
    cross join private.couple_settings settings
    cross join lateral private.couple_for(me, c) f
    where me in (c.inviter_id, c.partner_id)
      and (
        c.status in ('invited', 'linked')
        or c.closed_at > now() - make_interval(days => settings.keep_ended_days)
      )
      and (
        c.partner_id is null
        or (
          not private.blocked_between(c.inviter_id, c.partner_id)
          and not private.is_restricted(private.couple_partner(c, me))
        )
      )
    order by (c.status = 'linked') desc, (c.status = 'invited') desc, c.updated_at desc
    limit 20;
end;
$$;

-- A couple's sessions of couples challenges: the one open first, then the latest 20 ended, with
-- what each partner may see. Never the partner's level: only whether they've joined. An open
-- session is kept within what both can have first.
create function public.get_couple_sessions(couple_id uuid)
returns table (
  session_id uuid,
  status text,
  started_by_me boolean,
  level smallint,
  my_level smallint,
  my_joined boolean,
  partner_joined boolean,
  card_number integer,
  card_activity_id text,
  card_status text,
  done_count integer,
  skipped_count integer,
  my_max_level smallint,
  created_at timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  ended_by_me boolean,
  updated_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  open_session public.couple_sessions;
begin
  perform private.require_couple_activities(me);
  perform private.take_allowance(me, 'conversation');

  select c.* into couple
  from public.couples c
  where c.id = get_couple_sessions.couple_id and me in (c.inviter_id, c.partner_id);
  if not found or not private.couple_connected(couple) then
    raise exception 'couple_not_found';
  end if;
  if not private.couple_open(couple) then
    raise exception 'couple_not_joined';
  end if;

  -- Lapses: an age check that ran out, for instance, withdraws a card from a restricted pack,
  -- and a session nobody has used for a while ends.
  if exists (
    select 1 from public.couple_sessions s
    where s.couple_id = couple.id and s.status in ('waiting', 'active')
  ) then
    perform private.lock_players(couple.inviter_id, couple.partner_id);
    perform 1 from public.couples c where c.id = couple.id for update;
    perform private.expire_couple_sessions(couple.id);
    select s.* into open_session
    from public.couple_sessions s
    where s.couple_id = couple.id and s.status = 'active'
    for update;
    if found then
      perform private.fit_couple_session(open_session, couple);
    end if;
  end if;

  return query
    select
      s.id,
      s.status,
      s.player_one_id = me,
      s.level,
      case when s.player_one_id = me then s.player_one_level else s.player_two_level end,
      (case when s.player_one_id = me then s.player_one_level else s.player_two_level end) is not null,
      (case when s.player_one_id = me then s.player_two_level else s.player_one_level end) is not null,
      s.card_number,
      k.activity_id,
      k.status,
      coalesce(counts.done, 0)::integer,
      coalesce(counts.skipped, 0)::integer,
      private.couple_max_level(me),
      s.created_at,
      s.started_at,
      s.ended_at,
      coalesce(s.ended_by = me, false),
      s.updated_at
    from public.couple_sessions s
    left join public.couple_session_cards k
      on k.session_id = s.id and k.card_number = s.card_number
    left join lateral (
      select
        count(*) filter (where c.status = 'done') as done,
        count(*) filter (where c.status = 'skipped') as skipped
      from public.couple_session_cards c
      where c.session_id = s.id
    ) as counts on true
    where s.couple_id = couple.id
    order by (s.status <> 'ended') desc, s.created_at desc
    limit 21;
end;
$$;

-- Everything the two partners have played together, the latest first: card games and
-- Tic-tac-toe in their rooms, Entre Nós quizzes and Verdade ou Desafio games they finished, and
-- couples challenges. `result` is 'won', 'lost' or 'draw' for Tic-tac-toe, 'completed' for a game
-- played to the end, 'ended' for one that stopped before. `detail` is how many answers were the
-- same in a quiz, and how many were done in Verdade ou Desafio and couples challenges.
create function public.get_couple_history(couple_id uuid)
returns table (
  game text,
  id uuid,
  result text,
  detail integer,
  started_at timestamptz,
  finished_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  partner uuid;
begin
  perform private.require_couples_player(me);
  perform private.take_allowance(me, 'conversation');
  select c.* into couple
  from public.couples c
  where c.id = get_couple_history.couple_id and me in (c.inviter_id, c.partner_id);
  if not found or not private.couple_connected(couple) then
    raise exception 'couple_not_found';
  end if;
  if not private.couple_open(couple) then
    raise exception 'couple_not_joined';
  end if;
  partner := private.couple_partner(couple, me);

  return query
    select h.game, h.id, h.result, h.detail, h.started_at, h.finished_at
    from (
      select 'cards'::text as game, s.room_id as id,
        case when s.status = 'completed' then 'completed' else 'ended' end as result,
        null::integer as detail, s.started_at, s.finished_at
      from public.game_sessions s
      join public.game_rooms r on r.id = s.room_id
      where me in (r.player_one_id, r.player_two_id)
        and partner in (r.player_one_id, r.player_two_id)
        and s.status in ('completed', 'abandoned')
        and s.started_at is not null
      union all
      select 'tic_tac_toe'::text, g.room_id,
        case
          when g.status = 'draw' then 'draw'
          when g.status = 'completed' and g.winner_id = me then 'won'
          when g.status = 'completed' then 'lost'
          else 'ended'
        end,
        null::integer, g.started_at, g.finished_at
      from public.tic_tac_toe_games g
      join public.game_rooms r on r.id = g.room_id
      where me in (r.player_one_id, r.player_two_id)
        and partner in (r.player_one_id, r.player_two_id)
        and g.status in ('completed', 'draw', 'abandoned')
        and g.started_at is not null
      union all
      select 'quiz'::text, q.id, 'completed'::text,
        (
          select count(*)::integer
          from public.quiz_answers a
          join public.quiz_answers b
            on b.session_id = a.session_id and b.question_number = a.question_number
          where a.session_id = q.id and a.player_id = me and b.player_id = partner
            and a.option_id = b.option_id
        ),
        q.accepted_at, q.completed_at
      from public.quiz_sessions q
      where q.status = 'completed'
        and least(q.player_one_id, q.player_two_id) = least(me, partner)
        and greatest(q.player_one_id, q.player_two_id) = greatest(me, partner)
      union all
      select 'truth_or_dare'::text, t.id,
        case when t.status = 'completed' then 'completed' else 'ended' end,
        (
          select count(*)::integer from public.truth_or_dare_turns u
          where u.game_id = t.id and u.status = 'done'
        ),
        t.started_at, coalesce(t.completed_at, t.closed_at)
      from public.truth_or_dare_games t
      where t.started_at is not null
        and t.status in ('completed', 'ended')
        and least(t.player_one_id, t.player_two_id) = least(me, partner)
        and greatest(t.player_one_id, t.player_two_id) = greatest(me, partner)
      union all
      select 'couple_activities'::text, s.id, 'ended'::text,
        (
          select count(*)::integer from public.couple_session_cards k
          where k.session_id = s.id and k.status = 'done'
        ),
        s.started_at, s.ended_at
      from public.couple_sessions s
      where s.couple_id = couple.id and s.status = 'ended' and s.started_at is not null
    ) h
    where h.finished_at is not null
    order by h.finished_at desc, h.id
    limit 30;
end;
$$;

-- What the two partners' completed Entre Nós quizzes say, by category: how many questions both
-- answered, how many the same, and in how many quizzes. Only theirs, and only to them.
create function public.get_couple_insights(couple_id uuid)
returns table (category_id text, questions integer, same integer, quizzes integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  partner uuid;
begin
  perform private.require_couples_player(me);
  perform private.take_allowance(me, 'conversation');
  select c.* into couple
  from public.couples c
  where c.id = get_couple_insights.couple_id and me in (c.inviter_id, c.partner_id);
  if not found or not private.couple_connected(couple) then
    raise exception 'couple_not_found';
  end if;
  if not private.couple_open(couple) then
    raise exception 'couple_not_joined';
  end if;
  partner := private.couple_partner(couple, me);

  return query
    select q.category_id,
      count(*)::integer,
      (count(*) filter (where a.option_id = b.option_id))::integer,
      (count(distinct s.id))::integer
    from public.quiz_sessions s
    join public.quiz_answers a on a.session_id = s.id and a.player_id = me
    join public.quiz_answers b
      on b.session_id = s.id and b.player_id = partner and b.question_number = a.question_number
    join public.quiz_questions q on q.id = a.question_id
    where s.status = 'completed'
      and least(s.player_one_id, s.player_two_id) = least(me, partner)
      and greatest(s.player_one_id, s.player_two_id) = greatest(me, partner)
    group by q.category_id
    order by q.category_id;
end;
$$;


-- For players: Verdade ou Desafio --------------------------------------------------------------

-- Whether a game's couples challenge is something the two could have (they're a couple in Modo
-- Casal, with couples challenges open to both), and whether each has said, for this game, that
-- they're together.
create function public.get_truth_or_dare_couple(game_id uuid)
returns table (available boolean, my_together boolean, partner_together boolean)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
begin
  perform private.require_truth_or_dare_player(me);
  select g.* into game
  from public.truth_or_dare_games g
  where g.id = get_truth_or_dare_couple.game_id and me in (g.player_one_id, g.player_two_id);
  if not found then
    raise exception 'truth_or_dare_not_found';
  end if;

  return query select
    private.truth_or_dare_couple_available(game),
    case when game.player_one_id = me then game.player_one_together_at
      else game.player_two_together_at end is not null,
    case when game.player_one_id = me then game.player_two_together_at
      else game.player_one_together_at end is not null;
end;
$$;

-- Says, for a game being set up or played, whether the two are together, in the same place, and
-- the packs the player's app can show. Once both say yes, the couples challenge can come up on
-- the wheel. Saying no takes it off at once, and skips one on screen. Only for a couple who both
-- agreed to couples challenges. Returns the segments on the game's wheel.
create function public.set_truth_or_dare_together(game_id uuid, together boolean, packs text[])
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  shown text[];
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if set_truth_or_dare_together.together is null
    or set_truth_or_dare_together.packs is null
    or cardinality(set_truth_or_dare_together.packs) > 20
  then
    raise exception 'invalid_request';
  end if;
  if set_truth_or_dare_together.together then
    perform private.require_truth_or_dare_player(me);
  end if;
  shown := array(
    select p.id from public.couple_activity_packs p
    where p.id = any (set_truth_or_dare_together.packs) order by p.id
  );
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, set_truth_or_dare_together.game_id);

  if set_truth_or_dare_together.together then
    if game.status not in ('setup', 'active') then
      perform private.require_truth_or_dare_active(game);
    end if;
    if not private.truth_or_dare_connected(game) then
      raise exception 'truth_or_dare_not_found';
    end if;
    if not private.truth_or_dare_couple_available(game) then
      raise exception 'couple_activities_not_joined';
    end if;
  elsif game.status not in ('setup', 'active') then
    return game.segments;
  end if;

  update public.truth_or_dare_games g
  set player_one_together_at = case when g.player_one_id <> me then g.player_one_together_at
        when set_truth_or_dare_together.together then coalesce(g.player_one_together_at, now()) end,
      player_one_packs = case when g.player_one_id <> me then g.player_one_packs
        when set_truth_or_dare_together.together then shown else '{}' end,
      player_two_together_at = case when g.player_two_id <> me then g.player_two_together_at
        when set_truth_or_dare_together.together then coalesce(g.player_two_together_at, now()) end,
      player_two_packs = case when g.player_two_id <> me then g.player_two_packs
        when set_truth_or_dare_together.together then shown else '{}' end,
      updated_at = now()
  where g.id = game.id
  returning g.* into game;

  perform private.refit_truth_or_dare_couple(game.player_one_id, game.player_two_id);
  select g.* into game from public.truth_or_dare_games g where g.id = game.id;
  return game.segments;
end;
$$;

-- As in add_truth_or_dare.sql, plus the couples challenge, which draws an activity; the result
-- says which (activity_id), so it's dropped and created again.
drop function public.spin_truth_or_dare(uuid, integer);

create function public.spin_truth_or_dare(game_id uuid, turn_number integer)
returns table (
  spun_turn integer,
  segment_id text,
  landing real,
  turn_status text,
  prompt_id text,
  activity_id text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  game public.truth_or_dare_games;
  existing public.truth_or_dare_turns;
  segment public.truth_or_dare_segments;
  wheel text[];
  chosen text;
  drawn text;
  activity text;
begin
  perform private.require_truth_or_dare_player(me);
  if spin_truth_or_dare.turn_number is null then
    raise exception 'invalid_request';
  end if;
  perform private.count_game_action(me);
  game := private.lock_truth_or_dare(me, spin_truth_or_dare.game_id);

  -- The same spin again (a second tap, a retry): the same result, whatever has happened since.
  select t.* into existing
  from public.truth_or_dare_turns t
  where t.game_id = game.id and t.turn_number = spin_truth_or_dare.turn_number;
  if found then
    if existing.player_id <> me then
      raise exception 'not_your_turn';
    end if;
    return query select existing.turn_number, existing.segment_id, existing.landing,
      existing.status, existing.prompt_id, existing.activity_id;
    return;
  end if;

  perform private.require_truth_or_dare_active(game);
  if spin_truth_or_dare.turn_number <> game.turn_number then
    raise exception 'turn_over';
  end if;
  if private.truth_or_dare_turn_player(game, game.turn_number) <> me then
    raise exception 'not_your_turn';
  end if;

  game := private.fit_truth_or_dare(game);
  wheel := private.truth_or_dare_segments_for(game);
  if wheel is distinct from game.segments then
    update public.truth_or_dare_games g set segments = wheel where g.id = game.id;
  end if;
  if cardinality(wheel) = 0 then
    raise exception 'invalid_request';
  end if;

  -- Once, here: random() in a query's condition would be drawn again for every row.
  chosen := wheel[1 + floor(random() * cardinality(wheel))::integer];
  select s.* into segment from public.truth_or_dare_segments s where s.id = chosen;

  if segment.prompt_kind is not null then
    drawn := private.draw_truth_or_dare_prompt(game, segment.prompt_kind, game.level);
  elsif segment.id = 'couples_challenge' then
    activity := private.draw_truth_or_dare_activity(game);
  end if;

  insert into public.truth_or_dare_turns as t (
    game_id, turn_number, player_id, segment_id, landing, prompt_id, activity_id, level, status
  )
  values (
    game.id, game.turn_number, me, segment.id,
    -- Away from the edges, so it's clear where it stopped.
    (0.15 + random() * 0.7)::real,
    drawn, activity, game.level,
    case when drawn is null and activity is null then 'choosing' else 'open' end
  )
  returning t.* into existing;

  update public.truth_or_dare_games g set updated_at = now() where g.id = game.id;

  return query select existing.turn_number, existing.segment_id, existing.landing,
    existing.status, existing.prompt_id, existing.activity_id;
end;
$$;

-- As in add_truth_or_dare.sql, plus each turn's activity, for a couples challenge.
drop function public.get_truth_or_dare_turns(uuid);

create function public.get_truth_or_dare_turns(game_id uuid)
returns table (
  turn_number integer,
  by_me boolean,
  segment_id text,
  landing real,
  chosen_kind text,
  prompt_id text,
  activity_id text,
  level smallint,
  status text,
  resolved_by_me boolean,
  spun_at timestamptz,
  resolved_at timestamptz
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
  where g.id = get_truth_or_dare_turns.game_id and me in (g.player_one_id, g.player_two_id);
  if not found or not private.truth_or_dare_connected(game) then
    raise exception 'truth_or_dare_not_found';
  end if;

  return query
    select t.turn_number, t.player_id = me, t.segment_id, t.landing, t.chosen_kind, t.prompt_id,
      t.activity_id, t.level, t.status, coalesce(t.resolved_by = me, false), t.spun_at,
      t.resolved_at
    from public.truth_or_dare_turns t
    where t.game_id = game.id
    order by t.turn_number;
end;
$$;


-- Who can run what -----------------------------------------------------------------------------

revoke execute on function
  public.create_couple_link(),
  public.check_couple_link(text),
  public.answer_couple_link(text, boolean),
  public.invite_couple_partner(uuid),
  public.answer_couple_invitation(uuid, boolean),
  public.cancel_couple_invitation(uuid),
  public.join_couples_mode(uuid, text, text),
  public.leave_couples_mode(uuid),
  public.remove_couple_partner(uuid),
  public.join_couple_activities(uuid, text, text),
  public.leave_couple_activities(uuid),
  public.set_couple_focuses(uuid, text[]),
  public.start_couple_session(uuid),
  public.join_couple_session(uuid, integer, boolean, text[]),
  public.draw_couple_activity(uuid, integer),
  public.resolve_couple_activity(uuid, integer, text),
  public.end_couple_session(uuid),
  public.open_couple_room(uuid),
  public.get_my_couples(),
  public.get_couple_sessions(uuid),
  public.get_couple_history(uuid),
  public.get_couple_insights(uuid),
  public.get_truth_or_dare_couple(uuid),
  public.set_truth_or_dare_together(uuid, boolean, text[]),
  public.spin_truth_or_dare(uuid, integer),
  public.get_truth_or_dare_turns(uuid)
from public, anon, authenticated;

grant execute on function
  public.create_couple_link(),
  public.check_couple_link(text),
  public.answer_couple_link(text, boolean),
  public.invite_couple_partner(uuid),
  public.answer_couple_invitation(uuid, boolean),
  public.cancel_couple_invitation(uuid),
  public.join_couples_mode(uuid, text, text),
  public.leave_couples_mode(uuid),
  public.remove_couple_partner(uuid),
  public.join_couple_activities(uuid, text, text),
  public.leave_couple_activities(uuid),
  public.set_couple_focuses(uuid, text[]),
  public.start_couple_session(uuid),
  public.join_couple_session(uuid, integer, boolean, text[]),
  public.draw_couple_activity(uuid, integer),
  public.resolve_couple_activity(uuid, integer, text),
  public.end_couple_session(uuid),
  public.open_couple_room(uuid),
  public.get_my_couples(),
  public.get_couple_sessions(uuid),
  public.get_couple_history(uuid),
  public.get_couple_insights(uuid),
  public.get_truth_or_dare_couple(uuid),
  public.set_truth_or_dare_together(uuid, boolean, text[]),
  public.spin_truth_or_dare(uuid, integer),
  public.get_truth_or_dare_turns(uuid)
to authenticated;


-- What's available -----------------------------------------------------------------------------

-- As in add_truth_or_dare.sql, plus Modo Casal and its couples challenges: whether the switches
-- are on and the player isn't suspended or banned. Whom they can be partners with is for the
-- functions above to say.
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
        and not private.is_restricted(me);
end;
$$;


-- When two players can no longer be partners ---------------------------------------------------

-- A block: their couple ends, and invitations between them are cancelled. Blocks are made only by
-- block_player(), which locks the two players first, as the functions above do.
create function private.end_couple_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  couple public.couples;
begin
  couple := private.couple_of(new.blocker_id, new.blocked_id);
  if couple.id is not null then
    perform private.end_couple(couple, 'blocked', new.blocker_id);
  end if;
  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_reason = 'blocked', updated_at = now()
  where c.status = 'invited'
    and ((c.inviter_id = new.blocker_id and c.partner_id = new.blocked_id)
      or (c.inviter_id = new.blocked_id and c.partner_id = new.blocker_id));
  return null;
end;
$$;

-- A suspension or ban in force now: the player's couple ends, and their invitations, sent and
-- received, are cancelled.
create function private.end_couple_on_restriction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  couple public.couples;
begin
  if new.lifted_at is not null
    or new.starts_at > clock_timestamp()
    or (new.ends_at is not null and new.ends_at <= clock_timestamp())
  then
    return null;
  end if;

  for couple in
    select c.* from public.couples c
    where c.status = 'linked' and new.user_id in (c.inviter_id, c.partner_id)
    for update
  loop
    perform private.end_couple(couple, 'restricted', null);
  end loop;
  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_reason = 'restricted', updated_at = now()
  where c.status = 'invited' and new.user_id in (c.inviter_id, c.partner_id);
  return null;
end;
$$;

-- Two players are no longer friends: their couple ends, and a direct invitation between them is
-- cancelled. Removing a friend locks the two players first.
create function private.end_couple_with_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  couple public.couples;
begin
  couple := private.couple_of(old.player_one_id, old.player_two_id);
  if couple.id is not null then
    perform private.end_couple(couple, 'friend_removed', null);
  end if;
  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_reason = 'friend_removed', updated_at = now()
  where c.status = 'invited'
    and c.invited_via = 'friend'
    and least(c.inviter_id, c.partner_id) = old.player_one_id
    and greatest(c.inviter_id, c.partner_id) = old.player_two_id;
  return null;
end;
$$;

-- An age check recorded, changed or deleted, or the area's guidelines agreed or withdrawn: the
-- player's open session is kept within what the two can have at once, so a card from a
-- restricted pack doesn't stay on screen.
create function private.fit_couple_sessions_for(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
declare
  open_session public.couple_sessions;
  couple public.couples;
begin
  for open_session in
    select s.* from public.couple_sessions s
    where s.status = 'active' and fit_couple_sessions_for.player in (s.player_one_id, s.player_two_id)
    for update
  loop
    select c.* into couple from public.couples c where c.id = open_session.couple_id;
    perform private.fit_couple_session(open_session, couple);
  end loop;
end;
$$;

create function private.fit_couple_sessions_on_age_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    perform private.fit_couple_sessions_for(old.user_id);
  end if;
  if tg_op = 'INSERT' or (tg_op = 'UPDATE' and new.user_id <> old.user_id) then
    perform private.fit_couple_sessions_for(new.user_id);
  end if;
  return null;
end;
$$;

create function private.fit_couple_sessions_on_agreement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.fit_couple_sessions_for(new.player_id);
  return null;
end;
$$;

revoke execute on function
  private.end_couple_on_block(),
  private.end_couple_on_restriction(),
  private.end_couple_with_friendship(),
  private.fit_couple_sessions_for(uuid),
  private.fit_couple_sessions_on_age_check(),
  private.fit_couple_sessions_on_agreement()
from public;

create trigger end_couple_on_block
  after insert on public.player_blocks
  for each row execute function private.end_couple_on_block();

create trigger end_couple_on_restriction
  after insert or update on public.moderation_actions
  for each row execute function private.end_couple_on_restriction();

create trigger end_couple_with_friendship
  after delete on public.friendships
  for each row execute function private.end_couple_with_friendship();

create trigger fit_couple_sessions_on_age_check
  after insert or update or delete on public.age_verifications
  for each row execute function private.fit_couple_sessions_on_age_check();

create trigger fit_couple_sessions_on_agreement
  after insert or update on private.area_agreements
  for each row execute function private.fit_couple_sessions_on_agreement();


-- Live updates ---------------------------------------------------------------------------------

-- On each player's private channel, 'player:<id>', which only they can join
-- (send_live_updates_privately.sql). As always, the message is empty: its event, 'couple', tells
-- the app to read the player's couples, and what it's showing, again, through the functions
-- above. A link nobody has accepted tells only the player who made it.
create function private.announce_couple_players(one uuid, other uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if one is not null then
    perform realtime.send('{}'::jsonb, 'couple', 'player:' || one::text, true);
  end if;
  if other is not null and other is distinct from one then
    perform realtime.send('{}'::jsonb, 'couple', 'player:' || other::text, true);
  end if;
end;
$$;

create function private.announce_couple()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    perform private.announce_couple_players(old.inviter_id, old.partner_id);
  else
    perform private.announce_couple_players(new.inviter_id, new.partner_id);
    -- A link accepted: its partner is new.
    if tg_op = 'UPDATE' and old.partner_id is distinct from new.partner_id then
      perform private.announce_couple_players(old.partner_id, null);
    end if;
  end if;
  return null;
end;
$$;

-- A change to a couple's members, confirmations or sessions: both partners are told.
create function private.announce_couple_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  couple_id uuid;
  players record;
begin
  if tg_table_name = 'couple_session_cards' then
    select s.couple_id into couple_id
    from public.couple_sessions s
    where s.id = case when tg_op = 'DELETE' then old.session_id else new.session_id end;
  elsif tg_op = 'DELETE' then
    couple_id := old.couple_id;
  else
    couple_id := new.couple_id;
  end if;

  select c.inviter_id, c.partner_id into players from public.couples c where c.id = couple_id;
  if found then
    perform private.announce_couple_players(players.inviter_id, players.partner_id);
  end if;
  return null;
end;
$$;

revoke execute on function
  private.announce_couple_players(uuid, uuid),
  private.announce_couple(),
  private.announce_couple_change()
from public;

create trigger announce_couple
  after insert or update or delete on public.couples
  for each row execute function private.announce_couple();

create trigger announce_couple_member
  after insert or update or delete on public.couple_members
  for each row execute function private.announce_couple_change();

create trigger announce_couple_consent
  after insert or update on public.couple_consents
  for each row execute function private.announce_couple_change();

create trigger announce_couple_session
  after insert or update on public.couple_sessions
  for each row execute function private.announce_couple_change();

create trigger announce_couple_card
  after insert or update on public.couple_session_cards
  for each row execute function private.announce_couple_change();

-- Each linked couple has a private channel called 'couple:<id>' that shows whether the other
-- partner is in Modo Casal now. Only its two partners can join, and only while they're linked.
create policy "Partners can see each other in Modo Casal"
  on realtime.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.couple_members m
      where 'couple:' || m.couple_id::text = (select realtime.topic())
        and m.player_id = (select auth.uid())
    )
  );

-- Presence is the only thing partners can send. There's no messaging.
create policy "Partners can show that they are in Modo Casal"
  on realtime.messages for insert
  to authenticated
  with check (
    extension = 'presence'
    and exists (
      select 1 from public.couple_members m
      where 'couple:' || m.couple_id::text = (select realtime.topic())
        and m.player_id = (select auth.uid())
    )
  );


-- Clean-up -------------------------------------------------------------------------------------

-- Each night: invitations nobody answered are marked expired, sessions nobody has used for a
-- while end, old sessions and ended couples are deleted, except between two players while one has
-- an open report about the other.
create function private.delete_old_couples()
returns void
language plpgsql
set search_path = ''
as $$
declare
  settings private.couple_settings;
begin
  select * into settings from private.couple_settings;

  update public.couples c
  set status = 'expired', closed_at = c.expires_at, closed_reason = 'expired', updated_at = now()
  where c.status = 'invited' and c.expires_at <= now();

  update public.couple_sessions s
  set status = 'ended', ended_at = now(), end_reason = 'inactive', updated_at = now()
  where s.status in ('waiting', 'active')
    and s.updated_at <= now() - make_interval(hours => settings.session_inactive_hours);

  delete from public.couple_sessions s
  using public.couples c
  where c.id = s.couple_id
    and s.status = 'ended'
    and s.ended_at < now() - make_interval(days => settings.keep_sessions_days)
    and not private.under_report(c.inviter_id, c.partner_id);

  delete from public.couples c
  where c.status in ('declined', 'cancelled', 'expired', 'ended')
    and c.closed_at < now() - make_interval(days => settings.keep_ended_days)
    and (c.partner_id is null or not private.under_report(c.inviter_id, c.partner_id));
end;
$$;

revoke execute on function private.delete_old_couples() from public;

select cron.schedule('delete-old-couples', '55 3 * * *', 'select private.delete_old_couples()');
