# Testing report

Milestone 2, Step 7. Written on 15 December 2026, for the client and developers.

This page covers what was tested for Step 7, and how. Step 7 was tested in two places:

- **on this computer**: the automated tests; Postgres 17.12 set up as Supabase is; Chrome with a simulated Supabase;
- **on the test project**, `multifulgame-test`, through Supabase itself ([test-project validation](test-project-validation.md)).

Nothing was tested on the live project, on a physical device, or in production. Every result here is from the final code and the final four migrations.

[The complete testing report](../final-validation/complete-testing-report.md) covers the whole milestone.

## Where things stand

| What                                                          | Result                                                                                                                                                     |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                                    | 310 tests, all passed, none skipped, in 40 seconds. 11 are new for Step 7                                                                                  |
| `npm run check`, `npm run build`, the function's `deno check` | All passed: types, lint with no warnings, formatting; the build; the function type-checks                                                                  |
| Concurrency: Step 7's races                                   | All passed: 113 deleted accounts, nothing left, no deadlock, no 23503                                                                                      |
| Concurrency: Steps 4, 5 and 6's races on Step 7               | All passed: Step 6, 16 checks; Step 4, 15; Step 5, 25                                                                                                      |
| Security review                                               | 76 checks, all passed, rollback included                                                                                                                   |
| The guides' SQL                                               | All ran as described                                                                                                                                       |
| Step 7 in Chrome                                              | 38 checks, all passed; no accessibility findings                                                                                                           |
| Steps 4 to 6 in Chrome, with the new build                    | 290 checks, all passed                                                                                                                                     |
| Older builds on the Step 7 database                           | The Step 6 build: 63 passed. The Step 5 build: 131 passed.                                                                                                 |
| The new build on older databases                              | All passed: Step 5's database, 12; Step 4's, 11; Step 3's, 17                                                                                              |
| Every screen, five widths, three languages                    | 235 screen views, none with a problem                                                                                                                      |
| The test project                                              | Everything passed in the end ([test-project validation](test-project-validation.md))                                                                       |
| The final journey, on the test project                        | Registration to account deletion, two new made-up players: 64 passed, 0 failed ([the journey](../final-validation/complete-testing-report.md#the-journey)) |
| Physical devices                                              | **Not done**: none available                                                                                                                               |

## Automated tests

`npm test` runs every file in `tests/` with Node's test runner, on PGlite: Postgres compiled for JavaScript, in memory, with all 33 migrations applied. **310 tests, all passed**, none skipped or left to do, in 40 seconds, on 15 December 2026 after the last change to the code. Step 6 had 299; Step 7 added 11.

### New in Step 7

| File                  | Test                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------- |
| `accounts.test.ts`    | a deleted account's session, still valid for a while, can't do anything more                        |
| `accounts.test.ts`    | the player's gate lets a request through only while the account is there                            |
| `auth.test.ts`        | a deleted account is noticed from the answers it gets, and doubted from four it shares              |
| `experiences.test.ts` | the themes and a match's options load as the API runs them, read-write, and count as requests       |
| `experiences.test.ts` | a check that runs out as time passes is refused at once, then closed by the next read               |
| `experiences.test.ts` | reading an experience's messages closes it too, whichever player lapsed                             |
| `experiences.test.ts` | the job closes every experience that has lapsed, however late it runs, and runs every minute        |
| `experiences.test.ts` | a revoked check, or new guidelines, close at once; a request the other withdrew still says so       |
| `ticTacToe.test.ts`   | a match's game history lists the games both finished, newest first, with each one's result          |
| `ticTacToe.test.ts`   | only the two players of an active match can read its game history                                   |
| `access.test.ts`      | a function players call that is stable or immutable writes nothing, so the API can run it read-only |

### Changed

- **`experiences.test.ts`**: "losing the age check part-way stops messages, never leaving" became "losing the age check part-way ends the experience for both at once, and stops messages". The behaviour it tests changed on purpose. In Step 6, the experience stayed open with nothing allowed in it; now it closes. The new version checks more:
  - the experience is ended, by nobody, with the reason `unavailable`;
  - both players' sends are refused;
  - both players see it ended, and neither as closed by the other;
  - leaving afterwards changes nothing.
- **`access.test.ts`**: the count of functions players can run goes from 67 to 68, for `get_match_game_history`. Every one still needs a login and has a fixed search path.
- **`restrictions.test.ts`**: `get_match_game_history` joins the list of functions refused when discovery is off.
- **`tests/database.ts`**:
  - a `readOnly` option runs a call in a read-only transaction, as the API runs a stable function;
  - its stand-in for `pg_cron` now keeps the jobs it's given, so the tests can check what's scheduled.

**No test was removed or loosened.** `git diff e9539be -- tests/` removes six lines:

- the old function count, 67;
- an import line, rewritten;
- the old stand-in for scheduling a job;
- the old signature of `as()`;
- the old version of the test above, with its three checks. Its replacement has nine.

## The area failed through the API

The test project found a bug the tests on this computer couldn't.

**What happened.** With the 18+ area switched on, its page failed for every player. `get_experience_themes()` and `get_experience_options()` count each call against the player's allowance, which writes a row. Step 6 had declared both `stable`. PostgREST, Supabase's API, runs a stable function in a read-only transaction, so each call failed with "cannot execute INSERT in a read-only transaction" (25006).

**Why the tests missed it.** The automated tests and the simulated Supabase called every function read-write.

**The fix.** The fourth migration, `20261218150000_let_area_lookups_count_requests.sql`, declares both `volatile`, as every other function that counts requests is.

**So it can't happen again:**

- the simulated Supabase behind the browser tests now runs stable functions read-only, as PostgREST does. Step 6's own browser suite, run against the database without the fix, then fails 26 of its checks (20 pass); with the fix, all 63 pass;
- `tests/database.ts` can run a call read-only, and a test does so with the themes;
- a new test reads the body of every function in `public` and `private`. It fails if one declared stable or immutable writes, locks or schedules anything, directly or through a function it calls, however deep. After the fix: none does;
- on the test project, after the fix, all 10 stable functions players can call were checked again: none writes.

## The screens following along

The test project's second browser run found a second problem. When Liana's check ran out during an experience, Liana's own screen still showed it going on, though nothing could be sent from it. Kaito's said it couldn't find the experience, as if it had ended more than a day ago. The causes:

- the list of experiences kept showing what it last read when a request failed;
- a failure meaning "no longer allowed" didn't make anything read again;
- the area's status wasn't read again.

The fix is in `useExperiences.ts`, `useArea.ts`, `InteractionsProvider.tsx` and `ExperiencePage.tsx`:

- the player's screen now says the area isn't available on the account;
- the other player's says "This experience has ended." rather than "We couldn't find this experience…".

The browser suite on this computer was made stricter to match: before, it reloaded the page; now it checks both screens change by themselves.

## At the same instant

`race-step7`, on a throwaway Postgres 17.12 with separate connections, as separate phones would have. All 33 migrations applied by `postgres`, which isn't a superuser. It took 250 seconds.

| Race    | What                                                                                                                                                                                                       | Result                                                                                                                                                                                                                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **R1**  | Deleting an account while its other devices send 8 kinds of request, one through each of the gate's ways in, 3 times                                                                                       | Each stopped at once with `account_deleted`                                                                                                                                                                                              |
| **R2**  | A request already through the gate, held open, 8 times                                                                                                                                                     | The deletion waited for it, then deleted everything, its rows included                                                                                                                                                                   |
| **R3**  | Deleting an account while 3 of its own requests come from other devices, 14 kinds, 40 times                                                                                                                | The deletion always completed. Each request finished first, or answered a code the app knows. Never 23503.                                                                                                                               |
| **R4**  | Deleting an account while its match acts on it, 12 kinds, 40 times: accepting its invitation, liking, messaging, asking, accepting, moving, reporting, blocking, passing on, asking for a rematch, reading | The deletion always completed, nothing of it was left, every answer was a code the app knows                                                                                                                                             |
| **R4b** | The other player reporting (for spam, and as seeming under 18), blocking, passing on or asking for a rematch, held against a deletion in both orders                                                       | The second always waited for the first. A request after the deletion answered a known code; a deletion after the request completed.                                                                                                      |
| **R5**  | A check running out as time passes, 4 times                                                                                                                                                                | Both players' messages refused at once, before anything closed it. The job closed it, as nobody. Both apps were told, with empty updates.                                                                                                |
| **R6**  | The job running at the moment of sends, reads, leaving, reports, deletions, a suspension, a second job or the switch going off, 30 times                                                                   | Nothing lapsed left open, no message after an ending, every answer a known code                                                                                                                                                          |
| **R7**  | A check revoked while both players send and read, and while a request is being accepted, 16 times                                                                                                          | Both closed at once, as nobody; no message stored after the end                                                                                                                                                                          |
|         | Afterwards                                                                                                                                                                                                 | Nothing of the 113 deleted accounts in any table. No contradictory state: no experience open with a player who can't be in the area, no message outside an experience, no two open in a match, no live update with content. No deadlock. |

**The races catch the old problems.** On the database before Step 7, R1 and R4b fail. The deleting account's own requests waited on the deletion until Postgres cancelled them. Reports, blocks and passes on a player being deleted ended in 23503, the error in Step 6's report. While Step 7 was being written, these races also found four possible deadlocks, each since an earlier step ([database migrations](database-migrations.md#1-deleting-an-account-while-its-in-use)). All four were fixed.

**Earlier steps' races, again, on the final migrations:** all passed. Step 6's `race-step6` (E1–E13, 237 seconds): 16 checks. Step 4's, on all 33 migrations (173 seconds): 15. Step 5's Tic-tac-toe and companion races (T1–T12, A1–A9, 194 seconds): 25. Each ends with no contradictory state and no deadlock. The first final runs of the Step 6 and Step 4 races each failed one check, their own set-up count, which still expected the number of migrations from before Step 7; every race in them passed, and with the count corrected both passed in full.

## Security review

`security-step7`: **76 checks, all passed**, on a throwaway Postgres 17.12 with Supabase's roles. It covers:

- data kept;
- rights;
- reaching the new parts directly;
- the history;
- a check revoked, and a check running out;
- what players did before;
- deleting an account;
- undoing Step 7.

[The security review](../final-validation/security-review.md#step-7s-own-review) has the details.

## The guides' SQL

Every SQL block in [applying the migrations](applying-migrations.md), and Step 6's guide, run as written on a throwaway Postgres with made-up data. "All the guides' SQL ran as described." It covered:

- Step 7's checklist: 15 rows true;
- its access test: "Finished: 21 passed";
- after Step 7's `rollback.sql`, Step 6's checklist passing, apart from the rows its guide expects, and the lookups stable again;
- after both rollbacks, Step 5's checklist passing;
- then both steps applying again.

## In the browser

Chrome, driven by Playwright, against a simulated Supabase. That's the project's own migrations in PGlite, behind the same API the app uses, running stable functions read-only as PostgREST does. Made-up players only. Nothing left this computer.

**Step 7's own checks** (`s7-flow`): 38 passed, 0 failed.

- **A match's game history.** None before any game. Then three, newest first: a card game left early, one played to the end, and Tic-tac-toe won, with the result from each player's side, in English, Spanish and Portuguese. It fits the screen at 390, 662, 820 and 1440 pixels. Each date is a real time element.
- **A check revoked during an experience.** It ends at once for both, live:
  - Bea's page says it has ended, with no reason;
  - Caio's says the area isn't available on the account, and stays so after a reload.
- **A check running out, with nobody acting.** The job closes it. Both pages leave it, live. The match says it ended, not that Duda left. A new check doesn't bring it back.
- **A check running out while Bea sends.** Nothing is stored; the read that follows closes it, before any job.
- **An account deleted on one of four devices.**
  - The tablet logs out by itself when opened again.
  - The laptop's next save is refused, then it logs out.
  - The second phone, on Discover, checks and logs out.
  - Each says why, and none keeps the session.
- **The rest.** axe found nothing at WCAG 2.1 AA or best practice. No key names in any language. Every live update was empty. No page errors.

**Steps 4 to 6's suites, with the Step 7 build:** Step 6, 63; Step 5, 64, 26 (keyboard), 31 (consent) and 10 (recovery); Step 4, 57, 26 (keyboard) and 13 (regression). All 290 passed.

### Older databases and older builds

The order of applying and deploying shouldn't matter, so both directions were tried:

| Build                                     | Database                                 | Result                                                                                                                                                                                                      |
| ----------------------------------------- | ---------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 7 (new)                              | Up to Step 5, as the live project is now | 12 passed. Nothing of Step 6 is offered or asked for, apart from the area's address when typed. Each time the match page asked for the history, it was told it isn't there and showed none. No page errors. |
| Step 7 (new)                              | Up to Step 4                             | 11 passed. Nothing of Step 5 or later is offered. The match page asks once for the history, is told it isn't there, and shows none.                                                                         |
| Step 7 (new)                              | Up to Step 3                             | 17 passed                                                                                                                                                                                                   |
| Step 6 (`e9539be`, built from the commit) | All 33 migrations                        | Step 6's suite: 63 passed. Its experiences now close when access lapses, and its screens show that as an ended experience.                                                                                  |
| Step 5 (`33404bd`, built from the commit) | All 33 migrations                        | Step 5's four suites: 64, 26, 31 and 10, all passed                                                                                                                                                         |

## Every screen, every size

The responsive and language sweep checked 47 screens at 320, 375, 662, 768 and 1280 pixels, in Portuguese, English and Spanish: 235 screen views. None was wider than the screen, each had a main heading, and no untranslated key showed. There were no page errors ([mobile testing](../final-validation/mobile-testing.md)).

## Rolling back

- **On this computer**, with data in it: Step 7's `rollback.sql` gave back exactly what was there before Step 7. The comparison covered tables, columns, rights, functions, rules, triggers, constraints, indexes, jobs and switches. An experience the job had closed stayed closed. Then Step 7 applied again, and the job ran.
- **On a throwaway copy of the test project**: Step 7's then Step 6's rollback gave back the database from before both, every row included, and the six applied again identically ([test-project validation](test-project-validation.md#the-rollback-rehearsal)).

## Not tested

- **Physical devices, iOS, the installed Android app:** none available ([mobile testing](../final-validation/mobile-testing.md)).
- **The live project:** not to be touched without your approval.
- **A real AI provider, real age verification:** none approved; stand-ins only.
- **Firefox, Safari, screen readers listened to by a person, Google Translate, animations, waiting a real day:** see [the manual checklist](../final-validation/final-manual-testing-checklist.md).
