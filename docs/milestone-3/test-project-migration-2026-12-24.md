# The test project's migrations 43 to 48: the record of 24 December 2026

On 24 December 2026, with the owner's approval of parts 5 to 8 of the [deployment plan](final-test-deployment-plan.md), the six pending migrations were applied to the **test project only**. A verified backup was made before and after. No switch was turned on, no account or age check was changed, and the live project was never contacted.

**The approval, in short:** the test project only. Verify its identity, inspect it read-only, back it up, check the backup by restoring it on this computer, apply 43 to 48, run the checks, back it up again, and update these documents. It doesn't cover turning on switches, renewing age checks, changing accounts or deploying anything.

**Afterwards, the same day:** `seduction_cards` was turned on at 11:49:36 UTC and `game_responses` at 12:00:01 UTC, under a separate approval, and the integration journeys ran against the test project. See [test-project-activation-2026-12-24.md](test-project-activation-2026-12-24.md). At 13:27:04 UTC `view_once_photos` and `private_camera` were turned off, with the owner's approval ([photos off](test-project-activation-2026-12-24.md#then-the-photos-turned-off)). The switch states below are those at 11:05 UTC.

## Summary

| What          | Result                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------ |
| Target        | `ciagvzclbkjyucjjtzco`, "multifulgame-test", us-east-2, healthy                            |
| Before        | 42 migrations; local folder 48; 6 pending, as expected; nothing unexpected                 |
| Backup before | `test-2026-12-24-before-43-48`, restore check **PASS**                                     |
| Applied       | 43 to 48, in order, at 11:04:10 UTC, with no error                                         |
| After         | **48 migrations**, the same in both columns, nothing pending                               |
| Checklist     | **17 of 17** true                                                                          |
| Data          | Every table's rows the same; only the documented additions                                 |
| Security      | The sweep is identical before and after: no table, function or role opened                 |
| Switches      | The 11 unchanged (same times); the 4 new ones **off**                                      |
| Backup after  | `test-2026-12-24-after-43-48`, restore check **PASS**                                      |
| Live project  | Not contacted                                                                              |
| Age checks    | Read only, not changed: see [the test accounts' age checks](#the-test-accounts-age-checks) |

All times are UTC. Every command went through `C:\Users\root\Documents\multifulgame-test-ops\guard.mjs`, which always adds `--remote=ciagvzclbkjyucjjtzco` and refuses the live project. The log is `multifulgame-test-ops\log\ops.log`. The outputs named below are in `multifulgame-test-ops\out\`.

## 1. The target

`node guard.mjs verify` returned `{"ref":"ciagvzclbkjyucjjtzco","name":"multifulgame-test","region":"us-east-2","status":"ACTIVE_HEALTHY"}`. The live project is `vtlxjkrtalbkkmfvoidy` in us-west-2, and nothing was sent to it.

## 2. The state before (read-only, 10:47 UTC)

Read in read-only transactions (`sql\preflight-43-48-2026-12-24.sql`, output `preflight-43-48-2026-12-24.txt`):

- **History:** 42 migrations, from `20261210120000` to `20261228120000`. `compare-history.mjs` found the 42 recorded with the same SQL as this folder's files. The only local-only ones were the six, `20261229120000` to `20261231140000`, all sorting after the last recorded one. `migration list` agreed. Output: `history-before.2026-12-24.json`.
- **Switches:** the 11 exactly as read at 05:37, with the same `updated_at` times.
- **None of the objects of 43 to 48 existed** (0 found). All 8 tables they build on existed.
- The intimate pack was inactive. 113 accounts, all `@example.com`. 6 clean-up jobs. 5 policies on `realtime.messages`.
- **The schema fingerprint:** 1,798 objects, identical to the one taken after migrations 36 to 42 on 23 December (0 differences). Compared with this computer's own database at 42, the only differences were 113 grants to `service_role` that Supabase adds by default.

No discrepancy was found, so the work went on.

## 3. The migrations, reviewed before the push

- **The files were not changed.** Their SHA-256 sums are in `migrations-43-48.sha256` (43 `44c7ae3f…6314`, 44 `104b256d…8d6d`, 45 `d2ac8e99…cfc3`, 46 `a2113740…73ce`, 47 `eb717cfd…c5c3`, 48 `19b548ac…b974`).
- **Nothing in them deletes data.** Every `delete` in the six is inside a function body: they run later, for clean-up jobs and players' own actions.
- **Two functions are dropped and recreated**, both in migration 45: `get_truth_or_dare_turns(uuid)` and `get_card_game_turns(uuid)`. They come back at once, in the same transaction, with the same argument and one more column (`responses`). An app that doesn't read that column is unaffected.
- **Nothing new could be used during the push.** Each migration creates its switch **off**, in the same transaction as the feature. Between 44 and 47, card photos also needed `seduction_cards`, which was off. `db push` runs each migration in its own transaction, and the six took about 17 seconds.

**The earlier apps, on this computer first.** Test.7's code (from its source backup) was run against the local backend at 48 migrations, with the test project's switches and the four new ones off. Every journey passed: A 21 of 21, B 21 of 21, C 27 of 27, D 33 of 33, E 40 of 40, F 14 of 14, the classic card game 10 of 10. Journey D once logged 3 extra "couple not found" reads after a couple had ended. Run again on 42 and on 48, it logged only its intended refusal, so this is a timing race in the journey, not the migrations. The guards in those functions are the same at 42 and 48. Results: `multifulgame-local-backend\results\*.test7-on-48.out`.

## 4. Backup and restore check before

- **Backup** `C:\Users\root\Documents\multifulgame-backups\test-2026-12-24-before-43-48\`, 11:01 to 11:03 UTC. It is a new folder: nothing was overwritten. Nine files, with `SHA256SUMS`. The app's dump is 905,065 bytes (1,233 entries).
- **Restore check** (`node restore-check.mjs test-2026-12-24-before-43-48`, 11:03 UTC): restored into a throwaway PostgreSQL 17 on 127.0.0.1:54398, then deleted. **RESULT: PASS.**
  - 60 tables, every row count the same. Migrations 42. Switches the same.
  - Fingerprint 1,798 of 1,798. 8 constraints differ only in their brackets.
  - 5 `realtime.messages` policies, 6 clean-up jobs, 3 triggers on accounts.
- **What a backup doesn't hold:** login sessions and refresh tokens (482 and 485 rows), which are temporary. Storage, which is empty.
- **Some key counts:**
  - 113 accounts, 113 identities, 113 profiles, 107 age checks;
  - 60 matches, 6 friendships, 7 couples (2 members);
  - 23 card games, 137 conversations (272 messages);
  - 11 quizzes (35 answers), 17 games of Verdade ou Desafio (40 turns), 48 games of Jogo da Velha;
  - 1 view-once photo, 13 reports.
- Output: `restore-check-test-2026-12-24-before-43-48.txt`.

The security sweep before (`security-sweep-before-43-48.txt`) was clean: every row 0, and `service_role` can't read the photo images.

## 5. The push

1. **Dry run** at 11:03:44 UTC. It listed exactly the six, in order.
2. **Push** at 11:04:10 UTC with `node guard.mjs cli db push --skip-vault --yes`. Exit code 0. It printed "Applying migration …" six times:
   1. `20261229120000_add_seduction_cards.sql`
   2. `20261229130000_add_photos_to_card_game.sql`
   3. `20261230120000_add_game_responses.sql`
   4. `20261231120000_revise_game_answers.sql`
   5. `20261231130000_add_card_game_photos_switch.sql`
   6. `20261231140000_add_personalized_quiz_questions.sql`

   The four new switches were created off, between 11:04:13 and 11:04:15. Output: `push-43-48.out` and `push-43-48.err`.

No reset, no repair, no `--include-all`.

## 6. Validation

- **History:** `compare-history.mjs` gives 48 recorded on the test project and 48 in this folder, all with the same SQL (`history-after-43-48.json`). A second dry run says `upToDate: true`.
- **The checklist query** (`multifulgame-local-backend\checks\final-phase-check.sql`, read-only, 11:04 UTC): **17 of 17 true** (`check-after-43-48.txt`):

| #   | Check                                                                                                        | Result |
| --- | ------------------------------------------------------------------------------------------------------------ | ------ |
| 1   | The 4 new switches exist, and all are off                                                                    | true   |
| 2   | The 4 new public tables exist, each with row-level security on                                               | true   |
| 3   | Players can't write the new tables directly; logged-out visitors can't read them                             | true   |
| 4   | Players can't read answers or written questions directly                                                     | true   |
| 5   | The 7 new private tables exist, out of players' reach                                                        | true   |
| 6   | Every player function exists, runs as its owner, with a fixed empty `search_path`                            | true   |
| 7   | Logged-in players can run them; logged-out visitors can't                                                    | true   |
| 8   | All 116 prompts say how they're answered: 65 text, 22 both, 4 choice, 1 confirmation, 12 photo, 12 in person | true   |
| 9   | Only 5 prompts show both answers at the same moment                                                          | true   |
| 10  | The 60 seduction cards are there; 106 of their 110 options take a written answer                             | true   |
| 11  | The triggers for blocks, distance, finished card turns and written questions exist                           | true   |
| 12  | The clean-up jobs for old answers and old written questions are scheduled                                    | true   |
| 13  | Reports can now be about an answer or a written question                                                     | true   |
| 14  | The written questions' category is there, out of every quiz's mix                                            | true   |
| 15  | The limit is 2 written questions a day, counted in America/Sao_Paulo                                         | true   |
| 16  | Nothing was sent before the switches: no answer, no written question                                         | true   |
| 17  | The 100 quiz questions are unchanged                                                                         | true   |

## 7. Integrity

**Rows** (`snapshot-after-43-48.json`): 63 tables became 74, and none disappeared. Every existing table has the same number of rows, except two, both expected:

- `private.feature_switches`: 11 → 15, the four new switches.
- `public.quiz_categories`: 10 → 11, the `custom` category for written questions.

The new tables:

- public: `seduction_cards` (60), `card_game_turns` (0), `game_round_responses` (0), `quiz_custom_questions` (0);
- private: `seduction_card_settings` (1), `game_response_settings` (1), `quiz_question_settings` (1), `seduction_card_decks` (0), `quiz_question_allowance` (0), `quiz_question_preferences` (0), `quiz_question_reports` (0).

Accounts, profiles, matches, friendships, couples, games, conversations, quizzes and reports are all as before. Clean-up jobs: 6 → 8 (`delete-old-game-responses`, `delete-old-quiz-questions`).

**The schema fingerprint** went from 1,798 to 2,195 objects: 416 added and 19 changed or removed (`fingerprint-diff-43-48.txt`):

- **15 functions:** 14 have new bodies with the same arguments and result:
  - `announce_truth_or_dare_photo`, `delete_old_photos`, `draw_truth_or_dare_prompt`, `mark_ready`;
  - `complete_turn`, `draw_card`, `restart_game`;
  - `get_couple_history`, `get_couple_insights`, `get_feature_availability`;
  - `invite_to_quiz`, `submit_quiz_answer`, `report_player`, `resolve_truth_or_dare_turn`.

  `get_truth_or_dare_turns` gained the `responses` column.

- **2 columns:** `game_id` in `view_once_photos` and `view_once_photo_consents` may now be empty. A photo can belong to a card game instead of Verdade ou Desafio. Every existing row keeps its value.
- **2 constraints widened:** the switch names (+4) and the report contexts (+ an answer, + a written question).
- **No policy, table grant or function grant was removed.**

**Security** (`security-sweep-after-43-48.txt`) is identical to before:

- 0 public tables without row-level security, and 0 views in `public`;
- 0 functions without a fixed `search_path`;
- 0 public functions visitors can run, and 0 private functions an API role can run;
- 0 tables visitors can touch, and 0 tables players can write directly;
- 0 private tables an API role can read;
- `service_role` can't read the photo images.

**Live updates** (`access-after-43-48.txt`): row-level security is on for `realtime.messages`, with its 5 policies. The publication has no tables, as intended since `send_live_updates_privately`: the app uses private channels only. Card photos are off: `private.card_game_photos_on()` returns false.

**What players can use** (`get_feature_availability()`, read as Ana_Teste and as Davi_Basico inside a transaction that was rolled back):

- **On:** `adult_area`, `ai_companion`, `couple_activities`, `couples_mode`, `private_camera`, `quiz`, `tic_tac_toe`, `truth_or_dare` and `view_once_photos`.
- **Off:** `seduction_cards`, `game_responses`, `personalized_quiz_questions`, `seduction_card_photos` and `seduction_card_camera`.

**The earlier apps** (`app-functions-after-43-48.txt`). Every database function each test build calls was listed from its built code, and checked against the test project:

| Build  | Functions it calls | Missing before | Missing after | Arguments changed |
| ------ | ------------------ | -------------- | ------------- | ----------------- |
| test.3 | 109                | 0              | 0             | 0                 |
| test.4 | 109                | 0              | 0             | 0                 |
| test.5 | 109                | 0              | 0             | 0                 |
| test.6 | 128                | 12             | 0             | 0                 |
| test.7 | 134                | 18             | 0             | 0                 |
| test.8 | 142                | 26             | 0             | 0                 |

"Missing before" are the newer builds' calls for the features of 43 to 48. They answered "not found", and the app hid those features. Now every call of every build exists, with the same arguments.

**How far the earlier apps go,** as documented in the [plan](final-test-deployment-plan.md#what-the-testers-see-at-each-stage):

- With the new switches off, test.3 to test.8 work as before.
- With `seduction_cards` and `game_responses` on, test.7 keeps its own older lists:
  - it offers a written answer on 93 card options, not 106;
  - on 16 prompts it shows the old sentence saying that both answers appear together. Only the sentence is wrong.
- **Test.7 and earlier can't show a written question**, so `personalized_quiz_questions` must wait until every tester has test.8.

## 8. The switches

| Switch                        | Before (10:47) | After (11:05) | Changed?                |
| ----------------------------- | -------------- | ------------- | ----------------------- |
| `adult_area`                  | on             | on            | no (still 15 Dec 11:57) |
| `ai_companion`                | on             | on            | no (still 15 Dec 11:56) |
| `ai_provider`                 | off            | off           | no (still 15 Dec 10:53) |
| `couple_activities`           | on             | on            | no (still 23 Dec 04:35) |
| `couples_mode`                | on             | on            | no (still 23 Dec 04:35) |
| `discovery`                   | on             | on            | no (still 15 Dec 11:57) |
| `private_camera`              | on             | on            | no (still 23 Dec 16:21) |
| `quiz`                        | on             | on            | no (still 23 Dec 04:35) |
| `tic_tac_toe`                 | on             | on            | no (still 15 Dec 11:57) |
| `truth_or_dare`               | on             | on            | no (still 23 Dec 04:35) |
| `view_once_photos`            | on             | on            | no (still 23 Dec 16:21) |
| `seduction_cards`             | didn't exist   | **off**       | created off, 11:04:13   |
| `game_responses`              | didn't exist   | **off**       | created off, 11:04:14   |
| `card_game_photos`            | didn't exist   | **off**       | created off, 11:04:15   |
| `personalized_quiz_questions` | didn't exist   | **off**       | created off, 11:04:15   |

Outputs: `switches-before-43-48.txt` and `switches-after-43-48.txt`. Also unchanged: the intimate pack (inactive) and `ai_provider` (off: no paid AI).

## 9. Photos and the camera

`view_once_photos` and `private_camera` are on, as the owner decided on 23 December ("always on"). The migrations didn't change them.

| App                            | View-once photos and the camera                                                                                                  |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| TEST test.6, test.7 and test.8 | **Available now**, in Verdade ou Desafio only, once both players agree to photos in that game. Both players need test.6 or later |
| The CAMERA TEST app            | The same                                                                                                                         |
| TEST test.3 to test.5          | No photos: those apps don't have the feature                                                                                     |
| Any app, in Cartas da Sedução  | **Not available**: card photos need `seduction_cards`, `view_once_photos` and `card_game_photos`, and two of the three are off   |

The migrations didn't make photos reach anyone new. Card photos remain a separate decision.

## The test accounts' age checks

Read only, at 10:49 UTC and again at 11:09 UTC, with the same results (`sql\age-state-five-2026-12-24.sql`, outputs `age-state-five-before-43-48.txt` and `age-state-five-after-43-48.txt`). **No age check was renewed, added or changed.** The 18+ area asks for a strong check ("high") from the last 24 hours, and the agreement.

Two different things depend on an age check:

- **Discover, matches and the games** need a valid age check. None of these five checks has an expiry date, so this doesn't lapse.
- **The 18+ area**, levels 3 and 4 of the wheel and level 3 of the cards need a strong check from the last 24 hours, and the agreement. This lapses.

| Account      | Latest check            | Discover, matches, games | 18+ area open until (UTC) | Agreement | 18+ area now |
| ------------ | ----------------------- | ------------------------ | ------------------------- | --------- | ------------ |
| Ana_Teste    | strong, 23 Dec 13:46:28 | yes, no expiry           | **24 Dec 13:46:28**       | given     | yes          |
| Ben_Test     | strong, 23 Dec 13:46:28 | yes, no expiry           | **24 Dec 13:46:28**       | given     | yes          |
| Carla_Prueba | strong, 23 Dec 13:46:28 | yes, no expiry           | **24 Dec 13:46:28**       | given     | yes          |
| Davi_Basico  | basic, 15 Dec 10:56:47  | yes, no expiry           | never: a basic check      | not given | no           |
| tutra        | strong, 23 Dec 15:26:02 | yes, no expiry           | 24 Dec 15:26:02           | not given | **no**       |

(Ana, Ben and Carla also have an earlier strong check of 15 December. The latest one counts.)

**Two earlier statements were wrong, and are corrected:**

- **Discover doesn't close at 13:46.** Earlier wording in the [audit](final-milestone-audit.md) and the kit's README said all four accounts would need a renewal to use Discover. Only the 18+ area closes. Both now say so.
- **tutra can't enter the 18+ area now**, though the strong check is still in its window. The account hasn't given the area's agreement. A player gives it in the app. That isn't a change to the age check, but it is a change to a test account, so it isn't done here.

After 13:46:28 UTC (and 15:26:02 for tutra), testing levels 3 and 4 of the wheel, level 3 of the cards or the 18+ area needs a renewal. A renewal is a write to the test project, with its own approval.

## 10. Backup and restore check after

- **Backup** `C:\Users\root\Documents\multifulgame-backups\test-2026-12-24-after-43-48\`, 11:06 to 11:08 UTC. It is a new folder, with `SHA256SUMS`. The app's dump is 1,091,139 bytes (1,493 entries).
- **Restore check** (11:08 UTC): **RESULT: PASS** (`restore-check-test-2026-12-24-after-43-48.txt`).
  - 71 tables, every row count the same. Migrations 48. The 15 switches the same, the 4 new ones off.
  - Fingerprint 2,195 of 2,195. 13 constraints differ only in their brackets.
  - 8 clean-up jobs and 5 `realtime.messages` policies.

This is the starting point if testing has to be repeated. Both backups hold the test accounts' data: they stay on this computer, are never shared or uploaded, and are deleted 30 days after the migrations have been working.

## 11. The live project

**Untouched.** No command named it: the guard always targets the test project and refuses the live one. By the records, it still has 27 migrations. It isn't part of this plan.

## 12. What comes next

**Each step is a separate approval**, a write to the test project:

1. **`seduction_cards` on.** It changes nothing for anyone who doesn't choose the new deck. Then check it in the app on two phones with test.8 ([plan 11.3](final-test-deployment-plan.md#11-integration-tests)).
2. **`game_responses` on.** Answers in Verdade ou Desafio and in the cards, when the two are apart. Check it on two phones ([plan 11.4](final-test-deployment-plan.md#11-integration-tests)).
3. **`personalized_quiz_questions` on**, only once every tester has test.8 ([plan 11.5](final-test-deployment-plan.md#11-integration-tests)).
4. **`card_game_photos`**: only if the owner decides, separately.
5. **If 18+ testing is needed after 13:46:28 UTC:** renew the strong age checks of the made-up accounts, with their own approval.

Each step's command is in the [plan](final-test-deployment-plan.md#9-turning-on-the-ordinary-features). Turning a switch back off is the rollback, and it is immediate.

## 13. Is test.8 ready?

**Ready for controlled integration testing on the test project**, with made-up accounts:

- everything test.7 had: the look, flirting with its fix, Entre Nós, Verdade ou Desafio, its photos and the camera;
- Modo Casal, friends and invitation links, the three languages.

The server now has everything test.8 calls. **But it isn't fully ready for the client yet:**

- **Three features are still switched off:** Cartas da Sedução, answers in the game and Minha curiosidade. Card photos are off too. They will appear only after the approvals of [12](#12-what-comes-next).
- **None of this has been tried on a phone yet.** Neither test.8 nor its new features have been installed or used on a real phone or an emulator, here or on the test project.
- **The client folder must be remade.** `C:\Users\root\Documents\multifulgame-client-delivery-1.0-test.8\` was built before the migrations, and its guides still say the server isn't updated. It was left as it is. Remake it under a new name before sending anything; the guides in this folder are already updated.

## Files

- **Queries** (read-only), in `multifulgame-test-ops\sql\`:
  - `preflight-43-48-2026-12-24.sql`
  - `age-state-five-2026-12-24.sql`
  - `access-after-43-48-2026-12-24.sql`
- **Outputs**, in `multifulgame-test-ops\out\`, the `*-43-48*` and `*2026-12-24*` files named above.
- **Backups**, in `C:\Users\root\Documents\multifulgame-backups\`:
  - `test-2026-12-24-before-43-48\`
  - `test-2026-12-24-after-43-48\`
- **Log:** `multifulgame-test-ops\log\ops.log`. It has the backups, both dry runs, the push and a closing note at 11:09:16 UTC. The guard records dry runs under "CLI WRITE" too, though they change nothing.
- **Compatibility runs,** in `multifulgame-local-backend\`:
  - `compat-test7-on-48.sh` and `app-dist-test7\`;
  - `results\*.test7-on-48.out`.
