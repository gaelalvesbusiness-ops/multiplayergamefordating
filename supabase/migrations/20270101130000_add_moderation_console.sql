-- Migration 51: the moderators' console, for reviewing players' reports in the app.
--
-- Until now moderators review reports with the secret key or the SQL editor. This adds what a
-- console in the app needs, all of it off and empty until the project's owner decides otherwise:
--
--   * the switch `moderation_console`, off;
--   * private.moderators: who may use the console. Empty. Only the project's owner adds someone,
--     in the SQL editor, after deciding who moderates (docs/milestone-3/moderation-console.md);
--   * private.moderation_audit: every opening of a report's details and every change, by whom
--     and when. Nothing can change or remove a row, except the report's own deletion below;
--   * seven functions, each for a moderator in good standing only, while the switch is on:
--       moderation_list_reports      the queue, with filters, 1 to 100 a page, newest first
--       moderation_get_report        one report, its evidence and the player's restrictions
--       moderation_get_report_history  its audit history
--       moderation_set_report_status open, reviewing, actioned or dismissed, with a note
--       moderation_add_report_note   a note in the history, without changing anything
--       moderation_restrict_player   suspends or bans the reported player
--       moderation_lift_restriction  lifts a suspension or ban
--
-- Nothing is deleted here, and how long anything is kept doesn't change:
--   * a report is deleted by the nightly clean-up two years after it was closed (actioned or
--     dismissed), as before; its audit history goes with it;
--   * a photo's picture is kept while its report is open or being reviewed, as before
--     (private.photo_kept). Closing a report lets the existing clean-ups delete what it kept;
--     reopening it doesn't bring back what was already deleted;
--   * the picture itself is never returned: the console says whether it's still kept, its size
--     and when it was sent. Showing pictures to moderators is a separate decision.
--
-- Players still can't read reports. These functions refuse anyone not in private.moderators,
-- and logged-out visitors can't run them at all.
--
-- To undo this: drop the seven public functions, private.require_moderator(),
-- private.moderation_audit and private.moderators; delete the 'moderation_console' switch and put
-- back feature_switches_name_known as in add_personalized_quiz_questions.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards', 'game_responses', 'card_game_photos', 'personalized_quiz_questions',
      'moderation_console'
    )
  );

-- Off. Turning it on is a decision for the project's owner. Designated testers don't apply: the
-- console is for moderators only, whoever is a tester.
insert into private.feature_switches (name, enabled) values ('moderation_console', false);


-- Moderators -----------------------------------------------------------------------------------

create table private.moderators (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  -- Who decided, for the record: a name or a role, never a password.
  added_by text not null,
  why text not null,
  added_at timestamptz not null default now(),
  -- Set to remove someone; the row stays, for the record.
  removed_at timestamptz,
  constraint moderators_added_by_length check (char_length(added_by) between 1 and 100),
  constraint moderators_why_length check (char_length(why) between 1 and 500),
  constraint moderators_removed_after_added check (removed_at is null or removed_at >= added_at)
);

alter table private.moderators enable row level security;
revoke all on private.moderators from public, anon, authenticated, service_role;


-- The audit history ----------------------------------------------------------------------------

create table private.moderation_audit (
  id bigint generated always as identity primary key,
  -- Goes with the report, which the nightly clean-up deletes two years after it was closed.
  report_id uuid references public.player_reports (id) on delete cascade,
  -- A suspension or ban made or lifted here. Goes with it.
  action_id uuid references public.moderation_actions (id) on delete cascade,
  -- Kept empty if the moderator's account is deleted, so the history stays.
  moderator_id uuid references public.profiles (id) on delete set null,
  what text not null,
  from_status text,
  to_status text,
  note text,
  created_at timestamptz not null default now(),
  constraint moderation_audit_what_known check (
    what in ('viewed', 'status', 'note', 'restricted', 'lifted')
  ),
  constraint moderation_audit_about_something check (report_id is not null or action_id is not null),
  constraint moderation_audit_note_length check (char_length(note) between 1 and 2000)
);

create index moderation_audit_history_idx on private.moderation_audit (report_id, created_at, id);
create index moderation_audit_action_idx on private.moderation_audit (action_id);
create index moderation_audit_moderator_idx on private.moderation_audit (moderator_id);

alter table private.moderation_audit enable row level security;
revoke all on private.moderation_audit from public, anon, authenticated, service_role;
-- The project's owner can read it with the secret key. Nobody can change or remove a row.
grant select on private.moderation_audit to service_role;

-- The queue by what's asked most: a status, newest first.
create index player_reports_moderation_idx on public.player_reports (status, created_at desc, id desc);


-- Helpers --------------------------------------------------------------------------------------

-- Stops unless the switch is on and the caller is a moderator in good standing. Returns them.
create function private.require_moderator(kind text)
returns uuid
language plpgsql
volatile
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not coalesce(
    (select s.enabled from private.feature_switches s where s.name = 'moderation_console'),
    false
  ) then
    raise exception 'moderation_unavailable';
  end if;
  if not exists (
    select 1 from private.moderators m where m.user_id = me and m.removed_at is null
  ) then
    raise exception 'not_moderator';
  end if;
  if private.is_restricted(me) then
    raise exception 'account_restricted';
  end if;
  perform private.take_allowance(me, kind);
  return me;
end;
$$;

revoke execute on function private.require_moderator(text) from public;

-- A note as given: trimmed, empty as none, at most 2000 characters.
create function private.moderation_note(note text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  cleaned text := nullif(btrim(moderation_note.note), '');
begin
  if char_length(cleaned) > 2000 then
    raise exception 'invalid_request';
  end if;
  return cleaned;
end;
$$;

revoke execute on function private.moderation_note(text) from public;


-- The queue ------------------------------------------------------------------------------------

-- Reports, newest first, page by page: pass the last row's created_at and report_id to get the
-- next page. Every filter is optional.
create function public.moderation_list_reports(
  status_filter text default null,
  reason_filter text default null,
  context_filter text default null,
  before_created_at timestamptz default null,
  before_id uuid default null,
  page_size integer default 25
)
returns table (
  report_id uuid,
  reason text,
  context text,
  status text,
  created_at timestamptz,
  reviewed_at timestamptz,
  reporter_id uuid,
  reporter_username text,
  reported_id uuid,
  reported_username text,
  has_details boolean,
  -- What the report points to: 'photo', 'response', 'question', 'interaction' or none.
  evidence text,
  -- Reports about the same player still open or being reviewed, this one included.
  open_reports_about_player integer,
  -- Whether the reported player is suspended or banned now.
  player_restricted boolean
)
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform private.require_moderator('browse');
  if (status_filter is not null
      and status_filter not in ('open', 'reviewing', 'actioned', 'dismissed'))
    or (reason_filter is not null and reason_filter not in (
      'underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety',
      'unwanted_interaction', 'consent_violation'
    ))
    or (context_filter is not null and context_filter not in (
      'discovery', 'match', 'profile', 'conversation', 'experience', 'photo', 'response',
      'quiz_question'
    ))
    or (before_created_at is null) <> (before_id is null)
    or page_size is null
    or page_size not between 1 and 100
  then
    raise exception 'invalid_request';
  end if;

  return query
  select
    r.id,
    r.reason,
    r.context,
    r.status,
    r.created_at,
    r.reviewed_at,
    r.reporter_id,
    reporter.username,
    r.reported_id,
    reported.username,
    r.details is not null,
    case
      when exists (select 1 from public.view_once_photos p where p.report_id = r.id) then 'photo'
      when exists (select 1 from public.game_round_responses g where g.report_id = r.id)
        then 'response'
      when exists (select 1 from public.quiz_custom_questions q where q.report_id = r.id)
        then 'question'
      when r.interaction_id is not null then 'interaction'
    end,
    (
      select count(*)::integer from public.player_reports o
      where o.reported_id = r.reported_id and o.status in ('open', 'reviewing')
    ),
    r.reported_id is not null and private.is_restricted(r.reported_id)
  from public.player_reports r
  left join public.profiles reporter on reporter.id = r.reporter_id
  left join public.profiles reported on reported.id = r.reported_id
  where (status_filter is null or r.status = status_filter)
    and (reason_filter is null or r.reason = reason_filter)
    and (context_filter is null or r.context = context_filter)
    and (before_created_at is null or (r.created_at, r.id) < (before_created_at, before_id))
  order by r.created_at desc, r.id desc
  limit page_size;
end;
$$;


-- One report -----------------------------------------------------------------------------------

-- A report, what it points to and the reported player's suspensions and bans. Opening it is
-- recorded in its history. A photo's picture is never returned.
create function public.moderation_get_report(report_id uuid)
returns table (
  reason text,
  context text,
  status text,
  details text,
  created_at timestamptz,
  reviewed_at timestamptz,
  moderator_note text,
  reporter_id uuid,
  reporter_username text,
  reported_id uuid,
  reported_username text,
  interaction_id uuid,
  -- Predefined messages only (ids from the list): how many the conversation still has.
  interaction_messages integer,
  photo jsonb,
  response jsonb,
  question jsonb,
  -- Every report about the reported player, this one included.
  reports_about_player integer,
  restrictions jsonb
)
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_moderator('conversation');
  report public.player_reports;
begin
  select * into report from public.player_reports r where r.id = moderation_get_report.report_id;
  if not found then
    raise exception 'report_not_found';
  end if;

  insert into private.moderation_audit (report_id, moderator_id, what)
  values (report.id, me, 'viewed');

  return query
  select
    report.reason,
    report.context,
    report.status,
    report.details,
    report.created_at,
    report.reviewed_at,
    report.moderator_note,
    report.reporter_id,
    (select p.username from public.profiles p where p.id = report.reporter_id),
    report.reported_id,
    (select p.username from public.profiles p where p.id = report.reported_id),
    report.interaction_id,
    case when report.interaction_id is not null then (
      select count(*)::integer from public.interaction_messages m
      where m.interaction_id = report.interaction_id
    ) end,
    (
      select jsonb_build_object(
        'photo_id', p.id,
        'game', case when p.card_session_id is not null then 'seduction_cards' else 'truth_or_dare' end,
        'status', p.status,
        'byte_size', p.byte_size,
        'width', p.width,
        'height', p.height,
        'sent_at', p.created_at,
        'opened_at', p.opened_at,
        'reported_at', p.reported_at,
        'picture_kept', exists (select 1 from private.view_once_photo_images i where i.photo_id = p.id)
      )
      from public.view_once_photos p
      where p.report_id = report.id
      order by p.created_at desc
      limit 1
    ),
    (
      select jsonb_build_object(
        'response_id', g.id,
        'game', g.game_kind,
        'turn_number', g.turn_number,
        'prompt_id', g.prompt_id,
        'card_id', g.card_id,
        'card_option', g.card_option,
        'body', g.body,
        'choice', g.choice,
        'sent_at', g.created_at,
        'withdrawn_at', g.withdrawn_at,
        'reported_at', g.reported_at
      )
      from public.game_round_responses g
      where g.report_id = report.id
      order by g.created_at desc
      limit 1
    ),
    (
      select jsonb_build_object(
        'question_id', q.id,
        'body', q.body,
        'options', to_jsonb(q.options),
        'status', q.status,
        'written_at', q.created_at,
        'reported_at', q.reported_at
      )
      from public.quiz_custom_questions q
      where q.report_id = report.id
      order by q.created_at desc
      limit 1
    ),
    case when report.reported_id is not null then (
      select count(*)::integer from public.player_reports o where o.reported_id = report.reported_id
    ) end,
    coalesce((
      select jsonb_agg(
        jsonb_build_object(
          'action_id', a.id,
          'action', a.action,
          'reason', a.reason,
          'report_id', a.report_id,
          'starts_at', a.starts_at,
          'ends_at', a.ends_at,
          'lifted_at', a.lifted_at,
          'in_force', a.lifted_at is null and a.starts_at <= clock_timestamp()
            and (a.ends_at is null or a.ends_at > clock_timestamp())
        )
        order by a.created_at desc
      )
      from public.moderation_actions a
      where a.user_id = report.reported_id
    ), '[]'::jsonb);
end;
$$;

-- A report's history, oldest first: who opened it, changed it or wrote a note, and when.
create function public.moderation_get_report_history(report_id uuid)
returns table (
  created_at timestamptz,
  moderator_username text,
  what text,
  from_status text,
  to_status text,
  note text
)
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform private.require_moderator('browse');
  if not exists (
    select 1 from public.player_reports r where r.id = moderation_get_report_history.report_id
  ) then
    raise exception 'report_not_found';
  end if;
  return query
  select a.created_at, p.username, a.what, a.from_status, a.to_status, a.note
  from private.moderation_audit a
  left join public.profiles p on p.id = a.moderator_id
  where a.report_id = moderation_get_report_history.report_id
  order by a.created_at, a.id;
end;
$$;


-- Changes --------------------------------------------------------------------------------------

-- Moves a report on: open → reviewing → actioned or dismissed, or back to reviewing to look
-- again. Closing it (actioned or dismissed) needs a note, which becomes its moderator_note.
create function public.moderation_set_report_status(report_id uuid, status text, note text default null)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_moderator('interaction');
  cleaned text := private.moderation_note(note);
  report public.player_reports;
begin
  if moderation_set_report_status.status is null
    or moderation_set_report_status.status not in ('open', 'reviewing', 'actioned', 'dismissed')
  then
    raise exception 'invalid_request';
  end if;
  select * into report from public.player_reports r
  where r.id = moderation_set_report_status.report_id
  for update;
  if not found then
    raise exception 'report_not_found';
  end if;
  if report.status = moderation_set_report_status.status then
    raise exception 'report_unchanged';
  end if;
  -- Back to open only from reviewing; a closed report is looked at again as reviewing.
  if moderation_set_report_status.status = 'open' and report.status <> 'reviewing' then
    raise exception 'invalid_request';
  end if;
  if moderation_set_report_status.status in ('actioned', 'dismissed') and cleaned is null then
    raise exception 'note_needed';
  end if;

  begin
    update public.player_reports r
    set status = moderation_set_report_status.status,
      reviewed_at = case
        when moderation_set_report_status.status in ('actioned', 'dismissed') then now()
      end,
      moderator_note = case
        when moderation_set_report_status.status in ('actioned', 'dismissed') then cleaned
        else r.moderator_note
      end
    where r.id = report.id;
  exception when unique_violation then
    -- Reopening, while the same player has made a newer report about the same player.
    raise exception 'newer_report_open';
  end;

  insert into private.moderation_audit (report_id, moderator_id, what, from_status, to_status, note)
  values (report.id, me, 'status', report.status, moderation_set_report_status.status, cleaned);
end;
$$;

-- A note in a report's history, changing nothing else.
create function public.moderation_add_report_note(report_id uuid, note text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_moderator('interaction');
  cleaned text := private.moderation_note(note);
begin
  if cleaned is null then
    raise exception 'note_needed';
  end if;
  if not exists (
    select 1 from public.player_reports r where r.id = moderation_add_report_note.report_id
  ) then
    raise exception 'report_not_found';
  end if;
  insert into private.moderation_audit (report_id, moderator_id, what, note)
  values (moderation_add_report_note.report_id, me, 'note', cleaned);
end;
$$;

-- Suspends the reported player for 1 to 365 days, or bans them (days empty). It starts now and
-- closes their open rooms, as any suspension does (restrict_suspended_players.sql).
create function public.moderation_restrict_player(
  report_id uuid,
  action text,
  reason text,
  days integer default null
)
returns uuid
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_moderator('interaction');
  cleaned text := nullif(btrim(moderation_restrict_player.reason), '');
  report public.player_reports;
  made uuid;
begin
  if moderation_restrict_player.action is null
    or moderation_restrict_player.action not in ('suspend', 'ban')
    or cleaned is null
    or char_length(cleaned) > 500
    or (moderation_restrict_player.action = 'suspend'
      and (days is null or days not between 1 and 365))
    or (moderation_restrict_player.action = 'ban' and days is not null)
  then
    raise exception 'invalid_request';
  end if;
  select * into report from public.player_reports r
  where r.id = moderation_restrict_player.report_id
  for update;
  if not found then
    raise exception 'report_not_found';
  end if;
  if report.reported_id is null then
    raise exception 'player_not_found';
  end if;
  if report.reported_id = me then
    raise exception 'own_profile';
  end if;
  -- Another moderator: the project's owner removes them from the moderators first.
  if exists (
    select 1 from private.moderators m
    where m.user_id = report.reported_id and m.removed_at is null
  ) then
    raise exception 'player_is_moderator';
  end if;

  insert into public.moderation_actions (user_id, action, reason, report_id, ends_at, created_by)
  values (
    report.reported_id,
    moderation_restrict_player.action,
    cleaned,
    report.id,
    case when days is not null then now() + days * interval '1 day' end,
    'moderator:' || me::text
  )
  returning id into made;

  insert into private.moderation_audit (report_id, action_id, moderator_id, what, note)
  values (report.id, made, me, 'restricted', moderation_restrict_player.action || ': ' || cleaned);
  return made;
end;
$$;

-- Lifts a suspension or ban that's still in force, with a note.
create function public.moderation_lift_restriction(action_id uuid, note text)
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  me uuid := private.require_moderator('interaction');
  cleaned text := private.moderation_note(note);
  restriction public.moderation_actions;
begin
  if cleaned is null then
    raise exception 'note_needed';
  end if;
  select * into restriction from public.moderation_actions a
  where a.id = moderation_lift_restriction.action_id
  for update;
  if not found then
    raise exception 'restriction_not_found';
  end if;
  if restriction.lifted_at is not null
    or (restriction.ends_at is not null and restriction.ends_at <= clock_timestamp())
  then
    raise exception 'restriction_not_in_force';
  end if;
  if restriction.user_id = me then
    raise exception 'own_profile';
  end if;

  update public.moderation_actions a set lifted_at = now() where a.id = restriction.id;

  insert into private.moderation_audit (report_id, action_id, moderator_id, what, note)
  values (restriction.report_id, restriction.id, me, 'lifted', cleaned);
end;
$$;


-- Who can run them -----------------------------------------------------------------------------

revoke execute on function public.moderation_list_reports(text, text, text, timestamptz, uuid, integer) from public, anon, authenticated;
revoke execute on function public.moderation_get_report(uuid) from public, anon, authenticated;
revoke execute on function public.moderation_get_report_history(uuid) from public, anon, authenticated;
revoke execute on function public.moderation_set_report_status(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.moderation_add_report_note(uuid, text) from public, anon, authenticated;
revoke execute on function public.moderation_restrict_player(uuid, text, text, integer) from public, anon, authenticated;
revoke execute on function public.moderation_lift_restriction(uuid, text) from public, anon, authenticated;

-- Logged-in players can call them; each refuses anyone who isn't a moderator.
grant execute on function public.moderation_list_reports(text, text, text, timestamptz, uuid, integer) to authenticated;
grant execute on function public.moderation_get_report(uuid) to authenticated;
grant execute on function public.moderation_get_report_history(uuid) to authenticated;
grant execute on function public.moderation_set_report_status(uuid, text, text) to authenticated;
grant execute on function public.moderation_add_report_note(uuid, text) to authenticated;
grant execute on function public.moderation_restrict_player(uuid, text, text, integer) to authenticated;
grant execute on function public.moderation_lift_restriction(uuid, text) to authenticated;
