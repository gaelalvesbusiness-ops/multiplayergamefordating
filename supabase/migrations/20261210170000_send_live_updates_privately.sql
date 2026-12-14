-- Live updates that reach only the players they concern.
--
-- This replaces the publication set up in create_invitations_and_rooms.sql. That
-- kept every row private, but anyone connected to Realtime, even logged out,
-- could still see that some invitation or room had changed.

alter publication supabase_realtime drop table public.game_invitations, public.game_rooms;

-- Each player has a private channel called 'player:<id>'. The messages on it are
-- empty: they tell the app to read its invitations and rooms again, which the
-- access rules on those tables still control.
create function private.announce_invitation()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'player:' || new.inviter_id::text, true);
  return null;
end;
$$;

create function private.announce_room()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform realtime.send('{}'::jsonb, 'changed', 'player:' || new.player_one_id::text, true);
  perform realtime.send('{}'::jsonb, 'changed', 'player:' || new.player_two_id::text, true);
  return null;
end;
$$;

revoke execute on function private.announce_invitation(), private.announce_room() from public;

create trigger announce_invitation
  after insert or update on public.game_invitations
  for each row execute function private.announce_invitation();

create trigger announce_room
  after insert or update on public.game_rooms
  for each row execute function private.announce_room();

create policy "Players can receive their own live updates"
  on realtime.messages for select
  to authenticated
  using ((select realtime.topic()) = 'player:' || (select auth.uid())::text);
