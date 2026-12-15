# Applying the Step 5 migrations

Milestone 2, Step 5. Written on 14 December 2026, for whoever applies the migrations to a Supabase project: for now, the developer, and only with your approval.

This puts Step 5's three migrations on a Supabase project, checks that they worked, and updates the app's database types. Deploying the AI companion's server function is a separate, later step, [at the end](#the-ai-companions-server-function). Allow about an hour, plus the backup.

**Applied to the live project on 15 December 2026,** by the developer, with your approval, following this guide. The backup was made and restored, and every check below passed: see [the testing report](testing-report.md#on-the-live-project). Every switch is still off. The server function wasn't deployed there, and no build was deployed. The guide stays as the record of how it was done, and for any other project.

Before that, on 14 December 2026, with your approval, this guide was carried out on the separate test project, `multifulgame-test`, step by step, with made-up accounts; then undone there with `rollback.sql`, and carried out again. Every step went as written below; the two numbers it had wrong (step 11's count and step 12's) are corrected. See [validating on the test project](test-project-validation.md#what-happened-on-14-december-2026). Before that, the migrations and every SQL query here were tested on Postgres on this computer: see [the testing report](testing-report.md#the-guides-sql).

**Every new switch stays off** after this, and nothing here switches discovery on or records an age check. With them off, players can't ask each other for Tic-tac-toe or talk to the AI companion, and nobody sees any difference. Tic-tac-toe against the computer needs nothing from the database: it comes with the new build, not with these migrations.

**Apply the migrations before deploying the new build.** The new build works without them, tested against a database with Step 4 only: everything as before, nothing new offered except the computer game. But until they're applied, the companion's and the switches' functions answer "not found", and a player who has a room that came from a request in a match (not from an invitation link) sends one request per page load that the database refuses, for the new `game_rooms.game` column, before the app carries on without it. Each is handled, and players notice nothing, but they'd fill the logs. See [the testing report](testing-report.md#without-the-step-5-migrations).

**The builds already out need nothing.** No web build is deployed. The Milestone 1 Android builds and the Step 4 build were run against the test project with all three migrations applied and every switch off, and everything worked as before: see [Older builds on the Step 5 database](old-build-compatibility.md). So the migrations can go on the live project before the new build is deployed.

## What gets applied

Three files in `supabase/migrations`, applied in this order, which their names set. They come after `20261215140000_connect_interactions_to_safety.sql`, the last one applied in Step 4. Nothing else is waiting.

| Order | File                                                 | What it does                                                                                                                                                                                                 |
| ----: | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|     1 | `20261216120000_add_tic_tac_toe.sql`                 | Tic-tac-toe between matched players: a new interaction kind, the game and move tables, 4 player functions, the database as referee, live updates, and the `tic_tac_toe` switch. Adds `game_rooms.game`.      |
|     2 | `20261216130000_add_ai_companion.sql`                | The AI companion: conversations, messages, reports, usage and cost records, the settings, 7 player functions and 4 for the server function only, and the `ai_companion` and `ai_provider` switches. Needs 1. |
|     3 | `20261216140000_keep_step_5_records_for_a_while.sql` | The nightly clean-up, for the new tables. Needs 1 and 2.                                                                                                                                                     |

Each file is applied as a single transaction: all of it, or none of it. None changes or deletes an existing row. They add 10 tables (2 in `public` for Tic-tac-toe, 3 in `public` and 5 in `private` for the companion), a column to `game_rooms`, three switches and one settings row, and functions. They replace four existing functions: `request_interaction`, `private.start_interaction`, `private.interaction_lifetime` and `private.delete_old_records`, and re-create one trigger, `close_room_with_interaction`, so that it also closes Tic-tac-toe rooms.

[Database migrations](database-migrations.md) describes each table, column and function, and [security and privacy](security-and-privacy.md#the-review) the review.

## Before you start

- **Your approval.** The brief said not to apply these anywhere without it.
- **The test project passed.** [Validating on a test project](test-project-validation.md) runs everything below on `multifulgame-test` first, including the backup.
- **A PowerShell window in the project folder.** `npx supabase@3` uses the Supabase CLI, version 3, as in Steps 2 to 4.
- **Your Supabase login,** the account that owns the project.
- **The project's ID.** It's the part before `.supabase.co` in `VITE_SUPABASE_URL`, in `.env.local`. Every command below names it, as `<project-id>`, so nothing can go to the wrong project by mistake.
- **The database password,** for the backup, and in case the CLI asks for it. Type it in yourself when asked. Don't paste it into a chat or a file, or put it in a command. It was shared in a chat before, so [change it first](../../deployment.md#1-change-the-database-password) if you haven't. The app doesn't use it.
- **A quiet moment.** Adding the column to `game_rooms` and re-creating its trigger take a lock for a moment. Better if nobody's opening a room just then.

## Step by step

### 1. Count what's there

In the Supabase dashboard, open **SQL Editor**, start a new query, paste this, and run it. It only reads. Keep the result for step 10, as a screenshot or copied into a note.

```sql
-- What's in the database now. Reads only. Run it before and after: the numbers should match.
select
  (select count(*) from auth.users) as accounts,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.game_invitations) as invitations,
  (select count(*) from public.game_rooms) as rooms,
  (select count(*) from public.game_rooms where status = 'active') as open_rooms,
  (select count(*) from public.game_sessions) as games,
  (select count(*) from public.game_cards) as cards,
  (select count(*) from public.matches) as matches,
  (select count(*) from public.player_blocks) as blocks,
  (select count(*) from public.player_reports) as reports,
  (select count(*) from public.moderation_actions) as suspensions_and_bans,
  (select count(*) from public.age_verifications) as age_checks,
  (select count(*) from public.interactions) as interactions,
  (select count(*) from public.interaction_messages) as interaction_messages,
  (select enabled from private.feature_switches where name = 'discovery') as discovery_on;
```

`discovery_on` should be `false`. If it's `true`, stop: switching it on was never approved.

### 2. Log the CLI in

```powershell
npx supabase@3 login
```

A browser opens. Approve it with your Supabase account. Skip this if you're still logged in.

### 3. Connect this folder to the project

```powershell
npx supabase@3 link --project-ref <project-id>
```

If it asks for the database password, type it in. If you've just used the test project, this points the folder back at the live one.

### 4. Compare the migrations

```powershell
npx supabase@3 migration list --remote=<project-id>
```

Expect:

- every migration up to `20261215140000` in both columns: 24 of them;
- `20261216120000`, `20261216130000` and `20261216140000` only in this folder's column.

**If any other migration is only in one column, stop.** Don't use `--include-all`. Send the output to the developer.

### 5. Make a backup

The migrations change no existing row, and each is all or nothing, so this is a precaution. It's the same as Step 4's: do whichever your plan allows.

**On a paid plan:** open **Database > Backups** in the dashboard. Check there's one from the last 24 hours, and note its time.

**On any plan, a dump with `pg_dump`,** from `C:\pgsql-tools`, as in [Step 3](../step-3/applying-migrations.md#5-make-a-backup), which also says how to get it once. In the dashboard, click **Connect**, and copy the **Session pooler** connection string. Take out `:[YOUR-PASSWORD]`, so `pg_dump` asks for the password and it doesn't end up in a file or your command history. Then:

```powershell
$folder = "$HOME\Documents\multifulgame-backups"
New-Item -ItemType Directory -Force $folder | Out-Null
$file = Join-Path $folder "before-step-5-$(Get-Date -Format yyyy-MM-dd-HHmm).dump"
& C:\pgsql-tools\pgsql\bin\pg_dump.exe --format=custom --schema=public --schema=private --file=$file "<session pooler connection string, without the password>"
& C:\pgsql-tools\pgsql\bin\pg_restore.exe --list $file | Select-String "TABLE DATA public interactions"
```

The last line should print one line, ending `TABLE DATA public interactions postgres`. That shows the dump can be read and has Step 4's tables.

**The dump holds players' personal data.** It's kept outside the project folder, so it can never be committed. Don't share or upload it, and delete it once Step 5 has been working for a while, say 30 days. Keep the earlier backups, as you asked.

### 6. See what would run

```powershell
npx supabase@3 db push --remote=<project-id> --skip-vault --dry-run
```

This changes nothing. It should list exactly the three new migrations, in the order above, and nothing else. If it lists anything else, stop, and send the output to the developer.

### 7. Apply them

```powershell
npx supabase@3 db push --remote=<project-id> --skip-vault
```

Confirm when it asks. It prints "Applying migration …" for each file, then that it has finished. If it stops with an error, see [if something goes wrong](#if-something-goes-wrong).

### 8. Check the history

```powershell
npx supabase@3 migration list --remote=<project-id>
npx supabase@3 db push --remote=<project-id> --skip-vault --dry-run
```

All 27 migrations should now be in both columns, and the dry run should have nothing to apply.

## Check that it worked

### 9. The checklist query

In the SQL editor, run this. It only reads. All 18 rows should say `true`.

```sql
-- Checks that the three Step 5 migrations are in place. Reads only; changes
-- nothing. Every row should say true.
with
  new_tables(name) as (values
    ('public.tic_tac_toe_games'), ('public.tic_tac_toe_moves'), ('public.ai_conversations'),
    ('public.ai_messages'), ('public.ai_message_reports'), ('private.ai_settings'),
    ('private.ai_requests'), ('private.ai_usage_counts'), ('private.ai_spend'), ('private.ai_consents')),
  closed_tables(name) as (select name from new_tables where name <> 'public.tic_tac_toe_games'),
  player_functions(signature) as (values
    ('public.join_tic_tac_toe(uuid)'), ('public.play_tic_tac_toe(uuid, integer, integer)'),
    ('public.request_tic_tac_toe_rematch(uuid, boolean)'), ('public.get_feature_availability()'),
    ('public.get_ai_companion_status()'), ('public.get_ai_conversations()'),
    ('public.get_ai_messages(uuid, uuid, integer)'), ('public.end_ai_conversation(uuid)'),
    ('public.delete_ai_conversation(uuid)'), ('public.delete_ai_history()'),
    ('public.report_ai_message(uuid, text, text)'), ('public.give_ai_consent(text, text, text)'),
    ('public.withdraw_ai_consent()')),
  turn_functions(signature) as (values
    ('public.ai_begin_turn(uuid, uuid, uuid, text, text, text, text, bigint)'),
    ('public.ai_finish_turn(uuid, integer, text, boolean, integer, integer, bigint)'),
    ('public.ai_fail_turn(uuid, integer, text, bigint)'),
    ('public.ai_record_blocked(uuid, uuid, text)')),
  private_functions(signature) as (values
    ('private.feature_is_on(text)'), ('private.tic_tac_toe_line(text)'),
    ('private.tic_tac_toe_winners(text)'), ('private.check_tic_tac_toe_room()'),
    ('private.keep_cards_in_card_rooms()'), ('private.lock_tic_tac_toe(uuid, uuid)'),
    ('private.abandon_tic_tac_toe()'), ('private.announce_tic_tac_toe()'),
    ('private.ai_companion_ready()'), ('private.can_use_ai_companion(uuid)'),
    ('private.take_ai_allowance(uuid, private.ai_settings)'),
    ('private.expire_ai_requests(private.ai_settings)'),
    ('private.ai_message_status(text, uuid, integer)'), ('private.ai_reply_json(uuid)'),
    ('private.ai_consent_state(uuid, private.ai_settings)'),
    ('private.require_ai_consent(uuid, private.ai_settings)'))
select n, check_name, ok
from (values
  (1, 'discovery is still switched off',
    coalesce((select not enabled from private.feature_switches where name = 'discovery'), false)),
  (2, 'the 3 new switches are there, all off',
    (select count(*) = 3 and not bool_or(enabled) from private.feature_switches
     where name in ('tic_tac_toe', 'ai_companion', 'ai_provider'))),
  (3, 'one row of AI settings: no provider set up, test replies not allowed',
    (select count(*) = 1 and not bool_or(allow_mock_replies) and bool_and(provider = 'none')
     from private.ai_settings)),
  (4, 'the 10 new tables exist, each with row level security on',
    (select count(*) = 10 and bool_and(coalesce(c.relrowsecurity, false))
     from new_tables t left join pg_class c on c.oid = to_regclass(t.name))),
  (5, 'players and logged-out visitors can''t read or change 9 of them at all',
    (select bool_and(not has_table_privilege(r, t.name, 'select, insert, update, delete')
                     and not has_any_column_privilege(r, t.name, 'select, insert, update'))
     from closed_tables t cross join (values ('authenticated'), ('anon')) as roles(r))),
  (6, 'players can only read their games, through one rule, and change nothing; visitors nothing',
    has_any_column_privilege('authenticated', 'public.tic_tac_toe_games', 'select')
    and not has_any_column_privilege('authenticated', 'public.tic_tac_toe_games', 'insert, update')
    and not has_table_privilege('authenticated', 'public.tic_tac_toe_games', 'delete')
    and not has_any_column_privilege('anon', 'public.tic_tac_toe_games', 'select, insert, update')
    and (select count(*) = 1 and bool_and(cmd = 'SELECT') from pg_policies
         where schemaname = 'public' and tablename = 'tic_tac_toe_games')),
  (7, 'players can read which game a room is for, and not change it',
    has_column_privilege('authenticated', 'public.game_rooms', 'game', 'select')
    and not has_column_privilege('authenticated', 'public.game_rooms', 'game', 'update')
    and not exists (select 1 from public.game_rooms where game <> 'cards')),
  (8, 'the secret key reads the games, the moves and the reports, and nothing else new; it changes none',
    (select bool_and(has_table_privilege('service_role', t.name, 'select')
                       = (t.name in ('public.tic_tac_toe_games', 'public.tic_tac_toe_moves', 'public.ai_message_reports'))
                     and not has_table_privilege('service_role', t.name, 'insert, update, delete, truncate'))
     from new_tables t)),
  (9, 'the 13 new player functions run as their owner, with a fixed search path',
    (select count(*) = 13 and bool_and(coalesce(p.prosecdef and p.proconfig @> array['search_path=""'], false))
     from player_functions f left join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (10, 'players can call them; logged-out visitors and the secret key can''t',
    (select bool_and(has_function_privilege('authenticated', f.signature, 'execute')
                     and not has_function_privilege('anon', f.signature, 'execute')
                     and not has_function_privilege('service_role', f.signature, 'execute'))
     from player_functions f)),
  (11, 'only the secret key can call the 4 functions for the server function',
    (select count(*) = 4
            and bool_and(coalesce(p.prosecdef and p.proconfig @> array['search_path=""'], false)
                         and has_function_privilege('service_role', f.signature, 'execute')
                         and not has_function_privilege('authenticated', f.signature, 'execute')
                         and not has_function_privilege('anon', f.signature, 'execute'))
     from turn_functions f left join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (12, 'nobody can call the 16 new private functions through the API',
    (select count(*) = 16 and bool_and(not has_function_privilege('authenticated', f.signature, 'execute')
                                       and not has_function_privilege('anon', f.signature, 'execute'))
     from private_functions f where to_regprocedure(f.signature) is not null)),
  (13, 'interactions can be for Tic-tac-toe, and one game at a time per room',
    (select pg_get_constraintdef(oid) like '%tic_tac_toe%' from pg_constraint
     where conname = 'interactions_kind_known' and conrelid = 'public.interactions'::regclass)
    and exists (select 1 from pg_indexes
                where schemaname = 'public' and indexname = 'tic_tac_toe_games_one_open_per_room')),
  (14, 'the 5 triggers for Tic-tac-toe rooms are on',
    (select count(*) = 5 from pg_trigger
     where tgenabled = 'O' and tgname in ('check_tic_tac_toe_room', 'keep_cards_in_card_rooms',
       'abandon_tic_tac_toe', 'announce_tic_tac_toe', 'close_room_with_interaction'))),
  (15, 'every live update about a game is empty',
    (select regexp_count(d, 'realtime\.send\(') > 0
            and regexp_count(d, 'realtime\.send\(') = regexp_count(d, 'realtime\.send\(''\{\}''::jsonb')
     from pg_get_functiondef('private.announce_tic_tac_toe()'::regprocedure) as d)),
  (16, 'test replies are refused unless the settings allow them, and nothing is sent without consent',
    pg_get_functiondef('public.ai_begin_turn(uuid, uuid, uuid, text, text, text, text, bigint)'::regprocedure)
      like '%allow_mock_replies%'
    and pg_get_functiondef('public.ai_begin_turn(uuid, uuid, uuid, text, text, text, text, bigint)'::regprocedure)
      like '%require_ai_consent%'),
  (17, 'the nightly clean-up includes the games and the companion''s records',
    pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%tic_tac_toe_games%'
    and pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%ai_conversations%'
    and pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%ai_requests%'),
  (18, 'nobody has played Tic-tac-toe, agreed to the companion''s notice or talked to it yet',
    not exists (select 1 from public.tic_tac_toe_games) and not exists (select 1 from public.ai_conversations)
    and not exists (select 1 from private.ai_requests) and not exists (select 1 from private.ai_consents))
) as checks (n, check_name, ok)
order by n;
```

Rows 7 and 18 stay true while the switches are off, since nobody can start either. They can become false later, once players have played and talked, without anything being wrong.

### 10. Nothing was lost

Run the query from [step 1](#1-count-whats-there) again. Every number should be the same, unless a player did something in between, such as making an invitation. Around 03:30 UTC the nightly clean-up may also delete old invitations and rooms, as it always does.

### 11. Who can do what

This acts as two of your players, A and B, as someone logged out, and as the secret key. It tries what they shouldn't be able to do, and an invitation that they should. It needs at least two accounts with finished profiles, A able to make an invitation today, and **every switch off**, as it is after applying. It **always ends with an error, on purpose**: that undoes everything it did, so nothing is saved, and the error's message is the report. Nobody is told anything either: live updates go out only for changes that are saved.

```sql
-- Acts as two of your players, A and B, as a logged-out visitor and as the secret
-- key, and checks what each can and can't do with Tic-tac-toe and the AI companion.
-- Run it while every switch is off. It always ends with an error on purpose: that
-- undoes everything it did, and the error's message is the report.
do $$
declare
  a uuid;
  b uuid;
  t text;
  i int;
  n int;
  room uuid;
  game text;
  available jsonb;
  nobody uuid := gen_random_uuid();
  report text := '';
  -- Each player function, and what it answers player A about something that isn't theirs.
  calls text[] := array[
    format('select public.join_tic_tac_toe(%L)', nobody),
    format('select public.play_tic_tac_toe(%L, 4, 1)', nobody),
    format('select public.request_tic_tac_toe_rematch(%L)', nobody),
    format('select * from public.get_ai_messages(%L)', nobody),
    format('select public.end_ai_conversation(%L)', nobody),
    format('select public.delete_ai_conversation(%L)', nobody),
    format('select public.report_ai_message(%L, %L)', nobody, 'unsafe'),
    'select * from public.get_feature_availability()',
    'select * from public.get_ai_companion_status()',
    'select * from public.get_ai_conversations()',
    'select public.delete_ai_history()',
    format('select public.give_ai_consent(%L, %L, %L)', '2026-12-14-draft', 'anthropic', 'en'),
    'select public.withdraw_ai_consent()'];
  answers text[] := array['game_not_found', 'game_not_found', 'game_not_found',
    'ai_conversation_not_found', 'ai_conversation_not_found', 'ai_conversation_not_found',
    'ai_message_not_found'];
  turn_calls text[] := array[
    format('select public.ai_begin_turn(%L, %L, null, %L, %L, %L, %L, 1000)',
           nobody, nobody, 'Hello', 'en', 'anthropic', 'claude-haiku-5-5'),
    format('select public.ai_finish_turn(%L, 1, %L, false, 1, 1, 1)', nobody, 'Hi'),
    format('select public.ai_fail_turn(%L, 1, %L, 0)', nobody, 'timeout'),
    format('select public.ai_record_blocked(%L, %L, %L)', nobody, nobody, 'personal_info')];
begin
  select id into a from public.profiles
  where username is not null and avatar_id is not null order by created_at limit 1;
  select id into b from public.profiles
  where username is not null and avatar_id is not null and id <> a order by created_at limit 1;
  if b is null then
    raise exception 'This needs at least two players who have finished their profiles.';
  end if;

  -- As player A ---------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  foreach t in array array['public.tic_tac_toe_moves', 'public.ai_conversations', 'public.ai_messages',
    'public.ai_message_reports', 'private.ai_settings', 'private.ai_requests', 'private.ai_usage_counts',
    'private.ai_spend', 'private.ai_consents'] loop
    begin
      execute format('select 1 from %s limit 1', t);
      report := report || 'FAIL: A read ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: A can''t read ' || t || E'\n';
    end;
  end loop;

  select count(*) into n from public.tic_tac_toe_games;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': A sees only their own Tic-tac-toe games: none yet\n';

  begin
    insert into public.tic_tac_toe_games (room_id, player_x_id, player_o_id) values (nobody, a, b);
    report := report || E'FAIL: A wrote a game directly\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t write a game directly\n';
  end;

  begin
    update public.game_rooms set game = 'tic_tac_toe' where id = nobody;
    report := report || E'FAIL: A could change which game a room is for\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t change which game a room is for\n';
  end;

  begin
    perform private.feature_is_on('tic_tac_toe');
    report := report || E'FAIL: A called a private function\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t call the new private functions\n';
  end;

  foreach t in array turn_calls loop
    begin
      execute t;
      report := report || 'FAIL: A ran ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: A can''t run ' || split_part(split_part(t, '(', 1), '.', 2)
        || E', so can''t record a reply or skip a limit\n';
    end;
  end loop;

  -- Nothing is offered while the switches are off.
  select jsonb_object_agg(f.feature, f.available) into available from public.get_feature_availability() f;
  report := report || case when available = '{"tic_tac_toe": false, "ai_companion": false}'::jsonb
    then 'PASS' else 'FAIL' end || ': A is offered neither feature (' || available::text || E')\n';
  select count(*) into n from public.get_ai_companion_status() s where not s.available;
  report := report || case when n = 1 then 'PASS' else 'FAIL' end
    || E': the companion is unavailable to A\n';

  begin
    perform public.request_interaction(nobody, 'tic_tac_toe');
    report := report || E'FAIL: A asked for a Tic-tac-toe game\n';
  exception when others then
    report := report || case when sqlerrm = 'discovery_unavailable' then 'PASS' else 'FAIL' end
      || ': A can''t ask for a Tic-tac-toe game (' || sqlerrm || E')\n';
  end;

  -- Someone else's game, conversation or reply is reported as missing.
  for i in 1 .. 7 loop
    begin
      execute calls[i];
      report := report || 'FAIL: A ran ' || calls[i] || E'\n';
    exception when others then
      report := report || case when sqlerrm = answers[i] then 'PASS' else 'FAIL' end
        || ': A finds nothing: ' || split_part(split_part(calls[i], '(', 1), '.', 2)
        || ' (' || sqlerrm || E')\n';
    end;
  end loop;

  -- Agreeing to the notice is refused while the companion is off; withdrawing always works.
  begin
    perform public.give_ai_consent('2026-12-14-draft', 'anthropic', 'en');
    report := report || E'FAIL: A agreed while the companion is off\n';
  exception when others then
    report := report || case when sqlerrm = 'ai_unavailable' then 'PASS' else 'FAIL' end
      || ': A can''t agree to the notice while the companion is off (' || sqlerrm || E')\n';
  end;
  perform public.withdraw_ai_consent();
  report := report || E'PASS: A can always withdraw consent\n';

  -- Their own history: empty, and deleting it always works.
  select count(*) into n from public.get_ai_conversations();
  perform public.delete_ai_history();
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': A''s own history can be read and deleted\n';

  -- Logged out ----------------------------------------------------------------
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;
  foreach t in array calls || turn_calls loop
    begin
      execute t;
      report := report || 'FAIL: logged out, ran ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: logged out, refused: ' || split_part(split_part(t, '(', 1), '.', 2) || E'\n';
    end;
  end loop;

  -- The secret key: what moderators and the server function need, and nothing more --
  reset role;
  if pg_has_role('service_role', 'member') then
    set local role service_role;
    select count(*) into n from public.ai_message_reports;
    select count(*) into n from public.tic_tac_toe_games;
    report := report || E'PASS: the secret key can read reports and games, for moderators\n';
    foreach t in array array['public.ai_conversations', 'public.ai_messages', 'private.ai_settings',
      'private.ai_consents'] loop
      begin
        execute format('select 1 from %s limit 1', t);
        report := report || 'FAIL: the secret key read ' || t || E'\n';
      exception when insufficient_privilege then
        report := report || 'PASS: the secret key can''t read ' || t || E'\n';
      end;
    end loop;
    begin
      perform public.get_ai_conversations();
      report := report || E'FAIL: the secret key called a player function\n';
    exception when insufficient_privilege then
      report := report || E'PASS: the secret key can''t call the player functions\n';
    end;
    begin
      perform public.ai_begin_turn(a, nobody, null, 'Hello', 'en', 'anthropic', 'claude-haiku-5-5', 1000);
      report := report || E'FAIL: the companion started while switched off\n';
    exception when others then
      report := report || case when sqlerrm = 'ai_unavailable' then 'PASS' else 'FAIL' end
        || ': the server function can''t start the companion while it''s off (' || sqlerrm || E')\n';
    end;
  else
    report := report || E'SKIP: this login can''t act as the secret key; step 9, rows 8, 10 and 11, check its rights\n';
  end if;

  -- Invitation links still open a card room, and only cards can be played there --
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select i.token into t from public.create_invitation() i;
    reset role;
    perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
    set local role authenticated;
    select public.accept_invitation(t) into room;
    select r.game into game from public.game_rooms r where r.id = room;
    reset role;
    report := report || case when game = 'cards' then 'PASS' else 'FAIL' end
      || E': an invitation link still opens a card room, as before\n';
    begin
      insert into public.tic_tac_toe_games (room_id, player_x_id, player_o_id) values (room, a, b);
      report := report || E'FAIL: a Tic-tac-toe game was put in a card room\n';
    exception when others then
      report := report || case when sqlerrm = 'room_not_found' then 'PASS' else 'FAIL' end
        || ': not even the owner can put a Tic-tac-toe game in a card room (' || sqlerrm || E')\n';
    end;
  exception when others then
    report := report || E'FAIL: the invitation test couldn''t run (' || sqlerrm || E')\n';
  end;
  reset role;

  raise exception E'Finished: % passed, % failed. Nothing was saved.\n%',
    (length(report) - length(replace(report, 'PASS:', ''))) / 5,
    (length(report) - length(replace(report, 'FAIL:', ''))) / 5,
    report;
end;
$$;
```

Expect a message starting **"Finished: 56 passed, 0 failed. Nothing was saved."** Any line starting `FAIL` is a problem: send the message to the developer. To confirm nothing was saved, run `select count(*) from public.game_invitations;`: it should be as in step 1.

### 12. The dashboard's advisor

Open **Advisors > Security Advisor** and refresh it. After Step 4 it showed 51 findings, of three kinds. After Step 5 the test project showed 73, of the same three kinds: the numbers below are what it showed.

- **"RLS Enabled No Policy"**, an information notice, for 22 tables: the 13 from before, 4 new ones in `public` (`tic_tac_toe_moves`, `ai_conversations`, `ai_messages` and `ai_message_reports`) and 5 in `private` (`ai_settings`, `ai_requests`, `ai_usage_counts`, `ai_spend` and `ai_consents`). Intended: row level security is on and players have no rights on them. Everything goes through the functions. (`tic_tac_toe_games` has its rule. The `private` tables aren't part of the API at all; the Advisor lists them anyway, as it did `private.feature_switches`.)
- **"Signed-In Users Can Execute SECURITY DEFINER Function"**, a warning, for each function players call: 50 of them, 13 more than before (3 for Tic-tac-toe, 1 for what's available, 9 for the companion, consent included). Intended too: these functions are how players reach the tables, and each checks who's calling and what they may do. The 4 functions for the server function aren't among them: signed-in players can't call them.
- **"Leaked Password Protection Disabled"**, once, if that setting is still off. Not from the migrations.

**Not expected:** anything else naming the new tables or functions, such as a mutable search path, a table without row level security, or a function logged-out visitors can call. Send those to the developer.

## Regenerate the database types

`src/types/database.ts` was written by hand to match the new migrations, then generated from the test project once they were applied there. The hand-written file listed two foreign keys that don't exist, so the generated one replaced it; generated again after the migrations were applied a second time, it was identical. Once they're live, generate it from the live project, as in Steps 3 and 4. In PowerShell, from the project folder:

```powershell
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$types = npx supabase@3 gen types typescript --remote=<project-id> --schema public
$header = "// Generated from the database by the Supabase CLI. Don't edit by hand; see README.md."
$text = "$header`n`n$(($types -join "`n").Trim())`n"
[IO.File]::WriteAllText((Resolve-Path src\types\database.ts).Path, $text, (New-Object Text.UTF8Encoding $false))
npm run format
npm run check
git diff --stat
```

- **If `npm run check` passes,** the code agrees with the real database. `git diff src/types/database.ts` shows what changed: expect only order and layout, and perhaps an argument shown as optional or not. Keep it with `git commit -am "Generate the database types from the live project"`.
- **If it fails,** put the previous file back with `git restore src/types/database.ts`, and send the developer the error.
- **If the file doesn't start with `export type Json`** under the header, the command printed something extra or failed. Put the previous file back the same way, and run it again.

## Test it with two accounts

Every switch is off, so this checks that nothing else changed. Multiplayer Tic-tac-toe and the companion can only be tried with the switches on, which happens only on the test project: see [validating on a test project](test-project-validation.md#7-try-the-whole-of-step-5-on-the-test-project-only).

Run the app with `npm run dev`. Use two accounts, Player 1 and Player 2, in two separate browser sessions, such as a normal Chrome window and an Incognito one.

- [ ] Log in as Player 1: it lands on **Play**, as before. The navigation is Home, Play, Friends and Profile.
- [ ] **Play** has a new Tic-tac-toe section. **Play against the computer** opens the settings; play a game to the end, then **Play again**. Nothing is sent to the database while playing (DevTools, **Network**, shows no requests).
- [ ] Type `/companion` after the address: "Rubi isn't available".
- [ ] Type `/matches`: "Matches come with discovery", as before.
- [ ] Player 1 creates an invitation, and Player 2 opens the link and accepts. A room opens with the card game, and Player 1 is told "Your invitation has been accepted.". This checks the changed `game_rooms`.
- [ ] Both say they're ready, draw a card, and play to the end.
- [ ] Player 1's **Invitations** list shows the room.
- [ ] Profile, language, country and availability work as before.
- [ ] Step 11 above passed.

## If something goes wrong

| What happens                                      | What to do                                                                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 4 or 6 lists migrations other than the three | Stop. Don't push. Send the output to the developer.                                                                                             |
| The backup in step 5 fails                        | Don't go on without one unless the dashboard shows a recent backup. Send the error, without the connection string's password, to the developer. |
| The push stops with an error                      | Copy the whole output. Run step 9 to see what's in place, and send both to the developer. Don't run the push again until then.                  |
| Step 9 shows a `false`                            | Note which row, and send it to the developer.                                                                                                   |
| Step 11 shows a `FAIL`                            | Send the message to the developer. Every switch is off, so nobody can use what failed in the meantime.                                          |
| The app misbehaves                                | Reload it. The app works with or without these migrations.                                                                                      |

A file that fails is rolled back on its own: nothing of it stays, and it isn't recorded as applied. The files before it stay applied. The app works with any of them applied. Don't push again before the developer has seen the error.

### Rolling back

Only if Step 5 has to be taken away again, and only after the backup in step 5. With every switch off, nobody has played Tic-tac-toe with another player or talked to the companion, so nothing of the players' is lost.

[`rollback.sql`](rollback.sql), in this folder, undoes all three migrations, newest first, as each file's header describes, in one transaction: if any line fails, nothing changes. It deletes Tic-tac-toe games and their interactions and rooms, and every conversation with the companion, its reports and usage records. Card rooms, from invitation links or from interactions, stay, with their games.

1. If the server function was deployed, delete it first, so it can't call functions that are about to go:

   ```powershell
   npx supabase@3 functions delete ai-companion --remote=<project-id>
   ```

2. In the SQL editor, paste the whole of `rollback.sql` and run it. It should end with "Success. No rows returned".
3. Tell the CLI they're no longer applied:

   ```powershell
   npx supabase@3 migration repair --status reverted 20261216120000 20261216130000 20261216140000 --remote=<project-id>
   npx supabase@3 migration list --remote=<project-id>
   ```

   The three should now be only in this folder's column.

4. Take the three files out of `supabase/migrations`, so a later push doesn't apply them again:

   ```powershell
   New-Item -ItemType Directory -Force supabase\rolled-back | Out-Null
   git mv supabase/migrations/20261216120000_add_tic_tac_toe.sql supabase/rolled-back/
   git mv supabase/migrations/20261216130000_add_ai_companion.sql supabase/rolled-back/
   git mv supabase/migrations/20261216140000_keep_step_5_records_for_a_while.sql supabase/rolled-back/
   ```

5. Run step 9's query from [Step 4's guide](../step-4/applying-migrations.md#9-the-checklist-query): all its rows should say `true` again. Rows 9 and 17 may say `false` once players have used interactions, as that guide explains.

The new build keeps working, if it's deployed by then: it was tested against a database without Step 5. The older builds never used anything of Step 5. `rollback.sql` was carried out as written, as `postgres`, on a throwaway Postgres 17 copy with all three applied, a played Tic-tac-toe game, a card room from an invitation, one from an interaction, and a conversation with the companion. Afterwards its tables, columns, rights, functions, rules, triggers, constraints, indexes and switches were identical to a copy that never had Step 5, and Step 5 applied again cleanly: see [the testing report](testing-report.md#security-review).

## The AI companion's server function

**Not part of applying the migrations, and not to be done without your approval.** The companion's replies come from an Edge Function, `ai-companion`, which runs on Supabase's servers. It's the only part of the app that talks to an AI provider. Deploying it changes nothing for players while the `ai_companion` switch is off: the database refuses every turn. [AI provider integration](ai-provider-integration.md#deploying-the-server-function) has the steps: the settings it needs, deploying it with no provider first, and, separately, what turning the companion on involves.

## When you're done

- `npx supabase@3 logout` removes the CLI's login from this computer, if you want.
- Keep the backup from step 5, the earlier ones, and the test project, as you asked.
- Every switch stays off. [Security and privacy](security-and-privacy.md#switching-things-on) lists what has to happen before any is switched on.
