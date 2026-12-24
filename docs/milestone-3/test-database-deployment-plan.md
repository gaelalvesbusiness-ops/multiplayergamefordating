# Milestone 3 on the test project: the deployment plan

Written on 23 December 2026, in Step 6. **Carried out on the test project the same day**, with the project owner's approval: see [What was done on 23 December 2026](#what-was-done-on-23-december-2026) below, and [test-project-report.md](test-project-report.md) for the tests. The live project wasn't touched.

It is for the project owner, or whoever applies the migrations, on the **test** project only (`multifulgame-test`, us-east-2). The live project is not part of this plan.

## Contents

- [What was done on 23 December 2026](#what-was-done-on-23-december-2026)
- [Where the test project stands](#where-the-test-project-stands)
- [What gets applied](#what-gets-applied)
- [Ordinary and sensitive features](#ordinary-and-sensitive-features)
- [Before you start](#before-you-start)
- [1. Check the remote history](#1-check-the-remote-history)
- [2. Back up](#2-back-up)
- [3. Check that the backup restores](#3-check-that-the-backup-restores)
- [4. Apply the migrations](#4-apply-the-migrations)
- [5. Validate](#5-validate)
- [6. Turn the switches on, in order](#6-turn-the-switches-on-in-order)
- [7. Test with made-up accounts](#7-test-with-made-up-accounts)
- [8. Roll back](#8-roll-back)
- [9. Back up again](#9-back-up-again)
- [What the testers see at each stage](#what-the-testers-see-at-each-stage)

## What was done on 23 December 2026

Carried out on the test project (`ciagvzclbkjyucjjtzco`, `multifulgame-test`, us-east-2), from this computer. Times are UTC.

| Step                    | When          | Result                                                                                                                                                                                                                                                                                                                                                          |
| ----------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Identity                | Before each   | Before every change: the project's ID, name, region and state, and that the app's settings and the test.3 build use the test project and not live                                                                                                                                                                                                               |
| 1. History              | By 04:12      | **As expected.** 35 migrations recorded, up to `20261220120000`, each one's recorded SQL identical to this folder's file; 36 to 42 only in this folder                                                                                                                                                                                                          |
| 2. Back up              | 04:13 – 04:18 | `C:\Users\root\Documents\multifulgame-backups\test-2026-12-23-before-36-42\`: see [the backups](#the-backups) below                                                                                                                                                                                                                                             |
| 3. Check the restore    | 04:18 – 04:31 | **Pass.** Restored into a throwaway PostgreSQL 17.12 on this computer: 38 of 38 tables with the same row counts, 1,009 of 1,009 objects identical, the 3 sign-up triggers, the 3 live-update policies, the 2 clean-up jobs. The throwaway copy was then deleted                                                                                                 |
| 4. Apply the migrations | 04:32         | `db push --remote=ciagvzclbkjyucjjtzco --skip-vault`: exactly the seven, in order, **no error**, in about 6 seconds                                                                                                                                                                                                                                             |
| 5. Validate             | 04:32 – 04:35 | **Pass.** 42 of 42 recorded, each identical to its file, and nothing pending; **16 of 16 checks**; the security checks all 0; the schema identical to a local database with the same 42 migrations (apart from Supabase's own grants, below); no row lost, and existing rows changed only as migration 36 intends (the 8 gestures off, one theme's description) |
| 6. Switches             | 04:36         | The four ordinary switches on. The sensitive ones as they were: see [the switches](#the-switches-now) below                                                                                                                                                                                                                                                     |
| 7. Test                 | 04:43 – 06:15 | Two browsers at once, logged in to the real test project, with its real logins and live updates: [test-project-report.md](test-project-report.md)                                                                                                                                                                                                               |
| 8. Roll back            | –             | Not needed                                                                                                                                                                                                                                                                                                                                                      |
| 9. Back up again        | 06:18 – 06:20 | `C:\Users\root\Documents\multifulgame-backups\test-2026-12-23-after-36-42\`, then its restore check: **Pass**, 60 of 60 tables, 1,798 of 1,798 objects, the 3 sign-up triggers, the 5 live-update policies, the 6 clean-up jobs                                                                                                                                 |

**How it differed from the plan below:**

- **No `link`, and no password.** The folder stays linked to the live project, so every command named the test project in full (`--remote=ciagvzclbkjyucjjtzco`). The database was reached with the short-lived login the Supabase tool makes itself (`supabase db dump --dry-run` prints it), kept in memory only: no password was typed, saved or shown.
- **A guard.** Every command went through a small script that refused the live project's ID, a bare `--remote`, `link`, `reset`, `migration repair` and anything not on a short list of commands, checked the project's identity before every change, and logged each change. It is outside the repository, in `C:\Users\root\Documents\multifulgame-test-ops\`.
- **A fuller backup** than step 2's: besides the app's `public` and `private` schemas, the accounts (`auth.users`, `auth.identities`), the migration history and the clean-up jobs, with the tables' and live-update policies' definitions. And **a fuller restore check** than step 3's: with stand-ins for Supabase's roles and schemas, so the restore had no errors at all, and compared object by object.
- **The PostgreSQL 17.12 tools** were in `C:\Users\root\Documents\pgsql-tools-17\pgsql\bin`, not `C:\pgsql-tools`.

### The backups

Both are outside the project folder, readable only by this computer's administrators, and hold the test accounts' data: never share or upload them. Each folder has a `RECOVERY.md` (what is in it, and how to restore it: the restoring steps change the test project, so they need approval) and a `SHA256SUMS.txt` with every file's checksum.

| Backup                                              | Taken                                                                          | Checksum of `app-public-private.dump`                              | Checksum of `SHA256SUMS.txt`                                       |
| --------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| `multifulgame-backups\test-2026-12-23-before-36-42` | 04:13 – 04:18, before the migrations: 35 of them                               | `85c477d481de95380cc837dfcd3e383f6352da920708f2f497c4e8421398e3a5` | `2b274f2aaadf1acc86eb18c1468921f61431286a17c0d4b7c764d31b6b9492d3` |
| `multifulgame-backups\test-2026-12-23-after-36-42`  | 06:18 – 06:20, after the migrations, the switches and the tests: 42 migrations | `7531790ade0f9116caca0d1d0f4282b62ad7d597c844a59b5a18202d25651929` | `3d93644df733a6437e87a17e8e78b3f2f3aee0f63393e5673e234faf00a2b710` |

They leave out what can't be restored from a dump or isn't the app's: logged-in sessions, Supabase's other login tables, the storage (empty), Realtime's own tables, the vault, the project's settings and functions.

### The history now

All **42** migrations recorded on the test project, up to `20261228120000_harden_view_once_photos.sql`. The seven added on 23 December 2026 at 04:32 UTC: `20261222120000_replace_gestures_with_flirting`, `20261223120000_add_quiz`, `20261224120000_add_truth_or_dare`, `20261225120000_add_couples_mode`, `20261226120000_let_matches_join_couples_mode`, `20261227120000_add_view_once_photos`, `20261228120000_harden_view_once_photos`.

**The next migration's number must come after `20261228120000`.** The seven are dated 22 to 28 December, ahead of the day they were applied. One made with `supabase migration new` before 28 December 2026 at 12:00 UTC would get an earlier number, sort before them, and `db push` would refuse it as out of order.

### The switches now

| Switch              | Before 23 December | Now     | Group                                                                                                         |
| ------------------- | ------------------ | ------- | ------------------------------------------------------------------------------------------------------------- |
| `discovery`         | on                 | on      | From before                                                                                                   |
| `tic_tac_toe`       | on                 | on      | From before                                                                                                   |
| `ai_companion`      | on                 | on      | From before. The free, built-in companion                                                                     |
| `ai_provider`       | off                | **off** | Paid AI: never on this project                                                                                |
| `adult_area`        | **on**             | **on**  | Sensitive. **It was already on before 23 December**, and wasn't changed: turning it off needs the owner's say |
| `quiz`              | –                  | **on**  | Ordinary, turned on 23 December                                                                               |
| `truth_or_dare`     | –                  | **on**  | Ordinary, turned on 23 December                                                                               |
| `couples_mode`      | –                  | **on**  | Ordinary, turned on 23 December                                                                               |
| `couple_activities` | –                  | **on**  | Ordinary, turned on 23 December                                                                               |
| `view_once_photos`  | –                  | **off** | Sensitive                                                                                                     |
| `private_camera`    | –                  | **off** | Sensitive                                                                                                     |

The couples challenges' `intimate` pack stays off (`is_active` false).

**Supabase's own grants.** The schema matches a local database with the same 42 migrations except for grants Supabase gives its `service_role` (the secret key) on every table in `public`: 113 of them, on 28 tables. They aren't in any migration, existed before on the older tables, and give players nothing. The private tables, and the photos' pictures, stay out of reach of the secret key too.

## Where the test project stands

_This was the state before 23 December's deployment. Now: all 42 migrations, as above._

Checked on 23 December 2026 with **read-only, logged-out requests** to the test project's API. They asked only whether certain functions exist, and changed nothing.

| What                                                 | Result                                                                                                                  |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| The project                                          | Online, answering                                                                                                       |
| Friends (`20261219120000_add_friends`)               | **Present**: `get_my_friends` exists                                                                                    |
| 48-hour match requests (`20261220120000`)            | Applied, according to the records of 17 December. Can't be checked without logging in                                   |
| Flirting (`20261222120000`)                          | **Not applied**, according to the records. Can't be checked without logging in                                          |
| The quiz, Verdade ou Desafio, Modo Casal, the photos | **Absent**: `get_my_quizzes`, `get_my_truth_or_dare_games`, `get_my_couples` and `send_truth_or_dare_photo` don't exist |

So the test project should have the first **35** migrations, up to `20261220120000_let_match_invitations_wait_two_days.sql`. Step 1 below confirms it.

What this means for the test.3 apps until the migrations are applied:

- **Flirting fails.** The app's flirts are new message ids, and the old database refuses them: "Not sent. That message isn't available. Choose another." This was tried on a local copy of the database at 35 migrations (see [test-report.md](test-report.md#the-new-app-on-the-old-database)).
- **Entre Nós, Verdade ou Desafio and Modo Casal** say they aren't available yet.
- **Everything from before Milestone 3** works as it does now: registration, profiles, Discover, matches, conversations, the card game, Tic-tac-toe, Friends, the 18+ area, as far as their switches are on.

## What gets applied

Seven migrations, in this order. Each runs as one transaction: all of it, or none of it. None changes or deletes existing rows, except where noted.

| #   | Migration                                           | What it does                                                                                                                                                        | Needs                                        |
| --- | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| 36  | `20261222120000_replace_gestures_with_flirting.sql` | Adds the 10 flirts, switches the 8 friendly gestures off (they stay in old histories), renames one 18+ theme's description                                          | Migrations 1 to 35                           |
| 37  | `20261223120000_add_quiz.sql`                       | Entre Nós: 100 questions in 10 categories, quizzes, answers, insights; switch `quiz`, off                                                                           | Friends (34) and Milestone 2 Step 6 (28, 29) |
| 38  | `20261224120000_add_truth_or_dare.sql`              | Verdade ou Desafio: the wheel, 4 levels, 116 prompts, games and turns; switch `truth_or_dare`, off                                                                  | 37                                           |
| 39  | `20261225120000_add_couples_mode.sql`               | Modo Casal: couples, consents, the dashboard, the couples challenges (48 activities; the `intimate` pack off); switches `couples_mode` and `couple_activities`, off | 38                                           |
| 40  | `20261226120000_let_matches_join_couples_mode.sql`  | Matches can invite each other to Modo Casal; removing the match ends the couple                                                                                     | 39                                           |
| 41  | `20261227120000_add_view_once_photos.sql`           | View-once photos on the wheel; pictures kept in a private table; switch `view_once_photos`, off                                                                     | 40                                           |
| 42  | `20261228120000_harden_view_once_photos.sql`        | The camera's own switch `private_camera`, off; `no-store` on the picture's answer                                                                                   | 41                                           |

`supabase db push` applies everything pending, so all seven go together. That is safe for 41 and 42: with their switches off, no photo can be agreed to, sent or opened, nothing is on any wheel, and their tables stay empty. The separation between ordinary and sensitive features is kept by the switches.

## Ordinary and sensitive features

| Group                     | Switches                                                                                                   | On the test project                                                                                                                                                  |
| ------------------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ordinary**              | `quiz`, `truth_or_dare`, `couples_mode`, `couple_activities`                                               | Can be turned on after the validation, for the testers                                                                                                               |
| **Sensitive**             | `adult_area` (the 18+ area, and with it levels 3 and 4 of the wheel), `view_once_photos`, `private_camera` | **Only for a supervised session with made-up accounts**, then off again. Anyone who installs a TEST app can register on the test project, so these are never left on |
| **Never on this project** | the `intimate` pack of couples challenges (`is_active` stays false), `ai_provider`, any paid service       | Stays as it is. The intimate pack isn't in the Android or iOS builds at all                                                                                          |

The live project keeps every switch as it is. Nothing in this plan touches it.

## Before you start

- **Approval** to change the test project.
- **The Supabase command-line tool**, used as before with `npx supabase@3`, logged in (`npx supabase@3 login`).
- **The test project's ID** (Project Settings > General) and its **database password**. Don't paste the password into a file or a chat.
- **`pg_dump` and `pg_restore` version 17**: the Windows x86-64 zip from EnterpriseDB's [PostgreSQL binaries page](https://www.enterprisedb.com/download-postgresql-binaries), extracted to `C:\pgsql-tools`, so that `C:\pgsql-tools\pgsql\bin\pg_dump.exe` exists. Nothing is installed. (It was used this way in Milestone 2 and has since been removed from this computer.)
- **A quiet moment**: tell the testers not to use the TEST apps for about half an hour.
- **About 30 minutes**, plus the testing.

Everything is typed in PowerShell, in the project folder.

## 1. Check the remote history

```powershell
npx supabase@3 migration list --remote=<test-project-id>
```

**Don't run `link`, and never use `--remote` without the test project's ID.** This folder is linked to the **live** project (`supabase/.temp/linked-project.json`), and a bare `--remote` means the linked project. Always write `--remote=<test-project-id>` in full. (An earlier version of this plan said to `link` the folder to the test project first; that step was dropped on 23 December 2026, when the plan was carried out without it.)

**Expect:**

- every migration up to `20261220120000` in both columns: 35 of them;
- the seven in [What gets applied](#what-gets-applied) only in this folder's column.

**If anything else is in only one column, stop.** Don't use `--include-all`, and don't repair the history. Send the output to the developer.

Then note how many rows the main tables hold, to compare with the restore in step 3. In the SQL editor of the test project, run this. It only reads.

```sql
-- Row counts before the backup. Reads only.
select 'profiles' as table_name, count(*) from public.profiles
union all select 'public_profiles', count(*) from public.public_profiles
union all select 'matches', count(*) from public.matches
union all select 'interactions', count(*) from public.interactions
union all select 'interaction_messages', count(*) from public.interaction_messages
union all select 'friendships', count(*) from public.friendships
union all select 'age_verifications', count(*) from public.age_verifications
union all select 'player_reports', count(*) from public.player_reports
union all select 'feature_switches', count(*) from private.feature_switches
order by 1;
```

Also note which switches are on, so you can put them back if needed:

```sql
select name, enabled from private.feature_switches order by name;
```

## 2. Back up

The test project is on the free plan, which has no backups to restore from, so this is a dump with `pg_dump`. The CLI's `supabase db dump` needs Docker, which this computer doesn't have.

1. In the SQL editor, run `show server_version;`. It should start with `17`.
2. In the dashboard, click **Connect** and copy the **Session pooler** connection string. Take out `:[YOUR-PASSWORD]`, so it looks like `postgresql://postgres.<project-id>@aws-<n>-<region>.pooler.supabase.com:5432/postgres`. Copy it; don't type it.
3. Run this, with that string. It asks for the password once, so it never ends up in a file or the command history.

```powershell
$folder = "$HOME\Documents\multifulgame-backups"
New-Item -ItemType Directory -Force $folder | Out-Null
$before = Join-Path $folder "test-before-milestone-3-$(Get-Date -Format yyyy-MM-dd-HHmm).dump"
& C:\pgsql-tools\pgsql\bin\pg_dump.exe --format=custom --schema=public --schema=private --file=$before "<session pooler connection string, without the password>"
& C:\pgsql-tools\pgsql\bin\pg_restore.exe --list $before | Select-String "TABLE DATA public profiles"
```

The last line should print one line ending in `TABLE DATA public profiles postgres`.

The dump holds the app's own tables, functions and rules (the `public` and `private` schemas). Accounts and logins stay with Supabase; the migrations don't touch them. **The dump holds the test accounts' data**: it stays outside the project folder, is never shared or uploaded, and is deleted 30 days after the migrations have been working.

## 3. Check that the backup restores

A backup that has never been restored isn't known to work. This restores it into a throwaway PostgreSQL on this computer, from the same zip, and compares the rows. Nothing touches the test project.

```powershell
$bin = 'C:\pgsql-tools\pgsql\bin'
$scratch = "$env:TEMP\milestone-3-restore-check"
Remove-Item -Recurse -Force $scratch -ErrorAction SilentlyContinue
& "$bin\initdb.exe" -D "$scratch\data" -U postgres -A trust --encoding=UTF8 | Out-Null
& "$bin\pg_ctl.exe" -D "$scratch\data" -o "-p 54398 -c listen_addresses=127.0.0.1" -l "$scratch\server.log" -w start
& "$bin\createdb.exe" -h 127.0.0.1 -p 54398 -U postgres restored
& "$bin\pg_restore.exe" -h 127.0.0.1 -p 54398 -U postgres -d restored --no-owner --no-privileges $before 2> "$scratch\restore-errors.txt"
& "$bin\psql.exe" -h 127.0.0.1 -p 54398 -U postgres -d restored -c "select 'profiles', count(*) from public.profiles union all select 'matches', count(*) from public.matches union all select 'interactions', count(*) from public.interactions union all select 'friendships', count(*) from public.friendships union all select 'feature_switches', count(*) from private.feature_switches"
& "$bin\pg_ctl.exe" -D "$scratch\data" -m fast -w stop
```

**Expect** the same counts as in step 1. `restore-errors.txt` will list errors about things that exist only on Supabase: the roles `anon`, `authenticated` and `service_role`, the `auth` schema (foreign keys to `auth.users`), `cron`, `realtime` and `extensions`, and "schema public already exists". Those are expected. **Any error about table data** (`COPY` failing) means the backup isn't good: stop, and keep the test project as it is.

Then delete `$scratch`: it holds a copy of the test accounts' data.

## 4. Apply the migrations

```powershell
npx supabase@3 db push --remote=<test-project-id> --skip-vault --dry-run
```

This changes nothing. It must list **exactly the seven migrations**, in the order in [What gets applied](#what-gets-applied). If it lists anything else, stop.

```powershell
npx supabase@3 db push --remote=<test-project-id> --skip-vault
```

Confirm when it asks. It prints "Applying migration …" seven times. If one fails, it and everything after it is not applied, and nothing of the failed one is left behind: send the output to the developer, and keep the project as it is. The earlier ones stay applied, with their switches off, which is harmless.

## 5. Validate

**The history:**

```powershell
npx supabase@3 migration list --remote=<test-project-id>
npx supabase@3 db push --remote=<test-project-id> --skip-vault --dry-run
```

All 42 migrations in both columns; the dry run has nothing to apply.

**The checklist query**, in the SQL editor. It only reads. **All 16 rows should say `true`**. It was tried on a local copy of the database with all 42 migrations (16 true with the switches off; row 1 false with them on, as intended).

```sql
-- Checks that Milestone 3's seven migrations (20261222120000 to 20261228120000) are in place, and
-- that every new switch is still off. Reads only; changes nothing. Every row should say true.
with
  new_public_tables(name) as (values
    ('public.quiz_categories'), ('public.quiz_questions'), ('public.quiz_sessions'),
    ('public.quiz_answers'), ('public.truth_or_dare_segments'), ('public.truth_or_dare_prompts'),
    ('public.truth_or_dare_games'), ('public.truth_or_dare_turns'),
    ('public.couple_activity_packs'), ('public.couple_activities'), ('public.couples'),
    ('public.couple_members'), ('public.couple_consents'), ('public.couple_sessions'),
    ('public.couple_session_cards'), ('public.view_once_photo_consents'),
    ('public.view_once_photos')),
  new_private_tables(name) as (values
    ('private.quiz_settings'), ('private.truth_or_dare_settings'), ('private.couple_settings'),
    ('private.photo_settings'), ('private.view_once_photo_images')),
  player_functions(name) as (values
    ('accept_quiz'), ('close_quiz'), ('get_my_quizzes'), ('get_quiz_answers'),
    ('get_quiz_partners'), ('invite_to_quiz'), ('mark_quiz_read'), ('submit_quiz_answer'),
    ('accept_truth_or_dare'), ('answer_truth_or_dare_raise'),
    ('choose_truth_or_dare_for_partner'), ('close_truth_or_dare'),
    ('get_my_truth_or_dare_games'), ('get_truth_or_dare_partners'),
    ('get_truth_or_dare_turns'), ('invite_to_truth_or_dare'), ('resolve_truth_or_dare_turn'),
    ('set_truth_or_dare_level'), ('spin_truth_or_dare'),
    ('answer_couple_invitation'), ('answer_couple_link'), ('cancel_couple_invitation'),
    ('check_couple_link'), ('create_couple_link'), ('draw_couple_activity'),
    ('end_couple_session'), ('get_couple_history'), ('get_couple_insights'),
    ('get_couple_sessions'), ('get_my_couples'), ('get_truth_or_dare_couple'),
    ('invite_couple_partner'), ('join_couple_activities'), ('join_couple_session'),
    ('join_couples_mode'), ('leave_couple_activities'), ('leave_couples_mode'),
    ('open_couple_room'), ('remove_couple_partner'), ('resolve_couple_activity'),
    ('set_couple_focuses'), ('set_truth_or_dare_together'), ('start_couple_session'),
    ('close_truth_or_dare_photo'), ('get_truth_or_dare_photo_consent'),
    ('get_truth_or_dare_photos'), ('open_truth_or_dare_photo'), ('report_truth_or_dare_photo'),
    ('send_truth_or_dare_photo'), ('set_truth_or_dare_photos'), ('get_feature_availability')),
  player_function_oids as (
    select f.name, p.oid, p.prosecdef, p.proconfig
    from player_functions f
    left join pg_proc p on p.proname = f.name and p.pronamespace = 'public'::regnamespace),
  new_switches(name) as (values
    ('quiz'), ('truth_or_dare'), ('couples_mode'), ('couple_activities'),
    ('view_once_photos'), ('private_camera'))
select n, check_name, ok
from (values
  (1, 'the 6 new switches exist, and every one is off',
    (select count(*) = 6 and bool_and(not s.enabled)
     from new_switches w join private.feature_switches s on s.name = w.name)),
  (2, 'the 17 new public tables exist, each with row level security on',
    (select count(*) = 17 and bool_and(coalesce(c.relrowsecurity, false))
     from new_public_tables t left join pg_class c on c.oid = to_regclass(t.name))),
  (3, 'players can''t write any new table directly; logged-out visitors can''t read them',
    (select bool_and(not has_table_privilege('authenticated', t.name, 'insert, update, delete')
                     and not has_table_privilege('anon', t.name, 'select, insert, update, delete'))
     from new_public_tables t)),
  (4, 'the 5 new private tables exist, and no API role can touch them',
    (select count(*) = 5 and bool_and(c.oid is not null
        and not has_table_privilege('anon', t.name, 'select, insert, update, delete')
        and not has_table_privilege('authenticated', t.name, 'select, insert, update, delete'))
     from new_private_tables t left join pg_class c on c.oid = to_regclass(t.name))),
  (5, 'the pictures can''t be read even with the secret key (service_role)',
    not has_table_privilege('service_role', 'private.view_once_photo_images', 'select')),
  (6, 'the 51 player functions exist, run as their owner, with a fixed search path',
    (select count(distinct name) = 51 and bool_and(coalesce(prosecdef and proconfig @> array['search_path=""'], false))
     from player_function_oids)),
  (7, 'players can call them; logged-out visitors can''t',
    (select bool_and(has_function_privilege('authenticated', oid, 'execute')
                     and not has_function_privilege('anon', oid, 'execute'))
     from player_function_oids)),
  (8, 'flirting: the 10 flirts are on, the 8 friendly gestures off',
    (select count(*) filter (where is_active) = 10 and count(*) filter (where not is_active) = 8
     from public.predefined_messages where category = 'gestures')),
  (9, 'match requests and flirts wait 48 hours',
    private.interaction_lifetime('conversation') = interval '48 hours'
    and private.interaction_lifetime('social') = interval '48 hours'),
  (10, 'the quiz has its 100 questions, 10 in each of 10 categories',
    (select count(*) = 100 and count(distinct category_id) = 10 from public.quiz_questions)),
  (11, 'Verdade ou Desafio has its 7 segments and 116 prompts',
    (select count(*) = 7 from public.truth_or_dare_segments)
    and (select count(*) = 116 from public.truth_or_dare_prompts)),
  (12, 'couples challenges: 48 activities; the intimate pack is off',
    (select count(*) = 48 from public.couple_activities)
    and coalesce((select not is_active from public.couple_activity_packs where id = 'intimate'), false)),
  (13, 'Modo Casal: one couple at a time per player (unique membership)',
    exists (select 1 from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any (i.indkey)
            where i.indrelid = 'public.couple_members'::regclass and i.indisunique and a.attname = 'player_id'
              and i.indnatts = 1)),
  (14, 'matches can be invited to Modo Casal',
    exists (select 1 from pg_constraint where conrelid = 'public.couples'::regclass
            and pg_get_constraintdef(oid) like '%match%')),
  (15, 'photo limits: 1 MB, 2048 px, 20 a day, 24 hours unopened, 10-minute report window',
    (select max_bytes = 1048576 and max_side = 2048 and photos_per_day = 20 and unopened_hours = 24
            and report_window_minutes = 10 from private.photo_settings)),
  (16, 'the four new clean-ups are scheduled',
    (select count(*) = 4 from cron.job where jobname in
       ('delete-old-quizzes', 'delete-old-truth-or-dare', 'delete-old-couples', 'delete-old-photos')))
) as checks(n, check_name, ok)
order by n;
```

The same query is kept, with a script that runs it on the local copy, in `C:\Users\root\Documents\multifulgame-local-backend\checks\`.

**Also:**

- Run the step 1 row counts again: the same numbers, except `feature_switches`, which has six more rows.
- In the dashboard, open **Advisors > Security advisor**, and check it lists nothing new about the new tables or functions.
- Open the TEST app, or the TEST web page, and log in with a test account: everything that worked before still works, and a flirt can be sent to a match.

## 6. Turn the switches on, in order

One at a time, in the SQL editor, each followed by a look in the app. Each switch takes effect at once for everyone on the test project; the apps notice within a minute, or at once on reopening the screen.

**Ordinary features**, for the testers:

```sql
update private.feature_switches set enabled = true, updated_at = now() where name = 'quiz';
update private.feature_switches set enabled = true, updated_at = now() where name = 'truth_or_dare';
update private.feature_switches set enabled = true, updated_at = now() where name = 'couples_mode';
update private.feature_switches set enabled = true, updated_at = now() where name = 'couple_activities';
```

The order matters a little: Verdade ou Desafio offers the couples' challenge segment only inside Modo Casal, and the couples challenges need Modo Casal. `discovery`, `tic_tac_toe` and `adult_area` keep whatever state step 1 recorded.

**Sensitive features**, only for a supervised session with made-up accounts:

```sql
-- At the start of the session: the 18+ area if it isn't on, then the photos, then the camera.
update private.feature_switches set enabled = true, updated_at = now() where name = 'adult_area';
update private.feature_switches set enabled = true, updated_at = now() where name = 'view_once_photos';
update private.feature_switches set enabled = true, updated_at = now() where name = 'private_camera';

-- At the end of the session, the other way round.
update private.feature_switches set enabled = false, updated_at = now() where name = 'private_camera';
update private.feature_switches set enabled = false, updated_at = now() where name = 'view_once_photos';
-- adult_area: back to the state step 1 recorded.
```

Turning photos off removes nothing at once: waiting photos can no longer be opened, and the clean-up deletes their pictures within five minutes, as for an expired photo.

**Never** here: `update public.couple_activity_packs set is_active = true` (the intimate pack), `ai_provider`, or anything that needs a paid provider.

## 7. Test with made-up accounts

- Use made-up addresses on a domain nobody owns, such as `@example.com`, and passwords that are used nowhere else. **Don't put passwords in this document, in the test guide or in a chat.**
- The 18+ area and the photos need verified adults. On the test project, the owner records a test account's age check in the SQL editor, as for the earlier test accounts. Never for a real person's account.
- The scenarios are those of the end-to-end tests that already passed on a local copy (see [test-report.md](test-report.md)): Journeys A to F. For the client, the same in plain words: [client-testing-guide-pt-BR.md](client-testing-guide-pt-BR.md).
- Photos only with pictures that show nothing personal: a wall, a cup, a test pattern. Never a face, a document or anything intimate.
- After the session, turn the sensitive switches off (step 6).

## 8. Roll back

From the lightest to the heaviest. Use the lightest that is enough.

1. **Turn the switches off.** Instant, nothing deleted. The features say they aren't available, and everything from before Milestone 3 works as before. This is the answer to almost any problem found in testing.

   ```sql
   update private.feature_switches set enabled = false, updated_at = now()
   where name in ('quiz', 'truth_or_dare', 'couples_mode', 'couple_activities', 'view_once_photos', 'private_camera');
   ```

2. **Undo a migration.** Each migration's header says how to undo it. Undo them in reverse order, 42 back to 36, and only as far as needed. Undoing deletes that feature's tables and everything played in them. Flirting (36) can be switched back, but its flirts can't be deleted once sent: histories refer to them. Then mark them reverted in the history: `npx supabase@3 migration repair --status reverted <version> --remote=<test-project-id>` (never without the ID: this folder is linked to the live project). This deletes data and rewrites the history: ask the developer first, and get approval.

3. **Restore the backup from step 2.** Only if the data itself is damaged. It's done table by table with `pg_restore`, never over a working database without a plan: ask the developer.

## 9. Back up again

Once step 5 has passed and before the testers start, make a second dump, as in step 2, named `test-after-milestone-3-….dump`. It is the starting point if testing has to be repeated. Check it with `pg_restore --list` as before; the full restore check of step 3 is optional this time.

## What the testers see at each stage

| Stage                                      | Standard TEST apps (release, debug)                                                                                            | CAMERA TEST app                                                |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| Now (35 migrations)                        | Everything from before Milestone 3, the new look. Flirting fails. The quiz, the wheel and Modo Casal say they aren't available | The same, and the camera check screen, which needs no database |
| After step 5 (42 migrations, switches off) | Flirting works. The rest still says it isn't available                                                                         | The same                                                       |
| After the ordinary switches                | Entre Nós, Verdade ou Desafio (levels 1 and 2; 3 and 4 with the 18+ area), Modo Casal and its challenges                       | The same                                                       |
| During a supervised session                | No photos: the standard apps never have them                                                                                   | View-once photos on the wheel, with the private camera         |
