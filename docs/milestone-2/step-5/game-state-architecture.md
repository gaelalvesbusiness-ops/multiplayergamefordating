# Game state architecture

Milestone 2, Step 5. Written on 14 December 2026, for developers.

How a Tic-tac-toe game between two players is kept, changed and kept consistent. The database is the referee: the app sends only which square, and everything else is worked out in one transaction. The computer game doesn't touch any of this: it runs on the device ([Tic-tac-toe](tic-tac-toe.md#against-the-computer)).

## Built on what's there

| Existing part                  | How Tic-tac-toe uses it                                                                                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Step 4's interactions          | A new kind, `tic_tac_toe`: the request, the answer, the hour's lifetime, the cooldown, the limits and who may ask are all Step 4's                                    |
| Rooms (`game_rooms`)           | Accepting opens a room, as for the card game. A new column, `game`, says which game: `cards` for every room so far and every invitation link, `tic_tac_toe` for these |
| Closing a room (`close_room`)  | Leaving the game is closing the room, as for the card game                                                                                                            |
| Blocks, suspensions, deletions | Already close the two players' rooms; closing the room now ends its game too                                                                                          |
| `private.lock_room`            | Every move goes through it, so it's counted against the player's 120 actions a minute, and refused if either player is suspended                                      |
| The room's live channel        | `room:<id>`, already private to the two players, gets an empty `changed` message after each change                                                                    |

Step 1 planned "one table and one set of functions per game type, with the board checked by the database": that's what this is. Typed tables with constraints, not a shared blob of game state.

## The states

```mermaid
stateDiagram-v2
  [*] --> waiting: accepted, room opens
  waiting --> active: both players are in the room
  waiting --> cancelled: the room closes first
  active --> completed: three in a row
  active --> draw: the board is full
  active --> abandoned: the room closes
  completed --> [*]
  draw --> [*]
  abandoned --> [*]
  cancelled --> [*]
```

| State       | Meaning                                                                                                                                                               |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `waiting`   | The room is open; the game starts when both players have come in                                                                                                      |
| `active`    | X moves first, then turns about                                                                                                                                       |
| `completed` | Someone made three in a row: `winner_id` and `winning_line` say who and where                                                                                         |
| `draw`      | Nine moves, no line                                                                                                                                                   |
| `abandoned` | The room closed during the game. `ended_by` is the player who left, or empty when the database closed it (a block, a suspension, the match ending, a deleted account) |
| `cancelled` | The room closed before the game started                                                                                                                               |

After `completed` or `draw`, either player can ask for a rematch. When both have, a new game starts in the same room, `round` one more, with X and O swapped, so the other player starts. A room has one game in `waiting` or `active` at a time.

## The tables

### `public.tic_tac_toe_games`

One row per game. The board is nine characters, `-`, `x` or `o`, row by row. Everything the app shows is here: the players and their marks, the board, the move count, the state, the winner and line, who left, who wants a rematch, and when.

**Constraints make an inconsistent game impossible to store,** whatever writes it:

- the board has nine valid characters, and `move_count` is the number of marks on it;
- X has as many marks as O, or one more;
- a game is `completed` if and only if the board has a line, and never more than one symbol has a line;
- the winner is the player whose mark the line is, and only a completed game has one;
- a draw has nine moves; a `waiting` or `cancelled` game has none;
- a game is past `waiting` only if both players came in;
- only a finished game can have rematch requests; only an abandoned or cancelled one has `ended_by`, and only one of its players;
- `started_at` and `finished_at` match the state;
- one game in play per room (a partial unique index), and one game per round.

### `public.tic_tac_toe_moves`

One row per move: the game, its number (1 to 9), the square (0 to 8), who made it, and when. Unique on (game, number) and (game, square): **no move twice, no square twice**. Kept for checking a game, and for moderators.

### Who can do what

Players can read their own games, through one rule (`auth.uid()` is X or O), and the columns listed above. They can't write anything: every change goes through the functions below. The moves table isn't readable by players. The secret key can read both, for moderators, and change neither.

## The functions

Each takes the player from their login, checks they play in the game, and raises a short code that the app turns into a message in the player's language. Someone else's game is reported as missing, `game_not_found`, so nobody can find out it exists.

| Function                                         | What it does                                                                                                                  | Refusals                                                                                                                                |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `join_tic_tac_toe(game_id)`                      | Says the player is in the room. The game starts when both are. Repeating it changes nothing.                                  | `game_not_found`, `account_restricted`, `room_closed`                                                                                   |
| `play_tic_tac_toe(game_id, square, move_number)` | Plays a square. `move_number` is the move the app thinks it's making, one more than the moves so far.                         | `invalid_move`, `game_not_started`, `game_over`, `move_out_of_date`, `not_your_turn`, `square_taken`, `too_many_actions`, and the above |
| `request_tic_tac_toe_rematch(game_id, wanted)`   | Asks for another game once this one is over, or takes it back. The next game starts when both have asked.                     | `feature_unavailable` while the switch is off, `game_not_over`, and the above                                                           |
| `get_feature_availability()`                     | Whether Tic-tac-toe with a match, and the companion, are available to this player now, so the app offers only what would work | `not_logged_in`                                                                                                                         |

`request_interaction` and `accept_interaction` (Step 4's) take the new kind. Accepting creates the room and its first game in the same transaction, the player who asked as X.

### One move, step by step

1. Check the arguments: a square 0 to 8, a move number 1 to 9.
2. **Lock, in order:** the room, through `private.lock_room` (the player not suspended or banned, the room open, the other player not suspended, the action counted), then the game (`for update`), through `private.lock_tic_tac_toe`, which also refuses if either player has blocked the other.
3. **The same move again?** If this player already made this move number on this square, it's a repeat after a lost reply: return, changing nothing.
4. The game must be `active`, the move number must be the next one (else `move_out_of_date`: the app's board is old), it must be this player's turn, and the square empty.
5. Insert the move, and update the board, the count, and the state: `completed` with the winner and line, `draw` on the ninth move, or still `active`.
6. A trigger sends an empty `changed` message on `room:<id>`.

All in one transaction. Two moves at once wait for each other at step 2, so the second sees the first's board.

## What prevents what

The brief's list, and what stops each:

| Problem                             | Prevented by                                                                                                                            | Tested                         |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Duplicate games                     | One room per accepted interaction (Step 4); one game in play per room (unique index); rematch starts a game once, under the room's lock | T1, T6; unit tests             |
| Two moves on the same square        | The game's row lock; `square_taken`; unique (game, square)                                                                              | T3, T5                         |
| Out-of-turn moves                   | The turn worked out from the move count, not from the app                                                                               | T4; unit tests                 |
| Moves after the game ends           | `game_over`; a closed room refuses everything                                                                                           | T5, T7; unit tests             |
| Unauthorised rematches              | Only the two players; only after the end; needs both; the switch                                                                        | T6, T9; unit tests             |
| Inconsistent boards                 | The board is only ever computed by the database; the constraints above                                                                  | The final consistency check    |
| Multiple winners                    | The game ends at the first line; constraints allow one line and one winner                                                              | Every board, in the rules test |
| A game after the match is removed   | Step 4's open-match check when asking and accepting; removing a match closes its rooms                                                  | Unit tests                     |
| A game during a block or suspension | Step 4's checks when asking and accepting; a block or suspension closes the rooms; `lock_room` and `lock_tic_tac_toe` refuse            | T8; unit tests                 |
| A cheating app                      | The app sends only a square and a move number; it can't write the tables, the winner or the turn                                        | Unit tests; security review    |

T1 to T9 are the scenarios run with genuinely simultaneous requests on Postgres 17: [the testing report](testing-report.md#at-the-same-instant).

## When a room closes

`private.abandon_tic_tac_toe`, a trigger on `game_rooms`, ends the room's game whenever the room closes, for any reason: `abandoned` if it had started, `cancelled` if not. It records the player who left when a player closed the room, and nobody when the database did, so the other player's app can say "left the game" or just "ended early", never why.

Step 4's trigger `close_room_with_interaction` is re-created so that ending a Tic-tac-toe interaction closes its room, as for the card game. And two triggers keep the games in their rooms: a Tic-tac-toe game only in an open Tic-tac-toe room between its two players, and no card game in a Tic-tac-toe room.

## The switch

`tic_tac_toe`, in `private.feature_switches`, off. While it's off, nobody can ask for a game, accept one or start a rematch. A game already being played can be finished: switching it off doesn't cut a game in half. It works alongside discovery's switch, which interactions already need.

## In the app

- `src/services/ticTacToe.ts` calls the functions and reads a game.
- `src/hooks/useTicTacToeGame.ts` reads the room's newest game, follows the room's channel, and reads again on each `changed` message, on reconnecting, when the app comes back to the foreground, and every 5 seconds while the connection is down (60 when it's fine).
- `src/components/ticTacToe/TicTacToeRoom.tsx` shows it; `RoomPage` sends Tic-tac-toe rooms there, open or closed.
- A move is shown only once the database has accepted it: no guessing, so the board on screen is always one the database has.

## Changes from the Step 1 plan

| Step 1 planned                                         | Step 5 does                                                             | Why                                                                               |
| ------------------------------------------------------ | ----------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `game_rooms.origin` and `kind` columns                 | `game_rooms.game`; Step 4 already added `interaction_id` for the origin | One column says what's needed; the origin was already known                       |
| States `waiting`, `active`, `won`, `draw`, `abandoned` | `completed` instead of `won`, and `cancelled` added                     | The brief's list                                                                  |
| `play_move(game_id, cell, move_number)`                | `play_tic_tac_toe(game_id, square, move_number)`                        | Clearer beside the card game's functions                                          |
| `request_rematch`, with `rematch_of` on the new game   | `request_tic_tac_toe_rematch`, with `round` in the same room            | Rounds in one room show the history in order; a room ends once, for all its games |
| A `my_game_history` view of finished games             | Not built                                                               | Not asked for in this step                                                        |
| Tic-tac-toe from invitation links too                  | Only between matches                                                    | The brief's flow; links keep opening card rooms, unchanged                        |
