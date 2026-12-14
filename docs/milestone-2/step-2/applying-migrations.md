# Applying the Step 2 migrations

Milestone 2, Step 2. Written on 13 December 2026, for whoever applies the migrations to a Supabase project: for now, the developer's own.

This puts Step 2's two migrations on a Supabase project, checks that they worked, and updates the app's database types. A short test with two real accounts follows. Allow about 45 minutes.

**Done on the developer's project, 14 December 2026.** Steps 1 to 10 passed and the types were regenerated: see [the results](testing-report.md#on-the-live-project). Still to do there: step 11 and [the test with two accounts](#test-it-with-two-accounts). The same steps work for any other project, such as the client's.

## What gets applied

| File                                        | What it does                                                                                                         |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `20261213120000_add_player_preferences.sql` | Adds the language to profiles, a `public_profiles` table for country and availability, and `update_public_profile()` |
| `20261213130000_translate_cards.sql`        | Adds English and Spanish to the 24 cards                                                                             |

Possibly a third, from Milestone 1: **`20261211120000_translate_cards_to_portuguese.sql`**, which puts the cards' own text into Portuguese. It may not be on your project yet. If step 4 below shows it as missing, it's applied with the other two, first. That's intended: the translations sit beside the Portuguese text.

[Database migrations](database-migrations.md) describes each table, column and rule in detail.

## The review

Both files were read again before writing this, against a copy of the database set up the way Supabase is. That means applying them as an owner that isn't a superuser, with Supabase's default rights, rather than as the superuser the tests use.

| Area                              | What was checked                                                                                                                                                                                                                                                                           | Result |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ |
| Row level security                | `public_profiles` has it on, with one rule: players read their own row. `profiles` and `game_cards` keep their rules, unchanged.                                                                                                                                                           | Sound  |
| Rights                            | Players can read their own `public_profiles` row but can't insert, update or delete any. They can change only their own language. Logged-out visitors get nothing. Nothing existing was widened.                                                                                           | Sound  |
| Functions that run as their owner | `update_public_profile()` works out who's asking from the session, checks every key and value, counts towards the limit, and changes only that player's row. Its search path is fixed, so it can't be tricked into using other objects.                                                    | Sound  |
| The trigger                       | Each new profile gets a public profile, including through sign-up. Its function can't be called through the API.                                                                                                                                                                           | Sound  |
| Existing players                  | Nothing they have is changed or deleted. Each gets a public profile with the defaults, and their language starts empty, meaning "follow the device". The counts of accounts, profiles, rooms, games and invitations are the same before and after.                                         | Sound  |
| Deleting an account               | Takes the profile, and with it the public profile and language. Tested through `delete_account()` as a player.                                                                                                                                                                             | Sound  |
| Games in progress                 | A game that's going when the migrations run carries on, and its card can then be read in every language.                                                                                                                                                                                   | Sound  |
| Cards edited with the secret key  | **Found and fixed.** The card check's function was closed to everyone but its owner. So, with the secret key (`service_role`), any change to a card would have been refused, even switching one off. The dashboard wasn't affected. `service_role` may now run it, and a test checks this. | Fixed  |

One thing that isn't a fault, and wasn't changed: removing your country leaves "Show my country" as it was. If the player picks a country again later, it's shown if they had chosen to show it before.

## Before you start

- **A PowerShell window in the project folder.** Node is already installed. The first `npx supabase@3` command downloads the Supabase CLI, version 3.
- **Your Supabase login,** the account that owns the project.
- **The project's ID.** It's the part before `.supabase.co` in `VITE_SUPABASE_URL`, in `.env.local`. Or run `npx supabase@3 projects list` after step 2.
- **The database password,** in case the CLI asks for it. Type it in yourself when asked. Don't paste it into a chat or a file. It was shared in a chat before and hasn't been changed since, so [change it first](../../deployment.md#1-change-the-database-password). The app doesn't use it, so nothing else needs to change.
- **A quiet moment.** Adding the columns locks `profiles` and `game_cards` for a moment. Better if nobody's in the middle of a game.
- **A backup, if you can.** On a paid plan, use **Database > Backups**. Nothing that exists is deleted or overwritten, so this is a precaution. The only rows the migrations change are the 24 cards, and only to fill in the new column. If the Portuguese cards migration is also pending, it rewrites the cards' text from English to Portuguese. Its own file says how to undo that.

## Step by step

### 1. Count what's there

In the Supabase dashboard, open **SQL Editor**, start a new query, paste this, and run it. It only reads. Keep the result for step 9.

```sql
-- What's in the database now. Reads only. Run it before and after: the numbers should match.
select
  (select count(*) from auth.users) as accounts,
  (select count(*) from public.profiles) as profiles,
  (select count(*) from public.profiles where username is not null) as with_username,
  (select count(*) from public.game_invitations) as invitations,
  (select count(*) from public.game_rooms) as rooms,
  (select count(*) from public.game_sessions) as games,
  (select count(*) from public.game_cards) as cards,
  (select body from public.game_cards where id = 'q01') as first_card;
```

### 2. Log the CLI in

```powershell
npx supabase@3 login
```

A browser opens. Approve it with your Supabase account.

### 3. Connect this folder to the project

```powershell
npx supabase@3 link --project-ref <project-id>
```

Use the ID from [before you start](#before-you-start). If it asks for the database password, type it in. This saves the project's ID in `supabase/.temp`, which Git ignores.

### 4. Compare the migrations

```powershell
npx supabase@3 migration list --remote
```

It lists each migration, with a column for this folder and one for the project. Expect:

- every migration up to `20261210232000` in both columns;
- `20261213120000` and `20261213130000` only in this folder's column;
- `20261211120000` in both columns, or only in this folder's.

If it says the project isn't linked (`ProjectRefNotLinkedError`) even after step 3, write the project's ID after `--remote`, as in `--remote=<project-id>`, in this and every later command.

**If any other migration is only in one column, stop.** The project's history doesn't match this folder. Pushing could try to run old migrations again. Don't use `--include-all`. Send the output to the developer.

### 5. See what would run

```powershell
npx supabase@3 db push --remote --skip-vault --dry-run
```

This changes nothing. It should list exactly the migrations that step 4 showed only in this folder's column: the two new ones, and perhaps `20261211120000` first. `--skip-vault` skips a step this project doesn't use: it has no Supabase config file with secrets.

### 6. Apply them

```powershell
npx supabase@3 db push --remote --skip-vault
```

Confirm when it asks. It prints "Applying migration …" for each file, then that it has finished. Supabase's CLI runs each file as a single batch, recorded in the project's history only if all of it worked. If it stops with an error, see [if something goes wrong](#if-something-goes-wrong).

### 7. Check the history

```powershell
npx supabase@3 migration list --remote
npx supabase@3 db push --remote --skip-vault --dry-run
```

Every migration should now be in both columns, and the dry run should have nothing to apply.

## Check that it worked

### 8. The checklist query

In the SQL editor, run this. It only reads. All 14 rows should say `true`.

```sql
-- Checks that both migrations are in place. Reads only; changes nothing.
-- Every row should say true. An error saying public_profiles doesn't exist means
-- add_player_preferences hasn't been applied.
select n, check_name, ok
from (values
  (1, 'profiles has the preferred_language column',
    exists (select 1 from information_schema.columns
            where table_schema = 'public' and table_name = 'profiles'
              and column_name = 'preferred_language')),
  (2, 'public_profiles exists, with row level security on',
    coalesce((select relrowsecurity from pg_class
              where oid = to_regclass('public.public_profiles')), false)),
  (3, 'public_profiles has one rule: players read their own row',
    (select count(*) = 1
            and bool_and(cmd = 'SELECT' and roles = array['authenticated']::name[]
                         and qual like '%auth.uid()%')
     from pg_policies where schemaname = 'public' and tablename = 'public_profiles')),
  (4, 'every profile has a public profile',
    (select count(*) from public.profiles) = (select count(*) from public.public_profiles)
    and not exists (select 1 from public.profiles p
                    where not exists (select 1 from public.public_profiles pp where pp.id = p.id))),
  (5, 'new profiles get a public profile automatically',
    exists (select 1 from pg_trigger
            where tgrelid = to_regclass('public.profiles')
              and tgname = 'add_public_profile' and tgenabled = 'O')),
  (6, 'update_public_profile runs as its owner, with a fixed search path',
    coalesce((select prosecdef and proconfig @> array['search_path=""']
              from pg_proc where oid = to_regprocedure('public.update_public_profile(jsonb)')), false)),
  (7, 'players can call update_public_profile, logged-out visitors can''t',
    has_function_privilege('authenticated', 'public.update_public_profile(jsonb)', 'execute')
    and not has_function_privilege('anon', 'public.update_public_profile(jsonb)', 'execute')),
  (8, 'players can read public_profiles, but not write to it',
    has_any_column_privilege('authenticated', 'public.public_profiles', 'select')
    and not has_any_column_privilege('authenticated', 'public.public_profiles', 'insert')
    and not has_any_column_privilege('authenticated', 'public.public_profiles', 'update')
    and not has_table_privilege('authenticated', 'public.public_profiles', 'delete')),
  (9, 'logged-out visitors can''t read public profiles or languages',
    not has_any_column_privilege('anon', 'public.public_profiles', 'select')
    and not has_column_privilege('anon', 'public.profiles', 'preferred_language', 'select')),
  (10, 'players can''t call the new private functions',
    not has_function_privilege('authenticated', 'private.add_public_profile()', 'execute')
    and not has_function_privilege('anon', 'private.add_public_profile()', 'execute')),
  (11, 'all 24 cards are in English and Spanish',
    (select count(*) from public.game_cards where translations ? 'en' and translations ? 'es') = 24),
  (12, 'the cards themselves are in Portuguese',
    (select body from public.game_cards where id = 'q01')
      = 'Que coisa pequena consegue mudar o seu dia inteiro?'),
  (13, 'players read translations under the same rule as the card text',
    has_column_privilege('authenticated', 'public.game_cards', 'translations', 'select')
    and not has_column_privilege('anon', 'public.game_cards', 'translations', 'select')),
  (14, 'the secret key can still edit cards',
    has_function_privilege('service_role', 'private.card_translations_are_valid(jsonb)', 'execute'))
) as checks (n, check_name, ok)
order by n;
```

### 9. Nothing was lost

Run the query from [step 1](#1-count-whats-there) again. Every number should be the same. `first_card` should be "Que coisa pequena consegue mudar o seu dia inteiro?". If it was in English in step 1, the Portuguese cards migration has now been applied too, as intended.

### 10. Who can do what

This acts as two of your players, A and B, then as someone logged out. It tries everything they shouldn't be able to do, and one thing A should. It needs at least two accounts. It **always ends with an error, on purpose**: that undoes everything it did, so nothing is saved, and the error's message is the report.

```sql
-- Acts as two of your players, A and B, and as a logged-out visitor, and checks
-- what each can and can't do. It always ends with an error on purpose: that
-- undoes everything it did, and the error's message is the report.
do $$
declare
  a uuid;
  b uuid;
  b_before record;
  b_after record;
  n int;
  result text;
  report text := '';
begin
  select id into a from public.profiles order by created_at limit 1;
  select id into b from public.profiles where id <> a order by created_at limit 1;
  if b is null then
    raise exception 'This needs at least two players.';
  end if;
  select p.preferred_language, pp.country_code, pp.show_country, pp.availability_status
    into b_before
    from public.profiles p join public.public_profiles pp using (id) where p.id = b;

  -- As player A ---------------------------------------------------------------
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  set local role authenticated;

  select count(*) into n from public.public_profiles;
  report := report || case when n = 1 then 'PASS' else 'FAIL' end
    || ': A sees only their own public profile (' || n || E')\n';

  select count(*) into n from public.public_profiles where id = b;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end || E': A can''t read B''s public profile\n';

  select count(*) into n from public.profiles where id = b;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end || E': A can''t read B''s profile or language\n';

  select count(*) into n from public.game_cards;
  report := report || case when n <= 1 then 'PASS' else 'FAIL' end
    || ': A sees at most the one card in play (' || n || E')\n';

  begin
    update public.public_profiles set availability_status = 'hidden' where id = b;
    report := report || E'FAIL: A changed public_profiles directly\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t change public_profiles directly\n';
  end;

  begin
    insert into public.public_profiles (id) values (gen_random_uuid());
    report := report || E'FAIL: A added a row to public_profiles\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t add rows to public_profiles\n';
  end;

  begin
    delete from public.public_profiles where id in (a, b);
    report := report || E'FAIL: A deleted from public_profiles\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t delete public profiles\n';
  end;

  update public.profiles set preferred_language = 'es' where id = b;
  get diagnostics n = row_count;
  report := report || case when n = 0 then 'PASS' else 'FAIL' end || E': A can''t change B''s language\n';

  begin
    perform public.update_public_profile(jsonb_build_object('id', b, 'availability_status', 'hidden'));
    report := report || E'FAIL: the function accepted another player''s id\n';
  exception when others then
    report := report || case when sqlerrm = 'invalid_settings' then 'PASS' else 'FAIL' end
      || E': the function refuses another player''s id (' || sqlerrm || E')\n';
  end;

  begin
    perform public.update_public_profile('{"country_code": "XX"}');
    report := report || E'FAIL: the function accepted country XX\n';
  exception when others then
    report := report || case when sqlerrm = 'invalid_settings' then 'PASS' else 'FAIL' end
      || E': the function refuses a country that doesn''t exist (' || sqlerrm || E')\n';
  end;

  begin
    update public.profiles set preferred_language = 'fr' where id = a;
    report := report || E'FAIL: A chose a language the app doesn''t have\n';
  exception when check_violation then
    report := report || E'PASS: languages the app doesn''t have are refused\n';
  end;

  select availability_status into result
    from public.update_public_profile('{"availability_status": "busy", "country_code": "BR"}');
  report := report || case when result = 'busy' then 'PASS' else 'FAIL' end
    || E': A can change their own settings\n';

  -- Logged out ----------------------------------------------------------------
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;

  begin
    perform 1 from public.public_profiles;
    report := report || E'FAIL: a logged-out visitor read public_profiles\n';
  exception when insufficient_privilege then
    report := report || E'PASS: logged-out visitors can''t read public_profiles\n';
  end;

  begin
    perform public.update_public_profile('{"availability_status": "busy"}');
    report := report || E'FAIL: a logged-out visitor called update_public_profile\n';
  exception when insufficient_privilege then
    report := report || E'PASS: logged-out visitors can''t call update_public_profile\n';
  end;

  begin
    perform preferred_language from public.profiles;
    report := report || E'FAIL: a logged-out visitor read languages\n';
  exception when insufficient_privilege then
    report := report || E'PASS: logged-out visitors can''t read languages\n';
  end;

  -- B is as before --------------------------------------------------------------
  reset role;
  select p.preferred_language, pp.country_code, pp.show_country, pp.availability_status
    into b_after
    from public.profiles p join public.public_profiles pp using (id) where p.id = b;
  report := report || case when b_after is not distinct from b_before then 'PASS' else 'FAIL' end
    || E': nothing of B''s changed\n';

  raise exception E'Finished: % passed, % failed. Nothing was saved.\n%',
    (length(report) - length(replace(report, 'PASS:', ''))) / 5,
    (length(report) - length(replace(report, 'FAIL:', ''))) / 5,
    report;
end;
$$;
```

Expect a message starting **"Finished: 16 passed, 0 failed. Nothing was saved."** Any line starting `FAIL` is a problem: send the message to the developer.

### 11. The dashboard's advisor

Open **Advisors > Security Advisor** and refresh it. There should be no warnings about `public_profiles`, `update_public_profile`, `add_public_profile` or `card_translations_are_valid`. Warnings that were there before aren't from these migrations.

## Regenerate the database types

`src/types/database.ts` describes the database to the app's code. It's normally generated from the database. Until the migrations were live, it was edited by hand to match them. It has since been generated from the live project, with these commands. Run them again after any new migration, in PowerShell, from the project folder:

```powershell
Copy-Item src\types\database.ts "$env:TEMP\database.previous.ts"
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$types = npx supabase@3 gen types typescript --remote --schema public
$header = "// Generated from the database by the Supabase CLI. Don't edit by hand; see README.md."
$text = "$header`n`n$(($types -join "`n").Trim())`n"
[IO.File]::WriteAllText((Resolve-Path src\types\database.ts).Path, $text, (New-Object Text.UTF8Encoding $false))
npm run format
npm run check
```

The first line keeps a copy of the old file. The rest writes the new file as UTF-8 without a byte order mark, as the project's other files are. `npm run format` lays it out like the rest of the code. If `--remote` says the project isn't linked, use `--remote=<project-id>`, as in [step 4](#4-compare-the-migrations).

- **If `npm run check` passes,** the app's code agrees with the real database. To see what changed, run `Compare-Object (Get-Content "$env:TEMP\database.previous.ts") (Get-Content src\types\database.ts)`. Expect only what the new migrations added. The first time, replacing the hand-written file, most differences were in order and layout.
- **If it fails,** the old types and the database disagree somewhere. Put the copy back with `Copy-Item "$env:TEMP\database.previous.ts" src\types\database.ts`, and send the developer the error.
- **If the file starts with anything but `export type Json`** under the header, such as a login message, or is only the header, the command printed something extra or failed. Put the copy back and run it again.

## Test it with two accounts

Run the app with `npm run dev`. It uses the project in `.env.local`. Use two accounts, such as your two test players, called Player 1 and Player 2 below. Use two separate browser sessions, such as a normal Chrome window and an Incognito one, or Chrome and Edge. Each counts as a different device.

To look at what's saved, run this in the SQL editor, with the players' usernames:

```sql
select p.username, p.preferred_language, pp.country_code, pp.show_country, pp.availability_status
from public.profiles p join public.public_profiles pp using (id)
where p.username in ('<player 1>', '<player 2>');
```

### Language

- [ ] Logged out, in window 1, choose **EN** in the header. Reload: still English.
- [ ] Log in as Player 1: still English. Profile > Settings shows English. The query shows `en`.
- [ ] Log out and in again: still English.
- [ ] In window 2, log in as Player 1: it switches to English, whatever the browser's language.
- [ ] In Settings, choose **Automatic**. The app follows the browser's language, and the query shows an empty language.
- [ ] Choose English again before going on.

### Country

- [ ] In Settings, type "bra" in Country and choose Brazil. "Saved." appears. Reload: still Brazil.
- [ ] Also try "BR" and "japan". Each finds the right country. Switched to Portuguese, "japao" finds Japão.
- [ ] "Show my country on my profile" was greyed out without a country. Tick it, reload: still ticked. The query shows `BR` and `true`.
- [ ] Remove the country: "Saved.", and the query shows it empty.

### Availability

- [ ] Choose **Busy**. Reload: still Busy. The query shows `busy`.
- [ ] Click Hidden, Available and Busy quickly, one after another. After a reload it's Busy, and so is the query.
- [ ] Connection says **Online**. In Chrome's developer tools, under Network, choose Offline: it says **Offline**, and availability doesn't change. Go back online.

### Cards in two languages

- [ ] Window 1: Player 1, in English. Window 2: log in as Player 2 and choose **ES**.
- [ ] Player 1 creates an invitation, and Player 2 opens the link and accepts. Both say they're ready.
- [ ] Draw a card. Both see the same card, Player 1 in English and Player 2 in Spanish. Compare with [the table of cards](translation-coverage.md#the-cards).
- [ ] Player 2 switches to **PT** mid-game. The card switches to Portuguese, and the game carries on.
- [ ] Play to the end. Both see the end of the game, each in their own language.

### Who can see what

- [ ] Step 10 above passed.
- [ ] In the room, each player sees only the other's username and avatar. No country, availability or language appears anywhere.
- [ ] Optional: register a third account, choose a country, then delete the account from the Profile screen. The query from [step 1](#1-count-whats-there) shows the same numbers as before it was made.

## If something goes wrong

| What happens                                              | What to do                                                                                                                                                      |
| --------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 4 or 5 lists migrations other than the expected ones | Stop. Don't push. Send the output to the developer.                                                                                                             |
| The push stops with an error                              | Copy the whole output. It doesn't contain the password. Run step 8 to see what's in place, and send both to the developer. Don't run the push again until then. |
| Step 8 shows a `false`                                    | Note which row, and send it to the developer.                                                                                                                   |
| Step 10 shows a `FAIL`                                    | Send the message to the developer. Until it's fixed, players are no worse off than before: nothing else can read the new settings.                              |
| The app misbehaves                                        | Reload it. The app works with or without the migrations. Then see below.                                                                                        |

### Undoing them

Each file starts with the SQL that reverses it. Don't edit the files: ask the developer for a new migration that reverses them, as the [deployment guide](../../deployment.md#the-database) says. Undo `translate_cards` first, then `add_player_preferences`. The app keeps working without them. Players lose the language, country and availability they chose, and cards go back to Portuguese only.

## When you're done

- `npx supabase@3 logout` removes the CLI's login from this computer, if you want.
- `npx supabase@3 unlink` forgets the project in this folder, if you want.
- The project is still yours. When it moves to the client's Supabase account, all migrations, these included, are applied there in the same way.
