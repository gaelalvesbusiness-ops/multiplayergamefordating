# The test project's migration 49: the record of 24 December 2026

On the evening of 24 December 2026, with the owner's approval, migration 49 (`20261231150000_add_designated_testers.sql`, [designated testers](designated-testers.md)) was applied to the **test project only**. A verified backup was made before and after, and each was restored on this computer. No switch was turned on, nothing was granted, no account, password or age check was changed, and the live project was never contacted.

**The approval, in short:** migration 49 on the test project, and the backups and checks around it. It doesn't cover turning on switches, granting testers, renewing age checks, changing passwords or accounts, other migrations, or deploying or sending anything.

## Summary

| What          | Result                                                                                     |
| ------------- | ------------------------------------------------------------------------------------------ |
| Target        | `ciagvzclbkjyucjjtzco`, "multifulgame-test", us-east-2, healthy                            |
| Before        | 48 migrations; local folder 49; only 49 pending; nothing unexpected                        |
| Backup before | `test-2026-12-24-before-49`, checksums OK, restore check **PASS**                          |
| Applied       | 49 alone, at 19:59:04 to 19:59:07 UTC, exit 0                                              |
| After         | **49 migrations**, the same SQL in both columns, nothing pending                           |
| Checklist     | **16 of 16** true                                                                          |
| Data          | Every table's rows the same; one new table, empty                                          |
| Security      | The sweep is identical before and after: no table, function or role opened                 |
| Switches      | The 15 unchanged, with the same times; the new `designated_testers` column false on all 15 |
| Grants        | None                                                                                       |
| Older apps    | Every function test.3 to test.9 call is there, unchanged, and players may call it          |
| Backup after  | `test-2026-12-24-after-49`, checksums OK, restore check **PASS**                           |
| On a copy     | The permission rules, **178 of 178** checks, on a local restore of the backup after        |
| Live project  | Not contacted                                                                              |

All times are UTC. Every command went through `C:\Users\root\Documents\multifulgame-test-ops\guard.mjs`, which always adds `--remote=ciagvzclbkjyucjjtzco` and refuses the live project. The log is `multifulgame-test-ops\log\ops.log`, with the approval noted at 19:59:04 and the results at 20:04:26. The outputs named below are in `multifulgame-test-ops\out\`.

## 1. Before (read-only, 19:54 to 19:58)

- **Target:** `node guard.mjs verify` returned `{"ref":"ciagvzclbkjyucjjtzco","name":"multifulgame-test","region":"us-east-2","status":"ACTIVE_HEALTHY"}`.
- **History:** 48 migrations, `20261210120000` to `20261231140000`. `compare-history.mjs` found all 48 with the same SQL as this folder's files, and 49 as the only local one. The dry run listed 49 alone (`push-dry-run-49.txt`).
- **Switches:** exactly as in the [activation record](test-project-activation-2026-12-24.md), with the same `updated_at` times (the table in [section 4](#the-switches-unchanged)).
- **None of 49's objects existed.** The 12 functions it replaces existed once each.
- **Accounts:** 116, all `@example.com` (113 on 24 December at 11:04, plus the three made-up accounts of that day's journeys). The intimate pack inactive, 8 clean-up jobs, 5 policies on `realtime.messages`.
- **The schema fingerprint:** 2,195 objects, identical to the one taken after 43 to 48 (0 differences). The security sweep was identical too.
- **The five client accounts** (Ana_Teste, Ben_Test, Carla_Prueba, Davi_Basico, tutra): each had 9 of the 14 features, none of the four restricted ones.
- Outputs: `preflight-49-2026-12-24.txt`, `fingerprint-test-before-49.json`, `security-sweep-before-49.txt`, `compare-history-before-49.txt`, `access-five-before-49.txt`, `age-state-five-before-49.txt`.

## 2. The backup before

`node backup.mjs test-2026-12-24-before-49`, 19:55:31 to 19:57:57: 9 files in `C:\Users\root\Documents\multifulgame-backups\test-2026-12-24-before-49\`, the app's dump 1,108,852 bytes with 1,493 entries. Its `SHA256SUMS.txt` checked OK. Restored into a throwaway PostgreSQL on this computer (`restore-check.mjs`): 2,195 of 2,195 objects, every table's row count the same, the switches the same. **PASS**. The 13 constraint differences are brackets only, as in every earlier check.

## 3. Applying it

The migration was read before the push (sha256 `db8e1a99940196da349d19fbcaf340747b75a74dcd1c4e069c2c9aac03a74641`). Outside its function bodies it only adds the `designated_testers` column (default false) with its check, and the grants table with row-level security on. It deletes no data.

`node guard.mjs cli db push --skip-vault --yes`, 19:59:04 to 19:59:07, exit 0. It applied 49 alone (`push-49.out`).

## 4. After

- **History:** 49 in both columns, the same SQL (49 is 29 statements); the dry run said up to date.
- **The checklist** (`sql\check-after-49-2026-12-24.sql`), **16 of 16** true:
  - the column's default false, and false on all 15 switches; its check constraint;
  - the grants table with row-level security on, no rows, no privilege for `anon` or `authenticated`, no policy;
  - the new functions there with an empty `search_path`; the private ones not callable by the API roles; `can_skip_quiz_questions` callable by signed-in players only;
  - the 12 replaced functions callable by players only;
  - the four features off; nobody passing the tester check; card photos on for nobody.
- **Rows:** all 74 tables the same, plus `private.feature_testers` with 0. Among them: 116 accounts, 116 profiles, 63 matches, 6 friendships, 10 couples, 32 game sessions, 13 quizzes with 55 answers, 19 Verdade ou Desafio games with 56 turns, 48 Tic-tac-toe games, 1 view-once photo record, 16 reports, 14 blocks, 110 age checks, 37 card turns, 24 written answers.
- **The fingerprint:** 2,195 → 2,228. 12 functions changed, each with the same arguments, result, security, volatility and settings; 45 objects added (11 columns, 10 constraints, 19 functions, 1 function grant, 3 indexes, 1 table). Nothing removed.
- **Security:** the sweep identical to before.
- **The five client accounts:** the same 9 of 14 features as before.
- **The older apps:** the functions each app calls (test.3, test.4 and test.5 109, test.6 128, test.7 134, test.8 142, test.9 143) are all there, players may call each, and no argument changed. Before 49, test.9 was missing only `can_skip_quiz_questions`.
- **A smoke test** as the accounts, rolled back: Ana_Teste's Minha curiosidade status says off; Ben_Test can't skip in the open Ben and Carla quiz; Carla_Prueba's photo agreement in the open Ana and Carla game is false.
- Outputs: `compare-history-after-49.txt`, `push-dry-run-after-49.txt`, `check-after-49.txt`, `snapshot-after-49.json`, `fingerprint-diff-49.txt`, `security-sweep-after-49.txt`, `access-five-after-49.txt`, `app-functions-after-49.txt`, `smoke-after-49.txt`.

### The switches, unchanged

| Switch                        | On  | Since (UTC)     | Takes testers |
| ----------------------------- | --- | --------------- | ------------- |
| `discovery`                   | yes | 15 Dec 11:57:35 | no            |
| `tic_tac_toe`                 | yes | 15 Dec 11:57:35 | no            |
| `adult_area`                  | yes | 15 Dec 11:57:35 | no            |
| `ai_companion`                | yes | 15 Dec 11:56:17 | no            |
| `quiz`                        | yes | 23 Dec 04:35:57 | no            |
| `truth_or_dare`               | yes | 23 Dec 04:35:57 | no            |
| `couples_mode`                | yes | 23 Dec 04:35:57 | no            |
| `couple_activities`           | yes | 23 Dec 04:35:57 | no            |
| `seduction_cards`             | yes | 24 Dec 11:49:36 | no            |
| `game_responses`              | yes | 24 Dec 12:00:01 | no            |
| `view_once_photos`            | no  | 24 Dec 13:27:04 | no            |
| `private_camera`              | no  | 24 Dec 13:27:04 | no            |
| `card_game_photos`            | no  | 24 Dec 11:04:15 | no            |
| `personalized_quiz_questions` | no  | 24 Dec 11:04:15 | no            |
| `ai_provider`                 | no  | 15 Dec 10:53:05 | no            |

## 5. The backup after

`node backup.mjs test-2026-12-24-after-49`, 20:01:41 to 20:04:08: 9 files in `C:\Users\root\Documents\multifulgame-backups\test-2026-12-24-after-49\`, the app's dump 1,121,160 bytes with 1,514 entries. Checksums OK. Restore check **PASS**: 2,228 of 2,228 objects, 49 migrations, every row count the same, the grants table empty.

## 6. The permission rules, on a copy

The backup after was restored into a PostgreSQL on this computer (port 54397, deleted afterwards) and the rules were tried with the test accounts, **178 of 178** checks passed. Nothing in it touched the test project. Output: `authorization-local-after-49.txt`.

- **The prepared grant file** refuses while its date is blank; filled in, it grants the three testers what was asked and nothing to anyone else; run again, it doesn't double anything.
- **Two testers** (Ana and Ben): a photo sent and opened once in Verdade ou Desafio, and a second opening shows nothing; a card photo; the camera; a written question in Entre Nós; skipping.
- **A tester with a non-tester** (Ben and Davi): no photos in their games, Davi can't write questions, nothing to skip.
- **Two non-testers:** nothing of the four.
- **Expired, revoked, blocked, suspended, no agreement, no age check:** each takes the feature away, removes a waiting photo where one was, and refuses what it should (`photo_age_check_needed`, `photos_not_allowed`, `level_unavailable`, `account_restricted`).
- **Older apps:** a grant of Minha curiosidade needs version 8 or later; a version claimed by the app is ignored.
- **The emergency switch:** `designated_testers` off removes every grant's effect at once; the off file revokes them all and changes no switch for everyone.
- **Changed requests:** an ordinary account, or one not signed in, can't read or write the grants or call the private functions, and forged claims give nothing. It can't agree, send or read in other players' games, or write straight into the photo and question tables.

## The test accounts' age checks

Read only, not changed. The strong checks of Ana_Teste, Ben_Test and Carla_Prueba lapsed at 13:46:28 on 24 December, and tutra's at 15:26:02. Their basic checks stand, and Davi_Basico has a basic one only. Photos need only the basic one; the 18+ area and level 3 need the strong one. Renewing is a separate approval (`sql\PREPARED-renew-strong-checks-ana-ben-carla.sql`).

## Not done

- **No grant:** `sql\PREPARED-designated-testers-on.sql` wasn't run. It's prepared: it refuses until the approval date and each tester's confirmed app version are filled in. See [designated testers](designated-testers.md#turning-it-on-for-the-testers).
- No switch changed, no age check renewed, no password changed, no account deleted, no other migration.
- Nothing deployed, built or sent, nothing committed. The live project wasn't contacted.
