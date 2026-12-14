-- Private invitations, and the two-player rooms they lead to.
--
-- Players can read their own invitations and rooms, but they can't write to
-- these tables. Every change goes through the functions below, which check who
-- is asking. Each problem is raised as a short code, such as 'own_invitation',
-- that the app turns into a message.

-- Supplies gen_random_bytes(). Supabase projects normally have it already.
create extension if not exists pgcrypto with schema extensions;


-- Tables ---------------------------------------------------------------------

create table public.game_invitations (
  id uuid primary key default gen_random_uuid(),
  inviter_id uuid not null references auth.users (id) on delete cascade,
  -- SHA-256 of the secret token in the link. The token itself is never stored.
  invitation_token_hash bytea not null,
  -- There's no 'expired' status: a pending invitation just stops working once
  -- expires_at passes, so it can't be left out of date.
  status text not null default 'pending',
  -- Cleared if that player deletes their account. The inviter keeps the invitation.
  accepted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours',
  accepted_at timestamptz,
  declined_at timestamptz,
  cancelled_at timestamptz,
  constraint game_invitations_token_hash_key unique (invitation_token_hash),
  constraint game_invitations_token_hash_length check (octet_length(invitation_token_hash) = 32),
  constraint game_invitations_status_known check (
    status in ('pending', 'accepted', 'declined', 'cancelled')
  ),
  constraint game_invitations_expires_later check (expires_at > created_at),
  constraint game_invitations_times_match_status check (
    (status = 'accepted') = (accepted_at is not null)
    and (status = 'declined') = (declined_at is not null)
    and (status = 'cancelled') = (cancelled_at is not null)
  ),
  constraint game_invitations_accepted_by_another_player check (
    accepted_by is null or (status = 'accepted' and accepted_by <> inviter_id)
  )
);

create index game_invitations_inviter_idx on public.game_invitations (inviter_id, created_at desc);
create index game_invitations_accepted_by_idx on public.game_invitations (accepted_by);

-- A room only makes sense with both players, so it goes if either account does.
create table public.game_rooms (
  id uuid primary key default gen_random_uuid(),
  -- The player who sent the invitation.
  player_one_id uuid not null references auth.users (id) on delete cascade,
  -- The player who accepted it.
  player_two_id uuid not null references auth.users (id) on delete cascade,
  invitation_id uuid not null references public.game_invitations (id) on delete cascade,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  closed_at timestamptz,
  -- One room per invitation, whatever happens.
  constraint game_rooms_invitation_key unique (invitation_id),
  constraint game_rooms_two_players check (player_one_id <> player_two_id),
  constraint game_rooms_status_known check (status in ('active', 'closed')),
  constraint game_rooms_time_matches_status check ((status = 'closed') = (closed_at is not null))
);

create index game_rooms_player_one_idx on public.game_rooms (player_one_id);
create index game_rooms_player_two_idx on public.game_rooms (player_two_id);


-- Access ---------------------------------------------------------------------

alter table public.game_invitations enable row level security;
alter table public.game_rooms enable row level security;

-- Start from nothing, then allow reading only what the app needs. The token hash
-- is left out, so no player can read it, including the one who sent the invitation.
revoke all on public.game_invitations, public.game_rooms from public, anon, authenticated;

grant select (id, status, created_at, expires_at)
  on public.game_invitations to authenticated;
grant select (id, player_one_id, player_two_id, invitation_id, status, created_at, closed_at)
  on public.game_rooms to authenticated;

create policy "Players can view the invitations they sent"
  on public.game_invitations for select
  to authenticated
  using ((select auth.uid()) = inviter_id);

create policy "Players can view their own rooms"
  on public.game_rooms for select
  to authenticated
  using ((select auth.uid()) in (player_one_id, player_two_id));


-- Helpers for the functions below. The private schema isn't part of the API. ---

create function private.hash_invitation_token(token text)
returns bytea
language sql
immutable
set search_path = ''
as $$
  select sha256(convert_to(token, 'UTF8'));
$$;

create function private.has_finished_profile(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = player and p.username is not null and p.avatar_id is not null
  );
$$;

-- Stops unless the invitation is still waiting for an answer.
create function private.require_open_invitation(invitation public.game_invitations)
returns void
language plpgsql
stable
set search_path = ''
as $$
begin
  if invitation.status <> 'pending' then
    raise exception using message = 'invitation_' || invitation.status;
  end if;
  if invitation.expires_at <= now() then
    raise exception 'invitation_expired';
  end if;
end;
$$;

revoke execute on function
  private.hash_invitation_token(text),
  private.has_finished_profile(uuid),
  private.require_open_invitation(public.game_invitations)
from public;


-- Functions players can call ---------------------------------------------------
--
-- They run with the owner's rights because players have none of their own, so
-- each one starts by checking auth.uid(). Changes lock the row first: if two
-- requests arrive together, the second one waits and then sees what the first did.

-- Returns the secret token, this once. After that, nobody can look it up.
create function public.create_invitation()
returns table (id uuid, token text, expires_at timestamptz)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  -- 256 random bits, in letters that are safe in a link.
  new_token text := translate(
    encode(extensions.gen_random_bytes(32), 'base64'), '+/=', '-_'
  );
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.has_finished_profile(me) then
    raise exception 'profile_incomplete';
  end if;

  -- One player's requests take turns, so sending many at once can't beat the limit.
  perform 1 from public.profiles p where p.id = me for update;
  if (
    select count(*) from public.game_invitations i
    where i.inviter_id = me and i.created_at > now() - interval '24 hours'
  ) >= 20 then
    raise exception 'too_many_invitations';
  end if;

  return query
    insert into public.game_invitations as i (inviter_id, invitation_token_hash)
    values (me, private.hash_invitation_token(new_token))
    returning i.id, new_token, i.expires_at;
end;
$$;

-- What to show someone who has opened a link. Returns no rows if the link is wrong.
-- The room is only included for its two players.
create function public.check_invitation(invitation_token text)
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

  return query
    select
      case when i.status = 'pending' and i.expires_at <= now() then 'expired' else i.status end,
      i.expires_at,
      i.inviter_id = me,
      r.id
    from public.game_invitations i
    left join public.game_rooms r
      on r.invitation_id = i.id and me in (r.player_one_id, r.player_two_id)
    where i.invitation_token_hash = private.hash_invitation_token(invitation_token);
end;
$$;

-- Accepts an invitation and opens its room. Either both happen or neither does.
-- Returns the room's id.
create function public.accept_invitation(invitation_token text)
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

create function public.decline_invitation(invitation_token text)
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
  perform private.require_open_invitation(invitation);

  update public.game_invitations i
  set status = 'declined', declined_at = now()
  where i.id = invitation.id;
end;
$$;

-- Another player's invitation is reported as missing, so ids can't be tested.
create function public.cancel_invitation(invitation_id uuid)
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

  select i.* into invitation
  from public.game_invitations i
  where i.id = cancel_invitation.invitation_id and i.inviter_id = me
  for update;

  if not found then
    raise exception 'invitation_not_found';
  end if;
  perform private.require_open_invitation(invitation);

  update public.game_invitations i
  set status = 'cancelled', cancelled_at = now()
  where i.id = invitation.id;
end;
$$;

-- Either player can close the room. If both do at once, that's fine.
create function public.close_room(room_id uuid)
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

  perform 1 from public.game_rooms r
  where r.id = close_room.room_id and me in (r.player_one_id, r.player_two_id)
  for update;

  if not found then
    raise exception 'room_not_found';
  end if;

  update public.game_rooms r
  set status = 'closed', closed_at = now()
  where r.id = close_room.room_id and r.status = 'active';
end;
$$;

-- Postgres lets everyone run a new function, so take that away first.
revoke execute on function
  public.create_invitation(),
  public.check_invitation(text),
  public.accept_invitation(text),
  public.decline_invitation(text),
  public.cancel_invitation(uuid),
  public.close_room(uuid)
from public, anon, authenticated;

grant execute on function
  public.create_invitation(),
  public.check_invitation(text),
  public.accept_invitation(text),
  public.decline_invitation(text),
  public.cancel_invitation(uuid),
  public.close_room(uuid)
to authenticated;


-- Live updates -----------------------------------------------------------------

-- Realtime follows the access rules above: players are only told about rows and
-- columns they can already read.
alter publication supabase_realtime add table public.game_invitations, public.game_rooms;

-- Each room has a private channel called 'room:<id>' that shows who's there.
-- Only its two players can join, and only while the room is open.
create policy "Players can see who is in their room"
  on realtime.messages for select
  to authenticated
  using (
    exists (
      select 1 from public.game_rooms r
      where 'room:' || r.id::text = (select realtime.topic())
        and r.status = 'active'
        and (select auth.uid()) in (r.player_one_id, r.player_two_id)
    )
  );

-- Presence is the only thing players can send. There's no messaging.
create policy "Players can show that they are in their room"
  on realtime.messages for insert
  to authenticated
  with check (
    extension = 'presence'
    and exists (
      select 1 from public.game_rooms r
      where 'room:' || r.id::text = (select realtime.topic())
        and r.status = 'active'
        and (select auth.uid()) in (r.player_one_id, r.player_two_id)
    )
  );
