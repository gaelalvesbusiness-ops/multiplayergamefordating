-- Minha curiosidade: questions players write for Entre Nós (Milestone 3, final development phase,
-- 24 December 2026). A player who is curious about something can write a question of their own,
-- with its options, for a player they can play Entre Nós with; it may come up, mixed with the
-- others, in the next quiz between the two, without saying who wrote it.
--
--   * Writing. A question is plain text, at most max_length (250) characters, with three or four
--     options of at most option_max_length (80) characters each, all different; cleaned as
--     answers are (private.clean_response in add_game_responses.sql). It's for one partner: a
--     player the author can play Entre Nós with now (a match, a friend, or the other player in
--     their room: private.quiz_connection in add_quiz.sql), so a couple in Modo Casal too. A
--     player writes at most per_day (2) a day, whatever the partner, counted by the day in
--     day_zone (America/Sao_Paulo): taken at once, safely when two arrive together, and not
--     given back when a question is deleted. At most queued_per_partner (10) wait for the same
--     partner. Until it's asked, the author can change or delete it.
--   * Asking. When a quiz between the two is invited (invite_to_quiz, below, as in add_quiz.sql
--     plus what's marked "Questions"), at most one waiting question for the pair, by either of
--     them, takes the place of one of the drawn questions, at random: the quiz keeps its number
--     of questions, and both players get the same ones, in the same order. If both have
--     questions waiting, the one whose last question was asked longest ago goes first (so they
--     take turns), then the oldest. A question is taken once: it's locked while it's taken, and
--     marked as asked in that quiz. If the invitation is declined, cancelled or runs out, or the
--     quiz ends before either player reached it, it waits again for the next quiz. Questions
--     are never asked between two players while one has an open report about the other, or
--     while either has said they don't want questions written by players.
--   * Answering. As any question: each player chooses an option, the other sees it at once,
--     and the two are compared. Its text is shown as written, in its author's language, never
--     translated, to the two players of that quiz only (get_quiz_custom_questions). Nothing says
--     who wrote it: not the quiz, its answers, its history, the live updates (always empty) or
--     the question's id. With this switch on, a player can also skip any question (option
--     'skipped'), with no penalty; skipped questions don't count as the same answer anywhere.
--     Both players need an app that knows these questions (1.0-test.8 or later).
--   * Safety. Players have no rights on the tables: everything goes through the functions below,
--     which check who is asking, the partner, the quiz and the switch. Any question of a quiz can
--     be reported (report_quiz_question), with the same reply whoever wrote it: a written one
--     makes an ordinary player_reports row about its author (context 'quiz_question'), kept for
--     moderators with the question while the report is open; one of the catalogue's is kept for
--     the content review. Moderators can read who wrote what (the service role). A block deletes
--     the questions waiting between the two, unless one has an open report about the other. A
--     deleted account deletes the questions it wrote, and those written for it.
--   * Keeping. A question waiting more than queue_days (30) is deleted. An asked one is deleted
--     with its quiz (delete_old_quizzes in add_quiz.sql), and nothing of it is left after.
--   * The switch, 'personalized_quiz_questions', is off: turning it on is the project owner's
--     decision. Off, nothing can be written, nothing is asked and nothing can be skipped; what
--     was asked already can still be read in its quiz.
--
-- Needs add_quiz.sql, add_couples_mode.sql and add_game_responses.sql.
--
-- Rollback: unschedule 'delete-old-quiz-questions'; drop the triggers and functions created
-- below; restore invite_to_quiz() and submit_quiz_answer() from add_quiz.sql, get_couple_history()
-- and get_couple_insights() from add_couples_mode.sql, report_player() from
-- add_game_responses.sql and get_feature_availability() from add_card_game_photos_switch.sql;
-- delete or change any answer 'skipped' and any report with context 'quiz_question', then put back
-- player_reports_context_known as in add_game_responses.sql; delete the quiz_questions rows of
-- category 'custom' (and their answers and quizzes), then the category; drop the tables and the
-- sequence created below; delete the 'personalized_quiz_questions' switch and put back
-- feature_switches_name_known as in add_card_game_photos_switch.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in (
      'discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz',
      'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera',
      'seduction_cards', 'game_responses', 'card_game_photos', 'personalized_quiz_questions'
    )
  );

-- Off. Turning it on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values ('personalized_quiz_questions', false);


-- Settings -------------------------------------------------------------------------------------

create table private.quiz_question_settings (
  id boolean primary key default true,
  -- How many questions a player may write in a day, for every partner together.
  per_day integer not null default 2,
  -- The day that counts: it starts at midnight here.
  day_zone text not null default 'America/Sao_Paulo',
  -- The most characters in a question, and in each option, after they're cleaned.
  max_length integer not null default 250,
  option_max_length integer not null default 80,
  -- How many may wait, unasked, for the same partner.
  queued_per_partner integer not null default 10,
  -- How long one waits to be asked, before it's deleted.
  queue_days integer not null default 30,
  updated_at timestamptz not null default now(),
  constraint quiz_question_settings_one_row check (id),
  constraint quiz_question_settings_limits check (
    per_day between 1 and 20
    and max_length between 20 and 500
    and option_max_length between 10 and 200
    and queued_per_partner between 1 and 50
    and queue_days between 1 and 180
  )
);

insert into private.quiz_question_settings default values;


-- The questions --------------------------------------------------------------------------------

-- Each written question is a question of the catalogue too, in a category of its own that's
-- never drawn ('custom', inactive, never in a mix), with options 'a' to 'd': the quiz, its
-- answers and its live updates work as for any question. Its id says nothing about its author.
insert into public.quiz_categories (id, sort_order, in_mix, is_active)
values ('custom', 1000, false, false);

create sequence private.quiz_custom_question_order;
revoke all on sequence private.quiz_custom_question_order from public;

-- Its text, its author and its partner. Players never read this table: the functions below give
-- each what they may see.
create table public.quiz_custom_questions (
  id uuid primary key default gen_random_uuid(),
  question_id text not null unique references public.quiz_questions (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  partner_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  -- The options' texts, in order: 'a', 'b', 'c' and 'd'.
  options text[] not null,
  -- 'queued': waiting for the next quiz between the two. 'used': asked in session_id.
  status text not null default 'queued',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  session_id uuid references public.quiz_sessions (id) on delete cascade,
  used_at timestamptz,
  -- The report about it, if its partner reported it, kept for moderators.
  report_id uuid references public.player_reports (id) on delete set null,
  reported_at timestamptz,
  constraint quiz_custom_questions_two_players check (author_id <> partner_id),
  constraint quiz_custom_questions_status_known check (status in ('queued', 'used')),
  constraint quiz_custom_questions_used_in_a_quiz check (
    (status = 'used') = (session_id is not null) and (status = 'used') = (used_at is not null)
  ),
  constraint quiz_custom_questions_body_length check (char_length(body) between 1 and 500),
  constraint quiz_custom_questions_options check (
    array_ndims(options) = 1
    and cardinality(options) between 3 and 4
    and array_position(options, null) is null
  )
);

create index quiz_custom_questions_pair_idx
  on public.quiz_custom_questions (least(author_id, partner_id), greatest(author_id, partner_id), status);
create index quiz_custom_questions_author_idx on public.quiz_custom_questions (author_id, created_at desc);
create index quiz_custom_questions_partner_idx on public.quiz_custom_questions (partner_id);
create index quiz_custom_questions_session_idx on public.quiz_custom_questions (session_id)
  where session_id is not null;
create index quiz_custom_questions_report_idx on public.quiz_custom_questions (report_id)
  where report_id is not null;

alter table public.quiz_custom_questions enable row level security;
revoke all on public.quiz_custom_questions from public, anon, authenticated;
grant select on public.quiz_custom_questions to service_role;

-- How many questions each player has written each day: taken when one is written, never given
-- back. Days before yesterday are deleted each night.
create table private.quiz_question_allowance (
  player_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  written integer not null default 0,
  primary key (player_id, day),
  constraint quiz_question_allowance_count check (written >= 0)
);

-- Whether a player wants questions written by players in their quizzes. Without a row, they do.
-- Off, none is asked in their quizzes, and they can't write one.
create table private.quiz_question_preferences (
  player_id uuid primary key references public.profiles (id) on delete cascade,
  receive boolean not null,
  updated_at timestamptz not null default now()
);

-- Reports about questions of the catalogue, for the content review: which question, and why.
create table private.quiz_question_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles (id) on delete cascade,
  question_id text not null references public.quiz_questions (id) on delete cascade,
  session_id uuid references public.quiz_sessions (id) on delete set null,
  reason text not null,
  details text,
  created_at timestamptz not null default now(),
  constraint quiz_question_reports_once unique (reporter_id, question_id)
);


-- Reports --------------------------------------------------------------------------------------

alter table public.player_reports
  drop constraint player_reports_context_known,
  add constraint player_reports_context_known check (
    context in (
      'discovery', 'match', 'profile', 'conversation', 'experience', 'photo', 'response',
      'quiz_question'
    )
  );


-- Helpers --------------------------------------------------------------------------------------

create function private.quiz_question_settings()
returns private.quiz_question_settings
language sql
stable
set search_path = ''
as $$
  select s.* from private.quiz_question_settings s;
$$;

-- Stops unless Entre Nós and written questions are on and the player can use them.
create function private.require_quiz_question_player(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform private.require_quiz_player(player);
  if not private.feature_is_on('personalized_quiz_questions') then
    raise exception 'quiz_questions_unavailable';
  end if;
end;
$$;

-- The day a question written now counts for, in the settings' time zone.
create function private.quiz_question_day()
returns date
language sql
stable
set search_path = ''
as $$
  select (now() at time zone (private.quiz_question_settings()).day_zone)::date;
$$;

-- Whether a player wants questions written by players in their quizzes.
create function private.receives_quiz_questions(player uuid)
returns boolean
language sql
stable
set search_path = ''
as $$
  select coalesce(
    (select p.receive from private.quiz_question_preferences p where p.player_id = receives_quiz_questions.player),
    true
  );
$$;

-- How many questions a player can still write today.
create function private.quiz_questions_left(player uuid)
returns integer
language sql
stable
set search_path = ''
as $$
  select greatest(
    (private.quiz_question_settings()).per_day - coalesce((
      select a.written from private.quiz_question_allowance a
      where a.player_id = quiz_questions_left.player and a.day = private.quiz_question_day()
    ), 0),
    0
  );
$$;

-- Takes one of today's questions for the player, or stops with 'quiz_question_limit' if none is
-- left. One statement: two questions written at the same moment wait for each other, and only as
-- many as the day allows get through. Returns how many are left after this one.
create function private.take_quiz_question(player uuid)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  settings private.quiz_question_settings := private.quiz_question_settings();
  written integer;
begin
  insert into private.quiz_question_allowance as a (player_id, day, written)
  values (take_quiz_question.player, private.quiz_question_day(), 1)
  on conflict (player_id, day) do update
    set written = a.written + 1
    where a.written < settings.per_day
  returning a.written into written;
  if written is null or written > settings.per_day then
    raise exception 'quiz_question_limit';
  end if;
  return settings.per_day - written;
end;
$$;

-- A question's text, cleaned, or a stop: 'quiz_question_empty' or 'quiz_question_too_long'.
create function private.clean_quiz_question(body text)
returns text
language plpgsql
stable
set search_path = ''
as $$
begin
  return private.clean_response(clean_quiz_question.body, (private.quiz_question_settings()).max_length);
exception when raise_exception then
  if sqlerrm = 'response_empty' then
    raise exception 'quiz_question_empty';
  elsif sqlerrm = 'response_too_long' then
    raise exception 'quiz_question_too_long';
  end if;
  raise;
end;
$$;

-- A question's options, cleaned, on one line each: three or four, each at most
-- option_max_length characters, no two the same (whatever their case). Stops with
-- 'quiz_question_options_invalid' otherwise.
create function private.clean_quiz_options(options text[])
returns text[]
language plpgsql
stable
set search_path = ''
as $$
declare
  limit_length integer := (private.quiz_question_settings()).option_max_length;
  cleaned text[] := '{}';
  each_option text;
begin
  if clean_quiz_options.options is null
    or coalesce(array_ndims(clean_quiz_options.options), 0) <> 1
    or cardinality(clean_quiz_options.options) not between 3 and 4
  then
    raise exception 'quiz_question_options_invalid';
  end if;
  foreach each_option in array clean_quiz_options.options loop
    begin
      each_option := private.clean_response(
        regexp_replace(coalesce(each_option, ''), '[\r\n]+', ' ', 'g'), limit_length
      );
    exception when raise_exception then
      raise exception 'quiz_question_options_invalid';
    end;
    if lower(each_option) = any (select lower(o) from unnest(cleaned) as o) then
      raise exception 'quiz_question_options_invalid';
    end if;
    cleaned := cleaned || each_option;
  end loop;
  return cleaned;
end;
$$;

-- The option ids of a written question with `count` options: 'a', 'b', 'c' and, with four, 'd'.
create function private.quiz_custom_option_ids(count integer)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select (array['a', 'b', 'c', 'd'])[1:quiz_custom_option_ids.count];
$$;

-- Whether a player may report with this reason and these details, as report_player() checks.
create function private.quiz_report_valid(reason text, details text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    quiz_report_valid.reason in (
      'underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety',
      'unwanted_interaction', 'consent_violation'
    )
    and coalesce(char_length(nullif(btrim(quiz_report_valid.details), '')), 0) <= 1000,
    false
  );
$$;

revoke execute on function
  private.quiz_question_settings(),
  private.require_quiz_question_player(uuid),
  private.quiz_question_day(),
  private.receives_quiz_questions(uuid),
  private.quiz_questions_left(uuid),
  private.take_quiz_question(uuid),
  private.clean_quiz_question(text),
  private.clean_quiz_options(text[]),
  private.quiz_custom_option_ids(integer),
  private.quiz_report_valid(text, text)
from public;


-- For players: writing -------------------------------------------------------------------------

-- Whether the player can write questions now, how many more today, the limits, whether they
-- want such questions in their quizzes, and when the day starts again.
create function public.get_quiz_question_status()
returns table (
  available boolean,
  per_day integer,
  remaining integer,
  max_length integer,
  option_max_length integer,
  receive boolean,
  resets_at timestamptz
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.quiz_question_settings := private.quiz_question_settings();
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  return query select
    private.feature_is_on('quiz') and private.feature_is_on('personalized_quiz_questions')
      and not private.is_restricted(me),
    settings.per_day,
    private.quiz_questions_left(me),
    settings.max_length,
    settings.option_max_length,
    private.receives_quiz_questions(me),
    ((private.quiz_question_day() + 1)::timestamp at time zone settings.day_zone);
end;
$$;

-- The questions the player wrote, the latest first: waiting ones, and those already asked. Only
-- the author sees them here.
create function public.get_my_quiz_questions()
returns table (
  question_id uuid,
  partner_id uuid,
  partner_username text,
  partner_avatar_id text,
  body text,
  options text[],
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  used_at timestamptz,
  expires_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  settings private.quiz_question_settings := private.quiz_question_settings();
begin
  perform private.require_quiz_question_player(me);
  perform private.take_allowance(me, 'browse');

  return query
    select c.id, p.id, p.username, p.avatar_id, c.body, c.options, c.status, c.created_at,
      c.updated_at, c.used_at,
      case when c.status = 'queued' then c.created_at + make_interval(days => settings.queue_days) end
    from public.quiz_custom_questions c
    join public.profiles p on p.id = c.partner_id
    where c.author_id = me
    order by (c.status = 'queued') desc, c.created_at desc
    limit 100;
end;
$$;

-- Writes a question for `partner_id`, a player the player can play Entre Nós with now. Returns
-- the question and how many more the player can write today.
create function public.create_quiz_question(partner_id uuid, body text, options text[])
returns table (question_id uuid, remaining integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  partner uuid := create_quiz_question.partner_id;
  settings private.quiz_question_settings := private.quiz_question_settings();
  cleaned text;
  cleaned_options text[];
  catalogue_id text;
  new_id uuid;
  left_today integer;
begin
  perform private.require_quiz_question_player(me);
  if partner is null or partner = me then
    raise exception 'invalid_request';
  end if;
  cleaned := private.clean_quiz_question(create_quiz_question.body);
  cleaned_options := private.clean_quiz_options(create_quiz_question.options);
  if not private.receives_quiz_questions(me) then
    raise exception 'quiz_questions_off';
  end if;

  perform private.take_allowance(me, 'interaction');
  if not exists (select 1 from public.profiles p where p.id = partner) then
    raise exception 'quiz_partner_not_found';
  end if;
  perform private.lock_players(me, partner);
  -- Checked now that a block, a removal or a suspension can't happen meanwhile.
  if not exists (select 1 from private.quiz_connection(me, partner)) then
    raise exception 'quiz_partner_not_found';
  end if;
  if (
    select count(*) from public.quiz_custom_questions c
    where c.author_id = me and c.partner_id = partner and c.status = 'queued'
  ) >= settings.queued_per_partner then
    raise exception 'quiz_question_queue_full';
  end if;

  -- Last, once everything else is right: a question refused doesn't count.
  left_today := private.take_quiz_question(me);

  catalogue_id := 'custom.q' || replace(gen_random_uuid()::text, '-', '');
  insert into public.quiz_questions (id, category_id, sort_order, audience, option_ids, is_active)
  values (
    catalogue_id, 'custom', nextval('private.quiz_custom_question_order'), 'general',
    private.quiz_custom_option_ids(cardinality(cleaned_options)), false
  );
  insert into public.quiz_custom_questions as c (question_id, author_id, partner_id, body, options)
  values (catalogue_id, me, partner, cleaned, cleaned_options)
  returning c.id into new_id;

  return query select new_id, left_today;
end;
$$;

-- Changes a question the player wrote, while it's waiting. Doesn't count as a new one.
create function public.update_quiz_question(question_id uuid, body text, options text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  question public.quiz_custom_questions;
  cleaned text;
  cleaned_options text[];
begin
  perform private.require_quiz_question_player(me);
  cleaned := private.clean_quiz_question(update_quiz_question.body);
  cleaned_options := private.clean_quiz_options(update_quiz_question.options);
  perform private.take_allowance(me, 'interaction');

  select c.* into question
  from public.quiz_custom_questions c
  where c.id = update_quiz_question.question_id and c.author_id = me
  for update;
  if not found then
    raise exception 'quiz_question_not_found';
  end if;
  if question.status <> 'queued' then
    raise exception 'quiz_question_used';
  end if;

  update public.quiz_questions q
  set option_ids = private.quiz_custom_option_ids(cardinality(cleaned_options))
  where q.id = question.question_id;
  update public.quiz_custom_questions c
  set body = cleaned, options = cleaned_options, updated_at = now()
  where c.id = question.id;
end;
$$;

-- Deletes a question the player wrote, while it's waiting. Today's count stays as it was. The
-- player's own thing: it works whatever the switches, and while they're suspended.
create function public.delete_quiz_question(question_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  question public.quiz_custom_questions;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');

  select c.* into question
  from public.quiz_custom_questions c
  where c.id = delete_quiz_question.question_id and c.author_id = me
  for update;
  if not found then
    raise exception 'quiz_question_not_found';
  end if;
  if question.status <> 'queued' then
    raise exception 'quiz_question_used';
  end if;

  delete from public.quiz_custom_questions c where c.id = question.id;
  delete from public.quiz_questions q
  where q.id = question.question_id
    and not exists (select 1 from public.quiz_answers a where a.question_id = q.id);
end;
$$;

-- Whether the player wants questions written by players in their quizzes. Off, none is asked in
-- their quizzes (theirs included), and they can't write one; those waiting stay as they are.
-- Saying no works whatever the switches, and while suspended; saying yes needs both.
create function public.set_quiz_question_preference(receive boolean)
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
  if set_quiz_question_preference.receive is null then
    raise exception 'invalid_request';
  end if;
  if set_quiz_question_preference.receive then
    perform private.require_quiz_question_player(me);
  end if;
  perform private.take_allowance(me, 'interaction');
  insert into private.quiz_question_preferences as p (player_id, receive)
  values (me, set_quiz_question_preference.receive)
  on conflict (player_id) do update set receive = excluded.receive, updated_at = now();
end;
$$;


-- For players: playing -------------------------------------------------------------------------

-- The written questions of a quiz the player is in, once it has started: each one's id in the
-- quiz, its text and its options' texts, in order ('a' first). The same for both players, and
-- nothing about who wrote it. Readable even once the switch is off, so a quiz can be finished.
create function public.get_quiz_custom_questions(session_id uuid)
returns table (question_id text, body text, options text[])
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  quiz public.quiz_sessions;
begin
  perform private.require_quiz_player(me);
  perform private.take_allowance(me, 'conversation');

  select s.* into quiz
  from public.quiz_sessions s
  where s.id = get_quiz_custom_questions.session_id and me in (s.player_one_id, s.player_two_id);
  if not found or not private.quiz_connected(quiz) then
    raise exception 'quiz_not_found';
  end if;
  if quiz.accepted_at is null then
    return;
  end if;

  return query
    select c.question_id, c.body, c.options
    from public.quiz_custom_questions c
    where c.session_id = quiz.id and c.question_id = any (quiz.question_ids)
    order by c.question_id;
end;
$$;

-- Reports question `question_number` of a quiz the player is in: harassing, inappropriate, and
-- so on, as for a player. The reply is the same whoever wrote it. A written one makes a report
-- about its author (context 'quiz_question'), and the question is kept with it for moderators;
-- the author reporting their own question changes nothing. One of the catalogue's is kept for
-- the content review. To move on, the player can skip it (submit_quiz_answer, 'skipped').
-- Keeping safe works for everyone: whatever the switches, and while suspended.
create function public.report_quiz_question(
  session_id uuid,
  question_number integer,
  reason text,
  details text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  quiz public.quiz_sessions;
  asked text;
  question public.quiz_custom_questions;
  written boolean;
  report uuid;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  if not private.quiz_report_valid(report_quiz_question.reason, report_quiz_question.details) then
    raise exception 'invalid_report';
  end if;

  select s.* into quiz
  from public.quiz_sessions s
  where s.id = report_quiz_question.session_id and me in (s.player_one_id, s.player_two_id);
  if not found or quiz.accepted_at is null then
    raise exception 'quiz_not_found';
  end if;
  if report_quiz_question.question_number is null
    or report_quiz_question.question_number not between 1 and cardinality(quiz.question_ids)
  then
    raise exception 'invalid_request';
  end if;
  asked := quiz.question_ids[report_quiz_question.question_number];

  select c.* into question
  from public.quiz_custom_questions c
  where c.question_id = asked and c.session_id = quiz.id;
  written := found;

  if written and question.author_id <> me then
    -- report_player() counts the report and locks the two players. An open report already there
    -- is fine: the question joins it.
    begin
      perform public.report_player(
        question.author_id, report_quiz_question.reason, report_quiz_question.details, 'quiz_question'
      );
    exception when raise_exception then
      if sqlerrm <> 'already_reported' then
        raise;
      end if;
    end;

    select r.id into report
    from public.player_reports r
    where r.reporter_id = me and r.reported_id = question.author_id and r.status in ('open', 'reviewing');

    update public.quiz_custom_questions c
    set report_id = coalesce(report, c.report_id), reported_at = coalesce(c.reported_at, now())
    where c.id = question.id;
    return;
  end if;

  -- The catalogue's, or the player's own: counted as a report, with the same reply.
  perform private.take_allowance(me, 'report');
  if not written then
    insert into private.quiz_question_reports (reporter_id, question_id, session_id, reason, details)
    values (
      me, asked, quiz.id, report_quiz_question.reason,
      nullif(btrim(report_quiz_question.details), '')
    )
    on conflict on constraint quiz_question_reports_once do nothing;
  end if;
end;
$$;


-- Asking ---------------------------------------------------------------------------------------

-- As in add_quiz.sql, plus what's marked "Questions".
create or replace function public.invite_to_quiz(
  partner_id uuid,
  category_id text default null,
  question_count integer default null
)
returns table (session_id uuid, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  partner uuid := invite_to_quiz.partner_id;
  wanted_category text := invite_to_quiz.category_id;
  settings private.quiz_settings;
  how record;
  existing public.quiz_sessions;
  questions text[];
  new_id uuid;
  -- Questions: the written question asked in this quiz, if there's one, and where.
  written public.quiz_custom_questions;
  place integer;
begin
  perform private.require_quiz_player(me);
  if partner is null or partner = me then
    raise exception 'invalid_request';
  end if;
  if wanted_category is not null and not exists (
    select 1 from public.quiz_categories c where c.id = wanted_category and c.is_active
  ) then
    raise exception 'invalid_request';
  end if;
  if invite_to_quiz.question_count is not null
    and invite_to_quiz.question_count not between 3 and 10
  then
    raise exception 'invalid_request';
  end if;

  perform private.take_allowance(me, 'interaction');
  if not exists (select 1 from public.profiles p where p.id = partner) then
    raise exception 'quiz_partner_not_found';
  end if;
  perform private.lock_players(me, partner);
  perform private.expire_quiz_invitations(me, partner);

  -- Checked now that a block, a removal or a suspension can't happen meanwhile.
  select * into how from private.quiz_connection(me, partner) limit 1;
  if not found then
    raise exception 'quiz_partner_not_found';
  end if;

  select s.* into existing
  from public.quiz_sessions s
  where least(s.player_one_id, s.player_two_id) = least(me, partner)
    and greatest(s.player_one_id, s.player_two_id) = greatest(me, partner)
    and s.status in ('invited', 'active')
  for update;

  if found then
    if not private.quiz_connected(existing) then
      raise exception 'quiz_partner_not_found';
    end if;
    if existing.status = 'invited' and existing.category_id is not distinct from wanted_category then
      -- Both asked for the same quiz: a yes from each.
      if existing.player_two_id = me then
        update public.quiz_sessions s
        set status = 'active', accepted_at = now()
        where s.id = existing.id;
        return query select existing.id, 'active'::text;
        return;
      end if;
      return query select existing.id, existing.status;
      return;
    end if;
    raise exception 'quiz_already_open';
  end if;

  select * into settings from private.quiz_settings;

  if exists (
    select 1 from public.quiz_sessions s
    where s.player_one_id = me
      and s.player_two_id = partner
      and s.status = 'declined'
      and s.closed_at > now() - make_interval(hours => settings.decline_cooldown_hours)
  ) then
    raise exception 'request_cooldown';
  end if;

  if (
    select count(*) from public.quiz_sessions s
    where s.player_one_id = me
      and s.player_two_id = partner
      and s.status in ('declined', 'cancelled', 'expired')
      and s.created_at > now() - interval '24 hours'
  ) >= settings.unanswered_invitations_per_day then
    raise exception 'too_many_requests';
  end if;

  questions := private.draw_quiz_questions(
    me, partner, wanted_category, coalesce(invite_to_quiz.question_count, settings.question_count)
  );
  if cardinality(questions) = 0 then
    raise exception 'invalid_request';
  end if;

  -- Questions: at most one written question waiting for the two, by either, takes the place of
  -- a drawn one, at random. The one whose last question was asked longest ago goes first, then
  -- the oldest. Locked as it's taken: it can't be asked twice.
  if private.feature_is_on('personalized_quiz_questions')
    and private.receives_quiz_questions(me)
    and private.receives_quiz_questions(partner)
    and not private.under_report(me, partner)
  then
    select c.* into written
    from public.quiz_custom_questions c
    where c.status = 'queued'
      and (
        (c.author_id = me and c.partner_id = partner)
        or (c.author_id = partner and c.partner_id = me)
      )
      and c.created_at > now() - make_interval(days => (private.quiz_question_settings()).queue_days)
    order by
      (
        select max(u.used_at) from public.quiz_custom_questions u
        where u.author_id = c.author_id and u.partner_id = c.partner_id and u.status = 'used'
      ) asc nulls first,
      c.created_at,
      c.id
    limit 1
    for update of c skip locked;
    if found then
      place := 1 + floor(random() * cardinality(questions))::integer;
      questions[place] := written.question_id;
    end if;
  end if;

  insert into public.quiz_sessions as s (
    context, match_id, room_id, player_one_id, player_two_id, category_id, question_ids,
    expires_at
  )
  values (
    how.context, how.match_id, how.room_id, me, partner, wanted_category, questions,
    now() + make_interval(hours => settings.invitation_hours)
  )
  returning s.id into new_id;

  -- Questions: asked in this quiz.
  if written.id is not null then
    update public.quiz_custom_questions c
    set status = 'used', session_id = new_id, used_at = now()
    where c.id = written.id;
  end if;

  return query select new_id, 'invited'::text;
end;
$$;



-- Answering ------------------------------------------------------------------------------------

-- As in add_quiz.sql, plus what's marked "Questions". A skipped question is answered 'skipped':
-- it counts as answered, so the quiz goes on, and never as the same answer.
create or replace function public.submit_quiz_answer(
  session_id uuid,
  question_number integer,
  option_id text,
  client_id uuid
)
returns table (answered_at timestamptz, status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  quiz public.quiz_sessions;
  kept public.quiz_answers;
  question public.quiz_questions;
  answered integer;
  partner_answered integer;
  total integer;
  outcome text;
begin
  perform private.require_quiz_player(me);
  if submit_quiz_answer.client_id is null
    or submit_quiz_answer.question_number is null
    or submit_quiz_answer.option_id is null
  then
    raise exception 'invalid_request';
  end if;
  perform private.take_allowance(me, 'message');
  quiz := private.lock_quiz(me, submit_quiz_answer.session_id);

  -- The same answer again.
  select a.* into kept
  from public.quiz_answers a
  where a.session_id = quiz.id and a.player_id = me and a.client_id = submit_quiz_answer.client_id;
  if found then
    return query select kept.created_at, quiz.status;
    return;
  end if;

  if quiz.status = 'invited' then
    raise exception 'quiz_not_started';
  end if;
  if quiz.status = 'completed' then
    raise exception 'quiz_completed';
  end if;
  if quiz.status <> 'active' then
    raise exception 'quiz_closed';
  end if;
  if not private.quiz_connected(quiz) then
    raise exception 'quiz_not_found';
  end if;

  total := cardinality(quiz.question_ids);
  if submit_quiz_answer.question_number not between 1 and total then
    raise exception 'invalid_request';
  end if;

  select count(*) filter (where a.player_id = me), count(*) filter (where a.player_id <> me)
  into answered, partner_answered
  from public.quiz_answers a
  where a.session_id = quiz.id;

  if submit_quiz_answer.question_number <= answered then
    raise exception 'already_answered';
  end if;
  if submit_quiz_answer.question_number <> answered + 1 then
    raise exception 'invalid_request';
  end if;

  select q.* into question
  from public.quiz_questions q
  where q.id = quiz.question_ids[submit_quiz_answer.question_number];
  -- Questions: with written questions on, any question can be skipped, with no penalty.
  if not coalesce(submit_quiz_answer.option_id = any (question.option_ids), false)
    and not (
      submit_quiz_answer.option_id = 'skipped'
      and question.id is not null
      and private.feature_is_on('personalized_quiz_questions')
    )
  then
    raise exception 'invalid_request';
  end if;

  insert into public.quiz_answers as a (
    session_id, player_id, question_number, question_id, option_id, client_id
  )
  values (
    quiz.id, me, submit_quiz_answer.question_number, question.id, submit_quiz_answer.option_id,
    submit_quiz_answer.client_id
  )
  returning a.* into kept;

  outcome := 'active';
  if answered + 1 = total and partner_answered = total then
    update public.quiz_sessions s
    set status = 'completed', completed_at = now()
    where s.id = quiz.id;
    outcome := 'completed';
  end if;

  return query select kept.created_at, outcome;
end;
$$;



-- Reports, as in add_game_responses.sql, plus what's marked "Questions" ------------------------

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
  conversation uuid;
  player uuid;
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
      'underage', 'harassment', 'inappropriate', 'fake_profile', 'spam', 'other_safety',
      -- Experiences: two more reasons.
      'unwanted_interaction', 'consent_violation'
    )
    or report_player.context is null
    -- Experiences: 'experience' too. Photos: 'photo' too. Answers: 'response' too. Questions:
    -- 'quiz_question' too.
    or report_player.context not in (
      'discovery', 'match', 'profile', 'conversation', 'experience', 'photo', 'response',
      'quiz_question'
    )
    or char_length(cleaned) > 1000
  then
    raise exception 'invalid_report';
  end if;

  perform private.take_allowance(me, 'report');

  -- Deleted accounts: the two players, in order, before anything names them. A player reported
  -- as seeming under 18 is locked for the report itself, as pausing them does
  -- (pause_area_on_underage_report), so two such reports take turns.
  for player in select unnest(array[least(me, target), greatest(me, target)]) loop
    if player = target and report_player.reason = 'underage' then
      perform 1 from public.profiles p where p.id = player for update;
    else
      perform 1 from public.profiles p where p.id = player for key share;
    end if;
  end loop;
  -- Deleted accounts: their account was deleted meanwhile.
  if not exists (select 1 from public.profiles p where p.id = target) then
    raise exception 'player_not_found';
  end if;

  -- Interactions: the latest conversation or social interaction between the two, so a
  -- moderator can find its messages.
  if report_player.context = 'conversation' then
    select i.id into conversation
    from public.interactions i
    where i.kind in ('conversation', 'social')
      and (
        (i.requester_id = me and i.recipient_id = target)
        or (i.requester_id = target and i.recipient_id = me)
      )
    order by i.created_at desc
    limit 1;
  end if;

  -- Experiences: the latest experience between the two, with its messages and consents.
  if report_player.context = 'experience' then
    select i.id into conversation
    from public.interactions i
    where i.kind = 'experience'
      and (
        (i.requester_id = me and i.recipient_id = target)
        or (i.requester_id = target and i.recipient_id = me)
      )
    order by i.created_at desc
    limit 1;
  end if;

  -- Photos: the photo points to the report instead (report_truth_or_dare_photo).
  -- Answers: likewise, the answer points to the report (report_game_response).
  -- Questions: likewise, the question points to the report (report_quiz_question).

  begin
    insert into public.player_reports (
      reporter_id, reported_id, reason, details, context, interaction_id
    )
    values (me, target, report_player.reason, cleaned, report_player.context, conversation);
  exception when unique_violation then
    raise exception 'already_reported';
  end;
end;
$$;



-- Modo Casal, as in add_couples_mode.sql, plus what's marked "Questions" ------------------------

create or replace function public.get_couple_history(couple_id uuid)
returns table (
  game text,
  id uuid,
  result text,
  detail integer,
  started_at timestamptz,
  finished_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  partner uuid;
begin
  perform private.require_couples_player(me);
  perform private.take_allowance(me, 'conversation');
  select c.* into couple
  from public.couples c
  where c.id = get_couple_history.couple_id and me in (c.inviter_id, c.partner_id);
  if not found or not private.couple_connected(couple) then
    raise exception 'couple_not_found';
  end if;
  if not private.couple_open(couple) then
    raise exception 'couple_not_joined';
  end if;
  partner := private.couple_partner(couple, me);

  return query
    select h.game, h.id, h.result, h.detail, h.started_at, h.finished_at
    from (
      select 'cards'::text as game, s.room_id as id,
        case when s.status = 'completed' then 'completed' else 'ended' end as result,
        null::integer as detail, s.started_at, s.finished_at
      from public.game_sessions s
      join public.game_rooms r on r.id = s.room_id
      where me in (r.player_one_id, r.player_two_id)
        and partner in (r.player_one_id, r.player_two_id)
        and s.status in ('completed', 'abandoned')
        and s.started_at is not null
      union all
      select 'tic_tac_toe'::text, g.room_id,
        case
          when g.status = 'draw' then 'draw'
          when g.status = 'completed' and g.winner_id = me then 'won'
          when g.status = 'completed' then 'lost'
          else 'ended'
        end,
        null::integer, g.started_at, g.finished_at
      from public.tic_tac_toe_games g
      join public.game_rooms r on r.id = g.room_id
      where me in (r.player_one_id, r.player_two_id)
        and partner in (r.player_one_id, r.player_two_id)
        and g.status in ('completed', 'draw', 'abandoned')
        and g.started_at is not null
      union all
      select 'quiz'::text, q.id, 'completed'::text,
        (
          select count(*)::integer
          from public.quiz_answers a
          join public.quiz_answers b
            on b.session_id = a.session_id and b.question_number = a.question_number
          where a.session_id = q.id and a.player_id = me and b.player_id = partner
            and a.option_id = b.option_id
            -- Questions: two skips aren't the same answer.
            and a.option_id <> 'skipped'
        ),
        q.accepted_at, q.completed_at
      from public.quiz_sessions q
      where q.status = 'completed'
        and least(q.player_one_id, q.player_two_id) = least(me, partner)
        and greatest(q.player_one_id, q.player_two_id) = greatest(me, partner)
      union all
      select 'truth_or_dare'::text, t.id,
        case when t.status = 'completed' then 'completed' else 'ended' end,
        (
          select count(*)::integer from public.truth_or_dare_turns u
          where u.game_id = t.id and u.status = 'done'
        ),
        t.started_at, coalesce(t.completed_at, t.closed_at)
      from public.truth_or_dare_games t
      where t.started_at is not null
        and t.status in ('completed', 'ended')
        and least(t.player_one_id, t.player_two_id) = least(me, partner)
        and greatest(t.player_one_id, t.player_two_id) = greatest(me, partner)
      union all
      select 'couple_activities'::text, s.id, 'ended'::text,
        (
          select count(*)::integer from public.couple_session_cards k
          where k.session_id = s.id and k.status = 'done'
        ),
        s.started_at, s.ended_at
      from public.couple_sessions s
      where s.couple_id = couple.id and s.status = 'ended' and s.started_at is not null
    ) h
    where h.finished_at is not null
    order by h.finished_at desc, h.id
    limit 30;
end;
$$;


create or replace function public.get_couple_insights(couple_id uuid)
returns table (category_id text, questions integer, same integer, quizzes integer)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  couple public.couples;
  partner uuid;
begin
  perform private.require_couples_player(me);
  perform private.take_allowance(me, 'conversation');
  select c.* into couple
  from public.couples c
  where c.id = get_couple_insights.couple_id and me in (c.inviter_id, c.partner_id);
  if not found or not private.couple_connected(couple) then
    raise exception 'couple_not_found';
  end if;
  if not private.couple_open(couple) then
    raise exception 'couple_not_joined';
  end if;
  partner := private.couple_partner(couple, me);

  return query
    select q.category_id,
      count(*)::integer,
      (count(*) filter (where a.option_id = b.option_id))::integer,
      (count(distinct s.id))::integer
    from public.quiz_sessions s
    join public.quiz_answers a on a.session_id = s.id and a.player_id = me
    join public.quiz_answers b
      on b.session_id = s.id and b.player_id = partner and b.question_number = a.question_number
    join public.quiz_questions q on q.id = a.question_id
    where s.status = 'completed'
      and least(s.player_one_id, s.player_two_id) = least(me, partner)
      and greatest(s.player_one_id, s.player_two_id) = greatest(me, partner)
      -- Questions: only the catalogue's categories, and only questions both answered.
      and q.category_id <> 'custom'
      and a.option_id <> 'skipped'
      and b.option_id <> 'skipped'
    group by q.category_id
    order by q.category_id;
end;
$$;



-- What's available -----------------------------------------------------------------------------

-- As in add_card_game_photos_switch.sql, plus written questions: whether their switch is on, as
-- well as Entre Nós's, and the player isn't suspended or banned.
create or replace function public.get_feature_availability()
returns table (feature text, available boolean)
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
    select 'tic_tac_toe'::text, private.feature_is_on('tic_tac_toe') and private.can_meet_players(me)
    union all
    select 'ai_companion'::text, private.ai_companion_ready() and private.can_use_ai_companion(me)
    union all
    select 'adult_area'::text, private.feature_is_on('adult_area') and private.can_meet_players(me)
    union all
    select 'quiz'::text, private.feature_is_on('quiz') and not private.is_restricted(me)
    union all
    select 'truth_or_dare'::text, private.feature_is_on('truth_or_dare') and not private.is_restricted(me)
    union all
    select 'couples_mode'::text, private.feature_is_on('couples_mode') and not private.is_restricted(me)
    union all
    select 'couple_activities'::text,
      private.feature_is_on('couples_mode') and private.feature_is_on('couple_activities')
        and not private.is_restricted(me)
    union all
    select 'view_once_photos'::text,
      private.feature_is_on('truth_or_dare') and private.feature_is_on('view_once_photos')
        and not private.is_restricted(me)
    union all
    select 'private_camera'::text,
      private.feature_is_on('truth_or_dare') and private.feature_is_on('view_once_photos')
        and private.feature_is_on('private_camera') and not private.is_restricted(me)
    union all
    select 'seduction_cards'::text,
      private.feature_is_on('seduction_cards') and not private.is_restricted(me)
    union all
    select 'seduction_card_photos'::text,
      private.card_game_photos_on() and not private.is_restricted(me)
    union all
    select 'seduction_card_camera'::text,
      private.card_game_photos_on() and private.feature_is_on('private_camera')
        and not private.is_restricted(me)
    union all
    select 'game_responses'::text,
      private.feature_is_on('game_responses')
        and (private.feature_is_on('truth_or_dare') or private.feature_is_on('seduction_cards'))
        and not private.is_restricted(me)
    union all
    select 'personalized_quiz_questions'::text,
      private.feature_is_on('quiz') and private.feature_is_on('personalized_quiz_questions')
        and not private.is_restricted(me);
end;
$$;



-- When questions wait again, or go ---------------------------------------------------------------

-- A quiz that closes before it started (declined, cancelled, run out) gives its written question
-- back to the queue, for the next quiz between the two; so does one that ends before either
-- player reached it. Otherwise it was asked.
create function private.requeue_quiz_questions()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.quiz_custom_questions c
  set status = 'queued', session_id = null, used_at = null
  where c.session_id = new.id
    and (
      new.accepted_at is null
      or not exists (
        select 1 from public.quiz_answers a
        where a.session_id = new.id and a.question_id = c.question_id
      )
    );
  return null;
end;
$$;

-- A block: the questions waiting between the two are deleted at once, unless one has an open
-- report about the other (kept for moderators; the clean-up below deletes them once it's
-- closed and they've waited too long). After end_quizzes_on_block (add_quiz.sql), which may give
-- a question back to the queue first: triggers on the same table go in their names' order.
create function private.remove_quiz_questions_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if private.under_report(new.blocker_id, new.blocked_id) then
    return null;
  end if;
  delete from public.quiz_questions q
  using public.quiz_custom_questions c
  where c.question_id = q.id
    and c.status = 'queued'
    and (
      (c.author_id = new.blocker_id and c.partner_id = new.blocked_id)
      or (c.author_id = new.blocked_id and c.partner_id = new.blocker_id)
    )
    and not exists (select 1 from public.quiz_answers a where a.question_id = q.id);
  return null;
end;
$$;

revoke execute on function
  private.requeue_quiz_questions(),
  private.remove_quiz_questions_on_block()
from public;

create trigger requeue_quiz_questions
  after update of status on public.quiz_sessions
  for each row
  when (
    old.status in ('invited', 'active')
    and new.status in ('declined', 'cancelled', 'expired', 'ended')
  )
  execute function private.requeue_quiz_questions();

create trigger remove_quiz_questions_on_block
  after insert on public.player_blocks
  for each row execute function private.remove_quiz_questions_on_block();


-- Clean-up -------------------------------------------------------------------------------------

-- Each night: questions that waited more than queue_days are deleted, except between two players
-- while one has an open report about the other; so are the catalogue rows of written questions
-- that have gone (an asked question goes with its quiz, in delete_old_quizzes), the counts of
-- days before yesterday, and reports about the catalogue's questions after a year.
create function private.delete_old_quiz_questions()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.quiz_question_settings := private.quiz_question_settings();
begin
  delete from public.quiz_questions q
  using public.quiz_custom_questions c
  where c.question_id = q.id
    and c.status = 'queued'
    and c.created_at < now() - make_interval(days => settings.queue_days)
    and not private.under_report(c.author_id, c.partner_id)
    and not exists (select 1 from public.quiz_answers a where a.question_id = q.id);

  delete from public.quiz_questions q
  where q.category_id = 'custom'
    and not exists (select 1 from public.quiz_custom_questions c where c.question_id = q.id)
    and not exists (select 1 from public.quiz_answers a where a.question_id = q.id);

  delete from private.quiz_question_allowance a where a.day < private.quiz_question_day() - 1;

  delete from private.quiz_question_reports r where r.created_at < now() - interval '365 days';
end;
$$;

revoke execute on function private.delete_old_quiz_questions() from public;

-- After delete-old-quizzes (03:45), so the questions of the quizzes it deletes go the same night.
select cron.schedule('delete-old-quiz-questions', '55 3 * * *', 'select private.delete_old_quiz_questions()');


-- Who can run what -----------------------------------------------------------------------------

revoke execute on function
  public.get_quiz_question_status(),
  public.get_my_quiz_questions(),
  public.create_quiz_question(uuid, text, text[]),
  public.update_quiz_question(uuid, text, text[]),
  public.delete_quiz_question(uuid),
  public.set_quiz_question_preference(boolean),
  public.get_quiz_custom_questions(uuid),
  public.report_quiz_question(uuid, integer, text, text)
from public, anon, authenticated, service_role;

grant execute on function
  public.get_quiz_question_status(),
  public.get_my_quiz_questions(),
  public.create_quiz_question(uuid, text, text[]),
  public.update_quiz_question(uuid, text, text[]),
  public.delete_quiz_question(uuid),
  public.set_quiz_question_preference(boolean),
  public.get_quiz_custom_questions(uuid),
  public.report_quiz_question(uuid, integer, text, text)
to authenticated;
