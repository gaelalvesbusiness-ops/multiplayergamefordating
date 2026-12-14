-- Undoes Milestone 2 Step 4 (interactions and predefined conversations): the three migrations
-- 20261215120000_add_message_catalog.sql, 20261215130000_add_interactions.sql and
-- 20261215140000_connect_interactions_to_safety.sql, newest first, as their headers describe.
--
-- Run it as `postgres` (the SQL editor, or psql), only after a backup (see applying-migrations.md),
-- and only if Step 4 has to be taken away. It runs in one transaction: if any line fails, nothing
-- changes.
--
-- What's lost: every interaction request, conversation, gesture and message; the private rooms
-- opened from game interactions, with their games. Rooms opened from invitation links stay.
-- Reports stay, without the conversation they came from; reports made from a conversation are
-- kept as reports made from a match.
--
-- Afterwards, tell the Supabase CLI they're no longer applied, and take the three files out of
-- supabase/migrations: see "Rolling back" in applying-migrations.md.

begin;

-- 3. 20261215140000_connect_interactions_to_safety.sql -------------------------------------------

drop trigger close_interactions_with_match on public.matches;
drop function private.close_interactions_with_match();
drop trigger close_interactions_on_restriction on public.moderation_actions;
drop function private.close_interactions_on_restriction();

-- public.report_player, as in 20261214140000_add_blocking_and_reports.sql.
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
    or report_player.context not in ('discovery', 'match', 'profile')
    or char_length(cleaned) > 1000
  then
    raise exception 'invalid_report';
  end if;

  perform private.take_allowance(me, 'report');

  begin
    insert into public.player_reports (reporter_id, reported_id, reason, details, context)
    values (me, target, report_player.reason, cleaned, report_player.context);
  exception when unique_violation then
    raise exception 'already_reported';
  end;
end;
$$;

-- private.delete_old_records, as in 20261214140000_add_blocking_and_reports.sql.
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
end;
$$;

-- public.delete_account, as in 20261210230000_delete_accounts.sql.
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

  -- Closing their rooms lets their friends' apps know.
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.status = 'active' and me in (r.player_one_id, r.player_two_id);

  delete from auth.users u where u.id = me;
end;
$$;

drop function private.under_report(uuid, uuid);

update public.player_reports set context = 'match' where context = 'conversation';
alter table public.player_reports
  drop column interaction_id,
  drop constraint player_reports_context_known,
  add constraint player_reports_context_known check (context in ('discovery', 'match', 'profile'));

-- 2. 20261215130000_add_interactions.sql ---------------------------------------------------------

drop trigger end_interaction_with_room on public.game_rooms;
drop function private.end_interaction_with_room();
drop trigger close_room_with_interaction on public.interactions;
drop function private.close_room_with_interaction();
drop trigger announce_interaction on public.interactions;
drop function private.announce_interaction();
drop trigger announce_interaction_message on public.interaction_messages;
drop function private.announce_interaction_message();

drop function public.request_interaction(uuid, text);
drop function public.accept_interaction(uuid);
drop function public.decline_interaction(uuid);
drop function public.cancel_interaction(uuid);
drop function public.end_interaction(uuid);
drop function public.send_interaction_message(uuid, text, uuid);
drop function public.get_my_interactions();
drop function public.get_interaction_messages(uuid, text, uuid, uuid, integer);
drop function public.mark_interactions_read(uuid, text);

drop function private.interactions_for(uuid);
drop function private.interaction_outcome(uuid);
drop function private.start_interaction(public.interactions);
drop function private.require_pending(public.interactions);
drop function private.expire_requests(uuid);
drop function private.require_open_match(uuid, uuid, uuid);
drop function private.lock_players(uuid, uuid);
drop function private.interaction_lifetime(text);

-- private.take_allowance, as in 20261214120000_add_eligibility_checks.sql.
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

-- Rooms opened from game interactions go, with their games; rooms from invitations stay.
delete from public.game_rooms where interaction_id is not null;
alter table public.game_rooms
  drop constraint game_rooms_one_origin,
  drop column interaction_id,
  alter column invitation_id set not null;

drop table public.interaction_messages;
drop table public.interactions;

-- 1. 20261215120000_add_message_catalog.sql -------------------------------------------------------

drop table public.predefined_messages;

commit;
