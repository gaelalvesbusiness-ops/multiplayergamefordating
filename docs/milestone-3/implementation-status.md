# Milestone 3: implementation status

Last updated 24 December 2026, at night, after the designated testers were turned on on the test project with the owner's approval ([the record](test-project-activation-testers-2026-12-24.md)). Since 21:11:22 UTC, Ana_Teste, Ben_Test and Carla_Prueba have photos, the camera and card photos, until 27 December, 21:11:22 UTC. Minha curiosidade went to nobody, because no tester's app version could be verified. Their strong age checks were renewed (the 18+ area until 25 December, 21:12:25 UTC). The features were tried on the test project with the test.9 APK's own web files: every check of the app passed. No migration was applied, and no switch was turned on for everyone. The updated client folder is `multifulgame-client-delivery-1.0-test.9-r2`, not sent. Before that, in the evening, migration 49 (designated testers) was applied to the test project with the owner's approval (19:59 UTC), with backups before and after, both restored and checked, and the permission rules tried on a restore of the backup after, 178 of 178 ([the record](test-project-migration-49-2026-12-24.md)). Nothing was granted and no switch changed. The client folder for test.9 is `multifulgame-client-delivery-1.0-test.9`, not sent; 650 unit and database tests and 12 browser tests pass. Before that, the same day, after `view_once_photos` and `private_camera` were turned **off** on the test project (13:27:04 UTC, with the owner's approval, until a supervised phone test) and checked there with them off, journeys 14 and 11 ([the record](test-project-activation-2026-12-24.md#then-the-photos-turned-off)); 629 unit and database tests and 12 browser tests pass; the client folder is now r3. Before that, the same day, after `seduction_cards` and `game_responses` were turned on on the test project (11:49 and 12:00 UTC, with the owner's approval) and verified there with the test.8 web files ([the activation record](test-project-activation-2026-12-24.md)). Before that, the same day, after migrations 43 to 48 were applied to the test project with their switches off ([the record](test-project-migration-2026-12-24.md)). Before that, the same day, after the final development phase: Minha curiosidade, the final review of answers in the game, the deployment plan and its rehearsal, the content review and the Android test package 1.0-test.8 ([final-milestone-audit.md](final-milestone-audit.md)). Before that, the same day: answers in the game, the flirt fix, the client's review package and 1.0-test.7; before that, Cartas da Sedução and 1.0-test.6. Before that: 23 December 2026, after Step 6, the last step, and after the seven migrations were applied to the test project.

Milestone 3 is being built in six steps. Each ends with tests, a report and approval before the next starts. Everything is built and checked locally: nothing is committed, pushed, deployed or applied to the test or live database until that is approved. On 23 December 2026 the owner approved applying the seven migrations to the **test** project, and turning its four ordinary switches on: done, see [The test project](#the-test-project) below. The live project has none of it.

## Checklist

- [x] **Step 1: visual redesign, flirting, 48-hour match requests.** Done locally on 22 December 2026. Not committed. The new migration is on the test project only, since 23 December 2026. See [Step 1](#step-1) below.
- [x] **Step 2: Entre Nós, a quiz for two.** Done locally on 22 December 2026. Not committed. The new migration is on the test project only, since 23 December 2026, with the quiz's switch on there. See [Step 2](#step-2) below.
- [x] **Step 3: Verdade ou Desafio, a wheel game for two.** Done locally on 22 December 2026. Not committed. The new migration is on the test project only, since 23 December 2026, with the game's switch on there. See [Step 3](#step-3) below.
- [x] **Step 4: Modo Casal, and the couples challenges framework.** Done locally on 22 December 2026. Not committed. Its two migrations are on the test project only, since 23 December 2026, with both switches on there; the restricted intimate pack is off. The full "Kama Sutra" content isn't built: only its framework and 48 original, non-graphic activities, 12 of them off. See [Step 4](#step-4) below.
- [x] **Step 5: view-once photos and the private camera.** Done locally on 23 December 2026, with the client's corrections the same day. Not committed. Both migrations are on the test project only, since 23 December 2026, with the switches **off** there too. The store apps leave photos out. Separate CAMERA TEST apps, for phones only, have them. The written brief couldn't be found, so the step was built from the client feedback assessment, and the client then approved its assumptions: see [Step 5](#step-5) and [Step 5's corrections](#step-5s-corrections) below.
- [x] **Step 6: final integration, verification and the client test package.** Done locally on 23 December 2026. Not committed. Four defects found and fixed; 508 unit and 12 browser tests pass; six end-to-end journeys pass on a local copy of the database; the Android test package 1.0-test.3 is built. See [Step 6](#step-6) below.
- [x] **The test project.** On 23 December 2026, with approval: a verified backup, the seven migrations applied, 16 of 16 checks, the four ordinary switches on, tests with two players at once against the real project, and a second backup. Not committed; nothing on live. See [The test project](#the-test-project) below.
- [x] **Client delivery preparation.** Done locally on 23 December 2026. Not committed; neither Supabase project contacted. A source backup; a procedure for the test accounts' passwords, tested locally and not run on the test project; fewer repeated reads in Entre Nós, Verdade ou Desafio and Modo Casal (requests down 35 to 55 %); 521 unit and 12 browser tests pass; the Android test package 1.0-test.4 and the client's folders are ready. See [client-delivery-preparation.md](client-delivery-preparation.md).
- [x] **test.4 on the test project.** Done on 23 December 2026, with approval, on the test project only. The four accounts' passwords were changed, and the age checks renewed for Ana, Ben and Carla. Nine journeys ran against the real backend with test.4's code: 206 of 207 checks passed, and the one failure was a wrong expectation in a script. 58 of 58 live updates arrived by Realtime. The guide was updated. See [test4-test-project-verification.md](test4-test-project-verification.md).
- [x] **First device test findings.** 23 December 2026, uncommitted. Invitation links couldn't be accepted on a second phone; fixed with a "Recebeu um link?" box. Text left in the old language under Chrome's translator; fixed by redrawing the screen. Both checked locally, and in the Android test package 1.0-test.5 (`C:\Users\root\Documents\multifulgame-test-build-1.0-test.5`) and its client folders, with the guide updated; not yet checked on the test project or a phone; nothing sent. Discover needs a test age check for new accounts: the owner's account `tutra` got a strong one on the test project, with approval. The 10 flirting gestures are as built, and the guide asks the client about them. Kama Sutra content waits for the client's decisions. At the owner's request, the CAMERA TEST APK is in the client's folder, and view-once photos and the private camera are **on on the test project** (16:21 UTC, to stay on), tested there 21/21 with a made-up camera; the live project and the store builds are unchanged. See [first-device-test-findings.md](first-device-test-findings.md).
- [x] **Cartas da Sedução, the camera in the TEST app, and 1.0-test.6.** Done locally on 24 December 2026, from the client's brief (TASKS 1 to 12). Not committed. A second deck for the card game, with two options a card, points, levels and special cards; view-once photos on eight of its cards; the camera in the standard TEST app, with no CAMERA TEST app needed. Two new migrations, **on no remote project** then (on the test project since 24 December 2026); the switch `seduction_cards` off. 571 unit and 12 browser tests pass; journey H 54 of 54 and 11 of 11 races on a local copy of the database. The Android test package 1.0-test.6 is built, for the developer only, not sent. Not tried on a phone or on the test project. See [Cartas da Sedução and test.6](#cartas-da-sedução-and-test6) below and [card-game.md](card-game.md).
- [x] **Answers in the game, the flirt fix, the review package and 1.0-test.7.** Done locally on 24 December 2026, from the client's brief (TASKS 1 to 12). Not committed. Verdade ou Desafio and Cartas da Sedução can now be played from different places: each round has an answer field, not a chat. All 116 prompts are classified, and 34 have a new text for a distance, for the client to approve. The flirts couldn't be reached on a phone; reproduced and fixed. The review package is in `C:\Users\root\Documents\multifulgame-revisao-roleta\`. One new migration, **on no remote project** then (on the test project since 24 December 2026); the switch `game_responses` off. 602 unit and 12 browser tests pass. See [Answers in the game and test.7](#answers-in-the-game-and-test7) below.
- [x] **The final development phase and 1.0-test.8.** Done locally on 24 December 2026, from the client's brief of 14 phases. Not committed. Minha curiosidade, questions players write for Entre Nós; the final review of answers in the game (5 prompts reveal together, 106 card options take an answer); card photos under a switch of their own; the earlier corrections checked again; the deployment plan, rehearsed on a copy of the test project's history; the content review spreadsheets; 1.0-test.8 and the client's folder, **not sent**. Three new migrations, **on the test project since 24 December 2026** with the other three, not on the live project; four switches off. 626 unit and 12 browser tests pass. See [The final phase](#the-final-phase-and-test8) below and the [audit](final-milestone-audit.md).
- [x] **Migrations 43 to 48 on the test project.** Applied on 24 December 2026 at 11:04 UTC, with the owner's approval of the plan's parts 5 to 8. A verified backup before and after (both restore checks passed); the checklist 17 of 17; the 11 earlier switches unchanged, the four new ones off. No account or age check changed; the live project not contacted. See [the record](test-project-migration-2026-12-24.md).

## Rules for every step

- Keep everything that works today, and all uncommitted work.
- Reuse the existing architecture. Never edit a migration that exists; add a new one.
- Keep row-level security and the database's own checks. Never weaken security or a test.
- Keep Brazilian Portuguese, English and Spanish complete, and every screen mobile-first.
- No paid services. No credentials in the code or the documents.
- Nothing on the remote databases or in production, and no deploy, commit or push, without approval.
- Real features, not placeholders. A sensitive new feature gets a switch that is off by default.

## Designated testers and test.9

On 24 December 2026, later the same day, from the brief to give the client's chosen testers every eligible feature without exposing other accounts. Built and checked on this computer only. Nothing was committed, pushed, deployed, published or sent. Neither Supabase project was contacted, no switch changed, and no age check renewed.

- **Designated testers** (Task 2): migration `20261231150000_add_designated_testers.sql`, the 49th, **on the test project since 24 December, 19:59 UTC**, with nothing granted at first ([the record](test-project-migration-49-2026-12-24.md)). Since 21:11:22 UTC, photos, the camera and card photos are granted to Ana_Teste, Ben_Test and Carla_Prueba until 27 December, 21:11:22 UTC, and Minha curiosidade to nobody ([the activation](test-project-activation-testers-2026-12-24.md)). The four switches that are off for everyone (`view_once_photos`, `private_camera`, `card_game_photos`, `personalized_quiz_questions`) can be on for chosen accounts, with expiry and immediate revocation; shared features need both players; nothing else that keeps players safe changes ([designated-testers.md](designated-testers.md)). In `multifulgame-test-ops\sql`: `PREPARED-designated-testers-on.sql` (run once on the test project, as a dated copy), `-off.sql` (not run) and `designated-testers-state.sql` ([the procedure](designated-testers.md#turning-it-on-for-the-testers)).
- **The audit** (Task 1): [feature-availability-audit.md](feature-availability-audit.md).
- **Minha curiosidade for compatible testers** (Task 3): grants need the app version the tester confirmed (8 or more); test.9 offers "Pular pergunta" only where it works (`can_skip_quiz_questions`) ([the procedure](personalized-questions-activation-procedure.md)).
- **Photos and the camera** (Task 4): the same route; the supervised phone test unchanged ([checklist](photo-camera-device-checklist.md)).
- **Age checks** (Task 5): [age-verification-review.md](age-verification-review.md); the renewal for Ana_Teste, Ben_Test and Carla_Prueba run on the test project at 21:12:25 UTC on 24 December, valid until 21:12:25 UTC on 25 December.
- **The couples catalogue** (Task 6): difficulty on every activity (a draft), intensity and difficulty shown on the activity card, picture support for approved pictures only. No picture or Kama Sutra content exists ([couples-activity-catalogue.md](couples-activity-catalogue.md)).
- **Avatars** (Task 7): one layer for every screen; the classic avatars stay until the client approves a style and its 12 files exist ([avatar-style-integration.md](avatar-style-integration.md)).
- **UX** (Task 8): the flirt history now fits the window on laptops.
- **Tests and test.9** (Task 9): [test-report.md](test-report.md#designated-testers-and-test9-24-december-2026); `C:\Users\root\Documents\multifulgame-test-build-1.0-test.9\`, not sent.
- **The acceptance matrix and iOS** (Task 10): [requirements-acceptance-matrix.md](requirements-acceptance-matrix.md).

**Still to do:** each with approval, the grants, the age-check renewal, sending test.9, test.9 or test.8 on phones; the client's content, pictures and decisions ([visual-assets-specification.md](visual-assets-specification.md)).

## The final phase and test.8

On 24 December 2026, from the client's brief of 14 phases. Built and checked on this computer only. Nothing was committed, pushed, deployed, published or sent. Neither Supabase project was changed, and no switch was changed on either. The test project was only read, with the owner's authorization: its switches and migration history.

- **Minha curiosidade** (phase 3): a player writes a question with 3 or 4 options for a partner, 2 a day; one comes up in their next Entre Nós quiz, at a random place, the same for both, looking like the others. Skipping and reporting any question. Migration `20261231140000_add_personalized_quiz_questions.sql`, switch `personalized_quiz_questions` (off). [personalized-quiz-questions.md](personalized-quiz-questions.md).
- **The earlier corrections, checked again** (phase 4): flirting with the Ana_Teste scenario; answers at a distance, now with 5 prompts revealing together (`20261231120000_revise_game_answers.sql`); 13 more card options with an answer, 106 of 110; the card game's motion with reduced motion off; the three languages and invitation links.
- **Card photos** (phase 5): a switch of their own, `card_game_photos` (`20261231130000_add_card_game_photos_switch.sql`, off), so turning on the card game doesn't turn its photos on.
- **Avatars** (phase 6): the preview page stays for the developer only; the 12 concept images couldn't be made here (no image tool), so the avatar question still waits ([avatar-preview.md](../avatars/avatar-preview.md)).
- **Modo Casal and Kama Sutra** (phase 7): Modo Casal checked again (journey D); the illustrated Kama Sutra content is **not built** and stays pending, not postponed.
- **The content review** (phase 8): the wheel's package again, for test.8, and two new spreadsheets, `REVISAO-CARTAS-DA-SEDUCAO.xlsx` and `REVISAO-QUIZ-ENTRE-NOS.xlsx`, checked against the app's files.
- **The deployment plan** (phase 9): [final-test-deployment-plan.md](final-test-deployment-plan.md), 13 parts, rehearsed on this computer.
- **Tests, screenshots, the APKs and the client's folder** (phases 10 to 13): [test-report.md](test-report.md#final-phase-24-december-2026). `C:\Users\root\Documents\multifulgame-test-build-1.0-test.8\` and `C:\Users\root\Documents\multifulgame-client-delivery-1.0-test.8\`.

**Still to do:** each with approval, the switches on the test project (the six migrations were applied on 24 December); test.8 on two phones; the client's decisions; the [audit](final-milestone-audit.md) lists them all.

## Answers in the game and test.7

On 24 December 2026, from the client's brief of twelve tasks. Built and checked on this computer only. Nothing was committed, pushed, deployed, published or sent; neither Supabase project was changed, and no switch was changed on either.

- **Answers at a distance** (tasks 1 to 5): in Verdade ou Desafio, the prompt on screen has a field for the player whose turn it is, or for both, with a counter, sending, delivered, the other's answer live, and nothing to type when the two are together. Cards that ask something in Cartas da Sedução get the same field, with the points unchanged. "Joguem de onde estiverem!…" replaces the old sentence once the switch is on. Details, security and the activation procedure: [remote-answers.md](remote-answers.md).
- **The 116 prompts** (task 2): 65 written by one player, 22 by both, 4 multiple choice, 1 confirmation, 12 photos, and 12 for in person only, drawn only when both say they're together. 34 have a second text for a distance; the original stays for when they're together.
- **The flirting problem** (tasks 6 and 7): on a phone, the history pushed the flirts under the tab bar and kept the swipes to itself. A panel above the tab bar, a history that fits the screen, the reasons shown when flirts wait, and "Convidar para jogar". App only, no migration: [flirt-fix.md](flirt-fix.md).
- **The review package** (tasks 8 and 9): `C:\Users\root\Documents\multifulgame-revisao-roleta\`, with the PDF (34 pages), the spreadsheet (164 items) and the images (8 icons, 4 wheel captures, 13 screenshots). See [remote-answers.md](remote-answers.md#the-review-package-for-the-client).
- **Database** (task 10): `supabase/migrations/20261230120000_add_game_responses.sql`, after the two of Cartas da Sedução, on no remote project then (on the test project since 24 December 2026). Switch `game_responses`, off.
- **Tests** (task 11): 602 of 602 unit and database tests, 12 of 12 browser tests, journeys R 80 of 80, S 20 of 20, flirting 61 of 61, H and E again; [test-report.md](test-report.md#remote-answers-and-the-flirt-fix-24-december-2026). The Android test package **1.0-test.7**: `C:\Users\root\Documents\multifulgame-test-build-1.0-test.7\`, for the test project only, not installed anywhere.

**Still to do:** each with approval, the three migrations on the test project and then the switches; test.7 on two phones; the client's decisions in the review package; before real players, the lawyer, moderators and the store forms ([remaining-requirements.md](remaining-requirements.md#the-remote-answers-brief-24-december-2026)).

## Cartas da Sedução and test.6

On 23 and 24 December 2026, from the client's brief of twelve tasks, with a picture of a card game the client likes as a model. Built and checked on this computer only. Nothing was committed, pushed, deployed or published; neither Supabase project was changed, and no switch was changed on either.

### What it does

- **Task 1, the camera in the main app.** The standard TEST app of **1.0-test.6** has view-once photos, the private camera and the camera check, so testers no longer need the CAMERA TEST app. It's a `native-test` build for the test project, with the camera permission added by the kit's Gradle script (a camera not required). The camera itself is Step 5's: front and back, taking, the preview, Take another, Cancel, the permission, turning off when leaving the app, nothing kept on the phone. The store apps are unchanged: no photos, no camera, no camera permission. Nothing on any project was turned on for this.
- **Task 2, photos in the experiences that allow them.** Verdade ou Desafio as before, and now eight cards of Cartas da Sedução: optional, no points, one a turn, with the same consent, rules and tables. The photo screens are shared by both games. On remote projects, card-game photos stay off: they need the new migrations and the `seduction_cards` switch.
- **Task 3, Cartas da Sedução.** An original second deck: red and black cards, options A **ou** B, points, flames and special cards. Nothing taken from the reference game: not its name, artwork, layout, questions or branding.
- **Task 4, the look.** Ruby, burgundy and black, white text, a little gold. The card is dealt, turns over in 3D and is shown large; the deck shows the cards left; the scoreboard shows both avatars, the scores live and whose turn it is; the chosen option is marked; the next turn and the result have their own screens. No hearts, nothing floating. With reduced motion, nothing moves.
- **Task 5, two options per card.** Both players see the same card. A or B, Done, Skip, the next turn, ending, playing again. No free-text chat.
- **Task 6, points.** +1 Leve, +2 Flertante, +3 Provocante, doubled by Carta coringa, and for both after Desafio em dupla. Kept by the database, live on both screens, counted once. Only for a completed option; never for a photo; no penalty for skipping. Each player chooses the highest level privately; the game uses the lower; Provocante needs both to be able to enter the 18+ area.
- **Task 7, 60 cards.** 15 romance, 15 flirt, 15 provocative, 10 for couples in Modo Casal, and the 5 specials (Troca de vez, Escolha do parceiro, Pergunta surpresa, Carta coringa, Desafio em dupla). 110 options. Three languages, stable ids, nothing explicit.
- **Task 8, one game for both.** Every move goes through the database, which locks the game and checks the turn's number. Simultaneous taps, repeated taps, reconnecting, blocks and deleted accounts are handled. The test.4 request savings are kept: one request reads the whole game, photos included.
- **Task 9, classification.** Each card is `general`, `restricted` (level 3, both players able to enter the 18+ area) or `web_only`, reserved for content reviewed for the website only, of which **there is none**. Native builds replace the web-only pack with an empty one. Nothing is hidden from store reviewers. Explicit content, 3D, the avatars' art and the separate adult website were out of scope and weren't built.

### Database and security

Two new migrations, after the 42 the test project has:

- `supabase/migrations/20261229120000_add_seduction_cards.sql`: the switch `seduction_cards` (off); the catalogue `public.seduction_cards` (ids, levels, photos, classification; no text); the settings (16 cards and 3 specials a game); the deck, level and turn on `game_sessions`; the hidden order in `private.seduction_card_decks`; the history in `public.card_game_turns`; `get_card_game`, `set_card_game_ready`, `draw_seduction_card`, `choose_card_option`, `resolve_card_turn`, `lower_card_game_level` and `get_card_game_turns`. The classic deck and older apps work as before.
- `supabase/migrations/20261229130000_add_photos_to_card_game.sql`: photos and agreements for a card game, in Step 5's tables; `set_card_game_photos`, `send_card_game_photo`, `open_card_game_photo`, `close_card_game_photo`, `report_card_game_photo`; `seduction_card_photos` and `seduction_card_camera` in `get_feature_availability()`.

Row-level security on every new table, with no rights for players; every function with a fixed, empty `search_path` and closed to logged-out visitors; reading uses the `conversation` allowance; moves use the game moves' limit. No existing migration was changed. All 44 migrations applied cleanly on PostgreSQL 17. Details: [card-game.md](card-game.md#database).

**On the test project,** `view_once_photos` and `private_camera` are on, so turning `seduction_cards` on there, once the migrations are applied, would also turn on the card game's photos. Both steps need the owner's approval.

### Tests and checks

| Check                                  | Result                                                                               |
| -------------------------------------- | ------------------------------------------------------------------------------------ |
| `npm run check`                        | Pass                                                                                 |
| `npm test`                             | **571 of 571**: 36 new tests in three files, and five files extended                 |
| `npm run test:browser`                 | **12 of 12**                                                                         |
| Journey H, two players, local backend  | **54 of 54**                                                                         |
| The classic deck, three set-ups        | **31 of 31**, with test.4's app on the new database and the new app on 42 migrations |
| Journey E, Verdade ou Desafio's photos | **40 of 40**                                                                         |
| Races                                  | **11 of 11**                                                                         |
| Builds                                 | Website, store and native-test, inspected                                            |
| 1.0-test.6 APKs                        | Built, signed and inspected; no problem found; the kit's scan found nothing          |
| Earlier APKs                           | All 28 unchanged                                                                     |

Details: [test-report.md](test-report.md#the-seduction-deck-and-test6-24-december-2026). Screenshots: [`screenshots/card-game/`](screenshots/card-game/), 20 in Portuguese.

### Still to do

- **On the test project**, each with approval: a backup and the two migrations; the decision on card-game photos; the `seduction_cards` switch.
- **On phones:** test.6 on two Android phones, for the camera (permission, light, background, gallery) and the deck. Not yet installed anywhere.
- **The client:** a review of the 110 options and the look; whether the levels and specials are as wanted.
- **iOS:** not built.
- **For real players:** the live project, after everything before it; for photos, image moderation and the lawyer ([view-once-photos.md](view-once-photos.md#what-it-needs-before-it-can-be-used)).

### Files changed for Cartas da Sedução

- **New.**
  - The migrations named above.
  - The content, `src/content/seductionCards/`: `types.ts`, `levels.ts`, `build.ts`, `index.ts`, `cards/` (five files) and `packs/` (`webOnly.ts`, empty, and `leftOut.ts`, for native builds).
  - The screens, `src/components/seductionCards/`: `SeductionTable.tsx`, `SeductionCard.tsx`, `SeductionResults.tsx`, `SeductionHowToPlay.tsx`, `DeckChoice.tsx`, `Flames.tsx`, `players.ts`.
  - In `src/components/viewOncePhotos/`: `PhotoList.tsx`, `ConsentCard.tsx` and `CardGamePhotos.tsx`.
  - The texts, `src/i18n/locales/*/seductionCards.ts`.
  - The tests `tests/seductionCards.test.ts`, `tests/seductionCardPhotos.test.ts` and `tests/seductionCardsContent.test.ts`.
  - `docs/milestone-3/card-game.md` and its screenshots.
- **Changed.**
  - `src/services/cardGame.ts` (rewritten for both decks), `src/services/photos.ts`, `src/services/features.ts`, `src/types/database.ts`.
  - `src/components/cardGame/GettingReady.tsx` and `CardTable.tsx`, `src/pages/RoomPage.tsx`, `src/components/couples/CoupleDashboard.tsx`.
  - `src/components/viewOncePhotos/`: `GamePhotos.tsx` and `PhotoConsent.tsx` (now on the shared screens), `index.tsx` and `leftOut.tsx`.
  - `src/lib/nativeBuild.ts` (the web-only pack left out of every native build), `src/styles/index.css` (the deal and turn-over, the card faces).
  - The texts: each locale's `index.ts`, `couples.ts` and `failures.ts`.
  - The tests `access`, `experiences`, `viewOncePhotos`, `restrictions` and `nativeBuild`.
  - This document, [test-report.md](test-report.md), [view-once-photos.md](view-once-photos.md), [remaining-requirements.md](remaining-requirements.md), [client-testing-guide-pt-BR.md](client-testing-guide-pt-BR.md), [database.md](../database.md) and [native-apps.md](../native-apps.md), and the README.
- **Outside the repository:** the kit `C:\Users\root\Documents\multifulgame-test-build-1.0-test.6\`, and the local backend's `journeys/journey-h*.mjs`, `journeys/screens-h.mjs` and `races/card-race.mjs`.

## Step 1

### Task 1: a more mature look

The client likes the warm reds but found the floating hearts and romantic animations too cute. The app now looks like an evening out for two adults: ruby, burgundy and dark wine with restrained gold, on a still background. [docs/design.md](../design.md) describes the whole identity.

**Removed:**

- Every floating heart, heart burst, sparkle, shooting star and wandering light, on every screen. The background (`Backdrop.tsx`) is now still.
- The decorative movement: the card ribbon and fan on the home page, cards leaning towards the mouse, the light that followed it, glints on buttons, beating hearts, pulsing rings, the shine across profile cards, the floating labels. `src/lib/effects.ts`, `usePointerLook`, `useTilt`, `CardRibbon.tsx` and `CardFan.tsx` were deleted.
- The celebrations made of hearts: when a match forms, when the partner joins a room, when a card turns, when a turn comes round, at the end of a game.
- The heart from the back of the cards and from the "page not found" screen.

**Changed:**

- **Colours.** Ruby (`crimson #a3172f`), a warm red (`scarlet #c22434`), dark wine (`wine #6f1024`) and burgundy backgrounds (`velvet-900 #2b0a12`), with gold (`champagne #d6b77c`) only for hairlines, frames and small accents. Cards are a warm ivory instead of pure white. Every text and background pair still meets WCAG AA ([contrast table](../design.md#contrast)).
- **Typography.** Headlines in Fraunces, a serif, semibold; everything else, buttons included, in Figtree.
- **Buttons, cards and navigation.** One calm primary button per screen, quiet outlines for the rest; ivory cards with softer shadows and slightly smaller corners; the current page in the navigation is an ivory pill with wine text. Icons that mark a kind of thing sit in one style of wine medallion with a gold icon.
- **Profile and game cards** sit inside a thin gold hairline. The back of a card is wine with a gold lattice.
- **Loading** is a thin turning ring; **page headers** have a short gold rule; **"coming soon"** outlines no longer shimmer.
- **Home page.** A new headline ("Conheça alguém, uma carta de cada vez"), two profile cards with a question card between them, three sample cards drawn from the deck, and no moving ribbon.
- **Logo.** The same interlocked symbols, in the new reds, with a gold edge.
- **Transitions.** A screen fades in as it opens. Cards still flip, menus drop open, and the swipe in Discover still follows the finger.

**Kept:** every functional icon (navigation, actions, card categories, interaction kinds), every screen's behaviour, and the motion that explains something. With reduced motion turned on, the app is the same, standing still.

**Every screen** was reviewed and restyled: home, logging in and registering, password reset, Discover and its settings, matches and a match, conversations and flirting, profiles and the avatar picker, Friends, Play, invitations and private rooms, the card game, Tic-tac-toe, the companion, the 18+ area and its experiences, safety and settings, loading, errors and "page not found".

### Task 2: flirting replaces friendly gestures

**Changed on 24 December 2026:** the flirts' button texts and their order, and the screen itself, after the client couldn't send a flirt on a phone. See [flirt-fix.md](flirt-fix.md). The table below is as Step 1 built it.

"Gestos amigáveis" is now **"Flerte"** ("Flirt", "Coqueteo"). It is the same interaction as before (the `social` kind), so everything that guards it carries over unchanged: both players must say yes, either can stop at any time, it exists only between matches, blocking and reporting work as before, the same limits apply (30 messages a minute and 1,000 a day for each player, 10 requests a day per match), and the history is kept the same way.

| Button (pt-BR)               | Button (en)           | What the other player reads (pt-BR)                                | Icon           |
| ---------------------------- | --------------------- | ------------------------------------------------------------------ | -------------- |
| Trocar olhares               | Exchange glances      | Te lancei um olhar. Percebeu?                                      | Eye            |
| Mandar uma piscadinha        | Send a wink           | Uma piscadinha para você.                                          | Winking face   |
| Enviar um beijo              | Send a kiss           | Um beijo para você.                                                | Blowing a kiss |
| Mandar um sorriso provocante | Send a teasing smile  | Um sorriso provocante, só para você.                               | Half smile     |
| Fazer um elogio              | Pay a compliment      | Você tem um charme difícil de ignorar.                             | Gem            |
| Demonstrar interesse         | Show interest         | Quero conhecer você melhor.                                        | Heart          |
| Mandar uma indireta          | Drop a hint           | Tem alguém aqui chamando muito a minha atenção…                    | Speech bubble  |
| Convidar para um desafio     | Invite to a challenge | Te desafio para um jogo. Topa?                                     | Bolt           |
| Revelar uma curiosidade      | Reveal a fun fact     | Tem uma curiosidade sobre mim que você ainda não sabe. Quer saber? | Open lock      |
| Fazer uma surpresa           | Surprise them         | Surpresa! Passei só para arrancar um sorriso seu.                  | Gift           |

The Spanish texts are in `src/i18n/locales/es`. The button says what the player does; the history shows the message, in each player's own language. The winking, kissing and half-smiling faces aren't in the icon set, so they are drawn in its style in `interactionIcons.ts`. Flirting itself has a rose.

**Feedback.** Pressing a flirt gives its picture a thin gold ring that fades out once, and the message appears in the history straight away. A flirt from the other player that arrives while the history is open settles in with the same ring. Both are skipped with reduced motion.

**How it's stored.** [`20261222120000_replace_gestures_with_flirting.sql`](../../supabase/migrations/20261222120000_replace_gestures_with_flirting.sql) adds the ten flirts (`gestures.glances`, `gestures.wink`, `gestures.kiss`, `gestures.teasing_smile`, `gestures.compliment`, `gestures.interest`, `gestures.hint`, `gestures.dare`, `gestures.curiosity`, `gestures.surprise`) and switches the eight friendly gestures off. Ids are never deleted or reused, so histories that have a wave or a thumbs up still read, with their old icon and text, in every language. The database refuses a switched-off gesture, in a match and in an 18+ experience alike. The migration also changes the one 18+ theme description that promised "friendly gestures"; on a project without the 18+ area, such as live today, it skips that part. To undo it, switch the old gestures back on and the new ones off.

**Tone.** Every flirt is rated `general`, like every other message: playful, never explicit. The test that keeps messages non-suggestive makes one named exception, for the blown kiss, and checks its exact text in each language.

**Switch.** No new switch: flirting only happens between matches, and matches need the `discovery` switch, which is off on live, and a verified adult.

### Task 3: match requests wait 48 hours

The brief asks for 48 hours "instead of 24" for a match. Several things in the app expire, or don't, so each was checked in the code and the tests:

| What                                    | How long it lasts                                          | Changed?                                    |
| --------------------------------------- | ---------------------------------------------------------- | ------------------------------------------- |
| A like (the first step towards a match) | Never expires. Unanswered likes are cleared after 180 days | No: see the note below                      |
| A match                                 | Never expires. It ends if either removes it or blocks      | No                                          |
| A request to talk, after a match        | **48 hours** (was 24)                                      | Since 17 December, now with deadlines shown |
| A request to flirt, after a match       | **48 hours** (was 24)                                      | Since 17 December, now with deadlines shown |
| A request to play cards or Tic-tac-toe  | 1 hour                                                     | No                                          |
| A private invitation link               | 24 hours                                                   | No                                          |
| A request for an 18+ experience         | 60 minutes (a setting)                                     | No                                          |

**The discrepancy.** Nothing about a like or a match lasted 24 hours, so there was nothing there to change. Likes wait for an answer indefinitely, and the other player never sees them. The only 24-hour wait after a match was the request to talk or to swap gestures, which the client confirmed on 17 December was what they meant. The migration [`20261220120000_let_match_invitations_wait_two_days.sql`](../../supabase/migrations/20261220120000_let_match_invitations_wait_two_days.sql), written then, already makes those requests wait 48 hours, so Step 1 needed no new database change for it. If the client wants likes to expire too, that's a different, new rule, for them to decide.

**What Step 1 added:**

- **Deadlines on screen.** The player who asked sees "O pedido vale até qui., 24 de dez., 14:30 (em 48 horas)", and the player who was asked now sees "Você tem até qui., 24 de dez., 14:30 para responder (em 48 horas)". Both come from the time the database set, in each player's language and date format ("Thu 24 Dec, 14:30" in British English, "jue, 24 dic, 14:30" in Spanish).
- **Boundary tests.** A request made 47 hours 59 minutes ago can still be accepted; one made 48 hours ago can't, and shows as expired to both players. Games: 59 minutes yes, 60 no. The lifetimes are exactly 48 hours and one hour by the database's clock, invitation links are exactly 24 hours, and likes have no expiry.

The database decides every deadline: the app only shows it, and a late answer is refused whatever the device's clock says.

### Tests and checks

| Check                    | Result                                                                                                                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` before Step 1 | 330 tests, all passing                                                                                                                                                                                                        |
| `npm test` after Step 1  | 336 tests, all passing                                                                                                                                                                                                        |
| `npm run check`          | Types, lint and formatting pass                                                                                                                                                                                               |
| `npm run build`          | Passes                                                                                                                                                                                                                        |
| Screens in a browser     | Home, logging in, registering, "page not found" and the style guide at 320 to 1280 px wide; the flirt picker, an experience's flirting and a flirting history at 320, 390, 662 and 1280 px, in all three languages. No errors |

The six new tests cover the flirts being sent and the old gestures refused while histories keep them, both buttons and texts existing in every language, no theme promising friendly gestures, the migration applying on a database with only Steps 1-5 (like live), the 48-hour and one-hour boundaries, and the 24-hour link with likes that never expire. Existing tests changed only where the behaviour changed on purpose, and none was weakened: three sent the old wave, which can no longer be sent, and now send a wink (one of them also checks the wave is refused); the catalogue test now counts 63 ids, 8 of them switched off; the history test reads a wave and a wink; and the test that keeps messages non-suggestive makes its one named exception.

The screens behind a login weren't opened in a browser: that needs a database, and Step 1 touches none. The flirt picker and history were drawn on their own with sample messages; the dev server pointed at an unreachable address, so nothing reached the test or live project.

### Still to do, or outside Step 1

- **Live and the test project.** Neither has the flirt migration. The test project has the 48-hour migration; live still has 24 hours. Applying either needs approval, a verified backup and checks, as before. Both can be applied to live on their own, without Steps 6-7.
- **The phone apps' icon and start-up screen** still show the brighter ruby with sparkles and hearts, and `capacitor.config.ts` still has the old start-up colour.
- **The avatars** are still the friendly cartoon characters. More mature artwork is a separate piece of work.
- **The demo video and the screenshots** in `docs` show earlier designs.
- **A two-account check** of flirting and of the deadlines, on the test project, once the migration is there.

## Files changed in Step 1

- **New:** `supabase/migrations/20261222120000_replace_gestures_with_flirting.sql`, `src/components/HomeScene.tsx`, `src/components/DeckSamples.tsx`, `src/lib/motion.ts`, this document.
- **Deleted:** `src/lib/effects.ts`, `src/hooks/usePointerLook.ts`, `src/hooks/useTilt.ts`, `src/components/CardRibbon.tsx`, `src/components/CardFan.tsx`.
- **Changed:** the styles and tokens (`src/styles/index.css`), the logo and card back, most components and pages (styles only, apart from the flirt picker, the talk history and the request deadlines), `src/lib/messageCatalog.ts`, `src/lib/dates.ts`, the texts in all three languages, the tests named above, and the documents: [design.md](../design.md), the README, [database.md](../database.md) and the [Step 4 message catalogue](../milestone-2/step-4/message-catalog.md).

## Step 2

Entre Nós ("Between Us", "Entre Nosotros") is a quiz for two. The client described the couples quiz in Flo: they both answer the same questions, and each gets the other's answer as soon as it's given. Entre Nós does that with its own design, its own questions and its own texts. Nothing was taken from Flo. Every question and insight is listed, in all three languages, in [quiz-content.md](quiz-content.md).

### Task 1: the quiz

**Who can play.** Two players who have a match, friends (players who met through an invitation link; this is how a couple who already know each other play), or two players in the same room from an invitation link. The database decides which applies, in that order, and refuses anyone else. It also refuses a pair where either has blocked the other, or either is suspended or banned.

**How a quiz goes:**

1. **Invitation.** From **Jogar → Entre Nós → Novo quiz**, or from a match, a friend or a private room. The player picks who, a category or "Surpresa: um pouco de tudo" (a mix), and 5 or 10 questions. Five is the default, a database setting from 3 to 10. The questions are drawn at random when the invitation is sent.
2. **Accepting or declining.** The other player sees the invitation, with its category and deadline, in Entre Nós and on a badge on **Jogar**. They have 48 hours. Either player can cancel or decline. If each invites the other to the same category, the quiz simply starts.
3. **Answering.** One question per screen: the category, "Pergunta 2 de 5", a progress bar, the question and three or four answers. Each player answers in order, in their own time. Before answering they see whether the other has answered, but not what. Once they answer, they see both answers side by side ("Você" and the other's name), whether they match, the question's insight if it has one, and **Próxima pergunta**.
4. **Leaving and coming back.** Every answer is saved as it's given. Closing the app, changing device or losing the connection loses nothing: the quiz reopens at the first question not yet answered.
5. **The end.** A player who finishes first sees "Você terminou!", how far the other has got, and the answers so far. Each of the other's answers appears as it arrives. When both have finished: "Quiz concluído", "Respostas iguais em 3 de 5 perguntas", an insight, and every question with both answers side by side.
6. **Again.** **Jogar de novo** invites the same player to the same category and length; **Escolher outro tema** opens a new quiz with them. Questions they've already had come back only after the rest.
7. **History.** Finished quizzes stay in Entre Nós, with their answers, for 180 days.

There's no daily limit on playing. To stop one player pestering another, a player can have at most 10 invitations a day that nobody answered, and must wait an hour after a decline before inviting the same player again. The two can have one quiz open at a time. Either can leave a quiz under way. A quiz ends for both if their match ends, they're no longer friends, their room closes (for a quiz from a room), either blocks the other, or either is suspended or banned.

### Task 2: the questions

There are 100 questions, ten in each of ten categories: attraction and first impressions, personal preferences, relationship expectations, romance and affection, communication, trust and emotional connection, curiosities and surprises, intimacy and personal boundaries, shared experiences, and compatibility and the future. Each has a fixed id, three or four answers, an audience rating, and its text in pt-BR, en and es. 56 also have an insight. The client's example, "O que mais chama sua atenção em uma pessoa?" (O olhar, O sorriso, A personalidade, O jeito de conversar), is the first question of the first category.

- **Ids, not text.** The database stores the question id and the answer id, never words. Each player reads everything in their own language, so a player in Portuguese and one in Spanish can play together and compare answers.
- **Tone.** 94 questions are `general`. The six `mature` ones are all in Intimacy and personal boundaries, and are about comfort, closeness and consent, never explicit. They are asked only in a quiz of that category, which one player picked and the other saw before accepting. The mix never includes that category.
- **No repeats when avoidable.** Questions the two have never been given come first, then those given longest ago. A pair sees all ten questions in a category before any comes back, and a mix spreads its questions across categories.
- **Where it lives.** `src/content/quiz`, one file per category. The database has a catalogue of the same ids, generated from these files. A test fails if the two ever differ.

### Task 3: each answer reaches the other at once

"Quando ela responde ele me envia a resposta e quando respondo ela recebe minha resposta." Each answer reaches the other player like this:

1. The app keeps the answer on the device first, then sends it with an id of its own (`submit_quiz_answer`).
2. The database checks who's asking: the right player, in a quiz under way, the next question in order, an answer that belongs to that question. Only then does it save the answer.
3. Saving it tells both players, on their own private Realtime channels (`player:<id>`, the same ones matches and games use), that the quiz changed. The message carries no answer, only a nudge to read again.
4. The other player's app reads the quiz again through `get_quiz_answers`, which checks again that they belong to it. If the question is on screen, the answer appears there; anywhere else in the app, the badge on **Jogar** counts it as a new answer. Opening the quiz marks it read.

**When something goes wrong:**

- **No connection.** The answer stays on the device and the screen says it will be sent ("Sem conexão…"). It's sent, in order, when the connection returns, when the app comes back to the front, or at the next regular check (every 5 seconds while live updates are down, every 60 when they work). This works even after the app was closed. Only ids are kept on the device.
- **Duplicates.** The same answer sent twice (a retry, a double tap, a device coming back online) is kept once, because the database recognises its id.
- **Two devices at once.** If the same player answers the same question on two devices, the first answer is kept and the second is told it was already answered. The two players answering at the same moment don't interfere with each other.
- **Live updates down.** The regular check picks up the other's answers instead.
- **Refused for good** (the quiz ended, the other blocked): the answer is dropped from the device. A player who is answering is told why; one sent later, from the device, leaves the quiz showing what the database has.

### Task 4: insights

There are 36 insights, four on each of nine topics: communication, trust, respect, consent, emotional connection, boundaries, expectations, differences, and keeping the connection. Each has one of the four labels the brief asked for: "Você sabia?", "Entre vocês", "Uma dica para o casal" and "Para conversar depois" (in English "Did you know?", "Between you", "A tip for the two of you", "To talk about later"; in Spanish "¿Sabías que…?", "Entre ustedes", "Un consejo para la pareja", "Para conversar después"). They appear under the questions that have one, and one more appears with the result, chosen on the category's topics. Both players see the same one. They talk about relationships in plain, general terms: no statistics, no studies, no diagnoses and no medical advice. A test checks for those words in every language.

### Database and security

One new migration, [`20261223120000_add_quiz.sql`](../../supabase/migrations/20261223120000_add_quiz.sql). No existing migration was changed.

- **Tables.** `quiz_categories` and `quiz_questions` (the catalogue: ids only), `quiz_sessions` (one quiz: who, what, its state, when each player last read it), `quiz_answers` (one row per player and question), and `private.quiz_settings` (the default number of questions, 48 hours, the limits and the clean-up periods).
- **Rules the database keeps.** Two players have one open quiz at a time (a unique index). A player answers each question once (unique on quiz, player and question number) and each answer id is kept once (unique on quiz, player and the app's id). Answers must name an answer of that question, in order. A question has three or four distinct answer ids.
- **Access.** Row-level security is on and players have no rights on any of the tables. Everything goes through eight functions that check who's asking: `get_quiz_partners`, `invite_to_quiz`, `accept_quiz`, `close_quiz`, `submit_quiz_answer`, `mark_quiz_read`, `get_my_quizzes` and `get_quiz_answers`. A player can see and change only the quizzes they're in, and only while the two can still play together. Each function counts against the request limits that already exist.
- **Switch.** `quiz`, **off**. While it's off, every function but `close_quiz` refuses and the app shows nothing of the quiz. `close_quiz` still works, so a player can always get out. A suspended or banned player can't use the quiz, but can still leave one.
- **Clean-up**, each night (`delete-old-quizzes`): invitations nobody answered expire, quizzes nobody has touched for 30 days end, completed quizzes are deleted after 180 days and the others 30 days after they end. Nothing between two players is deleted while one has an open report about the other. Deleting an account deletes its quizzes.
- **What it needs first.** The migration builds on the Friends migration (`20261219120000_add_friends.sql`) and the 18+ area (`20261217120000_add_themed_experiences.sql`, for the list of switches). Both are on the test project only, so live needs them first.

### Tests and checks

| Check                    | Result                                                                                                                                                                                                                |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` before Step 2 | 336 tests, all passing                                                                                                                                                                                                |
| `npm test` after Step 2  | 378 tests, all passing                                                                                                                                                                                                |
| `npm run check`          | Types, lint and formatting pass                                                                                                                                                                                       |
| `npm run build`          | Passes. The questions are only in the quiz's own download (128 kB, 41 kB compressed), downloaded in the background like the other screens                                                                             |
| Screens in a browser     | The hub, a new quiz, both sides of an invitation, a question before and after answering, waiting for the other, the result and a declined invitation, at 320, 390, 662 and 1280 px, in all three languages. No errors |

The 42 new tests:

- **`tests/quiz.test.ts` (21), on a real PostgreSQL database (PGlite) with every migration applied.**
  - Who can play, and in which context.
  - Invitations: their 48 hours, the number of questions and the mix.
  - An answer reaching the other player at once, on their private channel.
  - Reading clearing the unread count, and telling only the reader.
  - Answering on one's own and out of step with the other.
  - The same answer twice, and two answers at the same moment.
  - Answers out of order or with unknown ids.
  - Completion.
  - Playing again without repeats.
  - One open quiz per pair, and two players inviting each other.
  - Declining, cancelling, expiring and leaving.
  - The limit on unanswered invitations.
  - Strangers refused everywhere.
  - Quizzes ending on a block, the end of a friendship, a match or a room, and on a suspension.
  - The switch.
  - Account deletion.
  - The clean-up.
- **`tests/quizContent.test.ts` (13).**
  - Exactly 100 questions, ten per category, with valid, unique ids and three or four answers each.
  - Every text in every language, with no placeholders or untranslated copies.
  - No repeated questions.
  - The client's example.
  - Mature questions only in the intimacy category.
  - At least 30 insights, covering every topic and label.
  - No medical or statistical claims.
  - Every insight reference valid.
  - The database's catalogue equal to the content.
- **`tests/quizQueue.test.ts` (8).** Answers kept on the device: saved, sent in order, kept when the connection fails, dropped when refused for good, and never mixed between accounts.

Three existing tests were changed only to include the quiz, and none was weakened. The access test now lists the four new tables, which players can't read or change, and counts the eight new functions, which anonymous visitors can't call. The restrictions test refuses the quiz to suspended players, while still letting them leave one. The feature list test now includes `quiz`.

The screens were drawn on the local dev server with sample quizzes. The database calls were answered in the browser, so nothing reached the test or live project. The real-time path between two accounts was tested on the local database, not on a project.

### Still to do, or outside Step 2

- **The test and live projects.** Neither has the quiz migration, and the switch is off. Applying it needs approval, a verified backup and checks, as before. On live, it needs the Friends migration and Steps 6-7 first.
- **A two-account check on the test project**, once the migration is there: two phones answering, one going offline and coming back.
- **Notifications outside the app.** The app has none yet (no push notifications), so an answer reaches the other player as soon as they have the app open, and waits on the **Jogar** badge until then.
- **The client's review of the content.** Every question and insight is in [quiz-content.md](quiz-content.md). Changing one later keeps its id; see that document's last section.

## Files changed in Step 2

- **New.**
  - The migration `supabase/migrations/20261223120000_add_quiz.sql`.
  - The content: `src/content/quiz/` (types, categories, insights, ten question files, index).
  - `src/services/quiz.ts`, `src/lib/quizQueue.ts`, `src/hooks/useQuiz.ts` and `src/hooks/useQuizSession.ts`.
  - The components in `src/components/quiz/`.
  - The pages `src/pages/QuizPage.tsx`, `NewQuizPage.tsx` and `QuizSessionPage.tsx`, and `src/routes/quizScreens.ts`.
  - The texts in `src/i18n/locales/*/quiz.ts`.
  - The tests `tests/quiz.test.ts`, `tests/quizContent.test.ts` and `tests/quizQueue.test.ts`.
  - `docs/milestone-3/quiz-content.md`.
- **Changed.**
  - The routes, paths and screen groups.
  - `AppLayout.tsx`, which now holds the quiz's provider.
  - The badge on **Jogar** in both navigations.
  - The Play, Friends, match and room pages, which now have a way into Entre Nós.
  - `src/services/features.ts` and `src/services/live.ts`, and `src/types/database.ts`.
  - The failure messages and navigation texts in all three languages.
  - The three tests named above.
  - This document, the README and [database.md](../database.md).

## Step 3

Verdade ou Desafio is a truth-or-dare game for two players, around a wheel. Everything about it is in [truth-or-dare.md](truth-or-dare.md): how a game goes, the levels, the wheel, the security, the tests, and every prompt in all three languages. This section sums it up against the brief.

### Task 1: the multiplayer game

- **Invitations.** From **Jogar**, a match, a friend or a private room, to a match, a friend or the other player in a room from an invitation link. The database decides which applies, as for Entre Nós.
- **Accepting and declining.** An invitation waits an hour. The other player can accept or decline it, and the player who sent it can cancel it. If two players invite each other, the game starts.
- **Private sessions.** Only the two players can see or change a game. Every function checks who's asking, and the tables are closed to players.
- **Turns.** The player who invited spins first; then they alternate. A game has 6, 10 or 20 turns (10 unless chosen).
- **Shared state.** The game and its turns live in the database. Each change tells both players at once on their private channels, and each app reads the game again.
- **Reconnection.** A player who comes back, on any device, finds the game where it was, with the wheel standing at its last stop.
- **Cancellation.** Either player can leave at any time, before or during the game, with no penalty. The game also ends when the two can no longer play together (a block, the end of their match or friendship, their room closing, a suspension). Nobody learns why.
- **Completion and replay.** After the last turn the game is completed, once. **Jogar de novo** invites the same player again.
- **History.** Finished games stay for 180 days, with every turn.

### Task 2: the spinning wheel

An SVG wheel in seven warm colours from the app's palette. It has white lines between the segments, an icon and a readable name in each, a still gold rim with lights, and a fixed pointer at the top.

- **The spin.** A short pull back, a speed-up, then a long slow-down to the stop, over 4.8 seconds. The result then appears in a card.
- **The server decides.** It picks the segment, the point in it where the wheel stops and the prompt, and saves them. Both wheels turn to that same place. No device draws a result of its own.
- **Who sees it turn.** The player who watched the turn wait sees the other's spin turn too. A spin that happened while they were away is shown standing still.
- **Reduced motion.** With reduced motion, the wheel stands at the result straight away.
- **Accessibility.** The spin button is a real button that can't be pressed twice while it works, and every state is announced to screen readers.
- **Segments.** The wheel shows only what both players can play: Verdade, Desafio, Surpresa, Pergunta especial and Escolha do parceiro. Foto de visualização única and Desafio para casais are listed in the database and the app but off. Later steps turn them on through `private.truth_or_dare_segment_ready`; see [where they plug in](truth-or-dare.md#where-the-photo-and-couples-segments-plug-in).

### Task 3: the gameplay

The brief's eight steps, in order:

1. Player A invites Player B.
2. B accepts.
3. Each confirms a level, privately.
4. The player whose turn it is spins.
5. The server picks the result.
6. Both see it.
7. The turn is done, skipped or declined.
8. The turn passes to the other player.

The database prevents each of the failures the brief lists:

- **Double spins.** The same turn spun again returns the same result.
- **Out-of-turn actions.** They are refused.
- **Duplicate completion.** A turn or a game ends once.
- **Client-side manipulation.** The app sends only the game and the turn's number.
- **Invalid states.** Every change checks the game's state, and the table refuses impossible combinations.

Either player can always skip, decline or leave, with no penalty.

### Task 4: intensity levels

The four levels are 1 Leve, 2 Divertido, 3 Provocante and 4 Íntimo.

- **Private choice.** Each player chooses privately. The game waits until both have chosen, then plays at the lower of the two. A table constraint keeps it from ever going above either choice.
- **Changing the level.** During the game, either player can lower it at once, alone. Going up needs the other's yes.
- **Age eligibility.** Levels 3 and 4 need both players to be able to enter the 18+ area: its switch on, a high-assurance age check and its guidelines accepted. If either stops qualifying, the game drops to level 2.
- **Safety.** The existing consent and safety mechanisms (blocking, reporting, suspensions) all apply.

### Task 5: original content

104 prompts were written for the app: 40 truths and 40 dares (ten of each at each level), plus 12 special questions both players answer and 12 surprises they do together (three of each at each level). The brief asked for at least 30 truths and 30 dares.

- **Tone.** Mature, playful and never explicit or graphic. Nothing about drinking, undressing or photos. Kisses appear only at levels 3 and 4, and only as something to describe, talk about or blow.
- **For anyone.** No prompt assumes anyone's gender, or that the two are already a couple.
- **Languages.** Every prompt is in pt-BR, en and es.
- **No repeats.** None repeats within a game while there are others, and one either player declined never comes back for the two.

### Database and security

One new migration, [`20261224120000_add_truth_or_dare.sql`](../../supabase/migrations/20261224120000_add_truth_or_dare.sql). No existing migration was changed.

- **Tables.** Four new tables (two for the catalogue, the games and the turns) and a settings table.
- **Access.** Row-level security is on, and players have no rights on any table. They reach the game through 11 functions that check who's asking.
- **Limits.** The existing request limits apply.
- **Switch.** `truth_or_dare`, **off**. Leaving a game always works, even with the switch off or the account suspended.
- **Clean-up.** A nightly job expires invitations, ends games idle for a day, and deletes old games, except while one player has an open report about the other.
- **What it needs first.** The migration builds on the Friends migration, the 18+ area (Milestone 2 Steps 6 and 7) and Step 2's quiz migration.

### Tests and checks

| Check                    | Result                                                                                                                                                         |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` before Step 3 | 378 tests, all passing                                                                                                                                         |
| `npm test` after Step 3  | 412 tests, all passing                                                                                                                                         |
| `npm run check`          | Types, lint and formatting pass                                                                                                                                |
| `npm run build`          | Passes. The prompts are only in the game's own download (73 kB, 23 kB compressed), downloaded in the background like the other screens                         |
| Screens in a browser     | Every screen of the game, at 320, 390, 662 and 1280 px, in all three languages, with no errors. The spin was recorded with motion on, from both players' sides |

The 34 new tests:

- **`tests/truthOrDare.test.ts` (25), on a real PostgreSQL database with every migration applied.**
  - Invitations: accepting, declining, cancelling and expiry; one game per pair, and the limit on unanswered invitations.
  - Spins: synchronized results with both players told at once; concurrent and repeated spins; turn ownership.
  - Turns: done, skipped and declined; the partner's choice.
  - Levels: the private choice, the start at the lower, lowering at once and raising only with agreement.
  - Restricted levels 3 and 4: the 18+ area is required, the game drops to level 2 when either player stops qualifying, and both outcomes are tested.
  - No repeats, completion, replay and reconnection.
  - Strangers refused everywhere, and games ending on blocks, removed friends, ended matches, closed rooms and suspensions.
  - The switch, account deletion and the clean-up.
- **`tests/truthOrDareContent.test.ts` (9).**
  - Counts, ids and all three translations.
  - Tone, and no gendered words.
  - No duplicates, and the database's catalogue equal to the content.

Three existing tests were changed only to include the game, and none was weakened:

- the access test (the four new tables and 11 functions);
- the restrictions test (suspended players refused, leaving still allowed);
- the feature list.

### Still to do, or outside Step 3

- **The test and live projects.** Neither has the migration, and the switch is off. On live, it needs the Friends migration, Steps 6 and 7, and Step 2's quiz migration first.
- **A two-account check on the test project**, once the migration is there: two phones playing a game through, one going offline and coming back.
- **Answers are spoken**, in person or on a call. Matches have no free-text chat, so the game never asks anyone to write an answer.
- **No notifications outside the app** yet. A turn reaches the other player when they open the app, and waits on the **Jogar** badge.
- **The view-once photo and the couples challenge** are left to the later steps that build them.
- **The client's review of the prompts**, all listed in [truth-or-dare.md](truth-or-dare.md#every-prompt).

## Files changed in Step 3

- **New.**
  - The migration `supabase/migrations/20261224120000_add_truth_or_dare.sql`.
  - The content: `src/content/truthOrDare/` (types, levels, segments, four prompt files, index).
  - `src/services/truthOrDare.ts`, `src/hooks/useTruthOrDare.ts` and `src/hooks/useTruthOrDareGame.ts`.
  - The components in `src/components/truthOrDare/`: the provider, the spinning wheel, the level setup and controls, the turn result, the history, the medallion, the option card and the unavailable card.
  - The pages `src/pages/TruthOrDarePage.tsx`, `NewTruthOrDarePage.tsx` and `TruthOrDareGamePage.tsx`, and `src/routes/truthOrDareScreens.ts`.
  - The texts in `src/i18n/locales/*/truthOrDare.ts`.
  - The tests `tests/truthOrDare.test.ts` and `tests/truthOrDareContent.test.ts`.
  - `docs/milestone-3/truth-or-dare.md`.
- **Changed.**
  - The routes, paths and screen groups.
  - `AppLayout.tsx`, which now holds the game's provider.
  - The badge on **Jogar** in both navigations, which now counts both games.
  - The Play, Friends, match and room pages, which now have a way into the game.
  - `src/services/features.ts` and `src/services/live.ts`, and `src/types/database.ts`.
  - The failure messages and navigation texts in all three languages.
  - The three tests named above.
  - This document, the README and [database.md](../database.md).

## Step 4

Modo Casal is a private mode for two people who already know each other, with a framework for couples challenges. Everything about it is in [couples-mode.md](couples-mode.md): the flows, the dashboard, the challenges, the wheel, the app-store and legal position, the security, the tests, and every activity in all three languages. This section sums it up against the brief.

### Task 1: exclusive couples mode

- **The flow.** The brief's five steps, in order:
  1. A player opens **Modo Casal**, under **Jogar**.
  2. They invite a partner, with a private link (48 hours) or directly: a friend, or the other player of a room from an invitation link.
  3. The partner accepts.
  4. Both confirm that they want to take part, against a versioned notice.
  5. The private dashboard opens for both.
- **No public discovery.** Matches can't be invited, and nothing is offered through Discover. Invitation links, Friends and rooms are reused.
- **The dashboard** has every item the brief lists:
  - the partner's avatar and username, and whether they're in Modo Casal now;
  - pending invitations;
  - unfinished games to continue;
  - Entre Nós, the card game and Verdade ou Desafio, with the partner;
  - couples challenges;
  - shared game history;
  - completed quizzes;
  - insights (how often they answered alike, by theme);
  - eligible private experiences;
  - leaving Modo Casal, removing the partner, blocking and reporting.

  It uses the Step 1 look: ivory cards on the dark ruby background, gold and wine accents, the serif for names and headings.

- **What it doesn't do.**
  - Friendships are never turned into couples: only an invitation the partner accepts links two players.
  - Nothing about Modo Casal is shown to anyone but the two.
  - Nothing else about the account changes: no exclusivity, and Discover is never turned off.
- **Withdrawing.** Either partner can leave or undo the link at any time.
  - The couple also ends when either blocks the other, is suspended or banned, removes the other as a friend, or deletes their account.
  - Leaving or ending immediately ends an open session and takes the couples challenge off their wheel, skipping one on screen.
  - A card is taken away as soon as either partner stops qualifying for it.

### Task 2: couples challenges framework

- **Eligibility and agreement.**
  - **Couples only.** Challenges are for a couple who both confirmed Modo Casal, and both agree to challenges as well.
  - **Verified adults.** The Intimate level (3) needs both partners in the 18+ area: its switch, a recent high-assurance age check and its guidelines.
  - **Private preferences.** Each partner's themes and level are private. A session plays at the lower level, on themes both chose.
  - **Together.** Each partner confirms, for each session, that the two are together.
- **The session.**
  - The server draws activities at random, so both see the same card, without repeats in a session.
  - Each card has its theme, title and text. Either partner can complete it, skip it, draw the next, or end the session.
  - Each partner can change their level during the session.
  - The history is minimal: which activity, when, and done or skipped.
- **On the wheel.** Verdade ou Desafio's **Desafio para casais** segment, prepared in Step 3, now draws an activity. It shows only for an eligible couple, once both say they're together in that game.
- **Content.** 48 original, non-graphic activities about connection, affection, communication, trust, comfort and romance, in two packs:
  - **Essenciais:** 36 activities at levels 1 and 2, on.
  - **Íntimo:** 12 activities at level 3, restricted, and off.

  The packs are an extensible architecture: a reviewed pack is a new content file and a new migration, off until reviewed.

- **The Apple assessment** was reviewed. Step 4 follows its Architecture A+: partners linked by invitation only, never through Discovery.
  - The restricted pack's text is left out of the Android and iOS builds when they're made (checked on the built files), and it's off in the database everywhere until the distribution and legal reviews.
  - Nothing is hidden from reviewers: what a native build contains works the same for everyone.
- **Not the full "Kama Sutra" content.** Only the framework and the 48 activities above are built. There are no positions, illustrations, animations or 3D characters.

### Task 3: integration

- **Navigation:** a Modo Casal section on **Jogar**, its waiting count on the **Jogar** badge, and partner links that open the Android and iOS apps.
- **Friends:** an invite button, or a way into Modo Casal, on each friend's card.
- **Private rooms:** a room offers Modo Casal with the other player. The dashboard opens a card-game room for the two through the invitation system, without listing it among invitations sent.
- **Quiz:** start or open Entre Nós with the partner, completed quizzes, and insights.
- **Verdade ou Desafio:** start or open a game, and the couples challenge on the wheel.
- **Card game:** a room for the two.
- **Consent:** participation and agreement to challenges are recorded like the 18+ area's consents, with version, language, given and withdrawn. The Intimate level relies on the 18+ area's own.
- **Game history:** read from the existing games' records.
- **Wheel eligibility.** The couples challenge appears only when both players are eligible; the database refuses it to anyone else.

### Database and security

One new migration, [`20261225120000_add_couples_mode.sql`](../../supabase/migrations/20261225120000_add_couples_mode.sql). No existing migration was changed.

- **Tables.** Seven new tables (two for the catalogue, couples, members, consents, sessions and cards) and a settings table. Verdade ou Desafio's games and turns, and room invitations, gain columns.
- **Access.** Row-level security is on, and players have no rights on any table except reading their own membership row, which the couple's private live channel needs. They reach Modo Casal through 24 new functions that check who's asking.
- **Limits.** The existing request limits apply, plus a 24-hour wait after a decline and 10 unanswered invitations a day.
- **Switches.** `couples_mode` and `couple_activities`, both **off**. Leaving, undoing the link, withdrawing and ending a session always work, even with the switches off or the account suspended.
- **Clean-up.** A nightly job expires invitations, ends idle sessions, and deletes old sessions and ended couples, except while one partner has an open report about the other.
- **What it needs first.** The Friends migration, the 18+ area (Milestone 2 Steps 6 and 7), Step 2's quiz migration and Step 3's Verdade ou Desafio migration.

### Tests and checks

| Check                    | Result                                                                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` before Step 4 | 412 tests, all passing                                                                                                                                   |
| `npm test` after Step 4  | 450 tests, all passing                                                                                                                                   |
| `npm run check`          | Types, lint and formatting pass                                                                                                                          |
| `npm run build`          | Passes. Modo Casal's screens (51 kB, 12 kB compressed) and the activities (26 kB, 9 kB compressed) are in their own downloads, fetched in the background |
| Native build             | `vite build --mode native` passes. None of the intimate pack's ids or texts are in its output; the web build has them                                    |
| Screens in a browser     | Every Modo Casal screen, and the wheel with the couples challenge, at 320, 390, 662 and 1280 px, in all three languages, with no page errors             |

The 38 new tests:

- **`tests/couples.test.ts` (30), on a real PostgreSQL database with every migration applied.** They cover each item the brief lists:
  - partner invitation and acceptance;
  - unauthorized dashboard access;
  - relationship termination, and participant blocking;
  - quiz integration and game integration;
  - consent withdrawal;
  - activity selection;
  - reconnection.

  Also: the switches, the limits, private choices, restricted packs and lapsed age checks, the wheel, the room, live updates, the presence channel and the clean-up.

- **`tests/coupleActivitiesContent.test.ts` (8).** The content: packs, ids, all three languages, tone, no duplicates, the native build's exclusions, and the database's catalogue.

Translation completeness is checked by the existing `i18n.test.ts`, which compares every text in all three languages. A one-off check also confirmed that every error the migration can raise has its message in all three.

Existing tests changed only to include Modo Casal, none weakened:

- `access.test.ts`: the seven tables and 24 functions;
- `restrictions.test.ts`: suspended players refused, and leaving still allowed;
- `experiences.test.ts`: the two switches in the feature list;
- `truthOrDareContent.test.ts`: the couples challenge segment now ready;
- `appLink.test.ts`: partner links open the app.

### Still to do, or outside Step 4

- **The test and live projects.** Neither has the migration, and both switches are off. On live it needs the Friends migration, Steps 6 and 7, and the Step 2 and Step 3 migrations first.
- **A two-account check on the test project**, once the migration is there.
- **The client's review** of the 48 activities and of the two notices, which are drafts.
- **The lawyer's view** on the consents and session records under the LGPD, and on the intimate pack.
- **Apple.** Ask about Modo Casal before submitting an iOS build with it on, as the assessment recommends.
- **The intimate pack** stays off, and out of the native builds, until the reviews above.
- **The full "Kama Sutra" content** the client asked for is not built. A future reviewed pack can be added to the framework; positions, illustrations and animations would need their own review.
- **No notifications outside the app** yet.

## Files changed in Step 4

- **New.**
  - The migration `supabase/migrations/20261225120000_add_couples_mode.sql`.
  - The content: `src/content/coupleActivities/` (types, levels, index, the native build's list, and the `essentials`, `intimate` and empty `leftOut` packs).
  - `src/services/couples.ts`, `src/hooks/useCouple.ts` and `src/hooks/useCoupleDetails.ts`.
  - The components in `src/components/couples/`: the provider, the onboarding, the confirmation, the dashboard, the partner's card, the challenges panel, privacy and safety, the options on friends and rooms, and small shared parts.
  - `src/components/truthOrDare/CoupleTogether.tsx`.
  - The pages `src/pages/CouplePage.tsx`, `CoupleInvitePage.tsx` and `CoupleSessionPage.tsx`, and `src/routes/coupleScreens.ts`.
  - The texts in `src/i18n/locales/*/couples.ts`.
  - The tests `tests/couples.test.ts` and `tests/coupleActivitiesContent.test.ts`.
  - `docs/milestone-3/couples-mode.md`.
- **Changed.**
  - The routes, paths, screen groups and links that open the app.
  - `AppLayout.tsx`, which now holds Modo Casal's provider, and the **Jogar** badge.
  - The Play, Friends and room pages, which now have a way into Modo Casal.
  - Verdade ou Desafio's game page, turn result and history, which show the couples challenge, and its segment's texts.
  - `src/services/features.ts`, `live.ts` and `truthOrDare.ts`, `src/lib/invitationLink.ts`, `AuthProvider.tsx`, `RequireLoggedOut.tsx`, `ShareLink.tsx`, and `src/types/database.ts`.
  - `vite.config.ts`, `package.json` and `codemagic.yaml`, for the native build that leaves the restricted pack out.
  - The failure messages in all three languages.
  - The five tests named above.
  - This document, the README, [database.md](../database.md), [native-apps.md](../native-apps.md) and a note in the [Apple assessment](../milestone-2/apple-app-store-investigation.md).

## After Step 4: decisions, and matches in Modo Casal

On 22 December 2026 the project owner approved two of Step 4's choices, and asked for one change before Step 5.

**Approved as built:**

- **One couple at a time.** A player can be in one active couple.
- **Ending a friendship ends the couple made through it.** Removing a friend now warns first, when it would end Modo Casal with them.

**The change: matches can invite each other.** The app is for couples who already know each other and for people who meet through matchmaking, so two players with an active match can now invite each other into Modo Casal directly, without becoming friends first. [Modo Casal](couples-mode.md#matches-in-modo-casal) describes it.

- **The same consent.** The other player accepts or declines, and both confirm the notice before the dashboard opens. Blocking, reporting, leaving and undoing the link work as before.
- **Only while both can meet players.** Discovery on, both verified adults in good standing, and no block, checked when inviting and again when answering. The Intimate level keeps its own 18+ checks.
- **Never automatic.** A match is never made a couple, and a couple from a match never becomes a friendship. The dashboard's card-game room no longer makes its two players friends either.
- **Ending the match ends the couple made from it.** Removing a match, by either player, by a block or by moderation, ends a couple made from it for both. It also cancels an invitation from it that's still waiting, and closes the couple's card-game room unless the two are friends. A couple made by a link, a friend or a room still ends with the friendship instead.
- **Warned first.** Removing a friend, removing a match or blocking now says, in the confirmation, when it would also end Modo Casal with that person. It only says so when it's true.
- **One couple at a time, under real concurrency.** Two acceptances that involve the same player don't share a lock. What stops the second is the unique key on `couple_members.player_id`, which waits for the first and then refuses. This was checked on a real PostgreSQL 17.12 server, run only for this check outside the project, with all 40 migrations applied. Six races, each on two connections, all held:
  - one player accepting two invitations at once;
  - two players accepting invitations that both involve a third, in either order;
  - two matches inviting each other at once;
  - one link accepted by two players at once;
  - a match removed while its invitation is being accepted.
- **Unchanged:** the intimate pack is off and left out of the Android and iOS builds, and the full "Kama Sutra" content is still not built.
- **Apple.** Letting matches in departs from the assessment's Architecture A+ ("kept out of Discovery and matches") and moves Modo Casal towards its row 27. The question for Apple has to say so. The note in the [Apple assessment](../milestone-2/apple-app-store-investigation.md) and [App stores and the law](couples-mode.md#app-stores-and-the-law) explain it.

**Database.** One new migration, [`20261226120000_let_matches_join_couples_mode.sql`](../../supabase/migrations/20261226120000_let_matches_join_couples_mode.sql), on neither project. It widens how a couple can be made, and replaces four functions: `couple_connection`, `link_couple`, `end_couple_with_friendship`, and Friends' `befriend_room_players`. It also adds the trigger `end_couple_with_match`. No existing migration was edited.

**App.**

- A Modo Casal card on a match's page, and a list of matches next to friends on Modo Casal's page.
- The invitation's text from a match says that accepting doesn't make them friends.
- The confirmation's warning, in `src/components/ui/ConfirmButton.tsx` and `src/lib/coupleEndings.ts`, on the Friends and match pages.
- New texts in all three languages.

**Tests.** 8 new tests:

- 5 in `tests/couples.test.ts`:
  - inviting and accepting between matches;
  - the eligibility checks;
  - removing the match;
  - what a couple depends on;
  - one couple at a time in every order, and the unique key.
- 3 in `tests/coupleWarnings.test.ts`, for when the warning shows.

One existing assertion changed with the rule: inviting a match used to be refused; now it's refused only while discovery is off. `npm test`: 458 tests, all passing.

**Screens in a browser**, checked on 23 December 2026 at 320, 390, 662 and 1280 px, in all three languages, with no page errors:

- Modo Casal's page with an invitation from a match, and the list of matches to invite (without friends, who are listed with the friends, or anyone who already invited);
- a match's page offering Modo Casal;
- the warning when removing the match, or blocking, would end a couple made from it;
- no warning when removing a match whose couple came from a friendship.

## Step 5

View-once photos on Verdade ou Desafio's wheel, taken with the app's private camera. Everything about it is in [view-once-photos.md](view-once-photos.md): consent, the camera, what leaves the phone, opening once, deletion, reports, screenshots, the content, the database, the native apps, the law, and the tests.

**The brief.** The written brief for Step 5 couldn't be found in the project's notes. The step was built from what the project had already recorded:

- the [client feedback assessment](client-feedback-assessment.md): item 3 (a photo seen once), item 7 (a private camera), its security, Apple and acceptance sections;
- the photo segment Step 3 prepared on the wheel.

It takes "private camera" to mean the device's camera inside the app, not video calls, and keeps photos ordinary, because there's no automatic image moderation. [The brief](view-once-photos.md#the-brief) lists the assumptions, which the client approved on 23 December.

### What it does

- **Consent.** Both players agree, for each game, against a versioned notice, and both must be verified adults. Either can withdraw at any time, which deletes waiting photos.
- **The wheel.** The photo segment comes on only for those two. It draws one of 12 new photo prompts, at levels 1 and 2 only.
- **The private camera.** It runs inside the app, with a visible "Camera on" label. It turns off as soon as the photo is taken, or the player leaves. Nothing is saved on the device. Choosing a photo works too.
- **No metadata.** The app sends a new picture, at most 1280 px, without location, date or camera details. The server checks it again and refuses anything else.
- **Opening once.** Only the recipient can open it, once, in the same transaction that marks it opened. There's no preview, and the viewer holds the picture in memory only.
- **Deletion.**
  - Declined, taken back, withdrawn, blocked, or game ended early: deleted at once.
  - Opened: deleted after a 10-minute report window.
  - Unopened: deleted after 24 hours.
  - The two can no longer share photos: deleted within five minutes.
- **Reports** keep the picture for moderators until the report is closed. The sender isn't told.
- **Screenshots** can't be prevented, and the app says so.
- **The native apps** are built without photos: there's no image moderation, and they ask for no camera permission.

### Database and security

One new migration, [`20261227120000_add_view_once_photos.sql`](../../supabase/migrations/20261227120000_add_view_once_photos.sql). No existing migration was changed.

- **Tables.** Two new public tables, consents and photos, which players can't read or change, and two private ones, the pictures and the settings.
- **Functions.** Seven new ones, which check who's asking. Opening locks the photo and returns the picture once.
- **Where the pictures are.** In the database, not in Storage, so opening and deleting happen in one transaction. Deleted pictures can remain in backups, which the privacy notice must say.
- **Switch.** `view_once_photos`, **off**.
- **Clean-up.** The job `delete-old-photos` runs every five minutes.
- **What it needs first.** Everything Step 4 needed, then `add_couples_mode` and `let_matches_join_couples_mode`.

### Tests and checks

| Check                    | Result                                                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` before Step 5 | 458 tests, all passing                                                                                                          |
| `npm test` after Step 5  | 475 tests, all passing                                                                                                          |
| `npm run check`          | Types, lint and formatting pass                                                                                                 |
| `npm run build`          | Passes                                                                                                                          |
| Native build             | `vite build --mode native` passes. No photo function or camera call is in its output; the web build has them                    |
| Races                    | Five photo races on a real PostgreSQL 17.12 server, all held. Step 4's six couple races, run again with 41 migrations, all held |
| Real browser pictures    | Seven JPEGs Chrome made through the app's own code, accepted by the app's and the database's checks alike                       |
| Screens in a browser     | Every photo screen, with a fake camera, at 320, 390, 662 and 1280 px, in all three languages, with no page errors               |

The 17 new tests:

- `tests/viewOncePhotos.test.ts` (13), on a real PostgreSQL database with every migration applied;
- `tests/jpeg.test.ts` (4), comparing the app's and the database's checks on pictures with and without metadata.

Existing tests changed only to include photos, none weakened: `truthOrDareContent.test.ts`, `access.test.ts`, `restrictions.test.ts` and `experiences.test.ts`.

One thing changed after the browser check: the viewer's background is now fully opaque, so nothing on the page behind shows through.

### Still to do, or outside Step 5

- **The test and live projects.** Neither has the migration, and the switch is off.
- **A decision on image moderation**, which needs a paid provider, before the switch is turned on anywhere.
- **The lawyer's view** on consent, the report window, moderators' access, backups and reporting a minor, and **the privacy notice**.
- **The client's review** of the notice and the 12 prompts.
- **The site's `Permissions-Policy`** still blocks the app's camera (`camera=()`). It needs `camera=(self)` when photos are switched on. Until then, players choose a photo.
- **A two-account check on the test project.**
- **The native apps:** a camera permission, `FLAG_SECURE` on Android, and Apple's view, before photos are added there.
- **Unchanged:** the intimate pack is off and out of the native builds, and the full "Kama Sutra" content is still not built.

## Step 5's corrections

Asked for by the client on 23 December 2026, after reviewing Step 5, and done the same day. The details are in [view-once-photos.md](view-once-photos.md).

### Task 1: the camera on the website

- **Before:** the site's `Permissions-Policy: camera=()` blocked the camera everywhere, the development server included.
- **Now:**
  - `npm run dev` and `npm run preview` send the deployed site's own headers, read from `public/_headers`, with `camera=(self)` and without HSTS (`src/lib/securityHeaders.ts`, used by `vite.config.ts`). Frames, other sites, the microphone and location stay blocked.
  - **Production is unchanged:** `public/_headers` and `vercel.json` still say `camera=()`, and a test keeps both the same.
- **The camera check**, at `/camera-check`, is only in the development server and the CAMERA TEST apps. It tries the camera without sending anything.
- See [Where the camera works](view-once-photos.md#where-the-camera-works).

### Task 2: the camera in the native test builds

- **No new dependency.** Capacitor's web view already passes the page's camera request to Android and iOS, so the same private camera works in the apps once they're allowed to ask.
- **Android:** `android/camera-test/` makes a separate debug app, `com.multiplayergamefordating.app.cameratest`, named CAMERA TEST, with the camera permission, built apart from the store app. Release builds and bundles are refused.
- **iOS:** the `ios-camera-test` Codemagic workflow makes a development build, with its own identifier and the camera's purpose string. It's never uploaded.
- **Both** use the test project only, from `.env.native-test.local` or Codemagic's `supabase_camera_test` group. The build refuses the real app's project.
- **The store apps are unchanged.** No camera permission, no photos, no camera check, as before.
- **What the camera does:**
  - it turns off when the Android or iOS app goes to the background (`app-paused`), and when the camera is lost;
  - it shows Take another (or Choose another) and Cancel next to Send;
  - the chooser has no `capture` attribute, so no temporary file.
- See [The Android and iOS apps](view-once-photos.md#the-android-and-ios-apps).

### Task 3: the photo security review

- **Every point asked for** was checked against the code: the [security review](view-once-photos.md#security-review). Three gaps in the tests were closed:
  - an age check that runs out;
  - the report window never giving the picture back;
  - the pictures and the photos agreeing.
- **Answers to the questions asked:**
  - the pictures are in PostgreSQL, not object storage;
  - the ten-minute window doesn't let the recipient get the picture again;
  - "ordinary photos only" can't be enforced by the software.
- **One change:** opening now sends `Cache-Control: no-store`.
- **No retention decision changed.** Real players' photo sharing stays off until moderation and retention are decided.

### Task 4: the feature controls

- **The private camera has its own switch now**, `private_camera`, off.
- **Every control was checked:** view-once photos, Modo Casal, its challenges, the restricted pack, and the camera on the site and in the apps. Each is separate and off, and the database refuses a request made by hand while it's off.
- See [Feature controls](view-once-photos.md#feature-controls).

### Database

- **One new migration:** [`20261228120000_harden_view_once_photos.sql`](../../supabase/migrations/20261228120000_harden_view_once_photos.sql). It adds the `private_camera` switch, off, to `get_feature_availability`, and `no-store` to opening.
- **Nothing else** changes. No existing migration was edited, no function was added, and it's on no project.

### Tests and checks

| Check                             | Result                                                                                                                                                   |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test` before the corrections | 475 tests, all passing                                                                                                                                   |
| `npm test` after                  | **498 tests, all passing**: 23 new, and two existing tests given the new switch                                                                          |
| `npm run test:browser` (new)      | **12 browser tests, all passing**, in Chrome with two fake cameras, every database call answered locally                                                 |
| `npm run check`                   | Types, lint and formatting pass                                                                                                                          |
| Website build                     | `vite build` passes. It has the photos, which the database's switches control, and no camera check                                                       |
| Store native build                | `vite build --mode native` passes. No camera call, no camera check, no photo screens, no intimate pack                                                   |
| CAMERA TEST web build             | `npm run build:camera-test-web` passes. It has the photos and the camera check, the test project only, and no intimate pack                              |
| Android CAMERA TEST app           | Built with Gradle. `aapt2` shows its own identifier and name, `CAMERA`, a camera not required, and a debug build. Release builds and bundles are refused |
| Store Android app                 | Its merged manifests, built into a separate folder, ask only for `INTERNET`. The APKs in `android/app/build` are untouched                               |
| iOS CAMERA TEST app               | **Not run**: it needs Apple's membership and Codemagic. Its workflow is checked by a test                                                                |
| Races                             | Five photo races and six couple races on a real PostgreSQL 17.12, with all 42 migrations, all held                                                       |
| Real phones                       | **Not done**: this computer can't run an emulator, and has no phone                                                                                      |

The new tests:

- `tests/viewOncePhotos.test.ts` (5 more);
- `tests/featureSwitches.test.ts` (5);
- `tests/securityHeaders.test.ts` (4);
- `tests/nativeBuild.test.ts` (9);
- `tests/browser/camera.test.ts` (12).

`tests/experiences.test.ts` and `tests/restrictions.test.ts` now list `private_camera` too. No test was weakened.

### Where things stand

- **Done and checked here:**
  - the camera on the local servers;
  - the camera check;
  - the capture flow: front and back, switching, taking, the preview, Take another, Cancel, Send only when pressed;
  - the camera turning off on every way out;
  - handling a refused, missing or lost camera;
  - the camera under the built app's security policy;
  - the production headers still blocking it;
  - the separate switch;
  - the security review's tests;
  - the Android CAMERA TEST build;
  - the store builds unchanged.
- **Waiting for real phones:** all of the above on Android and iOS hardware. That includes the system's camera question, the camera light, background behaviour, and checking that nothing reaches the gallery. The iOS app hasn't been built yet.
- **In web testing:** the development server and `vite preview`, with the camera, the camera check, and photo turns once the database's switches are on.
- **In native testing:** the CAMERA TEST apps, with the camera, the camera check, and photo turns once the photos' migrations are on the test project and its switches are on.
- **Left out of production:** on the deployed site, the camera (`camera=()`) and the camera check. In the store apps, the photos, the camera, the camera check and the intimate pack. Everywhere, every switch is off.
- **Still needed from outside:**
  - image moderation: a provider, which is paid, and the project owner's approval;
  - the lawyer, on retention, the report window, deleted accounts and backups;
  - the client's review of the notice and the prompts;
  - both migrations applied to the test project, with approval;
  - an Android phone for the APK;
  - for iOS, Apple's developer membership, Codemagic, a registered iPhone, the `.cameratest` identifier and the `supabase_camera_test` group;
  - the project owner's decision to turn anything on.

## Files changed in Step 5's corrections

- **New.**
  - The migration `supabase/migrations/20261228120000_harden_view_once_photos.sql`.
  - `src/lib/securityHeaders.ts`, `src/hooks/useOnLeave.ts`, `src/components/viewOncePhotos/PhotoCapture.tsx` and `src/pages/CameraCheckPage.tsx`.
  - `android/camera-test/`: `camera-test.init.gradle`, `AndroidManifest.xml` and `res/values/strings.xml`.
  - The tests `tests/featureSwitches.test.ts`, `tests/securityHeaders.test.ts`, `tests/nativeBuild.test.ts`, and `tests/browser/` (`camera.test.ts`, `chrome.ts`, `servers.ts`).
- **Changed.**
  - `vite.config.ts`: the local servers' headers, `__CAMERA_CHECK__`, and the camera test build's mode and its check of the Supabase project.
  - `src/lib/nativeBuild.ts`: the two native builds.
  - `src/vite-env.d.ts` and `src/lib/platform.ts`.
  - `src/native/setup.ts`, which sends `app-paused`.
  - `src/services/features.ts`.
  - `PrivateCamera.tsx`, `PhotoTurn.tsx` and `PhotoViewer.tsx`.
  - `src/routes/paths.ts`, `src/routes/router.tsx` and `src/pages/ProfilePage.tsx`.
  - The texts in `src/i18n/locales/*/photos.ts`.
  - `package.json`: `build:camera-test-web` and `test:browser`.
  - `codemagic.yaml`: the `ios-camera-test` workflow, and a comment fixed.
  - `eslint.config.js`, which lets tests call `describe` without waiting for it.
  - `tests/viewOncePhotos.test.ts`, `tests/experiences.test.ts` and `tests/restrictions.test.ts`.
  - [view-once-photos.md](view-once-photos.md), this document, the README, [database.md](../database.md) and [native-apps.md](../native-apps.md).
- **Not in the repository:** `.env.native-test.local`, with the test project's address and publishable key. Git ignores it.

## Step 6

Final integration, verification and the client test package, on 23 December 2026. The details are in their own documents:

| Document                                                                 | What it holds                                                                                                                                 |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [remaining-requirements.md](remaining-requirements.md)                   | The 13 requirements: each one's status, what verified it, and what remains                                                                    |
| [test4-test-project-verification.md](test4-test-project-verification.md) | test.4 against the test project: passwords, age checks, the journeys, live updates, requests, rate limits, the APK                            |
| [test-report.md](test-report.md)                                         | Every test run: automated, races, the six journeys, the old database, without live updates, 30 screens at 6 sizes, security, builds, the APKs |
| [database-changes.md](database-changes.md)                               | The seven migrations, what they build on, the switches, live updates and limits                                                               |
| [test-database-deployment-plan.md](test-database-deployment-plan.md)     | How to apply them to the test project, step by step. Carried out on 23 December 2026                                                          |
| [client-testing-guide-pt-BR.md](client-testing-guide-pt-BR.md)           | For the client, in Brazilian Portuguese: installing and testing the test.4 apps                                                               |

### Task 1: the requirements audit

Each of the 13 requirements was checked from the screen to the database: see [remaining-requirements.md](remaining-requirements.md). Two of them run in the test.3 apps as they are (the look, and 48-hour requests); the rest wait for migrations 36–42 on the test project; photos also wait for image moderation and the lawyer; the full Kama Sutra content isn't built.

### Task 2: end-to-end tests

A **local backend** was built for this step, outside the repository (`C:\Users\root\Documents\multifulgame-local-backend`): PostgreSQL 17.12 with all 42 migrations, PostgREST 14.18, and stand-ins for Supabase's logins and live updates. The app's production build ran against it in Chrome. Journeys A to F: **156 of 156** checks. The same app against a database stopped at 35 migrations, like the test project: flirting fails, as expected, and the rest behaves. See [test-report.md](test-report.md).

### Task 3: the screens

30 screens with real data, at 320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024 and 1366 × 768: 360 screenshots, nothing off the side of the screen. One fix: Discover on short screens. No animated hearts anywhere.

### Task 4: security, data and performance

Every public table has row-level security; every public function has a fixed `search_path`, and none can be called logged out; no private function or table is reachable through the API. The photo storage's advantages and limitations are now in [view-once-photos.md](view-once-photos.md#storage-advantages-and-limitations); nothing about it was changed.

### Task 5: regression and builds

| Check                        | Result                                           |
| ---------------------------- | ------------------------------------------------ |
| `npm run check`              | Pass                                             |
| `npm test`                   | 508 of 508 (498 before)                          |
| `npm run test:browser`       | 12 of 12                                         |
| Races on PostgreSQL 17.12    | 11 of 11                                         |
| Web, store and camera builds | Built; inspected for projects, features and keys |

### Task 6: the Android test package 1.0-test.3

In `C:\Users\root\Documents\multifulgame-test-build-1.0-test.3\`: the standard TEST release and debug APKs (the store build's features, the test project), and the CAMERA TEST APK. Built, signed and inspected; **not installed on a phone**. See [test-report.md](test-report.md#the-android-test-package).

The standard TEST apps are now built in the store build's own mode, pointed at the test project. Built the way test.2 was, they would have held the photos and the intimate pack, which the store build leaves out.

### Defects found and fixed

1. After finishing the profile, Discover said "Finish your profile first" until its next check. `ProfileForm` now reads discovery again.
2. The same for the features: Tic-tac-toe with a match wasn't offered. `ProfileForm` reads them again too.
3. Without live updates, four lists used most of the browsing allowance. They check every 15 seconds then, not 5 (`src/lib/refreshTiming.ts`).
4. At 320 × 568, Discover's buttons started out under the menu. Short screens get a smaller card.

### Where things stand

- **Ready in the test.3 apps now:** the new look, 48-hour requests, and everything from before.
- **Needs migrations 36–42 on the test project, then switches:** flirting, Entre Nós, Verdade ou Desafio, Modo Casal and its challenges.
- **Needs outside decisions:** photos for real players (image moderation, the lawyer), the Kama Sutra content (the client, the lawyer, Apple).
- **Not done here:** any test on a real phone, any iOS build, anything on the remote projects.

## The test project

On 23 December 2026, after Step 6, with the owner's written approval, on the **test** project only (`multifulgame-test`, us-east-2). The live project wasn't changed. Nothing was committed, pushed, deployed or published.

| What                   | Result                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The history before     | 35 migrations, each identical to its file: as expected                                                                                                                                                                                                                                                                                                                                                                                                   |
| Backup, before         | Taken and restored into a throwaway database: every table's rows, every object, the triggers, policies and jobs the same                                                                                                                                                                                                                                                                                                                                 |
| The seven migrations   | Applied with `db push`, no error. **42 of 42** recorded, each identical to its file                                                                                                                                                                                                                                                                                                                                                                      |
| The 16 checks          | **16 of 16**. Security checks all 0. No row lost; existing rows changed only as migration 36 intends (the 8 gestures off)                                                                                                                                                                                                                                                                                                                                |
| Switches               | `quiz`, `truth_or_dare`, `couples_mode`, `couple_activities` **on**. `view_once_photos`, `private_camera`, `ai_provider` off; the intimate pack off. `adult_area` was already on, and was left as it was                                                                                                                                                                                                                                                 |
| Tests with two players | **134 of 134** checks in five journeys covering A to I, two players at once against the real project: logins, Discover, flirting, 48-hour requests and their expiry, Entre Nós, Verdade ou Desafio, Modo Casal, Friends, the card game, Tic-tac-toe, preset messages, in Portuguese with English and with Spanish. **37 live deliveries, all by Realtime**; no rate limit hit; no defect found in the app. Desktop Chrome at a phone's size, not a phone |
| Backup, after          | Taken at 06:20 UTC and restored into a throwaway database: the same, with 42 migrations                                                                                                                                                                                                                                                                                                                                                                  |
| The test.3 APKs        | Unchanged. The release APK works with the updated project as it is: it has the same app files as the ones tested                                                                                                                                                                                                                                                                                                                                         |

The details: [what was done](test-database-deployment-plan.md#what-was-done-on-23-december-2026), with the backups and the switches, and [the tests](test-project-report.md). The client's guide is updated: [client-testing-guide-pt-BR.md](client-testing-guide-pt-BR.md).

**The next migration** needs a number after `20261228120000`: see [the deployment plan](test-database-deployment-plan.md#the-history-now).

## Files changed in Step 6

- **New.**
  - `src/lib/refreshTiming.ts`.
  - The tests `tests/refreshTiming.test.ts`, `tests/finishingProfile.test.ts` and `tests/look.test.ts`.
  - `docs/milestone-3/`: `remaining-requirements.md`, `test-report.md`, `database-changes.md`, `test-database-deployment-plan.md` and `client-testing-guide-pt-BR.md`.
- **Changed.**
  - `src/hooks/useAutoRefresh.ts`, and the four lists that use it for browsing: `CoupleProvider.tsx`, `DiscoveryProvider.tsx`, `QuizProvider.tsx`, `TruthOrDareProvider.tsx`.
  - `src/components/profile/ProfileForm.tsx`.
  - `src/components/discovery/DiscoveryDeck.tsx` and `src/pages/DiscoverPage.tsx`.
  - `android/camera-test/camera-test.init.gradle`: an optional build number (`-PcameraTestBuild=3`); without it, as before.
  - This document, the README, [view-once-photos.md](view-once-photos.md), and short notes in [quiz-content.md](quiz-content.md), [truth-or-dare.md](truth-or-dare.md) and [couples-mode.md](couples-mode.md).
- **No migration** was added or changed in Step 6.

## Files changed in Step 5

- **New.**
  - The migration `supabase/migrations/20261227120000_add_view_once_photos.sql`.
  - The prompts, `src/content/truthOrDare/prompts/photos.ts`.
  - The screens in `src/components/viewOncePhotos/`: the notice, the turn, the private camera, the list, the viewer, and the native builds' stand-in.
  - `src/services/photos.ts`, `src/lib/photoImage.ts`, `src/lib/jpeg.ts`, `src/lib/camera.ts`, and `src/lib/nativeBuild.ts` (what native builds leave out, in one place).
  - The texts in `src/i18n/locales/*/photos.ts`.
  - The tests `tests/viewOncePhotos.test.ts`, `tests/jpeg.test.ts` and `tests/jpegSamples.ts`.
  - `docs/milestone-3/view-once-photos.md`.
- **Changed.**
  - Verdade ou Desafio's content (the photo kind and the segment's text), turn result and game page.
  - `src/services/safety.ts` and `ReportForm.tsx`, for a photo's report reasons.
  - `vite.config.ts` and `src/content/coupleActivities/nativeBuild.ts`, which now read `src/lib/nativeBuild.ts`.
  - `src/types/database.ts`, and the failure messages in all three languages.
  - The four tests named above.
  - This document, the README, [database.md](../database.md), [native-apps.md](../native-apps.md), [truth-or-dare.md](truth-or-dare.md) and a note in the [Apple assessment](../milestone-2/apple-app-store-investigation.md).
