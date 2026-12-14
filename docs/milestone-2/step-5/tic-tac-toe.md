# Tic-tac-toe

Milestone 2, Step 5. Written on 14 December 2026.

**Jogo da Velha** in Portuguese, **Tic-tac-toe** in English, **Tres en raya** in Spanish. Free, in two ways: against the computer, on the player's own device, and against a match, in a private room. This page is what players see and can do; [game state architecture](game-state-architecture.md) covers how the database runs a game between two players, and [live updates](realtime-integration.md) how it reaches both.

**Against the computer** comes with the new build, for every logged-in player, and needs nothing from the database. **With a match** needs the migrations, discovery and the `tic_tac_toe` switch, all off on the live project. Everything below was tested in Chrome, with synthetic players.

## The rules

The standard ones: a 3 × 3 board, X and O, X first, then turns about. Three of the same in a row, a column or a diagonal wins, and the game ends at once. A full board with no line is a draw. Squares are numbered 0 to 8, row by row from the top left, in the app and the database alike.

`src/lib/ticTacToe.ts` has the rules for the app; the database has its own, for games between players. A test checks that they agree on every one of the 5,478 boards a game can reach.

## Where it is

**Play** has a new Tic-tac-toe section, before the card game:

- **Play against the computer**, for everyone.
- A line saying how to play with a match: "To play with a match, ask them from their screen in Matches."

On a match's screen, **Do something together** gains a fourth card, **Tic-tac-toe**, beside the conversation, the gestures and the card game, when the switch is on.

| Play                                     | A match's options                                                    |
| ---------------------------------------- | -------------------------------------------------------------------- |
| ![Play](screenshots/play-page-phone.png) | ![A match's options](screenshots/match-tic-tac-toe-option-phone.png) |

## Against the computer

At `/play/tic-tac-toe`. **Everything happens on the device:** no request is sent while playing, nothing is stored, nothing is paid for, and no AI is involved. The computer is a few dozen lines of ordinary game logic.

1. **Settings:** difficulty, **Easy**, **Medium** or **Hard**, and who starts, **You start** or **The computer starts**. The player is always X when starting, O otherwise.
2. **The game:** the board, who plays which mark, and whose turn it is. The computer waits about half a second before moving, so its move can be followed, and the board can't be pressed meanwhile.
3. **The end:** "You won!", "The computer won" or "It's a draw", with the winning line highlighted. **Play again** starts a new game with the same settings; **Change settings** goes back; **Leave** goes back to Play.

| Settings                                                | Playing                                                        | The end                                                       |
| ------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------- |
| ![Settings](screenshots/tic-tac-toe-settings-phone.png) | ![Playing](screenshots/tic-tac-toe-computer-playing-phone.png) | ![The end](screenshots/tic-tac-toe-computer-result-phone.png) |

### The computer's levels

| Level  | How it plays                                                                                                             |
| ------ | ------------------------------------------------------------------------------------------------------------------------ |
| Easy   | Takes a win when it sees one; otherwise plays without thinking ahead. Easy to beat.                                      |
| Medium | Takes a win, blocks the player's, and otherwise prefers the centre, then corners, then edges. Beatable with a fork.      |
| Hard   | **Minimax**: works out every way the game can go, and plays perfectly. It never loses; the best a player can do is draw. |

Minimax looks at every board that can follow, assuming both play their best, and prefers winning sooner and losing later. Tic-tac-toe is small enough to work out completely: each board is worked out once and remembered, a few thousand at most, instantly on any phone. The same board and level always give the same move, so the computer is predictable in tests, and the levels differ only in how far they look.

**Tested on every board:** the computer only plays a free square, only on its turn, and nothing once the game is over; it always takes a win; on Medium and Hard it always blocks; and on Hard it never loses, whoever starts and whatever the player does, checked by playing every possible game against it.

### Who can play it

**Every logged-in player, suspended ones included,** and players who aren't verified adults. It involves no other player and no data, so none of the rules that protect players from each other apply. Decided in this step, as the brief asked: being suspended stops a player from reaching other players and the companion, not from playing alone on their own phone. It doesn't use the database at all.

## With a match

Through Step 4's interactions, so every rule about who may do things together applies: both players verified adults in good standing, an active match, no block either way, discovery on, and the `tic_tac_toe` switch on.

1. **Asking.** Player A chooses **Tic-tac-toe** on the match's screen. Like the card game, the request lasts an hour. Player B is told, wherever they are in the app, but not in the middle of a game.
2. **Accepting.** Player B accepts. The database opens one private room for the two, with the first game in it, A as X. Both are taken there. If both ask at the same moment, that's a yes too, and still makes one room.
3. **Coming in.** The game starts once both are in the room: "Waiting for … to come in" until then.
4. **Playing.** Each sees both players, with their avatars and usernames and who plays which mark, and whose turn it is. Only the player whose turn it is can press a square, and only an empty one. Each move reaches the other player in about a second.
5. **The end.** The winning line is highlighted. The winner sees "You won!", the other "… won", or both "It's a draw".
6. **Play again.** Either asks; the other sees "… wants to play again" and **Yes, play again**. Asking can be taken back. The next game starts in the same room once both have said yes, with the marks swapped, so the other player starts.
7. **Leaving.** **Leave the game**, after a confirmation, closes the room for both. The other player sees "… left the game." Ending the Tic-tac-toe interaction from the match's screen does the same.

After the room closes, either player can still open it to see how it ended, with links back to **Matches** and **Play**.

| Your turn                                                      | Their turn, in Portuguese                                              | Won                                                | Lost, in Portuguese                                        |
| -------------------------------------------------------------- | ---------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------- |
| ![Your turn](screenshots/tic-tac-toe-room-your-turn-phone.png) | ![Their turn](screenshots/tic-tac-toe-room-their-turn-pt-BR-phone.png) | ![Won](screenshots/tic-tac-toe-room-won-phone.png) | ![Lost](screenshots/tic-tac-toe-room-lost-pt-BR-phone.png) |

| Play again, in Portuguese                                      | The other player left, in Portuguese                       | Ended by a block                                                |
| -------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------- |
| ![Play again](screenshots/tic-tac-toe-rematch-pt-BR-phone.png) | ![Left](screenshots/tic-tac-toe-room-left-pt-BR-phone.png) | ![Ended](screenshots/tic-tac-toe-room-ended-by-block-phone.png) |

### When something ends it

A block, removing the match, a suspension of either player, or deleting an account closes the room at once, which ends the game for both. The other player sees "The game ended early. The room has closed.", **without saying why**, as everywhere else in the app.

### Refreshing and reconnecting

The game lives in the database, so reloading, closing the app or changing device brings back the board exactly as it was. Moves arrive as they're made; if the live connection drops, the app reads the game every 5 seconds until it's back ([live updates](realtime-integration.md)). Back online, the game is read again at once. A move pressed while offline can't reach the server: the player is told so, the square is empty again, and the move can be made again. Reloading and going offline were both checked in Chrome with two synthetic players ([results](realtime-integration.md#tested)); the offline screen is [here](screenshots/tic-tac-toe-offline-pt-BR-phone.png).

## Kept apart from the card game

Rooms say which game they're for. A Tic-tac-toe room only ever has Tic-tac-toe games, and a card room only card games: the database refuses anything else, whoever asks. Invitation links open card rooms, as before. Telling them apart is easy: Tic-tac-toe rooms show the board, and the list of rooms on Play names the game, with its own icon.

Tic-tac-toe can't be started from an invitation link: only between matches, as the brief's flow described. Adding it to links later would be a small change to `accept_invitation`.

## Accessibility

- The board is a group of nine buttons, each named for screen readers, for example "Row 1, column 2: X", or "empty".
- **The keyboard:** Tab reaches the board, the arrow keys move between squares, wrapping round, and Enter or Space plays. Squares that can't be played say so, and focus stays visible.
- The turn, the result and the waiting are announced as they change.
- Squares are at least 44 pixels, larger on tablets and desktops, and the board fits a 320-pixel phone.
- The marks and the winning line animate only if the device allows motion.

Axe found nothing on the settings, a game against the computer, or a room. The keyboard was tested in Chrome; a screen reader hasn't been listened to.

| Tablet, against the computer                           | Desktop, with a match                                |
| ------------------------------------------------------ | ---------------------------------------------------- |
| ![Tablet](screenshots/tic-tac-toe-computer-tablet.png) | ![Desktop](screenshots/tic-tac-toe-room-desktop.png) |
