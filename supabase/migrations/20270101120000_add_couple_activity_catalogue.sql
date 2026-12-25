-- Modo Casal's activity catalogue (docs/milestone-3/couples-activity-catalogue.md), 25 December
-- 2026. Changes no table, no switch and no existing function. Two additions:
--
--   1. The Kama Sutra pack, a DRAFT awaiting the client's review: twelve activities adapted from
--      the Kama Sutra's chapter on embraces, its 64 arts and its advice on trust and quarrels, at
--      levels 1 and 2, nothing explicit. Ids only, as for the other packs: the texts, in every
--      language, are the app's (src/content/coupleActivities/packs/kamaSutra.ts). The pack is OFF
--      (is_active false), so none of its activities is ever drawn, in a session or on the wheel,
--      until the client approves it and a later migration switches it on. Nothing to undo if it's
--      never approved: an inactive pack is never offered.
--   2. public.get_couple_activity_progress: for the catalogue, how many times the two partners
--      have done or skipped each activity in their sessions, and when they last did it. Ids and
--      counts only, for the two of them only, with the same checks as get_couple_sessions.

-- 1. The draft pack ------------------------------------------------------------------------------

insert into public.couple_activity_packs (id, sort_order, restricted, is_active) values
  -- A draft: off until the client has reviewed and approved it.
  ('kama_sutra', 3, false, false);

insert into public.couple_activities (id, pack_id, focus, level) values
  ('kama_sutra.two_minute_portrait', 'kama_sutra', 'connection', 1),
  ('kama_sutra.milk_and_water', 'kama_sutra', 'connection', 2),
  ('kama_sutra.twining_creeper', 'kama_sutra', 'affection', 2),
  ('kama_sutra.climbing_the_tree', 'kama_sutra', 'affection', 2),
  ('kama_sutra.completing_the_verse', 'kama_sutra', 'communication', 1),
  ('kama_sutra.mending_a_quarrel', 'kama_sutra', 'communication', 2),
  ('kama_sutra.scents_eyes_closed', 'kama_sutra', 'trust', 1),
  ('kama_sutra.three_evenings', 'kama_sutra', 'trust', 2),
  ('kama_sutra.sesame_and_rice', 'kama_sutra', 'comfort', 2),
  ('kama_sutra.combing_hair', 'kama_sutra', 'comfort', 2),
  ('kama_sutra.moon_and_stars', 'kama_sutra', 'romance', 1),
  ('kama_sutra.garland_gift', 'kama_sutra', 'romance', 1);


-- 2. What the two have done ----------------------------------------------------------------------

-- For each activity the two partners have done or skipped in their sessions: how many times each,
-- and when they last did it. Only activities that came up are listed. Players see only their own
-- couple's, while Modo Casal and couples challenges are open to them, as with get_couple_sessions;
-- a suspended or banned player gets nothing.
create function public.get_couple_activity_progress(couple_id uuid)
returns table (
  activity_id text,
  done_count integer,
  skipped_count integer,
  last_done_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
begin
  perform private.require_couple_activities(me);
  perform private.take_allowance(me, 'conversation');

  select c.* into couple
  from public.couples c
  where c.id = get_couple_activity_progress.couple_id and me in (c.inviter_id, c.partner_id);
  if not found or not private.couple_connected(couple) then
    raise exception 'couple_not_found';
  end if;
  if not private.couple_open(couple) then
    raise exception 'couple_not_joined';
  end if;

  return query
    select
      k.activity_id,
      (count(*) filter (where k.status = 'done'))::integer,
      (count(*) filter (where k.status = 'skipped'))::integer,
      max(k.resolved_at) filter (where k.status = 'done')
    from public.couple_session_cards k
    join public.couple_sessions s on s.id = k.session_id
    where s.couple_id = couple.id and k.status in ('done', 'skipped')
    group by k.activity_id
    order by k.activity_id;
end;
$$;

revoke execute on function public.get_couple_activity_progress(uuid)
from public, anon, authenticated;
grant execute on function public.get_couple_activity_progress(uuid) to authenticated;
