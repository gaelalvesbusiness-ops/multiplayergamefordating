-- Closing experiences as soon as a player can't be in the 18+ area any more.
--
-- Being in the area needs, all the time: the area's switch on, being able to meet players, an age
-- check that counts for the area, and the current guidelines agreed to (private.can_enter_area(),
-- add_themed_experiences.sql). A player who stopped meeting them, most often because their age
-- check ran out, already couldn't send anything more: send_experience_message() and every other
-- step check both players each time. But their experiences stayed open, so the app could show one
-- as going on until something else closed it.
--
--   * Now an experience closes as soon as either player can't be in the area, for both at once,
--     as the database does: each player sees only that it ended, with no reason. A request that
--     was waiting says it ended too, not that the other player withdrew it.
--   * At once when an age check changes: a check recorded as expired or revoked, a new one, or one
--     deleted (a trigger on age_verifications). For every experience when the area's settings
--     change, such as how long a check counts for (a trigger on experience_settings).
--   * A check that simply runs out as time passes has no moment a trigger could see. A job closes
--     those every minute ('close-lapsed-experiences'). It looks at how things are, not at what
--     happened since it last ran, so a run that's missed or late is made up by the next one.
--   * Whenever a player reads their experiences or an experience's messages, theirs that have
--     lapsed are closed first. So refreshing, coming back to the app or reconnecting never shows
--     one as going on, whether the job has run or not.
--   * Nothing here is needed to refuse: sending, accepting and every other step already refuse
--     the moment either player can't be in the area.
--   * The list of a player's experiences says whether the other player closed each one
--     (closed_by_partner), so the app can tell "they withdrew" from "it has ended".
--   * Closing every experience at once (this job, or switching the area off) locks the players
--     first, then the experiences, as requests do: deleting an account at the same moment, which
--     deletes that player's experiences in no particular order, can't leave both waiting for each
--     other. And closing locks an experience only as much as changing it needs, so a report made
--     from the experience at that moment isn't made to wait.
--
-- This changes three existing functions: private.close_open_experiences(),
-- public.get_my_experiences() (which gains a column, closed_by_partner, so it's dropped and
-- created again) and public.get_experience_messages(). Each is as before, plus what's marked
-- "Lapses".
--
-- To undo this: select cron.unschedule('close-lapsed-experiences'); drop the triggers
-- close_experiences_on_age_check and close_experiences_on_settings_change, their functions,
-- private.close_lapsed_experiences(uuid) and the index interactions_open_experiences_idx; restore
-- private.close_open_experiences() and public.get_experience_messages() from
-- add_themed_experiences.sql; drop public.get_my_experiences() and create it again as in
-- add_themed_experiences.sql, with its grant. docs/milestone-2/step-7/rollback.sql does all of it.


-- Finding open experiences quickly, for the job.
create index interactions_open_experiences_idx on public.interactions (id)
  where kind = 'experience' and status in ('pending', 'accepted');


-- Closing ----------------------------------------------------------------------------------

-- As in add_themed_experiences.sql, plus what's marked "Lapses".
create or replace function private.close_open_experiences(player uuid, closer uuid, reason text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  -- Lapses: closing every experience, the players first, in order, as requests lock them
  -- (private.lock_players). Closing one player's is done by those who hold that player already.
  if close_open_experiences.player is null then
    perform 1 from public.profiles p
    where p.id in (
      select unnest(array[i.requester_id, i.recipient_id])
      from public.interactions i
      where i.kind = 'experience' and i.status in ('pending', 'accepted')
    )
    order by p.id
    for key share;
  end if;

  -- Lapses: no key update, which is all that changing them needs.
  perform 1 from public.interactions i
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_open_experiences.player is null
      or close_open_experiences.player in (i.requester_id, i.recipient_id))
  order by i.id
  for no key update;

  update public.interactions i
  set status = case
        when i.status = 'pending' and i.expires_at <= now() then 'expired'
        when i.status = 'pending' and i.requester_id = close_open_experiences.closer then 'cancelled'
        when i.status = 'pending' and i.recipient_id = close_open_experiences.closer then 'declined'
        when i.status = 'pending' then 'cancelled'
        else 'ended'
      end,
      closed_at = case
        when i.status = 'pending' and i.expires_at <= now() then i.expires_at
        else now()
      end,
      closed_by = case
        when i.status = 'pending' and i.expires_at <= now() then null
        when close_open_experiences.closer in (i.requester_id, i.recipient_id)
          then close_open_experiences.closer
      end,
      closed_reason = case
        when close_open_experiences.closer is null then close_open_experiences.reason
      end
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_open_experiences.player is null
      or close_open_experiences.player in (i.requester_id, i.recipient_id));
end;
$$;

-- Closes the open experiences of `player`, or of everyone if it's empty, in which either player
-- can't be in the area now, as the database: nobody is said to have closed them. Returns how many
-- it closed. Closing everyone's takes the area's switch, shared, then the players, as requests do.
create function private.close_lapsed_experiences(player uuid default null)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  closed integer;
begin
  if close_lapsed_experiences.player is null then
    perform private.lock_area_switch(false);
    perform 1 from public.profiles p
    where p.id in (
      select unnest(array[i.requester_id, i.recipient_id])
      from public.interactions i
      where i.kind = 'experience'
        and i.status in ('pending', 'accepted')
        and not (private.can_enter_area(i.requester_id) and private.can_enter_area(i.recipient_id))
    )
    order by p.id
    for key share;
  end if;

  -- In order, so two of these, or this and closing every experience, never wait for each other.
  perform 1 from public.interactions i
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_lapsed_experiences.player is null
      or close_lapsed_experiences.player in (i.requester_id, i.recipient_id))
    and not (private.can_enter_area(i.requester_id) and private.can_enter_area(i.recipient_id))
  order by i.id
  for no key update;

  update public.interactions i
  set status = case
        when i.status = 'pending' and i.expires_at <= now() then 'expired'
        when i.status = 'pending' then 'cancelled'
        else 'ended'
      end,
      closed_at = case
        when i.status = 'pending' and i.expires_at <= now() then i.expires_at
        else now()
      end,
      closed_by = null,
      closed_reason = 'unavailable'
  where i.kind = 'experience'
    and i.status in ('pending', 'accepted')
    and (close_lapsed_experiences.player is null
      or close_lapsed_experiences.player in (i.requester_id, i.recipient_id))
    and not (private.can_enter_area(i.requester_id) and private.can_enter_area(i.recipient_id));

  get diagnostics closed = row_count;
  return closed;
end;
$$;

-- An age check recorded, changed or deleted: the player's experiences that it ends close at once.
create function private.close_experiences_on_age_check()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op in ('UPDATE', 'DELETE') then
    perform private.close_lapsed_experiences(old.user_id);
  end if;
  if tg_op in ('INSERT', 'UPDATE') and (tg_op = 'INSERT' or new.user_id <> old.user_id) then
    perform private.close_lapsed_experiences(new.user_id);
  end if;
  return null;
end;
$$;

-- The area's settings changed: every experience they end closes at once.
create function private.close_experiences_on_settings_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.close_lapsed_experiences(null);
  return null;
end;
$$;

revoke execute on function
  private.close_lapsed_experiences(uuid),
  private.close_experiences_on_age_check(),
  private.close_experiences_on_settings_change()
from public;

create trigger close_experiences_on_age_check
  after insert or update or delete on public.age_verifications
  for each row
  execute function private.close_experiences_on_age_check();

create trigger close_experiences_on_settings_change
  after update on private.experience_settings
  for each row
  execute function private.close_experiences_on_settings_change();

-- Checks that run out as time passes, every minute.
select cron.schedule(
  'close-lapsed-experiences', '* * * * *', 'select private.close_lapsed_experiences()'
);


-- Reading -------------------------------------------------------------------------------

-- As in add_themed_experiences.sql, plus what's marked "Lapses".
drop function public.get_my_experiences();

create function public.get_my_experiences()
returns table (
  interaction_id uuid,
  match_id uuid,
  theme_id text,
  status text,
  is_mine boolean,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  unread_count integer,
  last_message_at timestamptz,
  -- Lapses: whether the other player closed it. Neither, when the database did.
  closed_by_partner boolean
)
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
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  perform private.take_allowance(me, 'conversation');
  -- Lapses: theirs that have lapsed close first, so none shows as going on.
  perform private.close_lapsed_experiences(me);

  return query
    select v.interaction_id, v.match_id, i.theme_id, v.status, v.is_mine, v.created_at,
      v.expires_at, v.accepted_at, v.closed_at, v.closed_by_me, v.unread_count, v.last_message_at,
      coalesce(i.closed_by <> me, false)
    from private.interactions_for(me) v
    join public.interactions i on i.id = v.interaction_id
    where v.kind = 'experience'
      and (v.status in ('pending', 'accepted') or v.closed_at > now() - interval '24 hours')
    order by v.status in ('pending', 'accepted') desc, v.created_at desc, v.interaction_id
    limit 100;
end;
$$;

revoke execute on function public.get_my_experiences() from public, anon, authenticated, service_role;
grant execute on function public.get_my_experiences() to authenticated;

-- As in add_themed_experiences.sql, plus what's marked "Lapses".
create or replace function public.get_experience_messages(
  interaction_id uuid,
  before_id uuid default null,
  after_id uuid default null,
  page_size integer default 30
)
returns table (
  id uuid,
  is_mine boolean,
  message_id text,
  created_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  found_experience public.interactions;
  partner uuid;
  anchor_at timestamptz;
  anchor_id uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if page_size is null or page_size not between 1 and 50
    or (before_id is not null and after_id is not null)
  then
    raise exception 'invalid_request';
  end if;
  if not private.can_meet_players(me) then
    raise exception 'discovery_unavailable';
  end if;

  select i.* into found_experience
  from public.interactions i
  where i.id = get_experience_messages.interaction_id
    and i.kind = 'experience'
    and me in (i.requester_id, i.recipient_id);

  if not found then
    raise exception 'interaction_not_found';
  end if;
  partner := case
    when found_experience.requester_id = me then found_experience.recipient_id
    else found_experience.requester_id
  end;
  perform private.require_open_match(me, partner, found_experience.match_id);
  perform private.take_allowance(me, 'conversation');
  -- Lapses: theirs that have lapsed close first, this one included.
  perform private.close_lapsed_experiences(me);

  if coalesce(before_id, after_id) is not null then
    select msg.created_at, msg.id into anchor_at, anchor_id
    from public.interaction_messages msg
    where msg.id = coalesce(before_id, after_id)
      and msg.interaction_id = found_experience.id;

    if not found then
      raise exception 'invalid_request';
    end if;
  end if;

  if after_id is not null then
    return query
      select msg.id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      where msg.interaction_id = found_experience.id
        and (msg.created_at, msg.id) > (anchor_at, anchor_id)
      order by msg.created_at, msg.id
      limit page_size;
    return;
  end if;

  return query
    select page.* from (
      select msg.id, msg.sender_id = me, msg.message_id, msg.created_at
      from public.interaction_messages msg
      where msg.interaction_id = found_experience.id
        and (anchor_at is null or (msg.created_at, msg.id) < (anchor_at, anchor_id))
      order by msg.created_at desc, msg.id desc
      limit page_size
    ) page
    order by page.created_at, page.id;
end;
$$;
