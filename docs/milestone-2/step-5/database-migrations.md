# Database migrations

Milestone 2, Step 5. Written on 14 December 2026, for developers and whoever applies them.

Step 5 adds three migrations. They're additive: they add tables, a column, functions, triggers, switches and a settings row, replace four functions with versions that do more, and change no existing row. None of the 24 applied migrations was edited. On 14 December 2026, with your approval, they were applied to the separate test project, checked there, undone with `rollback.sql`, and applied again ([what happened](test-project-validation.md#what-happened-on-14-december-2026)). **On 15 December 2026 they were applied to the live project,** with your approval, by [the guide](applying-migrations.md), with every switch left off ([the results](testing-report.md#on-the-live-project)).

| Order | File                                                                     | What it adds                                                                                                                                     |
| ----: | ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------ |
|     1 | `supabase/migrations/20261216120000_add_tic_tac_toe.sql`                 | Tic-tac-toe between matches: 2 tables, `game_rooms.game`, the interaction kind, 4 player functions, triggers, the `tic_tac_toe` switch           |
|     2 | `supabase/migrations/20261216130000_add_ai_companion.sql`                | The AI companion: 8 tables, 9 player functions, 4 functions for the server function, the `ai_companion` and `ai_provider` switches, the settings |
|     3 | `supabase/migrations/20261216140000_keep_step_5_records_for_a_while.sql` | The nightly clean-up, for the new tables                                                                                                         |
|       | `docs/milestone-2/step-5/rollback.sql`                                   | Undoes all three, newest first, in one transaction                                                                                               |

Each file is one transaction, and each header says what it does and how to undo it.

## The tables

| Table                | Schema    | What it holds                                                                                        | Players can                          | The secret key can   |
| -------------------- | --------- | ---------------------------------------------------------------------------------------------------- | ------------------------------------ | -------------------- |
| `tic_tac_toe_games`  | `public`  | One row per game: the players and marks, the board, the state, the winner and line, rematch requests | Read their own, through one rule     | Read                 |
| `tic_tac_toe_moves`  | `public`  | One row per move: game, number, square, player                                                       | Nothing                              | Read                 |
| `ai_conversations`   | `public`  | A player's conversations with the companion: open or ended, message count, when                      | Nothing directly: through functions  | Nothing              |
| `ai_messages`        | `public`  | What the player wrote and the replies: text, role, status, language, whether a test reply            | Nothing directly: through functions  | Nothing              |
| `ai_message_reports` | `public`  | Reports about replies: the reason, details, the reply's text, status                                 | Nothing directly: through a function | Read, for moderators |
| `ai_settings`        | `private` | One row: the limits, the lengths, the spending caps, whether test replies are allowed                | Nothing                              | Nothing              |
| `ai_requests`        | `private` | One row per message sent: status, provider, model, tokens, reserved and real cost. No text.          | Nothing                              | Nothing              |
| `ai_usage_counts`    | `private` | Each player's requests this minute and today                                                         | Nothing                              | Nothing              |
| `ai_spend`           | `private` | The whole app's cost, requests and tokens per day                                                    | Nothing                              | Nothing              |
| `ai_consents`        | `private` | Each consent a player gave: notice version, provider, language, when agreed and when withdrawn       | Nothing directly: through functions  | Nothing              |

`ai_consents` only grows: agreeing again after withdrawing adds a row, so the record shows every period in which a player's messages were sent with their consent. At most one consent per player, notice version and provider stands at a time. See [consent](ai-consent.md#what-agreeing-records).

Row level security is on for all ten. Only `tic_tac_toe_games` has a rule; the rest are reached only through functions.

**Foreign keys:** every table that names a player references `profiles` with `on delete cascade`, so deleting an account deletes its rows. Games and moves go with their room. Messages go with their conversation. A request or a report keeps its row when the conversation or message it pointed at is deleted (`on delete set null`), for the spending checks and the moderators.

**Indexes** cover every foreign key, each player's history (`ai_conversations` by player and last message; `ai_messages` by conversation and time), requests waiting for a reply, open reports, and the clean-up's dates. Partial unique indexes allow **one open conversation per player** and **one game in play per room**. Unique constraints allow one move per number and per square, one message per role per request, one report per player per reply, and one game per round.

### Changed

| What                                  | Change                                                                                                                |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `game_rooms.game`                     | New column, `cards` or `tic_tac_toe`, `cards` by default, so every existing room is a card room. Players can read it. |
| `interactions.kind`                   | The check now allows `tic_tac_toe`                                                                                    |
| `private.feature_switches.name`       | The check now allows `tic_tac_toe`, `ai_companion` and `ai_provider`; the three rows are added, off                   |
| `public.request_interaction`          | Takes `tic_tac_toe`, refused with `feature_unavailable` while its switch is off                                       |
| `private.start_interaction`           | Accepting Tic-tac-toe opens a Tic-tac-toe room with its first game                                                    |
| `private.interaction_lifetime`        | A Tic-tac-toe request lasts an hour, like the card game's                                                             |
| `private.delete_old_records`          | Also clears the new tables ([below](#how-long-things-are-kept))                                                       |
| Trigger `close_room_with_interaction` | Re-created so ending a Tic-tac-toe interaction closes its room too                                                    |

## The functions

### For players

All `security definer`, with an empty, fixed search path and every name qualified by its schema. Each takes the player from `auth.uid()`, checks every argument, and treats anyone else's game or conversation as missing. Players can run them; logged-out visitors and the secret key can't.

| Function                                              | What it does                                                                                                        |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| `join_tic_tac_toe(game_id)`                           | The player is in the room; the game starts when both are                                                            |
| `play_tic_tac_toe(game_id, square, move_number)`      | A move, checked and applied by the database                                                                         |
| `request_tic_tac_toe_rematch(game_id, wanted)`        | Asks for another game, or takes it back                                                                             |
| `get_feature_availability()`                          | Which of Tic-tac-toe with a match and the companion this player can use now                                         |
| `get_ai_companion_status()`                           | Whether the companion can talk to them, their open conversation, their limits and today's use                       |
| `get_ai_conversations()`                              | Their conversations, newest first, at most 20                                                                       |
| `get_ai_messages(conversation_id, before, page_size)` | A page of one of their conversations, oldest first, at most 50 at a time                                            |
| `end_ai_conversation(conversation_id)`                | Ends it; it stays in their history                                                                                  |
| `delete_ai_conversation(conversation_id)`             | Deletes it and its messages                                                                                         |
| `delete_ai_history()`                                 | Deletes all their conversations                                                                                     |
| `report_ai_message(message_id, reason, details)`      | Reports a reply, once                                                                                               |
| `give_ai_consent(notice_version, provider, language)` | Records the player's consent to this notice and provider, if none stands; only while the companion can talk to them |
| `withdraw_ai_consent()`                               | Withdraws every consent of theirs that stands; always works                                                         |

Reading, ending and deleting conversations, and reporting, work whatever the switches and the player's standing.

### For the server function only

Run with the secret key, by `ai-companion`; players and visitors can't. Each checks every argument, and that a request belongs to the player named.

| Function            | What it does                                                                                                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `ai_begin_turn`     | Checks the switches, the player and every limit, counts the request, reserves its cost and stores the message, all at once; or returns the stored reply for a repeated request |
| `ai_finish_turn`    | Stores the reply (or that it was withheld), and puts the real cost in place of the reservation                                                                                 |
| `ai_fail_turn`      | Records a failure and settles its cost; removes the text of a message found unsafe                                                                                             |
| `ai_record_blocked` | Counts a message the rules stopped, without storing it                                                                                                                         |

### Behind the scenes

`private` functions, which nobody can call through the API: `feature_is_on`, `tic_tac_toe_line`, `tic_tac_toe_winners`, `lock_tic_tac_toe`, `ai_companion_ready`, `can_use_ai_companion`, `take_ai_allowance`, `expire_ai_requests`, `ai_message_status`, `ai_reply_json`, and the trigger functions.

### Triggers

| Trigger                       | On                  | Does                                                             |
| ----------------------------- | ------------------- | ---------------------------------------------------------------- |
| `check_tic_tac_toe_room`      | `tic_tac_toe_games` | A game only in an open Tic-tac-toe room, between its two players |
| `keep_cards_in_card_rooms`    | `game_sessions`     | No card game in a Tic-tac-toe room                               |
| `abandon_tic_tac_toe`         | `game_rooms`        | Closing a room ends its game: abandoned or cancelled             |
| `announce_tic_tac_toe`        | `tic_tac_toe_games` | An empty `changed` message on `room:<id>` after each change      |
| `close_room_with_interaction` | `interactions`      | Re-created: ending a Tic-tac-toe interaction closes its room     |

## Locks and transactions

Every change is one transaction, and locks are always taken in the same order, so two requests never wait for each other in a circle:

- **Tic-tac-toe:** the player's request count, the two players, the room, then the game, as for every interaction and card move.
- **The companion:** the player's profile (shared), their request count (which makes a player's requests take turns), the conversation, the request, then `ai_settings` (held briefly by every request and reply, so the spending checks happen one at a time). Deleting an account takes the profile first; deleting a conversation, the conversation first.

The concurrency tests ran these at the same instant, with no deadlock: [the testing report](testing-report.md#at-the-same-instant).

## Bounded

Every list a player can ask for has a limit: 20 conversations, 50 messages a page, 12 earlier messages and 6,000 characters of context, 200 messages in a conversation, 9 moves a game. Every function a player calls is counted against a per-minute and per-day limit, Step 4's for interactions and moves, the companion's own for messages.

## How long things are kept

Provisional, until the lawyer answers ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)). `private.delete_old_records()`, every night, also deletes:

| What                                                  | When                                         |
| ----------------------------------------------------- | -------------------------------------------- |
| Earlier Tic-tac-toe games in a room that's still open | 30 days after they finish, as for card games |
| A closed room, with its games and moves               | With its interaction, as in Step 4           |
| A conversation with the companion, with its messages  | A year after its last message                |
| A request's usage record                              | After 90 days                                |
| Players' counts                                       | The next day                                 |
| The day's spending, about nobody                      | After 400 days                               |
| A report about a reply                                | Two years after a moderator closes it        |

## Existing players and data

- **No existing row changes.** The new column defaults to `cards`, which every existing room is. The switches and the settings are new rows. The security review compared every row of the 19 existing tables before and after, column for column: identical. So did applying them to the test project, twice, against snapshots taken just before: only the three new switch rows were added.
- **Games in progress carry on**, and invitation links made before still open card rooms.
- **Nothing is announced:** applying sends no live update.
- **Nobody gains anything** while the switches are off; logged-out visitors gain nothing at all.
- **The app works without them:** the new build reads the new column and functions only once they exist, and falls back otherwise ([tested](testing-report.md#without-the-step-5-migrations)).

## Applying, checking and undoing

All in [applying the migrations](applying-migrations.md): the backup, the dry run, the counts before and after, the checklist, the access test, the Security Advisor, regenerating the types, and rolling back. Every SQL query there was run on a throwaway Postgres 17 server set up the way Supabase is.

The database types in `src/types/database.ts` were generated from the test project, with the three migrations applied. The hand-edited version they replaced listed two foreign keys that don't exist. On 15 December they were generated again from the live project, after the migrations, and came out identical, byte for byte, so the file didn't change.

## Changes from the Step 1 plan

| Step 1 planned                                                         | Step 5 does                                                                                     | Why                                                                                             |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `ai_characters`, with several characters and their prompts             | One companion, Rubi; its instructions in the server function                                    | The brief asked for one companion; the instructions stay out of the database and the app        |
| `ai_conversations.summary`, to keep long chats short                   | A bounded context: the last 12 messages, at most 6,000 characters                               | Simpler and predictable in cost; summaries would cost an extra call                             |
| `ai_messages` with model, tokens, safety flags and provider request id | Text, role, status, language and a test flag; usage in `private.ai_requests`                    | Keeps provider details apart from what players can see, and no provider request ids at all      |
| `private.ai_usage`, per player and day                                 | `private.ai_usage_counts`, per minute and day, and `private.ai_requests`                        | The brief asked for per-minute limits, reservations and reconciliation                          |
| `private.ai_safety_events`                                             | Not built: stopped messages are counted in `ai_requests`, with their category, and never stored | Keeping what players wrote that was unsafe isn't needed to protect them, and would be sensitive |
| Limits by plan, free and paid                                          | One set of limits, in `private.ai_settings`                                                     | No payments in this step                                                                        |
| Tic-tac-toe tables                                                     | [As planned, with small changes](game-state-architecture.md#changes-from-the-step-1-plan)       |                                                                                                 |
