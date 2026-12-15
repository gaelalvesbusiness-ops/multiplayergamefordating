# Applying the Step 6 migrations

Milestone 2, Step 6. Written on 15 December 2026, for whoever applies the migrations to a Supabase project: for now, the developer, and only with your approval.

> **Update, Step 7 (15 December 2026).** Apply Step 6 with [Step 7's guide](../step-7/applying-migrations.md) instead: it applies Steps 6 and 7 together, and it's the one rehearsed on the test project. This page still explains Step 6's checks, which that guide refers to.

This puts Step 6's two migrations on a Supabase project, checks that they worked, and updates the app's database types. Allow about an hour, plus the backup.

**Not done anywhere yet.** The brief said not to apply them to the live project, and not to touch the test project without your approval. So far they've been tested only on Postgres on this computer, and every SQL query here was run there ([the guides' SQL](testing-report.md#the-guides-sql)). **Do it on the test project first** ([validating on the test project](test-project-validation.md)), and only then here, each with your approval.

**The area's switch stays off** after this, and nothing here switches discovery on or records an age check. With it off, nobody can enter the 18+ area, and nobody sees any difference.

**The new build works with or without them.** On a database with Step 5 and without Step 6, as the live project is now, it offers nothing of the area and asks the database for nothing of it. Only typing the area's address asks, once: the database refuses it, and the page says the area isn't available. Everything else is as before ([tested](testing-report.md#without-the-step-6-migrations)). So the order of applying and deploying doesn't matter, though applying first is tidier.

**The builds already out need nothing.** No web build is deployed. The Step 5 build was run against a database with Step 6 and experiences in it, and everything worked as before ([older builds](testing-report.md#older-builds)).

## What gets applied

Two files in `supabase/migrations`, applied in this order, which their names set. They come after `20261216140000_keep_step_5_records_for_a_while.sql`, the last one applied in Step 5. Nothing else is waiting.

| Order | File                                               | What it does                                                                                                                                                                                               |
| ----: | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     1 | `20261217120000_add_themed_experiences.sql`        | The 18+ area: the `adult_area` switch (off), its settings, 6 themes and 37 messages, agreements, consents, preferences, 13 player functions, the interaction kind `experience`                             |
|     2 | `20261217130000_connect_experiences_to_safety.sql` | Two report reasons and the context `experience`, the pause on a report that someone seems under 18, the clean-up, and a fix so deleting an account can't deadlock with the player's own requests. Needs 1. |

Each file is applied as a single transaction: all of it, or none of it. Neither changes or deletes an existing row. Together they:

- add 5 tables (1 in `public`, 4 in `private`) and a column, `interactions.theme_id`;
- add a switch, a settings row, 6 themes and 37 messages;
- add functions and 5 triggers;
- replace six existing functions: `private.start_interaction`, `get_feature_availability`, `report_player`, `private.delete_old_records`, `private.take_allowance` and `delete_account`.

[Database migrations](database-migrations.md) describes each table, column and function, and [security and privacy](security-and-privacy.md#the-review) the review.

## Before you start

- **Your approval.** The brief said not to apply these anywhere without it.
- **The test project passed.** [Validating on a test project](test-project-validation.md) runs everything below on `multifulgame-test` first, including the backup.
- **A PowerShell window in the project folder.** `npx supabase@3` uses the Supabase CLI, version 3, as in Steps 2 to 5.
- **Your Supabase login,** the account that owns the project.
- **The project's ID.** It's the part before `.supabase.co` in `VITE_SUPABASE_URL`, in `.env.local`. Every command below names it, as `<project-id>`, so nothing can go to the wrong project by mistake.
- **The database password,** for the backup, and in case the CLI asks for it. Type it in yourself when asked. Don't paste it into a chat or a file, or put it in a command. The app doesn't use it.
- **A quiet moment.** Adding the column to `interactions` takes a lock on it for a moment. Better if nobody's sending a message just then.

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

If it asks for the database password, type it in. If you've just used the test project, this points the folder back at the live one.

### 4. Compare the migrations

```powershell
npx supabase@3 migration list --remote=<project-id>
```

Expect:

- every migration up to `20261216140000` in both columns: 27 of them;
- `20261217120000` and `20261217130000` only in this folder's column.

**If any other migration is only in one column, stop.** Don't use `--include-all`. Send the output to the developer.

### 5. Make a backup

The migrations change no existing row, and each is all or nothing, so this is a precaution. It's the same as Step 5's: do whichever your plan allows.

**On a paid plan:** open **Database > Backups** in the dashboard. Check there's one from the last 24 hours, and note its time.

**On any plan, a dump with `pg_dump`,** from `C:\pgsql-tools`, as in [Step 3](../step-3/applying-migrations.md#5-make-a-backup), which also says how to get it once. In the dashboard, click **Connect**, and copy the **Session pooler** connection string. Take out `:[YOUR-PASSWORD]`, so `pg_dump` asks for the password and it doesn't end up in a file or your command history. Then:

```powershell
$folder = "$HOME\Documents\multifulgame-backups"
New-Item -ItemType Directory -Force $folder | Out-Null
$file = Join-Path $folder "before-step-6-$(Get-Date -Format yyyy-MM-dd-HHmm).dump"
& C:\pgsql-tools\pgsql\bin\pg_dump.exe --format=custom --schema=public --schema=private --file=$file "<session pooler connection string, without the password>"
& C:\pgsql-tools\pgsql\bin\pg_restore.exe --list $file | Select-String "TABLE DATA public ai_conversations"
```

The last line should print one line, ending `TABLE DATA public ai_conversations postgres`. That shows the dump can be read and has Step 5's tables.

**The dump holds players' personal data.** It's kept outside the project folder, so it can never be committed. Don't share or upload it, and delete it once Step 6 has been working for a while, say 30 days. Keep the earlier backups, as you asked.

### 6. See what would run

```powershell
npx supabase@3 db push --remote=<project-id> --skip-vault --dry-run
```

This changes nothing. It should list exactly the two new migrations, in the order above, and nothing else. If it lists anything else, stop, and send the output to the developer.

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

All 29 migrations should now be in both columns, and the dry run should have nothing to apply.

## Check that it worked

### 9. The checklist query

In the SQL editor, run this. It only reads. All 15 rows should say `true`.

```sql
-- Checks that the two Step 6 migrations are in place. Reads only; changes
-- nothing. Every row should say true.
with
  new_tables(name) as (values
    ('public.experience_themes'), ('private.experience_settings'), ('private.area_agreements'),
    ('private.experience_consents'), ('private.experience_preferences')),
  player_functions(signature) as (values
    ('public.get_area_status()'), ('public.give_area_agreement(text, text)'),
    ('public.withdraw_area_agreement()'), ('public.get_experience_themes()'),
    ('public.set_experience_preferences(boolean, text[])'), ('public.get_experience_options(uuid)'),
    ('public.request_experience(uuid, text, text, text)'),
    ('public.accept_experience(uuid, text, text)'), ('public.withdraw_experience_consent(uuid)'),
    ('public.get_my_experiences()'), ('public.send_experience_message(uuid, text, uuid)'),
    ('public.get_experience_messages(uuid, uuid, uuid, integer)'),
    ('public.mark_experience_read(uuid)')),
  private_functions(signature) as (values
    ('private.lock_area_switch(boolean)'), ('private.theme_labels_valid(jsonb)'),
    ('private.theme_lists_valid(text[], text[])'), ('private.check_theme_categories()'),
    ('private.area_check_until(uuid, private.experience_settings)'),
    ('private.area_verified(uuid, private.experience_settings)'),
    ('private.area_agreement_state(uuid, private.experience_settings)'),
    ('private.can_enter_area(uuid)'), ('private.themes_between(uuid, uuid)'),
    ('private.close_open_experiences(uuid, uuid, text)'),
    ('private.record_experience_withdrawal()'), ('private.close_experiences_when_switched_off()'),
    ('private.stamp_experience_closing()'), ('private.pause_area_on_underage_report()'))
select n, check_name, ok
from (values
  (1, 'the 18+ area''s switch is there, and off',
    coalesce((select not enabled from private.feature_switches where name = 'adult_area'), false)),
  (2, 'discovery, Tic-tac-toe and the companion are still off',
    (select count(*) = 4 and not bool_or(enabled) from private.feature_switches
     where name in ('discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider'))),
  (3, 'one row of area settings: a high-assurance check within 24 hours, the draft texts',
    (select count(*) = 1
            and bool_and(required_assurance = 'high' and check_valid_hours = 24
                         and guidelines_version = '2026-12-15-draft'
                         and consent_version = '2026-12-15-draft')
     from private.experience_settings)),
  (4, 'the 5 new tables exist, each with row level security on and no rule',
    (select count(*) = 5 and bool_and(coalesce(c.relrowsecurity, false))
     from new_tables t left join pg_class c on c.oid = to_regclass(t.name))
    and not exists (select 1 from pg_policies p join new_tables t
                    on t.name = p.schemaname || '.' || p.tablename)),
  (5, 'players and logged-out visitors can''t read or change any of them',
    (select bool_and(not has_table_privilege(r, t.name, 'select, insert, update, delete')
                     and not has_any_column_privilege(r, t.name, 'select, insert, update'))
     from new_tables t cross join (values ('authenticated'), ('anon')) as roles(r))),
  (6, 'the secret key reads the themes, for moderators, and nothing else new; it changes none',
    (select bool_and(has_table_privilege('service_role', t.name, 'select')
                       = (t.name = 'public.experience_themes')
                     and not has_table_privilege('service_role', t.name, 'insert, update, delete, truncate'))
     from new_tables t)),
  (7, 'six themes and 37 themed messages, all rated general',
    (select count(*) = 6 and bool_and(content_rating = 'general' and is_active)
     from public.experience_themes)
    and (select count(*) = 37 and bool_and(content_rating = 'general')
         from public.predefined_messages where interaction_kind = 'themed')),
  (8, 'the 13 new player functions run as their owner, with a fixed search path',
    (select count(*) = 13
            and bool_and(coalesce(p.prosecdef and p.proconfig @> array['search_path=""'], false))
     from player_functions f left join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (9, 'players can call them; logged-out visitors and the secret key can''t',
    (select bool_and(has_function_privilege('authenticated', f.signature, 'execute')
                     and not has_function_privilege('anon', f.signature, 'execute')
                     and not has_function_privilege('service_role', f.signature, 'execute'))
     from player_functions f)),
  (10, 'nobody can call the 14 new private functions through the API; each has a fixed search path',
    (select count(*) = 14
            and bool_and(p.proconfig @> array['search_path=""']
                         and not has_function_privilege('authenticated', f.signature, 'execute')
                         and not has_function_privilege('anon', f.signature, 'execute'))
     from private_functions f join pg_proc p on p.oid = to_regprocedure(f.signature))),
  (11, 'interactions can be experiences, each with a theme; reports take the area''s reasons',
    (select pg_get_constraintdef(oid) like '%experience%' from pg_constraint
     where conname = 'interactions_kind_known' and conrelid = 'public.interactions'::regclass)
    and exists (select 1 from pg_constraint
                where conname = 'interactions_theme_for_experiences'
                  and conrelid = 'public.interactions'::regclass)
    and (select pg_get_constraintdef(oid) like '%consent_violation%' from pg_constraint
         where conname = 'player_reports_reason_known' and conrelid = 'public.player_reports'::regclass)),
  (12, 'the 5 triggers are on',
    (select count(*) = 5 from pg_trigger
     where tgenabled = 'O' and tgname in ('check_theme_categories', 'stamp_experience_closing',
       'record_experience_withdrawal', 'close_experiences_when_switched_off',
       'pause_area_on_underage_report'))),
  (13, 'an experience can''t start without both consents, however it''s accepted',
    pg_get_functiondef('private.start_interaction(public.interactions)'::regprocedure)
      like '%consent_required%'),
  (14, 'the nightly clean-up includes experiences',
    pg_get_functiondef('private.delete_old_records()'::regprocedure) like '%''experience''%'),
  (15, 'nobody has agreed, consented, chosen themes or had an experience yet',
    not exists (select 1 from private.area_agreements)
    and not exists (select 1 from private.experience_consents)
    and not exists (select 1 from private.experience_preferences)
    and not exists (select 1 from public.interactions where kind = 'experience' or theme_id is not null))
) as checks (n, check_name, ok)
order by n;
```

Row 15 stays true while the switch is off, since nobody can enter the area. It can become false later, once players have used the area, without anything being wrong.

### 10. Nothing was lost

Run the query from [step 1](#1-count-whats-there) again. Every number should be the same, unless a player did something in between, such as making an invitation. Around 03:30 UTC the nightly clean-up may also delete old records, as it always does.

### 11. Who can do what

This acts as two of your players, A and B, as someone logged out, and as the secret key. It tries what they shouldn't be able to do. It needs at least two accounts with finished profiles, and **every switch off**, as it is after applying. It **always ends with an error, on purpose**: that undoes everything it did, so nothing is saved, and the error's message is the report. Nobody is told anything either: live updates go out only for changes that are saved.

```sql
-- Acts as two of your players, A and B, as a logged-out visitor and as the secret
-- key, and checks what each can and can't do with the 18+ area. Run it while every
-- switch is off. It always ends with an error on purpose: that undoes everything it
-- did, and the error's message is the report.
do $$
declare
  a uuid;
  b uuid;
  t text;
  i int;
  n int;
  available jsonb;
  nobody uuid := gen_random_uuid();
  report text := '';
  -- Each player function, and what it answers player A while the area is off.
  calls text[] := array[
    format('select public.give_area_agreement(%L, %L)', '2026-12-15-draft', 'en'),
    'select * from public.get_experience_themes()',
    format('select public.set_experience_preferences(true, %L)', '{elegant_lounge}'),
    format('select * from public.get_experience_options(%L)', nobody),
    format('select * from public.request_experience(%L, %L, %L, %L)', nobody, 'elegant_lounge', '2026-12-15-draft', 'en'),
    format('select * from public.accept_experience(%L, %L, %L)', nobody, '2026-12-15-draft', 'en'),
    format('select public.withdraw_experience_consent(%L)', nobody),
    'select * from public.get_my_experiences()',
    format('select * from public.send_experience_message(%L, %L, %L)', nobody, 'boundaries.slow_down', nobody),
    format('select * from public.get_experience_messages(%L)', nobody),
    'select * from public.get_area_status()',
    'select public.withdraw_area_agreement()',
    format('select public.mark_experience_read(%L)', nobody)];
  answers text[] := array['area_unavailable', 'area_unavailable', 'area_unavailable',
    'area_unavailable', 'area_unavailable', 'area_unavailable', 'interaction_not_found',
    'discovery_unavailable', 'discovery_unavailable', 'discovery_unavailable'];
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

  foreach t in array array['public.experience_themes', 'private.experience_settings',
    'private.area_agreements', 'private.experience_consents', 'private.experience_preferences'] loop
    begin
      execute format('select 1 from %s limit 1', t);
      report := report || 'FAIL: A read ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: A can''t read ' || t || E'\n';
    end;
  end loop;

  begin
    insert into private.area_agreements (player_id, guidelines_version, language)
    values (a, '2026-12-15-draft', 'en');
    report := report || E'FAIL: A recorded an agreement directly\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t record an agreement directly\n';
  end;

  begin
    insert into public.age_verifications (user_id, provider, provider_reference, method, outcome, assurance)
    values (a, 'made-up', nobody::text, 'document_liveness', 'passed', 'high');
    report := report || E'FAIL: A recorded an age check\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t record an age check, so can''t make themselves verified\n';
  end;

  foreach t in array array[
    'select private.lock_area_switch(false)',
    format('select private.can_enter_area(%L)', a),
    format('select private.close_open_experiences(%L, null, null)', b)] loop
    begin
      execute t;
      report := report || 'FAIL: A ran ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: A can''t run ' || split_part(split_part(t, '(', 1), '.', 2) || E'\n';
    end;
  end loop;

  -- Nothing is offered while the switches are off.
  select jsonb_object_agg(f.feature, f.available) into available from public.get_feature_availability() f;
  report := report || case
      when available = '{"tic_tac_toe": false, "ai_companion": false, "adult_area": false}'::jsonb
      then 'PASS' else 'FAIL' end
    || ': A is offered nothing new (' || available::text || E')\n';
  select s.status into t from public.get_area_status() s;
  report := report || case when t = 'unavailable' then 'PASS' else 'FAIL' end
    || ': the area is unavailable to A (' || t || E')\n';

  -- Every way in is refused, and someone else's experience is reported as missing.
  for i in 1 .. 10 loop
    begin
      execute calls[i];
      report := report || 'FAIL: A ran ' || calls[i] || E'\n';
    exception when others then
      report := report || case when sqlerrm = answers[i] then 'PASS' else 'FAIL' end
        || ': A is refused: ' || split_part(split_part(calls[i], '(', 1), '.', 2)
        || ' (' || sqlerrm || E')\n';
    end;
  end loop;

  -- Leaving the area, and marking messages read, always work.
  perform public.withdraw_area_agreement();
  perform public.mark_experience_read(nobody);
  report := report || E'PASS: A can always leave the area\n';

  -- The area's report reasons are accepted, and an unknown one isn't.
  begin
    perform public.report_player(b, 'made_up_reason', null, 'experience');
    report := report || E'FAIL: an unknown reason was accepted\n';
  exception when others then
    report := report || case when sqlerrm = 'invalid_report' then 'PASS' else 'FAIL' end
      || ': an unknown reason is refused (' || sqlerrm || E')\n';
  end;
  begin
    perform public.report_player(b, 'consent_violation', null, 'experience');
    report := report || E'PASS: A can report B for a consent problem, from an experience\n';
  exception when others then
    report := report || case when sqlerrm = 'already_reported' then 'PASS' else 'FAIL' end
      || ': A can report B from an experience (' || sqlerrm || E')\n';
  end;
  begin
    select count(*) into n from public.player_reports;
    report := report || E'FAIL: A read the reports\n';
  exception when insufficient_privilege then
    report := report || E'PASS: A can''t read reports\n';
  end;

  -- Logged out ----------------------------------------------------------------
  reset role;
  perform set_config('request.jwt.claims', '', true);
  set local role anon;
  foreach t in array calls loop
    begin
      execute t;
      report := report || 'FAIL: logged out, ran ' || t || E'\n';
    exception when insufficient_privilege then
      report := report || 'PASS: logged out, refused: ' || split_part(split_part(t, '(', 1), '.', 2) || E'\n';
    end;
  end loop;

  -- The secret key: reading the themes, for moderators, and nothing more ------------
  reset role;
  if pg_has_role('service_role', 'member') then
    set local role service_role;
    select count(*) into n from public.experience_themes;
    report := report || case when n = 6 then 'PASS' else 'FAIL' end
      || E': the secret key can read the six themes, for moderators\n';
    foreach t in array array['private.experience_settings', 'private.area_agreements',
      'private.experience_consents', 'private.experience_preferences'] loop
      begin
        execute format('select 1 from %s limit 1', t);
        report := report || 'FAIL: the secret key read ' || t || E'\n';
      exception when insufficient_privilege then
        report := report || 'PASS: the secret key can''t read ' || t || E'\n';
      end;
    end loop;
    begin
      update public.experience_themes set is_active = false where id = 'elegant_lounge';
      report := report || E'FAIL: the secret key changed a theme\n';
    exception when insufficient_privilege then
      report := report || E'PASS: the secret key can''t change a theme\n';
    end;
    begin
      perform public.get_area_status();
      report := report || E'FAIL: the secret key called a player function\n';
    exception when insufficient_privilege then
      report := report || E'PASS: the secret key can''t call the player functions\n';
    end;
  else
    report := report || E'SKIP: this login can''t act as the secret key; step 9, rows 6 and 9, check its rights\n';
  end if;
  reset role;

  raise exception E'Finished: % passed, % failed. Nothing was saved.\n%',
    (length(report) - length(replace(report, 'PASS:', ''))) / 5,
    (length(report) - length(replace(report, 'FAIL:', ''))) / 5,
    report;
end;
$$;
```

Expect a message starting **"Finished: 46 passed, 0 failed. Nothing was saved."** Any line starting `FAIL` is a problem: send the message to the developer. To confirm nothing was saved, run `select count(*) from public.player_reports;`: it should be as in step 1.

### 12. The dashboard's advisor

Open **Advisors > Security Advisor** and refresh it. After Step 5 the test project showed 73 findings, of three kinds. After Step 6 it should show 91, of the same three kinds. These numbers haven't been seen on a Supabase project yet: the test project will be the first to show them.

- **"RLS Enabled No Policy"**, an information notice, for 27 tables: the 22 from before, `experience_themes` in `public`, and 4 in `private` (`experience_settings`, `area_agreements`, `experience_consents` and `experience_preferences`). Intended: row level security is on and players have no rights on them. Everything goes through the functions.
- **"Signed-In Users Can Execute SECURITY DEFINER Function"**, a warning, for each function players call: 63 of them, 13 more than before. Intended too: these functions are how players reach the tables, and each checks who's calling and what they may do.
- **"Leaked Password Protection Disabled"**, once, if that setting is still off. Not from the migrations.

**Not expected:** anything else naming the new tables or functions, such as a mutable search path, a table without row level security, or a function logged-out visitors can call. Send those to the developer.

## Regenerate the database types

`src/types/database.ts` was written by hand for Step 6, to match the new migrations: they aren't on any Supabase project yet, so it couldn't be generated. Once they're applied, generate it from that project, as in Steps 3 to 5. In PowerShell, from the project folder:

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

- **If `npm run check` passes,** the code agrees with the real database. `git diff src/types/database.ts` shows what changed: expect only order and layout, and perhaps an argument shown as optional or not. Keep it with `git commit -am "Generate the database types after Step 6"`.
- **If it fails,** put the previous file back with `git restore src/types/database.ts`, and send the developer the error.
- **If the file doesn't start with `export type Json`** under the header, the command printed something extra or failed. Put the previous file back the same way, and run it again.

## Test it with two accounts

The area's switch is off, so this checks that nothing else changed. The area can only be tried with it on, which happens only on the test project: see [validating on a test project](test-project-validation.md#7-try-the-18-area-on-the-test-project-only).

Run the app with `npm run dev`. Use two accounts, Player 1 and Player 2, in two separate browser sessions, such as a normal Chrome window and an Incognito one.

- [ ] Log in as Player 1: it lands on **Play**, as before.
- [ ] Type `/area` after the address: "The 18+ area isn't open", with who can enter and the privacy notes, and no themes.
- [ ] Type `/matches`: "Matches come with discovery", as before, and no link to the area.
- [ ] Type `/companion`: "Rubi isn't available", as before.
- [ ] **Play against the computer** at Tic-tac-toe, to the end.
- [ ] Player 1 creates an invitation, and Player 2 opens the link and accepts. A room opens with the card game. Both say they're ready, draw a card, and play to the end.
- [ ] Profile, language, country and availability work as before.
- [ ] Step 11 above passed.

## If something goes wrong

| What happens                                    | What to do                                                                                                                                      |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 4 or 6 lists migrations other than the two | Stop. Don't push. Send the output to the developer.                                                                                             |
| The backup in step 5 fails                      | Don't go on without one unless the dashboard shows a recent backup. Send the error, without the connection string's password, to the developer. |
| The push stops with an error                    | Copy the whole output. Run step 9 to see what's in place, and send both to the developer. Don't run the push again until then.                  |
| Step 9 shows a `false`                          | Note which row, and send it to the developer.                                                                                                   |
| Step 11 shows a `FAIL`                          | Send the message to the developer. The switch is off, so nobody can use what failed in the meantime.                                            |
| The app misbehaves                              | Reload it. The app works with or without these migrations.                                                                                      |

A file that fails is rolled back on its own: nothing of it stays, and it isn't recorded as applied. If the first is applied and the second fails, the first stays: the app works either way, and the area is off. Don't push again before the developer has seen the error.

### Rolling back

Only if Step 6 has to be taken away again, and only after the backup in step 5. With the switch off, nobody has entered the area, so nothing of the players' is lost.

[`rollback.sql`](rollback.sql), in this folder, undoes both migrations, newest first, as each file's header describes, in one transaction: if any line fails, nothing changes. It deletes every experience, with its messages and consents, and every agreement and preference. **Reports are kept:** one made with the area's reasons, or from an experience, becomes "other safety" from a match, and the moderator's note says what it was.

1. In the SQL editor, paste the whole of `rollback.sql` and run it. It should end with "Success. No rows returned".
2. Tell the CLI they're no longer applied:

   ```powershell
   npx supabase@3 migration repair --status reverted 20261217120000 20261217130000 --remote=<project-id>
   npx supabase@3 migration list --remote=<project-id>
   ```

   The two should now be only in this folder's column.

3. Take the two files out of `supabase/migrations`, so a later push doesn't apply them again:

   ```powershell
   New-Item -ItemType Directory -Force supabase\rolled-back | Out-Null
   git mv supabase/migrations/20261217120000_add_themed_experiences.sql supabase/rolled-back/
   git mv supabase/migrations/20261217130000_connect_experiences_to_safety.sql supabase/rolled-back/
   ```

4. Run step 9's query from [Step 5's guide](../step-5/applying-migrations.md#9-the-checklist-query): all its rows should say `true` again. Rows 7 and 18 may say `false` once players have used Step 5's features, as that guide explains.
5. Put the database types back as they were before Step 6: `git restore --source=33404bd src/types/database.ts`, then `npm run check`.

The new build keeps working: it was tested against a database without Step 6. The older builds never used anything of Step 6. `rollback.sql` was carried out as written, as `postgres`, on a throwaway Postgres 17 copy with both migrations applied, experiences, consents, agreements, preferences and reports from the area. Afterwards its tables, columns, rights, functions, rules, triggers, constraints, indexes, switches and messages were identical to a copy that never had Step 6, and Step 6 applied again cleanly ([security review](testing-report.md#security-review)).

## When you're done

- `npx supabase@3 logout` removes the CLI's login from this computer, if you want.
- Keep the backup from step 5, the earlier ones, and the test project, as you asked.
- The area's switch stays off. [Security and privacy](security-and-privacy.md#switching-it-on) lists what has to happen before it's switched on.
