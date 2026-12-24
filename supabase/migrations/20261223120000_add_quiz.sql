-- Entre Nós: a quiz that two players answer, each in their own time.
--
--   * A player invites someone they can play with to a quiz: one of their matches, a friend (a
--     player they've played with through an invitation link: for couples who already know each
--     other), or the other player in a room from an invitation link they're both in. The server
--     decides which, in that order (private.quiz_connection). They choose a category, or a mix,
--     and how many questions (5 unless they say otherwise; private.quiz_settings).
--   * The questions are drawn when the invitation is made, at random, the ones the two haven't
--     been given yet first, then those they were given longest ago. A mix takes one from each
--     category it can, and never the questions marked 'mature' or the categories kept out of it.
--   * The other player accepts or declines within 48 hours. Inviting someone who has just
--     invited you to the same category accepts theirs. Two players have one quiz open at a time.
--   * Each player answers on their own, in order, one question at a time, and can stop and come
--     back. Every answer is kept, and both players are told on their private channels at once, so
--     each gets the other's answer as soon as it's given. When both have answered everything, the
--     quiz is completed. Either can leave one that's under way.
--   * Answers are ids, never text: each player reads questions and options in their own
--     language, from the app (src/content/quiz). The ids of the catalogue below are the app's.
--   * The same answer sent twice (a retry, a second tap, a device coming back online) is kept
--     once: each carries an id the app makes for it. Two answers to the same question at the same
--     moment (two devices) keep the first; the second is told 'already_answered'.
--   * Unread answers: each player has when they last read a quiz; the other's answers after that
--     are unread.
--   * Nothing here is shown or done unless the 'quiz' switch is on. It's off.
--   * A quiz ends, for both, when the two can no longer play together: their match ends, they're
--     no longer friends, their room closes (for a quiz from a room), either blocks the other, or
--     either is suspended or banned. Nobody learns why. Deleting an account deletes its quizzes.
--   * The clean-up job delete-old-quizzes, each night, expires invitations nobody answered, ends
--     quizzes nobody has answered for 30 days, and deletes completed quizzes after 180 days and
--     the rest 30 days after they end, but keeps everything between two players while one has an
--     open report about the other.
--
-- Players have no rights on the tables: everything goes through the functions below, which check
-- who's asking. Limits on requests are those that already exist: 'interaction' for invitations
-- and answers to them, 'message' for answers, 'conversation' for reading a quiz, 'browse' for
-- lists. There's no daily limit on playing; only invitations that came to nothing count, so one
-- player can't keep inviting another who doesn't want to play.
--
-- Nothing else changes, except get_feature_availability(), which also says whether the quiz is
-- available, and the list of switch names.
--
-- To undo this: unschedule delete-old-quizzes; drop the triggers end_quizzes_on_block on
-- public.player_blocks, end_quizzes_with_match on public.matches, end_quizzes_on_restriction on
-- public.moderation_actions, end_quizzes_with_friendship on public.friendships,
-- end_quizzes_with_room on public.game_rooms; drop tables public.quiz_answers,
-- public.quiz_sessions, public.quiz_questions, public.quiz_categories and private.quiz_settings;
-- drop the functions created below; restore get_feature_availability() from
-- add_themed_experiences.sql; delete the 'quiz' switch and put back feature_switches_name_known
-- as in add_themed_experiences.sql.


-- The switch -----------------------------------------------------------------------------------

alter table private.feature_switches
  drop constraint feature_switches_name_known,
  add constraint feature_switches_name_known check (
    name in ('discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area', 'quiz')
  );

-- Off. Turning it on is a decision for the project's owner.
insert into private.feature_switches (name, enabled) values ('quiz', false);


-- Settings -------------------------------------------------------------------------------------

create table private.quiz_settings (
  id boolean primary key default true,
  -- How many questions a quiz has, unless the player who invites chooses.
  question_count integer not null default 5,
  -- How long an invitation waits for an answer.
  invitation_hours integer not null default 48,
  -- After a player declines, how long before the one who invited can invite them again.
  decline_cooldown_hours integer not null default 1,
  -- How many invitations to the same player may come to nothing in a day: declined, cancelled or
  -- expired. Quizzes that are played don't count.
  unanswered_invitations_per_day integer not null default 10,
  -- A quiz under way that nobody has answered for this long ends.
  inactive_days integer not null default 30,
  -- How long a completed quiz is kept, for both players' history, and the rest after they end.
  keep_completed_days integer not null default 180,
  keep_closed_days integer not null default 30,
  updated_at timestamptz not null default now(),
  constraint quiz_settings_one_row check (id),
  constraint quiz_settings_limits check (
    question_count between 3 and 10
    and invitation_hours between 1 and 168
    and decline_cooldown_hours between 0 and 720
    and unanswered_invitations_per_day between 1 and 100
    and inactive_days between 1 and 365
    and keep_completed_days between 1 and 730
    and keep_closed_days between 1 and 365
  )
);

insert into private.quiz_settings default values;


-- The catalogue --------------------------------------------------------------------------------

-- Ids only: the texts, in every language, are the app's (src/content/quiz). Players don't read
-- these tables; the functions below check what players send against them.
create table public.quiz_categories (
  id text primary key,
  sort_order integer not null,
  -- Whether a mix draws from it.
  in_mix boolean not null default true,
  is_active boolean not null default true,
  constraint quiz_categories_id_format check (id ~ '^[a-z][a-z_]{0,39}$'),
  constraint quiz_categories_order_key unique (sort_order)
);

-- Three or four options, each a different id.
create function private.quiz_options_valid(option_ids text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(
    array_ndims(quiz_options_valid.option_ids) = 1
      and cardinality(quiz_options_valid.option_ids) between 3 and 4
      and (
        select count(distinct o) filter (where o ~ '^[a-z][a-z0-9_]{0,39}$')
        from unnest(quiz_options_valid.option_ids) as o
      ) = cardinality(quiz_options_valid.option_ids),
    false
  );
$$;

revoke execute on function private.quiz_options_valid(text[]) from public;

create table public.quiz_questions (
  -- '<category>.<name>', as in the app.
  id text primary key,
  category_id text not null references public.quiz_categories (id),
  sort_order integer not null,
  -- 'general', or 'mature': only in a quiz of its own category, never in a mix.
  audience text not null default 'general',
  option_ids text[] not null,
  is_active boolean not null default true,
  constraint quiz_questions_id_format check (
    id ~ '^[a-z][a-z_]{0,39}\.[a-z][a-z0-9_]{0,59}$' and split_part(id, '.', 1) = category_id
  ),
  constraint quiz_questions_audience_known check (audience in ('general', 'mature')),
  constraint quiz_questions_options_valid check (private.quiz_options_valid(option_ids)),
  constraint quiz_questions_order_key unique (category_id, sort_order)
);


-- Quizzes --------------------------------------------------------------------------------------

create table public.quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  -- How the two can play together: 'match', 'friend' or 'room'. Decided when the invitation is
  -- made; the quiz lasts as long as it does.
  context text not null,
  match_id uuid references public.matches (id) on delete cascade,
  -- A room's records are deleted a while after it closes; by then the quiz has ended.
  room_id uuid references public.game_rooms (id) on delete set null,
  -- The player who invited, and the one invited.
  player_one_id uuid not null references public.profiles (id) on delete cascade,
  player_two_id uuid not null references public.profiles (id) on delete cascade,
  -- Empty for a mix.
  category_id text references public.quiz_categories (id),
  -- In the order they're asked: question 1 is the first.
  question_ids text[] not null,
  status text not null default 'invited',
  created_at timestamptz not null default now(),
  -- When the invitation runs out, if nobody has answered it.
  expires_at timestamptz not null,
  accepted_at timestamptz,
  completed_at timestamptz,
  -- For a quiz that was declined, cancelled, expired or ended.
  closed_at timestamptz,
  closed_by uuid references public.profiles (id) on delete set null,
  -- Never shown to players, so nobody learns they were blocked.
  closed_reason text,
  -- When each player last read the quiz: the other's answers after that are unread.
  player_one_read_at timestamptz,
  player_two_read_at timestamptz,
  constraint quiz_sessions_two_players check (player_one_id <> player_two_id),
  constraint quiz_sessions_context_known check (context in ('match', 'friend', 'room')),
  constraint quiz_sessions_context_has_origin check (
    (context = 'match') = (match_id is not null) and (context = 'room' or room_id is null)
  ),
  constraint quiz_sessions_status_known check (
    status in ('invited', 'active', 'completed', 'declined', 'cancelled', 'expired', 'ended')
  ),
  constraint quiz_sessions_questions check (
    array_ndims(question_ids) = 1 and cardinality(question_ids) between 1 and 10
  ),
  constraint quiz_sessions_times_match_status check (
    (status in ('active', 'completed')) <= (accepted_at is not null)
    and (status = 'completed') = (completed_at is not null)
    and (status in ('declined', 'cancelled', 'expired', 'ended')) = (closed_at is not null)
  ),
  constraint quiz_sessions_reason_known check (
    closed_reason in (
      'declined', 'cancelled', 'expired', 'left', 'inactive', 'match_ended', 'friend_removed',
      'room_closed', 'blocked', 'restricted'
    )
  )
);

-- Two players have one quiz invited or under way at a time.
create unique index quiz_sessions_one_open_per_pair
  on public.quiz_sessions (least(player_one_id, player_two_id), greatest(player_one_id, player_two_id))
  where status in ('invited', 'active');
create index quiz_sessions_player_one_idx on public.quiz_sessions (player_one_id, created_at desc);
create index quiz_sessions_player_two_idx on public.quiz_sessions (player_two_id, created_at desc);
create index quiz_sessions_match_idx on public.quiz_sessions (match_id) where match_id is not null;
create index quiz_sessions_room_idx on public.quiz_sessions (room_id) where room_id is not null;
create index quiz_sessions_open_idx on public.quiz_sessions (status, expires_at)
  where status in ('invited', 'active');
create index quiz_sessions_closed_idx on public.quiz_sessions (closed_at) where closed_at is not null;
create index quiz_sessions_completed_idx on public.quiz_sessions (completed_at)
  where completed_at is not null;

create table public.quiz_answers (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.quiz_sessions (id) on delete cascade,
  player_id uuid not null references public.profiles (id) on delete cascade,
  -- Which question of the quiz: 1 is the first.
  question_number integer not null,
  question_id text not null references public.quiz_questions (id),
  option_id text not null,
  -- The app's id for this answer, so the same one sent twice is kept once.
  client_id uuid not null,
  created_at timestamptz not null default now(),
  constraint quiz_answers_number_range check (question_number between 1 and 10),
  constraint quiz_answers_one_per_question unique (session_id, player_id, question_number),
  constraint quiz_answers_client_key unique (session_id, player_id, client_id)
);

create index quiz_answers_session_idx on public.quiz_answers (session_id, created_at);
create index quiz_answers_player_idx on public.quiz_answers (player_id);
create index quiz_answers_question_idx on public.quiz_answers (question_id);

-- Players read and change quizzes only through the functions below. Moderators can read them,
-- as they can conversations: answers are ids, never text.
alter table public.quiz_categories enable row level security;
alter table public.quiz_questions enable row level security;
alter table public.quiz_sessions enable row level security;
alter table public.quiz_answers enable row level security;
revoke all on public.quiz_categories, public.quiz_questions, public.quiz_sessions,
  public.quiz_answers
from public, anon, authenticated;
grant select on public.quiz_categories, public.quiz_questions, public.quiz_sessions,
  public.quiz_answers
to service_role;


-- Who can play together ------------------------------------------------------------------------

-- How `player` and `partner` can play together now, if they can: through their active match, if
-- both can meet players; as friends; or in a room from an invitation link that's open with both
-- in it. Neither may have blocked the other, nor be suspended or banned.
create function private.quiz_connection(player uuid, partner uuid)
returns table (context text, match_id uuid, room_id uuid)
language plpgsql
set search_path = ''
as $$
begin
  if quiz_connection.player is null
    or quiz_connection.partner is null
    or quiz_connection.player = quiz_connection.partner
    or private.blocked_between(quiz_connection.player, quiz_connection.partner)
    or private.is_restricted(quiz_connection.player)
    or private.is_restricted(quiz_connection.partner)
  then
    return;
  end if;

  if private.can_meet_players(quiz_connection.player)
    and private.can_meet_players(quiz_connection.partner)
  then
    return query
      select 'match'::text, m.id, null::uuid
      from public.matches m
      where m.status = 'active'
        and m.player_one_id = least(quiz_connection.player, quiz_connection.partner)
        and m.player_two_id = greatest(quiz_connection.player, quiz_connection.partner);
    if found then
      return;
    end if;
  end if;

  return query
    select 'friend'::text, null::uuid, null::uuid
    from public.friendships f
    where f.player_one_id = least(quiz_connection.player, quiz_connection.partner)
      and f.player_two_id = greatest(quiz_connection.player, quiz_connection.partner);
  if found then
    return;
  end if;

  return query
    select 'room'::text, null::uuid, r.id
    from public.game_rooms r
    where r.status = 'active'
      and r.invitation_id is not null
      and (
        (r.player_one_id = quiz_connection.player and r.player_two_id = quiz_connection.partner)
        or (r.player_one_id = quiz_connection.partner and r.player_two_id = quiz_connection.player)
      )
    order by r.created_at desc
    limit 1;
end;
$$;

-- Whether the two players of a quiz can still play it together, as it began: their match is
-- still active and both can meet players, they're still friends, or their room is still open.
-- While discovery is closed, or a player's age check has lapsed, a quiz in a match waits.
create function private.quiz_connected(quiz public.quiz_sessions)
returns boolean
language plpgsql
set search_path = ''
as $$
begin
  if private.blocked_between(quiz.player_one_id, quiz.player_two_id)
    or private.is_restricted(quiz.player_one_id)
    or private.is_restricted(quiz.player_two_id)
  then
    return false;
  end if;

  return case quiz.context
    when 'match' then
      private.can_meet_players(quiz.player_one_id)
      and private.can_meet_players(quiz.player_two_id)
      and exists (select 1 from public.matches m where m.id = quiz.match_id and m.status = 'active')
    when 'friend' then
      exists (
        select 1 from public.friendships f
        where f.player_one_id = least(quiz.player_one_id, quiz.player_two_id)
          and f.player_two_id = greatest(quiz.player_one_id, quiz.player_two_id)
      )
    when 'room' then
      exists (select 1 from public.game_rooms r where r.id = quiz.room_id and r.status = 'active')
    else false
  end;
end;
$$;

-- Invitations between two players that nobody answered in time.
create function private.expire_quiz_invitations(one uuid, other uuid)
returns void
language sql
set search_path = ''
as $$
  update public.quiz_sessions s
  set status = 'expired', closed_at = s.expires_at, closed_reason = 'expired'
  where s.status = 'invited'
    and s.expires_at <= now()
    and least(s.player_one_id, s.player_two_id) = least(expire_quiz_invitations.one, expire_quiz_invitations.other)
    and greatest(s.player_one_id, s.player_two_id) = greatest(expire_quiz_invitations.one, expire_quiz_invitations.other);
$$;

-- The questions for a new quiz between two players: `wanted` of them, from `category`, or from
-- every category in the mix if it's empty. Those the two haven't been given yet come first, then
-- those they were given longest ago; within each, at random. A mix takes one from each category
-- before a second from any.
create function private.draw_quiz_questions(one uuid, other uuid, category text, wanted integer)
returns text[]
language sql
volatile
set search_path = ''
as $$
  with given as (
    select q.id as question_id, max(s.created_at) as last_given
    from public.quiz_sessions s
    cross join lateral unnest(s.question_ids) as q (id)
    where s.accepted_at is not null
      and least(s.player_one_id, s.player_two_id) = least(draw_quiz_questions.one, draw_quiz_questions.other)
      and greatest(s.player_one_id, s.player_two_id) = greatest(draw_quiz_questions.one, draw_quiz_questions.other)
    group by q.id
  ),
  candidates as (
    select
      q.id,
      g.last_given,
      random() as luck,
      row_number() over (
        partition by q.category_id, g.last_given is null
        order by random()
      ) as turn
    from public.quiz_questions q
    join public.quiz_categories c on c.id = q.category_id
    left join given g on g.question_id = q.id
    where q.is_active
      and c.is_active
      and (
        q.category_id = draw_quiz_questions.category
        or (draw_quiz_questions.category is null and c.in_mix and q.audience = 'general')
      )
  ),
  chosen as (
    select c.id, row_number() over (
        order by c.last_given asc nulls first,
          case when draw_quiz_questions.category is null then c.turn else 0 end,
          c.luck
      ) as n
    from candidates c
  )
  select coalesce(array_agg(chosen.id order by chosen.n), '{}')
  from chosen
  where chosen.n <= draw_quiz_questions.wanted;
$$;

-- What a player may see of a quiz they're in.
create function private.quiz_for(viewer uuid, quiz public.quiz_sessions)
returns table (
  session_id uuid,
  context text,
  match_id uuid,
  room_id uuid,
  partner_id uuid,
  partner_username text,
  partner_avatar_id text,
  invited_by_me boolean,
  category_id text,
  question_ids text[],
  status text,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  completed_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  my_answers integer,
  partner_answers integer,
  unread_answers integer,
  last_activity_at timestamptz
)
language sql
stable
set search_path = ''
as $$
  select
    quiz.id,
    quiz.context,
    quiz.match_id,
    quiz.room_id,
    p.id,
    p.username,
    p.avatar_id,
    quiz.player_one_id = viewer,
    quiz.category_id,
    quiz.question_ids,
    quiz.status,
    quiz.created_at,
    quiz.expires_at,
    quiz.accepted_at,
    quiz.completed_at,
    quiz.closed_at,
    coalesce(quiz.closed_by = viewer, false),
    coalesce(a.mine, 0)::integer,
    coalesce(a.theirs, 0)::integer,
    coalesce(a.unread, 0)::integer,
    greatest(quiz.created_at, quiz.accepted_at, quiz.completed_at, quiz.closed_at, a.latest)
  from public.profiles p
  left join lateral (
    select
      count(*) filter (where qa.player_id = viewer) as mine,
      count(*) filter (where qa.player_id <> viewer) as theirs,
      count(*) filter (
        where qa.player_id <> viewer
          and qa.created_at > coalesce(
            case when quiz.player_one_id = viewer then quiz.player_one_read_at
              else quiz.player_two_read_at end,
            '-infinity'
          )
      ) as unread,
      max(qa.created_at) as latest
    from public.quiz_answers qa
    where qa.session_id = quiz.id
  ) as a on true
  where p.id = case when quiz.player_one_id = viewer then quiz.player_two_id else quiz.player_one_id end;
$$;

-- A quiz the player is in, locked, after locking the two players: what every change starts with.
-- Stops with 'quiz_not_found' unless the quiz is theirs.
create function private.lock_quiz(player uuid, session_id uuid)
returns public.quiz_sessions
language plpgsql
set search_path = ''
as $$
declare
  quiz public.quiz_sessions;
begin
  select s.* into quiz
  from public.quiz_sessions s
  where s.id = lock_quiz.session_id and lock_quiz.player in (s.player_one_id, s.player_two_id);
  if not found then
    raise exception 'quiz_not_found';
  end if;

  perform private.lock_players(quiz.player_one_id, quiz.player_two_id);
  perform private.expire_quiz_invitations(quiz.player_one_id, quiz.player_two_id);

  select s.* into quiz from public.quiz_sessions s where s.id = lock_quiz.session_id for update;
  return quiz;
end;
$$;

-- Stops unless the quiz feature is on and the player can use it.
create function private.require_quiz_player(player uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  if player is null then
    raise exception 'not_logged_in';
  end if;
  if not private.feature_is_on('quiz') then
    raise exception 'quiz_unavailable';
  end if;
  if private.is_restricted(player) then
    raise exception 'account_restricted';
  end if;
end;
$$;

revoke execute on function
  private.quiz_connection(uuid, uuid),
  private.quiz_connected(public.quiz_sessions),
  private.expire_quiz_invitations(uuid, uuid),
  private.draw_quiz_questions(uuid, uuid, text, integer),
  private.quiz_for(uuid, public.quiz_sessions),
  private.lock_quiz(uuid, uuid),
  private.require_quiz_player(uuid)
from public;


-- For players ----------------------------------------------------------------------------------

-- The players the player can invite to a quiz, the ones they last played with first, and how:
-- 'match', 'friend' or 'room', as invite_to_quiz() would decide. room_id is the room from an
-- invitation link the two are both in, if there's one, so the room can offer a quiz.
create function public.get_quiz_partners()
returns table (player_id uuid, username text, avatar_id text, context text, room_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  me_can_meet boolean;
begin
  perform private.require_quiz_player(me);
  perform private.take_allowance(me, 'browse');
  me_can_meet := private.can_meet_players(me);

  return query
    with candidates as (
      select
        case when m.player_one_id = me then m.player_two_id else m.player_one_id end as partner,
        'match'::text as how,
        1 as rank,
        m.created_at as since
      from public.matches m
      where me_can_meet and m.status = 'active' and me in (m.player_one_id, m.player_two_id)
      union all
      select
        case when f.player_one_id = me then f.player_two_id else f.player_one_id end,
        'friend', 2, f.last_room_at
      from public.friendships f
      where me in (f.player_one_id, f.player_two_id)
      union all
      select
        case when r.player_one_id = me then r.player_two_id else r.player_one_id end,
        'room', 3, r.created_at
      from public.game_rooms r
      where r.status = 'active' and r.invitation_id is not null
        and me in (r.player_one_id, r.player_two_id)
    ),
    usable as (
      select distinct on (c.partner) c.partner, c.how, c.since
      from candidates c
      where not private.blocked_between(me, c.partner)
        and not private.is_restricted(c.partner)
        and (c.how <> 'match' or private.can_meet_players(c.partner))
      order by c.partner, c.rank
    )
    select p.id, p.username, p.avatar_id, u.how, shared.id
    from usable u
    join public.profiles p on p.id = u.partner
    left join lateral (
      select r.id
      from public.game_rooms r
      where r.status = 'active'
        and r.invitation_id is not null
        and (
          (r.player_one_id = me and r.player_two_id = p.id)
          or (r.player_one_id = p.id and r.player_two_id = me)
        )
      order by r.created_at desc
      limit 1
    ) as shared on true
    where p.username is not null
    order by u.since desc, p.username
    limit 300;
end;
$$;

-- Invites `partner_id` to a quiz in `category_id` (empty for a mix), with `question_count`
-- questions (empty for the usual number). Returns the quiz. If the partner has already invited
-- the player to the same category, that's a yes from each: their quiz starts. Inviting again
-- returns the same invitation.
create function public.invite_to_quiz(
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

  insert into public.quiz_sessions as s (
    context, match_id, room_id, player_one_id, player_two_id, category_id, question_ids,
    expires_at
  )
  values (
    how.context, how.match_id, how.room_id, me, partner, wanted_category, questions,
    now() + make_interval(hours => settings.invitation_hours)
  )
  returning s.id into new_id;

  return query select new_id, 'invited'::text;
end;
$$;

-- Accepts an invitation from the other player: the quiz starts. Accepting again is fine.
create function public.accept_quiz(session_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  quiz public.quiz_sessions;
begin
  perform private.require_quiz_player(me);
  perform private.take_allowance(me, 'interaction');
  quiz := private.lock_quiz(me, accept_quiz.session_id);

  if quiz.status in ('active', 'completed') then
    if not private.quiz_connected(quiz) then
      raise exception 'quiz_not_found';
    end if;
    return quiz.status;
  end if;
  if quiz.status <> 'invited' then
    raise exception using message = 'quiz_' || quiz.status;
  end if;
  if quiz.player_one_id = me then
    raise exception 'own_request';
  end if;
  if not private.quiz_connected(quiz) then
    raise exception 'quiz_not_found';
  end if;

  update public.quiz_sessions s
  set status = 'active', accepted_at = now()
  where s.id = quiz.id;
  return 'active';
end;
$$;

-- Says no to a quiz: declines an invitation from the other player, cancels the player's own, or
-- leaves a quiz under way, for both. Saying no always works, switch or not: it needs nothing but
-- the quiz. Doing it again, or to a quiz that's over, changes nothing.
create function public.close_quiz(session_id uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
  quiz public.quiz_sessions;
  outcome text;
  reason text;
begin
  if me is null then
    raise exception 'not_logged_in';
  end if;
  perform private.take_allowance(me, 'interaction');
  quiz := private.lock_quiz(me, close_quiz.session_id);

  if quiz.status = 'invited' and quiz.player_two_id = me then
    outcome := 'declined';
    reason := 'declined';
  elsif quiz.status = 'invited' then
    outcome := 'cancelled';
    reason := 'cancelled';
  elsif quiz.status = 'active' then
    outcome := 'ended';
    reason := 'left';
  else
    return quiz.status;
  end if;

  update public.quiz_sessions s
  set status = outcome, closed_at = now(), closed_by = me, closed_reason = reason
  where s.id = quiz.id;
  return outcome;
end;
$$;

-- Answers question `question_number` of a quiz under way with option `option_id`. `client_id` is
-- the app's id for this answer: sent again, it changes nothing and returns when the answer was
-- kept, whatever the quiz's state. Questions are answered in order. Returns when it was kept, and
-- the quiz's state after it: 'active', or 'completed' when both players have answered everything.
create function public.submit_quiz_answer(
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
  if not coalesce(submit_quiz_answer.option_id = any (question.option_ids), false) then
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

-- The player has read a quiz: the other's answers so far aren't unread any more.
create function public.mark_quiz_read(session_id uuid)
returns void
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
  where s.id = mark_quiz_read.session_id and me in (s.player_one_id, s.player_two_id)
  for update;
  if not found then
    raise exception 'quiz_not_found';
  end if;

  if quiz.player_one_id = me then
    update public.quiz_sessions s set player_one_read_at = now() where s.id = quiz.id;
  else
    update public.quiz_sessions s set player_two_read_at = now() where s.id = quiz.id;
  end if;
end;
$$;

-- The player's quizzes, the latest first: invitations, quizzes under way, and their history.
-- Only those with players they can still play with: a quiz with a match that has ended, or with
-- someone blocked, isn't listed.
create function public.get_my_quizzes()
returns table (
  session_id uuid,
  context text,
  match_id uuid,
  room_id uuid,
  partner_id uuid,
  partner_username text,
  partner_avatar_id text,
  invited_by_me boolean,
  category_id text,
  question_ids text[],
  status text,
  created_at timestamptz,
  expires_at timestamptz,
  accepted_at timestamptz,
  completed_at timestamptz,
  closed_at timestamptz,
  closed_by_me boolean,
  my_answers integer,
  partner_answers integer,
  unread_answers integer,
  last_activity_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  perform private.require_quiz_player(me);
  perform private.take_allowance(me, 'browse');

  update public.quiz_sessions s
  set status = 'expired', closed_at = s.expires_at, closed_reason = 'expired'
  where me in (s.player_one_id, s.player_two_id)
    and s.status = 'invited'
    and s.expires_at <= now();

  return query
    select q.*
    from public.quiz_sessions s
    cross join lateral private.quiz_for(me, s) as q
    where me in (s.player_one_id, s.player_two_id)
      and private.quiz_connected(s)
    order by q.last_activity_at desc
    limit 200;
end;
$$;

-- Every answer in a quiz the player is in, theirs and the other player's, in order. The other
-- player's are there as soon as they're given.
create function public.get_quiz_answers(session_id uuid)
returns table (question_number integer, question_id text, by_me boolean, option_id text, answered_at timestamptz)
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
  where s.id = get_quiz_answers.session_id and me in (s.player_one_id, s.player_two_id);
  if not found or not private.quiz_connected(quiz) then
    raise exception 'quiz_not_found';
  end if;

  return query
    select a.question_number, a.question_id, a.player_id = me, a.option_id, a.created_at
    from public.quiz_answers a
    where a.session_id = quiz.id
    order by a.question_number, a.player_id = me desc;
end;
$$;

revoke execute on function
  public.get_quiz_partners(),
  public.invite_to_quiz(uuid, text, integer),
  public.accept_quiz(uuid),
  public.close_quiz(uuid),
  public.submit_quiz_answer(uuid, integer, text, uuid),
  public.mark_quiz_read(uuid),
  public.get_my_quizzes(),
  public.get_quiz_answers(uuid)
from public, anon, authenticated;

grant execute on function
  public.get_quiz_partners(),
  public.invite_to_quiz(uuid, text, integer),
  public.accept_quiz(uuid),
  public.close_quiz(uuid),
  public.submit_quiz_answer(uuid, integer, text, uuid),
  public.mark_quiz_read(uuid),
  public.get_my_quizzes(),
  public.get_quiz_answers(uuid)
to authenticated;

-- As in add_themed_experiences.sql, plus the quiz: whether the switch is on and the player isn't
-- suspended or banned. Whom they can play with is get_quiz_partners()'s to say.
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
    select 'quiz'::text, private.feature_is_on('quiz') and not private.is_restricted(me);
end;
$$;


-- When two players can no longer play together ---------------------------------------------------

-- Ends those of `quiz_ids` that are invited or under way, as `reason`. An invitation that had
-- already run out is marked expired instead.
create function private.end_quizzes(quiz_ids uuid[], reason text)
returns void
language sql
set search_path = ''
as $$
  update public.quiz_sessions s
  set status = case when s.status = 'invited' and s.expires_at <= now() then 'expired' else 'ended' end,
      closed_at = case when s.status = 'invited' and s.expires_at <= now() then s.expires_at else now() end,
      closed_reason = case when s.status = 'invited' and s.expires_at <= now() then 'expired' else end_quizzes.reason end
  where s.id = any (end_quizzes.quiz_ids)
    and s.status in ('invited', 'active');
$$;

-- A block: every open quiz between the two ends. Blocks are made only by block_player(), which
-- locks the two players first, as the functions above do.
create function private.end_quizzes_on_block()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_quizzes(array(
    select s.id from public.quiz_sessions s
    where s.status in ('invited', 'active')
      and least(s.player_one_id, s.player_two_id) = least(new.blocker_id, new.blocked_id)
      and greatest(s.player_one_id, s.player_two_id) = greatest(new.blocker_id, new.blocked_id)
  ), 'blocked');
  return null;
end;
$$;

-- A match has ended, for any reason: its quizzes end.
create function private.end_quizzes_with_match()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_quizzes(array(
    select s.id from public.quiz_sessions s
    where s.match_id = new.id and s.status in ('invited', 'active')
  ), 'match_ended');
  return null;
end;
$$;

-- A suspension or ban in force now: every open quiz the player has ends, as their interactions do
-- (connect_interactions_to_safety.sql).
create function private.end_quizzes_on_restriction()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.lifted_at is not null
    or new.starts_at > clock_timestamp()
    or (new.ends_at is not null and new.ends_at <= clock_timestamp())
  then
    return null;
  end if;

  perform private.end_quizzes(array(
    select s.id from public.quiz_sessions s
    where s.status in ('invited', 'active') and new.user_id in (s.player_one_id, s.player_two_id)
  ), 'restricted');
  return null;
end;
$$;

-- Two players are no longer friends: their quizzes as friends end.
create function private.end_quizzes_with_friendship()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_quizzes(array(
    select s.id from public.quiz_sessions s
    where s.context = 'friend'
      and s.status in ('invited', 'active')
      and least(s.player_one_id, s.player_two_id) = old.player_one_id
      and greatest(s.player_one_id, s.player_two_id) = old.player_two_id
  ), 'friend_removed');
  return null;
end;
$$;

-- A room has closed: quizzes from it end.
create function private.end_quizzes_with_room()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.end_quizzes(array(
    select s.id from public.quiz_sessions s
    where s.room_id = new.id and s.context = 'room' and s.status in ('invited', 'active')
  ), 'room_closed');
  return null;
end;
$$;

revoke execute on function
  private.end_quizzes(uuid[], text),
  private.end_quizzes_on_block(),
  private.end_quizzes_with_match(),
  private.end_quizzes_on_restriction(),
  private.end_quizzes_with_friendship(),
  private.end_quizzes_with_room()
from public;

create trigger end_quizzes_on_block
  after insert on public.player_blocks
  for each row execute function private.end_quizzes_on_block();

create trigger end_quizzes_with_match
  after update of status on public.matches
  for each row
  when (old.status = 'active' and new.status = 'ended')
  execute function private.end_quizzes_with_match();

create trigger end_quizzes_on_restriction
  after insert or update on public.moderation_actions
  for each row execute function private.end_quizzes_on_restriction();

create trigger end_quizzes_with_friendship
  after delete on public.friendships
  for each row execute function private.end_quizzes_with_friendship();

create trigger end_quizzes_with_room
  after update of status on public.game_rooms
  for each row
  when (old.status = 'active' and new.status = 'closed')
  execute function private.end_quizzes_with_room();


-- Live updates ---------------------------------------------------------------------------------

-- On each player's private channel, 'player:<id>', which only they can join
-- (send_live_updates_privately.sql). As always, the message is empty: its event, 'quiz', tells the
-- app to read its quizzes, and the one it's showing, again, through the functions above. No
-- answer or id is ever sent.

-- A quiz is invited, answered, accepted, declined, cancelled, completed, ended or deleted: both
-- players are told. When a player has only read it, just they are, for their other devices.
create function private.announce_quiz()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed public.quiz_sessions;
begin
  if tg_op = 'DELETE' then
    changed := old;
  else
    changed := new;
  end if;

  if tg_op = 'UPDATE' and old.status = new.status then
    if old.player_one_read_at is distinct from new.player_one_read_at then
      perform realtime.send('{}'::jsonb, 'quiz', 'player:' || new.player_one_id::text, true);
    end if;
    if old.player_two_read_at is distinct from new.player_two_read_at then
      perform realtime.send('{}'::jsonb, 'quiz', 'player:' || new.player_two_id::text, true);
    end if;
    return null;
  end if;

  perform realtime.send('{}'::jsonb, 'quiz', 'player:' || changed.player_one_id::text, true);
  perform realtime.send('{}'::jsonb, 'quiz', 'player:' || changed.player_two_id::text, true);
  return null;
end;
$$;

-- An answer is given: both players are told at once, the one who gave it for their other devices.
create function private.announce_quiz_answer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  players record;
begin
  select s.player_one_id, s.player_two_id into players
  from public.quiz_sessions s
  where s.id = new.session_id;

  perform realtime.send('{}'::jsonb, 'quiz', 'player:' || players.player_one_id::text, true);
  perform realtime.send('{}'::jsonb, 'quiz', 'player:' || players.player_two_id::text, true);
  return null;
end;
$$;

revoke execute on function
  private.announce_quiz(),
  private.announce_quiz_answer()
from public;

create trigger announce_quiz
  after insert or update or delete on public.quiz_sessions
  for each row execute function private.announce_quiz();

create trigger announce_quiz_answer
  after insert on public.quiz_answers
  for each row execute function private.announce_quiz_answer();


-- Clean-up -------------------------------------------------------------------------------------

-- Each night: invitations nobody answered are marked expired, quizzes nobody has answered for a
-- while end, and old quizzes are deleted, except between two players while one has an open
-- report about the other.
create function private.delete_old_quizzes()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  settings private.quiz_settings;
begin
  select * into settings from private.quiz_settings;

  update public.quiz_sessions s
  set status = 'expired', closed_at = s.expires_at, closed_reason = 'expired'
  where s.status = 'invited' and s.expires_at <= now();

  update public.quiz_sessions s
  set status = 'ended', closed_at = now(), closed_reason = 'inactive'
  where s.status = 'active'
    and greatest(
      s.accepted_at,
      (select max(a.created_at) from public.quiz_answers a where a.session_id = s.id)
    ) < now() - make_interval(days => settings.inactive_days);

  delete from public.quiz_sessions s
  where (
      (s.status = 'completed' and s.completed_at < now() - make_interval(days => settings.keep_completed_days))
      or (s.closed_at is not null and s.closed_at < now() - make_interval(days => settings.keep_closed_days))
    )
    and not private.under_report(s.player_one_id, s.player_two_id);
end;
$$;

revoke execute on function private.delete_old_quizzes() from public;

select cron.schedule('delete-old-quizzes', '45 3 * * *', 'select private.delete_old_quizzes()');


-- The questions --------------------------------------------------------------------------------

-- The app's catalogue (src/content/quiz), ids only: ten categories of ten questions. Generated
-- from the app's files; tests/quizContent.test.ts checks the two are the same. A question is never
-- deleted or given another id: one that's retired is marked inactive, so answers to it keep their
-- meaning.
insert into public.quiz_categories (id, sort_order, in_mix) values
  ('attraction', 1, true),
  ('preferences', 2, true),
  ('expectations', 3, true),
  ('romance', 4, true),
  ('communication', 5, true),
  ('trust', 6, true),
  ('curiosities', 7, true),
  ('intimacy', 8, false),
  ('shared', 9, true),
  ('future', 10, true);

insert into public.quiz_questions (id, category_id, sort_order, audience, option_ids) values
  ('attraction.first_notice', 'attraction', 1, 'general', array['eyes', 'smile', 'personality', 'conversation']),
  ('attraction.ideal_first_date', 'attraction', 2, 'general', array['coffee', 'walk', 'dinner', 'show_or_exhibition']),
  ('attraction.wins_you_over', 'attraction', 3, 'general', array['being_heard', 'laughter', 'kindness']),
  ('attraction.what_stays_in_memory', 'attraction', 4, 'general', array['something_said', 'laugh', 'scent', 'place_and_mood']),
  ('attraction.dating_profile', 'attraction', 5, 'general', array['photos', 'profile_text', 'first_message']),
  ('attraction.first_move', 'attraction', 6, 'general', array['usually_me', 'depends', 'wait_for_sign']),
  ('attraction.detail_noticed', 'attraction', 7, 'general', array['style', 'hair', 'hands', 'posture']),
  ('attraction.chemistry', 'attraction', 8, 'general', array['instant', 'grows', 'good_conversation']),
  ('attraction.first_date_butterflies', 'attraction', 9, 'general', array['talk_more', 'go_quiet', 'joke', 'ask_questions']),
  ('attraction.lose_interest', 'attraction', 10, 'general', array['phone', 'rudeness', 'self_centred']),
  ('preferences.best_time_of_day', 'preferences', 1, 'general', array['morning', 'afternoon', 'night']),
  ('preferences.tidiness', 'preferences', 2, 'general', array['always_tidy', 'organised_chaos', 'tidy_when_needed']),
  ('preferences.dinner_tonight', 'preferences', 3, 'general', array['pizza', 'japanese_food', 'home_cooking', 'street_food']),
  ('preferences.music_for_the_day', 'preferences', 4, 'general', array['pop', 'rock', 'dance', 'mellow']),
  ('preferences.winding_down', 'preferences', 5, 'general', array['book', 'series', 'music_or_podcast', 'chat']),
  ('preferences.recharge', 'preferences', 6, 'general', array['time_alone', 'loved_ones', 'exercise', 'series']),
  ('preferences.favourite_weather', 'preferences', 7, 'general', array['sun_and_heat', 'cool_weather', 'rainy_day']),
  ('preferences.night_in_watch', 'preferences', 8, 'general', array['comedy', 'thriller', 'documentary', 'romantic_film']),
  ('preferences.party_spot', 'preferences', 9, 'general', array['dance_floor', 'kitchen_chat', 'quiet_corner', 'mingling']),
  ('preferences.new_skill', 'preferences', 10, 'general', array['language', 'instrument', 'cooking']),
  ('expectations.shared_free_time', 'expectations', 1, 'general', array['most', 'about_half', 'special_moments']),
  ('expectations.contact_apart', 'expectations', 2, 'general', array['all_day', 'morning_and_night', 'one_call', 'something_to_share']),
  ('expectations.early_pace', 'expectations', 3, 'general', array['slow', 'natural', 'intense']),
  ('expectations.exclusivity_talk', 'expectations', 4, 'general', array['from_the_start', 'after_weeks', 'after_months', 'when_serious']),
  ('expectations.friends_place', 'expectations', 5, 'general', array['merge_groups', 'separate_friends', 'some_in_common']),
  ('expectations.meeting_family', 'expectations', 6, 'general', array['early_on', 'special_occasion', 'once_official', 'family_apart']),
  ('expectations.jealousy', 'expectations', 7, 'general', array['normal_if_talked', 'warning_sign', 'rather_avoid']),
  ('expectations.special_dates', 'expectations', 8, 'general', array['memorable_plan', 'simple_moment', 'every_month', 'not_a_priority']),
  ('expectations.everyday_decisions', 'expectations', 9, 'general', array['decide_together', 'take_turns', 'whoever_cares_more']),
  ('expectations.hope_most', 'expectations', 10, 'general', array['companionship', 'lightness', 'support', 'growth']),
  ('romance.thoughtful_detail', 'romance', 1, 'general', array['unexpected_note', 'remembered_detail', 'sent_reminder', 'favourite_treat']),
  ('romance.everyday_affection', 'romance', 2, 'general', array['hugs', 'loving_words', 'helping_hand', 'undivided_attention']),
  ('romance.lasting_compliment', 'romance', 3, 'general', array['looks', 'way_of_thinking', 'effort']),
  ('romance.romantic_outing', 'romance', 4, 'general', array['candlelit_dinner', 'stargazing', 'sunset_picnic', 'dancing']),
  ('romance.moving_gift', 'romance', 5, 'general', array['handmade', 'shared_experience', 'long_wanted']),
  ('romance.public_affection', 'romance', 6, 'general', array['natural', 'discreet', 'in_private']),
  ('romance.declaration_of_love', 'romance', 7, 'general', array['face_to_face', 'handwritten_letter', 'voice_message', 'dedicated_song']),
  ('romance.pet_names', 'romance', 8, 'general', array['love_them', 'just_one', 'my_name']),
  ('romance.romantic_style', 'romance', 9, 'general', array['classic_cliche', 'in_the_details', 'through_actions']),
  ('romance.keeping_it_alive', 'romance', 10, 'general', array['new_places', 'everyday_care', 'flirting', 'long_talks']),
  ('communication.voicing_disagreement', 'communication', 1, 'general', array['straight_talk', 'careful_words', 'questions_first', 'later_calmly']),
  ('communication.time_after_argument', 'communication', 2, 'general', array['right_away', 'few_minutes', 'few_hours', 'night_of_sleep']),
  ('communication.apology_that_works', 'communication', 3, 'general', array['specific_words', 'changed_behaviour', 'caring_gesture', 'talk_it_through']),
  ('communication.important_talk_channel', 'communication', 4, 'general', array['in_person', 'phone_call', 'text_message']),
  ('communication.receiving_feedback', 'communication', 5, 'general', array['on_the_spot', 'quiet_moment', 'with_examples']),
  ('communication.joke_in_argument', 'communication', 6, 'general', array['lightens_mood', 'only_if_gentle', 'save_for_later']),
  ('communication.when_venting', 'communication', 7, 'general', array['just_listen', 'practical_advice', 'helpful_questions']),
  ('communication.deep_conversations', 'communication', 8, 'general', array['almost_daily', 'now_and_then', 'light_talk']),
  ('communication.texting_style', 'communication', 9, 'general', array['short_and_direct', 'long_letters', 'emoji_heavy', 'voice_notes']),
  ('communication.asking_for_what_you_need', 'communication', 10, 'general', array['ask_directly', 'drop_hints', 'wait_to_be_noticed', 'handle_it_myself']),
  ('trust.safe_to_open_up', 'trust', 1, 'general', array['no_judgment', 'full_attention', 'other_opens_first']),
  ('trust.hard_day_support', 'trust', 2, 'general', array['just_listen', 'practical_help', 'distraction', 'quiet_company']),
  ('trust.what_builds_trust', 'trust', 3, 'general', array['keeping_promises', 'honesty_when_hard', 'remembering_details', 'being_there']),
  ('trust.rebuilding_trust', 'trust', 4, 'general', array['changed_actions', 'whole_truth', 'patience_with_me']),
  ('trust.handling_jealousy', 'trust', 5, 'general', array['talk_calmly', 'find_the_root', 'let_it_pass', 'ask_for_reassurance']),
  ('trust.showing_support', 'trust', 6, 'general', array['checking_in', 'showing_up', 'solving_problems', 'space_nearby']),
  ('trust.sharing_worries', 'trust', 7, 'general', array['right_away', 'after_sorting_thoughts', 'when_someone_asks']),
  ('trust.what_shakes_trust', 'trust', 8, 'general', array['mocking_what_matters', 'broken_confidence', 'two_faces']),
  ('trust.feeling_closest', 'trust', 9, 'general', array['long_conversation', 'laughing_together', 'through_hard_times', 'comfortable_silence']),
  ('trust.peace_of_mind', 'trust', 10, 'general', array['knowing_feelings', 'words_match_actions', 'freedom_without_pressure']),
  ('curiosities.overnight_talent', 'curiosities', 1, 'general', array['play_by_ear', 'speak_any_language', 'cook_without_recipes']),
  ('curiosities.everyday_superpower', 'curiosities', 2, 'general', array['teleporting', 'pausing_time', 'reading_minds', 'never_tiring']),
  ('curiosities.best_surprise', 'curiosities', 3, 'general', array['trip_without_warning', 'visit_from_someone_dear', 'day_planned_for_me']),
  ('curiosities.unexpected_day_off', 'curiosities', 4, 'general', array['sleeping_in', 'exploring_the_city', 'reviving_a_project']),
  ('curiosities.childhood_dream', 'curiosities', 5, 'general', array['stage_or_screen', 'exploring_space_or_sea', 'caring_for_others', 'winning_championships']),
  ('curiosities.little_quirk', 'curiosities', 6, 'general', array['talking_to_things', 'narrating_my_life', 'rehearsing_conversations', 'sorting_by_colour']),
  ('curiosities.day_in_another_era', 'curiosities', 7, 'general', array['ancient_times', 'the_seventies', 'far_future']),
  ('curiosities.guilty_pleasure', 'curiosities', 8, 'general', array['reality_shows', 'cheesy_songs', 'celebrity_gossip', 'same_film_again']),
  ('curiosities.mystery_box', 'curiosities', 9, 'general', array['always', 'depends_on_prize', 'keep_the_sure_thing']),
  ('curiosities.feelings_about_surprises', 'curiosities', 10, 'general', array['love_them', 'small_ones_only', 'a_hint_please', 'rather_know_ahead']),
  ('intimacy.signs_of_wanting_closeness', 'intimacy', 1, 'mature', array['saying_it_plainly', 'small_gestures', 'more_time_alone', 'a_look_and_a_smile']),
  ('intimacy.being_asked_first', 'intimacy', 2, 'mature', array['directly', 'read_the_mood_and_ask', 'talk_beforehand', 'i_take_the_lead']),
  ('intimacy.pace_of_closeness', 'intimacy', 3, 'mature', array['slowly', 'naturally', 'agreed_steps']),
  ('intimacy.when_you_say_not_now', 'intimacy', 4, 'mature', array['respect_without_explanation', 'stay_close_another_way', 'check_in_later', 'not_take_it_personally']),
  ('intimacy.feeling_at_ease', 'intimacy', 5, 'mature', array['calm_and_unhurried', 'deep_trust', 'lightness_and_laughter', 'free_to_change_my_mind']),
  ('intimacy.saying_something_feels_off', 'intimacy', 6, 'mature', array['say_it_right_away', 'agreed_signal', 'pause_and_talk_later', 'lighten_the_mood']),
  ('intimacy.sharing_the_past', 'intimacy', 7, 'general', array['tell_everything', 'the_essentials', 'leave_it_behind']),
  ('intimacy.posting_about_us', 'intimacy', 8, 'general', array['share_good_moments', 'agree_first', 'now_and_then', 'keep_it_offline']),
  ('intimacy.talking_about_limits', 'intimacy', 9, 'general', array['early_on', 'as_things_come_up', 'by_message']),
  ('intimacy.phone_privacy', 'intimacy', 10, 'general', array['each_keeps_their_own', 'show_if_asked', 'fully_shared']),
  ('shared.rainy_sunday', 'shared', 1, 'general', array['film_marathon', 'new_recipe', 'board_games', 'walk_in_the_rain']),
  ('shared.best_place_for_two', 'shared', 2, 'general', array['at_home', 'somewhere_new', 'outdoors']),
  ('shared.travel_style', 'shared', 3, 'general', array['full_itinerary', 'loose_plan', 'pure_rest', 'adventure']),
  ('shared.splitting_chores', 'shared', 4, 'general', array['by_preference', 'taking_turns', 'all_together', 'clear_list']),
  ('shared.new_activity_together', 'shared', 5, 'general', array['dance_classes', 'a_sport', 'volunteering']),
  ('shared.celebrating_good_news', 'shared', 6, 'general', array['special_dinner', 'party_with_everyone', 'weekend_getaway']),
  ('shared.little_ritual', 'shared', 7, 'general', array['slow_breakfast', 'evening_walk', 'weekly_date', 'best_and_worst_of_the_day']),
  ('shared.balance_with_friends_and_family', 'shared', 8, 'general', array['mostly_the_two_of_us', 'half_and_half', 'full_house']),
  ('shared.experience_to_share', 'shared', 9, 'general', array['northern_lights', 'hot_air_balloon', 'camping_under_the_stars']),
  ('shared.stay_in_or_go_out', 'shared', 10, 'general', array['take_turns', 'middle_ground', 'each_their_own', 'stay_in']),
  ('future.where_to_live', 'future', 1, 'general', array['big_city', 'small_town', 'close_to_nature', 'another_country']),
  ('future.life_priority', 'future', 2, 'general', array['career_growth', 'work_life_balance', 'still_figuring_it_out']),
  ('future.money_style', 'future', 3, 'general', array['save_for_plans', 'spend_on_experiences', 'a_bit_of_both']),
  ('future.sharing_expenses', 'future', 4, 'general', array['split_evenly', 'in_proportion', 'fully_pooled', 'not_sure_yet']),
  ('future.commitment_pace', 'future', 5, 'general', array['when_i_know', 'step_by_step', 'plenty_of_time', 'no_labels']),
  ('future.having_children', 'future', 6, 'general', array['want_them', 'already_have', 'still_deciding', 'not_in_my_plans']),
  ('future.pets', 'future', 7, 'general', array['already_do', 'someday', 'other_peoples_pets']),
  ('future.family_in_daily_life', 'future', 8, 'general', array['very_involved', 'frequent_visits', 'special_occasions', 'chosen_family']),
  ('future.dream_for_next_years', 'future', 9, 'general', array['a_place_of_my_own', 'see_the_world', 'own_business']),
  ('future.long_term_shape', 'future', 10, 'general', array['marriage', 'living_together', 'separate_homes', 'not_sure_yet']);
