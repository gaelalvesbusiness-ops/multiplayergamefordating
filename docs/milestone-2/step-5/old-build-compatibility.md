# Older builds on the Step 5 database

Before Step 5's three migrations go on the live project, this checks that the builds already out there keep working once the migrations are applied. The builds were tried against the separate test project, `multifulgame-test`, on 15 December 2026, in Chrome, with made-up players. The test project has all 27 migrations, and every switch was off, as on the live project.

During this check, the live project wasn't touched, nothing was deployed, and no AI provider was called or set up. The migrations went on the live project afterwards, the same day ([the results](testing-report.md#on-the-live-project)).

**The result:** every build passed every check. The only refusals were the ones the runs asked for. So the three migrations can be applied to the live project without deploying the new build first ([below](#so-can-the-migrations-go-on-the-live-project-first)).

## Which build is in production

**No web build is online.** The [deployment guide](../../deployment.md) says the app hasn't been deployed, and on 13 December you decided to wait with any deployment until the remaining milestones are done. Hosting accounts can't be seen from here. If a build was put online some other way, it isn't covered here; it can be checked the same way.

**The only builds that have left development are three Android builds, all from Milestone 1.** All three talk to the live database. Their web app is Portuguese only, with no languages, discovery, matches, interactions or games beyond the card game.

| Build             | Made        | Its web app                                         | Where it went                                                                                                    |
| ----------------- | ----------- | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `app-debug.apk`   | 11 December | `index-DBOrXkw8.js`                                 | Sent to the client's phone in Brazil, where Play Protect blocked it                                              |
| `app-release.apk` | 13 December | `index-DkCDtmbL.js`                                 | Not known to be installed anywhere. Brazil blocks apps from unregistered developers, as it blocked the debug one |
| `app-release.aab` | 13 December | The same files, byte for byte, as `app-release.apk` | Not uploaded to any store                                                                                        |

**Git can't rebuild them.** The repository's first commit, `377ecd8` (14 December), came after them and already contains Steps 2 and 3. So instead of a rebuild, the exact files were taken out of each Android build. In a copy, only two things were changed: the database's address and its publishable key, swapped for the test project's. A comparison confirmed that nothing else differs. The originals weren't changed.

**The Step 4 build was tried as well:** commit `89bfc71`, the last one before Step 5, which matches the live database today. It's what a Step 4 build would do, whether run on a computer or deployed one day. It was built in a separate Git worktree, so the working folder never changed. The worktree was removed afterwards.

## How it was tested

- **The test project only.** The browser was only allowed to reach the test project. Any request to another Supabase project, the live one included, would have been blocked and counted: there were none.
- **The switches as on the live project:** all four off, for both Milestone 1 builds and the first Step 4 run.
  - For the Step 4 build's interaction screens, discovery had to be on. On the test project only, the Step 4 guide's test-only block switched it on and gave three made-up players made-up age checks.
  - Step 5's three switches stayed off throughout. Discovery was switched off again afterwards, with the guide's own SQL.
- **Made-up players.** They registered through each build's own sign-up page, or through the Step 4 app's own calls for the interaction run. Afterwards, each was deleted through the build's own account deletion, or the same call.
- **Chrome on this computer,** at phone size, not a phone.

## Results

| Check                                                                                               | Milestone 1 release build (APK and AAB) | Milestone 1 debug build (APK) | Step 4 build (`89bfc71`) |
| --------------------------------------------------------------------------------------------------- | :-------------------------------------: | :---------------------------: | :----------------------: |
| Every call the build makes, against the database's own catalogue, as a signed-in player (read-only) |                  47/47                  |             47/47             |          65/65           |
| In Chrome, every switch off                                                                         |                  61/61                  |             61/61             |          43/43           |
| In Chrome, discovery on, Step 5's switches off                                                      |                    –                    |               –               |          61/61           |

In all: 159 catalogue checks and 226 in Chrome, all passed, with no errors in any page. The set-up (6 checks) and putting the test project back (9) passed too.

### The catalogue check

Each build's JavaScript was searched for every database function it calls and every table and column it reads or writes. Each was then checked against the test project, as the role a signed-in player has:

- that the function exists, takes those arguments, and players may call it;
- that players may read those columns, and write `username` and `avatar_id` on their own profile, as the Milestone 1 build does directly;
- that the links the build reads through, and the row policies, are still there.

The Milestone 1 builds call 13 functions and read 5 tables; the Step 4 build calls 37 functions. All are there.

### What the Milestone 1 builds did

Both builds ran the same 61 checks:

- **Registration, profile, logging in (16):**
  - a new player registers on the old sign-up page; the date of birth and the 18+ confirmation are stored;
  - Invitations asks for a finished profile first; a username and an avatar are saved;
  - a taken username is refused, with the old app's message; the username and avatar are edited;
  - logging out; a wrong password refused; logging back in; the forgot-password page (nothing sent).
- **Invitations (13):**
  - an invitation created, then cancelled; its link then says it was cancelled;
  - another declined; a made-up link refused;
  - a third accepted, opening a card-game room; the inviter is told live, on Play;
  - each player sees the other arrive.
- **The card game (19):**
  - both start; two turns, each card seen by both at once, each turn passing;
  - a reload keeps the game;
  - "Reiniciar jogo" asks both again, then starts afresh; "Encerrar jogo" ends it for both;
  - "Fechar sala" closes it for the other player;
  - Play, Friends and Invitations show the history with no raw text.
- **Players who already have newer data (5):** two players from earlier test runs logged in with the old app.
  - Brisa has closed Tic-tac-toe rooms; Teo has rooms that came from requests in a match. Play listed their rooms without raw text.
  - A closed Tic-tac-toe room, which the old app has never heard of, showed as an ordinary closed room, without offering a card game.
- **Account deletion (7):** both players deleted their accounts from the old Profile page, and the database no longer has them. The players left over from looking around first were deleted the same way.

![The Milestone 1 build's card game, on the Step 5 database](compatibility-screenshots/milestone-1-build-card-game-pt-BR-phone.png)

### What the Step 4 build did

**Every switch off (43):**

- registration in Portuguese and English, and profiles;
- the language for the app, a country (shown), availability, and "Aparecer na descoberta" with a language. All were saved, and kept while discovery is closed, as the page says.
- Discover and Matches say discovery hasn't opened yet;
- invitations cancelled, declined and accepted;
- the card game, each player in their own language: two turns, a reload, a restart, ending it, closing the room;
- logging out and in; deleting both accounts.

**Discovery on, Step 5's switches off (61).** This is the run from the Step 4 validation, again, with three new made-up players and the corrected checks:

- a match made in Discover, with the pop-up for both;
- requests to chat, to swap gestures and to play: asked, accepted, declined with "Agora não" and withdrawn, each player told live;
- predefined messages in three languages, and switching language;
- a reload, and the connection going and coming back: a message not sent, then sent once;
- unread counts;
- a card game from a match: a room opened, a turn played, ended from the match screen, closing it for the other player;
- a request running out of time (the guide's SQL);
- a report, a suspension and its lifting, and a block (the moderators' queries);
- what the database stores;
- an account deleted, and logging out.

All of these go through `request_interaction`, the one function the Step 4 build calls that Step 5 replaces. It takes the same arguments as before.

### Requests that were refused: all asked for

| Request                                      | Answer                       | Why                                                                                                                                                                                       |
| -------------------------------------------- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logging in with a wrong password             | 400                          | The run tried a wrong password on purpose                                                                                                                                                 |
| Saving a username someone else has           | 409                          | On purpose; the old app says "Esse nome de usuário já está em uso"                                                                                                                        |
| Logging out just after deleting the account  | 403                          | The account no longer exists, so Supabase refuses to end its session. The app clears it anyway and leaves Profile; the next page asks the player to log in                                |
| `get_my_interactions` for a suspended player | 400, `discovery_unavailable` | The run suspended that made-up player on purpose, to try the moderators' queries. A suspended player can't use interactions; Step 4 defined this, and Step 5 doesn't change that function |

No other request failed, and no page showed an error.

### Why Step 5 doesn't affect them

- **Functions:** Step 5 replaces five existing functions. The Milestone 1 builds call none of them. The Step 4 build calls one, `request_interaction`, which keeps its arguments and its answers for the kinds of request it knows; it also accepts `tic_tac_toe` now.
- **Existing tables:**
  - `game_rooms` gets a `game` column, `cards` unless said otherwise, and two checks that every existing room and every room from an invitation passes.
  - A card game can only start in a card-game room, which every such room is.
  - The list of kinds of request is widened.
  - The new triggers act only on Tic-tac-toe.
- **Old builds name the columns they read,** so a new column changes nothing in their answers.

## Seen along the way

- **Not failures of the builds or the database:**
  - In the Step 4 build, just after a player first finishes their profile, the discovery choices on the same page stay greyed out until Profile is opened again. The app reads the status again every minute anyway, and when the player comes back to it.
  - This happens on any database: Step 5 isn't involved. The current build refreshes the same way.
- **Corrected in the test scripts:**
  - labels guessed wrong;
  - the old app's confirmations sit on the page, not in a dialog;
  - Milestone 1's "Reiniciar jogo" asks both players again;
  - a match pop-up covering the page;
  - a Discover search too short for the test project's 80 or so players;
  - a message counted across the whole test database instead of in its own conversation (it was stored once there; earlier runs had sent the same message);
  - a player expected to land on Play who, with discovery on, lands on Discover.
  - Each was fixed and the run repeated in full. No check was dropped or loosened.

## Not tested

- **The Android builds on a phone.** No phone is connected here, and in Brazil Play Protect blocks them. Their web app is what ran in Chrome; the Android shell around it wasn't.
- **The live project,** as instructed.
- **Step 5's switches on, with the old builds.**
  - On 14 December, the Step 4 build was shown a pending Tic-tac-toe request and closed Tic-tac-toe rooms ([the testing report](testing-report.md#the-step-4-build-on-the-step-5-database)).
  - Here, the Milestone 1 build was shown a closed Tic-tac-toe room.
  - Neither can start Tic-tac-toe, which needs the new build.
- **Email:** sign-up confirmation is off on the test project, as on the live one, and no email was sent.

## So: can the migrations go on the live project first?

**Yes.** Every build that could talk to the live database keeps working with the three Step 5 migrations applied and every switch off. That covers:

- the Milestone 1 Android builds, if anyone has one installed;
- the Step 4 build;
- the new build, tested without the migrations and with them ([the testing report](testing-report.md#without-the-step-5-migrations)).

So the new build doesn't need to be deployed first.

[Applying the migrations](applying-migrations.md) still applies as written: a backup first, and the checks before and after.

---

Screenshots of this check are in [compatibility-screenshots](compatibility-screenshots/):

- the Milestone 1 build's profile, card game and a closed Tic-tac-toe room;
- the Step 4 build's discovery choices kept while it's off, its card game, a conversation and a room from a match.
