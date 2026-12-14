-- Blocking and reporting players.
--
-- Blocking works both ways and is enforced here, not by the app. Once either
-- player has blocked the other:
--
--   * neither is shown to the other in discovery, and neither can like the other;
--   * their match, if they have one, ends, and unblocking doesn't bring it back;
--   * rooms they share close, which ends any game in them;
--   * neither can open, accept or decline the other's invitation links.
--
-- The blocked player is never told, and can't find out through the API.
--
-- Reports are kept privately for moderators. Nobody can read a report through
-- the API except, for its status only, the player who made it. A reported
-- player can't learn who reported them, or that they were reported.
--
-- This also changes three existing functions, check_invitation(),
-- accept_invitation() and decline_invitation(), and the nightly clean-up.
-- Everything else they do is as before. The invitation functions also refuse
-- players who are suspended or banned; restrict_suspended_players.sql does the
-- same for games.
--
-- Blocking takes turns with liking, removing a match and accepting an
-- invitation between the same two players (private.lock_pair), so a block can't
-- miss a match or a room made at the same moment.
--
-- To undo this: restore check_invitation(), accept_invitation() and
-- decline_invitation() from create_invitations_and_rooms.sql and
-- delete_old_records() from
-- delete_old_records.sql; drop the functions created below; drop the
-- constraint moderation_actions_report_fkey from public.moderation_actions;
-- then drop the table player_reports. Reports are lost.


-- Blocking ----------------------------------------------------------------------

create function public.block_player(target uuid)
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
  if target is null or not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'player_not_found';
  end if;
  if target = me then
    raise exception 'own_profile';
  end if;

  perform private.take_allowance(me, 'safety');
  -- Waits for a like, a removal or an invitation between the two that's under
  -- way, so it can't miss a match or a room made at the same moment.
  perform private.lock_pair(me, target);

  insert into public.player_blocks (blocker_id, blocked_id)
  values (me, target)
  on conflict (blocker_id, blocked_id) do nothing;

  update public.matches m
  set status = 'ended', ended_at = now(), ended_by = me, end_reason = 'blocked'
  where m.player_one_id = least(me, target)
    and m.player_two_id = greatest(me, target)
    and m.status = 'active';

  -- Closing a room ends its game, and tells both players' apps.
  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.status = 'active'
    and (
      (r.player_one_id = me and r.player_two_id = target)
      or (r.player_one_id = target and r.player_two_id = me)
    );
end;
$$;

-- Unblocking lets the two players find each other in discovery again. An ended
-- match stays ended.
create function public.unblock_player(target uuid)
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

  perform private.take_allowance(me, 'safety');
  perform private.lock_pair(me, unblock_player.target);

  delete from public.player_blocks b
  where b.blocker_id = me and b.blocked_id = unblock_player.target;
end;
$$;

-- The players this player has blocked, newest first.
create function public.get_blocked_players()
returns table (player_id uuid, username text, avatar_id text, blocked_at timestamptz)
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
    select p.id, p.username, p.avatar_id, b.created_at
    from public.player_blocks b
    join public.profiles p on p.id = b.blocked_id
    where b.blocker_id = me
    order by b.created_at desc
    limit 500;
end;
$$;


-- Reports -------------------------------------------------------------------------

create table public.player_reports (
  id uuid primary key default gen_random_uuid(),
  -- Both are cleared if that account is deleted. The report is kept for
  -- moderators, without either player.
  reporter_id uuid references public.profiles (id) on delete set null,
  reported_id uuid references public.profiles (id) on delete set null,
  reason text not null,
  details text,
  -- Where the reporter saw the player.
  context text not null default 'profile',
  status text not null default 'open',
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  -- For moderators only.
  moderator_note text,
  constraint player_reports_reason_known check (
    reason in ('underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety')
  ),
  constraint player_reports_details_length check (char_length(details) between 1 and 1000),
  constraint player_reports_context_known check (context in ('discovery', 'match', 'profile')),
  constraint player_reports_status_known check (
    status in ('open', 'reviewing', 'actioned', 'dismissed')
  ),
  constraint player_reports_reviewed_when_closed check (
    (status in ('actioned', 'dismissed')) = (reviewed_at is not null)
  ),
  constraint player_reports_note_length check (char_length(moderator_note) <= 2000),
  constraint player_reports_not_self check (reporter_id <> reported_id)
);

-- One open report per player about the same player. Another can follow once a
-- moderator has closed the first.
create unique index player_reports_one_open_key on public.player_reports (reporter_id, reported_id)
  where status in ('open', 'reviewing');
-- The moderators' queue.
create index player_reports_queue_idx on public.player_reports (status, created_at);
create index player_reports_reported_idx on public.player_reports (reported_id);

-- Players have no rights at all: they report through report_player(), and see
-- their own reports' status through get_my_reports(). Moderators use the secret
-- key, or the SQL editor.
alter table public.player_reports enable row level security;
revoke all on public.player_reports from public, anon, authenticated, service_role;
grant select, update on public.player_reports to service_role;

alter table public.moderation_actions
  add constraint moderation_actions_report_fkey
  foreign key (report_id) references public.player_reports (id) on delete set null;

-- Reports a player. `details` is optional, up to 1,000 characters.
create function public.report_player(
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

-- The reports this player has made, with their status, newest first.
create function public.get_my_reports()
returns table (
  report_id uuid,
  username text,
  reason text,
  status text,
  created_at timestamptz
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
    select r.id, p.username, r.reason, r.status, r.created_at
    from public.player_reports r
    left join public.profiles p on p.id = r.reported_id
    where r.reporter_id = me
    order by r.created_at desc
    limit 100;
end;
$$;

revoke execute on function
  public.block_player(uuid),
  public.unblock_player(uuid),
  public.get_blocked_players(),
  public.report_player(uuid, text, text, text),
  public.get_my_reports()
from public, anon, authenticated;

grant execute on function
  public.block_player(uuid),
  public.unblock_player(uuid),
  public.get_blocked_players(),
  public.report_player(uuid, text, text, text),
  public.get_my_reports()
to authenticated;


-- Invitations ---------------------------------------------------------------------

-- As in create_invitations_and_rooms.sql, except that:
--
--   * an invitation from a player who has blocked this one, or whom this one has
--     blocked, looks like a link that doesn't work;
--   * so does an invitation from a player who is suspended or banned;
--   * a player who is suspended or banned is refused (account_restricted).
create or replace function public.check_invitation(invitation_token text)
returns table (status text, expires_at timestamptz, is_own boolean, room_id uuid)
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
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;

  return query
    select
      case when i.status = 'pending' and i.expires_at <= now() then 'expired' else i.status end,
      i.expires_at,
      i.inviter_id = me,
      r.id
    from public.game_invitations i
    left join public.game_rooms r
      on r.invitation_id = i.id and me in (r.player_one_id, r.player_two_id)
    where i.invitation_token_hash = private.hash_invitation_token(invitation_token)
      and not private.blocked_between(me, i.inviter_id)
      and not private.is_restricted(i.inviter_id);
end;
$$;

-- As in create_invitations_and_rooms.sql, except that it refuses, as if the
-- link didn't work, when either player has blocked the other or the inviter is
-- suspended or banned, and refuses a player who is (account_restricted).
create or replace function public.accept_invitation(invitation_token text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  invitation public.game_invitations;
  new_room_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.has_finished_profile(me) then
    raise exception 'profile_incomplete';
  end if;
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;

  select i.* into invitation
  from public.game_invitations i
  where i.invitation_token_hash = private.hash_invitation_token(invitation_token)
  for update;

  if not found then
    raise exception 'invitation_not_found';
  end if;
  if invitation.inviter_id = me then
    raise exception 'own_invitation';
  end if;

  -- A block or a suspension recorded at the same moment as this waits, or is
  -- waited for, so the checks below see it, or it sees the new room and closes it.
  perform private.lock_pair(me, invitation.inviter_id);
  perform 1 from public.profiles p
  where p.id in (me, invitation.inviter_id)
  order by p.id
  for share;

  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;
  if private.blocked_between(me, invitation.inviter_id)
    or private.is_restricted(invitation.inviter_id)
  then
    raise exception 'invitation_not_found';
  end if;
  perform private.require_open_invitation(invitation);

  update public.game_invitations i
  set status = 'accepted', accepted_by = me, accepted_at = now()
  where i.id = invitation.id;

  insert into public.game_rooms as r (player_one_id, player_two_id, invitation_id)
  values (invitation.inviter_id, me, invitation.id)
  returning r.id into new_room_id;

  return new_room_id;
end;
$$;

-- As in create_invitations_and_rooms.sql, with the same checks as opening and
-- accepting: a player who is suspended or banned is refused
-- (account_restricted), and an invitation between two players where either has
-- blocked the other, or from a player who is suspended or banned, looks like a
-- link that doesn't work. Declining makes no room, so it needs no locks.
create or replace function public.decline_invitation(invitation_token text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  invitation public.game_invitations;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;

  select i.* into invitation
  from public.game_invitations i
  where i.invitation_token_hash = private.hash_invitation_token(invitation_token)
  for update;

  if not found then
    raise exception 'invitation_not_found';
  end if;
  if invitation.inviter_id = me then
    raise exception 'own_invitation';
  end if;
  if private.blocked_between(me, invitation.inviter_id)
    or private.is_restricted(invitation.inviter_id)
  then
    raise exception 'invitation_not_found';
  end if;
  perform private.require_open_invitation(invitation);

  update public.game_invitations i
  set status = 'declined', declined_at = now()
  where i.id = invitation.id;
end;
$$;


-- Clean-up --------------------------------------------------------------------------

-- As in delete_old_records.sql, plus:
--
--   * skips after 30 days, so the player can be shown again;
--   * likes that didn't lead to a match after 180 days;
--   * today's request counts, once the day is over;
--   * reports two years after a moderator closed them.
--
-- Ended matches and blocks are kept while both accounts exist: they're what
-- stops two players being shown to each other again.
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
