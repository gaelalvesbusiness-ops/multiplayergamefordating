# Applying the Step 3 migrations

Milestone 2, Step 3. Written on 14 December 2026, for whoever applies the migrations to a Supabase project: for now, the developer's own.

This puts Step 3's four migrations on a Supabase project, checks that they worked, and updates the app's database types. A short test with two real accounts follows. Allow about an hour, plus the backup.

**Applied to the live project on 14 December 2026,** by the developer, with your approval, following this guide. The backup was made and restored, and every check below passed: see [the testing report](testing-report.md#on-the-live-project). The guide stays as the record of how it was done, and for any other project.

Apply them only once the developer's work has been reviewed and approved, and **first on a separate test project**, as [validating on a test project](test-project-validation.md) describes. Every SQL query below was run first on a throwaway Postgres 17 database set up the way Supabase is, applied by a role that isn't a superuser: see [the testing report](testing-report.md#the-guides-sql).

**Rehearsed on a test project on 14 December 2026.** Every step below, from 1 to 12, was carried out on a separate Supabase project, `multifulgame-test`, with made-up players and a game in progress. The backup was taken and restored, undoing was rehearsed, and the types were generated. Everything worked as written here except step 12, whose expectation has been corrected. See [the testing report](testing-report.md#on-a-real-supabase-test-project).

**Discovery stays switched off** after this. Players see no difference, except two new sections in Profile. Nothing here switches it on, or records an age check for anyone: that's [a separate decision](security-and-privacy.md#switching-discovery-on), for once age verification exists.

**The app already copes without them.** The current build was tested against a database with only the migrations up to Step 2, as the live project has now: logging in, Play, Profile and invitations work as before, and Discover and Matches say "Discovery isn't available yet". So the app can be deployed before or after the migrations, in either order.

## What gets applied

Four files in `supabase/migrations`, applied in this order, which their names set. They come after `20261213130000_translate_cards.sql`, the last one applied in Step 2. Nothing else is waiting.

| Order | File                                            | What it does                                                                                                                                                |
| ----: | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     1 | `20261214120000_add_eligibility_checks.sql`     | The switch (off), age checks, suspensions and bans, and the limits                                                                                          |
|     2 | `20261214130000_add_discovery_and_matching.sql` | Discovery settings, likes and skips, matches, blocks, the player functions and the live updates. Needs 1.                                                   |
|     3 | `20261214140000_add_blocking_and_reports.sql`   | Blocking, unblocking and reporting. Blocks and suspensions in invitations, and in the nightly clean-up. Needs 1 and 2.                                      |
|     4 | `20261214150000_restrict_suspended_players.sql` | Keeps suspended and banned players out of games: their rooms close, and they can't invite, join or play. A suspension can't be set to start later. Needs 1. |

Each file is applied as a single transaction: all of it, or none of it. None changes or deletes an existing row; they add tables, columns with default values, and functions, and replace seven existing functions.

[Database migrations](database-migrations.md) describes each table, column and rule, and [security and privacy](security-and-privacy.md#the-review) the review.

## Before you start

- **The test project passed.** [Validating on a test project](test-project-validation.md) runs everything below on a separate, empty project first, including the backup.
- **A PowerShell window in the project folder.** `npx supabase@3` uses the Supabase CLI, version 3, as in Step 2.
- **Your Supabase login,** the account that owns the project.
- **The project's ID.** It's the part before `.supabase.co` in `VITE_SUPABASE_URL`, in `.env.local`. Every command below names it, as `<project-id>`, so that nothing can go to the test project by mistake.
- **The database password,** for the backup, and in case the CLI asks for it. Type it in yourself when asked. Don't paste it into a chat or a file, or put it in a command. It was shared in a chat before, so [change it first](../../deployment.md#1-change-the-database-password) if you haven't. The app doesn't use it.
- **A quiet moment.** Adding columns locks `public_profiles` for a moment, and replacing the invitation functions, and the one every move in a game goes through, takes a moment too. Better if nobody's in the middle of accepting an invitation or playing.

## Step by step

### 1. Count what's there

In the Supabase dashboard, open **SQL Editor**, start a new query, paste this, and run it. It only reads. Keep the result for step 10, as a screenshot or copied into a note.

```sql
-- What's in the database now. Reads only. Run it before and after: the numbers should match.
select
  (select count(*) from auth.users) as accounts,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.public_profiles) as public_profiles,
  (select count(*) from public.profiles where username is not null) as with_username,
  (select count(*) from public.game_invitations) as invitations,
  (select count(*) from public.game_rooms) as rooms,
  (select count(*) from public.game_sessions) as games,
  (select count(*) from public.game_cards) as cards;
```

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

- every migration up to `20261213130000` in both columns: 17 of them;
- `20261214120000`, `20261214130000`, `20261214140000` and `20261214150000` only in this folder's column.

**If any other migration is only in one column, stop.** Don't use `--include-all`. Send the output to the developer.

### 5. Make a backup

The migrations change no existing row, and each is all or nothing, so this is a precaution. Do whichever your plan allows.

**On a paid plan:** open **Database > Backups** in the dashboard. It lists the daily backups, and point-in-time recovery if it's on. Check there's one from the last 24 hours, and note its time. Restoring is done from the same page. On the free plan, the page has none to restore, so make a dump instead.

**On any plan, a dump with `pg_dump`.** The CLI's own `supabase db dump` needs Docker, which this computer doesn't have, so this uses PostgreSQL's `pg_dump` directly.

1. In the SQL editor, run `show server_version;`. You need `pg_dump` of that major version or newer: for `17.x`, version 17.
2. Get it, once: download the Windows x86-64 **zip** of that version from EnterpriseDB's [PostgreSQL binaries page](https://www.enterprisedb.com/download-postgresql-binaries), and extract it to `C:\pgsql-tools`, so that `C:\pgsql-tools\pgsql\bin\pg_dump.exe` exists. Nothing is installed, and no database server runs.
3. In the dashboard, click **Connect**, and copy the **Session pooler** connection string. Take out `:[YOUR-PASSWORD]`, so it looks like `postgresql://postgres.<project-id>@aws-<n>-<region>.pooler.supabase.com:5432/postgres`. The number `<n>` varies: copy the string, don't type it. `pg_dump` then asks for the password, and it doesn't end up in a file or your command history.
4. Run this, with that string. It asks for the database password once.

```powershell
$folder = "$HOME\Documents\multifulgame-backups"
New-Item -ItemType Directory -Force $folder | Out-Null
$file = Join-Path $folder "before-step-3-$(Get-Date -Format yyyy-MM-dd-HHmm).dump"
& C:\pgsql-tools\pgsql\bin\pg_dump.exe --format=custom --schema=public --schema=private --file=$file "<session pooler connection string, without the password>"
& C:\pgsql-tools\pgsql\bin\pg_restore.exe --list $file | Select-String "TABLE DATA public profiles"
```

The last line should print one line, ending `TABLE DATA public profiles postgres`. That shows the dump can be read and has the players' profiles. It holds the app's own tables, functions and rules, in the `public` and `private` schemas. Accounts and logins, which the migrations don't touch, stay with Supabase.

**The dump holds players' personal data.** It's kept outside the project folder, so it can never be committed. Don't share or upload it, and delete it once Step 3 has been working for a while, say 30 days. To restore from it, ask the developer: it's done with `pg_restore`, table by table, never over a working database without a plan.

**Tried on the test project.** This dump was made there with `pg_dump` 17.12 from that zip, through the Session pooler, in 16 seconds. `pg_restore --list` found the line. Restored into an empty Postgres 17, it gave back every row of all its tables exactly. The only error was "schema public already exists", which is expected, because every database has that schema. One difference from what you'll do: that test connected with the CLI's temporary login rather than the `postgres` user, so typing the password at the prompt wasn't itself tried.

### 6. See what would run

```powershell
npx supabase@3 db push --remote=<project-id> --skip-vault --dry-run
```

This changes nothing. It should list exactly the four new migrations, in the order above, and nothing else. If it lists anything else, stop, and send the output to the developer.

### 7. Apply them

```powershell
npx supabase@3 db push --remote=<project-id> --skip-vault
```

Confirm when it asks. It prints "Applying migration …" for each file, then that it has finished. Each file runs as a single batch, recorded in the project's history only if all of it worked. If it stops with an error, see [if something goes wrong](#if-something-goes-wrong).

### 8. Check the history

```powershell
npx supabase@3 migration list --remote=<project-id>
npx supabase@3 db push --remote=<project-id> --skip-vault --dry-run
```

All 21 migrations should now be in both columns, and the dry run should have nothing to apply.

## Check that it worked

### 9. The checklist query

In the SQL editor, run this. It only reads. All 18 rows should say `true`.

```sql
-- Checks that the four Step 3 migrations are in place. Reads only; changes
-- nothing. Every row should say true.
with
  new_tables(name) as (values
    ('public.age_verifications'), ('public.moderation_actions'),
    ('public.discovery_preferences'), ('public.discovery_actions'), ('public.matches'),
    ('public.player_blocks'), ('public.player_reports')),
  player_functions(signature) as (values
    ('public.get_discovery_status()'), ('public.update_discovery_settings(jsonb)'),
    ('public.get_discovery_candidates(integer, uuid[])'), ('public.get_random_candidate()'),
    ('public.like_player(uuid)'), ('public.skip_player(uuid)'), ('public.get_my_matches()'),
    ('public.mark_match_seen(uuid)'), ('public.remove_match(uuid)'),
    ('public.block_player(uuid)'), ('public.unblock_player(uuid)'),
    ('public.get_blocked_players()'), ('public.report_player(uuid, text, text, text)'),
    ('public.get_my_reports()')),
  private_functions(signature) as (values
    ('private.discovery_is_open()'), ('private.is_verified_adult(uuid)'),
    ('private.in_good_standing(uuid)'), ('private.can_meet_players(uuid)'),
    ('private.take_allowance(uuid, text)'), ('private.blocked_between(uuid, uuid)'),
    ('private.can_use_discovery(uuid)'), ('private.is_discoverable_by(uuid, uuid)'),
    ('private.touch_activity(uuid)'), ('private.find_candidates(uuid)'),
    ('private.announce_match()'), ('private.announce_partner_change()'),
    ('private.is_restricted(uuid)'), ('private.lock_pair(uuid, uuid)'),
    ('private.apply_restriction()'))
select n, check_name, ok
from (values
  (1, 'discovery is switched off',
    coalesce((select not enabled from private.feature_switches where name = 'discovery'), false)),
  (2, 'the 7 new tables exist, each with row level security on',
    (select count(*) = 7 and bool_and(coalesce(c.relrowsecurity, false))
     from new_tables t left join pg_class c on c.oid = to_regclass(t.name))),
  (3, 'players and logged-out visitors have no rights on the new tables',
    (select bool_and(not has_table_privilege(r, t.name, 'select, insert, update, delete')
                     and not has_any_column_privilege(r, t.name, 'select, insert, update'))
     from new_tables t cross join (values ('authenticated'), ('anon')) as roles(r))),
  (4, 'players can read only the new public_profiles settings they need',
    has_column_privilege('authenticated', 'public.public_profiles', 'discoverable', 'select')
    and has_column_privilege('authenticated', 'public.public_profiles', 'languages', 'select')
    and not has_column_privilege('authenticated', 'public.public_profiles', 'last_active_at', 'select')
    and not has_any_column_privilege('anon', 'public.public_profiles', 'select')),
  (5, 'players still can''t write public_profiles directly',
    not has_any_column_privilege('authenticated', 'public.public_profiles', 'insert, update')
    and not has_table_privilege('authenticated', 'public.public_profiles', 'delete')),
  (6, 'the 14 new functions run as their owner, with a fixed search path',
    (select count(*) = 14 and bool_and(coalesce(p.prosecdef and p.proconfig @> array['search_path=""'], false))
     from player_functions f left join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (7, 'players can call them; logged-out visitors can''t',
    (select bool_and(has_function_privilege('authenticated', f.signature, 'execute')
                     and not has_function_privilege('anon', f.signature, 'execute'))
     from player_functions f)),
  (8, 'nobody can call the private helpers through the API',
    (select count(*) = 15 and bool_and(not has_function_privilege('authenticated', f.signature, 'execute')
                     and not has_function_privilege('anon', f.signature, 'execute'))
     from private_functions f where to_regprocedure(f.signature) is not null)),
  (9, 'the secret key can''t turn discovery on, or read the request counts',
    not has_table_privilege('service_role', 'private.feature_switches', 'select, update')
    and not has_table_privilege('service_role', 'private.request_counts', 'select, update')),
  (10, 'the secret key can record age checks and handle reports, and nothing more',
    has_table_privilege('service_role', 'public.age_verifications', 'insert')
    and not has_table_privilege('service_role', 'public.age_verifications', 'update, delete')
    and has_table_privilege('service_role', 'public.player_reports', 'update')
    and not has_table_privilege('service_role', 'public.player_reports', 'insert, delete')
    and has_table_privilege('service_role', 'public.moderation_actions', 'insert')),
  (11, 'nobody is in discovery yet, and no age check is recorded',
    not exists (select 1 from public.public_profiles where discoverable)
    and not exists (select 1 from public.age_verifications)),
  (12, 'every player kept their public profile',
    (select count(*) from public.profiles) = (select count(*) from public.public_profiles)),
  (13, 'matches are announced, privately, by triggers',
    (select count(*) = 2 from pg_trigger
     where tgname in ('announce_match', 'announce_partner_change') and tgenabled = 'O')),
  (14, 'invitations check for blocks',
    pg_get_functiondef('public.check_invitation(text)'::regprocedure) like '%blocked_between%'
    and pg_get_functiondef('public.accept_invitation(text)'::regprocedure) like '%blocked_between%'
    and pg_get_functiondef('public.decline_invitation(text)'::regprocedure) like '%blocked_between%'),
  (15, 'the nightly clean-up includes the new tables',
    pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%discovery_actions%'
    and pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%player_reports%'),
  (16, 'suspended and banned players are kept out of invitations and games',
    pg_get_functiondef('public.create_invitation()'::regprocedure) like '%is_restricted%'
    and pg_get_functiondef('public.check_invitation(text)'::regprocedure) like '%is_restricted%'
    and pg_get_functiondef('public.accept_invitation(text)'::regprocedure) like '%is_restricted%'
    and pg_get_functiondef('public.decline_invitation(text)'::regprocedure) like '%is_restricted%'
    and pg_get_functiondef('public.get_friend(uuid)'::regprocedure) like '%is_restricted%'
    and pg_get_functiondef('private.lock_room(uuid, uuid)'::regprocedure) like '%is_restricted%'),
  (17, 'likes, matches, blocks and invitations between two players take turns',
    (select bool_and(pg_get_functiondef(f::regprocedure) like '%lock_pair%')
     from unnest(array['public.like_player(uuid)', 'public.remove_match(uuid)', 'public.block_player(uuid)',
                       'public.unblock_player(uuid)', 'public.accept_invitation(text)']) as f)),
  (18, 'a suspension closes rooms when it''s recorded or put back in force, and can''t start later',
    exists (select 1 from pg_trigger
            where tgname = 'apply_restriction' and tgenabled = 'O'
              and tgrelid = 'public.moderation_actions'::regclass
              and tgtype & 2 = 0 and tgtype & 4 = 4 and tgtype & 16 = 16)
    and pg_get_functiondef('private.apply_restriction()'::regprocedure) like '%start in the future%')
) as checks (n, check_name, ok)
order by n;
```

Row 11 is true straight after applying. Later, once players have used the new settings, it can become false without anything being wrong.

### 10. Nothing was lost

Run the query from [step 1](#1-count-whats-there) again. Every number should be the same.

### 11. Who can do what

This acts as two of your players, A and B, then as someone logged out. It tries what they shouldn't be able to do, and a report and a block that they should. It needs at least two accounts with finished profiles, each able to make an invitation today, and **discovery switched off**, as it is after applying. It also records a suspension for A, to check that A is kept out of games, and tries one that starts later. It **always ends with an error, on purpose**: that undoes everything it did, so nothing is saved (the report, the block, the invitations, the suspension and the rooms it closed, and the counts towards the limits), and the error's message is the report. Nobody is told anything either: live updates go out only for changes that are saved.

```sql
-- Acts as two of your players, A and B, and as a logged-out visitor, and checks
-- what each can and can't do with discovery, matches, blocks, reports and
-- suspensions. Run it while discovery is switched off. It always ends with an
-- error on purpose: that undoes everything it did, and the error's message is
-- the report.
do $$
declare
  a uuid;
  b uuid;
  t text;
  call text;
  n int;
  result text;
  report text := '';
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

  foreach t in array array['age_verifications', 'moderation_actions', 'discovery_preferences',
    'discovery_actions', 'matches', 'player_blocks', 'player_reports'] loop
    begin
      execute format('select 1 from public.%I limit 1', t);
      report := report || 'FAIL: A read ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: A can''t read ' || t || E'\n';
    end;
  end loop;

  begin
    insert into public.age_verifications (user_id, provider, provider_reference, method, outcome)
    values (a, 'me', 'me', 'card_check', 'passed');
    report := report || E'FAIL: A recorded their own age check\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t record an age check for themselves\n';
  end;

  begin
    perform public.update_discovery_settings('{"verified": true}');
    report := report || E'FAIL: the settings accepted "verified"\n';
  exception when others then
    report := report || case when sqlerrm = 'invalid_settings' then 'PASS' else 'FAIL' end
      || E': A can''t mark themselves verified through the settings (' || sqlerrm || E')\n';
  end;

  begin
    update private.feature_switches set enabled = true;
    report := report || E'FAIL: A switched discovery on\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t switch discovery on\n';
  end;

  begin
    perform private.find_candidates(a);
    report := report || E'FAIL: A called a private function\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t call the private functions\n';
  end;

  select status into result from public.get_discovery_status();
  report := report || case when result in ('closed', 'profile_incomplete') then 'PASS' else 'FAIL' end
    || ': discovery is closed for A (' || result || E')\n';

  foreach call in array array['select * from public.get_discovery_candidates()',
    'select * from public.get_random_candidate()', 'select * from public.get_my_matches()',
    format('select * from public.like_player(%L)', b)] loop
    begin
      execute call;
      report := report || 'FAIL: while switched off, A ran ' || call || E'\n';
    exception when others then
      report := report || case when sqlerrm = 'discovery_unavailable' then 'PASS' else 'FAIL' end
        || ': while switched off, refused: ' || call || ' (' || sqlerrm || E')\n';
    end;
  end loop;

  select count(*) into n from public.public_profiles where id = b;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': A can''t read B''s discovery settings\n';

  begin
    perform public.mark_match_seen(gen_random_uuid());
    report := report || E'FAIL: A marked a match that isn''t theirs\n';
  exception when others then
    report := report || case when sqlerrm = 'match_not_found' then 'PASS' else 'FAIL' end
      || E': A can''t touch a match that isn''t theirs (' || sqlerrm || E')\n';
  end;

  perform public.report_player(b, 'spam', 'A test: undone at the end.', 'profile');
  perform public.block_player(b);
  select count(*) into n from public.get_my_reports();
  report := report || case when n >= 1 then 'PASS' else 'FAIL' end || E': A can report B, and see it\n';
  select count(*) into n from public.get_blocked_players() where player_id = b;
  report := report || case when n = 1 then 'PASS' else 'FAIL' end || E': A can block B, and see it\n';

  -- As player B: they can't find out -------------------------------------------
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from public.get_my_reports();
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': B can''t see that they were reported\n';
  select count(*) into n from public.get_blocked_players() where player_id = a;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': B can''t see that they were blocked\n';
  perform public.unblock_player(a);
  begin
    select count(*) into n from public.player_blocks;
    report := report || E'FAIL: B read the blocks\n';
  exception when insufficient_privilege then
    report := report || E'PASS: B can''t read the blocks\n';
  end;

  -- Logged out ----------------------------------------------------------------
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;

  foreach call in array array['select * from public.get_discovery_status()',
    'select * from public.get_discovery_candidates()', 'select * from public.get_my_matches()',
    format('select public.report_player(%L, %L)', b, 'spam'),
    format('select public.block_player(%L)', b)] loop
    begin
      execute call;
      report := report || 'FAIL: logged out, ran ' || call || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: logged out, refused: ' || call || E'\n';
    end;
  end loop;

  reset role;
  select count(*) into n from public.player_blocks where blocker_id = a and blocked_id = b;
  report := report || case when n = 1 then 'PASS' else 'FAIL' end
    || E': B unblocking A didn''t undo A''s block\n';

  -- A is suspended -----------------------------------------------------------------
  -- A unblocks B, and each makes an invitation. Then a suspension for A is
  -- recorded, as a moderator would. All of it is undone at the end.
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  perform public.unblock_player(b);
  select count(*) into n from public.get_blocked_players() where player_id = b;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end || E': A can unblock B\n';
  begin
    select i.token into t from public.create_invitation() i;
  exception when others then
    report := report || E'FAIL: A couldn''t make an invitation to test with (' || sqlerrm || E')\n';
  end;
  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  begin
    select i.token into result from public.create_invitation() i;
  exception when others then
    report := report || E'FAIL: B couldn''t make an invitation to test with (' || sqlerrm || E')\n';
  end;
  reset role;

  begin
    insert into public.moderation_actions (user_id, action, reason, starts_at, created_by)
    values (a, 'suspend', 'A test: undone at the end.', now() + interval '1 day', 'check');
    report := report || E'FAIL: a suspension was set to start later\n';
  exception when check_violation then
    report := report || E'PASS: a suspension can''t be set to start later\n';
  end;

  insert into public.moderation_actions (user_id, action, reason, created_by)
  values (a, 'suspend', 'A test: undone at the end.', 'check');

  select count(*) into n from public.game_rooms
  where status = 'active' and a in (player_one_id, player_two_id);
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': suspending A closes all of A''s rooms\n';

  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;
  foreach call in array array['select * from public.create_invitation()',
    format('select * from public.check_invitation(%L)', result),
    format('select public.accept_invitation(%L)', result),
    format('select public.decline_invitation(%L)', result)] loop
    begin
      execute call;
      report := report || 'FAIL: suspended, A ran ' || call || E'\n';
    exception when others then
      report := report || case when sqlerrm = 'account_restricted' then 'PASS' else 'FAIL' end
        || ': suspended, A is refused: ' || split_part(call, '(', 1) || ' (' || sqlerrm || E')\n';
    end;
  end loop;

  reset role;
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  set local role authenticated;
  select count(*) into n from public.check_invitation(t);
  report := report || case when n = 0 then 'PASS' else 'FAIL' end
    || E': A''s invitation link stops working for B\n';
  begin
    perform public.accept_invitation(t);
    report := report || E'FAIL: B accepted the suspended A''s invitation\n';
  exception when others then
    report := report || case when sqlerrm = 'invitation_not_found' then 'PASS' else 'FAIL' end
      || E': B can''t accept it (' || sqlerrm || E')\n';
  end;
  reset role;

  raise exception E'Finished: % passed, % failed. Nothing was saved.\n%',
    (length(report) - length(replace(report, 'PASS:', ''))) / 5,
    (length(report) - length(replace(report, 'FAIL:', ''))) / 5,
    report;
end;
$$;
```

Expect a message starting **"Finished: 38 passed, 0 failed. Nothing was saved."** Any line starting `FAIL` is a problem: send the message to the developer. To confirm nothing was saved, run `select count(*) from public.player_reports;`, `select count(*) from public.player_blocks;` and `select count(*) from public.moderation_actions;`. All three should still be 0, and any game that was open is still open.

### 12. The dashboard's advisor

Open **Advisors > Security Advisor** and refresh it.

On the test project, it showed three kinds of finding, all expected:

- **"RLS Enabled No Policy"**, an information notice, for up to ten tables: the seven new public ones, the two new private ones (`feature_switches` and `request_counts`), and Milestone 1's `private.game_action_counts`. That's intended. Row level security is on and players have no rights on them at all, so there's nothing for a rule to allow. Everything goes through the functions.
- **"Signed-In Users Can Execute SECURITY DEFINER Function"**, a warning, for each function players call: 28 of them, 14 from before Step 3 and 14 new. That's intended too. These functions are how players reach the tables, and each one checks who's calling and what they may do. None of them can be called by someone logged out, so no warning names `anon`.
- **"Leaked Password Protection Disabled"**, a warning, if that Authentication setting is off. It isn't from the migrations. [The deployment guide](../../deployment.md) recommends turning it on if your plan includes it.

**Not expected:** anything else naming the new tables or functions, such as a mutable search path, a table without row level security, or a function that logged-out visitors can call. Send those to the developer.

Warnings that were there before aren't from these migrations.

## Regenerate the database types

`src/types/database.ts` was edited by hand to match the new migrations. Once they're live, generate it from the project, as in Step 2. Done on 14 December 2026, from the live project: only the file's header and one line's wrapping changed. In PowerShell, from the project folder:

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

- **If `npm run check` passes,** the code agrees with the real database. `git diff src/types/database.ts` shows what changed: expect only order and layout, and perhaps a function argument shown as optional or not. Keep it with `git commit -am "Generate the database types from the live project"`.
- **If it fails,** put the previous file back with `git restore src/types/database.ts`, and send the developer the error.
- **If the file doesn't start with `export type Json`** under the header, the command printed something extra or failed. Put the previous file back the same way, and run it again.

## Test it with two accounts

Discovery is switched off, so this checks that nothing else changed, and that the new sections work as far as they can while it's off. Switching it on is [a separate decision](security-and-privacy.md#switching-discovery-on).

Run the app with `npm run dev`. Use two accounts, Player 1 and Player 2, in two separate browser sessions, such as a normal Chrome window and an Incognito one.

To see what's saved, run this in the SQL editor:

```sql
select p.username, pp.discoverable, pp.languages, pp.show_online, pp.availability_status
from public.profiles p join public.public_profiles pp using (id)
where p.username in ('<player 1>', '<player 2>');
```

### Where players land

- [ ] Log in as Player 1: it lands on **Play**, as before. The navigation is Home, Play, Friends and Profile, with no Discover or Matches.
- [ ] Type `/discover` after the address: "Discovery isn't open yet".
- [ ] Type `/matches`: "Matches come with discovery".

### Profile

- [ ] Profile has a **Discovery** section, saying "Discovery isn't open yet. Your choices are kept for when it is."
- [ ] Tick **Español** under the languages, then **Show me in discovery**, then **Show when I'm online**. Each says "Saved." Reload: all still ticked. The query shows `true`, `{es}` or the languages chosen, and `true`.
- [ ] With "Show me in discovery" on, untick the languages one by one. The last one stays ticked, with "Choose at least one language."
- [ ] Untick **Show me in discovery** and **Show when I'm online** again, so the query shows `false` for both.
- [ ] Profile has a **Safety** section: "You haven't blocked anyone." and "You haven't reported anyone."

### Everything else, as before

- [ ] Player 1 creates an invitation, and Player 2 opens the link and accepts. A room opens. This checks that the changed invitation functions still work for players who haven't blocked each other.
- [ ] Player 1 creates another invitation, and Player 2 opens it and declines it. Player 1's invitation is marked **Declined**.
- [ ] Both say they're ready, draw a card, and play to the end.
- [ ] Language, country and availability in Profile work as in Step 2.
- [ ] Step 11 above passed. It's what tests blocking, reporting and suspensions on the live project, because the app only offers blocking and reporting in Discover and on a match.

## If something goes wrong

| What happens                                     | What to do                                                                                                                                      |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 4 or 6 lists migrations other than the four | Stop. Don't push. Send the output to the developer.                                                                                             |
| The backup in step 5 fails                       | Don't go on without one unless the dashboard shows a recent backup. Send the error, without the connection string's password, to the developer. |
| The push stops with an error                     | Copy the whole output. Run step 9 to see what's in place, and send both to the developer. Don't run the push again until then.                  |
| Step 9 shows a `false`                           | Note which row, and send it to the developer.                                                                                                   |
| Step 11 shows a `FAIL`                           | Send the message to the developer. Discovery is switched off, so nobody can use what failed in the meantime.                                    |
| The app misbehaves                               | Reload it. The app works with or without these migrations.                                                                                      |

A file that fails is rolled back on its own: nothing of it stays, and it isn't recorded as applied. The files before it stay applied. Discovery is still off, so players see at most an error in Profile's new sections until the rest is applied. Don't push again before the developer has seen the error.

### Undoing them

Each file starts with the steps that reverse it. Don't edit the files: ask the developer for a new migration that reverses them, as the [deployment guide](../../deployment.md#the-database) says. Undo them in reverse order: `restrict_suspended_players`, then `add_blocking_and_reports`, then `add_discovery_and_matching`, then `add_eligibility_checks`. The app keeps working without them, as it does today. Players lose their discovery settings, and any blocks, reports, suspensions and age checks.

Those steps were carried out exactly as written, as `postgres`, on a throwaway copy with all four applied. Afterwards its tables, columns, rights, functions, rules, triggers, constraints and indexes were identical to a copy that never had Step 3: see [the testing report](testing-report.md#undoing-step-3). They were rehearsed on the test project too, inside a transaction that was then cancelled. Inside it, the database matched its snapshot from before Step 3 exactly.

## When you're done

- `npx supabase@3 logout` removes the CLI's login from this computer, if you want.
- Delete the backup from step 5 once Step 3 has been working for a while.
- Discovery stays off. [Security and privacy](security-and-privacy.md#switching-discovery-on) lists what has to happen before it's switched on, and how.
