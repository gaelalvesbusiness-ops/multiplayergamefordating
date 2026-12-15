# Testing report

Milestone 2, Step 5. 14 December 2026, updated on 15 December after the migrations went on the live project.

Two kinds of testing, both with made-up players only:

- **On this computer:** local databases, a local stand-in for Supabase, and Chrome.
- **On the separate Supabase test project**, `multifulgame-test`, with your approval: the migrations, the server function deployed with the test provider, and the app in Chrome against it. See [on the test project](#on-the-test-project).

Every AI reply in both came from the **test provider**, which writes labelled, predictable replies and calls nothing outside. **No real AI provider was called**, and nothing was spent. Nothing ran on a physical phone or tablet.

Then, on 15 December, with your approval, **the three migrations were applied to the live project**, and the live database was checked: see [the live project](#the-live-project-15-december-2026). Only the database: nothing was deployed or switched on, and no app was used against it.

## Where things stand

| Status                                 | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Implemented**                        | The AI companion, Rubi, with its consent notice and break reminders; Tic-tac-toe against the computer and with a match; the three migrations, the server function and their guides. See [the overview](implementation-overview.md).                                                                                                                                                                                                                                                                                                                                      |
| **Tested locally**                     | 276 automated tests (95 new). On a real Postgres 17 server: 25 concurrency checks, hundreds of races in all; a 107-check security review; every SQL block in the guides (30 checks). In Chrome: 141 checks across five Step 5 runs, and Step 4's four runs again (113 checks).                                                                                                                                                                                                                                                                                           |
| **Tested with the test AI provider**   | Every path through the server function's code, in Node.js. The companion in Chrome against the local stand-in. And on the test project, through the deployed server function: 82 checks through its address, races, and Chrome in three languages. **These show how the app handles replies, refusals and failures. They don't show how a real model writes, refuses or classifies:** the test provider's replies and its "classifier" are scripted.                                                                                                                     |
| **Tested with an actual AI provider**  | **Nothing.** No account, no key, no call.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Validated on the test project**      | **The separate Supabase test project, with made-up players.** The migrations applied, undone and applied again; the Security Advisor; the server function deployed; 82 companion checks and 37 Tic-tac-toe checks through the API; requests at the same instant; 44 checks in Chrome with Supabase's own Realtime; the Step 4 build on the Step 5 database (27); and everything switched off again (23). On 15 December, the Milestone 1 Android builds and the Step 4 build on the Step 5 database, every switch off (385, [older builds](old-build-compatibility.md)). |
| **Verified on the live database**      | **15 December 2026, at the database only.** The three migrations applied after a backup restored and compared (86 rows identical); 27 in the history; the checklist 18 of 18; every existing row unchanged; the access test, 56 passed, rolled back; the same 73 Advisor findings as the test project; the schema identical to the test project's; the types identical. Every switch off. **The app wasn't used against it, and nothing was deployed.** See [on the live project](#on-the-live-project).                                                                 |
| **Tested in simulated mobile layouts** | Desktop Chrome at 390 × 844, 662, 820 × 1180 and 1440 × 900 pixels, locally and against the test project.                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| **Tested on physical devices**         | **Nothing.**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |

## Results

### On this computer

| What                                                        | Checks | Passed | Where                                                                       |
| ----------------------------------------------------------- | -----: | -----: | --------------------------------------------------------------------------- |
| `npm run format`, `npm run check` (types, lint, formatting) |      – |      ✓ |                                                                             |
| `npm test`                                                  |    276 |    276 | [Automated tests](#automated-tests)                                         |
| `npm run build`                                             |      – |      ✓ | [The build](#the-build)                                                     |
| `deno check` of the server function                         |      – |      ✓ | [The server function](#the-server-function)                                 |
| Requests at the same instant, on Postgres 17                |     25 |     25 | [At the same instant](#at-the-same-instant)                                 |
| Security review, on Postgres 17                             |    107 |    107 | [Security review](#security-review)                                         |
| The guides' SQL, on Postgres 17                             |     30 |     30 | [The guides' SQL](#the-guides-sql)                                          |
| Step 5 in Chrome, five players                              |     64 |     64 | [Step 5 in the browser](#step-5-in-the-browser)                             |
| Consent and break reminders, in Chrome                      |     31 |     31 | [Consent and break reminders](#consent-and-break-reminders)                 |
| Reloading and losing the connection, in Chrome              |     10 |     10 | [Reloading and losing the connection](#reloading-and-losing-the-connection) |
| Step 5 by keyboard only, in Chrome                          |     26 |     26 | [Keyboard only](#keyboard-only)                                             |
| The build without the Step 5 migrations, in Chrome          |     10 |     10 | [Without the Step 5 migrations](#without-the-step-5-migrations)             |
| Step 4's flow, keyboard and Step 3's screens, in Chrome     |     96 |     96 | [Step 4, again](#step-4-again)                                              |
| Step 4's run without its migrations, in Chrome              |     17 |     17 | [Step 4, again](#step-4-again)                                              |

Every run above was repeated after the last change to the code or the migrations.

### On the test project

| What                                                                                         |      Checks |        Passed | Where                                                                                                                              |
| -------------------------------------------------------------------------------------------- | ----------: | ------------: | ---------------------------------------------------------------------------------------------------------------------------------- |
| The guide, parts 1 to 8, with part 4 done twice                                              |           – |             ✓ | [The procedure](#the-procedure)                                                                                                    |
| Step 11's access test, run in the project                                                    |          56 |            56 | [The procedure](#the-procedure)                                                                                                    |
| The Security Advisor                                                                         | 73 findings | each reviewed | [The security advisor](#the-security-advisor)                                                                                      |
| The companion, through the deployed server function                                          |          82 |            82 | [The server function on Supabase](#the-server-function-on-supabase)                                                                |
| Tic-tac-toe, through the API and Realtime                                                    |          37 |            37 | [Tic-tac-toe on Supabase](#tic-tac-toe-on-supabase)                                                                                |
| Requests at the same instant, through the API                                                |          12 |            11 | [At the same instant, on Supabase](#at-the-same-instant-on-supabase): the one failure was the check's own mistake, explained there |
| The same, the whole script again on 15 December                                              |           8 |             8 | [At the same instant, on Supabase](#at-the-same-instant-on-supabase): with the corrected budget check                              |
| Step 5 in Chrome, five players                                                               |          44 |            44 | [In Chrome, against the test project](#in-chrome-against-the-test-project)                                                         |
| The Step 4 build on the Step 5 database, in Chrome                                           |          27 |            27 | [The Step 4 build](#the-step-4-build-on-the-step-5-database)                                                                       |
| Older builds, 15 December: Milestone 1 Android builds and the Step 4 build, every switch off |         385 |           385 | [Older builds on the Step 5 database](old-build-compatibility.md)                                                                  |
| Switching everything off, and checking it                                                    |          19 |            19 | [Putting the test project back](#putting-the-test-project-back)                                                                    |
| Everything switched off, in Chrome                                                           |           4 |             4 | [Putting the test project back](#putting-the-test-project-back)                                                                    |
| Database types generated from the project                                                    |           – |             ✓ | [The procedure](#the-procedure)                                                                                                    |

### On the live project

15 December 2026. At the database only.

| What                                                                                                                             |      Checks |        Passed | Where                                                  |
| -------------------------------------------------------------------------------------------------------------------------------- | ----------: | ------------: | ------------------------------------------------------ |
| Before applying: the target, the history, the recorded SQL on both projects, the dry run, a quiet moment                         |          14 |            14 | [The live project](#the-live-project-15-december-2026) |
| The backup, restored into a throwaway Postgres and compared                                                                      |          21 |            21 | [The live project](#the-live-project-15-december-2026) |
| Applying the three migrations                                                                                                    |           – |             ✓ | [The live project](#the-live-project-15-december-2026) |
| After applying: the history, a second dry run, the recorded SQL, the checklist's 18 rows, the switches, the settings, no records |          13 |            13 | [The live project](#the-live-project-15-december-2026) |
| Every existing row, before and after, in 21 tables: the 19 app tables (86 rows) and `auth`'s users and identities (4 rows) ¹     |     90 rows |     unchanged | [The live project](#the-live-project-15-december-2026) |
| Step 11's access test, undone by its own error                                                                                   |          56 |            56 | [The live project](#the-live-project-15-december-2026) |
| The Security Advisor                                                                                                             | 73 findings | each expected | [The live project](#the-live-project-15-december-2026) |
| The schema compared with the test project's, 11 kinds of object                                                                  |          11 |            11 | [The live project](#the-live-project-15-december-2026) |
| Database types generated from the live project                                                                                   |           – |     identical | [The live project](#the-live-project-15-december-2026) |

¹ Corrected on 15 December 2026, in Step 6. This row first said "21 tables, 86 rows". The snapshot fingerprinted 21 tables, which held 90 rows. The backup, which covers only the app's schemas, could compare only the 19 app tables, which held 86. Both comparisons found every row unchanged. [Step 6's overview](../step-6/implementation-overview.md#the-19-tables-and-the-21-tables-in-step-5s-report) explains the difference.

## Automated tests

`npm test` runs 276 tests in about 40 seconds. They run against the real migrations, in an in-memory Postgres (PGlite), and against the server function's own code with the test provider. The 181 tests from before Step 5 all still pass. No assertion was weakened or removed.

### New

`tests/ticTacToeRules.test.ts`, 10 tests, the rules and the computer, in the app:

- every board a game can reach, 5,478, of which 958 are final: 626 won by X, 316 by O, 16 drawn;
- the board starts empty, X goes first, and the players take turns;
- a taken square, a square off the board, and any move after the end are refused;
- three in a row, in a column or on a diagonal wins, with its line; a full board with no line is a draw;
- the computer plays only free squares, on its turn, and stops when the game is over;
- it takes a win when there is one, at every level;
- on medium and hard, it blocks a line it can't beat;
- on hard, it never loses, whoever starts and however the player plays: every possible game was played;
- the database finds the same lines and winners as the app, on every one of the 5,478 boards.

`tests/ticTacToe.test.ts`, 21 tests, games between players, in the database:

- accepting opens one room with one game, the player who asked as X, on an empty board;
- nothing starts until it's accepted, and asking twice, or both at once, makes one game;
- the game starts once both players are in the room;
- X moves first, then the players take turns; out of turn is refused;
- a taken square, a square off the board, and an out-of-date move are refused;
- a row, a column or a diagonal wins, with its line, and nothing can be played after; a full board is a draw;
- nobody outside the game can see it, join it, or play in it;
- a modified app can't change the board, the winner or whose turn it is directly;
- a rematch needs both players, and the next game swaps symbols;
- leaving closes the room, and the game is abandoned by that player;
- ending the interaction, or leaving before it starts, cancels a game that hadn't started;
- blocking, a suspension or removing the match ends the game for both and closes its room; nothing more can be played;
- deleting an account deletes its games and moves, and the other player's room with them;
- every change tells the room's channel, with an empty message, and nobody else;
- a card game can't start in a Tic-tac-toe room, nor a Tic-tac-toe game in a card room;
- while it's switched off, Tic-tac-toe can't be asked for, accepted or rematched, but an open game can finish;
- unverified players, and everyone while discovery is off, can't ask for a game;
- a player can make only so many moves in a minute.

`tests/aiCompanion.test.ts`, 26 tests, the companion in the database:

- a turn stores the message and the reply, and the next one gets them as context;
- the same request sent again gets the same reply, and counts nothing;
- nothing starts while the companion is off, or for anyone who may not use it;
- test replies only where they're allowed, and an outside provider only when its switch is on;
- messages must have something in them, and not too much;
- one message at a time for each player, until an earlier one is given up on;
- after the provider failed, a message can be sent again, a few times;
- an unsafe message loses its text, and is never sent again;
- messages stopped before the provider are counted, but nothing of them is stored;
- the per-minute and per-day limits; the limit on replies being written at once across the app; the daily and monthly budgets, counting replies being written;
- a new conversation ends the open one, and only the newest are kept; a conversation has a limit on its length; the context sent with a message is limited, newest kept;
- history is read a page at a time;
- only the player can see, end or delete their conversations;
- ending and deleting conversations, and the whole history;
- replies can be reported once, and the report outlives the conversation;
- deleting an account deletes everything the companion kept about it;
- old records are deleted on schedule;
- **consent:** nothing is sent until the player agrees to the current notice and the provider that's set up; a player can withdraw, keep their history, and agree again, with both periods on record; a new notice or another provider asks again, and consent to the test provider never counts for a real one; while no provider can answer, nobody is asked to agree; consent can only be given while the companion can talk to the player.

The tests from the first Step 5 report that send messages now agree to the notice first, as a player must. What they check is unchanged.

`tests/aiHandler.test.ts`, 21 tests, the server function's handler, with the test provider:

- a player gets a labelled test reply in their language, and it's stored; the test provider is predictable; a conversation carries on, with what came before;
- the same request again returns the same reply without calling the provider; two messages at once: the second waits;
- personal details, attempts to change Rubi's instructions, and explicit content never reach the provider;
- a message the classifier flags is stopped, and loses its text;
- a reply that fails a check is withheld, never shown; if a check can't be made, nothing is shown;
- each kind of provider failure is recorded, settled and answered as it should be;
- a player leaving stops the call, and the turn is settled;
- after a failure, the same message can be sent again, and is answered once;
- long replies are cut to the length allowed; usage and cost are recorded for every call;
- who may call, and how: logged in, from the app's addresses, with a well-formed request;
- the database's refusals reach the app as the right answers;
- without a provider, or with test replies not allowed, the companion is unavailable;
- answers and logs never carry secrets, instructions or what players wrote;
- **origins add to the login check and never replace it:** a request from an address not listed is refused, an empty list allows no browser, and `*` is refused as a setting; a request with no origin at all still needs a login and goes through every other check;
- the test provider answers made-up test accounts only;
- without the player's consent, nothing reaches the provider.

`tests/aiProviders.test.ts`, 16 tests, the settings, the checks and the providers:

- with no settings, there's no provider and nothing is called; settings are checked and limited to safe values;
- a provider without the settings it needs answers no one: the test provider without its test-account ending, Anthropic without the classifier, any provider with no allowed origins, and any setting for the SDK's own retries;
- costs are in millionths of a dollar, rounded up;
- ordinary messages pass the rules, in every language; the rules stop personal details, instruction changes and explicit content, and withhold replies that claim feelings, repeat the instructions or link out;
- the classifier's one-word answers are read strictly;
- Rubi's instructions: an AI, safe topics, the player's language;
- the conversation sent to the provider alternates, starting with the player; replies are tidied to the length allowed;
- a call is stopped at its time limit, or when the player leaves;
- the test provider: labelled, in three languages, and each of its scenarios;
- Claude, through a simulated client: asked for a short reply, with no extended thinking, low effort and limits set; its refusals, empty answers and cut-off answers; its errors sorted, and the player leaving counted as cancelled.

`tests/access.test.ts` has a new test: only the secret key can run the four functions the server function uses, and nothing else can.

### Changed

- `tests/access.test.ts` has the 5 new public tables among those that must have row level security, that logged-out visitors can't touch, and that players can't write. It counts 54 public functions instead of 37, each needing a login: 50 for players and 4 that only the secret key can run. It checks that the private AI tables and functions are out of reach, consent included: a player can't write a consent directly, or run the consent check.
- `tests/restrictions.test.ts`, which sorts every function by how it treats a suspended player, has the new ones. The three game functions are refused, like every other move in a game. The functions for what's available, and for the player's own conversations with Rubi, always work: they read, end and delete only the player's own data. Withdrawing consent always works; giving it is refused to a suspended player.
- `tests/database.ts` gained a helper that switches a feature on, and one that waits, if needed, until a minute has at least 10 seconds left. Limits are counted per minute of the clock, so three tests that make a minute's worth of requests could fail now and then when they straddled a minute's end. They now start clear of it. Nothing they check changed.
- `tests/interactions.test.ts` and `tests/safety.test.ts` use that helper.

## At the same instant

The in-memory tests run one request at a time. Requests that really arrive together were tested on a throwaway **Postgres 17.12 server** on this computer. It was set up with Supabase's roles and the migrations from Step 3 to Step 5, applied by `postgres`, which isn't a superuser. Everything was switched on in that copy only, test replies included. Each player had their own connection, as separate phones would, and each request held its transaction open a moment, so the others had to run while it was uncommitted. The AI turns were called as the server function calls them, with the secret key.

|   # | What                                                                                                    | Rounds | Result                                                                                                                                                      |
| --: | ------------------------------------------------------------------------------------------------------- | -----: | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  T1 | Both players coming into the room at once, 4 times each                                                 |     20 | Every game starts once, with both in                                                                                                                        |
|  T2 | The same move sent 10 times at once                                                                     |     15 | Made once; every copy is answered as made                                                                                                                   |
|  T3 | Three different first moves at once                                                                     |     20 | Exactly one is made; the others are refused as out of date                                                                                                  |
|  T4 | X and O moving at once on X's turn, O sending the next move too                                         |     20 | X's move is made; O's is refused                                                                                                                            |
|  T5 | Whole games, both players pressing squares at once                                                      |     25 | Every game ends, 24 won and 1 drawn; only the expected refusals                                                                                             |
|  T6 | Both asking for a rematch at once, 3 times each                                                         |     15 | Exactly one new game, with the marks swapped                                                                                                                |
|  T7 | The winning move and the other player leaving at once                                                   |     20 | Either the win counts and the room closes, or the game is left and the move refused; both orders were seen across runs                                      |
|  T8 | A move at the moment the other player is suspended or blocks                                            |     16 | The game ends and the room closes; nothing more can be played                                                                                               |
|  T9 | Tic-tac-toe switched off while a game is open                                                           |      1 | The open game can finish; no new one can be asked for                                                                                                       |
| T10 | Both asking for a game at once, 3 times each; or the same acceptance sent 4 times at once               |     16 | One interaction, one room and one game                                                                                                                      |
| T11 | A block or a suspension at the moment the game is accepted: at once, or with the acceptance 10 ms first |     24 | At once, the acceptance is refused; first, the room and game it made are closed at once. Nothing left open; nobody can join                                 |
| T12 | An account deleted at the moment the other player moves, or as it moves itself                          |     12 | The account, its games, moves, room and interactions all go, whichever lands first                                                                          |
|  A1 | One player sending 8 messages at once                                                                   |     15 | One goes ahead; the others are told to wait; only that one is counted                                                                                       |
|  A2 | The same message sent 8 times at once                                                                   |     15 | Stored and counted once; the copies are told it's in progress                                                                                               |
|  A3 | 12 messages at once against a daily limit of 3, then against 2 a minute                                 |      2 | Exactly 3, then exactly 2, go ahead                                                                                                                         |
|  A4 | 20 players at once, with room for 5 replies being written                                               |      1 | Exactly 5 go ahead                                                                                                                                          |
|  A5 | 25 players at once under a budget that fits 10                                                          |      1 | Exactly 10 go ahead; their replies settle at the real cost; then exactly 3 more fit                                                                         |
|  A6 | A reply finished twice and failed twice at the same moment                                              |     20 | Exactly one ending counts, and its cost is spent once                                                                                                       |
|  A7 | The history or the account deleted while a reply is being written                                       |     16 | Nothing of the conversation is left; each reply's cost is still counted once                                                                                |
|  A8 | A suspension at the moment of sending; then the provider switched off; then test replies not allowed    |     10 | Nothing more goes ahead afterwards; with the provider off, or test replies not allowed, nothing goes ahead                                                  |
|  A9 | Consent withdrawn at the moment of sending; then agreeing and withdrawing at once, 12 players           |     36 | Each message got in before the withdrawal or was refused, and nothing was sent after it; every agreement is on record, at most one standing for each player |

Then:

- **No contradictory state** was left in the database. Across 195 games, 441 moves and 105 AI requests:
  - every game's board matches its moves, its move count is right, and each move was made in turn;
  - a winner made the last move, and a draw has a full board;
  - nothing is in play in a closed room, and no room has two games at once;
  - no round is missing, and the marks are swapped in each rematch;
  - no game is in the wrong room, and no card game is in a Tic-tac-toe room;
  - no AI request is left reserved, no message is left without its request, and every count is right;
  - every reply has its completed request, and no message is in another player's conversation;
  - no player has two consents standing, and every AI request falls inside a period when its player had agreed.
- **No deadlocks.**
- **Taking a protection away makes a test fail**, as the brief asked. In the throwaway copy only, the lock on the AI settings, which makes budget reservations take turns, was removed. The budget race then let 24 of 25 through instead of 10, so A5 catches it.

**What it found.** The same message sent several times at once sometimes got a database error back, instead of "in progress", because two copies tried to store the same message. The migration now checks again once it holds the lock, and A2 passes. T11 first ran only with both requests at once, and the block always won; the second half, with the acceptance first, was added so that the room and game are made and then closed.

## Security review

A script applied the three migrations to a throwaway Postgres 17.12 server, set up as Supabase is, as `postgres`, which isn't a superuser. Underneath was a copy with players, a card game in progress, an invitation waiting, matches, conversations and reports. It then acted as each of Supabase's roles. All 107 checks passed:

**Data kept (12).** Every row of all 19 existing tables is unchanged, column for column, apart from the new switches beside discovery's. The three switches are added, off, and discovery stays off. One row of AI settings, with no provider, test replies not allowed, and the draft notice. Nobody has agreed to anything: no consent is made up for existing players. No account added or removed, nothing announced, no age check added. Every existing room is a card room, and the game in progress carries on. An invitation link from before Step 5 still opens a card room. Step 4's conversations behave as before. Players see their own rooms, and which game each is for.

**Who may do what (9).** Players gain the 13 new player functions, the rooms' `game` column and their own games' columns. The secret key gains the 4 AI turn functions and reads 3 tables. Logged-out visitors gain nothing. No role can write a new table directly. Row level security is on for every table, the 9 new ones included. There's one policy, for players to read their own Tic-tac-toe games; the AI tables have none, so they're reached only through functions. All 120 functions have an empty, fixed search path. The 17 new public functions run as `postgres`, which isn't a superuser. The 35 new and changed functions name every table with its schema. No private function can be run by a player or a visitor.

**Reaching the tables directly (42).** Players and visitors can't read any new AI table, the moves, or the private tables, consents included. A player can't write a consent directly, or run the consent check. The secret key can't read or change the AI settings, read anyone's conversations, or read or make up a consent; it can only run the turn functions. Players and visitors can't run any of those four. Visitors can't run any new function.

**All switched off, as live (4).** A verified player is offered neither feature. No game can be asked for. The companion can't start, even with the secret key. It's reported unavailable, with no history.

**Switched on, in that copy only (19).**

- With the companion on but no provider, and test replies not allowed, it isn't offered. A verified player is offered both features; an unverified one neither.
- Players read their own games, and another player sees none, can't play or join them, or find out they exist.
- Boards, winners and moves can't be written directly. Moves out of turn, on a taken square, off the board or on an old board are refused. A card game can't start in a Tic-tac-toe room.
- Every update on the game's channel is `{}`, and only the two players can read the channel.
- A turn with the test provider is stored, and marked as a test reply. Another player can't read, end, delete or report the conversation, or find out it exists. Even the server function can't add to one player's conversation for another. An unverified player can't talk to the companion. With test replies not allowed, as live, the test provider is refused, even with the provider's switch on.
- Before a player agrees, not even the server function can start a turn for them. Consent is accepted only to the notice and provider set up now, in an app language, from a verified player who is logged in, and it records the notice's version, the provider and the language.

**Safety (8).** A reply can be reported once. A suspension ends the game and closes its room; the suspended player isn't offered either feature, but can still read and end their own history. A block before the game starts cancels it, closes its room, and no new game can be asked for. Deleting an account takes its conversations, requests, counts, consents, games and moves. After the player deletes their history, a report keeps the reported reply's text, and nothing the player wrote.

**Undoing (12).** [`rollback.sql`](rollback.sql) runs as `postgres`, in one transaction. The Tic-tac-toe interaction and its room go; the card game's room and the invitation's room stay. Afterwards the database is exactly as before Step 5:

| Tables | Columns | Column rights | Functions | Policies | Triggers | Constraints | Indexes | Switches |
| -----: | ------: | ------------: | --------: | -------: | -------: | ----------: | ------: | -------: |
|     75 |     147 |         1,029 |        87 |       10 |       18 |         129 |      56 |        1 |

Step 5 then applies again cleanly.

**Found and fixed:** `rollback.sql` first failed, because a function returned the games table's row type and so depended on it. It now drops that function first.

## The guides' SQL

Every SQL block in [applying the migrations](applying-migrations.md), [validating on a test project](test-project-validation.md) and [AI safety and privacy](ai-safety-and-privacy.md#reports-and-for-moderators) was taken from the files as written and run, in the guides' order, on a throwaway Postgres 17 server set up as Supabase is, as `postgres`. The database was set up as the live project is: 24 migrations, three made-up `@example.com` players, a card game in progress and an invitation waiting. All 30 checks passed:

- **Step 1**'s counts, with discovery off. **Step 9**: all 18 rows `true`. **Step 10**: the same counts as step 1.
- **Step 11**: "Finished: 56 passed, 0 failed. Nothing was saved." Afterwards the counts are the same, and the card game carries on.
- **The test project's part 1** lists the made-up players, and every switch off.
- **Part 7**, on a database with an account that isn't `@example.com`, refuses to run and changes nothing. On the right one, it records the three made-up age checks, switches discovery, Tic-tac-toe and the companion on, leaves the provider off and allows test replies. Run twice, it records nothing more.
- Then a game between the match, asked for, accepted and won through the database's functions, and a turn with the test provider, as the server function makes it.
- The daily limit set to 3.
- **What's stored**: the game, with a move for every square taken; the companion's requests, numbers only, with no tokens for the stopped one; the day's spending; every live update about the game empty, apart from Realtime's own id; and no usage table with anywhere to keep text but its codes.
- **Queries 8 and 9** for moderators. The queue lists the report, with the reply's text and not who sent it. It still does after the player deletes their history. Closing the report takes it off the queue.
- **Part 8** switches everything off and puts the settings back.
- **Rolling back**: after `rollback.sql`, Step 4's own checklist passes again. The card room and its game stay; the Tic-tac-toe room and Step 5's tables are gone. Step 5 then applies again, and its checklist passes.

The PowerShell commands weren't run here: they talk to a real Supabase project. They were run on the test project ([below](#the-procedure)).

## Step 5 in the browser

Chrome 159, through Playwright. The app was the production build, served on a local address. Supabase was a local stand-in, which:

- runs the project's real migrations in an in-memory Postgres;
- simulates logins and Realtime;
- sends each update with its real event name and an empty message;
- refuses to let a player join another's channel;
- runs the server function's own handler with the test provider.

Discovery, Tic-tac-toe and the companion were on there, with test replies allowed. The players were **Ana**, alone, in English; **Bia** in Brazilian Portuguese and **Lucia** in Spanish; and the match **Cy**, in English, and **Dina**, in Brazilian Portuguese. All 64 checks passed:

- **The offer:** Ana, with nobody to meet, is offered Rubi, clearly as an AI. Nothing starts by itself. **No thanks** hides it, even after a reload, and a new visit offers it again. **Talk with Rubi** opens the companion.
- **Consent first:** before anything is sent, a notice explains what is sent and to whom, naming the test provider, with no message box. Nothing is recorded until Ana agrees. **I agree** records Ana's consent to this notice's version and the test provider, in English, and opens the conversation. More in [consent and break reminders](#consent-and-break-reminders).
- **Talking with Rubi:**
  - The page says plainly that Rubi is an AI, not a person, and what not to share. Starters are offered, with the messages left today.
  - A starter sends at once. "Rubi is writing…" shows, and the reply comes, labelled and stored as a test reply. A slow reply keeps the box waiting.
  - Enter sends; Shift and Enter start a new line.
  - **Checks:** an email address is stopped before it reaches anyone, with the reason, and isn't stored or logged. An attempt to change Rubi's instructions is stopped. Someone at risk is pointed to CVV, on 188, not answered by the AI.
  - **Failures:** a provider outage says no reply came and offers to try again, which reuses the same request. Sending too quickly is refused with a reason.
  - **Reports:** a reply is reported with a reason, once, and the report is stored for moderators.
  - **Conversations:** ending one keeps it in "Your conversations", and a new one starts empty. Deleting everything asks first, then leaves nothing, but the report stays.
  - **Limits and switches:** at the daily limit, Ana is told to come back tomorrow. Switched off, the companion is unavailable and isn't offered.
- **Three languages:** Rubi answers Bia in Portuguese and Lucia in Spanish, labelled.
- **The computer:** Play shows Tic-tac-toe. The settings are a level and who starts, medium and the player by default. On hard, a whole game, by clicking: the computer never loses. Nothing is stored. **Play again** starts a fresh board, and the keyboard plays too. Its names are Jogo da Velha, Tic-tac-toe and Tres en raya.
- **With a match:**
  - The match offers Tic-tac-toe. Cy invites Dina; Dina accepts and goes straight to the room. Cy is told, and **View** goes to the room. The game starts, with Cy, X, first.
  - Cy plays the centre, and Dina sees it at once over the live channel, whose messages carry nothing. Cy can't play out of turn. They play to a win for Cy, shown to both, with the line, decided by the database.
  - A rematch: Cy asks, Dina is told and says yes, and the marks swap, so Dina starts.
  - With live updates refused, a second session of Dina's still receives moves, by asking every few seconds: in 4.0 to 4.9 seconds over six runs.
  - Cy leaves, after confirming. Dina is told, the room closes and the game is abandoned.
  - A block before a game starts: Cy's room says the game didn't start.
- **Accessibility:** see [below](#accessibility).
- **No errors** in any page or console.

### Accessibility

axe-core 4, run in each page for WCAG 2.1 A and AA and its best practices, colour contrast included, found **nothing** on: discovery with the offer; the consent notice, first, asked again and after withdrawing; the companion, before the first message, with a conversation and with a break reminder; the computer game's settings, and a game in progress; and a Tic-tac-toe room. It first found two colour-contrast problems, both fixed: the offer's label, and the "Test reply" badge.

Not done: a screen reader, such as NVDA, TalkBack or VoiceOver, wasn't used. The roles, names and live regions it relies on were checked by axe and by the browser tests.

## Consent and break reminders

[Consent](ai-consent.md) and break reminders, in Chrome, against the same local stand-in, with the test provider. Players **Cara** and **Dee**, in English, with the reminder also seen in Portuguese and Spanish. The first agreement is checked in [Step 5 in the browser](#step-5-in-the-browser), and by keyboard in [keyboard only](#keyboard-only). All 31 checks passed:

- **Withdrawing:**
  - Cara agrees and talks with Rubi. **Withdraw my consent** asks first, naming who the messages go to; **Keep** changes nothing.
  - Withdrawing says so, the notice comes back, and nothing can be sent. The conversation can still be read, and deleted.
  - The database marks the consent withdrawn, with when. A message sent straight to the server function is refused with `ai_consent_required` (403), and nothing of it is stored or counted.
  - Agreeing again opens the message box, and the next message goes through.
- **A new notice, or a new provider:**
  - A newer notice than this app knows: the app says to update, and offers no **I agree**. The server refuses messages until the new notice is agreed to.
  - The real provider set up in place of the test one: the player is asked again, with the notice naming Anthropic, and consent to the test provider doesn't count. Back to the test provider, the earlier consent still stands, and no consent to Anthropic was recorded.
- **Break reminders**, with the page's clock moved forward rather than waiting:
  - 16 minutes of talking, a message every 8 minutes: no reminder.
  - Past 20 minutes, a quiet reminder appears by the message box, saying how long ("about 21 minutes"). It isn't a dialog, nothing is in the way, and Dee can carry on writing.
  - **OK** dismisses it, and focus goes to the message box. It doesn't come back for another 20 minutes of talking. After a pause of more than 10 minutes, it counts from the start again.
  - Only three times are kept, in the tab's own session storage: nothing in the browser's lasting storage, nothing on the server, nothing in the database.
  - The reminder and its button in Portuguese and Spanish.
- **Accessibility:** axe found nothing on the notice asked again, the companion after withdrawing, and the companion with a reminder.
- **No errors** in any page.

At the same instant, on Postgres: consent withdrawn as a message is sent, and agreeing and withdrawing at once (A9, [above](#at-the-same-instant)). On the test project: [below](#the-server-function-on-supabase) and [in Chrome](#in-chrome-against-the-test-project).

## Reloading and losing the connection

The brief's tests 35 and 36. Two players, **Cy** in English and **Dina** in Portuguese, in Chrome, against the same stand-in. "Offline" meant all of Dina's requests were refused and Dina's live connection was dropped, as when a phone loses its signal, and Chrome was told it was offline. All 10 checks passed:

- Cy asks, Dina accepts, and both are in the room. Cy plays the centre and Dina a corner, each seen by the other.
- **Cy reloads mid-game:** the same board comes back, and it's still Cy's turn.
- **Dina loses the connection.** Cy moves; the move doesn't reach Dina while offline. Dina's screen keeps the last board it had and says "Estamos com problemas de conexão. Seu jogo está seguro, e vamos continuar tentando." ([screenshot](screenshots/tic-tac-toe-offline-pt-BR-phone.png)).
- **Dina comes back online:** Cy's move appears without a reload, within 0.2 to 0.7 seconds, and play goes on.
- **Dina, offline on Dina's own turn, presses a square.** Dina is told the server can't be reached, the move isn't made for either player, and Dina's board doesn't show it. Back online, Dina plays the same square, and this time it counts for both.
- The database's game matches both screens. No errors.

This check found a problem, now fixed: when a move couldn't be sent, its faint "being sent" mark stayed on the board for several seconds, alongside the message that it hadn't been sent, while the app tried to read the game again.

## Keyboard only

**Ana**, then **Cy** and **Dina**. After logging in, pages were reached by their address, then used with Tab, Shift+Tab, the arrow keys, Home, Enter and typing only. The check also follows where focus goes whenever the control that had it disappears. All 26 checks passed:

- **The companion:**
  - The consent notice comes first: Tab reaches **I agree**, Enter agrees, and focus moves to the message box.
  - Tab reaches **Talk with Rubi** in the empty deck, and Enter opens the companion.
  - A starter sent with Enter moves focus to the message box. Enter sends, and focus stays in the box.
  - **Report** moves focus into the form, on the reason, and Tab goes through it. **Cancel** gives focus back to Report. A report sent by keyboard, its reason changed with an arrow key, moves focus to "Thanks. Our moderators will look at it."
  - **Try again** moves focus to the message box, and sends the same request again.
  - **End** asks first, with focus on **Keep talking**. Keeping it gives focus back to End; ending it moves focus to **New conversation**. Deleting one conversation does the same.
  - **Delete all** asks first, then focus moves to the confirmation.
- **The computer:**
  - Tab reaches the level, an arrow key picks Hard, and Enter on **Start** starts the game with focus on the board's centre.
  - A whole game with the arrows, Home and Enter. The result takes focus.
  - **Play again** is the next Tab, and starts a new game with focus on the board. **Change settings** moves focus to the chosen level.
- **With a match:**
  - Cy invites Dina with Enter, and focus moves to **Withdraw request**. Dina accepts with Enter and is in the room.
  - The board is one Tab stop. They play to a win, by keyboard only, and the result takes focus for both.
  - **Play again** and **Take it back** replace each other, and focus moves with them. When Dina says yes, the new round starts with focus on the board, for both.
  - **Leave the game** asks first, with focus on **Keep playing**.

**What it found, now fixed.** After ending or deleting a conversation with Rubi, focus fell back to the top of the page, because the button that had it was gone. Reading the code while writing this check found the same in eight more places, each fixed before the check first ran: the starters, **Try again**, opening, cancelling and sending a report, **Start**, **Play again** and **Change settings** in the computer game, and the rematch buttons and the next round. Each now moves focus to the natural next control, and only if focus has been lost.

## Without the Step 5 migrations

The new build, against a database with the 24 migrations applied today and none of Step 5, as on the live project now. All 10 checks passed:

- **The database:** Step 4 is there and none of Step 5, and discovery is off.
- **Screens:** Ana and Ben log in and land on Play, as before. Play offers Jogo da Velha against the computer, which works on the device. The companion's address says Rubi isn't available, with nothing to write in. An invitation link opens a card room, and the card game starts, as before.
- **Discovery on, in that copy only:** a match offers Step 4's kinds and no Tic-tac-toe, and an empty deck doesn't offer the companion. A card game from the match works as in Step 4, in a card room.
- **Requests:** the only refused requests are for the new column and functions, which that database doesn't have yet. The rooms' `game` column was asked for once a page load, only by the players with a room from a request in a match: 5 times in all. The new functions were asked for 4 times. Each was handled, and there were no errors.

**Found and fixed:**

- The rooms list asked for the new `game` column, which this database doesn't have, and failed. The app now asks without it when refused, and remembers that for the visit.
- A first version of that fix lost the room notice when two reads happened at once. That was fixed too.
- **Corrected since the first Step 5 report:** the rooms list still asked for the column once on every page load, for every player, so Step 4's run without its migrations failed its "no request failed" check. The app now reads the rooms without it, and asks for the games only of rooms that came from a request in a match, since a room from an invitation link is always a card room. A player with only invitation rooms, as everyone on the live project today, makes no refused request at all, and Step 4's run passes in full.

## Step 4, again

Step 4's own browser checks, run unchanged on the final Step 5 build, against the same kind of stand-in:

| Run                                                                                               | Checks | Passed |
| ------------------------------------------------------------------------------------------------- | -----: | -----: |
| Step 4's whole flow: asking, conversations, gestures, the card game, notices, ending and blocking |     57 |     57 |
| Step 4 by keyboard only                                                                           |     26 |     26 |
| Step 3's screens: discovery, likes, the match pop-up, Matches, removing a match, Profile          |     13 |     13 |
| The build without Step 4's migrations: Milestone 1's invitations and game, Profile                |     17 |     17 |

All four pass in full. In the first Step 5 report, the last run's strict check, "no request to the database failed", failed: the new build asked for the rooms' `game` column on a database without it. The check wasn't loosened; the app was corrected, as [above](#without-the-step-5-migrations). On the test project, the Step 4 build was also run against the Step 5 database ([below](#the-step-4-build-on-the-step-5-database)).

## The server function

- **`deno check`** of `supabase/functions/ai-companion/index.ts`, with the official Anthropic and Supabase packages it imports, found no errors. The entry point was type-checked here, then deployed and run on the test project ([below](#the-server-function-on-supabase)).
- **Its code**, shared with the tests, was run in Node.js by the automated tests above, and drove the companion in the browser checks.
- **No outside call:** with the test provider, nothing leaves the computer. No API key was set anywhere.

## The build

`npm run build` passes. The production build in `dist` was searched for `sk-ant`, `service_role`, the server function's setting names and the test project's address: none is there. `anthropic` appears only as a name: in the consent notice's texts, which name the provider, and in the list of providers the app knows. No key or address of Anthropic's is in it. No `VITE_` setting holds a secret. The app reaches the companion only through the server function's address on the Supabase project.

## On the test project

With your approval of 14 December 2026, on the separate Supabase project `multifulgame-test`, never on the live one. Every account there is made up (`@example.com`).

**How the live project was protected.** Scripts carried out the work, through the Supabase CLI, SQL and the project's own API. Before every command, a script checked the project's ID and name, and it refused to run against the live project. The project folder stayed linked to the live project throughout and was never relinked; the CLI was always given the test project explicitly. `.env.local` was never changed (its fingerprint was the same at the end). No AI provider key was set anywhere.

**What the test provider's results show, and what they don't.** On the test project, as locally, every reply came from the test provider: scripted, labelled replies, and a scripted "classifier" that flags what the test asks it to. So these results show that the app, the server function and the database handle replies, refusals, failures, limits and consent correctly on real Supabase. **They don't show the quality of a real model's replies, how a real model refuses, or how accurate real moderation is.** Those need a real provider, which needs your approval to spend ([the provider](ai-provider-integration.md#whats-still-assumed)).

### The procedure

[Validating on the test project](test-project-validation.md#what-happened-on-14-december-2026) was carried out step by step. In short:

- **Backups.** Before applying, the guide's backup (407 entries) was restored into a separate local Postgres server and compared with the project: 732 rows, identical. Before applying again, a new backup: 815 rows, identical. The backups are kept, outside the project folder.
- **Applying.** The dry run listed the three migrations, in order; the push took 5 seconds. Step 9's 18 rows were all `true`. Step 11, the access test run inside the project: "Finished: 56 passed, 0 failed. Nothing was saved." Step 12, [the Security Advisor](#the-security-advisor).
- **Before and after.** Every row of every existing table identical, column for column, apart from the 3 new switches. Changed: 4 functions replaced, 2 constraints widened (the switch names, and the kinds of request), 1 trigger.
- **Undoing, then applying again.** Part 8, the server function deleted, `rollback.sql` (2 seconds), the migration history repaired. Step 4's own checklist passed, and part 3's card game and invitation were still there. Then Step 5 went on again, with every check repeated.
- **The files match.** At the end, the three migrations recorded on the project were compared with the repository's files, statement by statement: identical. (One file had changed during the day; it was applied again after that change.)
- **The database types.** Generated from the project, they differed from the hand-written file in two foreign keys that don't exist. The generated file replaced it, and `npm run check` passes. Generated again after the second application: identical.

Two things went wrong along the way, both in the test scripts, and both are on the record:

- A script made one account with a broken address (`rundefined…@example.com`), from a list of letters too short. The account was made up, like every other there. It was deleted through the app's own account deletion, and the script fixed.
- Signing up many made-up players quickly hit Supabase Auth's limit on sign-ups once. The scripts then reused the players already made.

### The security advisor

After the migrations, Supabase's Security Advisor listed 73 findings. **None is an error.** Each new one was looked at:

| Finding                                                           | Count | New | Why it's expected                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------------------------------------------------- | ----: | --: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **RLS Enabled No Policy** (notice)                                |    22 |   9 | Row level security is on, and there's deliberately no policy, so no role can reach these tables directly. Players reach their own data only through functions that check who's asking. The new ones: `public.ai_conversations`, `public.ai_messages`, `public.ai_message_reports`, `public.tic_tac_toe_moves`, and, in the `private` schema, which the API doesn't serve, `ai_consents`, `ai_requests`, `ai_settings`, `ai_spend` and `ai_usage_counts`. `tic_tac_toe_games` has a policy, for players to read their own games, so it isn't listed. Step 11 and the API checks confirmed that players are refused on every one. |
| **Signed-in users can run a security-definer function** (warning) |    50 |  13 | These are the functions the app calls. Each checks who's calling, refuses logged-out visitors, has an empty, fixed search path and names its tables with their schema. The new ones: `delete_ai_conversation`, `delete_ai_history`, `end_ai_conversation`, `get_ai_companion_status`, `get_ai_conversations`, `get_ai_messages`, `get_feature_availability`, `give_ai_consent`, `withdraw_ai_consent`, `report_ai_message`, `join_tic_tac_toe`, `play_tic_tac_toe` and `request_tic_tac_toe_rematch`. The 4 functions only the server function may run aren't listed, because players can't run them.                           |
| **Leaked password protection disabled** (warning)                 |     1 |   0 | From before Step 5: an Auth setting in the dashboard, which the brief asks not to change. It's on [the manual list](../manual-tests.md).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |

No finding concerns logged-out visitors. The guide had predicted 17 notices and 48 warnings: it left out the 5 private tables, which the Advisor lists too, and the 2 consent functions. Corrected.

### The server function on Supabase

`ai-companion` was deployed to the test project only, as [the guide's part 6](test-project-validation.md#6-the-server-function-with-the-test-provider) says, with the test provider, for made-up accounts only. Its settings: `AI_PROVIDER=mock`, `AI_MODERATION=classifier`, `AI_ALLOWED_ORIGINS=https://multifulgame.example` (the address the test build was served at), `AI_MOCK_ACCOUNT_SUFFIX=.tp5@example.com` and, to make the timeout check quick, `AI_TIMEOUT_MS=6000`. No provider key. It started on Supabase's Edge Runtime with the official Anthropic SDK loaded, and answered; the SDK was never asked to call Anthropic.

Through its address on the test project, with made-up players, all **82 checks** passed:

- **The request.** The app's origin may call it from a browser, by name; another origin is refused at the preflight, and a message from it is refused even with a login. The origin only adds to the login check: from the app's origin without a login, with a made-up token, or with the publishable key instead of a session, it's refused. A request with no origin, as from a script, still goes through the login and every other check. GET, a body that isn't a message, a language the app doesn't have, and a body over 16 KB are refused.
- **Who may talk to it.** A player with no age check isn't eligible. A verified player who isn't one of the test accounts isn't answered by the test provider. A verified test account must agree first. None of these stored or counted anything.
- **Consent.** Agreeing to another notice, or another provider, than the one set up is refused. Each consent records the notice's version, the provider, and the language it was read in. Withdrawing stops everything at once; the history stays the player's to read and delete; agreeing again lets them talk; both periods stay on record, and no message falls outside them.
- **Talking, in three languages.** Replies labelled "[Resposta de teste]", "[Test reply]" and "[Respuesta de prueba]", in 0.7 to 1 second, each stored as a test reply, its request with tokens and a made-up cost at Haiku 5.5's prices, and no text. The same request again returns the same reply; the same message 5 times at once gets one reply, stored and counted once.
- **Safety.** An email address isn't sent, and the app is told why. In all three languages, someone who may be at risk gets the support message, not the companion. A message the classifier flags isn't answered and loses its text. **With the classifier down, nothing is answered, never an unchecked reply**, whether the check was on the message or on the reply. Replies that the rules catch, that the classifier flags, or that the provider refuses to write are withheld, with nothing shown. A common prompt-injection phrasing is stopped by the rules; what a real model does with others, the test provider can't show.
- **Failures.** A provider that doesn't answer is given up on after the time limit, and its whole reservation is counted, since its cost is uncertain. An outage, a rate limit and an interrupted reply each give no reply and are recorded as such. A long reply is shortened to the limit. "Try again" reserves and counts each attempt, and the fourth is refused. The app closing mid-reply leaves nothing reserved.
- **Limits.** 2 a minute, then refused; a daily limit; one message at a time for each player; room for 2 replies at a time across the app, with 4 players at once: exactly 2 go ahead. Near the budget, the next message is refused before anything is reserved, and six players at once never take the spending past it.
- **Conversations.** Ending, a new one, the list, deleting one, and deleting them all.
- **Reports and other players.** A reply reported once; the report keeps the reply's text and nothing the player wrote, and the moderators' query lists it. Another player can't read, report, end, delete or write into the conversation, read the tables, or call the server function's database functions.
- **Suspension and deletion.** A suspended player is refused at once, and can talk again once it's lifted; a reply already being written still arrives, and nothing after it. History or the account deleted while a reply is being written: the reply is thrown away, nothing is left, and its cost counts once.
- **The totals.** Nothing reserved, every count right, every reply with its request, nobody's message in another's conversation, every request inside a consent period.

### Tic-tac-toe on Supabase

Through the API, with two players' sessions and Supabase's own Realtime, all **37 checks** passed: a request accepted opens one private room with one game, and accepting or asking again opens nothing more; both players are on the room's private channel, and an outsider can't join it; moves out of turn, on a taken square, with an old move number or off the board are refused; the same move sent again does nothing more; each move reaches the other player as an empty "changed" message; a win with its line, nothing after it; both asking for a rematch at the same moment make exactly one game, marks swapped; a draw; reading again after a reload gives the same board; both players sending at once, 8 times, only the player whose turn it is gets a move in; leaving closes the room and abandons the game; an outsider, a logged-out visitor and a player writing directly are all refused; an unverified player can't ask; a block, a suspension, a removed match and a deleted account during a game each end it; switched off, an open game can finish but no new one can be asked for; and nothing contradictory is left.

### At the same instant, on Supabase

The Postgres races [above](#at-the-same-instant) were repeated in part through the test project's API, with separate sessions:

- **Games (4 checks, all passed).** Both players asking for Tic-tac-toe at the same moment: one interaction, one room, one game. A move and a block at the same moment, 4 games, and a move and a suspension, 4 games: the game ends every time, and nothing is played after. 8 requests, each accepted 4 times at once: one room and one game each.
- **The companion, first run (3 checks; 2 passed, 1 failed).** 8 messages at once with 3 left today: exactly 3. The same message 10 times at once: one message and one reply stored. The budget check failed, **because the check was wrong**, not the app: it assumed each reply kept its reservation, but the test provider's quick replies settled at their real cost, which is lower, so more fitted. The spending never passed the budget (10,470 against 12,935 millionths of a dollar).
- **The companion, second run, with the check corrected (4 checks, all passed).** Slow replies, so that every reservation is still held, and a budget with room for 3½: of 8 players at once, exactly 3 answered and 5 were refused, and the spending stayed under the budget. The daily limit and the duplicate message, again as before.
- **Afterwards, both times** (1 check in the first run, one of the 4 in the second): nothing contradictory, nothing left reserved, no session waiting on a lock.
- **The whole script again, on 15 December, before the live project (8 checks, all passed).** One run, games and companion together, on new made-up players, with the corrected budget check.
  - The 4 game races, as before.
  - The daily limit: exactly 3 of 8 went ahead.
  - The budget: of 8 players at once, with room for 3½ reservations, 3 were answered and 5 refused. The day spent 1,039 against a budget of 4,092 millionths of a dollar.
  - The duplicate message: stored once, with one reply.
  - Afterwards, nothing contradictory or left reserved.
  - So the first run's failure is resolved: the corrected check has now passed twice.
  - For the run, the server function was given the test provider again, and part 7's SQL switched things on for the race's players. Then [the test project was put back](#putting-the-test-project-back).

### In Chrome, against the test project

The production build, made for the test project, served locally and logged in to the test project, with the deployed server function and Supabase's Realtime. Five players. All **44 checks** passed:

- **Uli, in English:** with nobody to meet, Discover offers Rubi, clearly as an AI. The consent notice comes first, names the test provider, and shows no message box; **I agree** records the consent. A starter and a typed message get labelled replies. An email address is stopped, and someone at risk is pointed to help. **Withdraw my consent** asks first, then the notice comes back, and the database has no standing consent. The break reminder: none after 16 minutes, one past 20, dismissed with **OK**.
- **Tadeu, in Portuguese, and Vera, in Spanish:** the notice in their language, naming the test provider; replies labelled in their language; each consent records the language.
- **Ciro, in English, and Brisa, in Portuguese, Tic-tac-toe:** asked for and accepted from their match. Each move reached the other player in 0.8 seconds over Supabase's Realtime. Ciro reloads: the same board. Brisa goes offline: Ciro's move doesn't reach Brisa, and the connection notice shows; back online, it's on Brisa's board 0.3 seconds later, without a reload. Offline on Brisa's own turn, Brisa's move isn't made, and Brisa is told; back online, the same square counts for both. A draw (`oxxxxooox`, 9 moves, the same in the database); a rematch, marks swapped; Brisa wins; Ciro leaves, and the room closes.
- **Accessibility:** axe found nothing on discovery with the offer, the consent notice, a conversation, the companion in Portuguese and Spanish, or a Tic-tac-toe room.
- No page errors, and no request to any other Supabase project.

### The Step 4 build on the Step 5 database

What a Step 4 build does until the new build replaces it: the Step 4 build (made before any Step 5 code) against the test project with Step 5 applied and switched on. All **27 checks** passed. Step 3's and Step 4's screens, a card game from a request in a match, played in each player's language, and Milestone 1's invitation link, accepted and closed. With a Tic-tac-toe request waiting from the new app, the old app shows the match and Play with no raw key, no "undefined", no failed request and no error.

On 15 December, before the migrations go on the live project, this build was run again on the Step 5 database with every switch off, and so was the web app inside the Milestone 1 Android builds: 385 checks, all passed. See [Older builds on the Step 5 database](old-build-compatibility.md).

### Putting the test project back

At the end, as the guide's part 8 says, and checked. All **19 checks** passed:

- The Tic-tac-toe rooms left by the race checks were closed by their players, and the open conversations with Rubi ended by theirs. Nothing of Step 5's tests is left open; part 3's card room is, on purpose.
- Every switch is off, and every AI setting is back at its default.
- The server function is left deployed with `AI_PROVIDER=none`; the test-only settings are removed. Only setting names were listed, never values.
- It then refuses everyone: a signed-in player from the test origin, and without an origin, get `ai_unavailable`; with no sign-in, `not_logged_in`. The app is told the companion is unavailable. Discovery and Tic-tac-toe requests are refused. Nothing was stored by these attempts.
- The project folder is still linked to the live project, and `.env.local` is unchanged.

In Chrome, with the Step 5 build, all **4 checks** passed: Discover says it isn't open, the companion says Rubi isn't available, a match's address says it isn't available, and Tic-tac-toe against the computer, which runs on the device, still opens.

After the rerun of the races on 15 December, the same script put the test project back again, and all **18 checks** passed: nothing left open, everything off, every AI setting at its default, the function back to no provider with its test-only settings removed, and every request refused.

The function's logs on Supabase weren't read: the CLI can't show them, and the dashboard wasn't used. Its answers were checked instead.

## The live project, 15 December 2026

From 00:53 to 01:08 UTC, after your approval, and after you had changed the database password. It followed [the apply guide](applying-migrations.md). Only the database changed:

- nothing was deployed: no server function, no web or mobile build;
- no setting was changed;
- every switch stays off;
- no age check and no consent was recorded.

As on the test project, every command went through one script. Before each call it checked that the ID was the live project's: in the account's project list, in `.env.local` and in this folder's link. It refused the test project's ID, and allowed only the commands this needed. No key, password or token was printed or saved. The CLI used its own temporary login, so the new database password wasn't needed.

**Before applying.**

- **The history** (step 4):
  - 24 migrations in both columns, ending with `20261215140000`, and only the three Step 5 ones in this folder. Nothing else was waiting.
  - The SQL live recorded for the 24 is identical to the files.
  - So is the SQL the test project recorded for all 27, so the three applied here are the ones validated there. They haven't changed since commit `30880fe`.
- **A quiet moment.** No game, room, invitation or interaction was open. Nobody had logged in or refreshed a session for 15 minutes (the last sign-in was on 13 December), and nobody was using the API. This was checked again just before applying.
- **The counts** (step 1): 2 accounts, 2 profiles, 1 invitation, 1 room (closed), 1 game and 24 cards.
  - No match, block, report, suspension, age check or interaction, and discovery off.
  - Also a snapshot of every object in the app's schemas, and a fingerprint of every row of 21 tables, accounts included.
- **The backup** (step 5): `pg_dump` 17.12, the server's own version, through the Session pooler, with the CLI's temporary login.
  - It took 37 seconds and has 407 entries (224 KB), including the guide's check line, `TABLE DATA public interactions`, and nothing of Step 5's.
  - It was **restored** into a throwaway Postgres 17 on this computer, with no errors. All 19 of the app's tables came back identical, 86 rows, and the guide's counts matched. The throwaway copy was deleted.
  - The backup and the snapshots are in `Documents\multifulgame-backups`, outside the project, readable only by your Windows account.
- **The restore check's first run** found every row identical, but failed its comparison of the counts.
  - The counts were the same. The live snapshot lists them alphabetically, and the restored copy in the query's order, and the comparison was sensitive to the order.
  - It now compares each count by name, still every one of them. The whole restore check then ran again, and passed.
- **The dry run** (step 6) listed exactly the three, in order.

**Applying** (step 7): `db push`, in 6.5 seconds, the three in order, with no errors.

**After applying.**

| Check                           | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| History (step 8)                | 27 in both columns, and a second dry run had nothing to apply. The SQL recorded for all 27 is identical to the files.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Checklist (step 9)              | 18 of 18 rows true.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Nothing lost (step 10)          | The same counts. Every existing row of the 21 tables is identical, accounts included. The only new rows are the 3 switches, all off; the `discovery` row is unchanged. The one existing room is now marked `cards`. No existing table, column, right, index or rule changed or went. Changed, as the migrations intend: the 4 functions the guide lists, 2 constraints widened (the switches' names and the kinds of request), and the one trigger re-created. Added: 10 tables, 108 columns, 33 functions, 71 constraints, 33 indexes, 1 rule and 4 triggers.                                                                                                                                                                                                |
| The same as on the test project | Step 5 changed every table, column, right, function, constraint, index, rule, trigger and scheduled job on the live project exactly as it did on the test project. Afterwards the two are identical in all of them, down to each function's definition and rights.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Who can do what (step 11)       | "Finished: 56 passed, 0 failed. Nothing was saved." The CLI passes on only the start of an error, so its first 18 lines were seen, all PASS; the count covers every check. Before and after, the same counts, AI settings, counters and switches.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| Switches and settings           | All four off. One row of AI settings, each of its 20 settings at its default: provider `none`, and test replies not allowed. No age check, consent, conversation, message, report, request, usage, spending, game or move. The nightly clean-up is scheduled once.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Security Advisor (step 12)      | 73 findings, the same as on the test project, one for one: 22 "RLS Enabled No Policy", 50 "Signed-In Users Can Execute SECURITY DEFINER Function" and 1 "Leaked Password Protection Disabled". Step 5 added 22, none went. Each of the 22 is one [the guide](applying-migrations.md#12-the-dashboards-advisor) predicts: no policy on `tic_tac_toe_moves`, `ai_conversations`, `ai_messages`, `ai_message_reports`, and the private `ai_settings`, `ai_requests`, `ai_usage_counts`, `ai_spend` and `ai_consents`; and the 13 new player functions. Nothing that someone logged out can call, and the 4 functions for the server function aren't among those players can call. Read through the CLI, which runs the same checks, not on the dashboard's page. |
| Types                           | Generated from the live project. Formatted, they're identical, byte for byte, to the ones generated from the test project, so `src/types/database.ts` didn't change. `npm run format`, `npm run check`, `npm test` (276 of 276), `npm run build` and `deno check` of the server function passed.                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

**Not done on the live project:**

- [the test with two accounts](applying-migrations.md#test-it-with-two-accounts), with your own accounts: it's with the other manual tests, for Step 7;
- deploying the server function;
- deploying the new build;
- setting up any AI provider.

**Corrected along the way, in the docs:** the guide's "What gets applied" said the migrations add 9 tables, 4 of them in `private`. They add 10, 5 in `private`: that sentence predated `ai_consents`, added with the consent screen. The guide's checklist already counted 10, and the live project has 10. `docs/database.md` was missing `ai_consents` from its list too. Both are corrected.

## The brief's test list

|   # | The brief asks                                      | Where it's tested                                                                                                                                                                            |
| --: | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|   1 | The companion appears under the intended conditions | Browser (offered with nobody to meet; hidden when off; not without the migrations); automated; security review; the test project (offered; switched off at the end)                          |
|   2 | It's clearly identified as AI                       | Browser; automated (Rubi's instructions; replies that claim feelings withheld); the test project (labelled; "Rubi is an AI, not a person")                                                   |
|   3 | Human discovery keeps working                       | Step 3's screens again; browser (the offer beside the empty deck); the earlier automated tests                                                                                               |
|   4 | Conversations require authorization                 | Automated (who may call); access test; security review; the guides' step 11; the test project (the deployed function's login and origin checks; step 11)                                     |
|   5 | Nobody can read another player's history            | Automated; security review; concurrency (no message in another's conversation); the test project                                                                                             |
|   6 | All three languages work                            | Browser (English, Portuguese, Spanish); automated; the test project, in Chrome and through the function                                                                                      |
|   7 | Input and output moderation work                    | Automated (rules, classifier, replies); browser (an email, an instruction change, someone at risk); the test project (the rules; the test provider's classifier; support in three languages) |
|   8 | Unsafe replies aren't shown                         | Automated (withheld; nothing shown when a check can't be made); the test project (withheld; nothing when the classifier is down)                                                             |
|   9 | Provider failures are handled                       | Automated (each kind); browser (an outage, and trying again); the test project (an outage, a rate limit, an interrupted reply)                                                               |
|  10 | Time limits are handled                             | Automated (a call stopped at its time limit, recorded and answered); the test project (given up at the limit, its reservation counted)                                                       |
|  11 | Deleting a conversation works                       | Automated; browser; keyboard; concurrency A7; the test project                                                                                                                               |
|  12 | Deleting an account works                           | Automated; security review; concurrency A7, T12; the test project (during a reply, and during a game)                                                                                        |
|  13 | Duplicate requests are prevented                    | Automated; concurrency A2, A6; browser (trying again reuses the request); the test project (5 and 10 copies at once)                                                                         |
|  14 | Usage limits can't be bypassed                      | Automated; access test (only the secret key runs the turn functions); browser (per minute, per day); the test project                                                                        |
|  15 | Simultaneous requests respect the quotas            | Concurrency A1, A3, A4, A5, and taking the protection away; the test project (the daily limit and the budget, at once)                                                                       |
|  16 | Provider credentials stay on the server             | Automated (nothing secret in answers or logs); the build searched; settings only in Supabase's secrets; the test project (no key set; only setting names listed)                             |
|  17 | Test replies can't pass for real ones               | Automated; security review; concurrency A8; browser (labelled); the test project (labelled; made-up test accounts only)                                                                      |
|  18 | Production restrictions stay enforced               | Restrictions test; security review (all off, as live); the guides' step 11; without the Step 5 migrations; the test project (everything switched off at the end, and checked)                |
|  19 | The initial board                                   | Rules tests; automated                                                                                                                                                                       |
|  20 | Turns                                               | Rules tests; automated; browser (out of turn); the test project                                                                                                                              |
|  21 | Valid moves                                         | Rules tests; automated; browser; keyboard                                                                                                                                                    |
|  22 | A taken square is refused                           | Rules tests; automated; security review; concurrency T5; the test project                                                                                                                    |
|  23 | An invalid square is refused                        | Rules tests; automated; security review; the test project                                                                                                                                    |
|  24 | Wins in a row                                       | Rules tests, every board; automated                                                                                                                                                          |
|  25 | Wins in a column                                    | Rules tests, every board; automated; browser; keyboard                                                                                                                                       |
|  26 | Wins on a diagonal                                  | Rules tests, every board; automated                                                                                                                                                          |
|  27 | Draws                                               | Rules tests, every board; automated; concurrency T5; the test project (in Chrome)                                                                                                            |
|  28 | No moves after the end                              | Rules tests; automated; concurrency T5; the test project                                                                                                                                     |
|  29 | The computer's play                                 | Rules tests (every game on hard); browser; keyboard                                                                                                                                          |
|  30 | Mutual acceptance                                   | Automated; browser; keyboard; the test project                                                                                                                                               |
|  31 | No duplicate games                                  | Automated; concurrency T1, T6, T10; the test project (asking at once; accepting 4 times at once)                                                                                             |
|  32 | Simultaneous moves                                  | Concurrency T2 to T5; the test project (8 times at once)                                                                                                                                     |
|  33 | Players outside the game are refused                | Automated; security review; the test project                                                                                                                                                 |
|  34 | Live synchronisation                                | Automated (who's told); browser; security review (empty messages, private channel); the test project (Supabase's Realtime: 0.8 seconds)                                                      |
|  35 | Restoring the game after a refresh                  | [Reloading](#reloading-and-losing-the-connection); the test project (in Chrome)                                                                                                              |
|  36 | Losing the network, and recovering                  | [Losing the connection](#reloading-and-losing-the-connection); browser (live updates refused); the test project (in Chrome)                                                                  |
|  37 | Ending a game                                       | Automated; concurrency T7; browser; keyboard; the test project                                                                                                                               |
|  38 | Mutual rematches                                    | Automated; concurrency T6; browser; keyboard; the test project (at the same moment)                                                                                                          |
|  39 | Blocking during a game                              | Automated; concurrency T8, T11; security review; browser (before the game starts); the test project (during a game, and at the same moment as a move)                                        |
|  40 | A suspension during a game                          | Automated; restrictions test; concurrency T8, T11; security review; the test project (during a game, and at the same moment as a move)                                                       |
|  41 | Removing the match                                  | Automated; the test project                                                                                                                                                                  |
|  42 | Deleting an account                                 | Automated; concurrency T12; security review; the test project                                                                                                                                |
|  43 | Registration and logging in                         | Logging in, in every browser run; the earlier automated tests. Signing up wasn't run again in the browser.                                                                                   |
|  44 | Profiles and avatars                                | The earlier automated tests; Step 3's screens again (Profile); avatars in every room and match screen                                                                                        |
|  45 | Language preferences                                | Every browser run, in three languages; the earlier automated tests                                                                                                                           |
|  46 | Discovery and matching                              | Step 3's screens again; the earlier automated tests                                                                                                                                          |
|  47 | Blocking and reporting                              | Step 4's flow again; the earlier automated tests; browser (reporting a reply)                                                                                                                |
|  48 | Interaction requests                                | Step 4's flow and keyboard runs again; automated; the Step 4 build on the test project                                                                                                       |
|  49 | Predefined conversations                            | Step 4's flow and keyboard runs again; automated                                                                                                                                             |
|  50 | The card game                                       | Step 4's flow again; without the migrations; security review (a game in progress carries on); the Step 4 build on the test project                                                           |
|  51 | Invitation links                                    | Without the migrations (both runs); security review; the Step 4 build on the test project                                                                                                    |
|  52 | Phone, tablet and desktop layouts                   | Screenshots at 390, 662, 820 and 1440 pixels                                                                                                                                                 |
|  53 | Keyboard accessibility                              | [Keyboard only](#keyboard-only), 26 checks; Step 4's, 26                                                                                                                                     |
|  54 | Focus management                                    | The same                                                                                                                                                                                     |
|  55 | Loading, empty and error states                     | Browser (no reply, too quick, the daily limit, unavailable, offline, an empty deck); screenshots                                                                                             |
|  56 | Existing database permissions                       | Access test; security review (nothing taken from anyone); the guides' step 11                                                                                                                |

The final corrections added consent and break reminders, which the brief's list predates: see [consent and break reminders](#consent-and-break-reminders) and [the test project](#the-server-function-on-supabase).

## Bugs found and fixed

Before the first Step 5 report:

1. **The same message sent several times at once** sometimes got a database error instead of "in progress": fixed in the migration. See [at the same instant](#at-the-same-instant).
2. **A closed Tic-tac-toe room showed the card game's closed screen**, which offers to send a new invitation link: it now shows its own.
3. **Colour contrast** of the offer's label and the "Test reply" badge: fixed.
4. **The rooms list would have failed** if the new build were deployed before the migrations: fixed. See [without the Step 5 migrations](#without-the-step-5-migrations).
5. **A move that couldn't be sent** stayed drawn on the board for several seconds: fixed. See [reloading and losing the connection](#reloading-and-losing-the-connection).
6. **Focus was lost** after ending or deleting a conversation with Rubi, and in eight other places: fixed. See [keyboard only](#keyboard-only).
7. **`rollback.sql` failed** on a function that depended on the games table: fixed. See [security review](#security-review).
8. **Three tests could fail now and then**, when they straddled a minute's end: they now start clear of it, and check the same things.
9. **Rubi's notice didn't say that messages go to an AI service.** Step 1 planned to tell players. It does now, in three languages.

In the final corrections, from the review of the server function, the consent work and the test project:

10. **The rooms list asked the database for a column it may not have** on every page load, for every player, before the migrations: Step 4's run without its migrations failed its strict check. Now only players with a room from a request in a match ask, once. See [without the Step 5 migrations](#without-the-step-5-migrations).
11. **An empty `AI_ALLOWED_ORIGINS` let every website call the server function** (still with a login). Now an empty list allows no browser, `*` is refused as a setting, and a provider without the list answers no one.
12. **A setting let the SDK retry a failed call by itself,** outside what was reserved for it. It's gone: the server function never retries; a player can try again, and each try is reserved and counted.
13. **The test provider would have answered any eligible player** wherever test replies were allowed. It now answers only accounts whose address ends as `AI_MOCK_ACCOUNT_SUFFIX` says, and no one without that setting.
14. **A withdrawal could be dated before a message it had waited for,** leaving that message outside any consent period. It's now dated when it takes hold.
15. **Agreeing again after withdrawing overwrote the first consent,** losing the record of that period. Each agreement is now its own row, and a withdrawn one is never changed.
16. **The hand-written database types** listed two foreign keys that don't exist. They're now generated from the test project.
17. **The test-project guide:** step 11's count (50, now 56) and step 12's (17 and 48, now 22 and 50); part 6 lacked `AI_MOCK_ACCOUNT_SUFFIX`, without which the server function would have answered no one; part 7 said a report outlives the account, but it's deleted with it.

## Screenshots

In [screenshots](screenshots/), on the local stand-in, and in [test-project-screenshots](test-project-screenshots/), on the test project. All show made-up players, and the companion's replies are the test provider's. Taken in Chrome with animations off.

Full-page screenshots of pages taller than the screen show the bottom navigation partway down, over the content. That's how the capture works, not what players see: on a phone, it stays at the bottom of the screen.

| Screen                                  | File                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Discover, with nobody new: the offer    | [discovery-companion-offer-phone.png](screenshots/discovery-companion-offer-phone.png)                 |
| The companion, before the first message | [companion-start-phone.png](screenshots/companion-start-phone.png)                                     |
| "Rubi is writing…"                      | [companion-writing-phone.png](screenshots/companion-writing-phone.png)                                 |
| A conversation, phone                   | [companion-conversation-phone.png](screenshots/companion-conversation-phone.png)                       |
| A conversation, 662 pixels wide         | [companion-conversation-662.png](screenshots/companion-conversation-662.png)                           |
| A conversation, tablet                  | [companion-conversation-tablet.png](screenshots/companion-conversation-tablet.png)                     |
| A conversation, desktop                 | [companion-conversation-desktop.png](screenshots/companion-conversation-desktop.png)                   |
| An email address, stopped               | [companion-personal-details-phone.png](screenshots/companion-personal-details-phone.png)               |
| Someone at risk, pointed to help        | [companion-support-phone.png](screenshots/companion-support-phone.png)                                 |
| No reply came                           | [companion-no-reply-phone.png](screenshots/companion-no-reply-phone.png)                               |
| Sending too quickly                     | [companion-too-quick-phone.png](screenshots/companion-too-quick-phone.png)                             |
| Reporting a reply                       | [companion-report-phone.png](screenshots/companion-report-phone.png)                                   |
| The daily limit reached                 | [companion-limit-phone.png](screenshots/companion-limit-phone.png)                                     |
| Switched off                            | [companion-unavailable-phone.png](screenshots/companion-unavailable-phone.png)                         |
| The companion in Portuguese             | [companion-pt-BR-phone.png](screenshots/companion-pt-BR-phone.png)                                     |
| The companion in Spanish                | [companion-es-phone.png](screenshots/companion-es-phone.png)                                           |
| Play, with Tic-tac-toe                  | [play-page-phone.png](screenshots/play-page-phone.png)                                                 |
| The computer game's settings            | [tic-tac-toe-settings-phone.png](screenshots/tic-tac-toe-settings-phone.png)                           |
| A game against the computer, phone      | [tic-tac-toe-computer-playing-phone.png](screenshots/tic-tac-toe-computer-playing-phone.png)           |
| Its result                              | [tic-tac-toe-computer-result-phone.png](screenshots/tic-tac-toe-computer-result-phone.png)             |
| A game against the computer, tablet     | [tic-tac-toe-computer-tablet.png](screenshots/tic-tac-toe-computer-tablet.png)                         |
| A game against the computer, desktop    | [tic-tac-toe-computer-desktop.png](screenshots/tic-tac-toe-computer-desktop.png)                       |
| A match's options, with Tic-tac-toe     | [match-tic-tac-toe-option-phone.png](screenshots/match-tic-tac-toe-option-phone.png)                   |
| A room: your turn                       | [tic-tac-toe-room-your-turn-phone.png](screenshots/tic-tac-toe-room-your-turn-phone.png)               |
| A room: their turn, Portuguese          | [tic-tac-toe-room-their-turn-pt-BR-phone.png](screenshots/tic-tac-toe-room-their-turn-pt-BR-phone.png) |
| A win                                   | [tic-tac-toe-room-won-phone.png](screenshots/tic-tac-toe-room-won-phone.png)                           |
| The same game lost, Portuguese          | [tic-tac-toe-room-lost-pt-BR-phone.png](screenshots/tic-tac-toe-room-lost-pt-BR-phone.png)             |
| A rematch asked for, Portuguese         | [tic-tac-toe-rematch-pt-BR-phone.png](screenshots/tic-tac-toe-rematch-pt-BR-phone.png)                 |
| A room, tablet                          | [tic-tac-toe-room-tablet.png](screenshots/tic-tac-toe-room-tablet.png)                                 |
| A room, desktop                         | [tic-tac-toe-room-desktop.png](screenshots/tic-tac-toe-room-desktop.png)                               |
| The other player left, Portuguese       | [tic-tac-toe-room-left-pt-BR-phone.png](screenshots/tic-tac-toe-room-left-pt-BR-phone.png)             |
| A block before the game started         | [tic-tac-toe-room-ended-by-block-phone.png](screenshots/tic-tac-toe-room-ended-by-block-phone.png)     |
| Offline, Portuguese                     | [tic-tac-toe-offline-pt-BR-phone.png](screenshots/tic-tac-toe-offline-pt-BR-phone.png)                 |
| The consent notice                      | [companion-consent-phone.png](screenshots/companion-consent-phone.png)                                 |
| The consent notice, Portuguese          | [companion-consent-pt-BR-phone.png](screenshots/companion-consent-pt-BR-phone.png)                     |
| The consent notice, Spanish             | [companion-consent-es-phone.png](screenshots/companion-consent-es-phone.png)                           |
| After withdrawing                       | [companion-consent-withdrawn-phone.png](screenshots/companion-consent-withdrawn-phone.png)             |
| Asked again: a new provider             | [companion-consent-renew-provider-phone.png](screenshots/companion-consent-renew-provider-phone.png)   |
| An app older than the notice            | [companion-consent-outdated-app-phone.png](screenshots/companion-consent-outdated-app-phone.png)       |
| A break reminder                        | [companion-break-reminder-phone.png](screenshots/companion-break-reminder-phone.png)                   |
| A break reminder, 662 pixels wide       | [companion-break-reminder-662.png](screenshots/companion-break-reminder-662.png)                       |
| A break reminder, Portuguese            | [companion-break-reminder-pt-BR-phone.png](screenshots/companion-break-reminder-pt-BR-phone.png)       |
| A break reminder, Spanish               | [companion-break-reminder-es-phone.png](screenshots/companion-break-reminder-es-phone.png)             |

On the test project, with Supabase's own Realtime and the deployed server function:

| Screen                                                                                                                 | File                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Discover, with nobody new: the offer                                                                                   | [discovery-companion-offer-phone.png](test-project-screenshots/discovery-companion-offer-phone.png)                                 |
| The consent notice, asked again: Uli had withdrawn in an earlier run, and the per-minute limit was raised for the test | [companion-consent-phone.png](test-project-screenshots/companion-consent-phone.png)                                                 |
| The consent notice, Portuguese                                                                                         | [companion-consent-pt-BR-phone.png](test-project-screenshots/companion-consent-pt-BR-phone.png)                                     |
| The consent notice, Spanish                                                                                            | [companion-consent-es-phone.png](test-project-screenshots/companion-consent-es-phone.png)                                           |
| A conversation, phone                                                                                                  | [companion-conversation-phone.png](test-project-screenshots/companion-conversation-phone.png)                                       |
| A conversation, 662 pixels wide                                                                                        | [companion-conversation-662.png](test-project-screenshots/companion-conversation-662.png)                                           |
| A conversation, tablet                                                                                                 | [companion-conversation-tablet.png](test-project-screenshots/companion-conversation-tablet.png)                                     |
| A conversation, desktop                                                                                                | [companion-conversation-desktop.png](test-project-screenshots/companion-conversation-desktop.png)                                   |
| Someone at risk, pointed to help                                                                                       | [companion-support-phone.png](test-project-screenshots/companion-support-phone.png)                                                 |
| After withdrawing                                                                                                      | [companion-consent-withdrawn-phone.png](test-project-screenshots/companion-consent-withdrawn-phone.png)                             |
| A break reminder                                                                                                       | [companion-break-reminder-phone.png](test-project-screenshots/companion-break-reminder-phone.png)                                   |
| The companion in Portuguese                                                                                            | [companion-pt-BR-phone.png](test-project-screenshots/companion-pt-BR-phone.png)                                                     |
| The companion in Spanish                                                                                               | [companion-es-phone.png](test-project-screenshots/companion-es-phone.png)                                                           |
| A room: your turn                                                                                                      | [tic-tac-toe-room-your-turn-phone.png](test-project-screenshots/tic-tac-toe-room-your-turn-phone.png)                               |
| A room: their turn, Portuguese                                                                                         | [tic-tac-toe-room-their-turn-pt-BR-phone.png](test-project-screenshots/tic-tac-toe-room-their-turn-pt-BR-phone.png)                 |
| A draw, Portuguese                                                                                                     | [tic-tac-toe-room-draw-pt-BR-phone.png](test-project-screenshots/tic-tac-toe-room-draw-pt-BR-phone.png)                             |
| A win, Portuguese                                                                                                      | [tic-tac-toe-room-won-pt-BR-phone.png](test-project-screenshots/tic-tac-toe-room-won-pt-BR-phone.png)                               |
| The same game lost                                                                                                     | [tic-tac-toe-room-lost-phone.png](test-project-screenshots/tic-tac-toe-room-lost-phone.png)                                         |
| The Step 4 build: a match                                                                                              | [step-4-build-match-pt-BR-phone.png](test-project-screenshots/step-4-build-match-pt-BR-phone.png)                                   |
| The Step 4 build: a match with a Tic-tac-toe request                                                                   | [step-4-build-match-with-tic-tac-toe-pt-BR-phone.png](test-project-screenshots/step-4-build-match-with-tic-tac-toe-pt-BR-phone.png) |
| The Step 4 build: Play                                                                                                 | [step-4-build-play-pt-BR-phone.png](test-project-screenshots/step-4-build-play-pt-BR-phone.png)                                     |
| The Step 4 build: a card game, Spanish                                                                                 | [step-4-build-card-game-es-phone.png](test-project-screenshots/step-4-build-card-game-es-phone.png)                                 |
| Switched off: Discover                                                                                                 | [all-off-discover-phone.png](test-project-screenshots/all-off-discover-phone.png)                                                   |
| Switched off: the companion                                                                                            | [all-off-companion-phone.png](test-project-screenshots/all-off-companion-phone.png)                                                 |
| Switched off: a match                                                                                                  | [all-off-match-phone.png](test-project-screenshots/all-off-match-phone.png)                                                         |

| Phone                                                                  | Tablet                                                             | Desktop                                                              |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| ![A room on a phone](screenshots/tic-tac-toe-room-your-turn-phone.png) | ![A room on a tablet](screenshots/tic-tac-toe-room-tablet.png)     | ![A room on a desktop](screenshots/tic-tac-toe-room-desktop.png)     |
| ![Rubi on a phone](screenshots/companion-conversation-phone.png)       | ![Rubi on a tablet](screenshots/companion-conversation-tablet.png) | ![Rubi on a desktop](screenshots/companion-conversation-desktop.png) |

## Not tested

- **A real AI provider.** No account, no key, no call, nothing spent. How good Rubi's replies are, how a real model refuses, how accurate the classifier is, how long replies take and what they really cost are unknown until one is tried, on the test project first, with your approval. The checks on the test project used the test provider, so they don't establish any of these.
- **The app against the live project.** The migrations were applied and checked there at the database, on 15 December. Nothing was deployed or switched on, and no app, old or new, was used against it with Step 5: that's the two-account test, planned with the other manual tests for Step 7.
- **Real age verification,** which doesn't exist yet: the made-up players' age checks were recorded by the test-project guide's part 7, on the test project only.
- **Physical devices**, and the Android and iOS apps.
- **A screen reader.**
- **The server function's logs on Supabase,** which the CLI can't show; its answers were checked instead.
- **Two physical devices for one player.** Simulated locally in one browser scenario, a second browser session of one player, run six times.
- **An account deleted during a game, in the browser.** Tested in the database, at the same instant, and through the test project's API.
- **Signing up**, in the browser, on this build.
- **Firefox, Safari and Google Translate** on the new screens.
- **Limits by waiting:** the per-minute, per-day and budget limits, and the break reminder, were tested by setting the stored counts or moving the page's clock, not by waiting.
- **The consent wording, the break interval, moderation and the legal questions** are decisions, not tests: they wait for the client and a lawyer ([consent](ai-consent.md#still-to-decide)).
