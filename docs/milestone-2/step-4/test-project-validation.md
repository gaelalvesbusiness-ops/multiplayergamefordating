# Validating the migrations on a test project

Milestone 2, Step 4. Written on 14 December 2026, for whoever applies the migrations: for now, the developer.

Before Step 4's migrations go on the live project, this rehearses the whole of [applying the migrations](applying-migrations.md) on the **separate test project**, `multifulgame-test`, with made-up accounts. Then, on the test project only, discovery is switched on so that every part of Step 4 can be tried through Supabase itself.

It checks what the developer's tests couldn't, because they ran on Postgres on one computer: Supabase's own roles and settings, the CLI's push, the dashboard's SQL editor and Security Advisor, live updates through Supabase's Realtime, generated types, and the backup. Allow about two hours.

**Carried out on 14 December 2026**, with your approval, on `multifulgame-test` only: every part below, by the developer, through the CLI, the database and two browsers, with made-up players. The results, and the tests added to it, are in [the testing report](testing-report.md#on-the-real-supabase-test-project). Running it corrected four things in the guides, all now fixed: step 11 of [the apply guide](applying-migrations.md) reports 28 checks, not 27; part 6 below makes a request run out by moving only when it expires; "What's stored" allows for the id Supabase Realtime adds to every message; and [query 7](security-and-privacy.md#for-moderators) reads both conversations and gestures. None needed a change to the migrations or the app.

## Rules

- **The test project only.** Never point any of this at the live project's ID. Every command names the project, as `<test-project-id>`, so nothing goes to the wrong one by mistake. Check the name at the top of the dashboard before running any SQL: it must be `multifulgame-test`.
- **Made-up accounts only,** with addresses ending `@example.com`, as in Step 3. Never copy real players, or anything from the live project, into it.
- **Age checks and the switch, only here.** Part 6 records age checks for made-up accounts and switches discovery on. That's only ever for this project. It refuses to run on a project with any account whose address doesn't end `@example.com`, as the live project's do.
- **Its password is its own,** in your password manager. Never the live project's.
- **Keep it afterwards,** as you asked. Part 7 switches discovery off again.

## 1. Where the test project is

Step 3 left it with the 21 migrations the live project has, made-up players in three languages (each with a made-up age check), and discovery switched off. If it has been deleted since, make it again with [Step 3's procedure](../step-3/test-project-validation.md), parts 1 to 5, with all 21 migrations, and three made-up players.

In the test project's SQL editor, check:

```sql
-- TEST PROJECT: who's there, and whether discovery is off. Reads only.
select p.username, u.email like '%@example.com' as made_up,
       exists (select 1 from public.age_verifications v where v.user_id = p.id) as age_check
from public.profiles p join auth.users u on u.id = p.id
order by p.created_at;
select enabled as discovery_on from private.feature_switches where name = 'discovery';
```

Every row should say `made_up` is `true`, and `discovery_on` should be `false`. Choose three players with finished profiles: **Player 1**, **Player 2** and **Player 3**. Better if two use different languages, such as Portuguese and English.

## 2. Point the app at it

`.env.testproject.local`, from Step 3, has the test project's address and publishable key. It's left out of Git. Check it's there, then run the app against it:

```powershell
Test-Path .env.testproject.local
npm run dev -- --mode testproject
```

## 3. Something to keep

So the migrations meet the live project in miniature: in two browser sessions, such as a normal Chrome window and an Incognito one:

- [ ] Player 1 creates an invitation, Player 2 accepts it, both say they're ready, and Player 1 draws a card. Leave the game there, in progress.
- [ ] Player 1 creates another invitation, and leaves it unanswered. Copy its link into a note: part 5 needs it.

Stop the app with Ctrl+C.

## 4. Apply Step 4, exactly as it'll be done live

Follow [applying the migrations](applying-migrations.md) from step 1 to step 12, writing `<test-project-id>` wherever it says `<project-id>`.

Run it from a copy of the project folder's `supabase` folder, and skip step 3's `link`, as in Step 3. Every command names the project anyway, and this folder then stays linked to the live project:

```powershell
$copy = "$env:TEMP\multifulgame-step-4"
New-Item -ItemType Directory -Force $copy | Out-Null
Copy-Item -Recurse -Force supabase $copy
Set-Location $copy
```

- [ ] **Step 1:** note the counts. `discovery_on` is `false`.
- [ ] **Step 3:** skipped, from the copy.
- [ ] **Step 4:** 21 in both columns, and the three Step 4 migrations only in this folder's.
- [ ] **Step 5:** the backup with `pg_dump`, from the test project's Session pooler string. The `pg_restore --list` line should find `TABLE DATA public matches`.
- [ ] **Step 6:** the dry run lists exactly the three, in order.
- [ ] **Step 7:** the push.
- [ ] **Step 8:** 24 in both columns, nothing left to apply.
- [ ] **Step 9:** all 17 rows `true`.
- [ ] **Step 10:** the same counts as step 1.
- [ ] **Step 11:** "Finished: 28 passed, 0 failed. Nothing was saved." Afterwards, the game from part 3 is still in progress.
- [ ] **Step 12:** the Security Advisor shows only the three kinds of finding that step 12 of the guide expects. Note how many "Signed-In Users Can Execute SECURITY DEFINER Function" warnings there are: 37 are expected.

Go back to the project folder with `Set-Location` before part 5.

## 5. The types, and the app with discovery off

**The types.** Generate them from the test project into a scratch file, and compare, without changing the project's file:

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
git restore src/types/database.ts
```

- [ ] `npm run check` passes with the generated types. `git diff` shows only order and layout.
- [ ] `git restore` put the hand-edited file back. (Once the live project has them, the guide's own step generates them from there.)

**The app, with discovery off.** `npm run dev -- --mode testproject`, then [the two-account test](applying-migrations.md#test-it-with-two-accounts) from the guide, with Players 1 and 2:

- [ ] Every box there can be ticked.
- [ ] Player 2 opens the link from part 3, and accepts it: a room opens, and Player 1 is told. An invitation made before Step 4 works after it.

## 6. Try the whole of Step 4, on the test project only

This switches discovery on, and records a made-up age check for any of the three players who hasn't one. **Run it on the test project only.** Check the project's name at the top of the dashboard first. It refuses to run if any account's address doesn't end `@example.com`.

```sql
-- TEST PROJECT ONLY. Records made-up age checks for three made-up players, if they
-- have none, and switches discovery on, so the whole of Step 4 can be tried. Never
-- run it on the live project: it refuses to run where any account isn't made up.
do $$
begin
  if exists (select 1 from auth.users where email is null or email not like '%@example.com') then
    raise exception 'This project has accounts that aren''t made up. It isn''t the test project: stop.';
  end if;

  insert into public.age_verifications (user_id, provider, provider_reference, method, outcome)
  select p.id, 'made-up-for-testing', 'test-step-4-' || p.id, 'facial_estimation', 'passed'
  from public.profiles p
  where p.username in ('<player 1>', '<player 2>', '<player 3>')
    and not private.is_verified_adult(p.id);

  update private.feature_switches set enabled = true, updated_at = now() where name = 'discovery';
end;
$$;
```

Then, with the app running in test mode, Player 1 and Player 2 in two browser sessions, ideally in different languages:

**A match.**

- [ ] Both reload: Discover and Matches are in the navigation. If they have no active match, each opens **Discover**, chooses **Show me**, and they like each other. The pop-up appears for both. (Step 3 ended with a block between two of them: choose two who haven't blocked each other.)

**Asking and answering.**

- [ ] Player 1 opens the match: "Do something together", with Conversation, Friendly gestures and Card game. Nothing else is offered.
- [ ] Player 1 asks to chat. Their card says it's waiting, and until when. Within a few seconds, Player 2, elsewhere in the app, is told "Player 1 wants to chat with you.", and the Matches link counts it.
- [ ] Player 2 opens it and accepts: the conversation opens. Player 1 is told, and can open it too.
- [ ] Player 2 asks for gestures; Player 1 says **Not now**. Player 2's card says so, and that they can ask again in about an hour: the button stays disabled.
- [ ] Player 1 asks for gestures; before Player 2 answers, Player 1 withdraws it. Player 2 is told.

**Chatting, each in their own language.**

- [ ] Each sends a quick reply, and a message from a category. Each reads the other's in their own language.
- [ ] Player 1 switches language in the header: the whole history changes language at once, and back.
- [ ] Player 2 reloads: the history and the choices come back.
- [ ] Player 2 turns the network off (Chrome's DevTools, **Network**, **Offline**). Player 1 sends a message. Player 2 sends one: it says "Not sent." Player 2 turns the network back on: Player 1's message arrives, and **Try again** sends Player 2's, once.
- [ ] On Matches, a match with a new message shows a count, until the conversation is opened.

**The card game.**

- [ ] On the conversation screen, Player 1 invites Player 2 to play. Player 2 accepts from their conversation screen: they go straight to a private room. Player 1 is told "… accepted. Your room is open.", and **View** takes them there.
- [ ] Both say they're ready and play a turn, with the cards in each one's language.
- [ ] While Player 2 is in the room, Player 1 sends a message from the conversation: Player 2 isn't interrupted, and sees the count after leaving the room.
- [ ] Player 1 ends the game from the match screen: the room closes for both.

**Running out of time.** In the SQL editor, make a waiting request run out. First Player 2 invites Player 1 to play the card game again, and nobody answers. (Not gestures: Player 1 said **Not now** to those, so Player 2 can't ask for them again for about an hour.) Wait a few seconds, then:

```sql
-- TEST PROJECT ONLY: makes every waiting request look as if its time ran out a moment ago.
-- Only the expiry moves: moving when it was made would put it behind earlier ones.
update public.interactions
set expires_at = now() - interval '1 second'
where status = 'pending' and created_at < now() - interval '2 seconds';
```

- [ ] After a reload, both see that the request expired, and either can ask again.

**What's stored.** Run this: every message is an id, and every live update was empty.

```sql
-- TEST PROJECT: what was stored and sent. Reads only.
select i.kind,
       case when i.status = 'pending' and i.expires_at <= now() then 'expired' else i.status end as status,
       i.closed_reason, count(m.id) as messages,
       string_agg(distinct m.message_id, ', ') as message_ids
from public.interactions i left join public.interaction_messages m on m.interaction_id = i.id
group by i.id order by min(i.created_at);
select event, payload - 'id' as payload_without_its_id,
       bool_and(payload ->> 'id' = id::text) as id_is_the_message_own, count(*)
from realtime.messages where event = 'interactions' group by 1, 2;
```

- [ ] `message_ids` are ids such as `greetings.hello`, never text.
- [ ] The second result has one row, with `payload_without_its_id` `{}` and `id_is_the_message_own` `true`. Supabase Realtime gives every message it stores an `id` of its own, a random one, the same as the message's row; it names no player, match or interaction. (Realtime keeps its messages for a few days only.)

**Safety.**

- [ ] Player 1 reports Player 2 from the conversation, without blocking. In the SQL editor, [query 7](security-and-privacy.md#for-moderators), with the report's id from Step 3's query 1, lists the conversation's messages as ids.
- [ ] Suspend Player 2 with Step 3's [query 3a](../step-3/security-and-privacy.md#each-day). Within a few seconds, the match disappears for Player 1. Player 2's conversation is gone, and they can't ask for anything. Lift it with query 5: the match comes back, with its history; the conversation has ended, and either can ask again.
- [ ] Close the report with query 4.
- [ ] Player 1 blocks Player 2 from the conversation: Player 1 goes back to Matches, which says so. For Player 2, the match and the conversation are gone, as if removed.
- [ ] Player 3 and Player 1 match, if they haven't, and chat. Player 3 deletes their account from Profile. For Player 1, the match and the conversation disappear.

## 7. Switch discovery off again

```sql
update private.feature_switches set enabled = false, updated_at = now() where name = 'discovery';
```

- [ ] After a reload, Discover says it isn't open, for both, and a match's address says it isn't available.

The made-up age checks stay, on the test project only.

## 8. What to send the developer

- the outputs of steps 4, 6 and 8 of the guide;
- the message from step 11;
- anything in the Security Advisor besides the three kinds step 12 expects, and the number of warnings;
- whether the backup worked;
- whether `npm run check` passed with the generated types;
- any box above that couldn't be ticked, with what happened.

Nothing else: no keys, passwords or connection strings.

## 9. Tidy up

```powershell
Remove-Item -Recurse -Force "$env:TEMP\multifulgame-step-4"
git status --short
```

`git status` should show nothing changed.

- **Keep the test project and `.env.testproject.local`,** as you asked, with discovery off.
- **Delete the backup** of the test project from part 4, in `Documents\multifulgame-backups`, once you're done with it. Keep the live project's backups.
- The project folder was never pointed at the test project, so it's still linked to the live one.
