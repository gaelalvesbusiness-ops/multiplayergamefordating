# Cartas da Sedução: the card game's second deck

Cartas da Sedução is a second deck for the card game. Every card offers two options, A **ou** B. The player whose turn it is chooses one and does it, and gets points for it. Both players see the same card at the same moment. It was built on 23 and 24 December 2026, after Milestone 3's six steps, from the client's brief (TASKS 1 to 12) and a picture of a card game the client likes.

**What it is now.** It was built and tested on this computer, against a local copy of the database. Nothing was committed. Its two migrations are **on the test project since 24 December 2026** ([the record](test-project-migration-2026-12-24.md)), not on the live project. Its switch `seduction_cards` is off, and it hasn't been tried on a phone. On the test project as it is today, test.6 plays the **classic deck**, as before. See [Where it stands](#where-it-stands).

**Update, 24 December 2026:** `seduction_cards` is **on on the test project since 11:49:36 UTC**, with the owner's approval, and the deck was verified there with the test.8 web files: journeys 9, 11 and 13 ([the activation record](test-project-activation-2026-12-24.md)). Not tried on a phone. Card photos (`card_game_photos`) stay off; since 13:27 UTC the photos and the camera of Verdade ou Desafio are off too, until a supervised phone test ([photos off](test-project-activation-2026-12-24.md#then-the-photos-turned-off)). Journey 11 passed again with them off, 60 of 60.

**Added later on 24 December 2026:** when a card's chosen option asks to answer, tell, describe or explain something (93 of the 110 options), the player doing it can write the answer in the game, for playing from different places. It's optional, and turns and points are unchanged. Behind the switch `game_responses`, off, with its own migration: see [remote-answers.md](remote-answers.md#cartas-da-sedução).

**Final phase, 24 December 2026:**

- **106 of the 110 options** now take a written answer. The 17 that had none were reviewed: 13 are done with words, and 4 stay as confirmations. See the [table of the 17](remote-answers.md#the-17-card-options-that-had-no-answer-field-13-now-have-one) and `20261231120000_revise_game_answers.sql`.
- **Card photos have a switch of their own**, `card_game_photos`, off (`20261231130000_add_card_game_photos_switch.sql`). Turning the card game on no longer turns its photos on. See [Photos](#photos).
- **Animations** were checked with motion on as well as reduced: the card is dealt and turned over with motion on, and nothing moves with reduced motion (Journey H with `JOURNEY_MOTION=on`, 55 of 55; see [test-report.md](test-report.md#final-phase-24-december-2026)).
- The client's review spreadsheet of the 60 cards and 110 options is `REVISAO-CARTAS-DA-SEDUCAO.xlsx` in the test.8 delivery folder.

## Contents

- [An original game](#an-original-game)
- [How a game goes](#how-a-game-goes)
- [The levels and the points](#the-levels-and-the-points)
- [The special cards](#the-special-cards)
- [The 60 cards](#the-60-cards)
- [Who sees which cards](#who-sees-which-cards)
- [Photos](#photos)
- [The screens](#the-screens)
- [Screenshots](#screenshots)
- [Database](#database)
- [Keeping both players in step](#keeping-both-players-in-step)
- [Feature controls](#feature-controls)
- [The Android and iOS apps](#the-android-and-ios-apps)
- [Tests](#tests)
- [Adding cards](#adding-cards)
- [Where it stands](#where-it-stands)

## An original game

The brief asked for the reference game as a model, not a copy. Kept from it, as ideas that anyone can use: red and black cards, two options with "OU" between them, points, flames for the level, and special cards. Not taken from it: the name, the logo, the artwork, the layout of its cards, and every one of its texts. The 110 options, the five special cards and their names were written for this app, in Brazilian Portuguese, English and Spanish.

The look is the app's own, from Step 1: ruby, burgundy and black, white text, and a little gold for the frame, the score and the current player. Nothing floats, beats or loops, and there are no hearts.

## How a game goes

1. **Getting ready.** In a card-game room, each player chooses the deck, **Clássico** (the classic deck) or **Cartas da Sedução**, and, for Cartas da Sedução, the highest level they want to reach. Neither sees the other's level, only the one the game will use: the lower of the two. If one player chooses the other deck, the other player's "Ready" is taken back, so nobody plays a deck they didn't choose.
2. **The deal.** When both are ready, the database deals 16 standard cards at or below the game's level, with 3 special cards placed before some of them. Cards the two have played before come last. The order is kept where neither player can read it.
3. **A turn.** The player whose turn it is taps **Tirar uma carta**. Both see the same card turn over. The player chooses **A** or **B**; both see the choice at once. The player does it, then taps **Feito**, and the points go on the scoreboard on both screens. The player who does the card can tap **Pular** instead, or the player choosing, before they choose (both, after Desafio em dupla): no points, and nothing counts against anyone.
4. **The next turn** goes to the other player. The invitation's sender plays first.
5. **The end.** The game ends when the deck runs out, or when either player ends it. Both see the result: the scores, who won or a tie, how many cards were done and skipped, and the history of every turn. **Jogar de novo** deals a new game with the same deck and each player's last level; the other player only has to tap Ready.

There's no free text: the players talk out loud, or in the room's other games. Every option is something to answer or do there and then.

**Lowering the level.** Either player can lower the level at any time, alone and at once, from the side of the table. Cards above it leave the deck. A card on screen above it goes too, with no points, and the same player keeps the turn. Going up takes a new game, which both choose for again.

## The levels and the points

| Level         | Flames | Points | What it is                                                | Who can play it                                   |
| ------------- | ------ | ------ | --------------------------------------------------------- | ------------------------------------------------- |
| 1. Leve       | 1      | +1     | Romance and getting to know each other                    | Anyone who can play the card game                 |
| 2. Flertante  | 2      | +2     | Flirting and charm                                        | Anyone who can play the card game                 |
| 3. Provocante | 3      | +3     | Provocative and suggestive, **never explicit or graphic** | Only when **both** players can enter the 18+ area |

- **Points come only from a completed option**: the option's level, doubled after Carta coringa. Nothing is given for a photo, and nothing is taken away for skipping.
- **The database keeps the score**, not the app. A second tap, a retry, or both phones at once count once.
- **Both choose the maximum.** Level 3 is locked, with a note, for a player who can't enter the 18+ area. If either player stops being able to (an age check that expires, for example), the game drops to level 2 at its next move.

## The special cards

Five cards, black with a gold name. One comes just before a standard card and changes how it's played:

| Card                    | What it does                                                             |
| ----------------------- | ------------------------------------------------------------------------ |
| **Troca de vez**        | The other player chooses the option, and does it                         |
| **Escolha do parceiro** | The other player chooses the option; the player whose turn it is does it |
| **Pergunta surpresa**   | The option is chosen at random by the server                             |
| **Carta coringa**       | The card is worth double                                                 |
| **Desafio em dupla**    | Both players do it, and both get the points                              |

Three of the five come in each game, in a random order.

## The 60 cards

Totals, as the tests count them (`tests/seductionCardsContent.test.ts`):

| Category             | Cards  | Options at +1 | at +2  | at +3  | With a photo | Classification            |
| -------------------- | ------ | ------------- | ------ | ------ | ------------ | ------------------------- |
| Romance              | 15     | 26            | 4      | 0      | 3            | general                   |
| Flirt                | 15     | 7             | 23     | 0      | 3            | general                   |
| Provocative          | 15     | 1             | 7      | 22     | 0            | restricted (all 15)       |
| Couples (Modo Casal) | 10     | 4             | 13     | 3      | 2            | 7 general, 3 restricted   |
| Special              | 5      | none          | none   | none   | none         | general                   |
| **Total**            | **60** | **38**        | **47** | **25** | **8**        | 42 general, 18 restricted |

- **110 options**: 66 questions and 44 challenges. Each card's two options differ; its level is its higher option's.
- **Every text in three languages.** The tests check that none is missing or empty, and that the English and Spanish have no Portuguese in them. In English and Spanish the game is called **Seduction Cards** and **Cartas de Seducción**.
- **Stable ids**, such as `flirt.wink` or `special.wild_card`. Players and the database exchange only ids, so two players with different languages play the same card, each in their own. An id is never changed or reused.
- **How many can be dealt.** At level 1: 11 cards (11 with or without Modo Casal). At level 2: 37 in Modo Casal, 30 without. At level 3: 55 in Modo Casal, 45 without. A game deals 16, or all of them if there are fewer.

The texts are in `src/content/seductionCards/cards/`, one file per category, and the levels' and categories' names in `levels.ts`.

## Who sees which cards

Every card has one of three classifications, kept in both the app and the database:

- **general**: levels 1 and 2. Anyone who can play the card game.
- **restricted**: a level 3 option, mature and never explicit. Dealt only in a level 3 game, so only to two players who can both enter the 18+ area. These cards are in the Android and iOS apps, as Verdade ou Desafio's levels 3 and 4 are.
- **web_only**: reserved for content reviewed for the website only, if the owner ever decides to have some. **There is none.** Its pack, `packs/webOnly.ts`, is empty; every native build replaces it with an empty stand-in (`packs/leftOut.ts`); and the database deals such cards only to two players whose apps both say they can show them, which no app says today.

**Couples cards** are dealt only to two players who are in Modo Casal together.

Nothing is hidden from app reviewers. A card is shown or not by these rules alone, the same for everyone, and the store apps contain no content that a switch could turn on later. Explicit content, 3D and the separate adult website are not part of this work.

## Photos

Eight cards offer an optional **view-once photo** of something ordinary: a place, an object, a funny face, never anyone else and never intimate. They use the same tables, rules, consent notice and private camera as Verdade ou Desafio's photos ([view-once-photos.md](view-once-photos.md)):

- both players are verified adults, and both agree, for this game, after reading the notice;
- while such a card is on screen and an option is chosen, the player who does it may tap **Mandar uma foto**, take one with the app's camera (or choose one) and send it; the other player can open it **once**;
- **one photo a turn**, which earns **no points** and never ends the turn: the card is played the same with it or without it;
- declining, taking back, reporting, withdrawing consent and blocking work as in Verdade ou Desafio. Waiting photos are removed when the game ends early or the room closes.

The photos are read with the game, in the same request, so they cost nothing extra.

**Photos in the card game need three switches** (since the final phase): `seduction_cards`, `view_once_photos` and `card_game_photos`, and the camera needs `private_camera` as well. Before `card_game_photos` (migration `20261231130000_add_card_game_photos_switch.sql`, off), they needed only the first two. On the test project `view_once_photos` and `private_camera` have been on since 23 December, at the owner's request, so turning `seduction_cards` on there would have turned on card photos too. Now card photos stay off until `card_game_photos` is turned on, a separate decision. See [the deployment plan](final-test-deployment-plan.md#10-keeping-the-sensitive-features-apart).

## The screens

All in `src/components/seductionCards/`, apart from the room's first screen:

- **Getting ready** (`cardGame/GettingReady.tsx`, with `DeckChoice.tsx`): the two decks, the three levels with their flames, and "How to play" for the chosen deck. Cartas da Sedução is offered only when its switch is on and the database has it; otherwise the screen is the classic one, as before.
- **The table** (`SeductionTable.tsx`):
  - the deck, with the cards left;
  - the card: dealt with a short slide, then turned over in 3D, then shown large; at its top, the category, and a ×2 badge after Carta coringa; options A and B, each with its kind (question or challenge), flames and points, and "OU" between them;
  - the chosen option turns ivory and grows slightly; the other dims;
  - the special card, when there is one, above the card;
  - a line saying what happens now: "Sua vez: tire uma carta", "Ana escolhe para você", and so on;
  - the scoreboard: both avatars and names, a gold ring and a "Vez" badge on the player whose turn it is, and the scores, which change on both screens at once;
  - the result of the last turn: "+2 pontos para você", "Pulada";
  - the level, and **Baixar o nível**;
  - the photo button, the game's photos, and the consent card.
- **The result** (`SeductionResults.tsx`): both scores, the verdict, cards done and skipped, **Jogar de novo**, and the history.

**Motion.** The deal, the turn-over and the score's small pop are the only movement. With the phone or computer set to reduce motion, none of them plays and the card is simply shown: the app's own rule since Step 1. The owner's VM has Windows animations turned off, so Chrome there shows no motion at all; that is expected.

**Mobile first.** On a phone, the scoreboard and the level come first, then the card; on a wider screen they move to a column beside it. The screenshots, at 390 × 844, 662 × 1000 and 1280 × 900, were looked at by eye: no text is cut. Unlike Step 6's screen review, no automatic check for content past the screen's sides was run on these screens.

## Screenshots

In [`screenshots/card-game/`](screenshots/card-game/), in Brazilian Portuguese, two made-up players, Ana and Bruno, taken from the production build against the local database:

| File                                                 | Shows                                       |
| ---------------------------------------------------- | ------------------------------------------- |
| `01-deck-and-level-phone.png`, `-desktop.png`        | Choosing the deck and the level             |
| `02-table-before-draw-phone.png`, `-mid`, `-desktop` | The table before the first card             |
| `03-card-to-choose-phone.png`, `-mid`, `-desktop`    | A card, options A and B                     |
| `04-partner-waits-for-choice-phone.png`              | The other player, waiting for the choice    |
| `05-partner-sees-choice-phone.png`                   | The other player, seeing it                 |
| `06-chosen-done-phone.png`, `-desktop.png`           | The chosen option, and Done                 |
| `07-next-turn-points-phone.png`                      | The next turn, the points on the scoreboard |
| `08-special-and-photo-offer-phone.png`, `-desktop`   | Carta coringa, and the photo offer          |
| `09-partner-choice-phone.png`                        | Escolha do parceiro                         |
| `10-lower-level-phone.png`                           | Lowering the level                          |
| `11-results-phone.png`, `-phone-full`, `-desktop`    | The result and the history                  |

## Database

Two new migrations, after the 42 that the test project has. No existing migration was changed.

| Migration                                    | What it adds                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `20261229120000_add_seduction_cards.sql`     | The switch `seduction_cards` (off). `public.seduction_cards`: the 60 ids with their levels, photos and classification, no text. `private.seduction_card_settings` (16 cards and 3 specials a game). Columns on `public.game_sessions` for the deck, the level and the turn. `private.seduction_card_decks`: each game's hidden order. `public.card_game_turns`: the history. The functions below |
| `20261229130000_add_photos_to_card_game.sql` | `card_session_id` on the photo and consent tables, so a photo or an agreement belongs to a Verdade ou Desafio game or to a card game, never both. The photo functions below. `seduction_card_photos` and `seduction_card_camera` in `get_feature_availability()`. Clean-up when a game ends early                                                                                                |

**What players can call**, each checking the switch, who is asking and what the game is up to:

- `get_card_game(room_id)`: everything the room shows in one request, the classic deck's card too, and the photos;
- `set_card_game_ready(...)`: the deck, the level and Ready;
- `draw_seduction_card`, `choose_card_option`, `resolve_card_turn` (`done` or `skipped`), `lower_card_game_level`, `get_card_game_turns`;
- `set_card_game_photos`, `send_card_game_photo`, `open_card_game_photo`, `close_card_game_photo`, `report_card_game_photo`.

**Changed, keeping what they did:** `private.mark_ready()` (now the classic case of the new one), `restart_game()` (keeps the deck), `draw_card()` and `complete_turn()` (classic deck only), the two photo clean-ups, and `get_feature_availability()`. Older apps keep working: their `set_ready()` always means the classic deck.

**Security.**

- Row-level security on every new table. Players have no rights on any of them: everything goes through the functions. The hidden order is in the `private` schema, which the API doesn't serve.
- Every function has a fixed, empty `search_path`; none can be called by a logged-out visitor.
- Requests use the limits that exist: the game moves' limit for every move, and the `conversation` allowance (120 a minute, 5,000 a day, shared with Entre Nós and Verdade ou Desafio) for reading.
- Blocking, suspension, a ban or a deleted account close the room, and the game with it, as before.
- How to undo each migration is written at its top.

## Keeping both players in step

The database holds the only copy of the game that counts. Every move goes through a function that locks the room and then the game, checks the turn's number the app sends, and changes the game once. A live update on the room's channel then tells both apps to read the game again, with one request. So:

- **Two taps, a retry, both phones at once:** the first counts; the rest are answered "already done" and change nothing.
- **A lost connection:** on reconnecting, the app reads the game and shows where it is. Without live updates, it checks every few seconds, as the room did before.
- **A block or a deleted account** closes the room for both.

The test.4 request savings are kept: the room reads one function instead of several tables, and nothing else was made to check more often. In journey H's minute of fast automated play, the two players made 96 and 105 requests in all, 41 and 34 of them reading the game.

On a database without these migrations (the test project today), the app asks for `get_card_game` once, gets "not found", and from then on reads the room as before, with the classic deck only. That one "not found" per page load is expected.

## Feature controls

| Control                 | Where                                                                                   | As delivered                                                                     | With it off                                                                                                                                                                                                                       |
| ----------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `seduction_cards`       | Database switch                                                                         | **Off** after its migration; on on the test project since 24 Dec 2026, 11:49 UTC | The deck isn't offered. Choosing it, drawing, choosing an option and resolving a card are refused (`seduction_cards_unavailable`), before anything is looked up. A game already being played can still be read, lowered and ended |
| `seduction_card_photos` | Availability: `seduction_cards` + `view_once_photos` + `card_game_photos` (final phase) | Off                                                                              | No consent card, no photo button; the photo functions refuse                                                                                                                                                                      |
| `seduction_card_camera` | Availability: the above + `private_camera`                                              | Off                                                                              | The photo button offers only choosing a photo                                                                                                                                                                                     |
| Level 3                 | The 18+ area, for both players                                                          | As each player's account                                                         | Level 3 locked                                                                                                                                                                                                                    |
| Couples cards           | Modo Casal together                                                                     | As each pair                                                                     | Not dealt                                                                                                                                                                                                                         |
| Web-only cards          | The app's build, and the database                                                       | **None exist**                                                                   | Not dealt; not in native builds                                                                                                                                                                                                   |

The classic deck needs no switch, as before.

## The Android and iOS apps

- **The store apps** (`native` mode) have the deck and its 60 cards, and no photos or camera, as before: `src/lib/nativeBuild.ts` replaces the photo screens with stand-ins that show nothing. The photo suggestions' text is still inside, as part of the cards, but never shown. The web-only pack is replaced with an empty one.
- **The test apps, from 1.0-test.6** (`native-test` mode), have the deck, the photos **and the camera**, in the standard TEST app itself. No separate CAMERA TEST app is needed any more. They talk to the test project only. See [the test.6 kit](test-report.md#the-android-test-package-10-test6).
- **iOS:** not built.

## Tests

- **Unit and database tests**, on PGlite with all 44 migrations:
  - `tests/seductionCards.test.ts` (17): the deal, the levels, the turns, the specials, the points, lowering, finishing, restarting, the switch (also turned off during a game) and every refusal;
  - `tests/seductionCardPhotos.test.ts` (10): consent, one photo a turn, no points, opening once, reports, blocks and clean-ups;
  - `tests/seductionCardsContent.test.ts` (9): the 60 cards, three languages, ids, levels and classifications, and the app and the database agreeing.
- **Journey H**, two players in Chrome, the production build, on a real PostgreSQL 17 with all 44 migrations: **54 of 54**. **Races**, two connections at the same moment: **11 of 11**. The classic deck: **31 of 31** in three set-ups, including test.4's app on the new database and the new app on the test project's 42 migrations. Details: [test-report.md](test-report.md#the-seduction-deck-and-test6-24-december-2026).

## Adding cards

1. Write the card in `src/content/seductionCards/cards/<category>.ts`: a new id, two options with their level and kind, the three languages, and an optional photo suggestion.
2. Add its row to `public.seduction_cards` in a **new** migration. The content test fails until the two agree.
3. Content for the website only goes in `packs/webOnly.ts`, with `classification: 'web_only'`, once the owner has decided on such content, and never reaches the native apps.
4. To retire a card, set it inactive in the database. Never delete or reuse an id.

## Where it stands

- **Built and verified on this computer:** everything above, with Chrome's made-up camera for the photos.
- **Not done:** the two migrations on the test project; any test on a phone; any iOS build; anything on the live project.
- **To try it on the test project**, with the owner's approval each time:
  1. a backup, then the two migrations, with the usual checks;
  2. the decision about photos: turning `seduction_cards` on there also turns on photos in the card game, because `view_once_photos` is on;
  3. turning `seduction_cards` on;
  4. installing test.6 on two phones.
- **For real players:** the same on the live project, after everything that comes before it there; the client's review of the 110 options; and, for photos, image moderation and the lawyer, as in [view-once-photos.md](view-once-photos.md#what-it-needs-before-it-can-be-used).
