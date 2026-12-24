# Test project: activation and integration testing, 24 December 2026

The record of the activation brief of 24 December 2026, phases 1 to 4, on the **test project only** (`ciagvzclbkjyucjjtzco`, "multifulgame-test", us-east-2). Every time is UTC, from the operations log (`C:\Users\root\Documents\multifulgame-test-ops\log\ops.log`). The live project (`vtlxjkrtalbkkmfvoidy`) was not contacted. No migration was applied, no age check was renewed, no password changed, no account deleted, nothing committed, deployed or sent.

Before this: [test-project-migration-2026-12-24.md](test-project-migration-2026-12-24.md) (migrations 43 to 48 at 11:04 UTC).

## Contents

- [Phase 1: the state before](#phase-1-the-state-before)
- [Phase 2: seduction_cards](#phase-2-seduction_cards)
- [Phase 3: game_responses](#phase-3-game_responses)
- [Phase 4: integration journeys](#phase-4-integration-journeys)
- [Measurements](#measurements)
- [Problems found](#problems-found)
- [What was written to the test project](#what-was-written-to-the-test-project)
- [The state after](#the-state-after)
- [Then: the photos turned off](#then-the-photos-turned-off)

## Phase 1: the state before

Read-only, from 11:46 UTC:

| Check             | Result                                                                                                                            |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| The target        | `{"ref":"ciagvzclbkjyucjjtzco","name":"multifulgame-test","region":"us-east-2","status":"ACTIVE_HEALTHY"}`                        |
| Migrations        | 48 on the project, 48 in the folder, all 48 recorded with the same SQL; the last `20261231140000`. None pending                   |
| Backups           | `test-2026-12-24-before-43-48` and `test-2026-12-24-after-43-48`: each `SHA256SUMS.txt` 9 of 9; each restore check "RESULT: PASS" |
| Switches          | As in the migration record: 10 on, 5 off, the same update times                                                                   |
| The intimate pack | Off                                                                                                                               |

No discrepancy, so the phase went on.

## Phase 2: seduction_cards

**Turned on at 11:49:36 UTC** (`sql/enable-seduction-cards-2026-12-24.sql`: it refuses to run unless every account is `@example.com`, changes one switch, and checks that 11 are on). Nothing else changed.

**The catalogue on the test project** (read-only, `out/seduction-catalogue-2026-12-24.txt`):

- 60 cards, all active: 55 standard, 5 special; 110 options.
- By category: romance 15, flirt 15, provocative 15, couples 10, special 5.
- 42 general, 18 restricted; every restricted card is a level-3 card and the reverse (0 mismatches).
- Options by level: 38, 47 and 25. 8 options offer a photo. Nothing for the website only.
- Cards a game can deal: level 1, 11; level 2, 30 (37 with couples cards); level 3, 45 (55 with couples cards).

**Journey 9** (Ben_Test in Portuguese, Carla_Prueba in English, their match), **131 of 133**:

- The classic deck: 2 cards, each seen live by the other, then End game and Play again.
- Cartas da Sedução at Provocative: the server's own deal (16 cards and 3 specials, nothing above level 3, restricted cards in, no couples card, `couples_cards` false).
- 13 turns played and checked against the database: the same card on both screens, live; only the chooser can choose; Done gives the right points, a double tap counts once; Troca de vez and Carta coringa (×2) applied; 2 skips with no points and "nobody loses"; Carla lowered the level to 2 and nothing above it stayed in the deck, seen live by Ben.
- No photo offer, no photo agreement, no answer field (as expected before Phase 3).
- The results on both; the turn history adds up to the score (13–9).
- **The 2 failures were the script's:** it read the scoreboard after the results screen had replaced it, and it expected 3 specials when lowering the level had removed one, by design.

**Davi_Basico's eligibility** (journey 11): Provocative locked with the reason in Spanish; asking for level 3 through the API is refused (`level_unavailable`); the game plays at level 2 with no restricted card.

**Phase 2 passed. No regression; nothing reverted.**

## Phase 3: game_responses

**Turned on at 12:00:01 UTC** (`sql/enable-game-responses-2026-12-24.sql`: it requires `seduction_cards` on, changes one switch, and checks that 12 are on).

**Journey 10** (Verdade ou Desafio with answers, Ben in Portuguese and Carla in English), **75 of 76**:

- "Joguem de onde estiverem!" shown; the old out-loud sentence gone; "À distância" chosen by default.
- Levels: 3 for both, a request to go up to 4 accepted, a real level-4 spin, skipped with no penalty, lowered to 3.
- A written answer: the counter counts an emoji as one; delivered live (broadcast 258 ms, on screen 845 ms); a double tap stores one row; "Entregue".
- Only the two players: Davi gets `truth_or_dare_not_found` from the function and "permission denied" on the table; the player not on their turn gets `not_your_turn`; the same `client_id` twice stores one row.
- The five revealed together: hidden from the other (the body is null for her too) until both answered, then live (196 ms).
- 301 characters refused (on screen and `response_too_long`); 300 allowed.
- Reporting (context `response`) hides the answer; withdrawing empties it for both; skipping works.
- A multiple-choice answer; a draft that survives a reload; offline, nothing sent, then sent once about 3 s after reconnecting.
- Together, no field; "apart" by one player is enough.
- The history lists the answers; 0 requests in 15 s idle; at 6 sizes from 320 to 1366 px nothing overflows and the field stays visible with the keyboard.
- **The 1 failure was the script's:** it started the clock after the other screen had already changed (it reported "polling, on screen after 10 ms").

**Journey 11** (card answers, Ben in English and Davi in Spanish), **60 of 60**: on 8 cards with answers the doer gets the field and the other is told; `not_your_turn` for the other; answers live (210–264 ms broadcast); a double tap stores one row; skipping after answering gives no points; Done's points are exact, including Troca de vez and Carta coringa; the history lists the answers.

**Phase 3 passed. No regression; nothing reverted.**

## Phase 4: integration journeys

All against the real test project, with **the web files packaged in the signed test.8 release APK**, extracted from the APK and served on `http://localhost:4182` (identical to the kit's `web/` apart from two empty Cordova files). Each player had their own browser profile and their own Supabase session. Headless Chrome at phone sizes, **not a phone**.

| Journey | Players                                       | Checks          | What it covered (the brief's items)                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------- | --------------------------------------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 9       | Ben (pt-BR), Carla (en)                       | 131/133         | 15 classic cards; 16 Cartas da Sedução; 12 levels                                                                                                                                                                                                                                                                                                                                                                                            |
| 10      | Ben (pt-BR), Carla (en), Davi                 | 75/76           | 10 the wheel; 11 written answers; 12 levels; 18 reconnection; 20 languages                                                                                                                                                                                                                                                                                                                                                                   |
| 11      | Ben (en), Davi (es)                           | 60/60           | 16 eligibility; 17 card answers; 12 levels; 20 languages                                                                                                                                                                                                                                                                                                                                                                                     |
| 12      | A new made-up player (Eva), Davi              | 64/69 (2nd run) | 1 registration and login; 2 profile and **language switching on the account (en → pt-BR → es → en, kept after a reload)**; 3 Discover and a match; 4 the long flirt history at 6 sizes; 5 **all 10 flirts both ways, each live (20/20)**, "Invite to play"; 6 an invitation link pasted into Friends, text that isn't a link; 7 48-hour flirt and chat requests, one moved 49 hours back so it expired; preset messages; 18 offline and back |
| 12b     | The 2nd run's Eva, a new made-up player, Davi | 27/27           | 19 **reporting** (report only, and report with "also block"), **blocking** (the match ends, the shared room closes on the other's screen, she isn't told, gone from her matches and Discover, both listed in Davi's profile); 6 the inviter taken into the room live                                                                                                                                                                         |
| 13      | Ana (pt-BR, her saved language), Ben (en)     | 46/46           | 13 Modo Casal from a friendship, live; 16 **Cartas da Sedução in Modo Casal: couples cards on, in the deal, and one came up on both screens**; 8 Entre Nós from the dashboard; 9 answers delivered automatically; 18 an answer given offline and sent on reconnecting, a new browser resuming at the right question; 14 couples' challenges, the same activity on both screens in each language; undoing the link                            |

**Journey 12's first run** stopped at 40 of 41, at a wrong column name in the script's own query, after all 20 flirts had passed live. **Its second run's 5 failures:** 3 were the script's (the focus check didn't know the card game's button is also called "Invite to play"; the inviter is taken straight into the room, not shown a notice; the report form is on the page, not in a dialog), 1 followed from the last (the run stopped), and 1 is a real observation (below). The script is corrected; journey 12b then ran the rest, 27 of 27.

**Journey 13's earlier runs** (2/3, 45/47, 21/22) failed on the script's selectors: Ana's account is in Portuguese; the same activity is shown in two languages; after Escolha do parceiro only the partner has the Skip button. Each was corrected; the last run passed 46 of 46.

Item 1 (registration) used new made-up `@example.com` accounts only. Every made-up account got a made-up **basic** age check, never a strong one, and no existing account's check was touched.

## Measurements

From `results\<journey>\results.json` (summary: `C:\Users\root\Documents\multifulgame-test-ops\out\phase4-measurements-2026-12-24.json`). "Broadcast" is the time from the action to the Supabase Realtime message reaching the other player's socket; "on screen" is until the other screen showed it.

| Journey | Live deliveries                     | Broadcast, median (max) | On screen, median | Busiest minute per player (requests) | HTTP 429 | Unexpected 4xx |
| ------- | ----------------------------------- | ----------------------- | ----------------- | ------------------------------------ | -------- | -------------- |
| 9       | 27 by Realtime, 0 polling, 0 missed | 204 ms (660)            | see note          | 72, 67                               | 0        | 0              |
| 10      | 3 by Realtime                       | 258 ms (318)            | 845 ms            | (not saved)                          | 0        | 0              |
| 11      | 9 by Realtime                       | 231 ms (264)            | 839 ms            | 75, 58                               | 0        | 0              |
| 12      | 26 by Realtime, 1 "missed" (script) | 197 ms (630)            | 577 ms            | 100, 225 (6 reloads in a minute)     | 0        | 0              |
| 12b     | 1 by Realtime                       | 222 ms                  | 552 ms            | 95, 59                               | 0        | 0              |
| 13      | 13 by Realtime                      | 209 ms (1,014)          | 1,025 ms          | 85, 81                               | 0        | 0              |

- **Delivery:** every real live delivery came by Supabase Realtime: **102 in all, none by polling, none missed**. The two exceptions are the scripts' (journey 10's clock, journey 12's wrong expectation).
- **Requests:** median request time 164–196 ms. No 429 and no rate-limit message in any run. The heaviest minute (Davi, 225) was the journey reloading the flirt screen at six sizes in a minute.
- **Duplicates:** none. A double tap on Done counted once (journeys 9, 11); a repeated answer or `client_id` stored one row (journeys 10, 11); 20 flirts stored 20 rows of 10 kinds.
- **Missing sync:** none. Every card, choice, score, answer, flirt, match, invitation, quiz answer and couple change reached the other screen.
- **Permission failures:** only the intended ones (Davi on Ana and Carla's game; players on the tables).
- **Journey 9's "on screen" (~1.9 s)** is the script's: it read the database before starting to watch the screen. The broadcasts came in about 200 ms.
- **Drawing a card at Provocative takes about 1 s** (`draw_seduction_card` 960–1,010 ms in journey 13, other requests ~170 ms). At level 3, every draw checks both players' 18+ eligibility again (`private.fit_card_game`). It works; making it faster would need a new migration, outside this phase.

## Problems found

**In the app (none blocking):**

1. **The flirt screen on a wide two-column layout** (1366×768, a desktop browser or a landscape tablet over 1024 px): the history box runs below the window, so the newest flirt needs a page scroll. On every phone and tablet size tried (320×568 to 768×1024) the flirts stay on screen and the newest message is in view. Not fixed (it would change the APK); for a later build.
2. **Card draws at level 3 take about 1 s**, as above.

**In the scripts (all corrected):** journey 9's last-turn scoreboard and specials count; journey 10's clock and its clean-up; journey 12's column name, focus check, invitation notice and report dialog; journey 13's language, translated activity and Skip button.

**No source change was needed**, so the signed test.8 APK remains the build to test.

## What was written to the test project

Every write went through the guard, which refuses the live project, and is in the operations log:

| Time (UTC)          | Write                                                                                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| 11:49:36            | `seduction_cards` on                                                                                        |
| 12:00:01            | `game_responses` on                                                                                         |
| 12:05 to 12:08      | Journey 10: the prompt of 7 turns of its own new game (`419b5c61…`), so each kind of answer came up         |
| 12:21, 12:24, 12:32 | A made-up basic age check for each new made-up account: `eva.j6af6@`, `eva.ja3eh@`, `eva.jkb2d@example.com` |
| 12:29:15            | Journey 12: its own chat request (`f7d742da…`) moved 49 hours back                                          |

**Records the journeys made as players**, through the app and its functions: 3 made-up accounts and profiles; their matches with Davi (all ended); flirts, chat and messages; invitation links and rooms (all closed); card games, Verdade ou Desafio games and quizzes between the four test accounts (all ended or completed); 2 Modo Casal couples between Ana and Ben (both undone); 2 reports by Davi about made-up accounts (context `match`, status open, each marked "Synthetic integration test on the TEST project (journey 12b). Please ignore." in its details); 2 blocks by Davi of made-up accounts; 1 report by Carla of Ben's test answer in journey 10 (context `response`, status open). The first Eva's match with Davi was ended by Davi's own session (`journeys/close-journey-12-first-eva.mjs`: `end_interaction`, `remove_match`).

**Not touched:** the four accounts' passwords, age checks, consent records, settings and languages; the pre-existing open items (below); the live project.

## The state after

Read at the end of the phase, read-only:

- **Switches (15)**, at the end of phase 4 (for the change at 13:27 UTC, see [below](#then-the-photos-turned-off)): on (12): `adult_area`, `ai_companion`, `couple_activities`, `couples_mode`, `discovery`, `game_responses` (12:00:01), `private_camera`, `quiz`, `seduction_cards` (11:49:36), `tic_tac_toe`, `truth_or_dare`, `view_once_photos`. Off (3): `ai_provider`, `card_game_photos`, `personalized_quiz_questions`. The ten earlier "on" switches keep their update times.
- **Migrations:** 48, unchanged.
- **Left open before this phase, by someone's own testing, and left exactly as they were:** 8 accepted interactions (Ana–Carla: social, experience, conversation, game, tic-tac-toe; Ben–Carla: conversation, social; Davi–Ben: conversation), Ben and Carla's quiz (since 23 December), Ana and Carla's Verdade ou Desafio (since 00:26 on 24 December), and Carla's linked couple with an account outside the test set; and Ana and Carla's two rooms, a card game and Tic-tac-toe, opened at 00:29 and 00:30 UTC on 24 December (status `active`). **No room made in this phase is open.** (An earlier read in this phase looked only for rooms with status `open` and found none; corrected at 13:17 UTC.) Two older rooms, from 14 and 15 December, between other made-up accounts, are open too.
- **Ana's, Ben's and Carla's strong checks** give the 18+ area until 13:46:28 UTC on 24 December. Not renewed. Every journey that needed the area ran before then.

## Then: the photos turned off

The next brief ("final preparation for controlled Android client testing"), with the owner's approval, on the test project only.

| Time (UTC)       | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 13:27:04         | `view_once_photos` and `private_camera` **off** (`sql/disable-photo-switches-2026-12-24.sql` through the guard; it checked every account is `@example.com`, 12 on before and 10 after, `seduction_cards` and `game_responses` still on, and the other three still off). Snapshots before and after in `out/`                                                                                                                                                                             |
| 13:28 to 13:30   | **Journey 14, 22 of 22**, with the test.8 release APK's web files: the feature list for the four accounts (photos, camera, card photos and Minha curiosidade unavailable; the rest available); Verdade ou Desafio between Ben and Carla at level 2 with no photo agreement and no photo segment, agreeing and sending a photo refused (`photos_unavailable`), withdrawing allowed, 8 spins and none on a photo, 2 written answers live by Realtime; the game closed. No write of its own |
| 13:30:00         | The photo clean-up job ran (succeeded)                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| 13:30 to 13:32   | **Journey 11 again, 60 of 60**: Cartas da Sedução with written answers (Ben in English, Davi in Spanish), 9 live by Realtime, none missed, no "Foto opcional"                                                                                                                                                                                                                                                                                                                            |
| 13:36 and ~13:40 | Read-only: `personalized_quiz_questions` off, 10 switches on, nothing of Minha curiosidade stored; 96 of the 116 accounts have a basic check in force                                                                                                                                                                                                                                                                                                                                    |
| about 13:43      | Read-only: what's open for the journeys' accounts is exactly the pre-existing items above (8 interactions, 1 quiz, 1 Verdade ou Desafio, 1 couple, 2 rooms); 1 photo record and 2 agreements from 23 December; 0 pictures stored                                                                                                                                                                                                                                                         |

**Switches now (15):** on (10): `adult_area`, `ai_companion`, `couple_activities`, `couples_mode`, `discovery`, `game_responses` (12:00:01), `quiz`, `seduction_cards` (11:49:36), `tic_tac_toe`, `truth_or_dare`. Off (5): `ai_provider`, `card_game_photos`, `personalized_quiz_questions`, `private_camera` (13:27:04), `view_once_photos` (13:27:04).

Locally, a new database test file (`tests/photosSwitchedOff.test.ts`, 3 tests) checks the same with the switches off, plus declining, taking back, reporting and the clean-up. The procedure for turning the three photo switches on for a supervised phone test, and off after it, is in [photo-camera-device-checklist.md](photo-camera-device-checklist.md#the-supervised-phone-test); nothing of it was run. No migration, age check, password or account was changed.
