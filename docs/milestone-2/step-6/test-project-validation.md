# Validating the migrations on a test project

Milestone 2, Step 6. Written on 15 December 2026, for whoever applies the migrations: for now, the developer, and only with your approval.

> **Update, Step 7 (15 December 2026).** This was carried out, with Step 7's migrations, following [Step 7's guide](../step-7/applying-migrations.md). The results are in [Step 7's test-project validation](../step-7/test-project-validation.md). Where this page says it hasn't been done, that's no longer so.

Before Step 6's migrations go on the live project, this rehearses the whole of [applying the migrations](applying-migrations.md) on the **separate test project**, `multifulgame-test`, with made-up accounts. Then, on the test project only, the 18+ area is switched on and two made-up players are given made-up strong age checks, so that every part of Step 6 can be tried through Supabase itself.

It checks what the developer's tests couldn't, because they ran on Postgres on one computer:

- Supabase's own roles and settings;
- the CLI's push;
- the dashboard's SQL editor and Security Advisor;
- live updates through Supabase's Realtime;
- generated types;
- the backup.

Allow about two hours.

**Not carried out yet.** The brief said not to change the test project without your approval, so this is the procedure only. Every SQL block in it was run on a throwaway Postgres on this computer ([the guides' SQL](testing-report.md#the-guides-sql)), but nothing here has touched the test project.

## Rules

- **The test project only.** Never point any of this at the live project's ID. Every command names the project, as `<test-project-id>`, so nothing goes to the wrong one by mistake. Check the name at the top of the dashboard before running any SQL: it must be `multifulgame-test`.
- **Made-up accounts only,** with addresses ending `@example.com`, as in Steps 3 to 5. Never copy real players, or anything from the live project, into it.
- **Made-up age checks and the area's switch, only here.** Part 7 records made-up strong age checks for two made-up players, and switches discovery, Tic-tac-toe and the 18+ area on. That's only ever for this project. It refuses to run on a project with any account whose address doesn't end `@example.com`, as the live project's do.
- **No AI provider, and no costs.** Step 6 has no AI. The companion stays off.
- **Its password is its own,** in your password manager. Never the live project's.
- **Keep it afterwards,** as you asked. Part 8 switches everything off again.

## 1. Where the test project is

Step 5 left it with the 27 migrations the live project has, made-up players in three languages, each with a made-up basic age check, and every switch off. If it has been deleted since, make it again with [Step 3's procedure](../step-3/test-project-validation.md), parts 1 to 5, then apply Steps 4 and 5 as their guides say, with three made-up players.

In the test project's SQL editor, check:

```sql
-- TEST PROJECT: who's there, their age checks, and the switches. Reads only.
select p.username, u.email like '%@example.com' as made_up,
       exists (select 1 from public.age_verifications v where v.user_id = p.id) as age_check,
       exists (select 1 from public.age_verifications v
               where v.user_id = p.id and v.assurance = 'high') as strong_check
from public.profiles p join auth.users u on u.id = p.id
order by p.created_at;
select name, enabled from private.feature_switches order by name;
```

Every row should say `made_up` is `true`, and every switch should be `false`. None should have a strong check yet.

Choose three players with finished profiles, without a block between any two of them: **Player 1**, **Player 2** and **Player 3**. Better if Players 1 and 2 use different languages, such as Portuguese and Spanish. Players 1 and 2 will get strong checks; Player 3 keeps only the basic one, to see the area refuse it.

## 2. Point the app at it

`.env.testproject.local`, from Step 3, has the test project's address and publishable key. It's left out of Git. Check it's there, then run the app against it:

```powershell
Test-Path .env.testproject.local
npm run dev -- --mode testproject
```

## 3. Something to keep

So the migrations meet the live project in miniature: in two browser sessions, such as a normal Chrome window and an Incognito one:

- [ ] Player 1 creates an invitation, Player 2 accepts it, both say they're ready, and Player 1 draws a card. Leave the game there, in progress.

Stop the app with Ctrl+C.

## 4. Apply Step 6, exactly as it'll be done live

Follow [applying the migrations](applying-migrations.md) from step 1 to step 12, writing `<test-project-id>` wherever it says `<project-id>`.

Run it from a copy of the project folder's `supabase` folder, and skip step 3's `link`, as in Steps 3 to 5. Every command names the project anyway, and this folder then stays linked to the live project:

```powershell
$copy = "$env:TEMP\multifulgame-step-6"
New-Item -ItemType Directory -Force $copy | Out-Null
Copy-Item -Recurse -Force supabase $copy
Set-Location $copy
```

- [ ] **Step 1:** note the counts. `switches_on` is `0`.
- [ ] **Step 3:** skipped, from the copy.
- [ ] **Step 4:** 27 in both columns, and the two Step 6 migrations only in this folder's.
- [ ] **Step 5:** the backup with `pg_dump`, from the test project's Session pooler string. The `pg_restore --list` line should find `TABLE DATA public ai_conversations`.
- [ ] **Step 6:** the dry run lists exactly the two, in order.
- [ ] **Step 7:** the push.
- [ ] **Step 8:** 29 in both columns, nothing left to apply.
- [ ] **Step 9:** all 15 rows `true`.
- [ ] **Step 10:** the same counts as step 1.
- [ ] **Step 11:** "Finished: 46 passed, 0 failed. Nothing was saved." Afterwards, the game from part 3 is still in progress.
- [ ] **Step 12:** the Security Advisor shows only the three kinds of finding that step 12 of the guide expects. Note how many of each: the guide expects 27 information notices, 63 warnings for functions players call, and Auth's leaked-password warning, but nobody has seen them on Supabase yet.

Go back to the project folder with `Set-Location` before part 5.

## 5. The types, and the app with the switch off

**The types.** The project's `src/types/database.ts` was written by hand for Step 6. Generate it from the test project and compare:

```powershell
[Console]::OutputEncoding = [Text.Encoding]::UTF8
$types = npx supabase@3 gen types typescript --remote=<test-project-id> --schema public
$header = "// Generated from the database by the Supabase CLI. Don't edit by hand; see README.md."
$text = "$header`n`n$(($types -join "`n").Trim())`n"
Copy-Item src\types\database.ts "$env:TEMP\database.hand.ts"
[IO.File]::WriteAllText((Resolve-Path src\types\database.ts).Path, $text, (New-Object Text.UTF8Encoding $false))
npm run format
npm run check
git diff --stat src/types/database.ts
```

- [ ] `npm run check` passes with the generated types.
- [ ] `git diff src/types/database.ts` shows only order and layout, or an argument shown as optional or not. Send the developer the diff either way.
- [ ] Then `git restore src/types/database.ts`. (Once the live project has the migrations, the guide's own step generates them from there.)

**The app, with the switch off.** `npm run dev -- --mode testproject`, then [the two-account test](applying-migrations.md#test-it-with-two-accounts) from the guide, with Players 1 and 2:

- [ ] Every box there can be ticked.
- [ ] In DevTools, **Network**, no request is refused (no 400 or 404 in red) while moving around the app.

## 6. Nothing to deploy

Step 6 has no server function. Skip to part 7.

## 7. Try the 18+ area, on the test project only

This records a made-up strong age check for Players 1 and 2, if they haven't had one in the last 23 hours, and switches discovery, Tic-tac-toe and the 18+ area on. The area only counts a strong check from the last 24 hours, so run it again if testing goes on into another day. **Run it on the test project only.** Check the project's name at the top of the dashboard first. It refuses to run if any account's address doesn't end `@example.com`.

```sql
-- TEST PROJECT ONLY. Records made-up strong age checks for two made-up players, if they
-- haven't had one in the last 23 hours, and switches discovery, Tic-tac-toe and the 18+
-- area on. Never run it on the live project: it refuses to run where any account isn't
-- made up.
do $$
begin
  if exists (select 1 from auth.users where email is null or email not like '%@example.com') then
    raise exception 'This project has accounts that aren''t made up. It isn''t the test project: stop.';
  end if;

  insert into public.age_verifications
    (user_id, provider, provider_reference, method, outcome, assurance)
  select p.id, 'made-up-for-testing',
         'test-step-6-' || p.id || '-' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISS'),
         'document_liveness', 'passed', 'high'
  from public.profiles p
  where p.username in ('<player 1>', '<player 2>')
    and not exists (
      select 1 from public.age_verifications v
      where v.user_id = p.id and v.provider = 'made-up-for-testing' and v.assurance = 'high'
        and v.outcome = 'passed' and v.checked_at > now() - interval '23 hours'
    );

  update private.feature_switches set enabled = true, updated_at = now()
  where name in ('discovery', 'tic_tac_toe', 'adult_area');
end;
$$;
```

Then, with the app running in test mode, Players 1 and 2 in two browser sessions, ideally in different languages:

**A match.**

- [ ] Both reload: Discover and Matches are in the navigation. If Players 1 and 2 have no active match, each opens **Discover**, chooses **Show me**, and they like each other.
- [ ] **Matches** has a link to the 18+ area.

**Who can enter.**

- [ ] As Player 3, in a third session: the area says a strong check is needed, and that the app can't do one yet. No themes, no agreement, and nothing on the page lets Player 3 mark themselves verified.
- [ ] As Player 1: the guidelines, and a box to agree. **Enter the 18+ area** without ticking it says why. Tick it and enter: Player 1's preferences, with invitations off until Player 1 chooses.
- [ ] Six themes, each with its name, description and what it offers, in Player 1's language.
- [ ] Player 1 turns invitations on and chooses two themes. Player 2 does the same, with one theme in common.

**An experience, with consent.**

- [ ] Player 1 opens the match: "Themed experience" offers only the theme they have in common, with the consent notice. **Invite** without ticking the box says to tick it first.
- [ ] Player 1 ticks it and invites. Within a few seconds, Player 2's Matches says an invitation is waiting.
- [ ] Player 2 opens the match: the invitation, with the same notice. Player 2 agrees and starts, and goes straight to the experience. Player 1's card says it's on, and Player 1 opens it when they choose.
- [ ] The experience has the theme's look and its own categories of messages, with **Boundaries** among them, and no box to type in. Each sends a message: it appears for the other within a second or two, in their own language.
- [ ] One player reloads: the experience comes back as it was, with its messages.
- [ ] Player 2 turns the network off (DevTools, **Network**, **Offline**). Player 1 sends a message. Player 2 turns it back on: the message appears.
- [ ] Player 2 leaves the experience, and confirms: it ends for both at once. Player 1 reads only "This experience has ended."

**A "not now", and the limits.**

- [ ] Player 1 invites again; Player 2 chooses **Not now**. Player 1 is told only that, with no reason.
- [ ] Player 1 invites again straight away: refused, saying to wait. (The cool-down is 24 hours: [the settings](consent-and-boundaries.md#limits-and-cool-downs) can shorten it on the test project if needed.)

**Safety.**

- [ ] They start another. Player 1 reports Player 2 from inside the experience, choosing "Didn’t respect consent or a limit", without blocking: "Thank you. Your report has been sent and will be reviewed." Nothing changes for Player 2, who isn't told.
- [ ] They start another. Player 1 reports Player 2 as seeming under 18: the experience ends at once for both, and Player 2's area now says "Your age needs to be confirmed". Close that report with Step 3's [query 4](../step-3/security-and-privacy.md#each-day), as `dismissed`: Player 2 can enter again.
- [ ] They start another. Suspend Player 2 with Step 3's [query 3a](../step-3/security-and-privacy.md#each-day): within a few seconds the experience ends for Player 1, without saying why. Lift it with query 5.
- [ ] Player 1 leaves the 18+ area from its page, and confirms: told so, and asked to agree again to come back. Player 2's match no longer offers Player 1 any theme.
- [ ] Player 1 comes back and chooses themes again. They start another. Switch the area off with the second query in [switching it on](security-and-privacy.md#switching-it-on): the experience ends for both, at once, and the area says it isn't open. Switch it on again with the first.
- [ ] [The moderators' queries](security-and-privacy.md#for-moderators): query 8 lists the reports, the under-18 one first if it's still open; query 9, for the consent report, shows the experience, both consents and its messages, and no typed text.

**What's stored.** Run this: experiences, consents and agreements hold times, versions and ids, preferences a yes or no and theme ids, and every live update was empty.

```sql
-- TEST PROJECT: what was stored and sent. Reads only.
select i.theme_id, i.status, i.closed_reason, i.accepted_at is not null as started,
       (select count(*) from private.experience_consents c where c.interaction_id = i.id) as consents,
       (select count(*) from private.experience_consents c
        where c.interaction_id = i.id and c.withdrawn_at is not null) as withdrawn,
       (select count(*) from public.interaction_messages m where m.interaction_id = i.id) as messages
from public.interactions i where i.kind = 'experience' order by i.created_at;
select a.guidelines_version, a.language, a.withdrawn_at is not null as withdrawn
from private.area_agreements a order by a.given_at;
select p.open_to_invitations, p.themes from private.experience_preferences p;
select event, payload - 'id' as payload_without_its_id,
       bool_and(payload ->> 'id' = id::text) as id_is_the_message_own, count(*)
from realtime.messages where topic like 'player:%' group by 1, 2;
```

- [ ] Each experience that started has 2 consents. One a player left has 1 withdrawn; one the database closed (the report, the suspension, the switch) has none withdrawn and `closed_reason` `unavailable`, or `restricted` for the suspension.
- [ ] Agreements show the version and language, and one withdrawn for when Player 1 left.
- [ ] The last result has a row for each kind of event, each with `payload_without_its_id` `{}` and `id_is_the_message_own` `true`, as in Steps 4 and 5.

**Deleting an account.**

- [ ] Players 1 and 2 start another. Player 2 deletes their account from Profile. Player 1's experience ends, and the match is gone. In the SQL editor, the first query of "What's stored" no longer lists any experience of Player 2's.

## 8. Switch everything off again

```sql
-- TEST PROJECT: every switch off again. Switching the area off closes every experience.
update private.feature_switches set enabled = false, updated_at = now()
where name in ('discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider', 'adult_area');
```

- [ ] After a reload, Matches has no link to the area, `/area` says it isn't open, and Discover says it isn't open.

The made-up age checks stay, on the test project only.

## 9. What to send the developer

- the outputs of steps 4, 6 and 8 of the guide;
- the message from step 11;
- the Security Advisor's findings, by kind, with how many of each;
- whether the backup worked;
- whether `npm run check` passed with the generated types, and the types' diff;
- any box above that couldn't be ticked, with what happened.

Nothing else: no keys, passwords or connection strings.

## 10. Tidy up

```powershell
Remove-Item -Recurse -Force "$env:TEMP\multifulgame-step-6"
git status --short
```

`git status` should show nothing changed.

- **Keep the test project and `.env.testproject.local`,** as you asked, with everything off.
- **Keep the backups** in `Documents\multifulgame-backups`, the test project's and the live project's, as you asked.
- The project folder was never pointed at the test project, so it's still linked to the live one.
