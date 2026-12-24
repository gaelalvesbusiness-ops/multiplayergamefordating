-- Modo Casal for matches: two players with an active match can invite each other directly, without
-- becoming friends first. Approved by the project's owner on 22 December 2026: the app is for
-- couples who already know each other and for people who meet through matchmaking.
--
--   * Inviting a match is a direct invitation, like inviting a friend: the other player still has
--     to accept, and both still confirm before the dashboard opens. A match never becomes a couple
--     by itself, and accepting doesn't make the two friends.
--   * Only while both players can meet players (private.can_meet_players: discovery on, a verified
--     adult in good standing), with neither blocking the other, as for anything else between
--     matches. The 18+ area and the restricted packs keep their own checks.
--   * A couple depends on what it was made through. One made from a match ends, for both, when the
--     match ends: removed by either, ended by a block or by moderation. A couple made by a link, a
--     friend or a room depends on the friendship that accepting made, and ends with it, as before;
--     ending a match doesn't end it, nor does ending a friendship end a couple made from a match.
--     Blocks, suspensions and deleted accounts end every couple, as before.
--   * A card-game room opened from Modo Casal no longer makes its two players friends, and isn't
--     a room that lets two players invite each other into Modo Casal. When a couple made from a
--     match ends with the match, such a room between the two closes, unless they're friends.
--   * One partner at a time is unchanged: couple_members' unique player_id is what guarantees it
--     when two invitations involving the same player are accepted at the same moment.
--
-- This changes: couples' check on invited_via; private.couple_connection(), private.link_couple(),
-- private.end_couple_with_friendship() and private.befriend_room_players(). It adds
-- private.end_couple_with_match() and its trigger on matches.
--
-- To undo this: drop the trigger end_couple_with_match and its function; restore the four
-- functions from add_couples_mode.sql and add_friends.sql; end or delete the couples made from a
-- match, then put back couples_via_known without 'match'.


-- How a couple was made ------------------------------------------------------------------------

alter table public.couples
  drop constraint couples_via_known,
  add constraint couples_via_known check (invited_via in ('link', 'friend', 'room', 'match'));


-- Whether two players can invite each other directly, and how: friends; the two players of an open
-- room from an invitation link (not one opened from Modo Casal); or an active match, while both can
-- meet players. Friends first: a couple made through a friendship depends on it.
create or replace function private.couple_connection(player uuid, partner uuid)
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
      select 1
      from public.game_rooms r
      join public.game_invitations i on i.id = r.invitation_id
      where r.status = 'active'
        and not i.opened_in_couples_mode
        and (
          (r.player_one_id = couple_connection.player and r.player_two_id = couple_connection.partner)
          or (r.player_one_id = couple_connection.partner and r.player_two_id = couple_connection.player)
        )
    ) then 'room'
    when exists (
      select 1 from public.matches m
      where m.status = 'active'
        and m.player_one_id = least(couple_connection.player, couple_connection.partner)
        and m.player_two_id = greatest(couple_connection.player, couple_connection.partner)
    )
      and private.can_meet_players(couple_connection.player)
      and private.can_meet_players(couple_connection.partner)
    then 'match'
  end;
$$;


-- Links the two of an invitation: they're partners from now on. Accepting a link, or an invitation
-- to a friend or a room's other player, makes them friends if they weren't, as accepting any
-- invitation link does; accepting one from a match doesn't. Their other invitations waiting for an
-- answer are cancelled. The caller holds both players.
create or replace function private.link_couple(couple public.couples, partner uuid)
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
    -- Linked with someone else at the same moment: the checks above can't see a link that another
    -- request hasn't finished yet, but this unique key waits for it, then refuses.
    raise exception 'couple_already_linked';
  end;

  if linked.invited_via <> 'match' then
    insert into public.friendships (player_one_id, player_two_id)
    values (least(linked.inviter_id, linked.partner_id), greatest(linked.inviter_id, linked.partner_id))
    on conflict on constraint friendships_pair_key do nothing;
  end if;

  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_reason = 'cancelled', updated_at = now()
  where c.status = 'invited'
    and c.id <> linked.id
    and c.inviter_id in (linked.inviter_id, linked.partner_id);

  return linked;
end;
$$;


-- Two players are no longer friends: a couple made through their friendship (a link, a friend or a
-- room) ends, and a direct invitation to a friend between them is cancelled. A couple made from
-- their match doesn't depend on the friendship. Removing a friend locks the two players first.
create or replace function private.end_couple_with_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  couple public.couples;
begin
  couple := private.couple_of(old.player_one_id, old.player_two_id);
  if couple.id is not null and couple.invited_via <> 'match' then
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


-- A match has ended, removed by either player, by a block or by moderation: a couple made from it
-- ends, for both, and an invitation from it waiting between the two is cancelled. Rooms opened
-- from Modo Casal between the two close, unless they're friends, so nothing of the couple outlives
-- the match. remove_match() and block_player() take the pair's lock first, as every function that
-- changes a couple does (private.lock_players).
create function private.end_couple_with_match()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  couple public.couples;
begin
  couple := private.couple_of(new.player_one_id, new.player_two_id);
  if couple.id is not null and couple.invited_via = 'match' then
    perform private.end_couple(
      couple,
      'match_ended',
      case when new.end_reason in ('removed', 'blocked') then new.ended_by end
    );
  end if;

  update public.couples c
  set status = 'cancelled', closed_at = now(), closed_reason = 'match_ended', updated_at = now()
  where c.status = 'invited'
    and c.invited_via = 'match'
    and least(c.inviter_id, c.partner_id) = new.player_one_id
    and greatest(c.inviter_id, c.partner_id) = new.player_two_id;

  if not exists (
    select 1 from public.friendships f
    where f.player_one_id = new.player_one_id and f.player_two_id = new.player_two_id
  ) then
    update public.game_rooms r
    set status = 'closed', closed_at = now()
    from public.game_invitations i
    where i.id = r.invitation_id
      and i.opened_in_couples_mode
      and r.status = 'active'
      and least(r.player_one_id, r.player_two_id) = new.player_one_id
      and greatest(r.player_one_id, r.player_two_id) = new.player_two_id;
  end if;
  return null;
end;
$$;

revoke execute on function private.end_couple_with_match() from public;

create trigger end_couple_with_match
  after update of status on public.matches
  for each row
  when (old.status = 'active' and new.status = 'ended')
  execute function private.end_couple_with_match();


-- A room from an invitation has opened: its two players are friends, or still are. A room opened
-- from Modo Casal is the exception: it only counts as their latest room if they're already
-- friends, so a couple made from a match doesn't become a friendship. It runs inside
-- accept_invitation() and open_couple_room(), after the two players are locked.
create or replace function private.befriend_room_players()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.game_invitations i
    where i.id = new.invitation_id and i.opened_in_couples_mode
  ) then
    update public.friendships f
    set last_room_at = greatest(f.last_room_at, new.created_at)
    where f.player_one_id = least(new.player_one_id, new.player_two_id)
      and f.player_two_id = greatest(new.player_one_id, new.player_two_id);
    return null;
  end if;

  insert into public.friendships as f (player_one_id, player_two_id, created_at, last_room_at)
  values (
    least(new.player_one_id, new.player_two_id),
    greatest(new.player_one_id, new.player_two_id),
    new.created_at,
    new.created_at
  )
  on conflict on constraint friendships_pair_key do update
  set last_room_at = greatest(f.last_room_at, excluded.last_room_at);
  return null;
end;
$$;
