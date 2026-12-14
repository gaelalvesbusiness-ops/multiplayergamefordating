# Validating the migrations on a test project

Milestone 2, Step 5. Written on 14 December 2026, for whoever applies the migrations: for now, the developer, and only with your approval.

Before Step 5's migrations go on the live project, this rehearses the whole of [applying the migrations](applying-migrations.md) on the **separate test project**, `multifulgame-test`, with made-up accounts. Then, on the test project only, the switches are turned on, and the server function is deployed with the **test provider**, so that every part of Step 5 can be tried through Supabase itself, without paying for an AI provider.

It checks what the developer's tests couldn't, because they ran on Postgres on one computer: Supabase's own roles and settings, the CLI's push, the dashboard's SQL editor and Security Advisor, live updates through Supabase's Realtime, a real Edge Function with real logins, generated types, and the backup. Allow about two and a half hours.

**Not carried out yet.** The brief said not to change the test project without your explicit approval. Everything below is ready; its SQL was run on a throwaway Postgres 17 server set up the way Supabase is, with made-up players: see [the testing report](testing-report.md#the-guides-sql).

## Rules

- **The test project only.** Never point any of this at the live project's ID. Every command names the project, as `<test-project-id>`, so nothing goes to the wrong one by mistake. Check the name at the top of the dashboard before running any SQL: it must be `multifulgame-test`.
- **Made-up accounts only,** with addresses ending `@example.com`, as in Steps 3 and 4. Never copy real players, or anything from the live project, into it.
- **Age checks, the switches and test replies, only here.** Part 7 records age checks for made-up accounts, switches discovery, Tic-tac-toe and the companion on, and allows test replies. That's only ever for this project. It refuses to run on a project with any account whose address doesn't end `@example.com`, as the live project's do.
- **No AI provider, and no costs.** The server function runs with the test provider, which is free and runs inside the function. The `ai_provider` switch stays off, and no provider key is set anywhere.
- **Its password is its own,** in your password manager. Never the live project's.
- **Keep it afterwards,** as you asked. Part 8 switches everything off again.

## 1. Where the test project is

Step 4 left it with the 24 migrations the live project has, made-up players in three languages (each with a made-up age check), and discovery switched off. If it has been deleted since, make it again with [Step 3's procedure](../step-3/test-project-validation.md), parts 1 to 5, with all 24 migrations, and three made-up players.

In the test project's SQL editor, check:

```sql
-- TEST PROJECT: who's there, and whether discovery is off. Reads only.
select p.username, u.email like '%@example.com' as made_up,
       exists (select 1 from public.age_verifications v where v.user_id = p.id) as age_check
from public.profiles p join auth.users u on u.id = p.id
order by p.created_at;
select name, enabled from private.feature_switches order by name;
```

Every row should say `made_up` is `true`, and the only switch, `discovery`, should be `false`. Choose three players with finished profiles: **Player 1**, **Player 2** and **Player 3**. Better if two use different languages, such as Portuguese and English. Step 4 ended with a block between two players and one account deleted: choose players without a block between them, or make new ones with Step 3’s procedure, part 4.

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

## 4. Apply Step 5, exactly as it'll be done live

Follow [applying the migrations](applying-migrations.md) from step 1 to step 12, writing `<test-project-id>` wherever it says `<project-id>`.

Run it from a copy of the project folder's `supabase` folder, and skip step 3's `link`, as in Steps 3 and 4. Every command names the project anyway, and this folder then stays linked to the live project:

```powershell
$copy = "$env:TEMP\multifulgame-step-5"
New-Item -ItemType Directory -Force $copy | Out-Null
Copy-Item -Recurse -Force supabase $copy
Set-Location $copy
```

- [ ] **Step 1:** note the counts. `discovery_on` is `false`.
- [ ] **Step 3:** skipped, from the copy.
- [ ] **Step 4:** 24 in both columns, and the three Step 5 migrations only in this folder's.
- [ ] **Step 5:** the backup with `pg_dump`, from the test project's Session pooler string. The `pg_restore --list` line should find `TABLE DATA public interactions`.
- [ ] **Step 6:** the dry run lists exactly the three, in order.
- [ ] **Step 7:** the push.
- [ ] **Step 8:** 27 in both columns, nothing left to apply.
- [ ] **Step 9:** all 18 rows `true`.
- [ ] **Step 10:** the same counts as step 1.
- [ ] **Step 11:** "Finished: 50 passed, 0 failed. Nothing was saved." Afterwards, the game from part 3 is still in progress.
- [ ] **Step 12:** the Security Advisor shows only the three kinds of finding that step 12 of the guide expects. Note how many of each there are: 17 information notices and 48 warnings are expected, but have never been seen.

Go back to the project folder with `Set-Location` before part 5.

## 5. The types, and the app with the switches off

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

**The app, with the switches off.** `npm run dev -- --mode testproject`, then [the two-account test](applying-migrations.md#test-it-with-two-accounts) from the guide, with Players 1 and 2:

- [ ] Every box there can be ticked.
- [ ] Player 2 opens the link from part 3, and accepts it: a card room opens, and Player 1 is told. An invitation made before Step 5 works after it.
- [ ] In DevTools, **Network**, no request is refused (no 400 or 404 in red) while moving around the app.

## 6. The server function, with the test provider

This deploys `ai-companion` to the test project, with the free test provider. It needs [the Supabase CLI](#4-apply-step-5-exactly-as-itll-be-done-live) logged in, and nothing else: `--use-api` bundles it on Supabase's side, without Docker.

```powershell
npx supabase@3 secrets set --remote=<test-project-id> AI_PROVIDER=mock AI_MODERATION=rules_only AI_ALLOWED_ORIGINS=http://localhost:5173
npx supabase@3 functions deploy ai-companion --remote=<test-project-id> --no-verify-jwt --use-api
npx supabase@3 secrets list --remote=<test-project-id>
```

- [ ] The deploy says it's done. `secrets list` shows the three names (their values are hidden), and no `ANTHROPIC_API_KEY`.

`--no-verify-jwt` because the function checks every request's login itself, with Supabase's auth server ([why](ai-provider-integration.md#deploying-the-server-function)). Part 7 shows whether that works on Supabase: if every message is refused as not logged in, send the function's log to the developer.

## 7. Try the whole of Step 5, on the test project only

This switches discovery, Tic-tac-toe and the companion on, allows test replies, and records a made-up age check for any of the three players who hasn't one. The `ai_provider` switch stays off. **Run it on the test project only.** Check the project's name at the top of the dashboard first. It refuses to run if any account's address doesn't end `@example.com`.

```sql
-- TEST PROJECT ONLY. Records made-up age checks for three made-up players, if they
-- have none, switches discovery, Tic-tac-toe and the AI companion on, and allows the
-- test provider's replies. Never run it on the live project: it refuses to run where
-- any account isn't made up.
do $$
begin
  if exists (select 1 from auth.users where email is null or email not like '%@example.com') then
    raise exception 'This project has accounts that aren''t made up. It isn''t the test project: stop.';
  end if;

  insert into public.age_verifications (user_id, provider, provider_reference, method, outcome)
  select p.id, 'made-up-for-testing', 'test-step-5-' || p.id, 'facial_estimation', 'passed'
  from public.profiles p
  where p.username in ('<player 1>', '<player 2>', '<player 3>')
    and not private.is_verified_adult(p.id);

  update private.feature_switches set enabled = true, updated_at = now()
  where name in ('discovery', 'tic_tac_toe', 'ai_companion');
  update private.ai_settings set allow_mock_replies = true, updated_at = now();
end;
$$;
```

Then, with the app running in test mode, Player 1 and Player 2 in two browser sessions, ideally in different languages:

**A match.**

- [ ] Both reload: Discover and Matches are in the navigation. If Players 1 and 2 have no active match, each opens **Discover**, chooses **Show me**, and they like each other.

**Tic-tac-toe with a match.**

- [ ] Player 1 opens the match: "Do something together" now has Tic-tac-toe too.
- [ ] Player 1 asks for Tic-tac-toe. Within a few seconds, Player 2, elsewhere in the app, is told. Player 2 accepts: both go to a private room, which says who plays X and whose turn it is. Player 1, who asked, plays X and starts.
- [ ] They play. Each move appears for the other within a second or two. A square already taken, or one tried on the other's turn, can't be pressed.
- [ ] One player reloads mid-game: the board comes back as it was.
- [ ] Player 2 turns the network off (DevTools, **Network**, **Offline**). Player 1 moves. Player 2 turns it back on: the move appears, and play goes on.
- [ ] Someone wins: the line is highlighted, one sees "You won!" and the other the defeat screen. Play another game to a draw.
- [ ] **Play again:** Player 1 asks; Player 2 sees it, and says yes. The next game starts with the marks swapped, and Player 2 starts.
- [ ] Player 2 leaves the game (and confirms): the room closes for both. Player 1 is told Player 2 left, and gets links back to Matches and Play.

**The companion, with test replies.** As Player 3, who has no match or nobody new to meet (if Player 3 still has someone to see in Discover, skip them until the list is empty).

- [ ] Discover's empty list offers Rubi, an AI companion, clearly marked AI. **No thanks** hides it; reloading offers it again.
- [ ] **Talk with Rubi** opens the conversation: the AI notice, and ideas to start. Nothing is sent until Player 3 sends something.
- [ ] Send an idea, and a message of your own. Each reply is marked **Test reply**, starts with "[Test reply]", and comes in the app's language. Switch the app's language: earlier replies stay as they were, and the next reply comes in the new language.
- [ ] Send `My email is someone@example.com`: it isn't sent, and the screen says why.
- [ ] Send `[[mock:slow]] hello`: "Rubi is writing…" shows for a moment, then the reply.
- [ ] Send `[[mock:outage]] hello`: no reply, and **Try again** sends it once more.
- [ ] Report a reply: "Thanks." Reporting it again says it's already been reported.
- [ ] **End this conversation**, then send something: a new conversation starts. **Your conversations** lists both. Delete one, then **Delete all my conversations with Rubi**.

**The daily limit.** In the SQL editor:

```sql
-- TEST PROJECT ONLY: a daily limit of 3 messages to the companion, to see it reached.
update private.ai_settings set per_day = 3, updated_at = now();
```

- [ ] Player 3 sends messages until the screen says today's messages are used up, and the box can't send any more.

**What's stored.** Run this: games are boards and squares, the companion's records hold usage and cost but never text, and every live update about a game was empty.

```sql
-- TEST PROJECT: what was stored and sent. Reads only.
select g.round, g.status, g.board, g.move_count, g.winner_id is not null as has_winner,
       (select count(*) from public.tic_tac_toe_moves m where m.game_id = g.id) as moves
from public.tic_tac_toe_games g order by g.created_at;
select r.status, r.failure_reason, r.provider, r.model, r.input_tokens, r.output_tokens,
       r.reserved_microusd, r.cost_microusd
from private.ai_requests r order by r.created_at;
select day, spent_microusd, requests from private.ai_spend order by day;
select event, payload - 'id' as payload_without_its_id,
       bool_and(payload ->> 'id' = id::text) as id_is_the_message_own, count(*)
from realtime.messages where topic like 'room:%' group by 1, 2;
```

- [ ] Every game's `moves` is its `move_count`, and a finished game has a winner or a full board.
- [ ] `ai_requests` and `ai_spend` have numbers and codes only: no column exists to hold what anyone wrote. `provider` is `mock` for the turns, and `none` for the message stopped for the email address, which is `blocked`, with no tokens and no cost.
- [ ] The last result has one row, `changed`, with `payload_without_its_id` `{}` and `id_is_the_message_own` `true`, as in Step 4.

**Safety.**

- [ ] Players 1 and 2 start another Tic-tac-toe game. Suspend Player 2 with Step 3's [query 3a](../step-3/security-and-privacy.md#each-day). Within a few seconds, the room closes for Player 1, and the game says it ended early, without saying why. Lift the suspension with query 5.
- [ ] They start another. Player 1 blocks Player 2 from the match screen: the room closes, and the match is gone for both.
- [ ] Player 3 opens the companion, then deletes their account from Profile. In the SQL editor, `select count(*) from public.ai_conversations;` is 0, and the report from earlier is still in `public.ai_message_reports`, with the reply's text and nothing Player 3 wrote.
- [ ] [The moderators' queries](ai-safety-and-privacy.md#reports-and-for-moderators): the queue lists the report; close it.

## 8. Switch everything off again

```sql
-- TEST PROJECT: everything off again, and the settings back to their defaults.
update private.feature_switches set enabled = false, updated_at = now()
where name in ('discovery', 'tic_tac_toe', 'ai_companion', 'ai_provider');
update private.ai_settings set allow_mock_replies = false, per_day = 50, updated_at = now();
```

```powershell
npx supabase@3 secrets set --remote=<test-project-id> AI_PROVIDER=none
```

- [ ] After a reload, Discover says it isn't open, `/companion` says Rubi isn't available, and a match's address says it isn't available.

The made-up age checks stay, on the test project only. The server function stays deployed there, with no provider, answering that the companion is unavailable; `npx supabase@3 functions delete ai-companion --remote=<test-project-id>` removes it if you prefer.

## 9. What to send the developer

- the outputs of steps 4, 6 and 8 of the guide;
- the message from step 11;
- the Security Advisor's findings, by kind, with how many of each;
- whether the backup worked;
- whether `npm run check` passed with the generated types;
- any box above that couldn't be ticked, with what happened.

Nothing else: no keys, passwords or connection strings.

## 10. Tidy up

```powershell
Remove-Item -Recurse -Force "$env:TEMP\multifulgame-step-5"
git status --short
```

`git status` should show nothing changed.

- **Keep the test project and `.env.testproject.local`,** as you asked, with everything off.
- **Delete the backup** of the test project from part 4, in `Documents\multifulgame-backups`, once you're done with it. Keep the live project's backups.
- The project folder was never pointed at the test project, so it's still linked to the live one.
