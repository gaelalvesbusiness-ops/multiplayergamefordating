# Applying the Step 4 migrations

Milestone 2, Step 4. Written on 14 December 2026, for whoever applies the migrations to a Supabase project: for now, the developer's own.

This puts Step 4's three migrations on a Supabase project, checks that they worked, and updates the app's database types. A short test with two real accounts follows. Allow about an hour, plus the backup.

**Applied to the live project on 14 December 2026,** by the developer, with your approval, following this guide. The backup was made and restored, and every check below passed: see [the testing report](testing-report.md#on-the-live-project). Before that, the whole guide was followed on the separate test project, as [validating on a test project](test-project-validation.md) describes, and every step gave what it says here: see [its results](testing-report.md#on-the-real-supabase-test-project). The guide stays as the record of how it was done, and for any other project. Every SQL query below was also run on a throwaway Postgres 17 database set up the way Supabase is, applied by a role that isn't a superuser: see [the testing report](testing-report.md#the-guides-sql).

**Discovery stays switched off** after this, and nothing here switches it on or records an age check. With it off, nobody on the live project can use interactions, and players see no difference at all.

**The app copes without them.** The new build was tested against a database with only the 21 migrations applied today, as on the live project: logging in, Play, invitations, rooms and games, Profile and Matches work as before, and the app never asks for anything from Step 4. So the app can be deployed before or after the migrations, in either order. See [the testing report](testing-report.md#without-the-step-4-migrations).

## What gets applied

Three files in `supabase/migrations`, applied in this order, which their names set. They come after `20261214150000_restrict_suspended_players.sql`, the last one applied in Step 3. Nothing else is waiting.

| Order | File                                                | What it does                                                                                                                         |
| ----: | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
|     1 | `20261215120000_add_message_catalog.sql`            | The 53 predefined messages and gestures, as ids                                                                                      |
|     2 | `20261215130000_add_interactions.sql`               | Interactions and their messages, the 9 player functions, rooms from game interactions, the limits and the live updates. Needs 1.     |
|     3 | `20261215140000_connect_interactions_to_safety.sql` | Matches ending, blocks, suspensions and deletions close interactions; reports from a conversation; the nightly clean-up. Needs 1, 2. |

Each file is applied as a single transaction: all of it, or none of it. None changes or deletes an existing row. They add three tables, a column to `game_rooms` and one to `player_reports`, and functions, and replace four existing functions: `take_allowance`, `report_player`, `delete_old_records` and `delete_account`.

[Database migrations](database-migrations.md) describes each table, column and function, and [security and privacy](security-and-privacy.md#the-review) the review.

## Before you start

- **The test project passed.** [Validating on a test project](test-project-validation.md) runs everything below on the separate test project first, including the backup.
- **A PowerShell window in the project folder.** `npx supabase@3` uses the Supabase CLI, version 3, as in Steps 2 and 3.
- **Your Supabase login,** the account that owns the project.
- **The project's ID.** It's the part before `.supabase.co` in `VITE_SUPABASE_URL`, in `.env.local`. Every command below names it, as `<project-id>`, so nothing can go to the wrong project by mistake.
- **The database password,** for the backup, and in case the CLI asks for it. Type it in yourself when asked. Don't paste it into a chat or a file, or put it in a command. It was shared in a chat before, so [change it first](../../deployment.md#1-change-the-database-password) if you haven't. The app doesn't use it.
- **A quiet moment.** Changing `game_rooms` and replacing `delete_account` take a lock for a moment. Better if nobody's opening a room or deleting their account just then.

## Step by step

### 1. Count what's there

In the Supabase dashboard, open **SQL Editor**, start a new query, paste this, and run it. It only reads. Keep the result for step 10, as a screenshot or copied into a note.

```sql
-- What's in the database now. Reads only. Run it before and after: the numbers should match.
select
  (select count(*) from auth.users) as accounts,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.public_profiles) as public_profiles,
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

- every migration up to `20261214150000` in both columns: 21 of them;
- `20261215120000`, `20261215130000` and `20261215140000` only in this folder's column.

**If any other migration is only in one column, stop.** Don't use `--include-all`. Send the output to the developer.

### 5. Make a backup

The migrations change no existing row, and each is all or nothing, so this is a precaution. It's the same as Step 3's: do whichever your plan allows.

**On a paid plan:** open **Database > Backups** in the dashboard. Check there's one from the last 24 hours, and note its time.

**On any plan, a dump with `pg_dump`,** from `C:\pgsql-tools`, as in [Step 3](../step-3/applying-migrations.md#5-make-a-backup), which also says how to get it once. In the dashboard, click **Connect**, and copy the **Session pooler** connection string. Take out `:[YOUR-PASSWORD]`, so `pg_dump` asks for the password and it doesn't end up in a file or your command history. Then:

```powershell
$folder = "$HOME\Documents\multifulgame-backups"
New-Item -ItemType Directory -Force $folder | Out-Null
$file = Join-Path $folder "before-step-4-$(Get-Date -Format yyyy-MM-dd-HHmm).dump"
& C:\pgsql-tools\pgsql\bin\pg_dump.exe --format=custom --schema=public --schema=private --file=$file "<session pooler connection string, without the password>"
& C:\pgsql-tools\pgsql\bin\pg_restore.exe --list $file | Select-String "TABLE DATA public matches"
```

The last line should print one line, ending `TABLE DATA public matches postgres`. That shows the dump can be read and has Step 3's tables.

**The dump holds players' personal data.** It's kept outside the project folder, so it can never be committed. Don't share or upload it, and delete it once Step 4 has been working for a while, say 30 days. Keep Step 3's backups, as you were asked.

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

All 24 migrations should now be in both columns, and the dry run should have nothing to apply.

## Check that it worked

### 9. The checklist query

In the SQL editor, run this. It only reads. All 17 rows should say `true`.

```sql
-- Checks that the three Step 4 migrations are in place. Reads only; changes
-- nothing. Every row should say true.
with
  new_tables(name) as (values
    ('public.predefined_messages'), ('public.interactions'), ('public.interaction_messages')),
  player_functions(signature) as (values
    ('public.request_interaction(uuid, text)'), ('public.accept_interaction(uuid)'),
    ('public.decline_interaction(uuid)'), ('public.cancel_interaction(uuid)'),
    ('public.end_interaction(uuid)'), ('public.send_interaction_message(uuid, text, uuid)'),
    ('public.get_my_interactions()'),
    ('public.get_interaction_messages(uuid, text, uuid, uuid, integer)'),
    ('public.mark_interactions_read(uuid, text)')),
  private_functions(signature) as (values
    ('private.interaction_lifetime(text)'), ('private.lock_players(uuid, uuid)'),
    ('private.require_open_match(uuid, uuid, uuid)'), ('private.expire_requests(uuid)'),
    ('private.require_pending(public.interactions)'),
    ('private.start_interaction(public.interactions)'), ('private.interaction_outcome(uuid)'),
    ('private.interactions_for(uuid)'), ('private.under_report(uuid, uuid)'),
    ('private.close_interactions_with_match()'), ('private.close_interactions_on_restriction()'),
    ('private.close_room_with_interaction()'), ('private.end_interaction_with_room()'),
    ('private.announce_interaction()'), ('private.announce_interaction_message()')),
  announcers(definition) as (
    select pg_get_functiondef(f::regprocedure)
    from unnest(array['private.announce_interaction()', 'private.announce_interaction_message()']) as f)
select n, check_name, ok
from (values
  (1, 'discovery is still switched off',
    coalesce((select not enabled from private.feature_switches where name = 'discovery'), false)),
  (2, 'the 3 new tables exist, each with row level security on',
    (select count(*) = 3 and bool_and(coalesce(c.relrowsecurity, false))
     from new_tables t left join pg_class c on c.oid = to_regclass(t.name))),
  (3, 'players and logged-out visitors have no rights on the new tables, or on the new room column',
    (select bool_and(not has_table_privilege(r, t.name, 'select, insert, update, delete')
                     and not has_any_column_privilege(r, t.name, 'select, insert, update')
                     and not has_column_privilege(r, 'public.game_rooms', 'interaction_id', 'select, update'))
     from new_tables t cross join (values ('authenticated'), ('anon')) as roles(r))),
  (4, 'the secret key can read the new tables, and change none of them',
    (select bool_and(has_table_privilege('service_role', t.name, 'select')
                     and not has_table_privilege('service_role', t.name, 'insert, update, delete, truncate'))
     from new_tables t)),
  (5, 'the 9 new functions run as their owner, with a fixed search path',
    (select count(*) = 9 and bool_and(coalesce(p.prosecdef and p.proconfig @> array['search_path=""'], false))
     from player_functions f left join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (6, 'players can call them; logged-out visitors and the secret key can''t',
    (select bool_and(has_function_privilege('authenticated', f.signature, 'execute')
                     and not has_function_privilege('anon', f.signature, 'execute')
                     and not has_function_privilege('service_role', f.signature, 'execute'))
     from player_functions f)),
  (7, 'nobody can call the 15 new private functions through the API',
    (select count(*) = 15 and bool_and(not has_function_privilege('authenticated', f.signature, 'execute')
                                       and not has_function_privilege('anon', f.signature, 'execute'))
     from private_functions f where to_regprocedure(f.signature) is not null)),
  (8, 'the catalog has 53 messages, all switched on and for everyone: 45 to chat, 8 gestures',
    (select count(*) = 53 and count(*) filter (where interaction_kind = 'conversation') = 45
            and bool_and(is_active and content_rating = 'general')
     from public.predefined_messages)),
  (9, 'every room kept its invitation, and a room can only ever have one origin',
    not exists (select 1 from public.game_rooms where invitation_id is null or interaction_id is not null)
    and exists (select 1 from pg_constraint
                where conname = 'game_rooms_one_origin' and conrelid = 'public.game_rooms'::regclass)),
  (10, 'a match can have only one open request of each kind',
    exists (select 1 from pg_indexes
            where schemaname = 'public' and indexname = 'interactions_one_open_per_kind')),
  (11, 'the 6 new triggers are on',
    (select count(*) = 6 from pg_trigger
     where tgenabled = 'O' and tgname in ('announce_interaction', 'announce_interaction_message',
       'close_room_with_interaction', 'end_interaction_with_room',
       'close_interactions_with_match', 'close_interactions_on_restriction'))),
  (12, 'every live update the new triggers send is empty',
    (select bool_and(regexp_count(definition, 'realtime\.send\(') > 0
                     and regexp_count(definition, 'realtime\.send\(') = regexp_count(definition, 'realtime\.send\(''\{\}''::jsonb'))
     from announcers)),
  (13, 'reports can come from a conversation, and keep which one',
    exists (select 1 from information_schema.columns
            where table_schema = 'public' and table_name = 'player_reports' and column_name = 'interaction_id')
    and (select pg_get_constraintdef(oid) like '%conversation%' from pg_constraint
         where conname = 'player_reports_context_known' and conrelid = 'public.player_reports'::regclass)),
  (14, 'the limits include asking, sending and reading',
    pg_get_functiondef('private.take_allowance(uuid, text)'::regprocedure) like '%(''interaction'', 20, 300)%'
    and pg_get_functiondef('private.take_allowance(uuid, text)'::regprocedure) like '%(''message'', 30, 1000)%'
    and pg_get_functiondef('private.take_allowance(uuid, text)'::regprocedure) like '%(''conversation'', 120, 5000)%'),
  (15, 'the nightly clean-up includes interactions, and keeps what''s under report',
    pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%interaction_messages%'
    and pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%under_report%'),
  (16, 'deleting an account locks the profile first',
    pg_get_functiondef('public.delete_account()'::regprocedure) like '%for update%'),
  (17, 'nobody has asked for an interaction yet',
    not exists (select 1 from public.interactions) and not exists (select 1 from public.interaction_messages))
) as checks (n, check_name, ok)
order by n;
```

Row 17 stays true while discovery is off, since nobody can ask. Row 9 can become false later, once players have played games from their matches, without anything being wrong.

### 10. Nothing was lost

Run the query from [step 1](#1-count-whats-there) again. Every number should be the same, unless a player did something in between, such as making an invitation. Around 03:30 UTC the nightly clean-up may also delete old invitations and rooms, as it always does.

### 11. Who can do what

This acts as two of your players, A and B, as someone logged out, and as the secret key. It tries what they shouldn't be able to do, and a report and an invitation that they should. It needs at least two accounts with finished profiles, A able to make an invitation today, and **discovery switched off**, as it is after applying. It **always ends with an error, on purpose**: that undoes everything it did, so nothing is saved, and the error's message is the report. Nobody is told anything either: live updates go out only for changes that are saved.

```sql
-- Acts as two of your players, A and B, as a logged-out visitor and as the secret
-- key, and checks what each can and can't do with interactions. Run it while
-- discovery is switched off. It always ends with an error on purpose: that undoes
-- everything it did, and the error's message is the report.
do $$
declare
  a uuid;
  b uuid;
  t text;
  call text;
  n int;
  room uuid;
  nobody uuid := gen_random_uuid();
  report text := '';
  player_calls text[] := array[
    'select * from public.get_my_interactions()',
    format('select * from public.request_interaction(%L, %L)', nobody, 'conversation'),
    format('select * from public.accept_interaction(%L)', nobody),
    format('select * from public.send_interaction_message(%L, %L, %L)', nobody, 'greetings.hello', nobody),
    format('select * from public.get_interaction_messages(%L, %L)', nobody, 'conversation'),
    format('select public.decline_interaction(%L)', nobody),
    format('select public.cancel_interaction(%L)', nobody),
    format('select public.end_interaction(%L)', nobody),
    format('select public.mark_interactions_read(%L, %L)', nobody, 'conversation')];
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

  foreach t in array array['predefined_messages', 'interactions', 'interaction_messages'] loop
    begin
      execute format('select 1 from public.%I limit 1', t);
      report := report || 'FAIL: A read ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: A can''t read ' || t || E'\n';
    end;
  end loop;

  begin
    insert into public.interaction_messages (interaction_id, sender_id, message_id, client_id)
    values (nobody, a, 'greetings.hello', nobody);
    report := report || E'FAIL: A wrote a message directly\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t write a message directly\n';
  end;

  begin
    perform r.interaction_id from public.game_rooms r limit 1;
    report := report || E'FAIL: A read which interaction a room came from\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t read which interaction a room came from\n';
  end;

  begin
    perform private.interactions_for(a);
    report := report || E'FAIL: A called a private function\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t call the new private functions\n';
  end;

  -- While discovery is off, asking, answering, sending and reading are refused.
  foreach call in array player_calls[1:5] loop
    begin
      execute call;
      report := report || 'FAIL: while switched off, A ran ' || call || E'\n';
    exception when others then
      report := report || case when sqlerrm = 'discovery_unavailable' then 'PASS' else 'FAIL' end
        || ': while switched off, A is refused: ' || split_part(call, '(', 1) || ' (' || sqlerrm || E')\n';
    end;
  end loop;

  -- Saying no and stopping always work, but find nothing that isn't A's.
  foreach call in array player_calls[6:8] loop
    begin
      execute call;
      report := report || 'FAIL: A ran ' || call || E'\n';
    exception when others then
      report := report || case when sqlerrm = 'interaction_not_found' then 'PASS' else 'FAIL' end
        || ': A finds nothing to answer or end: ' || split_part(call, '(', 1) || ' (' || sqlerrm || E')\n';
    end;
  end loop;

  begin
    perform public.report_player(b, 'spam', 'A test: undone at the end.', 'conversation');
    report := report || E'PASS: A can report B from a conversation\n';
  exception when others then
    report := report || case when sqlerrm = 'already_reported' then 'PASS' else 'FAIL' end
      || ': A reports B from a conversation (' || sqlerrm || E')\n';
  end;

  -- Logged out ----------------------------------------------------------------
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;
  foreach call in array player_calls loop
    begin
      execute call;
      report := report || 'FAIL: logged out, ran ' || call || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: logged out, refused: ' || split_part(call, '(', 1) || E'\n';
    end;
  end loop;

  -- The secret key: reads, for moderators, and nothing more -------------------
  reset role;
  if pg_has_role('service_role', 'member') then
    set local role service_role;
    select count(*) into n from public.interaction_messages;
    report := report || E'PASS: the secret key can read the messages, for moderators\n';
    begin
      insert into public.interaction_messages (interaction_id, sender_id, message_id, client_id)
      values (nobody, a, 'greetings.hello', nobody);
      report := report || E'FAIL: the secret key wrote a message\n';
    exception when insufficient_privilege then
      report := report || E'PASS: the secret key can''t write a message\n';
    end;
    begin
      perform public.get_my_interactions();
      report := report || E'FAIL: the secret key called a player function\n';
    exception when insufficient_privilege then
      report := report || E'PASS: the secret key can''t call the player functions\n';
    end;
  else
    report := report || E'SKIP: this login can''t act as the secret key; step 9, rows 4 and 6, check its rights\n';
  end if;

  -- Invitation links work as before ----------------------------------------------
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select i.token into t from public.create_invitation() i;
    reset role;
    perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
    set local role authenticated;
    select public.accept_invitation(t) into room;
    reset role;
    select count(*) into n from public.game_rooms
    where id = room and invitation_id is not null and interaction_id is null and status = 'active';
    report := report || case when n = 1 then 'PASS' else 'FAIL' end
      || E': an invitation link still opens a room, as before\n';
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

Expect a message starting **"Finished: 28 passed, 0 failed. Nothing was saved."** Any line starting `FAIL` is a problem: send the message to the developer. To confirm nothing was saved, run `select count(*) from public.player_reports;` and `select count(*) from public.game_invitations;`: both should be as in step 1.

### 12. The dashboard's advisor

Open **Advisors > Security Advisor** and refresh it. What to expect, as the test project showed after Step 4's migrations on 14 December 2026: **51 findings**, all of these three kinds. The information notices are only listed when information-level findings are shown.

- **"RLS Enabled No Policy"**, an information notice, for 13 tables: now also the three new ones. That's intended: row level security is on and players have no rights on them, so there's nothing for a rule to allow. Everything goes through the functions.
- **"Signed-In Users Can Execute SECURITY DEFINER Function"**, a warning, for each function players call: 37 of them, 9 more than before. Intended too: these functions are how players reach the tables, and each checks who's calling and what they may do. None names `anon`.
- **"Leaked Password Protection Disabled"**, once, if that setting is still off. Not from the migrations.

**Not expected:** anything else naming the new tables or functions, such as a mutable search path, a table without row level security, or a function logged-out visitors can call. Send those to the developer.

## Regenerate the database types

`src/types/database.ts` was edited by hand to match the new migrations. Once they're live, generate it from the project, as in Step 3. Done on 14 December 2026, from the live project: only one line's wrapping changed. In PowerShell, from the project folder:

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

Discovery is switched off, so this checks that nothing else changed. Interactions themselves can only be tried with discovery on, which happens only on the test project: see [validating on a test project](test-project-validation.md#6-try-the-whole-of-step-4-on-the-test-project-only).

Run the app with `npm run dev`. Use two accounts, Player 1 and Player 2, in two separate browser sessions, such as a normal Chrome window and an Incognito one.

- [ ] Log in as Player 1: it lands on **Play**, as before. The navigation is Home, Play, Friends and Profile.
- [ ] Type `/matches` after the address: "Matches come with discovery".
- [ ] Type `/matches/x/conversation`: "This match isn't available any more".
- [ ] Player 1 creates an invitation, and Player 2 opens the link and accepts. A room opens, and Player 1 is told "Your invitation has been accepted.". This checks the changed `game_rooms`.
- [ ] Both say they're ready, draw a card, and play to the end.
- [ ] Player 1's **Invitations** list shows the room.
- [ ] Profile's Discovery and Safety sections, and language, country and availability, work as in Step 3.
- [ ] Step 11 above passed.

## If something goes wrong

| What happens                                      | What to do                                                                                                                                      |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 4 or 6 lists migrations other than the three | Stop. Don't push. Send the output to the developer.                                                                                             |
| The backup in step 5 fails                        | Don't go on without one unless the dashboard shows a recent backup. Send the error, without the connection string's password, to the developer. |
| The push stops with an error                      | Copy the whole output. Run step 9 to see what's in place, and send both to the developer. Don't run the push again until then.                  |
| Step 9 shows a `false`                            | Note which row, and send it to the developer.                                                                                                   |
| Step 11 shows a `FAIL`                            | Send the message to the developer. Discovery is switched off, so nobody can use what failed in the meantime.                                    |
| The app misbehaves                                | Reload it. The app works with or without these migrations.                                                                                      |

A file that fails is rolled back on its own: nothing of it stays, and it isn't recorded as applied. The files before it stay applied. The app works with any of them applied, since it only uses them once discovery is on. Don't push again before the developer has seen the error.

### Rolling back

Only if Step 4 has to be taken away again, and only after the backup in step 5. With discovery off, nobody has used interactions yet, so nothing of the players' is lost.

[`rollback.sql`](rollback.sql), in this folder, undoes all three migrations, newest first, as each file's header describes, in one transaction: if any line fails, nothing changes. It deletes interactions, their messages and the rooms they opened, with their games. Rooms from invitation links stay. Reports stay, and a report made from a conversation becomes one made from a match.

1. In the SQL editor, paste the whole of `rollback.sql` and run it. It should end with "Success. No rows returned".
2. Tell the CLI they're no longer applied:

   ```powershell
   npx supabase@3 migration repair --status reverted 20261215120000 20261215130000 20261215140000 --remote=<project-id>
   npx supabase@3 migration list --remote=<project-id>
   ```

   The three should now be only in this folder's column.

3. Take the three files out of `supabase/migrations`, so a later push doesn't apply them again:

   ```powershell
   New-Item -ItemType Directory -Force supabase\rolled-back | Out-Null
   git mv supabase/migrations/20261215120000_add_message_catalog.sql supabase/rolled-back/
   git mv supabase/migrations/20261215130000_add_interactions.sql supabase/rolled-back/
   git mv supabase/migrations/20261215140000_connect_interactions_to_safety.sql supabase/rolled-back/
   ```

4. Run step 9's query from [Step 3's guide](../step-3/applying-migrations.md#9-the-checklist-query): all its rows should say `true` again. Row 11 may say `false` once players have used the discovery settings, as that guide explains.

The app keeps working: it only uses Step 4 once discovery is on. `rollback.sql` was carried out as written, as `postgres`, on a throwaway copy with all three applied, a report and rooms of both kinds. Afterwards its tables, columns, rights, functions, rules, triggers, constraints and indexes were identical to a copy that never had Step 4, and Step 4 applied again cleanly: see [the testing report](testing-report.md#security-review).

## When you're done

- `npx supabase@3 logout` removes the CLI's login from this computer, if you want.
- Delete the backup from step 5 once Step 4 has been working for a while. Keep the earlier ones, and the test project, as you asked.
- Discovery stays off. [Step 3's security and privacy](../step-3/security-and-privacy.md#switching-discovery-on) lists what has to happen before it's switched on.
