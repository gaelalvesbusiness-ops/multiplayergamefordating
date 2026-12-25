-- Migration 54: push notifications, to the Android and iOS apps.
--
-- Milestone 2 left push notifications unbuilt. This adds what they need in the database, all of
-- it off until the project's owner decides otherwise:
--
--   * the switch `push_notifications`, off. Off, nothing is queued and nothing is sent;
--   * private.push_devices: the phones a player allowed notifications on, with the token Google
--     (FCM) or Apple (APNs) gave the app. At most five a player; written only through
--     register_push_device, by the player's own app;
--   * private.push_preferences: which kinds the player wants. All on until they say otherwise,
--     and nothing is sent to a player who has no phone registered;
--   * private.push_outbox: what to send. Filled by triggers when something happens that the
--     player would want to know about: a new match, an invitation (a match asking to do
--     something together, a quiz, a game of Verdade ou Desafio, a partner invitation in Modo
--     Casal), or a message in a conversation. It keeps only the kind of event: never who, never
--     any text. The Edge Function `push` sends each with a generic sentence in the player's
--     language ("You have a new match"), so nothing private shows on a lock screen;
--   * no more than one notification of a kind every ten minutes for a player, however much
--     happens; nothing for a suspended player; nothing when the switch is off.
--
-- The Edge Function `push` claims what's waiting and reports what happened, with the secret key
-- (push_claim, push_report). A token Google or Apple says is no longer valid is forgotten.
-- What's sent is deleted after two days; everything goes with the account.
--
-- To undo this: drop the triggers queue_push_on_* and private.queue_push_*; drop the public
-- functions register_push_device, unregister_push_device, get_push_settings,
-- set_push_preferences, push_claim and push_report; drop private.queue_push, private.push_outbox,
-- private.push_preferences and private.push_devices; put back public.get_feature_availability as
-- in add_avatar_creator.sql; delete the 'push_notifications' switch and put back
-- feature_switches_name_known as in add_avatar_creator.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards', 'game_responses', 'card_game_photos', 'personalized_quiz_questions',
      'moderation_console', 'shop', 'avatar_creator', 'push_notifications'
    )
  );

-- Off. Turning it on is a decision for the project's owner, once Firebase and Apple's keys exist.
insert into private.feature_switches (name, enabled) values ('push_notifications', false);


-- Devices and preferences ----------------------------------------------------------------------

create table private.push_devices (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.profiles (id) on delete cascade,
  platform text not null,
  -- The token FCM or APNs gave the app on this phone. Sent to Google or Apple only.
  token text not null,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  constraint push_devices_platform_known check (platform in ('android', 'ios')),
  constraint push_devices_token_format check (
    token ~ '^[A-Za-z0-9:_.-]+$' and char_length(token) between 20 and 4096
  ),
  -- A phone belongs to whoever registered it last.
  constraint push_devices_token_key unique (token)
);

create index push_devices_player_idx on private.push_devices (player_id);

create table private.push_preferences (
  player_id uuid primary key references public.profiles (id) on delete cascade,
  matches boolean not null default true,
  invitations boolean not null default true,
  messages boolean not null default true,
  updated_at timestamptz not null default now()
);

create table private.push_outbox (
  id bigint generated always as identity primary key,
  player_id uuid not null references public.profiles (id) on delete cascade,
  -- 'match', 'invitation' or 'message'. Never who, never any text.
  kind text not null,
  created_at timestamptz not null default now(),
  claimed_at timestamptz,
  attempts integer not null default 0,
  sent_at timestamptz,
  constraint push_outbox_kind_known check (kind in ('match', 'invitation', 'message'))
);

create index push_outbox_waiting_idx on private.push_outbox (created_at) where sent_at is null;
create index push_outbox_player_idx on private.push_outbox (player_id, kind, created_at);

alter table private.push_devices enable row level security;
alter table private.push_preferences enable row level security;
alter table private.push_outbox enable row level security;
revoke all on private.push_devices, private.push_preferences, private.push_outbox
  from public, anon, authenticated, service_role;


-- Queueing -------------------------------------------------------------------------------------

-- Queues a notification of `kind` for `player`, if they'd get it: the switch is on, they aren't
-- suspended, they have a phone registered, they want this kind, and none of this kind was queued
-- for them in the last ten minutes.
create function private.queue_push(player uuid, kind text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if queue_push.player is null
    or not private.feature_is_on('push_notifications')
    or private.is_restricted(queue_push.player)
    or not exists (select 1 from private.push_devices d where d.player_id = queue_push.player)
  then
    return;
  end if;
  if exists (
    select 1 from private.push_preferences p
    where p.player_id = queue_push.player
      and not case queue_push.kind
        when 'match' then p.matches
        when 'invitation' then p.invitations
        else p.messages
      end
  ) then
    return;
  end if;
  if exists (
    select 1 from private.push_outbox o
    where o.player_id = queue_push.player and o.kind = queue_push.kind
      and o.created_at > now() - interval '10 minutes'
  ) then
    return;
  end if;
  insert into private.push_outbox (player_id, kind) values (queue_push.player, queue_push.kind);
end;
$$;

create function private.queue_push_on_match()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.queue_push(new.player_one_id, 'match');
  perform private.queue_push(new.player_two_id, 'match');
  return null;
end;
$$;

-- A match asking to do something together, or to enter an experience.
create function private.queue_push_on_interaction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.queue_push(new.recipient_id, 'invitation');
  return null;
end;
$$;

-- A message in a conversation: for the other player.
create function private.queue_push_on_interaction_message()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.queue_push(
    (select case when i.requester_id = new.sender_id then i.recipient_id else i.requester_id end
     from public.interactions i where i.id = new.interaction_id),
    'message'
  );
  return null;
end;
$$;

-- A quiz or a game of Verdade ou Desafio: player_two is the one invited.
create function private.queue_push_on_game_invitation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'invited' then
    perform private.queue_push(new.player_two_id, 'invitation');
  end if;
  return null;
end;
$$;

-- A partner invitation in Modo Casal sent directly (a link has nobody to tell yet).
create function private.queue_push_on_couple_invitation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.status = 'invited' and new.partner_id is not null then
    perform private.queue_push(new.partner_id, 'invitation');
  end if;
  return null;
end;
$$;

revoke all on function private.queue_push(uuid, text), private.queue_push_on_match(),
  private.queue_push_on_interaction(), private.queue_push_on_interaction_message(),
  private.queue_push_on_game_invitation(), private.queue_push_on_couple_invitation()
  from public;

create trigger queue_push_on_match
  after insert on public.matches
  for each row execute function private.queue_push_on_match();

create trigger queue_push_on_interaction
  after insert on public.interactions
  for each row execute function private.queue_push_on_interaction();

create trigger queue_push_on_interaction_message
  after insert on public.interaction_messages
  for each row execute function private.queue_push_on_interaction_message();

create trigger queue_push_on_quiz
  after insert on public.quiz_sessions
  for each row execute function private.queue_push_on_game_invitation();

create trigger queue_push_on_truth_or_dare
  after insert on public.truth_or_dare_games
  for each row execute function private.queue_push_on_game_invitation();

create trigger queue_push_on_couple_invitation
  after insert on public.couples
  for each row execute function private.queue_push_on_couple_invitation();


-- For players ----------------------------------------------------------------------------------

-- Registers this phone for the player's notifications. A token another account registered moves
-- to this one: the phone is theirs now. A sixth phone replaces the one seen longest ago.
create function public.register_push_device(platform text, token text)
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
  if not private.feature_is_on('push_notifications') then
    raise exception 'push_unavailable';
  end if;
  if register_push_device.platform is null
    or register_push_device.platform not in ('android', 'ios')
    or register_push_device.token is null
    or register_push_device.token !~ '^[A-Za-z0-9:_.-]+$'
    or char_length(register_push_device.token) not between 20 and 4096
  then
    raise exception 'invalid_push_device';
  end if;

  insert into private.push_devices (player_id, platform, token)
  values (me, register_push_device.platform, register_push_device.token)
  on conflict on constraint push_devices_token_key do update
    set player_id = excluded.player_id, platform = excluded.platform, last_seen_at = now();

  delete from private.push_devices d
  where d.player_id = me
    and d.id not in (
      select k.id from private.push_devices k
      where k.player_id = me
      order by k.last_seen_at desc, k.created_at desc
      limit 5
    );
end;
$$;

-- Forgets this phone: on logging out, or when the player turns notifications off. Only the
-- player's own.
create function public.unregister_push_device(token text)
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
  delete from private.push_devices d
  where d.player_id = me and d.token = unregister_push_device.token;
end;
$$;

-- Which kinds the player wants, and how many phones they registered.
create function public.get_push_settings()
returns table (matches boolean, invitations boolean, messages boolean, devices integer)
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
    select coalesce(p.matches, true), coalesce(p.invitations, true), coalesce(p.messages, true),
      (select count(*)::integer from private.push_devices d where d.player_id = me)
    from (select 1) one
    left join private.push_preferences p on p.player_id = me;
end;
$$;

create function public.set_push_preferences(matches boolean, invitations boolean, messages boolean)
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
  if set_push_preferences.matches is null or set_push_preferences.invitations is null
    or set_push_preferences.messages is null
  then
    raise exception 'invalid_settings';
  end if;
  insert into private.push_preferences as p (player_id, matches, invitations, messages)
  values (me, set_push_preferences.matches, set_push_preferences.invitations,
    set_push_preferences.messages)
  on conflict (player_id) do update
    set matches = excluded.matches, invitations = excluded.invitations,
      messages = excluded.messages, updated_at = now();
end;
$$;

revoke all on function public.register_push_device(text, text),
  public.unregister_push_device(text), public.get_push_settings(),
  public.set_push_preferences(boolean, boolean, boolean) from public, anon;
grant execute on function public.register_push_device(text, text),
  public.unregister_push_device(text), public.get_push_settings(),
  public.set_push_preferences(boolean, boolean, boolean) to authenticated;


-- For the Edge Function, with the secret key ---------------------------------------------------

-- Up to `batch` notifications waiting, each with the player's language and phones, marked as
-- being sent. One claimed five minutes ago and never reported is given again; one tried five
-- times is dropped. Nothing while the switch is off. Sent ones older than two days are deleted.
create function public.push_claim(batch integer default 50)
returns table (
  outbox_id bigint,
  kind text,
  language text,
  devices jsonb
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  delete from private.push_outbox o
  where (o.sent_at is not null and o.sent_at < now() - interval '2 days')
    or (o.sent_at is null and (o.attempts >= 5 or o.created_at < now() - interval '1 day'));

  if not private.feature_is_on('push_notifications') then
    return;
  end if;

  return query
    with waiting as (
      select o.id from private.push_outbox o
      where o.sent_at is null
        and (o.claimed_at is null or o.claimed_at < now() - interval '5 minutes')
      order by o.created_at
      limit least(greatest(coalesce(push_claim.batch, 50), 1), 500)
      for update skip locked
    ),
    claimed as (
      update private.push_outbox o
      set claimed_at = now(), attempts = o.attempts + 1
      from waiting w
      where o.id = w.id
      returning o.id, o.player_id, o.kind
    )
    select c.id, c.kind, coalesce(pr.preferred_language, 'pt-BR'),
      coalesce(
        (select jsonb_agg(jsonb_build_object('platform', d.platform, 'token', d.token))
         from private.push_devices d where d.player_id = c.player_id),
        '[]'::jsonb
      )
    from claimed c
    left join public.profiles pr on pr.id = c.player_id
    where not private.is_restricted(c.player_id);
end;
$$;

-- What happened to a claimed notification: sent (to at least one phone) or not, and the tokens
-- Google or Apple said are no longer valid, which are forgotten.
create function public.push_report(outbox_id bigint, delivered boolean, bad_tokens text[] default '{}')
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if push_report.delivered then
    update private.push_outbox o set sent_at = now() where o.id = push_report.outbox_id;
  else
    -- Not sent: it can be claimed again at once.
    update private.push_outbox o set claimed_at = null where o.id = push_report.outbox_id;
  end if;
  delete from private.push_devices d where d.token = any (coalesce(push_report.bad_tokens, '{}'));
end;
$$;

revoke all on function public.push_claim(integer), public.push_report(bigint, boolean, text[])
  from public, anon, authenticated;
grant execute on function public.push_claim(integer), public.push_report(bigint, boolean, text[])
  to service_role;


-- What's available -----------------------------------------------------------------------------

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
        and not private.is_restricted(me)
    union all
    select 'shop'::text, private.feature_is_on('shop') and not private.is_restricted(me)
    union all
    select 'avatar_creator'::text, private.feature_is_on('avatar_creator') and not private.is_restricted(me)
    union all
    -- A suspended player gets none; they can still forget their phones and change their
    -- preferences.
    select 'push_notifications'::text,
      private.feature_is_on('push_notifications') and not private.is_restricted(me);
end;
$$;
