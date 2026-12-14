-- Undoes Milestone 2 Step 5 (the AI companion and Tic-tac-toe): the three migrations
-- 20261216120000_add_tic_tac_toe.sql, 20261216130000_add_ai_companion.sql and
-- 20261216140000_keep_step_5_records_for_a_while.sql, newest first, as their headers describe.
--
-- Run it as `postgres` (the SQL editor, or psql), only after a backup (see applying-migrations.md),
-- and only if Step 5 has to be taken away. It runs in one transaction: if any line fails, nothing
-- changes.
--
-- What's lost: every conversation with the AI companion, its messages, the reports about its
-- replies, the usage and spending records and the companion's settings; every Tic-tac-toe game
-- and move, the Tic-tac-toe interactions and their rooms. Card rooms, card games and the other
-- interactions stay as they are.
--
-- Afterwards, tell the Supabase CLI they're no longer applied, and take the three files out of
-- supabase/migrations: see "Rolling back" in applying-migrations.md. If the Edge Function
-- ai-companion was deployed, delete it too (supabase functions delete ai-companion).

begin;

-- 3. 20261216140000_keep_step_5_records_for_a_while.sql ------------------------------------------

-- private.delete_old_records, as in 20261215140000_connect_interactions_to_safety.sql.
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

  -- Interactions: messages more than a year old.
  delete from public.interaction_messages msg
  using public.interactions i
  where i.id = msg.interaction_id
    and msg.created_at < now() - interval '1 year'
    and not private.under_report(i.requester_id, i.recipient_id);
end;
$$;

-- 2. 20261216130000_add_ai_companion.sql -----------------------------------------------------------

-- get_feature_availability() goes with Tic-tac-toe, below.
drop function public.ai_begin_turn(uuid, uuid, uuid, text, text, text, text, bigint);
drop function public.ai_finish_turn(uuid, integer, text, boolean, integer, integer, bigint);
drop function public.ai_fail_turn(uuid, integer, text, bigint);
drop function public.ai_record_blocked(uuid, uuid, text);
drop function public.get_ai_companion_status();
drop function public.give_ai_consent(text, text, text);
drop function public.withdraw_ai_consent();
drop function public.get_ai_conversations();
drop function public.get_ai_messages(uuid, uuid, integer);
drop function public.end_ai_conversation(uuid);
drop function public.delete_ai_conversation(uuid);
drop function public.delete_ai_history();
drop function public.report_ai_message(uuid, text, text);

drop function private.ai_reply_json(uuid);
drop function private.ai_message_status(text, uuid, integer);
drop function private.expire_ai_requests(private.ai_settings);
drop function private.take_ai_allowance(uuid, private.ai_settings);
drop function private.require_ai_consent(uuid, private.ai_settings);
drop function private.ai_consent_state(uuid, private.ai_settings);
drop function private.can_use_ai_companion(uuid);
drop function private.ai_companion_ready();

drop table public.ai_message_reports;
drop table private.ai_requests;
drop table public.ai_messages;
drop table public.ai_conversations;
drop table private.ai_usage_counts;
drop table private.ai_spend;
drop table private.ai_consents;
drop table private.ai_settings;

delete from private.feature_switches where name in ('ai_companion', 'ai_provider');
alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (name in ('discovery', 'tic_tac_toe'));

-- 1. 20261216120000_add_tic_tac_toe.sql ------------------------------------------------------------

drop function public.get_feature_availability();
drop function public.join_tic_tac_toe(uuid);
drop function public.play_tic_tac_toe(uuid, integer, integer);
drop function public.request_tic_tac_toe_rematch(uuid, boolean);

drop trigger abandon_tic_tac_toe on public.game_rooms;
drop function private.abandon_tic_tac_toe();
drop trigger keep_cards_in_card_rooms on public.game_sessions;
drop function private.keep_cards_in_card_rooms();
-- It returns a game's row, so it goes before the table.
drop function private.lock_tic_tac_toe(uuid, uuid);

-- Their triggers, check_tic_tac_toe_room and announce_tic_tac_toe, go with them.
drop table public.tic_tac_toe_moves;
drop table public.tic_tac_toe_games;
drop function private.check_tic_tac_toe_room();
drop function private.announce_tic_tac_toe();
drop function private.tic_tac_toe_line(text);
drop function private.tic_tac_toe_winners(text);

drop trigger close_room_with_interaction on public.interactions;
-- As in 20261215130000_add_interactions.sql.
create trigger close_room_with_interaction
  after update of status on public.interactions
  for each row
  when (new.kind = 'game' and old.status = 'accepted' and new.status = 'ended')
  execute function private.close_room_with_interaction();

-- public.request_interaction, as in 20261215130000_add_interactions.sql.
create or replace function public.request_interaction(match_id uuid, kind text)
returns table (interaction_id uuid, status text, room_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  wanted text := request_interaction.kind;
  partner uuid;
  existing public.interactions;
  new_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if wanted is null or wanted not in ('conversation', 'social', 'game') then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select case when m.player_one_id = me then m.player_two_id else m.player_one_id end
  into partner
  from public.matches m
  where m.id = request_interaction.match_id and me in (m.player_one_id, m.player_two_id);

  if not found then
    raise exception 'match_not_found';
  end if;

  perform private.take_allowance(me, 'interaction');
  perform private.lock_players(me, partner);
  -- Checked again, now that a block, a removal or a suspension can't happen meanwhile.
  perform private.require_open_match(me, partner, request_interaction.match_id);
  perform private.expire_requests(request_interaction.match_id);

  select i.* into existing
  from public.interactions i
  where i.match_id = request_interaction.match_id
    and i.kind = wanted
    and i.status in ('pending', 'accepted')
  for update;

  if found then
    -- Both asked for the same thing: that's a yes from each.
    if existing.status = 'pending' and existing.recipient_id = me then
      perform private.start_interaction(existing);
    end if;
    return query select * from private.interaction_outcome(existing.id);
    return;
  end if;

  if exists (
    select 1 from public.interactions i
    where i.match_id = request_interaction.match_id
      and i.kind = wanted
      and i.requester_id = me
      and i.status = 'declined'
      and i.closed_at > now() - interval '1 hour'
  ) then
    raise exception 'request_cooldown';
  end if;

  if (
    select count(*) from public.interactions i
    where i.match_id = request_interaction.match_id
      and i.requester_id = me
      and i.created_at > now() - interval '24 hours'
  ) >= 10 then
    raise exception 'too_many_requests';
  end if;

  insert into public.interactions as i (match_id, kind, requester_id, recipient_id, expires_at)
  values (
    request_interaction.match_id, wanted, me, partner,
    now() + private.interaction_lifetime(wanted)
  )
  returning i.id into new_id;

  return query select * from private.interaction_outcome(new_id);
end;
$$;

-- private.start_interaction, as in 20261215130000_add_interactions.sql.
create or replace function private.start_interaction(interaction public.interactions)
returns void
language plpgsql
set search_path = ''
as $$
begin
  update public.interactions i
  set status = 'accepted', accepted_at = now()
  where i.id = interaction.id;

  if interaction.kind = 'game' then
    insert into public.game_rooms (player_one_id, player_two_id, interaction_id)
    values (interaction.requester_id, interaction.recipient_id, interaction.id);
  end if;
end;
$$;

-- private.interaction_lifetime, as in 20261215130000_add_interactions.sql.
create or replace function private.interaction_lifetime(kind text)
returns interval
language sql
immutable
set search_path = ''
as $$
  select case interaction_lifetime.kind
    when 'game' then interval '1 hour'
    else interval '24 hours'
  end;
$$;

drop function private.feature_is_on(text);

-- Their rooms, and everything in them, go with them.
delete from public.interactions where kind = 'tic_tac_toe';
alter table public.interactions
  drop constraint interactions_kind_known,
  add constraint interactions_kind_known check (kind in ('conversation', 'social', 'game'));

-- Its two constraints go with it.
alter table public.game_rooms drop column game;

delete from private.feature_switches where name = 'tic_tac_toe';
alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (name in ('discovery'));

commit;
