# Testing report

Milestone 2, Step 5. 14 December 2026.

Everything here ran on the developer's computer, with synthetic players only. It ran against local databases, a local stand-in for Supabase, and the AI companion's **test provider**, which writes labelled, predictable replies and calls nothing outside. **Nothing touched the live project or the test project**, no AI provider was called, and nothing was run on a physical phone or tablet.

## Where things stand

| Status                                 | What                                                                                                                                                                                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Implemented**                        | The AI companion, Rubi; Tic-tac-toe against the computer and with a match; the three migrations, the server function and their guides. See [the overview](implementation-overview.md).                                                                                                           |
| **Tested locally**                     | 267 automated tests (86 new); 24 concurrency checks on a real Postgres 17 server, hundreds of races in all; a 96-check security review; every SQL block in the guides (30 checks); 103 checks in Chrome across four Step 5 runs, Step 4's runs again, and the app without the Step 5 migrations. |
| **Tested with the test AI provider**   | Every path through the server function's code, in Node.js: replies, every check, every failure, every refusal, the limits and the budget. The same code drove the companion in Chrome.                                                                                                           |
| **Tested with an actual AI provider**  | **Nothing.**                                                                                                                                                                                                                                                                                     |
| **Tested against real Supabase**       | **Nothing.** [The test project procedure](test-project-validation.md) waits for your approval.                                                                                                                                                                                                   |
| **Tested in simulated mobile layouts** | Desktop Chrome at 390 × 844, 662, 820 × 1180 and 1440 × 900 pixels.                                                                                                                                                                                                                              |
| **Tested on physical devices**         | **Nothing.**                                                                                                                                                                                                                                                                                     |

## Results

| What                                                        | Checks | Passed | Where                                                                       |
| ----------------------------------------------------------- | -----: | -----: | --------------------------------------------------------------------------- |
| `npm run format`, `npm run check` (types, lint, formatting) |      – |      ✓ |                                                                             |
| `npm test`                                                  |    267 |    267 | [Automated tests](#automated-tests)                                         |
| `npm run build`                                             |      – |      ✓ | [The build](#the-build)                                                     |
| `deno check` of the server function                         |      – |      ✓ | [The server function](#the-server-function)                                 |
| Requests at the same instant, on Postgres 17                |     24 |     24 | [At the same instant](#at-the-same-instant)                                 |
| Security review, on Postgres 17                             |     96 |     96 | [Security review](#security-review)                                         |
| The guides' SQL, on Postgres 17                             |     30 |     30 | [The guides' SQL](#the-guides-sql)                                          |
| Step 5 in Chrome, five players                              |     59 |     59 | [Step 5 in the browser](#step-5-in-the-browser)                             |
| Reloading and losing the connection, in Chrome              |     10 |     10 | [Reloading and losing the connection](#reloading-and-losing-the-connection) |
| Step 5 by keyboard only, in Chrome                          |     25 |     25 | [Keyboard only](#keyboard-only)                                             |
| The build without the Step 5 migrations, in Chrome          |      9 |      9 | [Without the Step 5 migrations](#without-the-step-5-migrations)             |
| Step 4's flow, keyboard and Step 3's screens, in Chrome     |     96 |     96 | [Step 4, again](#step-4-again)                                              |
| Step 4's run without its migrations, in Chrome              |     17 |     16 | [Step 4, again](#step-4-again): one strict check fails, explained there     |

Every run above was repeated after the last change to the code or the migrations.

## Automated tests

`npm test` runs 267 tests in about 40 seconds. They run against the real migrations, in an in-memory Postgres (PGlite), and against the server function's own code with the test provider. The 181 tests from before Step 5 all still pass. No assertion was weakened or removed.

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

`tests/aiCompanion.test.ts`, 21 tests, the companion in the database:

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
- old records are deleted on schedule.

`tests/aiHandler.test.ts`, 18 tests, the server function's handler, with the test provider:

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
- answers and logs never carry secrets, instructions or what players wrote.

`tests/aiProviders.test.ts`, 15 tests, the settings, the checks and the providers:

- with no settings, there's no provider and nothing is called; settings are checked and limited to safe values;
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

- `tests/access.test.ts` has the 5 new public tables among those that must have row level security, that logged-out visitors can't touch, and that players can't write. It counts 52 public functions instead of 37, each needing a login: 48 for players and 4 that only the secret key can run. It checks that the private AI tables and functions are out of reach.
- `tests/restrictions.test.ts`, which sorts every function by how it treats a suspended player, has the new ones. The three game functions are refused, like every other move in a game. The functions for what's available, and for the player's own conversations with Rubi, always work: they read, end and delete only the player's own data.
- `tests/database.ts` gained a helper that switches a feature on, and one that waits, if needed, until a minute has at least 10 seconds left. Limits are counted per minute of the clock, so three tests that make a minute's worth of requests could fail now and then when they straddled a minute's end. They now start clear of it. Nothing they check changed.
- `tests/interactions.test.ts` and `tests/safety.test.ts` use that helper.

## At the same instant

The in-memory tests run one request at a time. Requests that really arrive together were tested on a throwaway **Postgres 17.12 server** on this computer. It was set up with Supabase's roles and the migrations from Step 3 to Step 5, applied by `postgres`, which isn't a superuser. Everything was switched on in that copy only, test replies included. Each player had their own connection, as separate phones would, and each request held its transaction open a moment, so the others had to run while it was uncommitted. The AI turns were called as the server function calls them, with the secret key.

|   # | What                                                                                                    | Rounds | Result                                                                                                                      |
| --: | ------------------------------------------------------------------------------------------------------- | -----: | --------------------------------------------------------------------------------------------------------------------------- |
|  T1 | Both players coming into the room at once, 4 times each                                                 |     20 | Every game starts once, with both in                                                                                        |
|  T2 | The same move sent 10 times at once                                                                     |     15 | Made once; every copy is answered as made                                                                                   |
|  T3 | Three different first moves at once                                                                     |     20 | Exactly one is made; the others are refused as out of date                                                                  |
|  T4 | X and O moving at once on X's turn, O sending the next move too                                         |     20 | X's move is made; O's is refused                                                                                            |
|  T5 | Whole games, both players pressing squares at once                                                      |     25 | Every game ends, 24 won and 1 drawn; only the expected refusals                                                             |
|  T6 | Both asking for a rematch at once, 3 times each                                                         |     15 | Exactly one new game, with the marks swapped                                                                                |
|  T7 | The winning move and the other player leaving at once                                                   |     20 | Either the win counts and the room closes, or the game is left and the move refused; both orders were seen across runs      |
|  T8 | A move at the moment the other player is suspended or blocks                                            |     16 | The game ends and the room closes; nothing more can be played                                                               |
|  T9 | Tic-tac-toe switched off while a game is open                                                           |      1 | The open game can finish; no new one can be asked for                                                                       |
| T10 | Both asking for a game at once, 3 times each; or the same acceptance sent 4 times at once               |     16 | One interaction, one room and one game                                                                                      |
| T11 | A block or a suspension at the moment the game is accepted: at once, or with the acceptance 10 ms first |     24 | At once, the acceptance is refused; first, the room and game it made are closed at once. Nothing left open; nobody can join |
| T12 | An account deleted at the moment the other player moves, or as it moves itself                          |     12 | The account, its games, moves, room and interactions all go, whichever lands first                                          |
|  A1 | One player sending 8 messages at once                                                                   |     15 | One goes ahead; the others are told to wait; only that one is counted                                                       |
|  A2 | The same message sent 8 times at once                                                                   |     15 | Stored and counted once; the copies are told it's in progress                                                               |
|  A3 | 12 messages at once against a daily limit of 3, then against 2 a minute                                 |      2 | Exactly 3, then exactly 2, go ahead                                                                                         |
|  A4 | 20 players at once, with room for 5 replies being written                                               |      1 | Exactly 5 go ahead                                                                                                          |
|  A5 | 25 players at once under a budget that fits 10                                                          |      1 | Exactly 10 go ahead; their replies settle at the real cost; then exactly 3 more fit                                         |
|  A6 | A reply finished twice and failed twice at the same moment                                              |     20 | Exactly one ending counts, and its cost is spent once                                                                       |
|  A7 | The history or the account deleted while a reply is being written                                       |     16 | Nothing of the conversation is left; each reply's cost is still counted once                                                |
|  A8 | A suspension at the moment of sending; then the provider switched off; then test replies not allowed    |     10 | Nothing more goes ahead afterwards; with the provider off, or test replies not allowed, nothing goes ahead                  |

Then:

- **No contradictory state** was left in the database. Across 195 games, 435 moves and 91 AI requests:
  - every game's board matches its moves, its move count is right, and each move was made in turn;
  - a winner made the last move, and a draw has a full board;
  - nothing is in play in a closed room, and no room has two games at once;
  - no round is missing, and the marks are swapped in each rematch;
  - no game is in the wrong room, and no card game is in a Tic-tac-toe room;
  - no AI request is left reserved, no message is left without its request, and every count is right;
  - every reply has its completed request, and no message is in another player's conversation.
- **No deadlocks.**
- **Taking a protection away makes a test fail**, as the brief asked. In the throwaway copy only, the lock on the AI settings, which makes budget reservations take turns, was removed. The budget race then let 24 of 25 through instead of 10, so A5 catches it.

**What it found.** The same message sent several times at once sometimes got a database error back, instead of "in progress", because two copies tried to store the same message. The migration now checks again once it holds the lock, and A2 passes. T11 first ran only with both requests at once, and the block always won; the second half, with the acceptance first, was added so that the room and game are made and then closed.

## Security review

A script applied the three migrations to a throwaway Postgres 17.12 server, set up as Supabase is, as `postgres`, which isn't a superuser. Underneath was a copy with players, a card game in progress, an invitation waiting, matches, conversations and reports. It then acted as each of Supabase's roles. All 96 checks passed:

**Data kept (11).** Every row of all 19 existing tables is unchanged, column for column, apart from the new switches beside discovery's. The three switches are added, off, and discovery stays off. One row of AI settings, with test replies not allowed. No account added or removed, nothing announced, no age check added. Every existing room is a card room, and the game in progress carries on. An invitation link from before Step 5 still opens a card room. Step 4's conversations behave as before. Players see their own rooms, and which game each is for.

**Who may do what (9).** Players gain the 11 new player functions, the rooms' `game` column and their own games' columns. The secret key gains the 4 AI turn functions and reads 3 tables. Logged-out visitors gain nothing. No role can write a new table directly. Row level security is on for every table, the 8 new ones included. There's one policy, for players to read their own Tic-tac-toe games; the AI tables have none, so they're reached only through functions. All 116 functions have an empty, fixed search path. The 15 new public functions run as `postgres`, which isn't a superuser. The 31 new and changed functions name every table with its schema. No private function can be run by a player or a visitor.

**Reaching the tables directly (37).** Players and visitors can't read any new AI table, the moves, or the private tables. The secret key can't read or change the AI settings, or read anyone's conversations, only run the turn functions. Players and visitors can't run any of those four. Visitors can't run any new function.

**All switched off, as live (4).** A verified player is offered neither feature. No game can be asked for. The companion can't start, even with the secret key. It's reported unavailable, with no history.

**Switched on, in that copy only (14).**

- With the companion on but no provider, and test replies not allowed, it isn't offered. A verified player is offered both features; an unverified one neither.
- Players read their own games, and another player sees none, can't play or join them, or find out they exist.
- Boards, winners and moves can't be written directly. Moves out of turn, on a taken square, off the board or on an old board are refused. A card game can't start in a Tic-tac-toe room.
- Every update on the game's channel is `{}`, and only the two players can read the channel.
- A turn with the test provider is stored, and marked as a test reply. Another player can't read, end, delete or report the conversation, or find out it exists. Even the server function can't add to one player's conversation for another. An unverified player can't talk to the companion. With test replies not allowed, as live, the test provider is refused, even with the provider's switch on.

**Safety (8).** A reply can be reported once. A suspension ends the game and closes its room; the suspended player isn't offered either feature, but can still read and end their own history. A block before the game starts cancels it, closes its room, and no new game can be asked for. Deleting an account takes its conversations, requests, counts, games and moves. After the player deletes their history, a report keeps the reported reply's text, and nothing the player wrote.

**Undoing (12).** [`rollback.sql`](rollback.sql) runs as `postgres`, in one transaction. The Tic-tac-toe interaction and its room go; the card game's room and the invitation's room stay. Afterwards the database is exactly as before Step 5:

| Tables | Columns | Column rights | Functions | Policies | Triggers | Constraints | Indexes | Switches |
| -----: | ------: | ------------: | --------: | -------: | -------: | ----------: | ------: | -------: |
|     75 |     147 |         1,029 |        87 |       10 |       18 |         129 |      56 |        1 |

Step 5 then applies again cleanly.

**Found and fixed:** `rollback.sql` first failed, because a function returned the games table's row type and so depended on it. It now drops that function first.

## The guides' SQL

Every SQL block in [applying the migrations](applying-migrations.md), [validating on a test project](test-project-validation.md) and [AI safety and privacy](ai-safety-and-privacy.md#reports-and-for-moderators) was taken from the files as written and run, in the guides' order, on a throwaway Postgres 17 server set up as Supabase is, as `postgres`. The database was set up as the live project is: 24 migrations, three made-up `@example.com` players, a card game in progress and an invitation waiting. All 30 checks passed:

- **Step 1**'s counts, with discovery off. **Step 9**: all 18 rows `true`. **Step 10**: the same counts as step 1.
- **Step 11**: "Finished: 50 passed, 0 failed. Nothing was saved." Afterwards the counts are the same, and the card game carries on.
- **The test project's part 1** lists the made-up players, and every switch off.
- **Part 7**, on a database with an account that isn't `@example.com`, refuses to run and changes nothing. On the right one, it records the three made-up age checks, switches discovery, Tic-tac-toe and the companion on, leaves the provider off and allows test replies. Run twice, it records nothing more.
- Then a game between the match, asked for, accepted and won through the database's functions, and a turn with the test provider, as the server function makes it.
- The daily limit set to 3.
- **What's stored**: the game, with a move for every square taken; the companion's requests, numbers only, with no tokens for the stopped one; the day's spending; every live update about the game empty, apart from Realtime's own id; and no usage table with anywhere to keep text but its codes.
- **Queries 8 and 9** for moderators. The queue lists the report, with the reply's text and not who sent it. It still does after the player deletes their history. Closing the report takes it off the queue.
- **Part 8** switches everything off and puts the settings back.
- **Rolling back**: after `rollback.sql`, Step 4's own checklist passes again. The card room and its game stay; the Tic-tac-toe room and Step 5's tables are gone. Step 5 then applies again, and its checklist passes.

The PowerShell commands weren't run: they talk to a real Supabase project.

## Step 5 in the browser

Chrome 159, through Playwright. The app was the production build, served on a local address. Supabase was a local stand-in, which:

- runs the project's real migrations in an in-memory Postgres;
- simulates logins and Realtime;
- sends each update with its real event name and an empty message;
- refuses to let a player join another's channel;
- runs the server function's own handler with the test provider.

Discovery, Tic-tac-toe and the companion were on there, with test replies allowed. The players were **Ana**, alone, in English; **Bia** in Brazilian Portuguese and **Lucia** in Spanish; and the match **Cy**, in English, and **Dina**, in Brazilian Portuguese. All 59 checks passed:

- **The offer:** Ana, with nobody to meet, is offered Rubi, clearly as an AI. Nothing starts by itself. **No thanks** hides it, even after a reload, and a new visit offers it again. **Talk with Rubi** opens the companion.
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

axe-core 4, run in each page for WCAG 2.1 A and AA and its best practices, colour contrast included, found **nothing** on: discovery with the offer; the companion, before the first message and with a conversation; the computer game's settings, and a game in progress; and a Tic-tac-toe room. It first found two colour-contrast problems, both fixed: the offer's label, and the "Test reply" badge.

Not done: a screen reader, such as NVDA, TalkBack or VoiceOver, wasn't used. The roles, names and live regions it relies on were checked by axe and by the browser tests.

## Reloading and losing the connection

The brief's tests 35 and 36. Two players, **Cy** in English and **Dina** in Portuguese, in Chrome, against the same stand-in. "Offline" meant all of Dina's requests were refused and her live connection was dropped, as when a phone loses its signal, and Chrome was told it was offline. All 10 checks passed:

- Cy asks, Dina accepts, and both are in the room. Cy plays the centre and Dina a corner, each seen by the other.
- **Cy reloads mid-game:** the same board comes back, and it's still Cy's turn.
- **Dina loses the connection.** Cy moves; the move doesn't reach Dina while offline. Her screen keeps the last board it had and says "Estamos com problemas de conexão. Seu jogo está seguro, e vamos continuar tentando." ([screenshot](screenshots/tic-tac-toe-offline-pt-BR-phone.png)).
- **Dina comes back online:** Cy's move appears without a reload, within 0.2 to 0.7 seconds, and play goes on.
- **Dina, offline on her own turn, presses a square.** She's told the server can't be reached, the move isn't made for either player, and her board doesn't show it. Back online, she plays the same square, and this time it counts for both.
- The database's game matches both screens. No errors.

This check found a problem, now fixed: when a move couldn't be sent, its faint "being sent" mark stayed on the board for several seconds, alongside the message that it hadn't been sent, while the app tried to read the game again.

## Keyboard only

**Ana**, then **Cy** and **Dina**. After logging in, pages were reached by their address, then used with Tab, Shift+Tab, the arrow keys, Home, Enter and typing only. The check also follows where focus goes whenever the control that had it disappears. All 25 checks passed:

- **The companion:**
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

The new build, against a database with the 24 migrations applied today and none of Step 5, as on the live project now. All 9 checks passed:

- **The database:** Step 4 is there and none of Step 5, and discovery is off.
- **Screens:** Ana and Ben log in and land on Play, as before. Play offers Jogo da Velha against the computer, which works on the device. The companion's address says Rubi isn't available, with nothing to write in. An invitation link opens a card room, and the card game starts, as before.
- **Discovery on, in that copy only:** a match offers Step 4's kinds and no Tic-tac-toe, and an empty deck doesn't offer the companion.
- **Requests:** the only refused requests are for the new column and functions, which that database doesn't have yet. There were 12 for the rooms' `game` column, and 4 for the new functions. Each was handled, and there were no errors.

**Found and fixed:**

- The rooms list asked for the new `game` column, which this database doesn't have, and failed. The app now asks without it when refused, and remembers that for the visit.
- A first version of that fix lost the room notice when two reads happened at once. That was fixed too.

## Step 4, again

Step 4's own browser checks, run unchanged on the final Step 5 build, against the same kind of stand-in:

| Run                                                                                               | Checks | Passed |
| ------------------------------------------------------------------------------------------------- | -----: | -----: |
| Step 4's whole flow: asking, conversations, gestures, the card game, notices, ending and blocking |     57 |     57 |
| Step 4 by keyboard only                                                                           |     26 |     26 |
| Step 3's screens: discovery, likes, the match pop-up, Matches, removing a match, Profile          |     13 |     13 |
| The build without Step 4's migrations: Milestone 1's invitations and game, Profile                |     17 |     16 |

**The one that fails** is the last run's strict check, "no request to the database failed". That run's database has none of Step 4 or Step 5. The new build asks for the rooms' `game` column there, is refused, and carries on without it, as [above](#without-the-step-5-migrations). Everything else in that run passes, invitations and the game included. It's reported as a failure rather than loosened. On the live project, it means one refused request per page load until the Step 5 migrations are applied ([known limitations](known-limitations.md)).

## The server function

- **`deno check`** of `supabase/functions/ai-companion/index.ts`, with the official Anthropic and Supabase packages it imports, found no errors. The entry point was type-checked, not run: running it needs Supabase's runtime, which [the test project procedure](test-project-validation.md#6-the-server-function-with-the-test-provider) uses.
- **Its code**, shared with the tests, was run in Node.js by the automated tests above, and drove the companion in the browser checks.
- **No outside call:** with the test provider, nothing leaves the computer. No API key was set anywhere.

## The build

`npm run build` passes. The production build in `dist` was searched for `anthropic`, `sk-ant`, `service_role` and the test project's address: none is there. No `VITE_` setting holds a secret. The app reaches the companion only through the server function's address on the Supabase project.

## The brief's test list

|   # | The brief asks                                      | Where it's tested                                                                                              |
| --: | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
|   1 | The companion appears under the intended conditions | Browser (offered with nobody to meet; hidden when off; not without the migrations); automated; security review |
|   2 | It's clearly identified as AI                       | Browser; automated (Rubi's instructions; replies that claim feelings withheld)                                 |
|   3 | Human discovery keeps working                       | Step 3's screens again; browser (the offer beside the empty deck); the earlier automated tests                 |
|   4 | Conversations require authorization                 | Automated (who may call); access test; security review; the guides' step 11                                    |
|   5 | Nobody can read another player's history            | Automated; security review; concurrency (no message in another's conversation)                                 |
|   6 | All three languages work                            | Browser (English, Portuguese, Spanish); automated                                                              |
|   7 | Input and output moderation work                    | Automated (rules, classifier, replies); browser (an email, an instruction change, someone at risk)             |
|   8 | Unsafe replies aren't shown                         | Automated (withheld; nothing shown when a check can't be made)                                                 |
|   9 | Provider failures are handled                       | Automated (each kind); browser (an outage, and trying again)                                                   |
|  10 | Time limits are handled                             | Automated (a call stopped at its time limit, recorded and answered)                                            |
|  11 | Deleting a conversation works                       | Automated; browser; keyboard; concurrency A7                                                                   |
|  12 | Deleting an account works                           | Automated; security review; concurrency A7, T12                                                                |
|  13 | Duplicate requests are prevented                    | Automated; concurrency A2, A6; browser (trying again reuses the request)                                       |
|  14 | Usage limits can't be bypassed                      | Automated; access test (only the secret key runs the turn functions); browser (per minute, per day)            |
|  15 | Simultaneous requests respect the quotas            | Concurrency A1, A3, A4, A5, and taking the protection away                                                     |
|  16 | Provider credentials stay on the server             | Automated (nothing secret in answers or logs); the build searched; settings only in Supabase's secrets         |
|  17 | Test replies can't pass for real ones               | Automated; security review; concurrency A8; browser (labelled)                                                 |
|  18 | Production restrictions stay enforced               | Restrictions test; security review (all off, as live); the guides' step 11; without the Step 5 migrations      |
|  19 | The initial board                                   | Rules tests; automated                                                                                         |
|  20 | Turns                                               | Rules tests; automated; browser (out of turn)                                                                  |
|  21 | Valid moves                                         | Rules tests; automated; browser; keyboard                                                                      |
|  22 | A taken square is refused                           | Rules tests; automated; security review; concurrency T5                                                        |
|  23 | An invalid square is refused                        | Rules tests; automated; security review                                                                        |
|  24 | Wins in a row                                       | Rules tests, every board; automated                                                                            |
|  25 | Wins in a column                                    | Rules tests, every board; automated; browser; keyboard                                                         |
|  26 | Wins on a diagonal                                  | Rules tests, every board; automated                                                                            |
|  27 | Draws                                               | Rules tests, every board; automated; concurrency T5                                                            |
|  28 | No moves after the end                              | Rules tests; automated; concurrency T5                                                                         |
|  29 | The computer's play                                 | Rules tests (every game on hard); browser; keyboard                                                            |
|  30 | Mutual acceptance                                   | Automated; browser; keyboard                                                                                   |
|  31 | No duplicate games                                  | Automated; concurrency T1, T6, T10                                                                             |
|  32 | Simultaneous moves                                  | Concurrency T2 to T5                                                                                           |
|  33 | Players outside the game are refused                | Automated; security review                                                                                     |
|  34 | Live synchronisation                                | Automated (who's told); browser; security review (empty messages, private channel)                             |
|  35 | Restoring the game after a refresh                  | [Reloading](#reloading-and-losing-the-connection)                                                              |
|  36 | Losing the network, and recovering                  | [Losing the connection](#reloading-and-losing-the-connection); browser (live updates refused)                  |
|  37 | Ending a game                                       | Automated; concurrency T7; browser; keyboard                                                                   |
|  38 | Mutual rematches                                    | Automated; concurrency T6; browser; keyboard                                                                   |
|  39 | Blocking during a game                              | Automated; concurrency T8, T11; security review; browser (before the game starts)                              |
|  40 | A suspension during a game                          | Automated; restrictions test; concurrency T8, T11; security review                                             |
|  41 | Removing the match                                  | Automated                                                                                                      |
|  42 | Deleting an account                                 | Automated; concurrency T12; security review                                                                    |
|  43 | Registration and logging in                         | Logging in, in every browser run; the earlier automated tests. Signing up wasn't run again in the browser.     |
|  44 | Profiles and avatars                                | The earlier automated tests; Step 3's screens again (Profile); avatars in every room and match screen          |
|  45 | Language preferences                                | Every browser run, in three languages; the earlier automated tests                                             |
|  46 | Discovery and matching                              | Step 3's screens again; the earlier automated tests                                                            |
|  47 | Blocking and reporting                              | Step 4's flow again; the earlier automated tests; browser (reporting a reply)                                  |
|  48 | Interaction requests                                | Step 4's flow and keyboard runs again; automated                                                               |
|  49 | Predefined conversations                            | Step 4's flow and keyboard runs again; automated                                                               |
|  50 | The card game                                       | Step 4's flow again; without the migrations; security review (a game in progress carries on)                   |
|  51 | Invitation links                                    | Without the migrations (both runs); security review                                                            |
|  52 | Phone, tablet and desktop layouts                   | Screenshots at 390, 662, 820 and 1440 pixels                                                                   |
|  53 | Keyboard accessibility                              | [Keyboard only](#keyboard-only), 25 checks; Step 4's, 26                                                       |
|  54 | Focus management                                    | The same                                                                                                       |
|  55 | Loading, empty and error states                     | Browser (no reply, too quick, the daily limit, unavailable, offline, an empty deck); screenshots               |
|  56 | Existing database permissions                       | Access test; security review (nothing taken from anyone); the guides' step 11                                  |

## Bugs found and fixed

In this step's own work, before it was handed over:

1. **The same message sent several times at once** sometimes got a database error instead of "in progress": fixed in the migration. See [at the same instant](#at-the-same-instant).
2. **A closed Tic-tac-toe room showed the card game's closed screen**, which offers to send a new invitation link: it now shows its own.
3. **Colour contrast** of the offer's label and the "Test reply" badge: fixed.
4. **The rooms list would have failed** if the new build were deployed before the migrations: fixed. See [without the Step 5 migrations](#without-the-step-5-migrations).
5. **A move that couldn't be sent** stayed drawn on the board for several seconds: fixed. See [reloading and losing the connection](#reloading-and-losing-the-connection).
6. **Focus was lost** after ending or deleting a conversation with Rubi, and in eight other places: fixed. See [keyboard only](#keyboard-only).
7. **`rollback.sql` failed** on a function that depended on the games table: fixed. See [security review](#security-review).
8. **Three tests could fail now and then**, when they straddled a minute's end: they now start clear of it, and check the same things.
9. **Rubi's notice didn't say that messages go to an AI service.** Step 1 planned to tell players. It does now, in three languages.

## Screenshots

In [screenshots](screenshots/). All show synthetic players on the local stand-in, and the companion's replies are the test provider's. Taken in Chrome with animations off.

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

| Phone                                                                  | Tablet                                                             | Desktop                                                              |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------------------------------------------------- |
| ![A room on a phone](screenshots/tic-tac-toe-room-your-turn-phone.png) | ![A room on a tablet](screenshots/tic-tac-toe-room-tablet.png)     | ![A room on a desktop](screenshots/tic-tac-toe-room-desktop.png)     |
| ![Rubi on a phone](screenshots/companion-conversation-phone.png)       | ![Rubi on a tablet](screenshots/companion-conversation-tablet.png) | ![Rubi on a desktop](screenshots/companion-conversation-desktop.png) |

## Not tested

- **Anything on Supabase.** Neither project was touched: the migrations, the server function on Supabase's runtime, its login check, its secrets and cross-origin requests from the real app, and Supabase's own Realtime server. [The test project procedure](test-project-validation.md) covers them, with your approval.
- **A real AI provider.** No account, key or call. How good Rubi's replies are, how accurate the classifier is, how long replies take and what they really cost are unknown until one is tried, on the test project first.
- **Physical devices**, and the Android and iOS apps.
- **A screen reader.**
- **Two physical devices for one player.** It was simulated in one browser scenario, a second browser session of one player, run six times.
- **An account deleted during a game, in the browser.** Tested in the database, and at the same instant.
- **Signing up**, in the browser, on this build.
- **Firefox, Safari and Google Translate** on the new screens.
- **Limits by waiting:** the per-minute, per-day and budget limits were tested by setting the stored counts, not by waiting.
