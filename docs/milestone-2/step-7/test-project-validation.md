# Validation on the test project

Milestone 2, Step 7. Written on 15 December 2026, for the client and whoever applies the migrations to the live project.

On 15 December 2026, between 05:50 and 07:25 UTC, Step 6's two migrations and Step 7's four were applied to the **separate test project, `multifulgame-test`**, and checked there, as the brief approved. The work followed [the guide](applying-migrations.md), the same one the live project will follow. Then the app, the API, Realtime, the scheduled job and the companion were tried through Supabase itself, with made-up players.

**The live project wasn't touched:** no command, query or login named it. Each script checked the project's name and ID before doing anything, and refused any account whose address didn't end `@example.com`. The project folder stayed connected to the live project, as it was, and every command named the test project explicitly. `.env.local` didn't change.

**Every switch is off again** afterwards, and the companion has no provider. The test project and every backup are kept, as you asked.

## Summary

| Part                         | Result                                                                                                                                                                                                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Before anything              | 27 migrations applied, each identical to this folder's file. 95 accounts, all made up. Nothing of Step 6 or 7 there. The dry run would apply exactly the five migrations that existed then.                                                                         |
| Backup, and its restore      | `before-step-6-7-test-2026-12-15-05-55.dump`, 415 KB, taken in 29 s. Restored on a throwaway Postgres 17.12: no error, and every row of the 29 tables identical to the snapshot taken before.                                                                       |
| Applying                     | The first five in 6.7 seconds, with `supabase db push`. The sixth, which fixes a problem found here, at 06:43, after its own backup.                                                                                                                                |
| The guide's checks           | All 33 migrations in both columns; nothing pending. Step 6's checklist: 15 rows true. Step 7's: 15 rows true. Nothing lost. Access tests: Step 6's 46 passed, Step 7's 21 passed, each saving nothing. The job ran every minute. Advisor: 92 findings, as expected. |
| The database types           | Generated from the test project; [one difference](#the-database-types), now taken into the code.                                                                                                                                                                    |
| Through the API and Realtime | Game history, a check revoked during an experience, a check running out with nobody reading, deletions raced against requests over HTTP: [all passed](#through-the-api-and-realtime).                                                                               |
| A problem found, and fixed   | The 18+ area's two lookups failed through the API. Fixed by the sixth migration, then checked here ([testing report](testing-report.md#the-area-failed-through-the-api)).                                                                                           |
| In the browser               | The final run: 24 checks passed, 0 failed, in three languages, on phone, tablet and laptop sizes, with two devices at once, a player going offline and back, and reloads ([in the browser](#in-the-browser)).                                                       |
| The companion                | Test replies in three languages; ten deletions raced against a message, each with a controlled answer and nothing left behind: 15 passed, 0 failed ([the companion](#the-companion)).                                                                               |
| Rollback rehearsal           | On a throwaway copy, not the test project: [all passed](#the-rollback-rehearsal).                                                                                                                                                                                   |
| At the end                   | Every switch off, no provider, no open experience. Final checks passed. Final backup `final-validation-test-2026-12-15-07-21.dump` (513 KB, 687 entries).                                                                                                           |
| The final journey            | Two new made-up players, from the app's own registration page to deleting their accounts, through every part of Milestone 2: 64 passed, 0 failed ([the final journey](#the-final-journey)).                                                                         |

## Before anything

At 05:54:

- 27 migrations were applied on the test project, each identical to the file in this folder;
- 95 accounts, every one a made-up `@example.com` account, created on 14 and 15 December;
- no Step 6 or Step 7 table, function or switch;
- the four switches off;
- one scheduled job, the nightly clean-up.

`supabase migration list` showed the 27 in both columns and only the new ones in this folder's. The dry run would apply exactly those, in order.

## Backup and restore

`pg_dump` 17.12 took `before-step-6-7-test-2026-12-15-05-55.dump` in 28.8 seconds: 415,036 bytes, 578 entries, read back by `pg_restore --list`. A snapshot of the counts, the catalogue and a fingerprint of every row of 31 tables was saved beside it.

The backup was then restored on a throwaway Postgres 17.12 on this computer, listening only on 127.0.0.1. `pg_restore` reported no error. Every table had the same rows as the snapshot, each one identical, from 1 row in `ai_settings` to 218 in `interaction_messages`. The throwaway server was then deleted.

Further backups, all in `C:\Users\root\Documents\multifulgame-backups`:

| File                                          | When                       |   Size |
| --------------------------------------------- | -------------------------- | -----: |
| `after-step-6-7-test-2026-12-15-06-02.dump`   | Right after the first five | 501 KB |
| `before-fix-test-2026-12-15-06-43.dump`       | Before the sixth           | 507 KB |
| `final-validation-test-2026-12-15-07-21.dump` | At the end, switches off   | 513 KB |

## Applying

`supabase db push --remote=<test project>` applied the first five migrations in 6.7 seconds, each in its own transaction. Afterwards all 32 were in both columns and the dry run had nothing to apply. A backup was taken at once.

The sixth migration came later, after [the API showed a problem](#a-problem-the-api-showed). Before it, a made-up player asking for the area's themes got `25006 cannot execute INSERT in a read-only transaction`. The dry run listed only the sixth. After it, all 33 migrations were in both columns, and the same player got the 6 themes.

## The guide's checks

Every check in [the guide](applying-migrations.md#check-that-it-worked), run as written, first after applying and again at the end:

- **History:** 33 migrations in both columns; the dry run empty.
- **Step 6's checklist:** 15 rows true after applying. At the end, row 15 is false, as the guide says it will be once players have used the area.
- **Step 7's checklist:** all 15 rows true, at the end too, including row 13 (every switch off) and row 14 (no experience open with a player who can't be in the area).
- **Nothing lost:** the counts before and after applying were the same.
- **Step 6's access test:** "Finished: 46 passed, 0 failed. Nothing was saved."
- **Step 7's access test:** "Finished: 21 passed, 0 failed. Nothing was saved."
- **The job:** it ran on the test project's own `pg_cron`, as `postgres`, every minute. At the end: 80 runs, none failed, 10 in the last 10 minutes.
- **Security Advisor:** 92 findings, of the same three kinds as after Step 5:
  - "RLS Enabled No Policy" for 27 tables;
  - "Signed-In Users Can Execute SECURITY DEFINER Function" for 64 functions;
  - "Leaked Password Protection Disabled", once.
    19 findings are new (Step 6's 5 tables and 13 functions, and `get_match_game_history`). None has gone.

## The database types

The types generated from the test project (`supabase gen types typescript`), 1685 lines, were compared with the ones written by hand for Steps 6 and 7. The only difference was in the themes' `labels` column: Supabase types it as `NonNullable<Json>`, since the column can't be null; the hand-written types had `Json`. `src/types/database.ts` is now the generated file. `npm run check` passes with it. Once the migrations are on the live project, generate them from there, as [the guide](applying-migrations.md#regenerate-the-database-types) says; they should be the same.

## Made-up players and checks

Eight new made-up players registered through Supabase Auth, as the app does, each with a username, an avatar, a country and discovery choices: Gil and Joana in Portuguese, Hanae, Kaito and Noemi in English, and Iker and Liana in Spanish, plus Otto in Portuguese. All have addresses ending `@example.com`.

- **Age checks.** Each was given a made-up age check, recorded with the secret key as the trusted service would, and marked `made-up-for-testing`: strong checks for seven, and a basic one for Otto, to see it refused. A first attempt stopped because names used in Step 6's rehearsal were taken; the second, with other names, passed.
- **Switches.** Discovery, Tic-tac-toe and the 18+ area were switched on, on the test project only, for the tests, then off at the end.
- **Matches and preferences.** Five pairs liked each other and matched, and agreed to the area's guidelines and set their preferences.
- **What's left.** The test project now has 103 accounts, all made up.

## Through the API and Realtime

Scripts that call Supabase's API exactly as the app does: PostgREST, Realtime and Auth.

| Part                                                                                             | Checked                                                                                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **A. Game history**                                                                              | Empty before playing. After a Tic-tac-toe game played as the app plays it, both see it: won for one, lost for the other. A player outside the match is told it doesn't exist; a logged-out request is refused.                                                                                                                       |
| **B. A check revoked during an experience**                                                      | The moment the revoked check is recorded, the experience has ended, closed by nobody. Both players were told over Realtime within 4 seconds, with nothing in the message but its id. Neither can send anything more, and each gets a code the app knows. A new passed check later doesn't reopen it.                                 |
| **C. A check running out, with nobody reading**                                                  | The job closed the experience 24 seconds after the check ran out, as nobody, and its run succeeded. Both were told over Realtime. A new check doesn't reopen it.                                                                                                                                                                     |
| **D. Deleting an account while its other session and its match keep asking, over HTTP, 6 times** | Every deletion completed. Every answer was a code the app knows: no foreign-key error, no deadlock. Afterwards the old session is told the account is gone. Nothing of the 7 deleted accounts was left in any table of `public`, `private` or `auth`. A first try stopped on a mistake in the script's own query; the second passed. |

## A problem the API showed

With the area switched on, the area's page failed for every player. Its two lookups, `get_experience_themes` and `get_experience_options`, write a row to count the request. Step 6 had declared them `stable`, and the API runs stable functions in a read-only transaction. The tests on this computer hadn't caught it, because they ran every function read-write.

The sixth migration declares them `volatile`, as every other function that counts requests is. After it was applied:

- the same player got the 6 themes;
- every stable function a player can call was checked again: 10 of them, none writing anything.

The tests on this computer now run stable functions read-only, as the API does, and fail if any player function declared stable writes. Without the fix, Step 6's own browser checks fail 26 times; with it, all 63 pass ([testing report](testing-report.md#the-area-failed-through-the-api)).

## In the browser

The app was built for the test project (`vite build --mode testproject`) and served on this computer. Chrome was driven by Playwright, with each made-up player in their own browser, at their own size and language. The final run, at 07:09, passed all 24 checks, with no page errors and no request to any other Supabase project:

- **Game history.**
  - Gil sees the game won against Hanae, in Portuguese; Hanae sees it on a laptop, in English.
  - Iker and Kaito haven't played yet, and the history says so, in Spanish, on a tablet.
  - With the match page open on Iker's tablet, Iker beats Kaito on another device and both leave the room. The history shows the game without a reload.
- **A check running out, with nobody touching either screen.**
  - Within a minute, Kaito's screen said "This experience has ended." Liana's said the area isn't available on the account. Neither said why.
  - The job had closed it, as nobody, 23 seconds after the check ran out.
  - Liana reloads: it stays over, with nothing to write in. After a new check and another reload, it doesn't come back.
- **Two devices and a dropped connection.**
  - Gil has the experience open on a phone and a laptop; Hanae has it open on a laptop. Gil sends from the phone, and it shows on the laptop and on Hanae's screen.
  - Hanae goes offline; Gil sends from the laptop; Hanae comes back online and it arrives, without a reload. Gil reloads the phone: both messages are there.
  - The database holds the two messages, each once.
- **Deleting an account on one device.** A player logged in on a phone and a laptop deletes the account on the phone. The account is gone from the test project. The laptop logs out by itself and says the account was deleted.
- **Accessibility.** axe found no WCAG 2.1 AA or best-practice problem on the pages checked.
- **Untranslated text.** No key name showed on any page, in any of the three languages.

Screenshots: [`test-project-screenshots/`](test-project-screenshots/).

**The first five runs didn't all pass.** The second found a real problem: when Liana's check ran out, Liana's own screen still showed the experience as going on, with nothing that could be sent. The app was fixed so that the screen follows along ([the app](implementation-overview.md#the-app)), and was checked on this computer, then here. The other stops were in the test script's own data, not the app:

- the limit of three requests a day in a match;
- matches that already had a game;
- an experience left open by an earlier run.

The script was changed for each. No check was removed or loosened.

## The companion

The companion's function was deployed to the test project with the test provider, which writes "[Test reply]" and never calls an AI company. The companion was switched on there for the tests.

- **Test replies:** in Portuguese, English and Spanish, each marked as a test reply.
- **Ten deletions raced against a message,** each deleting a little later than the last, from 0 to 900 ms after sending. Every deletion completed, and nothing of the account was left. The message got one of these answers:
  - `401 not_logged_in`, six times;
  - `409 ai_reply_discarded`, once;
  - `403 ai_not_eligible`, twice;
  - `200`, answered before the deletion, once.

  The old session was refused with 401 every time afterwards.

- **In the browser:** a made-up player, Uli, logged in, agreed, sent a message, and got a test reply.

The first two runs each found an answer the script didn't yet expect: `ai_not_eligible`, then `ai_reply_discarded`. Both are answers the app already knows and explains, with nothing left behind. The app now also takes them as a reason to check whether the account is still there, and the script accepts them. The third run passed 15 of 15.

Afterwards the function was set back to no provider, and the companion and its provider were switched off. Test replies are not allowed, as on the live project. No paid AI was used.

## The rollback rehearsal

Not on the test project: on a throwaway Postgres 17.12 on this computer, listening only on 127.0.0.1.

1. The backup taken right after applying was restored, and the sixth migration applied, so it matched the test project.
2. Step 7's `rollback.sql`, then Step 6's, each in one transaction.
3. Compared with the backup from before Steps 6 and 7, everything was identical, every row of the 29 tables included:
   - 29 tables and 255 columns;
   - 286 column rights and 120 functions;
   - 8 rules and 19 triggers;
   - 200 constraints and 89 indexes;
   - 4 switches and 1 scheduled job.
4. The six migrations applied again cleanly. The result was identical to the test project after applying.

The throwaway server was then deleted.

## At the end

- Discovery was switched off with an experience open. The job closed it 11 seconds later, as nobody, and its run succeeded. This is the behaviour described in [known limitations](known-limitations.md).
- Every switch is off, the companion has no provider, and no experience is open.
- The guide's checks passed again ([above](#the-guides-checks)).
- Final counts:

  | Accounts | Matches | Rooms | Interactions | Messages | Tic-tac-toe games | Age checks | Reports |
  | -------: | ------: | ----: | -----------: | -------: | ----------------: | ---------: | ------: |
  |      103 |      54 |    54 |          104 |      231 |                43 |         96 |       9 |

- Final backup: `final-validation-test-2026-12-15-07-21.dump`, 512,825 bytes, 687 entries, read back by `pg_restore --list`.

## The final journey

After everything above, at about 08:05 UTC, two new made-up players went through the whole of Milestone 2 in the final build, against this project: registration, profiles, languages, discovery, matching, a conversation, gestures, the card game, Tic-tac-toe and the game history, the companion with test replies, the 18+ area and an experience, withdrawing consent, a report and a block, and deleting both accounts. For it, the companion's function was given test replies again, then set back to no provider, and discovery, Tic-tac-toe, the area and the companion were switched on, then off.

The second run passed all 64 checks. The first failed one, the script's own wait for a heading the page doesn't have. [The complete testing report](../final-validation/complete-testing-report.md#the-journey) has each step.

Afterwards: every switch off, the companion with no provider and no test replies, neither player's account left, no experience open, every account made up, and the job's 129 runs so far all succeeded.
