# Designated testers

24 December 2026. **Migration 49 is on the test project** since 19:59 UTC, with the owner's approval ([the record](test-project-migration-49-2026-12-24.md)), and on no other project. **Nothing was granted**, no switch was changed, and the live project wasn't contacted. Granting is a separate approval: [Turning it on for the testers](#turning-it-on-for-the-testers).

Four features are built but switched off on the test project: view-once photos, the private camera, photos in Cartas da Sedução, and Minha curiosidade (questions players write for Entre Nós). Until now a switch was on for every account on the project or for none. This mechanism lets the project's administrators turn these four on **for chosen test accounts only**, so the client's testers can use them while every other account stays as it is.

## Contents

- [How it works](#how-it-works)
- [What it doesn't change](#what-it-doesnt-change)
- [Migration 49](#migration-49)
- [Administering it](#administering-it)
- [The apps: test.8 and test.9](#the-apps-test8-and-test9)
- [What a player can learn](#what-a-player-can-learn)
- [Tests](#tests)
- [On the test project](#on-the-test-project)
- [Turning it on for the testers](#turning-it-on-for-the-testers)

## How it works

Two things are needed for an account to have one of the four features, and only an administrator can write either:

1. **The switch takes testers.** `private.feature_switches` has a new column, `designated_testers`. The database refuses it on any switch other than the four.
2. **The account has a grant** for that feature in the new table `private.feature_testers`. A grant records who it's for, which feature, who granted it and why, and optionally when it expires. It can be revoked at once (`revoked_at`). A revoked or expired grant counts for nothing. An account has at most one grant in force per feature.

**Nothing is automatic.** A new account has no grant. Granting is done by the project's owner, as for every switch and every moderation action. Players have no rights on the table at all, and it has row-level security with no policy.

**`enabled` still means on for everyone.** A switch that's on doesn't need grants. A switch that's off with `designated_testers` on is on only for accounts with a grant in force.

**Shared things need both players to qualify.** This covers:

- photos in a game of Verdade ou Desafio: the photo segment on the wheel, the agreement being useful, sending and opening;
- photos in a game of Cartas da Sedução;
- a written question being asked in a quiz;
- skipping a quiz question.

Writing a question and the camera belong to the player alone. In a game between a tester and someone who isn't one, the photos aren't offered to either, and a question the tester writes for that partner waits and is never asked.

## What it doesn't change

Everything that was needed before still is, for testers too:

- the game's own switch (`truth_or_dare`, `seduction_cards`, `quiz`);
- both players verified adults, for photos;
- both players agreeing, in each game;
- the two still able to play together (no block, suspension or ban);
- the 18+ rules: levels 3 and 4 of the wheel and level 3 of the cards still need both players' strong age check and the area's agreement;
- reports, withdrawing, declining, taking a photo back, and the clean-ups, which work whatever the switches and grants say.

A photo waiting between two players who no longer both qualify (a grant revoked or expired, an age check lapsed, a block) can't be opened. The next clean-up removes it, as when a switch goes off.

**The emergency stops:**

| To stop                             | Do                                                                   |
| ----------------------------------- | -------------------------------------------------------------------- |
| One account's access to one feature | `select private.revoke_feature_tester('<feature>', '<id>', '<who>')` |
| One account's access to all four    | `select private.revoke_feature_tester(null, '<id>', '<who>')`        |
| Every tester's access, at once      | `update private.feature_switches set designated_testers = false`     |
| A feature for everyone, testers too | `enabled` and `designated_testers` both off for that switch          |

Each takes effect on the next request: there's no cache. An app that's open shows the feature until it reads its features again (on its next page load), and the database refuses anything it tries meanwhile.

## Migration 49

`supabase\migrations\20261231150000_add_designated_testers.sql`, after 48 (`add_personalized_quiz_questions.sql`), which it needs. It changes no earlier migration file.

**It adds:**

- the column `private.feature_switches.designated_testers` (default false), limited to the four switches;
- the table `private.feature_testers`, with these rules:
  - the feature is one of the four;
  - **Minha curiosidade only with `app_version_code` 8 or more** (see [the apps](#the-apps-test8-and-test9));
  - an expiry after the grant;
  - revoked with who revoked it, or neither;
  - one grant in force per account and feature;
  - the grant goes when the account is deleted;
- `private.is_feature_tester()`, `private.feature_is_on_for()` and `private.feature_is_on_for_both()`: what the switch checks now ask;
- `private.grant_feature_tester()` and `private.revoke_feature_tester()`: for administrators. Granting checks that the account exists and that the expiry is in the future, and replaces a grant in force. Players can't run any of these;
- `private.card_game_photos_on_for()`: card photos for one player;
- `public.can_skip_quiz_questions(session_id)`: whether a quiz's questions can be skipped. Only the quiz's two players can ask, while they can still play it. Apps from test.9 call it.

**It changes,** each copied from its latest version with only its switch check changed (a generator asserted every change matched exactly once):

- in Verdade ou Desafio: `private.require_photo_player()`, `private.photos_allowed()`, `get_truth_or_dare_photo_consent()` and `private.truth_or_dare_segment_ready()`;
- in Cartas da Sedução: `private.require_card_photo_player()`, `private.card_photos_allowed()` and `private.card_game_photos_for()`;
- in Minha curiosidade: `private.require_quiz_question_player()`, `get_quiz_question_status()`, `invite_to_quiz()` and `submit_quiz_answer()`;
- `get_feature_availability()`: the same 14 rows, each answered for the player who asks.

Everything that calls these follows: sending, opening, the wheel, `get_card_game`, the photo clean-up. After 49, **no function checks any of the four switches for everyone anymore**.

**Rollback:** put back the 14 functions from the migrations named in the file's header. Drop the new functions, the table, the constraint and the column. The header has the list.

## Administering it

On the test project, through `C:\Users\root\Documents\multifulgame-test-ops\guard.mjs`, which refuses the live project. These files are there. On 24 December at 21:11 UTC, a dated copy of the on file was run (`sql\designated-testers-on-2026-12-24.sql`, only `granted_by` filled in). The off file hasn't been run:

| File                                      | What it does                                                                                                                                                                                                                                                                                                                                                                                                 |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `sql\PREPARED-designated-testers-on.sql`  | Takes testers on the four switches and grants them to Ana_Teste, Ben_Test and Carla_Prueba for 72 hours. Minha curiosidade only to a tester whose app version is filled in (empty: not granted, and any older grant revoked). Refuses until the approval's date is filled in, if Davi_Basico or tutra is in the list, if any `enabled` switch would change, or if anyone outside the list would have a grant |
| `sql\PREPARED-designated-testers-off.sql` | Revokes every grant in force and stops the switches taking testers, at once. `enabled` isn't touched                                                                                                                                                                                                                                                                                                         |
| `sql\designated-testers-state.sql`        | Read-only: the four switches, every grant (usernames only), and what the five client accounts get                                                                                                                                                                                                                                                                                                            |

Davi_Basico is left out of the grants on purpose, as the account without them.

**Before granting Minha curiosidade,** each tester confirms the app version on every phone they use (Settings → Apps → TEST · Multiplayergame for dating → version 1.0-test.8 or later). The grant records that version. It's an operational confirmation: the server can't see which app a player uses, because the apps send no version.

## The apps: test.8 and test.9

**test.8 works with it as it is, with no new build.** The app asks the database which features the player has, and the database now answers per player. The same goes for each game's photos. Shown on this computer: the web files of the **signed test.8 release APK** were copied and pointed at the local backend (only the address and public key changed), with migration 49, the four switches off for everyone, and grants:

| Journey                                                   | With test.8  |
| --------------------------------------------------------- | ------------ |
| E: photos and the camera, Verdade ou Desafio, two testers | **40 of 40** |
| H: Cartas da Sedução with a card photo, two testers       | **55 of 55** |
| Q: Minha curiosidade, two testers                         | **46 of 46** |
| T: one tester and one player who isn't                    | **31 of 31** |

E, H and Q ran first on an earlier draft of migration 49, then again on the final one (24 December, 15:41 to 15:51 UTC), with the same results and no unexpected failed request. T ran on the final one. Journey W (the flirt history at six sizes) **fails on test.8 at 1366 × 768 and 1440 × 900** (18 of 20): the newest flirt sits below the window. That's the defect test.9 fixes, not something migration 49 changed.

**The test.9 candidate** (the current source, built after every change) on the same database, with all four features granted to every journey's players: A 21, B 21, C 27, D 33, E 40, F 14, G 12, H 55, Q 46, Q2 27, R 80, S 20, all passed; T 31 of 31; W 20 of 20; and the screens journey, 35 screens at 6 sizes, 36 of 36.

Journey T checked that:

- each is told only about themself;
- neither can read or change the list, and a player without an account is told nothing;
- photos are offered to neither, and agreeing through the API changes nothing;
- granting the second player brings the photos to both, and revoking takes them away at once;
- the tester can write a question for the other, and it's never asked;
- their card game has no photos.

**One limitation in test.8:** Minha curiosidade also brings "Pular pergunta" to every question. test.8 offers it whenever the feature is on for the player. So in a quiz between a tester and someone who isn't one, the tester sees it. If they use it, the database refuses (`invalid_request`, a code test.8 knows), and the app says "Something in that request wasn't right. Refresh the page and try again." The skip isn't kept or sent again, and the quiz goes on. **Workaround for supervised testing:** testers with Minha curiosidade play Entre Nós with each other. Reporting works in every quiz.

**test.9 adds,** on top of the mechanism:

- the app asks `can_skip_quiz_questions` once per quiz and offers "Pular pergunta" only where it works. Journey T: **31 of 31** with the test.9 candidate, the tester not offered it. A database without the function (the test project at 48) answers nothing, and the app behaves as test.8;
- if a skip is refused anyway (a grant revoked mid-quiz), it says "Neste quiz não dá para pular perguntas. Escolha a resposta mais próxima do que você sente." and stops offering it.

**test.9 as built** (`C:\Users\root\Documents\multifulgame-test-build-1.0-test.9\`, not sent), its signed release APK's own web files: on 49 migrations, T 31 of 31 (Skip not offered to the tester), Q 46, E 40, D 33, C 27 and W 20, every check passed. On a copy at the test project's 48 migrations, A, B, C, D, F, R and S passed (R on its second run). With Minha curiosidade then on for everyone there, Q and Q2 passed, with Skip offered as in test.8. The kit's [README](../../../multifulgame-test-build-1.0-test.9/README.md) has the details.

**Older apps (test.7 and earlier) must not get Minha curiosidade.** They can't show a written question: an unknown question id makes them jump to the results, so the player can't answer it. That's why a grant for it needs the confirmed version code, and why a tester's partner must be a tester too for a question to be asked. Photos, the camera and card photos have been in the standard TEST apps since test.6. The standard apps up to test.5 were the store build, without them, and had a separate CAMERA TEST app.

## What a player can learn

The list of testers is never shown or sent to any player. What a player can tell is about their own games: if the photos aren't offered in a game with someone, or a quiz can't be skipped, one of the two isn't a tester for it. That follows from shared features needing both players. It's no more than the game shows them, and it never says which one or why. **No absolute anonymity is promised** for Minha curiosidade either: in a quiz for two, the other can work out who wrote a question.

## Tests

- `tests/designatedTesters.test.ts`, 11 tests:
  - the table and functions hidden from players;
  - only the four switches;
  - a grant giving nothing until its switch takes testers;
  - two testers, one, and none, in Verdade ou Desafio;
  - a missing agreement, a block and a suspension;
  - revoking, with the clean-up;
  - expiry;
  - the switches still deciding first;
  - card photos for two testers and for a mixed pair;
  - Minha curiosidade: the version rule, versions 7 and none refused, insertion and skipping only between testers, revocation, and `can_skip_quiz_questions`;
  - deleting an account.
- **It found a real gap while being written:** a grant for Minha curiosidade without a version was accepted, because SQL treats a NULL check as passing. Fixed in the migration (`coalesce`), and tested.
- `tests/access.test.ts` (RLS everywhere, nothing writes in a read-only function, private stays private, the count of player functions now 147) and `tests/restrictions.test.ts` (the new function decided for suspended players: refused) pass.
- On real PostgreSQL 17, through the real API server (PostgREST) and the app in Chrome, on the local backend `C:\Users\root\Documents\multifulgame-local-backend\`: the journeys above, with `JOURNEY_TESTERS=…` (`journeys\testers.mjs` grants with the administrators' own function). See [test-report.md](test-report.md).

## On the test project

**Applied on 24 December 2026, 19:59:04 to 19:59:07 UTC,** with the owner's approval, following the [deployment plan](final-test-deployment-plan.md) for one migration: the target verified, a backup and its restore check, the history compared (48 the same, 49 only here), the dry run (49 only), the push, the checks, and a backup after with its restore check. Everything passed: 49 migrations, nothing pending, the checklist 16 of 16, every row kept, the security sweep unchanged, no grant, every switch as it was, and every function the older apps call still there. Then, on a local restore of the backup after, the permission rules: **178 of 178**. The details: [test-project-migration-49-2026-12-24.md](test-project-migration-49-2026-12-24.md).

Right after migration 49, the test project's switches stayed as they were: 10 on; the four and `ai_provider` off; `designated_testers` false on all 15. Since the activation (21:11:22 UTC), `designated_testers` is true on the four, with `enabled` still false on them, and 9 grants are in force (see [Turning it on for the testers](#turning-it-on-for-the-testers)).

Before that, the three prepared files were tried on a local copy of all 49 migrations (PGlite, the e-mail guard set aside for made-up local accounts): refused while `truth_or_dare`, `seduction_cards` or `quiz` is off; then 12 grants for the three accounts, the four switches taking testers, and no switch changed for everyone; run again, still 12 (each grant replaced); the state file read them, with Davi_Basico and tutra getting none of the four; the off file revoked all 12 and changed no switch for everyone; and the on file refused when one of the four was already on for everyone. The on file was then made stricter (the blanks, a version per tester, Davi_Basico and tutra refused, the grants in force counted), and tried again on the restore of the test project's backup after 49: refused with the blanks; filled in with versions 9, 8 and none, 11 grants, Minha curiosidade for the first two only; with all three, 12, and the same 12 when run again.

## Turning it on for the testers

**Done on 24 December 2026, at 21:11:22 UTC, with the owner's approval:**

- **The grant:** photos, the camera and card photos for Ana_Teste, Ben_Test and Carla_Prueba, until **27 December, 21:11:22 UTC** (18:11:22 in Brasília).
- **Minha curiosidade:** granted to nobody. Every Android sign-in of the three dates from before test.6 existed and is still signed in, so no version could be verified.
- **The age checks:** the three strong checks were renewed at 21:12:25 UTC, which opens the 18+ area until 25 December, 21:12:25 UTC.
- **On the real test backend,** with the test.9 APK's own web files: every check of the app passed.

The record: [test-project-activation-testers-2026-12-24.md](test-project-activation-testers-2026-12-24.md).

**The procedure,** for Minha curiosidade once the versions are confirmed, or for another round. Nobody is assumed to have test.9: test.8 is enough for all four features, and test.9 only adds the better "Pular pergunta".

1. **Each tester confirms their app version** on every phone they'll use: Settings → Apps → TEST · Multiplayergame for dating → version. `1.0-test.8` is 8, `1.0-test.9` is 9. A tester who doesn't confirm, or has an older app, stays empty: they get the photos, the camera and the card photos, not Minha curiosidade.
2. **The age checks, a separate decision:** photos need only the basic check, which the three have. The 18+ area and level 3 need the strong one, which lasts 24 hours. It was renewed for the three at 21:12:25 UTC on 24 December, until 21:12:25 UTC on 25 December. Each renewal is its own approval (`sql\PREPARED-renew-strong-checks-ana-ben-carla.sql`).
3. **In `sql\PREPARED-designated-testers-on.sql`, fill in** `granted_by` with the approval's date, and each tester's version (`{"Ana_Teste": 9, "Ben_Test": 8, "Carla_Prueba": null}`, for example). Nothing else.
4. `node guard.mjs verify`; a backup (`node backup.mjs test-<date>-before-testers`) and its restore check (`node restore-check.mjs test-<date>-before-testers`).
5. **The grant:** `node guard.mjs write -f sql/PREPARED-designated-testers-on.sql designated-testers-on`. It says how many grants it made and until when.
6. **The reads:** `node guard.mjs ro -f sql/designated-testers-state.sql` and `node guard.mjs ro -f sql/access-five-49-2026-12-24.sql`. Expected: Ana_Teste, Ben_Test and Carla_Prueba have the photos, the camera and the card photos, and Minha curiosidade where a version was filled in; Davi_Basico and tutra none of the four; the other 9 features as before; the 10 switches on for everyone the same.
7. **The testers play with each other.** A photo, a card photo or a written question needs two testers in the same game; with Davi_Basico, none of them appears, on purpose.
8. **At the end, or at once if anything is wrong:** `node guard.mjs write -f sql/PREPARED-designated-testers-off.sql designated-testers-off` revokes every grant. The grants also end by themselves after 72 hours; another round is another approval.

What doesn't change: the agreements in each game, the age checks, blocks, reports and suspensions all still apply, and the four features stay off for every other account.
