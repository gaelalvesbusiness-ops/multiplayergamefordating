-- Undoes Milestone 2 Step 6 (the 18+ area and its themed experiences): the two migrations
-- 20261217120000_add_themed_experiences.sql and 20261217130000_connect_experiences_to_safety.sql,
-- newest first, as their headers describe.
--
-- Run it as `postgres` (the SQL editor, or psql), only after a backup (see applying-migrations.md),
-- and only if Step 6 has to be taken away. It runs in one transaction: if any line fails, nothing
-- changes.
--
-- What's lost: every experience, its messages and both consents; every agreement to the area's
-- guidelines; every player's experience preferences; the themes, the themed messages and the
-- area's settings. Everything else stays as it is: cards, rooms, games, the other interactions,
-- the AI companion, age checks and reports.
--
-- Reports are kept. A report made with one of Step 6's two reasons ('unwanted_interaction',
-- 'consent_violation') or from an experience can't keep them once they're gone, so it's changed to
-- the reason 'other_safety' and the context 'match', and its moderator note says what it was. A
-- report made from an experience no longer points to it (the experience is deleted): the backup
-- taken before keeps it.
--
-- Afterwards, tell the Supabase CLI they're no longer applied, and take the two files out of
-- supabase/migrations: see "Rolling back" in applying-migrations.md.

begin;

-- 2. 20261217130000_connect_experiences_to_safety.sql ------------------------------------------------

drop trigger pause_area_on_underage_report on public.player_reports;
drop function private.pause_area_on_underage_report();

-- public.report_player, as in 20261215140000_connect_interactions_to_safety.sql.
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
      'underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety'
    )
    or report_player.context is null
    -- Interactions: 'conversation' too.
    or report_player.context not in ('discovery', 'match', 'profile', 'conversation')
    or char_length(cleaned) > 1000
  then
    raise exception 'invalid_report';
  end if;

  perform private.take_allowance(me, 'report');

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

-- private.take_allowance, as in 20261215130000_add_interactions.sql.
create or replace function private.take_allowance(player uuid, kind text)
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
    ('settings', 30, 500),
    ('interaction', 20, 300),
    ('message', 30, 1000),
    ('conversation', 120, 5000)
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
      when take_allowance.kind = 'message' then 'too_many_messages'
      else 'too_many_requests'
    end;
  end if;
end;
$$;

-- public.delete_account, as in 20261215140000_connect_interactions_to_safety.sql.
create or replace function public.delete_account()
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

  -- They must have entered their password in the last five minutes, so it isn't
  -- enough to find a phone unlocked. Supabase Auth checks the password, and puts
  -- the time in the session's token, which can't be forged.
  if not exists (
    select 1
    from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) as login
    where login ->> 'method' = 'password'
      and to_timestamp((login ->> 'timestamp')::bigint) > now() - interval '5 minutes'
  ) then
    raise exception 'password_needed';
  end if;

  -- Interactions: the profile first, as private.apply_restriction() does. Requests being made
  -- for the player (private.lock_players) finish first, or wait until the account has gone;
  -- either way, nobody waits for the other while holding what the other needs.
  perform 1 from public.profiles p where p.id = me for update;

  -- Closing their rooms lets their friends' apps know.
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.status = 'active' and me in (r.player_one_id, r.player_two_id);

  delete from auth.users u where u.id = me;
end;
$$;

-- private.delete_old_records, as in 20261216140000_keep_step_5_records_for_a_while.sql.
create or replace function private.delete_old_records()
returns void
language plpgsql
set search_path = ''
as $$
declare
  cutoff timestamptz := now() - interval '30 days';
begin
  -- An accepted invitation's room and games go with it, so it has to wait for
  -- the room to close. If the room has gone already, its friend deleted their account.
  delete from public.game_invitations i
  where case i.status
      when 'pending' then i.expires_at
      when 'declined' then i.declined_at
      when 'cancelled' then i.cancelled_at
      else i.accepted_at
    end < cutoff
    and not exists (
      select 1 from public.game_rooms r
      where r.invitation_id = i.id
        and (r.status = 'active' or r.closed_at >= cutoff)
    );

  delete from public.game_sessions s
  where s.status in ('completed', 'abandoned')
    and s.finished_at < cutoff
    and exists (
      select 1 from public.game_sessions newer
      where newer.room_id = s.room_id and newer.created_at > s.created_at
    );

  -- These only matter on the day itself.
  delete from private.game_action_counts c
  where c.day < (now() at time zone 'utc')::date;

  delete from private.request_counts c
  where c.day < (now() at time zone 'utc')::date;

  delete from public.discovery_actions a
  where a.action = 'skip' and a.created_at < cutoff;

  delete from public.discovery_actions a
  where a.action = 'like'
    and a.created_at < now() - interval '180 days'
    and not exists (
      select 1 from public.matches m
      where m.player_one_id = least(a.player_id, a.target_id)
        and m.player_two_id = greatest(a.player_id, a.target_id)
    );

  delete from public.player_reports r
  where r.status in ('actioned', 'dismissed')
    and r.reviewed_at < now() - interval '2 years';

  -- Interactions: requests nobody answered in time.
  update public.interactions i
  set status = 'expired', closed_at = i.expires_at
  where i.status = 'pending' and i.expires_at <= now();

  -- Interactions: a game's room, and its games, go with it.
  delete from public.interactions i
  where (
      (i.status in ('declined', 'cancelled', 'expired') and i.closed_at < cutoff)
      or (i.status = 'ended' and i.closed_at < now() - interval '1 year')
      or exists (
        select 1 from public.matches m
        where m.id = i.match_id and m.status = 'ended' and m.ended_at < cutoff
      )
    )
    and not private.under_report(i.requester_id, i.recipient_id)
    and not exists (
      select 1 from public.game_rooms r
      where r.interaction_id = i.id
        and (r.status = 'active' or r.closed_at >= cutoff)
    );

  -- Tic-tac-toe: earlier games in a room that's still open, 30 days after they finish, as for the
  -- card game. The rest go with their room. Their moves go with them.
  delete from public.tic_tac_toe_games g
  where g.status in ('completed', 'draw', 'abandoned', 'cancelled')
    and g.finished_at < cutoff
    and exists (
      select 1 from public.tic_tac_toe_games newer
      where newer.room_id = g.room_id and newer.round > g.round
    );

  -- AI companion: conversations nobody has added to for a year, with their messages.
  delete from public.ai_conversations c
  where c.last_message_at < now() - interval '1 year';

  -- AI companion: the records of each request (no text, only usage and cost), after 90 days.
  delete from private.ai_requests r
  where r.status <> 'reserved' and r.created_at < now() - interval '90 days';

  -- AI companion: counts only matter on the day itself.
  delete from private.ai_usage_counts c
  where c.day < (now() at time zone 'utc')::date;

  -- AI companion: what the whole app spent each day, without saying on whom, for 400 days.
  delete from private.ai_spend s
  where s.day < (now() at time zone 'utc')::date - 400;

  -- AI companion: reports a moderator has closed, two years after, as for reports about players.
  delete from public.ai_message_reports r
  where r.status in ('actioned', 'dismissed')
    and r.reviewed_at < now() - interval '2 years';

  -- Interactions: messages more than a year old.
  delete from public.interaction_messages msg
  using public.interactions i
  where i.id = msg.interaction_id
    and msg.created_at < now() - interval '1 year'
    and not private.under_report(i.requester_id, i.recipient_id);
end;
$$;

drop index public.player_reports_underage_idx;

-- Reports from the area keep what they were in the moderator's note.
update public.player_reports r
set
  moderator_note = left(
    concat_ws(
      E'\n',
      r.moderator_note,
      format('Made in the 18+ area before it was taken away: reason %s, from %s.', r.reason, r.context)
    ),
    2000
  ),
  reason = case when r.reason in ('unwanted_interaction', 'consent_violation') then 'other_safety' else r.reason end,
  context = case when r.context = 'experience' then 'match' else r.context end
where r.reason in ('unwanted_interaction', 'consent_violation') or r.context = 'experience';

alter table public.player_reports
  drop constraint player_reports_reason_known,
  add constraint player_reports_reason_known check (
    reason in ('underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety')
  ),
  drop constraint player_reports_context_known,
  add constraint player_reports_context_known check (
    context in ('discovery', 'match', 'profile', 'conversation')
  );

-- 1. 20261217120000_add_themed_experiences.sql -------------------------------------------------------

drop trigger close_experiences_when_switched_off on private.feature_switches;
drop trigger record_experience_withdrawal on public.interactions;
drop trigger stamp_experience_closing on public.interactions;
drop function private.close_experiences_when_switched_off();
drop function private.record_experience_withdrawal();
drop function private.stamp_experience_closing();

drop function public.get_area_status();
drop function public.give_area_agreement(text, text);
drop function public.withdraw_area_agreement();
drop function public.get_experience_themes();
drop function public.set_experience_preferences(boolean, text[]);
drop function public.get_experience_options(uuid);
drop function public.request_experience(uuid, text, text, text);
drop function public.accept_experience(uuid, text, text);
drop function public.withdraw_experience_consent(uuid);
drop function public.get_my_experiences();
drop function public.send_experience_message(uuid, text, uuid);
drop function public.get_experience_messages(uuid, uuid, uuid, integer);
drop function public.mark_experience_read(uuid);

-- public.get_feature_availability, as in 20261216130000_add_ai_companion.sql.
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

-- private.start_interaction, as in 20261216120000_add_tic_tac_toe.sql.
create or replace function private.start_interaction(interaction public.interactions)
returns void
language plpgsql
set search_path = ''
as $$
declare
  room_id uuid;
begin
  -- Tic-tac-toe: only while it's switched on.
  if interaction.kind = 'tic_tac_toe' and not private.feature_is_on('tic_tac_toe') then
    raise exception 'feature_unavailable';
  end if;

  update public.interactions i
  set status = 'accepted', accepted_at = now()
  where i.id = interaction.id;

  if interaction.kind = 'game' then
    insert into public.game_rooms (player_one_id, player_two_id, interaction_id)
    values (interaction.requester_id, interaction.recipient_id, interaction.id);
  end if;

  -- Tic-tac-toe: the room and its first game, together.
  if interaction.kind = 'tic_tac_toe' then
    insert into public.game_rooms as r (player_one_id, player_two_id, interaction_id, game)
    values (interaction.requester_id, interaction.recipient_id, interaction.id, 'tic_tac_toe')
    returning r.id into room_id;

    insert into public.tic_tac_toe_games (room_id, player_x_id, player_o_id)
    values (room_id, interaction.requester_id, interaction.recipient_id);
  end if;
end;
$$;

drop function private.close_open_experiences(uuid, uuid, text);
drop function private.themes_between(uuid, uuid);
drop function private.can_enter_area(uuid);
drop function private.area_agreement_state(uuid, private.experience_settings);
drop function private.area_verified(uuid, private.experience_settings);
drop function private.area_check_until(uuid, private.experience_settings);
drop function private.lock_area_switch(boolean);

-- Their messages and consents go with them; reports made from them keep the report.
delete from public.interactions where kind = 'experience';

drop table private.experience_consents;
drop table private.experience_preferences;
drop table private.area_agreements;

alter table public.interactions
  drop constraint interactions_theme_for_experiences,
  -- Its index, interactions_theme_idx, goes with it.
  drop column theme_id,
  drop constraint interactions_kind_known,
  add constraint interactions_kind_known check (
    kind in ('conversation', 'social', 'game', 'tic_tac_toe')
  ),
  drop constraint interactions_closed_reason_known,
  add constraint interactions_closed_reason_known check (
    closed_reason in ('removed', 'blocked', 'moderation', 'restricted', 'room_closed')
  );

-- Its trigger, check_theme_categories, goes with it.
drop table public.experience_themes;
drop function private.check_theme_categories();
drop function private.theme_lists_valid(text[], text[]);
drop function private.theme_labels_valid(jsonb);
drop table private.experience_settings;

delete from public.predefined_messages where interaction_kind = 'themed';
alter table public.predefined_messages
  drop constraint predefined_messages_themed_categories,
  drop constraint predefined_messages_kind_known,
  add constraint predefined_messages_kind_known check (interaction_kind in ('conversation', 'social')),
  drop constraint predefined_messages_category_known,
  add constraint predefined_messages_category_known check (
    category in (
      'greetings', 'introductions', 'general', 'games', 'reactions', 'responses', 'endings',
      'gestures'
    )
  );

delete from private.feature_switches where name = 'adult_area';
alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in ('discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider')
  );

commit;
