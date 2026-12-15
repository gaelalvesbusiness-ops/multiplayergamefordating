# Database validation

Milestone 2, final validation. Written on 15 December 2026, for developers and whoever applies the migrations.

## Where each migration is

`supabase/migrations` holds 33 migrations.

| Migrations   | What                                                        | This computer | Test project (`multifulgame-test`) |       Live project        |
| ------------ | ----------------------------------------------------------- | :-----------: | :--------------------------------: | :-----------------------: |
| The first 27 | Milestone 1, and Milestone 2 Steps 2 to 5                   |    Tested     |              Applied               | **Applied**, switches off |
| 2 of Step 6  | The 18+ area and themed experiences                         |    Tested     |        Applied 15 Dec 2026         |        Not applied        |
| 4 of Step 7  | Deletions, lapsing checks, game history, the area's lookups |    Tested     |        Applied 15 Dec 2026         |        Not applied        |

None of the 27 live migrations was edited. On the test project, all 33 are in both columns of `supabase migration list`, and nothing is pending.

**The live project wasn't touched in this phase.** It last changed on 15 December 2026 at about 01:00 UTC, when Step 5 was applied with your approval and checked.

## On the test project

The full account is in [test-project validation](../step-7/test-project-validation.md). In short, against Section 10 of the brief:

| Checked                   | How                                                                                                                                                                                                                                                                           | Result                                                                                                                  |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| The project               | Each script checked the project's ID and name before doing anything, and refused any account not ending `@example.com`. The CLI was logged in for the run only, and every command named the test project. The project folder stayed connected to the live project, untouched. | `multifulgame-test`, every account made up                                                                              |
| Migration history         | `supabase migration list` before and after; the dry run                                                                                                                                                                                                                       | 27, then 33, in both columns; nothing pending                                                                           |
| Backup, and its restore   | `pg_dump` 17.12, then restored on a throwaway Postgres                                                                                                                                                                                                                        | No error; every row of 29 tables identical                                                                              |
| Structure                 | Both guides' checklists: tables, row level security, functions, triggers, indexes, the job, the switches                                                                                                                                                                      | Step 6: 15 rows true (row 15 false at the end, as expected once players use the area). Step 7: 15 of 15.                |
| Existing records          | Counts before and after applying; every row fingerprinted                                                                                                                                                                                                                     | Nothing lost or changed by applying                                                                                     |
| Foreign keys              | Unchanged by Steps 6 and 7, apart from the new tables' own. Every deletion left nothing behind.                                                                                                                                                                               | 7 accounts deleted over HTTP, 10 against the companion, 1 in the browser: nothing left in `public`, `private` or `auth` |
| Indexes                   | The checklists; the rollback rehearsal compared all of them                                                                                                                                                                                                                   | As expected, and identical after rollback and reapplying                                                                |
| Functions and permissions | The access tests, as players, as logged-out visitors and with the secret key                                                                                                                                                                                                  | Step 6: 46 passed. Step 7: 21 passed. Nothing saved.                                                                    |
| Row level security        | The checklists; the Security Advisor                                                                                                                                                                                                                                          | On for every table; 92 findings of the three expected kinds                                                             |
| Realtime                  | Players told of a closed experience over their private channels                                                                                                                                                                                                               | Within 4 seconds, with empty messages                                                                                   |
| The scheduled job         | Its runs in `cron.job_run_details`                                                                                                                                                                                                                                            | Every minute, as `postgres`; 80 runs, none failed                                                                       |
| The database types        | Generated from the test project and compared                                                                                                                                                                                                                                  | One difference, now in the code                                                                                         |

## Rolling back

Two rehearsals, neither on the test project itself:

- **On a throwaway copy of the test project.** The backup taken after applying was restored on a throwaway Postgres 17.12, with the sixth migration applied as on the test project. Step 7's `rollback.sql` then Step 6's, each in one transaction, gave back exactly the database from before Steps 6 and 7:
  - 29 tables and 255 columns;
  - 286 column rights and 120 functions;
  - 8 rules and 19 triggers;
  - 200 constraints and 89 indexes;
  - 4 switches and 1 job;
  - every row.

  The six then applied again, to a result identical to the test project.

- **On this computer, with data in it** (the security review). After Step 7's `rollback.sql`, everything was exactly as before Step 7: 135 tables, 147 functions, 101 indexes, 27 triggers. An experience the job had closed stayed closed. Step 7 then applied again cleanly.

The guides' SQL, every block, was run as written on a throwaway Postgres: "All the guides' SQL ran as described." That covers the checklists, the access tests, Step 7's rollback leaving Step 6's checklist true, and both rollbacks leaving Step 5's.

## Concurrency

Separate connections to a real Postgres 17.12, as separate phones would have, many times over. These are the final runs on the final 33 migrations, on 15 December 2026:

| Run                                            | What it races                                                                                                                                                                                                                                                                                  | Result                                                                                         |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Step 7** (`race-step7`, 250 s)               | R1–R4b: deleting an account against its own requests from other devices (8 and 14 kinds) and against its matches' requests (12 kinds), in both orders. R5–R7: checks running out or revoked during sends, reads, accepting, leaving, reports, deletions, suspensions and the switch going off. | All passed. 113 deleted accounts, nothing left. No contradictory state. No deadlock. No 23503. |
| **Step 6** (`race-step6`, 237 s)               | E1–E13: asking, accepting, leaving, reporting, blocking, the area's switch and preferences at the same instant.                                                                                                                                                                                | All 16 checks passed, including no contradictory state and no deadlock.                        |
| **Step 4 on Step 7** (`race-step4-on7`, 173 s) | Interactions: asking, accepting, messages, ending, leaving rooms, at the same instant.                                                                                                                                                                                                         | All 15 checks passed, including no contradictory state and no deadlock.                        |
| **Step 5 on Step 7** (`race-step5-on7`, 194 s) | Tic-tac-toe moves and rematches; the companion's budget, history deletion, suspensions and consent at the moment of sending.                                                                                                                                                                   | All 25 checks passed, including no contradictory state and no deadlock.                        |

The first final runs of the Step 6 and Step 4 races each reported one failure: their own set-up check, which still expected the number of migrations from before Step 7. Every race in them passed. With the count corrected, both were run again in full and passed.

**The tests would have caught the old problems.** Run on the database before Step 7, the same Step 7 races fail twice. R1 fails: the deleting account's own requests waited on the deletion until Postgres cancelled them, instead of stopping at once. R4b fails: reporting, blocking or passing on a player being deleted ended in the foreign-key error 23503, the error Step 6 reported. Earlier runs, while Step 7 was being written, found the four deadlocks it fixes.

**Over HTTP, on the test project:** six rounds of deleting an account while its other session and its match kept asking. Every deletion completed, and every answer was a code the app knows.

## The automated database tests

`npm test` runs the app's database tests on PGlite, Postgres compiled for JavaScript, with every migration applied. Step 7 added:

- tests for each of its changes;
- a `readOnly` option, so a function can be called the way the API calls a stable one;
- a scan that fails if a stable or immutable function players can call writes anything, directly or through another function.

The results are in [the complete testing report](complete-testing-report.md#automated-tests).

## Backups

All in `C:\Users\root\Documents\multifulgame-backups`, outside the project, never committed:

| File                                          | Project | When                 |
| --------------------------------------------- | ------- | -------------------- |
| `before-step-5-live-2026-12-15-00-53.dump`    | Live    | Before Step 5        |
| `before-step-6-7-test-2026-12-15-05-55.dump`  | Test    | Before Steps 6 and 7 |
| `after-step-6-7-test-2026-12-15-06-02.dump`   | Test    | After the first five |
| `before-fix-test-2026-12-15-06-43.dump`       | Test    | Before the sixth     |
| `final-validation-test-2026-12-15-07-21.dump` | Test    | At the end           |

With the snapshots beside them, and every earlier backup, kept as you asked.
