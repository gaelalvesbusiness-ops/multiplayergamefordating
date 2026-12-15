# Testing report

Milestone 2, Step 4. 14 December 2026, updated the same day after the migrations were validated on the separate Supabase test project (see [on the real Supabase test project](#on-the-real-supabase-test-project)), and after they were applied to the live project (see [on the live project](#on-the-live-project)).

The first part of this report ran on the developer's computer, against local databases and a local stand-in for Supabase, with synthetic players only. Then, with your approval, everything was run again, and more, on the test project, with made-up players only. **Until the migrations were applied, nothing touched the live project**, and applying them changed no player's data. Nothing was run on a physical phone or tablet.

## Where things stand

| Status                                       | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Implemented**                              | Interactions with mutual acceptance, predefined conversations (53 messages and gestures, in 3 languages), the card game from a match, notices, safety, the three migrations and their guides. See [the overview](implementation-overview.md).                                                                                                                                                                                                                                                                                                                            |
| **Tested locally**                           | All of the below: 181 automated tests (34 new); concurrency on a real Postgres 17 server (15 checks, hundreds of races each); a 61-check security review; every SQL block in the guides (24 checks); 113 checks in Chrome, including keyboard-only use, accessibility, and the app without the Step 4 migrations.                                                                                                                                                                                                                                                        |
| **Tested on the real Supabase test project** | The three migrations applied with the CLI exactly as the [apply guide](applying-migrations.md) says, after a backup that was restored elsewhere and checked. Every check in the guide, undoing Step 4 (rehearsed and cancelled), the generated types and the Security Advisor. The previous build against the migrated database. The new build with discovery off and on, in two browsers and three languages, through Supabase's own API, login and Realtime; the API on its own; the races; one player on two browsers. [Details](#on-the-real-supabase-test-project). |
| **Tested against the live project**          | The three migrations, applied on 14 December 2026 after a backup that was restored and checked. The history, the 17-row checklist, the 28-check access test, every existing row and the Security Advisor, all as on the test project. The app hasn't been used against it yet. [Details](#on-the-live-project).                                                                                                                                                                                                                                                          |
| **Tested on physical devices**               | **Nothing.** Phone, tablet and desktop sizes were tested in desktop Chrome; one player on two devices was simulated with two browser sessions.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Waiting for you**                          | [The test with two accounts](applying-migrations.md#test-it-with-two-accounts) on the live project, with your own accounts; deploying the build when you decide, and before discovery is ever switched on. See [known limitations](known-limitations.md).                                                                                                                                                                                                                                                                                                                |
| **Blocked by an external dependency**        | Using interactions on the live project: they need discovery switched on, which needs an age verification provider, moderators and the lawyer's answers, as in Step 3.                                                                                                                                                                                                                                                                                                                                                                                                    |

## Results

| What                                                        | Checks | Passed | Where                                                                                                                                                                                              |
| ----------------------------------------------------------- | -----: | -----: | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run format`, `npm run check` (types, lint, formatting) |      – |      ✓ |                                                                                                                                                                                                    |
| `npm test`                                                  |    181 |    181 | [Automated tests](#automated-tests)                                                                                                                                                                |
| `npm run build`                                             |      – |      ✓ |                                                                                                                                                                                                    |
| Requests at the same instant, on Postgres 17                |     15 |     15 | [At the same instant](#at-the-same-instant)                                                                                                                                                        |
| Security review, on Postgres 17                             |     61 |     61 | [Security review](#security-review)                                                                                                                                                                |
| The guides' SQL, on Postgres 17                             |     25 |     25 | [The guides' SQL](#the-guides-sql)                                                                                                                                                                 |
| Step 4 in Chrome, two players                               |     57 |     57 | [Step 4 in the browser](#step-4-in-the-browser)                                                                                                                                                    |
| Keyboard only, in Chrome                                    |     26 |     26 | [Keyboard only](#keyboard-only)                                                                                                                                                                    |
| The build without the Step 4 migrations, in Chrome          |     17 |     17 | [Without the Step 4 migrations](#without-the-step-4-migrations)                                                                                                                                    |
| Step 3's screens on the new build, in Chrome                |     13 |     13 | [Step 3, again](#step-3-again)                                                                                                                                                                     |
| **On the test project:** the apply guide, steps 1 to 12     |      – |      ✓ | [On the real Supabase test project](#applying-step-4-the-apply-guide-steps-1-to-12)                                                                                                                |
| The previous build on the migrated database                 |     21 |     21 | [The previous build](#the-previous-build-on-the-migrated-database)                                                                                                                                 |
| Part 5: the new build, discovery off                        |     18 |     18 | [Discovery off](#the-new-build-with-discovery-off-part-5)                                                                                                                                          |
| Part 6: Step 4 in two browsers                              |     79 |     71 | [Discovery on](#the-whole-of-step-4-with-discovery-on-part-6): 4 failed through the guides and 3 through the script, and passed once those were corrected; 1 was a wrong expectation in the script |
| Through the API, and the limits                             |    183 |    183 | [Through the API](#through-the-api)                                                                                                                                                                |
| At the same instant, on Supabase                            |     25 |     25 | [At the same instant, on Supabase](#at-the-same-instant-on-supabase)                                                                                                                               |
| One player on two browsers (simulated)                      |     27 |     27 | [Two devices, simulated](#one-player-on-two-devices-simulated)                                                                                                                                     |
| Part 7: discovery off again                                 |     16 |     16 | [Switching it off](#switching-it-off-part-7)                                                                                                                                                       |
| **On the live project:** the apply guide, steps 1 to 12     |      – |      ✓ | [On the live project](#on-the-live-project): the 17-row checklist, the 28-check access test, every existing row unchanged, the Security Advisor                                                    |

Every run was repeated after the last change to the code or the migrations, and passed. The results on the test project and on the live project are in their own sections. `npm run check`, `npm test` and `npm run build` were run again after the types were generated from the live project: all passed, 181 of 181 tests.

## On the live project

14 December 2026, from 16:40 to 16:51 UTC, after your approval, following [the apply guide](applying-migrations.md). Only the database changed: no web or mobile build was deployed, no setting was changed, discovery stays off, and no age check was recorded.

As on the test project, every command went through one script. Before each call it checked that the ID was the live project's, in the account's project list, in `.env.local` and in this folder's link. It refused the test project's ID, and allowed only the commands this needed. No key, password or token was printed or saved: the CLI used its own temporary login.

**Before applying.**

- **The history** (step 4). 21 migrations in both columns, ending with `20261214150000`, and the three Step 4 ones only in this folder. Nothing else was waiting. The SQL recorded for those 21 is identical to the files. The three Step 4 files are unchanged since the commit validated on the test project.
- **A quiet moment.** No game, room or invitation was open, nobody had logged in for 15 minutes, and nobody was using the API. This was checked again just before applying.
- **The counts** (step 1): 2 accounts, 2 profiles, 2 public profiles, 1 invitation, 1 room (closed), 1 game and 24 cards. No match, block, report, suspension or age check, and discovery off. Also a snapshot of every object in the app's schemas, and a fingerprint of every row of 18 tables, accounts included.
- **The backup** (step 5). `pg_dump` 17.12, through the Session pooler, with the CLI's temporary login, so no password was needed. It took 32 seconds and has 317 entries (165 KB): data for all 16 of the app's tables, `matches` included, and nothing of Step 4's. It was **restored** into a throwaway Postgres 17 on this computer. The only error was the expected "schema public already exists". All 16 tables came back identical, row for row, with the same numbers of functions, rules, constraints and indexes. The throwaway copy was deleted. The backup and the snapshots are in `Documents\multifulgame-backups`, outside the project.
- **The dry run** (step 6) listed exactly the three, in order.

**Applying** (step 7): `db push`, in 5.8 seconds, with no errors.

**After applying.**

| Check                           | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| History (step 8)                | 24 in both columns, and a second dry run had nothing to apply. The SQL recorded for all 24 is identical to the files.                                                                                                                                                                                                                                                                                                                                   |
| Checklist (step 9)              | 17 of 17 rows true.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Nothing lost (step 10)          | The same counts. Every row of the 18 tables is identical, accounts included. No existing table, right, rule, index or trigger changed or went. Added: 3 tables, 29 columns, 24 functions, 29 constraints, 15 indexes and 6 triggers. Changed, as the migrations intend: `game_rooms.invitation_id` may now be empty, for rooms from a game interaction; reports may now come from a conversation; and the four functions the guide lists were replaced. |
| The same as on the test project | Step 4 changed every table, column, right, function, constraint, index, rule, trigger and scheduled job on the live project exactly as it did on the test project, down to each function's definition.                                                                                                                                                                                                                                                  |
| Who can do what (step 11)       | "Finished: 28 passed, 0 failed. Nothing was saved." Afterwards, every row was identical to before it ran, and the new tables were still empty.                                                                                                                                                                                                                                                                                                          |
| Discovery                       | Off. No age check, suspension, report, block, like, match, interaction or message recorded, and nobody discoverable.                                                                                                                                                                                                                                                                                                                                    |
| Security Advisor (step 12)      | The same 51 findings as on the test project, one for one: 13 "RLS Enabled No Policy", 37 "Signed-In Users Can Execute SECURITY DEFINER Function" and 1 "Leaked Password Protection Disabled", as [the guide](applying-migrations.md#12-the-dashboards-advisor) explains. Nothing that someone logged out can call.                                                                                                                                      |
| Types                           | Generated from the live project. Only one line's wrapping changed. `npm run check`, `npm test` (181 of 181) and `npm run build` passed.                                                                                                                                                                                                                                                                                                                 |

**Not done on the live project:** [the test with two accounts](applying-migrations.md#test-it-with-two-accounts), which uses your own accounts, so it's yours to do. Interactions themselves can't be used there while discovery is off.

## On the real Supabase test project

14 December 2026, with your approval, on the separate test project `multifulgame-test` (Free plan, East US (Ohio), Postgres 17.12), following [validating on a test project](test-project-validation.md) and then going further. **During this validation, nothing was done to the live project**: no command named it, this folder stayed linked to it, and `.env.local` was byte for byte the same at the end.

**How it was run.**

- **Every command to Supabase went through one script.** Before each one, it checked in the account's project list that the ID belonged to `multifulgame-test`, refused the live project's ID, and added `--remote=<test project>` itself. SQL that writes also refused to run unless every account in the database was a made-up `@example.com` one, under two days old.
- **No key, password or token** was printed or saved. The CLI connected with its own temporary login; the database was reached through the Session pooler with it.
- **The app** was the production build, made with `--mode testproject`, in Chrome 159 driven by Playwright, at phone size (390 × 844) unless stated. Only requests to the test project were let through; nothing tried to reach another Supabase project.
- **The players** were made up, with `@example.com` addresses: the five left by Step 3, and 23 more registered for this through Supabase's own sign-up, in Portuguese, English and Spanish. The guide's test-only block recorded made-up age checks for them, marked `made-up-for-testing`, and switched discovery on, on this project only. **These records prove nothing about real age verification, which doesn't exist yet.** A further 229 short-lived players were made for the races, as rows in the database, and deleted afterwards.

### Applying Step 4: the apply guide, steps 1 to 12

| Step | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ---: | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|    1 | 5 accounts, 5 profiles, 5 public profiles, 9 invitations, 3 rooms (1 open), 3 games, 24 cards, 5 matches, no blocks, 1 report, 1 suspension (lifted), 4 age checks, discovery off. Also a snapshot of every table, column, right, function, constraint, index, rule, trigger and cron job, and of every row of the 16 tables. Before it, a game was started between Alex and Bia, with a card drawn, and an invitation was left waiting, so both would cross the migration. |
|    4 | 21 in both columns; the three Step 4 migrations only in the folder's.                                                                                                                                                                                                                                                                                                                                                                                                       |
|    5 | The backup, with `pg_dump` 17.12 through the Session pooler: 24.5 seconds, 168 KB, 317 entries, `TABLE DATA public matches` among them. **Then restored** into an empty Postgres 17 on this computer: all 16 tables identical, row for row; 63 functions, 100 constraints and 41 indexes, as on the project. The only error was "schema public already exists", which is expected. Kept in `Documents\multifulgame-backups`.                                                |
|    6 | The dry run listed exactly the three, in order.                                                                                                                                                                                                                                                                                                                                                                                                                             |
|    7 | Applied in 4.8 seconds.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
|    8 | 24 in both columns; nothing left to apply.                                                                                                                                                                                                                                                                                                                                                                                                                                  |
|    9 | All 17 rows `true`.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
|   10 | The same counts. All 103 rows that were there before are unchanged, column for column. The catalogue changed only as intended: `game_rooms.invitation_id` may now be empty; 4 functions replaced; one report rule widened; 3 tables, 29 columns, 24 functions, 15 indexes and 6 triggers added; the rules and the cron job unchanged.                                                                                                                                       |
|   11 | "Finished: 28 passed, 0 failed. Nothing was saved." Afterwards the counts were the same, the game was still in progress and the invitation still waiting.                                                                                                                                                                                                                                                                                                                   |
|   12 | 51 findings, all of the three expected kinds: 13 "RLS Enabled No Policy" notices (the 3 new tables among them), 37 "Signed-In Users Can Execute SECURITY DEFINER Function" warnings, and "Leaked Password Protection Disabled". Each was looked at; none shows a problem. Nothing that logged-out visitors can call.                                                                                                                                                        |

**Undoing Step 4, rehearsed.** [`rollback.sql`](rollback.sql) ran on the project inside one transaction that was cancelled on purpose at the end. Inside it, it took 0.2 seconds, and tables (16), columns (118), rights, functions (63), constraints (100), indexes (41), rules (10), triggers (12), the publication and the cron job all matched the snapshot from before Step 4 exactly. Step 3's checklist was all `true` but row 11, which is about age checks, as expected on a test project. The game in progress was still there. Once it was cancelled, Step 4 was still in place, with 24 migrations.

**The types.** Generated from the test project with the guide's commands. The only difference from the hand-written file was how one line, `end_interaction`'s, is wrapped, and `npm run check` passed with it. It was put back with `git restore`, and generated from the live project once the migrations were applied there, with the same result ([on the live project](#on-the-live-project)).

### The previous build on the migrated database

What players with today's app would see between applying the migrations and deploying the new build: the Step 3 build (from commit `1770680`), against the migrated test project with discovery on. All 21 checks passed. Teo logs in in Portuguese and lands on Discover; Matches lists Teo's matches; a match screen has Step 3's Remove, Block and Report and nothing of Step 4; Discover, Profile and Friends open. Play lists a room opened from a Step 4 game request, which has no invitation; Teo and Leo, in Spanish, open it, say they're ready and play a turn. Leo accepts an invitation link from Teo: a room opens from the invitation, Teo, on Play, is told it was accepted, Teo's Invitations page lists it, and closing the room closes it for Leo. The old build called none of Step 4's functions, no request failed, and there were no page errors.

### The new build with discovery off (part 5)

The apply guide's two-account test, with Alex in English and Bia in Portuguese. All 18 checks passed: the navigation is Home, Play, Friends and Profile; Matches, a match's address and its conversation's say they're not available; Discover says it isn't open; Profile's sections open. Bia accepted, by its link, **the invitation Alex made before the migrations**: a room opened from it, and Alex was told. **The game started before the migrations** carried on, and a whole new 24-turn game was played to the end. Two of these checks failed the first time because of the test script, and passed when run again.

### The whole of Step 4, with discovery on (part 6)

Every box of part 6, in two browsers, by Hana (Portuguese) and Ivo (English), with Jade and Uma (Spanish) and Vic (English):

| What                                 | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A match                              | Hana and Ivo liked each other in Discover; the pop-up appeared on both screens.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Asking and answering                 | Hana asked Ivo to chat: Hana's card said it was waiting, and until when; Ivo, elsewhere in the app, was told within seconds, and the Matches link counted it. Ivo accepted; the conversation opened, and Hana was told. A gesture request answered "Not now" disabled asking again, with the reason. A withdrawn request reached the other player live, in 0.4 seconds.                                                                                                                                                                                                                                                                                                                      |
| Chatting, each in their own language | Quick replies, categories as tabs, sending by keyboard; each read the other in their own language, and the database held only ids. Switching to Spanish rewrote the history at once, storing nothing. After a reload, the history and choices came back. Offline, a message said "Not sent."; **Try again** sent it once, and it was stored once. Matches counted new messages until the conversation was opened.                                                                                                                                                                                                                                                                            |
| The card game                        | Invited from the conversation, accepted there: one room, from the request. Both ready, a turn in each language. A message during the game didn't interrupt it, and was counted afterwards. Ending the game from the match screen closed the room for both.                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Running out of time                  | With the guide's corrected SQL: after a reload, both saw the request had expired, and either could ask again. Before the fix, see [below](#what-the-test-project-found).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Safety                               | A report from the conversation: [query 7](security-and-privacy.md#for-moderators) listed its messages, as ids, oldest first. A suspension (Step 3's query 3a) took the match off the other player's screen within seconds; lifting it (query 5) brought it back with its history. Query 4 closed the report. A block from the conversation sent the blocker back to Matches and removed the match and conversation for the other. Jade, then Uma, deleted their accounts; Uma did it during a conversation with Hana, and the match and conversation disappeared live from Hana's screen. Nothing of either was left in the database. After logging out, Hana's page asked for nothing more. |
| What's stored                        | Every message an id; every live update `{}` apart from Realtime's own id.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |

Two scripts; in their last runs, 79 checks, of which 71 passed. (Earlier runs stopped on mistakes in the scripts, such as leaving a page before a like was sent.) Of the other 8, four were caused by the guide (its expiry SQL, its "what's stored" query and query 7, all corrected) and three by mistakes in the test script; all seven passed when run again after the fix. The last was a script expectation: the guide's expiry SQL changed two requests rather than one, because a failed attempt had left a second one waiting, which is what the SQL is for.

### Through the API

The same rules, called directly as a player could, with supabase-js and the publishable key: Teo, Sol, Leo and Gia (made up for this, in three languages), Finn (never age-checked), and Alex and Duda (a match that ended in Step 3). **All 172 checks passed**, on the fourth run. The first three, with other made-up players, found mistakes in the test itself: a text file it couldn't read, a request made to run out less than a second after it was made (which the table's own rule refuses), and two wrong expectations, corrected below. Each time, what they had left open was closed, and fresh players were used.

- **All 53 ids.** Each of the 45 conversation messages was sent and stored once, in order; each of the 8 gestures in a gesture exchange. The app has a text for each of the 53 in all three languages.
- **No free text, by any route.** Free text, an unknown id, an id in capitals, 5,000 characters, an empty id, text that tries SQL, and a gesture in a conversation (or a message as a gesture) were all refused. Writing to, changing or deleting from the tables directly, and reading them, were refused, logged in or not. No stored message anywhere points outside the list.
- **History.** Pages of 30 and then 15, backwards; nothing after the newest; pages of 0 or 51 refused. Every message carries only its id, its time (with time zone), whether it's mine, and its interaction: no sender, no read receipt.
- **Unread counts.** 23 and 22, each player's own. Marking read set one to 0 and changed nothing in what the other player can see.
- **Someone else's conversation.** A third player matched with both could read, send, accept, decline, withdraw, end or ask nothing in it; marking it read did nothing, and said nothing either way.
- **Asking and answering.** Only the other player can accept or decline; accepting again changes nothing; both asking for the same thing starts it; asking for different things at once is two requests, neither started. Declining gives the asker an hour's wait for that kind only; the other player can still ask. A withdrawn request can't be accepted.
- **Expiry.** A game request lasts an hour and a conversation 24. Once run out, both lists say so before anything is stored; accepting is refused, and the next use stores it as expired.
- **A whole game.** A game request accepted opened a room, with no invitation, that a third player can't see; all 24 turns were played to the end. Players can't read which request a room came from. After the last card the room stays open, as in Milestone 1, until a player closes it, which ends the request too.
- **Not allowed.** Unmatched players, an unknown match, an unknown kind, a player never age-checked, and an ended match were all refused.
- **A block** during a conversation closed it, as blocked; neither could ask or read any more, and unblocking didn't bring the match back.
- **A suspension** during a conversation closed it; the suspended player could list, send and ask nothing, and the other couldn't reach them; lifting it let them ask again, with the history kept.
- **Reports.** A report from the conversation points at it. Reporting again, or with an unknown reason, was refused. Neither the reported player nor the reporter can read reports, suspensions, age checks or blocks; logged-out visitors and players have no direct right on any of those seven tables.
- **Realtime.** A player could join their own channel and not another's. A message sent to them arrived as an `interactions` event carrying only Realtime's own id: no message, player or interaction.
- **Deleting an account during a conversation:** the other player was told live, and the account, profile, match, interactions and messages were all gone.

**The limits**, through the API too, all 11 checks passed: 30 messages in a minute are accepted and the 31st refused (`too_many_messages`), only the sender is limited, and a minute later sending works again; the 11th request in a day on one match is refused (`too_many_requests`), while the other player can still ask.

### At the same instant, on Supabase

The races of [at the same instant](#at-the-same-instant), run on the test project's own database: ten separate sessions through the Session pooler, each acting as a player for one transaction, as the API does, holding it open 0.25 seconds after the call; every call of a race sent at the same moment. Fewer rounds than on this computer, because each crosses the Atlantic. **All 25 checks passed.**

|   # | What                                                                                     | Rounds | Result                                                                            |
| --: | ---------------------------------------------------------------------------------------- | -----: | --------------------------------------------------------------------------------- |
|   1 | Both players asking for the same thing at once, each kind                                |     12 | One interaction each time, started; one room for games                            |
|  1b | One asking for one kind while the other asks for another                                 |      6 | Two requests, both still waiting: not taken as consent                            |
|   2 | The same request 10 times at once, then the same acceptance 10 times                     |      6 | One interaction, accepted once, one room for games                                |
|   3 | Accepting while the request is withdrawn                                                 |     12 | Exactly one of the two happens (5 accepted, 7 withdrawn); a room only if accepted |
|  3b | Accepting and declining (twice) at once                                                  |      9 | One answer wins; the others are told                                              |
|  3c | Accepting twice, withdrawing, declining and asking again, just after a request ran out   |      6 | Expired for all of them; no room; the new request is separate                     |
|   4 | Blocking while an interaction is asked for or accepted                                   |     12 | The block always wins; nothing stays open                                         |
|   5 | A suspension while an interaction is asked for, accepted or used                         |     12 | Nothing of theirs stays open                                                      |
|   6 | 9 messages sent as the conversation ends                                                 |      8 | Each is stored and acknowledged, or refused; none after the end                   |
|   7 | Deleting an account during an interaction                                                |      9 | The account and everything of the interaction go; nothing half-way                |
|   8 | Both players asking for a game 5 times each, then accepting 5 times, at once             |      6 | One interaction and one room                                                      |
|   9 | The same message 8 times at once, and again later; then ending 3 times and reading twice |      6 | Stored once, the same id each time                                                |
|  10 | Leaving the room as the game is ended, the match removed or a suspension recorded        |      9 | The game and its room both end                                                    |

A stranger could read, send, accept and end nothing, and no player could write the tables directly.

Then, through the real HTTP API, with Quinn and Rui, all at the same moment: both asking to chat made one conversation, started; the same message sent 8 times was stored once, with the same id to each; two messages sent while both ended it were each stored or refused as ended; Rui accepting a game 5 times while Quinn withdrew it gave one answer (accepted, one room); Quinn asking for gestures 5 times made one request. Nothing was left open.

**Nothing inconsistent was left anywhere in the test project**, with the races' 166 interactions and 237 messages in it, or after: no two open of a kind in a match, nothing open in an ended match, between blocked players or with a suspended one, no game without its room, no room open after its game ended or with other players, no message out of place or of the wrong kind. **No deadlock**: none reported to any call, and the database's own count stayed at 0. The 229 made-up players the races used (9 of them deleted their accounts during race 7) were then deleted, with everything of theirs.

### One player on two devices, simulated

**This is simulated: two independent browser sessions in desktop Chrome, logged in as the same player, one phone-sized and one desktop-sized. It is not a test on physical devices.** A third session was the other player.

The second run, with Wes (English, on two) and Xia (Portuguese): **all 27 checks passed**. Each of Wes's sessions was told about Xia's request exactly once. Wes accepted on the phone, and the desktop, on the match screen, showed they were chatting. Xia's message reached both. With the desktop offline, Xia's next message reached the phone only; back online, the desktop had it too, once. Wes replied from the desktop, and the phone and Xia had it. Reloading either session brought back the same history, in order, still chatting. When Xia ended it, both of Wes's sessions said they weren't chatting, and neither could send. A suspension (query 3a) took the match off both within seconds, and Xia couldn't reach Wes; lifting it brought it back, with its history. Xia asked again; Wes accepted on the desktop and the phone, on the match screen, showed it. The phone logged out: Xia's next message reached the desktop, the phone asked for nothing more as Wes, showed nothing of Xia's, and kept no session. Each message was stored once, and nothing was left open.

The first run, with Ola and Pia, passed 22 checks: notices once per session, accepting and unread counts in step, a reply on both, a block taking the match off the desktop at once, and logging out. Its other 7 failed because the script had left Pia on the wrong screen, and then left the desktop offline; they're the ones the second run did. axe-core found **nothing** on the match screen, the conversation, the gestures and Matches, at phone and desktop sizes, on the real project.

### Live updates, as stored

Supabase Realtime keeps the messages it sends for a few days. At the end, all 2,722 of them were read: 1,643 `interactions` events, 656 `matches` and 423 `changed`. Each is `{}` apart from one field Realtime adds itself, `id`, a random id that is also the message's own row id. None names a player, match, interaction or message. Only players' and rooms' own channels were used.

### Switching it off (part 7)

First, everything the tests had left open was closed, through the API, by its own players. Then the guide's SQL switched discovery off. All 16 checks passed: discovery is off and the made-up age checks stay; Hana (Portuguese) and Ivo (English) land on Play; Discover says it isn't open; Matches says it comes with discovery; a match's address and its conversation's say it isn't available; nothing is open anywhere; no page errors.

### What the test project found

**Nothing in the migrations or the app.** Four corrections to the guides, made and checked again:

1. **Step 11 of the apply guide** said to expect 27 passed; the test has 28 checks.
2. **Part 6's expiry SQL** moved when the request was made back 25 hours. That put it behind the game just ended, so the screens, which show the latest, showed the game. It now moves only when the request expires, and leaves requests made in the last 2 seconds alone (the table refuses an expiry before the request was made).
3. **"What's stored"** expected every live update to be exactly `{}`. Supabase Realtime adds its own random message `id` to every message. The query now shows the update without it, and checks the id is the message's own.
4. **Query 7** read only the same kind of interaction as the one the report pointed at. A report sent just after withdrawing a gesture request points at that request, which has no messages, so the query returned nothing. It now reads the match's conversations and gestures. [Security and privacy](security-and-privacy.md#reports-from-a-conversation) explains.

The guides' SQL was run again on this computer after the corrections: all 25 checks passed.

### Left on the test project

- Discovery is off, as before Step 4.
- The 24 migrations, and the made-up players with their made-up age checks, matches, conversations, games and reports, closed. Jade, Uma, Eva and Gia deleted their accounts during the tests; the racers were deleted.
- Nothing is left open: every request and conversation is closed, and every room. The tidy-up closed, through the API as their own players, one conversation and two rooms the tests had left open, including the room of the game started before the migrations.
- The backup from step 5, the snapshots, the screenshots and the logs are kept.

## Automated tests

`npm test` runs 181 tests, in about 20 seconds, against the real migrations in an in-memory Postgres (PGlite). 147 were there before Step 4 and all still pass. No assertion was weakened or removed.

### New

`tests/interactions.test.ts`, 22 tests:

- a matched player can ask for each kind, and nothing starts until it's accepted;
- only the other player can accept; nobody outside the match can see or answer;
- players who aren't matched can't ask anything of each other, nor can anyone ask themselves;
- asking again gives the same request, and both asking at once starts it, once;
- a request can be declined, withdrawn or left to expire, and each is final;
- either player can end an interaction, for both, and ending again is fine;
- predefined messages arrive in order, as ids, for both players;
- a message sent again after a lost reply is stored once;
- only messages from the list are accepted, and only for their kind; no player can write the tables directly;
- only the two players can read their messages and interactions;
- history comes in bounded pages, backwards and to catch up;
- unread counts are each player's own, and reading isn't shown to the other;
- both players are told about every change, with empty messages, and nobody else is;
- a game interaction opens one private room for the two, where the card game is played; players can't read which interaction it came from;
- a declined or expired game request opens nothing, and invitation links work as before;
- blocking ends everything between the two, and nothing more can be asked, sent or read;
- removing a match ends its interactions and closes its game room;
- a suspension closes the player's interactions, and they can't start, send or read any;
- unverified players, and everyone while discovery is off, can't use interactions;
- deleting an account deletes its interactions and messages, and tells the other player;
- a report from a conversation keeps which one, for moderators only;
- asking and sending too often is refused.

`tests/messageCatalog.test.ts`, 8 tests:

- the database offers exactly the app's messages and gestures, in the same order, all switched on and rated `general`;
- every category of the brief has messages;
- every message and gesture has a text in every language, and every category a name;
- nothing suggestive in any language;
- quick replies are conversation messages, at most three, and leave out what the player has just sent;
- only known ids are messages: anything else is shown as unknown, not as its text;
- a history reads in each player's language, and changing language changes the words, not the history.

`tests/oldRecords.test.ts`, 4 new tests on the nightly clean-up: requests nobody took up, 30 days after; conversations a year after they end, and messages after a year; everything in a match 30 days after it ends, its game room included; nothing between two players while either has an open report.

### Changed

- `tests/restrictions.test.ts`, which sorts every function players can call by how it treats a suspended player, has the 9 new ones: 5 refused (asking, accepting, sending and the two reading functions), 2 that touch only the player's own things (withdrawing, marking read), and 2 safety ones that always work (declining, ending). A suspended player's requests and interactions are checked to be closed.
- `tests/access.test.ts` counts 37 player functions instead of 28, lists the 3 new tables among those players can't read, and checks the new private functions are out of reach.
- `tests/database.ts` gained a helper that makes a match.

## At the same instant

The PGlite tests run one request at a time. Requests that really arrive together were tested on a throwaway **Postgres 17.12 server** on this computer, set up with Supabase's roles, the migrations applied by `postgres`, which isn't a superuser, and discovery switched on in that copy only. Each player had their own connection, as separate phones would, and each request held its transaction open a moment, so the others had to run while it was uncommitted.

|   # | What                                                                                     | Rounds | Result                                                                     |
| --: | ---------------------------------------------------------------------------------------- | -----: | -------------------------------------------------------------------------- |
|   1 | Both players asking for the same thing at once, each kind                                |     45 | One interaction each time, started; one room for games                     |
|   2 | The same request 10 times at once, then the same acceptance 10 times                     |     15 | One interaction, accepted once, one room for games                         |
|   3 | Accepting while the request is withdrawn                                                 |     45 | Exactly one of the two happens; a room only if accepted                    |
|  3b | Accepting and declining (twice) at once                                                  |     30 | One answer wins; the others are told it's taken                            |
|   4 | Blocking while an interaction is asked for or accepted                                   |     45 | The block always wins; nothing stays open                                  |
|   5 | A suspension while an interaction is asked for, accepted or used                         |     45 | Nothing of theirs stays open                                               |
|   6 | 10 messages sent as the conversation ends                                                |     30 | Each is stored and acknowledged, or refused; none after the end            |
|   7 | Deleting an account during an interaction                                                |     30 | The account and everything of the interaction go; nothing is left half-way |
|   8 | Both players asking for a game 5 times each, then accepting 5 times, at once             |     15 | One interaction and one room                                               |
|   9 | The same message 8 times at once, and again later; then ending 3 times and reading twice |     15 | Stored once, the same id each time                                         |
|  10 | Leaving the room as the game is ended, the match removed or a suspension recorded        |     45 | The game and its room both end                                             |

Then:

- **A stranger** can read, send, accept and end nothing, and no player can write the tables directly.
- **No contradictory state** was left in the database, across 303 interactions and their messages: no two open of a kind in a match, nothing open in an ended match, between blocked players or with a suspended one, no game without its room, no room open after its game ended, no room with other players, no room for a conversation, no message out of place or of the wrong kind, nothing between players who aren't the match's.
- **No deadlocks.**

**What it found.** The first version of the migrations had **19 deadlocks** in one run: between accepting and declining, between ending and a suspension, between a suspension and a new request, and, after those were fixed, between ending and deleting an account. Two requests each waited for something the other held. All were fixed by taking locks in one order everywhere, described in [interactions](interaction-system.md#taking-turns), and by `delete_account` locking the profile first. Afterwards the whole script ran three times in a row with no failures and no deadlocks, and again after the last change to the migrations.

**Network interruption and recovery**, the brief's last case, is in the browser: [Step 4 in the browser](#step-4-in-the-browser).

## Security review

A script applied the three migrations to a throwaway Postgres 17.12 server set up as Supabase is, as `postgres`, which isn't a superuser, on top of a copy with players, a game in progress, an invitation waiting, matches and reports. It then acted as each of Supabase's roles. All 61 checks passed:

**Data kept (9).** Every row of all 16 existing tables unchanged, column for column. No account added or removed. Nothing announced. Discovery still off. No age check added. The game in progress carries on. An invitation link sent before Step 4 still opens a room, from its invitation. Players still see their own rooms, but not the new column.

**Who may do what (16).** Players gain exactly the 9 functions; the secret key gains only reading the 3 new tables, and can run none of the new functions; logged-out visitors gain nothing; nothing is taken from anyone. Row level security on every table, the new ones included, with no policies on them. All 87 functions have an empty, fixed search path. The 9 new ones run as `postgres`, which isn't a superuser. All 24 new functions name every table with its schema. No private function can be run by a player or a visitor. Players and visitors can't read any of the 3 tables directly. The secret key can read them, and write none. Logged out, no interaction function can run. A player can't change where a room came from.

**Discovery off, as it is live (3).** Asking, listing and reading are refused, even for a verified player with a match.

**Discovery on, in that copy only (10).** Asking makes a request; the asker can't accept it; nobody else can, or find out it exists; accepting and sending from the list work; free text, a gesture in a conversation and ids not in the list are refused; another match can't be asked in or read; a page can't be over 50; unverified players have no interactions at all, and can't verify themselves.

**Live updates (3).** Every update is `{}`. A player can read only their own channel. Only the two players are told.

**Safety (8).** A report from the conversation keeps which one. A block ends the conversation, and the blocked player can no longer read it or see it was there. A game interaction opens a room; a suspension ends the game and closes the room; the suspended player can't ask, or be asked. Deleting an account takes its interactions, messages and rooms.

**Undoing (12).** [`rollback.sql`](rollback.sql) runs as `postgres`, in one transaction. The invitation's room stays; the game interaction's room goes; the report stays, as a match report. Afterwards the tables (57), columns (118), column rights (880), functions (63), rules (10), triggers (12), constraints (100) and indexes (41) are exactly as before Step 4. Step 4 applies again cleanly.

**Found and fixed:** the secret key could run the 9 new functions, through Supabase's default rights, as in Step 3. The migration now takes that away.

## The guides' SQL

Every SQL block in [applying the migrations](applying-migrations.md), [validating on a test project](test-project-validation.md) and [security and privacy](security-and-privacy.md#for-moderators) was taken from the files as written and run, in the guides' order, on a throwaway Postgres 17 server set up as Supabase is, as `postgres`, with three made-up `@example.com` players, a game in progress and an invitation waiting, as on the live project. All 25 checks passed (24 before the test project corrected the guides; the 25th checks that making a request run out leaves an open conversation alone):

- **Step 1**'s counts, with discovery off. **Step 9**: all 17 rows `true`. **Step 10**: the same counts.
- **Step 11**: "Finished: 28 passed, 0 failed. Nothing was saved."; afterwards the counts are the same, and the game carries on.
- **The test project's part 1** lists the made-up players. **Part 6** refuses to run, and changes nothing, on a database with an account that isn't `@example.com`; on the right one, it records the three made-up age checks and switches discovery on; run twice, it records nothing more. The waiting game request made to run out has expired, and the open conversation is untouched. "What's stored" shows ids, and every live update `{}` apart from its own id (this copy now adds one, as Supabase Realtime does). **Part 7** switches discovery off.
- **Query 7** lists a reported match's conversation and gesture messages, oldest first, as ids, with who sent each; nothing for another report.
- **Rolling back**: after `rollback.sql`, Step 3's own checklist passes again, apart from row 11, because that copy has made-up age checks, as the test project will. The invitation's room and the report stay. Step 4 then applies again, and its checklist passes.

The PowerShell commands weren't run: they talk to a real Supabase project.

## Step 4 in the browser

Chrome 159, through Playwright, with two synthetic players on two phone-sized screens (390 × 844): **Ana**, reading the app in Brazilian Portuguese, and **Ben**, in English. The app was the production build, served on a local address. Supabase was a local stand-in running the project's real migrations in an in-memory Postgres, which simulates logins and Realtime, sends each update with its real event name and an empty message, and refuses to let a player join another's channel. Discovery was on there. All 57 checks passed:

- **The match screen:** "Façam algo juntos", with the three kinds, and nothing unavailable offered.
- **Asking and being asked:** Ana asks Ben to chat, and sees the request is waiting, and until when; focus moves to "Retirar pedido". Ben, elsewhere in the app, is told, and the Matches link counts it, for screen readers too. **View** leads to the match, where Ben accepts and the conversation opens, empty, inviting a first message. Ana is told Ben accepted.
- **Each in their own language:** Ben sends "Hello!" from the quick replies; Ana is told, opens it, and reads "Olá!". The database holds only `greetings.hello`. Ana's quick replies answer Ben. The categories are tabs, and the arrow keys move between them. Ana sends "Como você está?" by keyboard; Ben, with the conversation open, reads "How are you?" without a notice. Ben's reading is noted for Ben's own devices; Ana sees no read receipt.
- **Changing language:** Ana switches to Español: "¡Hola!", "¿Cómo estás?", the same messages, and nothing stored or changed.
- **Refreshing and reconnecting:** after a reload, Ana's history and choices come back. With the live updates down, Ana sends a message; once they're back, Ben has it. Offline, Ben's message says "Not sent." with **Try again**; back online, it's sent once and stored once.
- **Gestures:** Ana asks to swap gestures; Ben accepts from the notice; Ben waves, and Ana sees "Aceno".
- **The card game:** Ben invites Ana; Ana accepts and goes straight to a private room; Ben is told "Ana accepted. Your room is open.", and **View** takes Ben there. One room, from the interaction, and no invitation-link notice as well. In the room, a message from Ana doesn't interrupt Ben's game. Ana ends the game from the match: the room closes for Ben. Out of the room, Ben finds the message that came during the game.
- **Ending and blocking:** Ana ends the conversation; Ben's screen says they're no longer chatting; the history stays readable, and nothing more can be sent. Ben blocks Ana from the conversation and goes back to Matches, which says so; after a refresh, Ana's conversation is gone, as if the match had been removed. Nothing is left open.
- **Live updates' privacy:** every update was empty; only Ana's and Ben's own channels were used; joining someone else's was refused.
- **Sizes:** screenshots at tablet (820 × 1180) and desktop (1440 × 900) sizes.
- **Accessibility:** see [below](#accessibility).
- **Logging out:** Ana's channel is left, nothing of Ana's is shown, and Ana's app asks for nothing more. No errors in either page.

### Accessibility

axe-core 4, run in each page for WCAG 2.1 A and AA and its best practices, colour contrast included, found **nothing** on the match screen, the conversation, the gestures and the Matches list, each at 390 and 1440 pixels wide.

Not done: a screen reader, such as NVDA, TalkBack or VoiceOver, wasn't used. The roles, names and live regions it relies on were checked by axe and by the keyboard tests.

## Keyboard only

Two more players, **Cara** in English and **Dan** in Spanish. After logging in, only Tab, Shift+Tab, the arrow keys, Home, End and Enter. All 26 checks passed:

- Cara tabs to "Ask to chat" and presses Enter; focus lands on "Withdraw request". Dan tabs to "Aceptar" in the conversation card: the conversation opens.
- The history can be reached with Tab. Dan sends "¡Hola!" from the quick replies. Tab reaches the selected category; the arrow keys, Home and End move between categories and wrap; Tab goes on into the messages, and Enter sends "¡Buenos días!". Cara reads both in English.
- From the conversation screen, Dan invites Cara to play; focus lands on "Retirar solicitud". Cara accepts from Cara's conversation screen and is in the room; Dan is told, and **Ver** takes Dan there. Both say they want to play: the game starts.
- Dan ends the conversation: it asks first, with focus on the safe answer, "Seguir"; Enter keeps it, and focus goes back to the End button. Ending it for real moves focus to "Pedir para conversar", which takes the messages' place.
- The report form opens with Enter; Tab reaches the reasons and "Cancelar"; cancelling puts focus back on "Denunciar".
- Cara ends the game from the match screen: the room closes, and focus moves to "Invite to play".

## Without the Step 4 migrations

The new build, against a database with only the 21 migrations applied before Step 4, discovery off and no age checks, as the live project was until Step 4 was applied there. All 17 checks passed: none of Step 4 is there; Ana and Ben log in and land on Play; Matches says it comes with discovery; a match's address, and its conversation's and gestures', say the match isn't available; Ben accepts Ana's invitation link and a room opens from it; Ana is told and goes to the room; both say they want to play and the game starts; Ana's invitations list the room; Profile opens. The app called none of the new functions, no request to the database failed, and there were no errors.

This check found a real problem, now fixed: the new build asked for the rooms' new column, which a database without Step 4 doesn't have. On the live project, that would have broken the list of rooms until the migrations were applied. The app no longer asks for it, and players aren't given it.

## Step 3, again

Step 3's own screens, on the new build, with discovery on in the stand-in. All 13 checks passed: Ana logs in and lands on Discover; Ana likes Ben with the button; Ben logs in and likes Ana back; the pop-up appears for both at once; "See match" opens the match, with Remove, Block, Report and the new section; Ana's Matches list has Ben; Ben removes the match, and it disappears from Ana's list without reloading; Profile's discovery settings save; the Safety section lists nothing; no errors.

Milestone 1's invitations and game, and Step 2's settings, were checked in [the run without the Step 4 migrations](#without-the-step-4-migrations) and by the 147 earlier automated tests.

## The brief's test list

|   # | The brief asks                                | Where it's tested                                                                                                                                                                                                                         |
| --: | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | An eligible match can request an interaction  | Automated tests, browser; test project: browser, API                                                                                                                                                                                      |
|   2 | Unmatched players can't                       | Automated tests, security review; test project: API                                                                                                                                                                                       |
|   3 | An interaction requires acceptance            | Automated tests, browser, keyboard; test project: browser, API                                                                                                                                                                            |
|   4 | Duplicate requests are handled                | Automated tests; concurrency 1, 2, 8; test project: races, API                                                                                                                                                                            |
|   5 | Declined, cancelled and expired               | Automated tests; concurrency 3, 3b; the guides' SQL (expiry); test project: browser, API, races 3, 3b, 3c                                                                                                                                 |
|   6 | Only participants can access conversations    | Automated tests, security review, concurrency ("a stranger"); test project: API, races                                                                                                                                                    |
|   7 | Predefined messages are delivered             | Automated tests, browser, keyboard; test project: all 53 through the API, browser                                                                                                                                                         |
|   8 | Arbitrary text is refused                     | Automated tests, security review; test project: API, by every route                                                                                                                                                                       |
|   9 | Each player sees their own language           | Catalog tests; browser (Portuguese and English); keyboard (English and Spanish); test project: browser in all three                                                                                                                       |
|  10 | Changing language keeps the history           | Catalog tests, browser; test project: browser                                                                                                                                                                                             |
|  11 | Realtime notifications synchronise            | Automated tests (who's told), browser; test project: Supabase Realtime, browser, two sessions                                                                                                                                             |
|  12 | Refreshing restores the conversation          | Browser; test project: browser, two sessions                                                                                                                                                                                              |
|  13 | Reconnecting restores missed messages         | Browser; test project: browser, two sessions                                                                                                                                                                                              |
|  14 | Blocking prevents further interaction         | Automated tests, concurrency 4, security review, browser; test project: browser, API, races 4                                                                                                                                             |
|  15 | Suspension prevents further interaction       | Automated tests, restrictions test, concurrency 5 and 10, security review; test project: browser, API, two sessions, races 5, 10                                                                                                          |
|  16 | Unverified players can't bypass eligibility   | Automated tests, security review, the guide's step 11; test project: API (Finn), the guide's step 11                                                                                                                                      |
|  17 | Removing a match prevents further interaction | Automated tests, concurrency 10, Step 3 again (browser); test project: races 10                                                                                                                                                           |
|  18 | Account deletion handles related records      | Automated tests, concurrency 7, security review; test project: browser, API, races 7                                                                                                                                                      |
|  19 | Card games can be requested and played        | Automated tests, browser, keyboard; test project: browser, API (24 turns)                                                                                                                                                                 |
|  20 | Simultaneous game requests make one room      | Concurrency 1, 2 and 8; test project: races 1, 2, 8, and through HTTP                                                                                                                                                                     |
|  21 | Anonymous requests are refused                | Access test, security review, the guide's step 11; test project: API, the guide's step 11                                                                                                                                                 |
|  22 | Rate limits work                              | Automated tests; test project: API (messages a minute, requests a day)                                                                                                                                                                    |
|  23 | Keyboard accessibility                        | Keyboard only, 26 checks                                                                                                                                                                                                                  |
|  24 | Responsive layouts                            | Screenshots at 390, 820 and 1440 pixels; axe at 390 and 1440; test project: the same, on the real project                                                                                                                                 |
|  25 | Earlier features still work                   | 147 earlier tests; without the Step 4 migrations; Step 3 again; test project: the previous build on the migrated database; part 5                                                                                                         |
|  26 | Production discovery stays off                | Discovery is still off on the live project after Step 4 was applied there, and the checklist and access test check it; the security review checks the switch stays off; discovery was switched on on the test project only, and off again |

## Bugs found and fixed

In this step's own work, before it was handed over:

1. **Deadlocks** between requests at the same instant, 19 in one run: fixed by one lock order. See [at the same instant](#at-the-same-instant).
2. **The secret key could run the new player functions**, through Supabase's default rights: taken away.
3. **The rooms list would have broken** if the new build was deployed before the migrations: fixed. See [without the Step 4 migrations](#without-the-step-4-migrations).
4. **Focus was lost after ending** a conversation or a game: it now moves to the Ask button that takes the End button's place.
5. **The card game couldn't be asked for from the conversation screen**, which the brief mentions: added.
6. **Quick replies offered what the player had just sent:** they don't now.
7. **A short conversation sat at the top of a tall, empty box:** messages now start from the bottom, like a chat, and the history is shorter on phones so the choices are in view.

On the test project, four corrections to the guides, and none to the app or the migrations: see [what the test project found](#what-the-test-project-found).

## Screenshots

On this computer, in [screenshots](screenshots/): all show synthetic players on the local stand-in. Taken in Chrome with animations off.

| Screen                                               | File                                                                               |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
| The match screen, phone, Portuguese                  | [match-options-phone-pt.png](screenshots/match-options-phone-pt.png)               |
| The match screen, tablet, Portuguese                 | [match-options-tablet-pt.png](screenshots/match-options-tablet-pt.png)             |
| The match screen, desktop, Portuguese                | [match-options-desktop-pt.png](screenshots/match-options-desktop-pt.png)           |
| A request, as a notice elsewhere in the app, English | [notice-request-phone-en.png](screenshots/notice-request-phone-en.png)             |
| A conversation, phone, Portuguese                    | [conversation-phone-pt.png](screenshots/conversation-phone-pt.png)                 |
| The same conversation, phone, English                | [conversation-phone-en.png](screenshots/conversation-phone-en.png)                 |
| The same, after switching to Spanish                 | [conversation-phone-es.png](screenshots/conversation-phone-es.png)                 |
| A conversation, tablet, Portuguese                   | [conversation-tablet-pt.png](screenshots/conversation-tablet-pt.png)               |
| A conversation, desktop, Portuguese                  | [conversation-desktop-pt.png](screenshots/conversation-desktop-pt.png)             |
| After the other player ended it, English             | [conversation-ended-phone-en.png](screenshots/conversation-ended-phone-en.png)     |
| Friendly gestures, English                           | [gestures-phone-en.png](screenshots/gestures-phone-en.png)                         |
| The room opened from a match, English                | [game-room-from-match-phone-en.png](screenshots/game-room-from-match-phone-en.png) |
| The Matches list, with a new message, English        | [matches-unread-phone-en.png](screenshots/matches-unread-phone-en.png)             |

| Phone                                                                  | Tablet                                                                   | Desktop                                                                    |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| ![The match screen on a phone](screenshots/match-options-phone-pt.png) | ![The match screen on a tablet](screenshots/match-options-tablet-pt.png) | ![The match screen on a desktop](screenshots/match-options-desktop-pt.png) |

### On the test project

In [test-project-screenshots](test-project-screenshots/). All show made-up players on the real test project. Taken in Chrome with animations off.

| Screen                                                            | File                                                                                                          |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| A new match, phone, Portuguese                                    | [match-popup-phone-pt.png](test-project-screenshots/match-popup-phone-pt.png)                                 |
| A new match, phone, Spanish                                       | [match-popup-phone-es.png](test-project-screenshots/match-popup-phone-es.png)                                 |
| The match screen, phone, Portuguese                               | [match-options-phone-pt.png](test-project-screenshots/match-options-phone-pt.png)                             |
| The match screen, tablet, Portuguese                              | [match-options-tablet-pt.png](test-project-screenshots/match-options-tablet-pt.png)                           |
| The match screen, desktop, English                                | [match-options-desktop-en.png](test-project-screenshots/match-options-desktop-en.png)                         |
| A request, as a notice elsewhere in the app, English              | [notice-request-phone-en.png](test-project-screenshots/notice-request-phone-en.png)                           |
| A conversation, phone, Portuguese                                 | [conversation-phone-pt.png](test-project-screenshots/conversation-phone-pt.png)                               |
| The same conversation, phone, English                             | [conversation-phone-en.png](test-project-screenshots/conversation-phone-en.png)                               |
| The same, after switching to Spanish                              | [conversation-phone-es.png](test-project-screenshots/conversation-phone-es.png)                               |
| Another conversation, phone, Spanish                              | [conversation-phone-es-uma.png](test-project-screenshots/conversation-phone-es-uma.png)                       |
| A conversation, tablet, Portuguese                                | [conversation-tablet-pt.png](test-project-screenshots/conversation-tablet-pt.png)                             |
| A conversation, desktop, English                                  | [conversation-desktop-en.png](test-project-screenshots/conversation-desktop-en.png)                           |
| The Matches list, with a new message, English                     | [matches-unread-phone-en.png](test-project-screenshots/matches-unread-phone-en.png)                           |
| The room opened from a match, English                             | [game-room-from-match-phone-en.png](test-project-screenshots/game-room-from-match-phone-en.png)               |
| A game request that ran out, Portuguese                           | [request-expired-phone-pt.png](test-project-screenshots/request-expired-phone-pt.png)                         |
| Two sessions: the notice on the desktop one                       | [devices-notice-desktop-en.png](test-project-screenshots/devices-notice-desktop-en.png)                       |
| Two sessions: the phone one, the same conversation                | [conversation-phone-en-second-session.png](test-project-screenshots/conversation-phone-en-second-session.png) |
| Two sessions: the desktop after the other player ended it         | [devices-ended-desktop-en.png](test-project-screenshots/devices-ended-desktop-en.png)                         |
| Two sessions: the desktop during a suspension                     | [devices-suspended-desktop-en.png](test-project-screenshots/devices-suspended-desktop-en.png)                 |
| Discovery off: a conversation's address                           | [off-conversation-address-en.png](test-project-screenshots/off-conversation-address-en.png)                   |
| Discovery off: an invitation from before the migrations, accepted | [off-invitation-accepted-en.png](test-project-screenshots/off-invitation-accepted-en.png)                     |
| Discovery off: a whole game, played to the end, Portuguese        | [off-game-over-pt.png](test-project-screenshots/off-game-over-pt.png)                                         |
| Discovery off: Profile                                            | [off-profile-en.png](test-project-screenshots/off-profile-en.png)                                             |
| The previous build: a match screen                                | [old-build-match-pt.png](test-project-screenshots/old-build-match-pt.png)                                     |
| The previous build: Play, with a room from a request              | [old-build-play-pt.png](test-project-screenshots/old-build-play-pt.png)                                       |
| The previous build: that room, Spanish                            | [old-build-room-es.png](test-project-screenshots/old-build-room-es.png)                                       |

## Not tested

- **The app against the live project.** The migrations were applied and checked there ([on the live project](#on-the-live-project)), but the app hasn't been used against it: [the test with two accounts](applying-migrations.md#test-it-with-two-accounts) is yours to do, with your own accounts. Interactions can't be used there while discovery is off.
- **Physical devices** and the Android and iOS apps.
- **A screen reader.**
- **Two physical devices logged in as the same player.** It was simulated with two independent browser sessions on the test project ([one player on two devices](#one-player-on-two-devices-simulated)).
- **The dashboard's SQL editor and Security Advisor pages themselves.** On the test project, the same SQL ran through the CLI as the same role, and the Advisor's checks through `supabase db advisors`, which runs them.
- **Rate limits and expiry by waiting:** tested in the database and through the API on the test project, by moving the stored times back or sending fast, not by waiting a day.
- **Push notifications:** none exist, as the brief said.
