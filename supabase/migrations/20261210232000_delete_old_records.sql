-- Deletes old records every night, so they aren't kept for ever.
--
-- 30 days after they end:
--
--   * invitations that were declined, cancelled or expired
--   * rooms that were closed, with their invitations and games
--   * earlier games in a room that's still open
--
-- Open rooms, games being played, the latest game in an open room, and
-- invitations waiting for an answer are never deleted.
--
-- To undo this: select cron.unschedule('delete-old-records'), then drop the
-- function. Records that have been deleted can't be brought back.

create function private.delete_old_records()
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
end;
$$;

revoke execute on function private.delete_old_records() from public;

create extension if not exists pg_cron with schema pg_catalog;

-- 03:30 UTC.
select cron.schedule('delete-old-records', '30 3 * * *', 'select private.delete_old_records()');
