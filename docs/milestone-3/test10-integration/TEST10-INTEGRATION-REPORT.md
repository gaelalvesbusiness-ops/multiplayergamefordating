# test.10 on the TEST project: integration results

25 December 2026 (UTC). For the project owner. Internal: it names the TEST project, record ids of synthetic accounts and local paths, so it is not for the client. Updated after your approvals; the first version, which stopped for approval, is summarized in the appendices.

**Status:** done within your approvals.

- **test.10 was tested against the TEST server**, at TEST's 49 migrations, using the web files packaged in the delivery APK. All six journeys passed: **215 of 215 checks**.
- **Rubi is off on TEST** (decision D). The documents now describe her real state.
- **Migration 50 was not applied** (decision B). The isolated push folder and the evidence are kept.
- **No age check was renewed** (decision C). Every journey finished before the strong checks expire at 21:12:25 UTC.
- **No unexpected security or database issue occurred.**
- **What was not touched:** production; any migration; Git (nothing was committed, pushed or merged); the client (nothing sent); the test.9 package.

These runs used real browsers against the real TEST server. They are **not a physical-device test**: no phone, real camera or second network was involved.

---

## 1. Results

| Journey                | What it covers                                                                                                                                                                                         | Accounts           | Result                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------ | ------------------------------------------------------------------- |
| J15 (test.10 copy)     | Verdade ou Desafio at level 4; live written answer; view-once photo with Chrome's made-up camera; opened once; sender can't open it; withdrawal; feature availability of all four accounts             | Ana + Ben          | first run **11/16**; after fixing the script, **40/40** (section 4) |
| J16 (test.10 copy)     | Cartas da Sedução at Provocative; optional card photo; opened once; Carla reports it; live answer                                                                                                      | Ben + Carla        | **33/33**                                                           |
| J17 (test.10 copy)     | permissions: tester with non-tester; Davi's attempts through the API refused; Minha curiosidade refused for everyone; exactly 3 of 116 accounts have the photo grants                                  | Ben + Davi (+ Ana) | **35/35**                                                           |
| J18 (test.10 copy)     | Entre Nós live; offline answer sent on reconnecting; resume in a new browser; no "Pular pergunta" or Minha curiosidade                                                                                 | Ana + Carla        | **18/18**                                                           |
| J20 (new)              | Modo Casal from a friendship, live; the catalogue at 49 migrations; the 12 Kama Sutra drafts; the restricted pack absent; a session of 3 draws, none from `kama_sutra`; layout at 390, 662 and 1280 px | Ana + Ben          | **48/48**                                                           |
| J19 (test.10 copy)     | every route as Davi, at a phone's size, in Portuguese; plus the served build, the 3 catalogue routes, and `/dev/moderation` not in the build                                                           | Davi               | **41/41**                                                           |
| **Total** (final runs) |                                                                                                                                                                                                        |                    | **215/215**                                                         |

**Verdict:** test.10 works against TEST without migration 50. This closes the one gap the first version left open: test.10's own files had never run on a 49-migration database.

On 49 migrations, the catalogue's progress read is refused as "function not found" (PGRST202). The app shows its quiet note instead, and nothing else is affected. Journey 20 counted 20 such refusals and **no other page problem**.

## 2. Your decisions, as applied

|     | Decision                                                                                    | What was done                                                                                                                                                                                                                        |
| --- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| A   | Journeys 15–20 with test.10 on TEST, without migration 50; the four synthetic accounts only | done: section 1. Every write is listed in section 3; nothing unrelated was deleted                                                                                                                                                   |
| B   | Don't apply migration 50 yet                                                                | not applied. TEST still records 49 migrations, each with SQL identical to the repo's. The push folder `multifulgame-test-ops\push-50` (migrations 1–50, hashes in `sums-push-50.txt`) and the dry-run evidence are kept (appendix A) |
| C   | No automatic renewal; finish before the expiry                                              | no renewal. The journeys ran from 04:12 to 04:43 UTC; the strong checks expire at 21:12:25 UTC                                                                                                                                       |
| D   | Rubi off on TEST; documents corrected; provider configuration kept                          | `ai_companion` OFF at 04:08:51 UTC. `private.ai_settings` unchanged (provider `mock`, test replies allowed); the function's settings untouched. The client documents and the AI guide were corrected (section 8)                     |

## 3. Every write to TEST, in order

| UTC               | Operation                                                                                               | Written                                                                                                                                                                                                                                                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 04:05:58–04:08:27 | `backup.mjs test-2026-12-25-before-test10-journeys` (it only reads), then `restore-check.mjs`: **PASS** | nothing on TEST; the backup is in `multifulgame-backups`                                                                                                                                                                                                                                                                                                  |
| 04:08:51          | `guard.mjs write -f sql/disable-ai-companion-2026-12-25.sql`                                            | one row: `private.feature_switches.ai_companion` set to off. The script refuses to run unless exactly 10 switches are on before, 9 after, the ordinary switches stay on and the provider settings stay unchanged                                                                                                                                          |
| 04:12:42–04:14:06 | J15, first run                                                                                          | a Verdade ou Desafio game, Ana + Ben, at level 4, with photo agreements; 1 turn, which stalled on partner's choice. The journey's clean-up ended the game (`left`)                                                                                                                                                                                        |
| 04:16:33–04:19:23 | J15, second run                                                                                         | a Verdade ou Desafio game, Ana + Ben (`87f1be56…`), level 4, 19 turns, 1 written answer (synthetic text), photo agreements and Ben's withdrawal. One view-once photo (`6a3b3df7…`, test pattern, 1280×1280 JPEG, no Exif), opened once; its picture was deleted by the clean-up job after 04:29:08. The game was ended by the journey                     |
| 04:19:42–04:21:24 | J16                                                                                                     | a card room and game, Ben + Carla, at Provocative; a written answer. One card photo by Ben (`d9bce70c…`, test pattern), opened by Carla, then **reported by her**: it joined her report about Ben that was already open (`ac8fb37a…`), with no new report and no block. **Its picture is kept for review, by design.** The room was closed by the journey |
| 04:21:35–04:23:44 | J17                                                                                                     | a Verdade ou Desafio game and a card room, Ben + Davi, both closed by the journey. Every refused attempt wrote nothing                                                                                                                                                                                                                                    |
| 04:23:55–04:25:10 | J18                                                                                                     | an Entre Nós quiz, Ana + Carla, played to the end, with answers chosen from the quiz's options; status `completed`                                                                                                                                                                                                                                        |
| 04:25:17–04:26:48 | J20                                                                                                     | a couple, Ana + Ben (`33a80e27…`), linked from their friendship; both agreed to the challenges; a session (`96191b5c…`) with 3 draws (done, skipped, done), then ended. Ana undid the link through the app. The couple is now `ended`, and undoing it removed its sessions (0 left)                                                                       |
| 04:27:01–04:43:07 | J19                                                                                                     | page loads only                                                                                                                                                                                                                                                                                                                                           |
| all journeys      |                                                                                                         | request counters, and the four accounts' sign-ins. Sign-outs used the local scope only                                                                                                                                                                                                                                                                    |

Nothing was written to the database directly by the journeys. Every record above was made by the synthetic players through the app.

## 4. The first J15 run, and the changes to the journey scripts

**First J15 run: 11 of 16.**

- **Four checks** failed because the journey still expected `ai_companion` on, and decision D had turned it off at 04:08:51.
- **The fifth** stopped the run. The first spin landed on "partner's choice", whose turn waits in status `choosing` for the other player. The script only handled turns in status `open`, so the next spin button never appeared, as the app intends.
  - This gap has been in the script since 24 December. It went unseen because last night's spins never landed on partner's choice.
  - It is not an app fault: the database allows a `choosing` turn to be skipped, and journey 17 already skips every turn.

Both were fixed in the copy, and the whole journey was rerun under a new name, so the first run's output is kept. The rerun passed 40/40.

**The changes.** No check was removed or loosened.

| Script                                       | Change                                                                                                                                                                 |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `journey-15-t10.mjs`                         | "test.9" wording; `ai_companion` now expected **off**; a partner's-choice turn (`choosing`) is chosen and skipped like an open one                                     |
| `journey-16-t10.mjs` to `journey-18-t10.mjs` | "test.9" wording only                                                                                                                                                  |
| `journey-19-t10.mjs`                         | wording; **added** checks for the served build (main file `index-Dmpx_8xL.js`), `/couple/activities` and two activity pages, and `/dev/moderation` showing "not found" |
| `journey-20.mjs`                             | new: Modo Casal and the catalogue. It adds a strict check that **no page problem** occurs other than the expected PGRST202 refusals                                    |

Copies are in `evidence/stage-a/journeys/`. The originals in `multifulgame-test-ops\journeys` are unchanged.

## 5. Photo delivery and live updates

| Event                                               | test.9 on TEST (24 Dec)                                       | **test.10 on TEST (25 Dec)**                    |
| --------------------------------------------------- | ------------------------------------------------------------- | ----------------------------------------------- |
| Verdade ou Desafio: "Ana sent a photo" reaches Ben  | broadcast 2,877 ms after the action; on screen after 9,839 ms | **broadcast 393 ms; on screen 804 ms**          |
| Cartas da Sedução: "Ben sent a photo" reaches Carla | 331 ms; 789 ms                                                | **368 ms; 789 ms**                              |
| Written answer, Verdade ou Desafio                  | —                                                             | 291 ms; 886 ms                                  |
| Written answer, cards                               | —                                                             | 301 ms; 915 ms                                  |
| Modo Casal invitation, acceptance, dashboard, undo  | —                                                             | 210–287 ms; 831–1,251 ms                        |
| Couples' activity drawn, on the partner's screen    | —                                                             | about 1,000 ms; about 1,005 ms, all three draws |

Every live delivery came through Realtime, and none had to fall back to polling.

The couples' draws arrive about 1 second after the action, against about 0.3 seconds for the other events. They are still well within the journeys' limits; this is an observation, not a failure.

These are browser figures on this computer's network. **Phones have not been measured.**

## 6. TEST before and after

|                          | Before (04:12)                                                                                    | After (04:43)                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| Migrations               | 49, identical SQL; 50 and 51 local only                                                           | same                                                         |
| Switches                 | 10 on, `ai_companion` among them                                                                  | 9 on: `ai_companion` off since 04:08:51, otherwise identical |
| AI provider settings     | `mock`, test replies allowed                                                                      | same, kept                                                   |
| Tester grants            | Ana, Ben, Carla: photos, camera, card photos until 27 Dec 21:11:22 UTC; Minha curiosidade: nobody | same                                                         |
| 18+ area (strong checks) | Ana, Ben, Carla until 25 Dec 21:12:25 UTC; Davi none; tutra lapsed                                | same                                                         |
| Security sweep           | no table without RLS, no view, no function without a fixed search path                            | same                                                         |
| Open games               | Entre Nós Ben + Carla (the client's, 23 Dec)                                                      | same; left alone                                             |
| Photo pictures kept      | —                                                                                                 | 4, all of **reported** photos; none waiting                  |

The evidence is in `evidence/stage-a/before-*.txt` and `after-*.txt`.

## 7. Unexpected events

1. **The nightly clean-up ended the client's Verdade ou Desafio game between Carla and Ana**, at 03:50 UTC, before any approved write. Its reason is `inactive`, with no player recorded.
   - The job is designed to end games nobody has played for a day.
   - Nobody else was using the accounts: their last sign-in before today's journeys was my own run on 24 Dec at 23:02.
   - The client's test report now says so.
2. **The first J15 run stalled** on a journey-script gap (section 4).
3. **No security or database issue.** Every guarded write ran with its checks. The security sweep and the grants are unchanged.

## 8. Documents corrected

| Document                                     | Change                                                                                                                                                                                                                                                                                                                                      | Where                             |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `AI-COMPANION-CONFIGURATION.md`              | TEST's real history: published 14 Dec; on with the test provider 15–25 Dec; **off since 25 Dec 04:08 UTC**; provider configuration kept; not to be turned on again without approval. Steps 1–2 marked as already done on TEST, with how to turn it back on. "Not verified" now lists only phones, a real provider, and test.10 with Rubi on | repo, client folder, final folder |
| `CLIENT-FEATURE-SUMMARY-UPDATE.md`           | Rubi on TEST; test.10 checked on the TEST server in browsers; "O que fizeram" not checked there                                                                                                                                                                                                                                             | same                              |
| `REMAINING-CLIENT-DECISIONS.md`              | Rubi off on TEST as well                                                                                                                                                                                                                                                                                                                    | same                              |
| `ANDROID-TESTING-INSTRUCTIONS.md`            | test.10 on the TEST server: verified (6 journeys, 215 checks), in browsers                                                                                                                                                                                                                                                                  | same                              |
| `EM-DESENVOLVIMENTO.md`                      | Rubi; "O que fizeram" shows a quiet note until the server change                                                                                                                                                                                                                                                                            | client folder                     |
| `RELATORIO-DE-TESTES.md`                     | new section with the six results and the photo times; the first J15 run in the "what went wrong" table; Rubi off; the client's game ended by the nightly job; what the tests left on TEST                                                                                                                                                   | client folder                     |
| `GUIA-DE-TESTES.md`, `RESUMO-DAS-FUNCOES.md` | one sentence each: the tests repeated on 25 Dec with test.10's files                                                                                                                                                                                                                                                                        | client folder                     |
| `CHECKLIST-DOIS-CELULARES.md`                | rows 1.5 and 1.6 in order                                                                                                                                                                                                                                                                                                                   | client folder                     |

The client folder's `SHA256SUMS.txt` (125 files) and the final folder's `CHECKSUMS-SHA256.txt` (2,356 files) were regenerated. Only the changed files differ, and every file verifies. The credential scan found nothing, and the APK is unchanged (`cf75615a…6907f`).

## 9. Still open

See `OUTSTANDING-CLIENT-DECISIONS.md`. In short:

- **The 18+ window.** It ends at 21:12:25 UTC today. If the client tests later, the higher levels need a renewal you approve, ideally timed with their test, and the documents' dates will need updating.
- **Migration 50.** For the catalogue's "O que fizeram" on TEST, whenever you decide (appendix A).
- **Rubi.** She stays off on TEST until you approve turning her on.
- **Git.** This phase's documents and the corrected client documents were uncommitted at the end of the phase. They were committed later the same day, with the owner's approval, in `75a9ff8` (see `../technical-closure/TECHNICAL-CLOSURE-REPORT.md`). Nothing was pushed or merged.
- **Sending.** The client folder can go once you have decided the 18+ window (`FINAL-CLIENT-DELIVERY-REVIEW.md`).

---

## Appendix A: migration 50, kept for later

**What it is.** `20270101120000_add_couple_activity_catalogue.sql`, unchanged since `da46b63`. It adds:

- an **inactive** `kama_sutra` pack (sort order 3);
- its 12 activities, which can never be drawn, because draws need both the activity and its pack active;
- `public.get_couple_activity_progress(couple_id)`: a read-only function, `security definer`, with an empty search path, executable by authenticated users only. It checks the `couple_activities` switch and the player, membership and the joined couple, and counts one `conversation` request.

It adds no table, column, policy, trigger, Realtime or Storage change, and changes no player data.

**Why a plain push is wrong.** A plain `db push` from the repo would also apply migration 51, the development-only moderation console.

**How to apply it, when approved:**

1. **Before:**
   - `guard.mjs verify`, then `compare-history.mjs`;
   - the conflict checks of `test10-compat-2026-12-25.sql`, which must all be 0;
   - `fingerprint.sql`;
   - `backup.mjs test-<date>-before-50`, then `restore-check.mjs`, which must PASS.
2. **Check the push folder:** `push-50` must still match `sums-push-50.txt`.
3. **Dry run:** `node guard.mjs cli db push --workdir C:/Users/root/Documents/multifulgame-test-ops/push-50 --skip-vault --dry-run`. It must list only `20270101120000_add_couple_activity_catalogue.sql`. It did at 03:08 UTC today (`evidence/dry-run-push-50-2026-12-25.txt`).
4. **Apply:** the same command with `--yes` instead of `--dry-run`.
5. **After:**
   - `compare-history.mjs`: 50 recorded with identical SQL, 51 local only;
   - a checklist: the pack inactive with 12 activities; the function's definer, search path and grants;
   - a fingerprint diff showing only those changes;
   - a smoke test inside a transaction that is rolled back;
   - the security sweep, with switches and grants unchanged;
   - `backup.mjs test-<date>-after-50`, then the restore check;
   - then J20 with progress checks added, and J19.
6. **Undo, if ever needed:** leave it (the pack is inactive); or write a new forward migration that drops the function and deletes the 13 rows, which needs its own approval; or, as a last resort, a full restore, which loses later TEST data.

## Appendix B: the compatibility findings (first version, all read-only)

- **Calls and tables.** test.10 calls 144 database functions, and TEST had 143 of them. Only `get_couple_activity_progress` (migration 50) was missing. All 6 tables read directly were present.
- **No Storage.** The app uses no Supabase Storage; photos are kept in database tables.
- **Realtime.** The channels `player`, `couple` and `room` are the same as test.9's, and `realtime.messages` has 5 policies.
- **Pack list.** The app sends `['essentials','kama_sutra']`. `join_couple_session` and `set_truth_or_dare_together` keep only the packs that exist. Journey 20 confirmed that both players' stored packs were `["essentials"]`.
- **The AI function.** `ai-companion` is deployed on TEST, and answered a GET with its own 405.

## Evidence

The folder `evidence/` holds the following.

- **Phase 1:**
  - `test10-compat-2026-12-25.txt`, `ai-state-2026-12-25.txt`, `test10-plan-state-2026-12-25.txt`;
  - `area-until-2026-12-25.txt`, `designated-testers-state-2026-12-25.txt`, `open-games-2026-12-25.txt`;
  - `compare-history-2026-12-25.txt`, `dry-run-push-50-2026-12-25.txt`;
  - `apk-checks-2026-12-25.txt`, `scan-kit-2026-12-25.txt`.
- **Decision D:** `switches-after-rubi-off-2026-12-25.txt`.
- **Stage A:**
  - `stage-a/before-*.txt` and `stage-a/after-*.txt`, including the photo clean-up check, the pictures kept and the switches;
  - `stage-a/journeys/`: every journey's output and the scripts that ran.
- **Elsewhere:**
  - the full journey results, with screenshots, in `multifulgame-test-ops\results\journey-*-t10*` and `journey-20`;
  - the log in `multifulgame-test-ops\log\ops.log`.
