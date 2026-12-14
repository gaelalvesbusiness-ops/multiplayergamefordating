# Security and privacy

Milestone 2, Step 5. Written on 14 December 2026.

Who can use Step 5's features, how blocks, reports and suspensions apply to them, and the review of every new function. [AI safety and privacy](ai-safety-and-privacy.md) covers the companion's own checks, what it's told and what's stored about it.

## Who may use what

Every rule here is enforced by the database, on every request, whatever the app does.

| Feature                                                      | Needs                                                                                                           | Suspended or banned              | Not a verified adult | Logged out                          |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------- | ----------------------------------- |
| Tic-tac-toe against the computer                             | Being logged in. Runs on the device; nothing in the database.                                                   | Yes                              | Yes                  | No (the screen is behind the login) |
| Asking a match for Tic-tac-toe, accepting, a rematch         | A verified adult in good standing, an active match, no block, discovery on, the `tic_tac_toe` switch on         | No                               | No                   | No                                  |
| Finishing a game already being played                        | The same as any move: both players in good standing, the room open                                              | No: a suspension closes the room | —                    | No                                  |
| Talking to the AI companion                                  | A verified adult in good standing with a finished profile, the `ai_companion` switch on, and a provider allowed | No                               | No                   | No                                  |
| Reading, ending and deleting their own conversations with it | Being logged in                                                                                                 | Yes                              | Yes                  | No                                  |
| Reporting one of its replies                                 | Being logged in, and the reply being theirs                                                                     | Yes                              | Yes                  | No                                  |

**What works on its own, and what needs verified adults,** as the brief asked: the computer game works for everyone, independently of every switch. Multiplayer Tic-tac-toe needs discovery, its own switch, and verified adults. The companion needs its own switch, a provider, and verified adults, but not discovery. Managing one's own data and reporting always work.

Players can't verify themselves: age checks are written only by the secret key, as in Step 3, and nothing in Step 5 changes that. No age check was created for any real player; synthetic ones exist only in the throwaway test databases.

## The switches

Three new rows in `private.feature_switches`, all **off**, which only the project's owner can change, in the SQL editor:

| Switch         | Controls                                                                                                                               |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `tic_tac_toe`  | Asking for, accepting and rematching Tic-tac-toe between matches. A game already being played can finish.                              |
| `ai_companion` | The companion, for everyone. Off, it's never offered and every message is refused.                                                     |
| `ai_provider`  | Whether replies may come from an outside, paid provider. Off, no paid call can be made, even if the server function is set up for one. |

A fourth setting, `private.ai_settings.allow_mock_replies`, decides whether the **test provider's** replies are accepted. It's false, and should stay false on the live project.

## Blocks, reports, suspensions and deletions

| The brief asked                                                 | How                                                                                                                                                                                                                                     | Tested                                        |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| Blocked players can't start games together                      | Asking and accepting check for a block, as for every interaction                                                                                                                                                                        | Unit tests; security review                   |
| Blocked players can't continue a game                           | A block closes the two players' rooms, which ends the game. Every move also checks for a block.                                                                                                                                         | Unit tests; T8 at the same instant; in Chrome |
| Suspended players can't get round it through new endpoints      | Every new player function is classified for suspended players in `tests/restrictions.test.ts`; a function added later fails that test until it's decided. Moves go through `lock_room`, which refuses them. The companion refuses them. | Unit tests; T8, A8; security review           |
| Removing a match ends its games                                 | Removing a match ends its interactions (Step 4), which closes the room, which ends the game                                                                                                                                             | Unit tests                                    |
| Deleted accounts keep nothing                                   | Everything that names the player is deleted with the profile: games, moves, rooms, conversations, messages, requests, counts, reports                                                                                                   | Unit tests; A7; security review               |
| Reports stay private                                            | A report about a reply is readable by moderators only (the secret key); the player sees only "already reported". Player reports are unchanged from Step 3.                                                                              | Unit tests; security review                   |
| Managing the account, reporting and privacy rights keep working | Deleting the account, blocking, reporting, and reading, ending and deleting their own AI conversations work while suspended                                                                                                             | `tests/restrictions.test.ts`                  |

**What the other player is told** when a game ends because of a block, suspension or deletion: "The game ended early", never why. When a player leaves, the other is told they left.

**The computer game for suspended players:** allowed, as decided in this step. It reaches no other player and no data; suspension exists to protect other players, and the companion and multiplayer stay closed to them.

## What each player can see

- **Games:** only their own, and only through the one rule on `tic_tac_toe_games`. Not the moves table, not anyone else's game, not even whether one exists.
- **Conversations with the companion:** only their own, only through functions. Not even the secret key can read them. A conversation that isn't theirs is "not found".
- **Rooms:** which game their own rooms are for. They can't change it.
- **Live updates:** only on their own room's channel, `room:<id>`, which only its two players can join, and every message is empty ([live updates](realtime-integration.md)).

## Credentials

- **The provider's key is a Supabase secret,** read only by the Edge Function. It's never in the app, never in a `VITE_` setting, and never logged. `supabase/functions/.env.example` lists the settings' names with no values.
- **The secret key** is used only by the Edge Function, which Supabase gives it. Its database rights are narrow: the four turn functions, reading the games, the moves and the reports. It can't read conversations or change the settings.
- **The build was searched:** no provider key, secret key, or the live or test project's address beyond what the app has always had. The provider's name, Anthropic, appears only in the consent notice's texts, which must name it.
- **Nothing secret is committed:** the checks before the commit searched every changed file.

## The review

Every new function players can call was reviewed on its own, as the brief asked. All are `security definer`, owned by `postgres`, which isn't a superuser, with an empty, fixed search path, every table named with its schema, every argument checked, and execution revoked from everyone and granted only to signed-in players (the four turn functions: only to the secret key). Logged-out visitors can run none of them.

| Function                         | Who it's for                | Checks                                                                                                                           | What it can reveal                                                                               |
| -------------------------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `join_tic_tac_toe`               | The game's two players      | Logged in, a player of the game, not restricted, room open, no block, action counted                                             | Nothing beyond their own game                                                                    |
| `play_tic_tac_toe`               | The player whose turn it is | The same, plus a valid square and move number, the turn, the square empty, the game active                                       | Nothing                                                                                          |
| `request_tic_tac_toe_rematch`    | The game's two players      | The same, plus the game over, and the switch                                                                                     | Nothing                                                                                          |
| `get_feature_availability`       | Any player                  | Logged in                                                                                                                        | Two yes-or-no answers, never why                                                                 |
| `get_ai_companion_status`        | Any player                  | Logged in                                                                                                                        | Their own availability, open conversation, limits and use today; not the budgets or the provider |
| `get_ai_conversations`           | The owner                   | Logged in; only their own                                                                                                        | Their own list                                                                                   |
| `get_ai_messages`                | The owner                   | Logged in; their own conversation; page size 1 to 50                                                                             | Their own messages; nothing of blocked or withheld ones but that they were                       |
| `end_ai_conversation`            | The owner                   | Logged in; their own                                                                                                             | Nothing                                                                                          |
| `delete_ai_conversation`         | The owner                   | Logged in; their own                                                                                                             | Nothing                                                                                          |
| `delete_ai_history`              | The owner                   | Logged in                                                                                                                        | Nothing                                                                                          |
| `report_ai_message`              | The owner of the reply      | Logged in; their own reply; a known reason; details up to 1,000 characters; once                                                 | Whether they've already reported it                                                              |
| `ai_begin_turn`                  | The server function         | Every argument; the player exists; the switches; eligibility; test replies allowed; limits; budget; the request is this player's | The stored reply, to the server function only                                                    |
| `ai_finish_turn`, `ai_fail_turn` | The server function         | Every argument; the request exists and is on this attempt; costs within bounds                                                   | Outcome codes only                                                                               |
| `ai_record_blocked`              | The server function         | Every argument; the switch; eligibility; limits                                                                                  | Nothing                                                                                          |

**Errors** are short codes, such as `game_not_found` or `ai_daily_limit`, that the app turns into messages. None includes internal details, provider responses, budgets or another player's data.

The review was also run as code, on a throwaway Postgres 17 server set up the way Supabase is, with migrations applied by a role that isn't a superuser: **96 checks, all passed**. It covers every existing row unchanged, the exact rights each role gained, row level security on every table, the one rule, every function's search path and owner, direct table access refused, ownership of games and conversations, live-update payloads, suspension, blocks, deletions, reports, and undoing everything with `rollback.sql`. See [the testing report](testing-report.md#security-review). The brief's other database checks, the 18-row checklist and the 50-check access test in [the apply guide](applying-migrations.md#9-the-checklist-query), passed on the same kind of server.

## Switching things on

Nothing in Step 5 is switched on anywhere. Before each switch is turned on, on the live project:

| Switch         | Needs first                                                                                                                                                                                                                                                                                                                  |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tic_tac_toe`  | Discovery on, with everything [Step 3 lists](../step-3/security-and-privacy.md#switching-discovery-on): age verification, moderators and the lawyer's answers. The migrations applied, and the new build deployed. An end-to-end test on real phones.                                                                        |
| `ai_companion` | Age verification, since only verified adults may use it. The migrations, the server function and the new build. The consent wording approved, and the privacy notice naming the provider; the lawyer on the companion-chatbot laws ([still to do](ai-safety-and-privacy.md#still-to-do-before-the-provider-is-switched-on)). |
| `ai_provider`  | Your approval to spend; a provider account with a spending limit; the caps set in `private.ai_settings`; tested on the test project first ([switching it on](ai-provider-integration.md#switching-it-on)).                                                                                                                   |

## Still open

- **Age verification**, moderators and the lawyer's answers, before discovery or the companion is used by anyone: unchanged from Steps 3 and 4.
- **The consent wording and the break-reminder interval,** both built and tested but drafts, approved by the client and a lawyer before the provider is switched on ([consent](ai-consent.md#still-to-decide)).
- **Moderation tools:** moderators still work in the SQL editor, which gives them access to everything.
- **The database types** are now generated from the test project, with the migrations applied (the hand-written ones had two wrong foreign keys). They need generating again from the live project once the migrations are applied there.
