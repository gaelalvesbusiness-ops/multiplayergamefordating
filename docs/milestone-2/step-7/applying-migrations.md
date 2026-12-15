# Applying the Step 6 and Step 7 migrations

Milestone 2, Step 7. Written on 15 December 2026, for whoever applies the migrations to a Supabase project: for now, the developer, and only with your approval.

The live project has every migration up to Step 5. This puts Step 6's two migrations and Step 7's four on it in one go, checks that they worked, and updates the app's database types. Allow about an hour and a half, plus the backup.

**Done on the test project only.** On 15 December 2026 all six were applied to `multifulgame-test`: the first five together, and the sixth, which fixes a problem the test project showed, later that morning. Everything below was run there, with the results this guide expects ([test-project validation](test-project-validation.md)). **Not on the live project:** that needs your approval.

**Every switch stays off** after this: discovery, the 18+ area, Tic-tac-toe and the companion. Nothing here records an age check. With the switches off, nobody can enter the 18+ area or see a game history, and players see no difference.

**The new build works with or without them.** On a database without Step 6 and Step 7, as the live project is now, the app offers nothing from either and asks only for what it knows the database might have. A match page asks once for the game history, the database says it doesn't have it, and the page shows no history. Everything else is as before ([tested](testing-report.md#older-databases-and-older-builds)). So the order of applying and deploying doesn't matter, though applying first is tidier.

**The builds already out need nothing.** No web build is deployed. The Step 5 and Step 6 builds were run against a database with Step 7, and everything worked as before.

## What gets applied

Six files in `supabase/migrations`, applied in this order, which their names set. They come after `20261216140000_keep_step_5_records_for_a_while.sql`, the last one applied in Step 5. Nothing else is waiting.

| Order | File                                                       | Step | What it does                                                                                                                                                                                     |
| ----: | ---------------------------------------------------------- | :--: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
|     1 | `20261217120000_add_themed_experiences.sql`                |  6   | The 18+ area: the `adult_area` switch (off), its settings, 6 themes and 37 messages, agreements, consents, preferences, 13 player functions ([Step 6's guide](../step-6/applying-migrations.md)) |
|     2 | `20261217130000_connect_experiences_to_safety.sql`         |  6   | The area's report reasons, the pause on an underage report, the clean-up, and deleting an account waiting for the player's own requests. Needs 1.                                                |
|     3 | `20261218120000_refuse_requests_from_deleted_accounts.sql` |  7   | Requests from an account being deleted, or already deleted, are refused at once with `account_deleted`, and requests about another player can't fail when that player is deleted at that moment. |
|     4 | `20261218130000_close_experiences_when_access_lapses.sql`  |  7   | An experience closes for both players as soon as either can't be in the area: at once when an age check changes, and within a minute when one runs out (a scheduled job). Needs 1 and 2.         |
|     5 | `20261218140000_add_match_game_history.sql`                |  7   | `get_match_game_history`: the games two matched players finished together.                                                                                                                       |
|     6 | `20261218150000_let_area_lookups_count_requests.sql`       |  7   | Fixes Step 6's two lookups, the area's themes and a match's options, which failed through the API. Needs 1.                                                                                      |

Each file is applied as a single transaction: all of it, or none of it. None changes or deletes an existing row. Steps 6 and 7 together:

- add 5 tables (1 in `public`, 4 in `private`) and a column, `interactions.theme_id`;
- add a switch, a settings row, 6 themes and 37 messages;
- add 33 functions, 8 triggers, 13 indexes and one scheduled job, `close-lapsed-experiences`, which runs every minute;
- replace 14 existing functions. Step 6 replaces six. Step 7 replaces ten, two of them again: `take_allowance` and `report_player`;
- declare two of Step 6's new functions, `get_experience_themes` and `get_experience_options`, volatile instead of stable.

**Why the sixth file.** Those two count each call against the player's allowance, which writes a row. Step 6 declared them stable, and the API runs a stable function in a read-only transaction, so on Supabase every call failed with "cannot execute INSERT in a read-only transaction", and the 18+ area's pages couldn't load. The tests on this computer ran every function read-write, so they didn't show it; the test project did. Declared volatile, as every other function that counts requests is, they work. Nothing else about them changes. The tests now run stable functions read-only, as the API does, and check that none a player can call writes anything ([testing report](testing-report.md#the-area-failed-through-the-api)).

[Database migrations](database-migrations.md) describes Step 7's changes. [Step 6's](../step-6/database-migrations.md) describes Step 6's.

**Something to know before switching anything on later.** With Step 7, an experience also closes within a minute when **discovery** is switched off, since being in the area needs discovery. Before, it stayed open, though nothing more could be sent in it. See [known limitations](known-limitations.md).

## Before you start

- **Your approval.** The brief said not to apply these to the live project without it.
- **A PowerShell window in the project folder.** `npx supabase@3` uses the Supabase CLI, version 3, as in Steps 2 to 6.
- **Your Supabase login,** the account that owns the project.
- **The project's ID.** It's the part before `.supabase.co` in `VITE_SUPABASE_URL`, in `.env.local`. Every command below names it, as `<project-id>`, so nothing can go to the wrong project by mistake.
- **The database password,** for the backup, and in case the CLI asks for it. Type it in yourself when asked. Don't paste it into a chat or a file, or put it in a command. The app doesn't use it.
- **A quiet moment.** Adding the column to `interactions` takes a lock on it for a moment. Better if nobody's sending a message just then.

## Step by step

### 1. Count what's there

In the Supabase dashboard, open **SQL Editor**, start a new query, paste this, and run it. It only reads. Keep the result for step 11, as a screenshot or copied into a note.

```sql
-- What's in the database now. Reads only. Run it before and after: the numbers should match.
select
  (select count(*) from auth.users) as accounts,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.game_invitations) as invitations,
  (select count(*) from public.game_rooms) as rooms,
  (select count(*) from public.game_sessions) as games,
  (select count(*) from public.matches) as matches,
  (select count(*) from public.player_blocks) as blocks,
  (select count(*) from public.player_reports) as reports,
  (select count(*) from public.moderation_actions) as suspensions_and_bans,
  (select count(*) from public.age_verifications) as age_checks,
  (select count(*) from public.interactions) as interactions,
  (select count(*) from public.interaction_messages) as interaction_messages,
  (select count(*) from public.tic_tac_toe_games) as tic_tac_toe_games,
  (select count(*) from public.ai_conversations) as ai_conversations,
  (select count(*) filter (where enabled) from private.feature_switches) as switches_on;
```

`switches_on` should be `0`. If it isn't, stop: switching any of them on was never approved.

### 2. Log the CLI in

```powershell
npx supabase@3 login
```

A browser opens. Approve it with your Supabase account. Skip this if you're still logged in.

### 3. Connect this folder to the project

```powershell
npx supabase@3 link --project-ref <project-id>
```

If it asks for the database password, type it in.

### 4. Compare the migrations

```powershell
npx supabase@3 migration list --remote=<project-id>
```

Expect:

- every migration up to `20261216140000` in both columns: 27 of them;
- `20261217120000`, `20261217130000`, `20261218120000`, `20261218130000`, `20261218140000` and `20261218150000` only in this folder's column.

**If any other migration is only in one column, stop.** Don't use `--include-all`. Send the output to the developer.

### 5. Make a backup

The migrations change no existing row, and each is all or nothing, so this is a precaution. Do whichever your plan allows.

**On a paid plan:** open **Database > Backups** in the dashboard. Check there's one from the last 24 hours, and note its time.

**On any plan, a dump with `pg_dump`,** from `C:\pgsql-tools`, as in [Step 3](../step-3/applying-migrations.md#5-make-a-backup), which also says how to get it once. In the dashboard, click **Connect**, and copy the **Session pooler** connection string. Take out `:[YOUR-PASSWORD]`, so `pg_dump` asks for the password and it doesn't end up in a file or your command history. Then:

```powershell
$folder = "$HOME\Documents\multifulgame-backups"
New-Item -ItemType Directory -Force $folder | Out-Null
$file = Join-Path $folder "before-step-6-7-$(Get-Date -Format yyyy-MM-dd-HHmm).dump"
& C:\pgsql-tools\pgsql\bin\pg_dump.exe --format=custom --schema=public --schema=private --file=$file "<session pooler connection string, without the password>"
& C:\pgsql-tools\pgsql\bin\pg_restore.exe --list $file | Select-String "TABLE DATA public ai_conversations"
```

The last line should print one line, ending `TABLE DATA public ai_conversations postgres`. That shows the dump can be read and has Step 5's tables. On the test project the dump took about 30 seconds.

**The dump holds players' personal data.** It's kept outside the project folder, so it can never be committed. Don't share or upload it, and delete it once Steps 6 and 7 have been working for a while, say 30 days. Keep the earlier backups, as you asked.

### 6. See what would run

```powershell
npx supabase@3 db push --remote=<project-id> --skip-vault --dry-run
```

This changes nothing. It should list exactly the six new migrations, in the order above, and nothing else. If it lists anything else, stop, and send the output to the developer.

### 7. Apply them

```powershell
npx supabase@3 db push --remote=<project-id> --skip-vault
```

Confirm when it asks. It prints "Applying migration …" for each of the six files, then that it has finished. On the test project the first five took 7 seconds together; the sixth was applied on its own, later. If it stops with an error, see [if something goes wrong](#if-something-goes-wrong).

### 8. Check the history

```powershell
npx supabase@3 migration list --remote=<project-id>
npx supabase@3 db push --remote=<project-id> --skip-vault --dry-run
```

All 33 migrations should now be in both columns, and the dry run should have nothing to apply.

## Check that it worked

### 9. Step 6's checklist

Run the query in [step 9 of Step 6's guide](../step-6/applying-migrations.md#9-the-checklist-query). All 15 rows should say `true`. Step 7 changes nothing it checks.

### 10. Step 7's checklist

In the SQL editor, run this. It only reads. All 15 rows should say `true`.

```sql
-- Checks that the four Step 7 migrations are in place. Reads only; changes
-- nothing. Every row should say true.
with
  private_functions(signature) as (values
    ('private.enter_player_gate(uuid)'), ('private.gate_profile_edits()'),
    ('private.close_lapsed_experiences(uuid)'), ('private.close_experiences_on_age_check()'),
    ('private.close_experiences_on_settings_change()')),
  gated(signature) as (values
    ('private.take_allowance(uuid, text)'), ('private.count_game_action(uuid)'),
    ('private.take_ai_allowance(uuid, private.ai_settings)'), ('private.lock_room(uuid, uuid)'),
    ('public.create_invitation()'), ('public.accept_invitation(text)'),
    ('public.request_tic_tac_toe_rematch(uuid, boolean)')),
  player_functions(signature) as (values
    ('public.get_match_game_history(uuid)'), ('public.get_my_experiences()'))
select n, check_name, ok
from (values
  (1, 'the 5 new private functions have a fixed search path, and nobody can call them through the API',
    (select count(*) = 5
            and bool_and(p.proconfig @> array['search_path=""']
                         and not has_function_privilege('authenticated', f.signature, 'execute')
                         and not has_function_privilege('anon', f.signature, 'execute')
                         and not has_function_privilege('service_role', f.signature, 'execute'))
     from private_functions f join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (2, 'requests, game moves, the companion, rooms and rematches go through the gate first',
    (select count(*) = 7 and bool_and(pg_get_functiondef(p.oid) like '%private.enter_player_gate(%')
     from gated g join pg_proc p on p.oid = to_regprocedure(g.signature))),
  (3, 'deleting an account takes the gate, and waits for the requests already under way',
    pg_get_functiondef('public.delete_account()'::regprocedure)
      like '%pg_advisory_xact_lock(hashtextextended(''multifulgame player ''%'),
  (4, 'reporting, blocking and passing on a player lock that player first',
    pg_get_functiondef('public.report_player(uuid, text, text, text)'::regprocedure) like '%for key share%'
    and pg_get_functiondef('public.block_player(uuid)'::regprocedure) like '%private.lock_players(%'
    and pg_get_functiondef('public.skip_player(uuid)'::regprocedure) like '%for key share%'),
  (5, 'profile edits go through the gate: gate_profile_edits runs before each update of profiles',
    exists (select 1 from pg_trigger
            where tgname = 'gate_profile_edits' and tgrelid = 'public.profiles'::regclass
              and tgenabled = 'O' and tgtype & 1 = 0 and tgtype & 2 = 2 and tgtype & 16 = 16)),
  (6, 'an age check that changes, or the area''s settings, close experiences at once: both triggers are on',
    (select count(*) = 2 from pg_trigger
     where tgenabled = 'O'
       and ((tgname = 'close_experiences_on_age_check' and tgrelid = 'public.age_verifications'::regclass)
         or (tgname = 'close_experiences_on_settings_change'
             and tgrelid = 'private.experience_settings'::regclass)))),
  (7, 'the job closes experiences whose checks ran out, every minute',
    exists (select 1 from cron.job
            where jobname = 'close-lapsed-experiences' and schedule = '* * * * *'
              and command = 'select private.close_lapsed_experiences()' and active)),
  (8, 'the nightly clean-up is still scheduled, as before',
    exists (select 1 from cron.job where jobname = 'delete-old-records' and active)),
  (9, 'reading experiences or their messages closes lapsed ones first',
    pg_get_functiondef('public.get_my_experiences()'::regprocedure) like '%private.close_lapsed_experiences(%'
    and pg_get_functiondef('public.get_experience_messages(uuid, uuid, uuid, integer)'::regprocedure)
      like '%private.close_lapsed_experiences(%'),
  (10, 'the list of experiences says whether the other player closed each one',
    (select 'closed_by_partner' = any(proargnames) from pg_proc
     where oid = 'public.get_my_experiences()'::regprocedure)),
  (11, 'players can read their game history and experiences; logged-out visitors and the secret key can''t',
    (select count(*) = 2
            and bool_and(p.prosecdef and p.proconfig @> array['search_path=""']
                         and has_function_privilege('authenticated', f.signature, 'execute')
                         and not has_function_privilege('anon', f.signature, 'execute')
                         and not has_function_privilege('service_role', f.signature, 'execute'))
     from player_functions f join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (12, 'the index for finding open experiences is there',
    to_regclass('public.interactions_open_experiences_idx') is not null),
  (13, 'every switch is still off',
    (select count(*) = 5 and not bool_or(enabled) from private.feature_switches)),
  (14, 'no experience is open with a player who can''t be in the area',
    not exists (select 1 from public.interactions i
                where i.kind = 'experience' and i.status in ('pending', 'accepted')
                  and not (private.can_enter_area(i.requester_id)
                           and private.can_enter_area(i.recipient_id)))),
  (15, 'the area''s themes and a match''s options can count requests: the API runs them read-write',
    (select count(*) = 2 and bool_and(provolatile = 'v') from pg_proc
     where oid in ('public.get_experience_themes()'::regprocedure,
                   'public.get_experience_options(uuid)'::regprocedure)))
) as checks (n, check_name, ok)
order by n;
```

Row 14 is the rule Step 7 adds, and it should always be true. If it's ever false for more than a minute, the job isn't running: see step 14.

### 11. Nothing was lost

Run the query from [step 1](#1-count-whats-there) again. Every number should be the same, unless a player did something in between, such as making an invitation. Around 03:30 UTC the nightly clean-up may also delete old records, as it always does.

### 12. Step 6's access test

Run the block in [step 11 of Step 6's guide](../step-6/applying-migrations.md#11-who-can-do-what), with every switch off. Expect **"Finished: 46 passed, 0 failed. Nothing was saved."**, as that guide says.

### 13. Step 7's access test

This acts as one of your players, A, as an account that doesn't exist (as one does after it's deleted, while a phone still holds its old session), as someone logged out, and as the secret key. It tries what Step 7 should refuse, and what it should still allow. It needs at least two accounts with finished profiles, and **every switch off**. It **always ends with an error, on purpose**: that undoes everything it did, so nothing is saved, and the error's message is the report. Nobody is told anything either: live updates go out only for changes that are saved.

```sql
-- Acts as one of your players, A, as an account that doesn't exist (as after a
-- deletion), as a logged-out visitor and as the secret key, and checks what Step 7
-- lets each do. Run it while every switch is off. It always ends with an error on
-- purpose: that undoes everything it did, and the error's message is the report.
do $$
declare
  a uuid;
  b uuid;
  t text;
  i int;
  n int;
  nobody uuid := gen_random_uuid();
  gone uuid := gen_random_uuid();
  report text := '';
  -- Who runs this, to come back to after acting as others.
  starting_role text := current_user;
  calls text[];
  labels text[] := array['create_invitation', 'accept_invitation', 'report_player', 'block_player',
    'set_ready', 'request_tic_tac_toe_rematch', 'a profile edit'];
begin
  select id into a from public.profiles
  where username is not null and avatar_id is not null order by created_at limit 1;
  select id into b from public.profiles
  where username is not null and avatar_id is not null and id <> a order by created_at limit 1;
  if b is null then
    raise exception 'This needs at least two players who have finished their profiles.';
  end if;

  -- An account that's gone, with a session from before -----------------------------
  -- Every request is refused at once, and nothing is written or counted.
  perform set_config('request.jwt.claims', json_build_object('sub', gone, 'role', 'authenticated')::text, true);
  set local role authenticated;
  calls := array[
    'select * from public.create_invitation()',
    format('select * from public.accept_invitation(%L)', 'no-such-invitation'),
    format('select public.report_player(%L, %L, null, %L)', b, 'consent_violation', 'experience'),
    format('select public.block_player(%L)', b),
    format('select public.set_ready(%L, true)', nobody),
    format('select * from public.request_tic_tac_toe_rematch(%L, true)', nobody),
    'update public.profiles set avatar_id = avatar_id where id = auth.uid()'];
  for i in 1 .. array_length(calls, 1) loop
    begin
      execute calls[i];
      report := report || 'FAIL: a deleted account ran ' || calls[i] || E'\n';
    exception when others then
      report := report || case when sqlerrm = 'account_deleted' then 'PASS' else 'FAIL' end
        || ': a deleted account is refused: '
        || labels[i] || ' (' || sqlerrm || E')\n';
    end;
  end loop;
  begin
    perform * from public.get_match_game_history(nobody);
    report := report || E'FAIL: a deleted account read a game history\n';
  exception when others then
    report := report || case when sqlerrm = 'match_not_found' then 'PASS' else 'FAIL' end
      || ': a deleted account sees no game history (' || sqlerrm || E')\n';
  end;
  execute format('set local role %I', starting_role);
  select count(*) into n from private.request_counts where player_id = gone;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': nothing was counted for the deleted account\n';

  -- As player A -----------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  foreach t in array array[
    format('select private.enter_player_gate(%L)', a),
    'select private.close_lapsed_experiences()',
    'select private.gate_profile_edits()',
    'select 1 from cron.job limit 1'] loop
    begin
      execute t;
      report := report || 'FAIL: A ran ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: A can''t run ' || split_part(t, '(', 1) || E'\n';
    end;
  end loop;

  -- A can still edit their own profile: the gate lets a player who exists through.
  update public.profiles set avatar_id = avatar_id where id = a;
  report := report || E'PASS: A can still edit their own profile\n';

  begin
    perform * from public.get_match_game_history(nobody);
    report := report || E'FAIL: A read the history of a match that isn''t theirs\n';
  exception when others then
    report := report || case when sqlerrm = 'match_not_found' then 'PASS' else 'FAIL' end
      || ': A can''t read the history of a match that isn''t theirs (' || sqlerrm || E')\n';
  end;
  begin
    perform * from public.get_my_experiences();
    report := report || E'FAIL: A listed experiences while the area is off\n';
  exception when others then
    report := report || case when sqlerrm = 'discovery_unavailable' then 'PASS' else 'FAIL' end
      || ': A has no experiences to list while discovery is off (' || sqlerrm || E')\n';
  end;

  -- Logged out ----------------------------------------------------------------
  execute format('set local role %I', starting_role);
  perform set_config('request.jwt.claims', '', true);
  set local role anon;
  foreach t in array array[
    format('select * from public.get_match_game_history(%L)', nobody),
    'select * from public.get_my_experiences()'] loop
    begin
      execute t;
      report := report || 'FAIL: logged out, ran ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: logged out, refused: ' || split_part(split_part(t, '(', 1), '.', 2) || E'\n';
    end;
  end loop;

  -- The secret key: none of Step 7's functions ------------------------------------
  execute format('set local role %I', starting_role);
  if pg_has_role('service_role', 'member') then
    set local role service_role;
    foreach t in array array[
      format('select * from public.get_match_game_history(%L)', nobody),
      'select private.close_lapsed_experiences()'] loop
      begin
        execute t;
        report := report || 'FAIL: the secret key ran ' || t || E'\n';
      exception when insufficient_privilege then
        report := report || 'PASS: the secret key can''t run ' || split_part(t, '(', 1) || E'\n';
      end;
    end loop;
  else
    report := report || E'SKIP: this login can''t act as the secret key; step 10, rows 1 and 11, check its rights\n';
  end if;
  execute format('set local role %I', starting_role);

  -- The job's function, as the job runs it: nothing to close while the area is off.
  n := private.close_lapsed_experiences();
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || ': the job''s function runs, and has nothing to close (' || n || E')\n';

  raise exception E'Finished: % passed, % failed. Nothing was saved.\n%',
    (length(report) - length(replace(report, 'PASS:', ''))) / 5,
    (length(report) - length(replace(report, 'FAIL:', ''))) / 5,
    report;
end;
$$;
```

Expect a message starting **"Finished: 21 passed, 0 failed. Nothing was saved."** Any line starting `FAIL` is a problem: send the message to the developer. To confirm nothing was saved, run step 1's query again: it should be as in step 11.

### 14. The job runs

Wait two minutes after step 7, then run this. It only reads.

```sql
-- The last runs of the job that closes experiences whose checks ran out. Reads only.
select d.status, count(*) as runs, max(d.start_time) as last_run
from cron.job_run_details d
join cron.job j on j.jobid = d.jobid
where j.jobname = 'close-lapsed-experiences'
  and d.start_time > now() - interval '10 minutes'
group by d.status;
```

Expect one row, `succeeded`, with a `last_run` in the last minute or so. A `failed` row: send its `return_message` to the developer (`select return_message from cron.job_run_details where status = 'failed' order by start_time desc limit 1;`). Even if the job stopped, nobody could send anything in an experience that's no longer allowed: every step refuses on its own, and reading an experience closes it first. The job only tidies up what's shown.

The job keeps a line in `cron.job_run_details` for each run, about 1,440 a day. Supabase doesn't delete them on its own. They're small, but if you'd like them gone, this deletes those over a week old: `delete from cron.job_run_details where end_time < now() - interval '7 days';`

### 15. The dashboard's advisor

Open **Advisors > Security Advisor** and refresh it. On the test project it showed 92 findings after Steps 6 and 7, of the same three kinds as before:

- **"RLS Enabled No Policy"**, an information notice, for 27 tables: the 22 from before, and Step 6's 5. Intended: row level security is on and players have no rights on them. Everything goes through the functions.
- **"Signed-In Users Can Execute SECURITY DEFINER Function"**, a warning, for each function players call: 64 of them, 14 more than after Step 5 (Step 6's 13, and Step 7's `get_match_game_history`). Intended too: these functions are how players reach the tables, and each checks who's calling and what they may do.
- **"Leaked Password Protection Disabled"**, once, if that setting is still off. Not from the migrations.

On the live project the numbers can differ by the leaked-password notice. **Not expected:** anything else naming the new tables or functions, such as a mutable search path, a table without row level security, or a function logged-out visitors can call. Send those to the developer.

## Regenerate the database types

`src/types/database.ts` was written by hand for Steps 6 and 7, to match the new migrations. On the test project, the types generated after applying them were compared with it ([test-project validation](test-project-validation.md#the-database-types)). Once they're applied on the live project, generate it from there, as in Steps 3 to 5. In PowerShell, from the project folder:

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

- **If `npm run check` passes,** the code agrees with the real database. Expect no change to `src/types/database.ts`, or only order and layout. Keep any change with `git commit -am "Generate the database types after Steps 6 and 7"`.
- **If it fails,** put the previous file back with `git restore src/types/database.ts`, and send the developer the error.
- **If the file doesn't start with `export type Json`** under the header, the command printed something extra or failed. Put the previous file back the same way, and run it again.

## Test it with two accounts

The switches are off, so this checks that nothing else changed. The area, game history and the rest can only be tried with switches on, which happens only on the test project: see [test-project validation](test-project-validation.md).

Run the app with `npm run dev`. Use two accounts, Player 1 and Player 2, in two separate browser sessions, such as a normal Chrome window and an Incognito one.

- [ ] Log in as Player 1: it lands on **Play**, as before.
- [ ] Type `/area` after the address: "The 18+ area isn't open", and no themes.
- [ ] Type `/matches`: "Matches come with discovery", as before.
- [ ] Type `/companion`: "Rubi isn't available", as before.
- [ ] **Play against the computer** at Tic-tac-toe, to the end.
- [ ] Player 1 creates an invitation, and Player 2 opens the link and accepts. A room opens with the card game. Both say they're ready, draw a card, and play to the end.
- [ ] Profile, language, country and availability work as before.
- [ ] Steps 12 and 13 above passed.

## If something goes wrong

| What happens                                    | What to do                                                                                                                                      |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 4 or 6 lists migrations other than the six | Stop. Don't push. Send the output to the developer.                                                                                             |
| The backup in step 5 fails                      | Don't go on without one unless the dashboard shows a recent backup. Send the error, without the connection string's password, to the developer. |
| The push stops with an error                    | Copy the whole output. Run steps 9 and 10 to see what's in place, and send both to the developer. Don't run the push again until then.          |
| Step 9 or 10 shows a `false`                    | Note which row, and send it to the developer.                                                                                                   |
| Step 12 or 13 shows a `FAIL`                    | Send the message to the developer. The switches are off, so nobody can use what failed in the meantime.                                         |
| Step 14 shows `failed`, or no rows              | Send the developer the `return_message`. Nothing is unsafe meanwhile: see step 14.                                                              |
| The app misbehaves                              | Reload it. The app works with or without these migrations.                                                                                      |

A file that fails is rolled back on its own: nothing of it stays, and it isn't recorded as applied. The files before it stay. The app works with any of them applied, and the switches are off. Don't push again before the developer has seen the error.

### Rolling back

Only if Steps 6 and 7 have to be taken away again, and only after the backup in step 5. With the switches off, nobody has entered the area, so nothing of the players' is lost.

1. **Step 7 first.** In the SQL editor, paste the whole of [`rollback.sql`](rollback.sql), in this folder, and run it. It undoes the four Step 7 migrations, newest first, in one transaction: if any line fails, nothing changes. It deletes no row: the area's two lookups are declared stable again, the job, triggers and the history function go, and the ten functions are put back as Step 6 left them. It should end with "Success. No rows returned".
2. **Then Step 6, if that has to go too,** with [Step 6's `rollback.sql`](../step-6/rollback.sql), as [Step 6's guide](../step-6/applying-migrations.md#rolling-back) says. It deletes every experience, agreement and preference. Reports are kept.
3. Tell the CLI they're no longer applied. For both steps:

   ```powershell
   npx supabase@3 migration repair --status reverted 20261218150000 20261218140000 20261218130000 20261218120000 20261217130000 20261217120000 --remote=<project-id>
   npx supabase@3 migration list --remote=<project-id>
   ```

   For Step 7 only, give just its four. The ones rolled back should now be only in this folder's column.

4. Take the files out of `supabase/migrations`, so a later push doesn't apply them again, as Step 6's guide shows, with `git mv` into `supabase/rolled-back/`.
5. Run the checklist of the step that's now the last one applied: step 9 of [Step 6's guide](../step-6/applying-migrations.md#9-the-checklist-query) after Step 7's rollback, or of [Step 5's](../step-5/applying-migrations.md#9-the-checklist-query) after both. Every row should say `true`, apart from rows that count what players have done since, as each guide explains: in Step 6's, row 7 once a theme has been added and row 15 once anyone has used the area; in Step 5's, rows 7 and 18.
6. Put the database types back: `git restore --source=e9539be src/types/database.ts` after Step 7's rollback, or `--source=33404bd` after both. Then `npm run check`.

The new build keeps working: it was tested against a database without Step 7, and without Step 6. On 15 December 2026 both `rollback.sql` files were carried out as written on a throwaway copy of the test project, restored from the backup taken right after applying the first five, with the sixth then applied, as on the test project. Afterwards its tables, columns, rights, functions, rules, triggers, constraints, indexes, switches, scheduled jobs and every row were identical to the backup from before Steps 6 and 7. Then the six applied again cleanly, to a result identical to the test project ([test-project validation](test-project-validation.md#the-rollback-rehearsal)). Step 7's own rollback was also run on this computer, on a copy with a finished game and an experience the job had closed: nothing was lost, and the closed experience stayed closed ([testing report](testing-report.md#rolling-back)).

## When you're done

- `npx supabase@3 logout` removes the CLI's login from this computer, if you want.
- Keep the backup from step 5, the earlier ones, and the test project, as you asked.
- Every switch stays off. [Step 6's security and privacy](../step-6/security-and-privacy.md#switching-it-on) lists what has to happen before the area is switched on.
