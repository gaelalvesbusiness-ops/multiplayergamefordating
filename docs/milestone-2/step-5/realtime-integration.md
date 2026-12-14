# Live updates

Milestone 2, Step 5. Written on 14 December 2026, for developers.

How a Tic-tac-toe game reaches both players as it's played, and what happens when the connection drops. Step 5 adds no new channel, no new access rule and no new kind of message: it reuses the room channels Milestone 1 built for the card game, and the player channels Step 4 uses for interactions. The AI companion uses no live updates at all.

## What's sent

| Event                                                                                                            | Channel                            | Message               | Sent by                                                     |
| ---------------------------------------------------------------------------------------------------------------- | ---------------------------------- | --------------------- | ----------------------------------------------------------- |
| A Tic-tac-toe request, its answer, its end                                                                       | `player:<id>`, for each of the two | `interactions`, empty | Step 4's triggers, unchanged                                |
| A game created, a player coming in, a move, a turn, a win or draw, a rematch asked or taken back, the game ended | `room:<id>`                        | `changed`, empty      | `announce_tic_tac_toe`, on every insert or update of a game |
| The room closing                                                                                                 | `room:<id>`                        | As for the card game  | Milestone 1's room trigger, unchanged                       |

**Every message is empty:** `{}`. No move, board, square, player or game id is ever sent. A message only tells the app to read the game again, through the database's rules. Supabase Realtime adds an id of its own to each stored message, as Step 4's test project showed; it names nothing.

**Only the two players can receive them.** `room:<id>` is a private channel; Milestone 1's rule lets only the room's two players join it, while it's open. Nobody can subscribe to someone else's room or player channel. The security review checked both: the payloads are `{}`, and only the two players can read the room's messages.

## In the app

`src/hooks/useTicTacToeGame.ts`, for a Tic-tac-toe room:

- **Reads the room's newest game** when the room opens, and again on every `changed` message.
- **Joins the room's channel** through `enterRoom`, the card game's, which also tracks whether the other player is there. It leaves the channel when the screen closes, and on logging out, as before.
- **Reads again** when the app comes back to the foreground, when the device comes back online, and after reconnecting.
- **Polls** as a fallback: every 5 seconds while the live connection is down, and every 60 seconds while it's up, in case a message was missed.
- **A closed room** isn't joined at all: the app reads its last game once, to show how it ended.

**Idempotent by design.** Each message triggers a full read of the game, never a change applied on top of the screen's state. Two messages, a late one, or one after a poll all lead to the same screen: the database's game. The app never shows a move the database hasn't accepted.

**Notices aren't doubled.** A Tic-tac-toe request or answer is announced once, by Step 4's notices, on any device, and held while the player is in a game, as for the card game. Moves aren't announced as notices at all: they're on the board.

## Refreshing, reconnecting, and two devices

- **Refreshing** reads the game from the database: the board, the turn, the state, who wants a rematch.
- **Losing the connection:** the room says "We’re having connection problems. Your game is safe, and we’ll keep trying." It keeps the last board it read, polls every 5 seconds, and reads the game again as soon as the device is back online. A move pressed while offline can't reach the server: the player is told so, the square is empty again at once, and they can play it again. The database never had it, so the other player never sees it.
- **Two devices for one player:** both follow the same channel, and each reads the same game. A move from one appears on the other. Not tested on two physical devices.

## The AI companion

Request and reply, without live updates: the app sends a message to the server function and waits for its answer, up to the function's time limit. "Rubi is writing…" is shown by the app while it waits. Conversations are read when the screen opens. A second device sees a new message when it opens or reloads the conversation.

## What it doesn't do

- No push notifications: none exist, as the brief said.
- No new channel, rule or event name.
- No live presence or typing for the companion.

## Tested

| What                                                                                                       | Where                                                                                                   | Result                                                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Every change to a game sends one empty `changed` message on its room's channel, and nothing to anyone else | `tests/ticTacToe.test.ts`                                                                               | Passes                                                                                                                                                                                                                                                                                                                                                  |
| The payloads are `{}`, and only the two players can read `room:<id>`                                       | The security review, on Postgres 17                                                                     | Passes                                                                                                                                                                                                                                                                                                                                                  |
| A move reaches the other player live, in Chrome                                                            | Two synthetic players, two browser sessions                                                             | Passes                                                                                                                                                                                                                                                                                                                                                  |
| A move reaches a player whose live connection is refused                                                   | The same, with the websocket blocked for one player                                                     | Passes: it arrived by polling in 4.0 to 4.9 seconds over six runs                                                                                                                                                                                                                                                                                       |
| Reloading mid-game                                                                                         | Chrome, two synthetic players                                                                           | Passes: the same board, and still the same player's turn                                                                                                                                                                                                                                                                                                |
| Going offline and back                                                                                     | The same: one player's requests refused and live connection dropped, while the other moves              | Passes: the screen kept the last board and showed the connection notice; the other's move appeared 0.2 to 0.7 seconds after coming back online, without reloading, and play went on                                                                                                                                                                     |
| A move pressed while offline                                                                               | The same, on the offline player's own turn                                                              | Passes, after a fix: the player is told the server can't be reached, the move isn't made for either player, and it can be made again once back online. Before the fix, the faint "being sent" mark stayed for several seconds                                                                                                                           |
| The card game, matching and conversations still update live                                                | Step 4's browser checks, run again on the new build                                                     | Pass                                                                                                                                                                                                                                                                                                                                                    |
| Supabase's own Realtime server                                                                             | The test project, with the migrations applied: two players through supabase-js, and two Chrome sessions | Passes: both players' private channels joined and an outsider's was refused; each move arrived as an empty `changed` message; in Chrome, a move reached the other player in 0.8 seconds, and after going offline and back the missed move appeared 0.2 to 0.3 seconds after reconnecting ([on the test project](testing-report.md#on-the-test-project)) |
