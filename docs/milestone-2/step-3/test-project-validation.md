# Validating the migrations on a test project

Milestone 2, Step 3. Written on 14 December 2026, for whoever applies the migrations: for now, the developer.

Before Step 3's migrations go on the live project, this rehearses the whole of [applying the migrations](applying-migrations.md) on a **separate, new Supabase project** with made-up accounts. The project is first brought to where the live one is now, with Milestone 1 and Step 2 and a game in progress; then Step 3 is applied to it exactly as it will be live.

It checks what the developer's tests couldn't, because they ran on Postgres on one computer, never on Supabase: Supabase's own roles and settings, the CLI's push, the dashboard's SQL editor and Security Advisor, live updates through Supabase's Realtime, generated types, and the backup. Allow about an hour and a half.

**Done on 14 December 2026.** The developer carried out parts 2 to 7 on `multifulgame-test`, with your permission, using made-up accounts only, then switched discovery off again. The live project wasn't touched. The results are in [the testing report](testing-report.md#on-a-real-supabase-test-project). Three things below were corrected after that run: what step 12 should show, where to run part 5 from, and keeping the waiting invitation's link. The test project hasn't been deleted yet: that's part 9.

## Rules

- **A new project, for this only.** Never point any of this at the live project's ID. Every command names the project, as `<test-project-id>`, so nothing goes to the wrong one by mistake.
- **Made-up accounts only.** Never copy real players, or anything from the live project, into it.
- **Age checks and the switch, only here.** Part 7 records age checks for the made-up accounts and switches discovery on, so the whole of Step 3 can be tried. That's only ever for this project. On the live project, discovery stays off and no age check is recorded until a real verification service exists.
- **Its password is its own.** Make a new one when the project is created, keep it in a password manager, and never reuse the live project's.
- **Delete it afterwards.** Part 9.

## 1. Make the test project

1. In the [Supabase dashboard](https://supabase.com/dashboard), **New project**, in the same organisation as the live one.
2. Name it `multifulgame-test`. Choose the same region as the live project.
3. **Generate a password**, and save it in your password manager.
4. **Create new project.** When it's ready, note its ID: the part before `.supabase.co` in **Project Settings > Data API**, or in the dashboard's address.

The free plan allows two active free projects. If you're already at the limit, pause a project you don't need for now, or ask before paying for one.

## 2. Settings, on the test project only

**Authentication > Sign In / Providers > Email:** turn off **Confirm email**, and save. The made-up accounts can then be used at once, with no email sent. Don't change this on the live project.

Then, under **Project Settings > API Keys**, copy the **publishable key**.

## 3. Bring it to where the live project is

The live project has the 17 migrations up to Step 2. So first apply those only, from a copy of the folder that has just those 17. In PowerShell, in the project folder:

```powershell
$step2 = "$env:TEMP\multifulgame-step-2"
Remove-Item -Recurse -Force $step2 -ErrorAction SilentlyContinue
New-Item -ItemType Directory -Force "$step2\supabase\migrations" | Out-Null
Get-ChildItem supabase\migrations\*.sql | Where-Object Name -lt '20261214' | Copy-Item -Destination "$step2\supabase\migrations"
(Get-ChildItem "$step2\supabase\migrations\*.sql").Count
```

The last line should print `17`. Then, from the copy:

```powershell
Push-Location $step2
npx supabase@3 link --project-ref <test-project-id>
npx supabase@3 db push --remote=<test-project-id> --skip-vault --dry-run
npx supabase@3 db push --remote=<test-project-id> --skip-vault
Pop-Location
```

Type the test project's password if it's asked for. On 14 December it wasn't: the CLI connected with a temporary login of its own. The dry run should list the 17 migrations, from `20261210120000_create_profiles.sql` to `20261213130000_translate_cards.sql`, and nothing from `20261214`. Then the push applies them.

## 4. Make some players, as on the live project

Point the app at the test project, without touching `.env.local`. Make a file named `.env.testproject.local` in the project folder, with the test project's details:

```
VITE_SUPABASE_URL=https://<test-project-id>.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=<the test project's publishable key>
```

It's left out of Git, like every `.env` file but `.env.example`. Then run the app against it:

```powershell
npm run dev -- --mode testproject
```

In two browser sessions, such as a normal Chrome window and an Incognito one:

- [ ] Register **Player 1** and **Player 2**, with made-up addresses you control or that don't exist, such as `player1@example.com`. No email is sent. Finish both profiles: a username and an avatar.
- [ ] Player 1 creates an invitation, Player 2 accepts it, both say they're ready, and Player 1 draws a card. Leave the game there, in progress.
- [ ] Player 1 creates another invitation, and leaves it unanswered. **Copy its link and keep it** in a note: the app shows a link only when it's made, and part 6 needs this one.

That's the live project in miniature: players, a game in progress, and an invitation waiting. Stop the app with Ctrl+C.

## 5. Apply Step 3, exactly as it'll be done live

Now follow [applying the migrations](applying-migrations.md) from step 1 to step 12, writing `<test-project-id>` wherever it says `<project-id>`.

Run it from a copy of the project folder's `supabase` folder, as in part 3 but with all 21 migrations, and skip step 3's `link`. Every command names the project anyway, and this folder then stays linked to the live project. That's how it was done on 14 December. From the project folder itself, step 3 points it at the test project, and part 9 points it back.

- [ ] **Step 1:** the counts. Expect 2 accounts, 2 profiles, 2 invitations, 1 room, 1 game and 24 cards.
- [ ] **Step 3:** skipped, from the copy. From the project folder itself, `link` points the folder at the test project.
- [ ] **Step 4:** 17 in both columns, and the four Step 3 migrations only in this folder's.
- [ ] **Step 5:** make the backup with `pg_dump`, as described there, from the test project's Session pooler string. This is the place to find out whether it works: the `pg_restore --list` line should find `TABLE DATA public profiles`.
- [ ] **Step 6:** the dry run lists exactly the four, in order.
- [ ] **Step 7:** the push.
- [ ] **Step 8:** 21 in both columns, nothing left to apply.
- [ ] **Step 9:** all 18 rows `true`.
- [ ] **Step 10:** the same counts as step 1.
- [ ] **Step 11:** "Finished: 38 passed, 0 failed. Nothing was saved." Afterwards, the game from part 4 is still in progress.
- [ ] **Step 12:** the Security Advisor shows only the three kinds of finding that step 12 of the guide expects: "RLS Enabled No Policy", "Signed-In Users Can Execute SECURITY DEFINER Function" and "Leaked Password Protection Disabled".

## 6. Check the types, and the app with discovery off

**The types.** Run the commands under [regenerate the database types](applying-migrations.md#regenerate-the-database-types), with `--remote=<test-project-id>`. If `npm run check` passes, the hand-written types match a real Supabase project. Either way, put the file back with `git restore src/types/database.ts`: the types are generated again from the live project once Step 3 is applied there.

**The app.** Run `npm run dev -- --mode testproject` again, and go through [test it with two accounts](applying-migrations.md#test-it-with-two-accounts) with Player 1 and Player 2:

- [ ] the game from part 4 carries on where it was left, and can be played to the end;
- [ ] the invitation left waiting can still be accepted, by Player 2 opening the link you kept;
- [ ] everything in that checklist.

## 7. Try the whole of Step 3, on the test project only

This switches discovery on and records a passed age check for the two made-up players, so they can find each other. **Run it on the test project only.** Before running it, check the project's name at the top of the dashboard: it must be `multifulgame-test`. As a second guard, it refuses to run on a project with any account more than a day old, which the live project has.

```sql
-- TEST PROJECT ONLY. Records age checks for two made-up players and switches
-- discovery on, so the whole of Step 3 can be tried. Never run it on the live
-- project.
do $$
begin
  if (select min(created_at) from auth.users) < now() - interval '1 day' then
    raise exception 'This project has accounts more than a day old. It isn''t the test project: stop.';
  end if;

  insert into public.age_verifications (user_id, provider, provider_reference, method, outcome)
  select p.id, 'made-up-for-testing', 'test-' || p.id, 'facial_estimation', 'passed'
  from public.profiles p
  where p.username in ('<player 1>', '<player 2>');

  update private.feature_switches set enabled = true, updated_at = now() where name = 'discovery';
end;
$$;
```

Then, with the app running in test mode:

- [ ] Both reload the app: Discover and Matches appear in the navigation.
- [ ] Each opens **Discover**, chooses a language and **Show me**. Player 1 sees Player 2's card, and the other way round. From then on, logging in lands on Discover.
- [ ] Player 1 likes Player 2, and Player 2 likes Player 1: the pop-up appears on both screens, at once, and each has one match.
- [ ] Player 1 reports Player 2 from the match. The report is listed in Player 1's Profile, as **Received**.
- [ ] In the SQL editor, follow [the moderator workflow](security-and-privacy.md#the-moderator-workflow): the queue lists the report; suspend Player 2 with query 3a. On Player 1's Matches screen, the match disappears within a few seconds, without reloading. Player 2 can't create an invitation: "Your account can’t do this right now."
- [ ] Try to record a suspension that starts tomorrow, by adding `starts_at` with `now() + interval '1 day'` to query 3a: it's refused with "A suspension or ban can't start in the future."
- [ ] Lift it with query 5: the match comes back for Player 1, and Player 2 can invite again.
- [ ] Player 1 blocks Player 2 from the match: it disappears for both, and Player 2 can't open Player 1's invitation links.

Then switch it off again. After a reload, Discover says it isn't open, for both:

```sql
update private.feature_switches set enabled = false, updated_at = now() where name = 'discovery';
```

## 8. What to send the developer

- the outputs of steps 4, 6 and 8 of the guide;
- the message from step 11;
- anything in the Security Advisor besides the three kinds step 12 expects;
- whether the backup worked;
- whether `npm run check` passed with the generated types;
- any box above that couldn't be ticked, with what happened.

Nothing else: no keys, passwords or connection strings.

## 9. Tidy up

```powershell
Remove-Item .env.testproject.local
Remove-Item -Recurse -Force "$env:TEMP\multifulgame-step-2"
git status --short
```

`git status` should show nothing changed, unless you kept generated types on purpose.

On 14 December, the test project and `.env.testproject.local` were kept until you decide, and the screenshots were kept in [test-project-screenshots](test-project-screenshots/). The backup was made in the developer's temporary folder, which has since been emptied, so there's none to delete. The project folder was never pointed at the test project, so it's still linked to the live one.

- **Delete the backup** you made of the test project, in `Documents\multifulgame-backups`.
- **Delete the test project:** **Project Settings > General > Delete project**. That deletes the made-up accounts and everything else in it.
- **Point the folder back at the live project** before anything else: step 3 of [applying the migrations](applying-migrations.md#3-connect-this-folder-to-the-project) does it, with the live project's ID.
