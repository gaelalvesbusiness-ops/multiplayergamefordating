# The test project's designated testers: the activation record of 24 December 2026

On the evening of 24 December 2026, with the owner's approval, the [designated-tester mechanism](designated-testers.md) of migration 49 was used on the **test project only**:

- **Grants:** photos, the camera and card photos for Ana_Teste, Ben_Test and Carla_Prueba, for 72 hours.
- **Minha curiosidade:** granted to nobody, because no tester's installed app version could be verified.
- **Age checks:** the three testers' strong age checks were renewed with the existing 24-hour testing mechanism.
- **Testing:** the features were tried on the real test backend with the web files of the signed test.9 release APK.

Nothing else changed:

- no migration was applied;
- no switch was turned on for everyone;
- no password, account, basic age check or consent was changed;
- the live project was never contacted;
- nothing was deployed, published or sent.

**The approval, in short:** activation on the test project only, for Ana_Teste, Ben_Test and Carla_Prueba, for 72 hours. It covered `view_once_photos`, `private_camera` and `card_game_photos`, plus `personalized_quiz_questions` only for confirmed compatible versions. It also covered renewing the three strong age checks with the 24-hour mechanism, integration testing with test.9's own files, and an updated client folder.

Davi_Basico, tutra, every other account and every new account stay excluded. It doesn't cover other migrations, production, deploying, publishing, sending anything to the client, overwriting APKs or paid services.

## Summary

| What           | Result                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Target         | `ciagvzclbkjyucjjtzco`, "multifulgame-test", us-east-2, healthy                                                                                              |
| Before         | 49 migrations, the same SQL as this folder, nothing pending; the switches as in the [migration 49 record](test-project-migration-49-2026-12-24.md); no grant |
| App versions   | **None verified.** The three testers' Android sign-ins all date from before test.6 existed, and are still signed in. So nobody got Minha curiosidade         |
| Backup before  | `test-2026-12-24-before-activation`, 9 of 9 checksums, restore check **PASS**                                                                                |
| Grants         | **9**, at 21:11:22 UTC: 3 features × 3 testers, until **27 December, 21:11:22 UTC** (18:11:22 in Brasília)                                                   |
| Switches       | `designated_testers` true on the four; `enabled` unchanged (10 on, 5 off)                                                                                    |
| Who has them   | Out of 116 accounts, exactly 3 for each of the three features, **0** for Minha curiosidade; Davi_Basico and tutra none                                       |
| Emergency stop | Rehearsed in a transaction that was rolled back: every feature at 0 at once, and Ana told so; everything back after the rollback                             |
| Age checks     | 3 strong checks at 21:12:25 UTC; the 18+ area open to the three until **25 December, 21:12:25 UTC** (18:12:25 in Brasília)                                   |
| Integration    | Journeys 15 to 18 on the test.9 APK's web files: every check of the app passed; four failed checks were mistakes in the journey scripts                      |
| Photo clean-up | The opened photo's picture deleted by the 21:35 run; the reported card photo's picture kept for review, by design                                            |
| Final state    | As after the grant; no test game of this phase left open                                                                                                     |
| Live project   | Not contacted                                                                                                                                                |

All times are UTC unless Brasília is named; Brasília is UTC−3. Every command went through `C:\Users\root\Documents\multifulgame-test-ops\guard.mjs`. The guard always adds `--remote=ciagvzclbkjyucjjtzco` and refuses the live project. The log is `multifulgame-test-ops\log\ops.log`, with:

- the approval noted at 21:11:19;
- the grant at 21:11:20;
- the rehearsal at 21:12:07;
- the renewal at 21:12:23;
- the journeys from 21:19 to 21:37;
- the results at 21:40:00.

The outputs named below are in `multifulgame-test-ops\out\`.

## 1. Before (read-only, 21:06 to 21:10)

- **Target:** `node guard.mjs verify`, healthy.
- **History:** 49 migrations, `20261210120000` to `20261231150000`. `compare-history.mjs` found all 49 the same as this folder's files, and the dry run was up to date (`compare-history-before-activation.txt`, `push-dry-run-before-activation.txt`).
- **Switches:** exactly as in the migration 49 record, with the same `updated_at` times: 10 on, `ai_provider` and the four off, `designated_testers` false on all 15.
- **Grants:** none. **Accounts:** 116, all `@example.com`. Nobody passed any of the four features.
- **Open games of the three:** only the ones left from the owner's phone test of 23 December (a quiz between Ben and Carla, and a Verdade ou Desafio, a card room and a Jogo da Velha room between Ana and Carla). They were left alone.
- Outputs: `preflight-activation-2026-12-24.txt`, `access-five-before-activation.txt`, `age-state-five-before-activation.txt`.

### The installed app versions

The brief asked to verify each tester's installed version from the evidence, and not to assume an APK is installed because it was built. The server can't see the app version: the apps don't send one. The only evidence is the sign-ins recorded by the authentication service, whose browser identity marks the Android app (`; wv)`):

| Account      | Android app sign-ins (UTC)                               | Since                        |
| ------------ | -------------------------------------------------------- | ---------------------------- |
| Carla_Prueba | 23 Dec 14:32:32, 23 Dec 15:55:12, 24 Dec 00:42:04        | No activity; still signed in |
| Ben_Test     | 23 Dec 14:36:41                                          | No activity; still signed in |
| Ana_Teste    | 23 Dec 15:50:53 (active until 16:51:55), 23 Dec 16:36:27 | No activity; still signed in |
| Davi_Basico  | 23 Dec 21:43:16                                          | No activity; still signed in |

Every one of these is from before test.6 was built (24 December, 02:11 UTC). So these phones ran test.4, test.5 or the CAMERA TEST app, all older than test.8. They are still signed in, and an older app can't show a written question.

**No tester's version could be verified, so Minha curiosidade wasn't granted to anyone**, and the confirmation is asked of the owner (each phone, each account). The run copy's `testers` value stayed `{"Ana_Teste": null, "Ben_Test": null, "Carla_Prueba": null}`. The output: `android-sessions-2026-12-24.txt`.

## 2. The backup before

`node backup.mjs test-2026-12-24-before-activation`, from 21:07:50 to 21:10:19, to `C:\Users\root\Documents\multifulgame-backups\test-2026-12-24-before-activation\`. It holds 9 files and `SHA256SUMS.txt`, and all 9 checksums are OK (`checksums-before-activation.txt`).

`node restore-check.mjs test-2026-12-24-before-activation` gave **PASS**: 2,228 of 2,228 objects, 49 migrations and 15 switches restored (`restore-check-test-2026-12-24-before-activation.txt`).

## 3. The grant (21:11:20 to 21:11:23)

`sql\designated-testers-on-2026-12-24.sql` is the run copy of `sql\PREPARED-designated-testers-on.sql`, which is unchanged. It has a dated header, and only `granted_by` is filled in, as `owner, approved 2026-12-24`. The testers' versions stayed empty.

It ran with `node guard.mjs write -f sql/designated-testers-on-2026-12-24.sql designated-testers-on` and exited 0 (`designated-testers-on-2026-12-24.txt`).

| Account      | `view_once_photos`    | `private_camera`      | `card_game_photos`    | `personalized_quiz_questions`       |
| ------------ | --------------------- | --------------------- | --------------------- | ----------------------------------- |
| Ana_Teste    | until 27 Dec 21:11:22 | until 27 Dec 21:11:22 | until 27 Dec 21:11:22 | not granted (version not confirmed) |
| Ben_Test     | until 27 Dec 21:11:22 | until 27 Dec 21:11:22 | until 27 Dec 21:11:22 | not granted (version not confirmed) |
| Carla_Prueba | until 27 Dec 21:11:22 | until 27 Dec 21:11:22 | until 27 Dec 21:11:22 | not granted (version not confirmed) |
| Davi_Basico  | none, on purpose      | none                  | none                  | none                                |
| tutra        | none                  | none                  | none                  | none                                |

In Brasília, the grants run from 24 December, 18:11:22, to **27 December, 18:11:22**.

The four switches took testers at 21:11:22 (`designated_testers` true), and `enabled` stayed false on them. No other switch changed.

The reads afterwards (`designated-testers-state-after-grant.txt`, `who-has-it-after-grant.txt`, `switches-after-grant.txt`, `grant-times-2026-12-24.txt`):

- 9 grants in force;
- out of 116 accounts, exactly the three pass each of the three features, and nobody passes Minha curiosidade;
- the other 10 features are as before for the five client accounts.

### The emergency stop, rehearsed

`sql\emergency-off-rehearsal-2026-12-24.sql` ran from 21:12:07 to 21:12:10, inside a transaction that was **rolled back** (`emergency-off-rehearsal-2026-12-24.txt`). It set `designated_testers` false on the four switches. At once:

- all four features dropped to 0 accounts;
- Ana_Teste's own `get_feature_availability` said false for the photos, the camera, card photos, the card camera and Minha curiosidade.

After the rollback, the state was back: 3, 3, 3 and 0.

The real stop is `sql\PREPARED-designated-testers-off.sql`, which revokes every grant and stops the switches taking testers. It hasn't been run.

## 4. The age checks (21:12:23 to 21:12:26)

`sql\PREPARED-renew-strong-checks-ana-ben-carla.sql` was run unchanged (`renew-strong-checks-2026-12-24-evening.txt`). It is the existing testing mechanism: one made-up high-assurance check per account (provider `made-up-for-testing`). It refuses anything but exactly these three `@example.com` accounts.

The 18+ area's own setting decides how long a strong check lasts, 24 hours (`check_valid_hours`), and it wasn't changed.

| Account      | Strong check        | The 18+ area open until                     |
| ------------ | ------------------- | ------------------------------------------- |
| Ana_Teste    | 24 Dec 21:12:25 UTC | **25 Dec 21:12:25 UTC** (18:12:25 Brasília) |
| Ben_Test     | 24 Dec 21:12:25 UTC | **25 Dec 21:12:25 UTC** (18:12:25 Brasília) |
| Carla_Prueba | 24 Dec 21:12:25 UTC | **25 Dec 21:12:25 UTC** (18:12:25 Brasília) |

What the age checks look like now (`age-state-five-after-renewal.txt`, `renewal-times-2026-12-24.txt`):

- `can_enter_area` is true for the three. Their area agreement was already given, and nothing was accepted for them.
- The basic checks weren't touched.
- Davi_Basico keeps only his basic check, and tutra's strong check (from 23 December) is still lapsed. Neither was changed.

## 5. Integration on the real test backend

The test.9 release APK (SHA-256 `5692ca25…2176`) was extracted with Windows `tar`. Its 54 web files refer only to the test project. They were served unchanged on `localhost:4183` and driven in Chrome. The phone camera was simulated with Chrome's fake camera (`--use-fake-device-for-media-stream`), which shows a test pattern.

**This isn't a phone test:** no physical device was used, and test.9 hasn't been on a real phone yet.

Each journey used the real accounts, through the test project's own API and Realtime. The results are in `multifulgame-test-ops\results\journey-15` to `journey-18`.

| Journey | What                                                                                        | Result                                                         |
| ------- | ------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| 15      | Verdade ou Desafio, Ana (pt-BR) and Ben (en): photos, the camera, level 4, written answers  | **39 of 39**; rerun with exact timing at 22:50: **39 of 39**   |
| 16      | Cartas da Sedução, Ben and Carla: Provocante, a card photo, a photo report, written answers | 28 of 29 (a script error), then **33 of 33** twice, in full    |
| 17      | Ben with Davi_Basico, and Davi's attempts to get past the restrictions                      | 33 of 35, then **35 of 35** (two wrong expectations corrected) |
| 18      | Entre Nós, Ana and Carla: delivery, offline, resuming                                       | 17 of 18 (a script error), then **18 of 18**, in full          |

### 15: photos and the camera in Verdade ou Desafio

Game `8d0a6e26`, at 21:22 to 21:25. Every check passed:

- **Availability:** Ana, Ben and Carla were told photos, the camera and card photos yes, and Minha curiosidade no. Davi was told no to all four. The camera check page opened.
- **The photo notice:** it showed the box first. Both agreed. Level 4 was open to both, and the game ran at 4 with the photo on the wheel.
- **A written answer at level 4:** live on the other screen (Realtime 517 ms, on screen 1.4 s).
- **Ben's photo:** the wheel stopped on the photo on Ben's second spin. He used the fake camera, switched camera, saw the preview and sent it. The photo was stored as waiting: a 1280 × 1280 JPEG of 12,399 bytes, with no Exif, and 24 hours to be opened. The camera was off afterwards, and Ben couldn't open his own photo (`photo_not_found`).
- **Ana's side:** she was told live, by a broadcast at 1.8 s, **but the photo showed on her screen only at 11.6 s** (9.8 s in the rerun at 22:50; see "The photo timing" below). It's an observation for the phone test, not a failure.
- **Opening once:** it opened with the viewer's warning, and the picture is kept for the 10-minute report window. Opening it again gave no image.
- **Withdrawal:** Ben withdrew his agreement. The photo left the wheel, and Ana's screen updated in 2.7 s. A photo sent after that was refused.
- **The end:** the game was closed, with 0 page problems.

A first run at 21:19 stopped early on two script problems: a "discovery" feature the app doesn't list, and a click that timed out. Its game was closed through the API, and the script was fixed.

### 16: photos in Cartas da Sedução

At 21:25 to 21:27. Every check of the app passed:

- **Setup:** Provocante was open to both, and the game ran at level 3. Both got the photo notice, agreed, and saw that photos are on.
- **A written card answer:** live (335 ms; on screen 964 ms).
- **The photo card:** on turn 7 (`romance.perfect_date`, done by Ben), only Ben was offered the photo. He took it with the fake camera, previewed and sent it. Photo `5ce06889` was stored waiting, and the camera was off afterwards. The photo gave **no points and didn't end the turn**.
- **Carla's side:** she was told live and opened it once. (The 4.5 s first recorded here was the script's: it paused and read the database before it started watching the screen. Measured properly in the reruns: **0.8 s**.) Opening it again gave no image, and Ben couldn't open his own.
- **The report:** Carla reported the photo (reason `unwanted_interaction`, without blocking). It joined Carla's already open report about Ben (open reports: 1 before, 1 after), and its picture is kept for review. No block.
- **The end:** the interaction ended, and the room closed.

The last check stopped on a wrong table name in the script (`blocks`, really `player_blocks`), so a read-only after-check was run in its place (`journey-16-after-check.txt`). It found:

- no block between them;
- the match active;
- the card game ended (abandoned) after 6 turns;
- one report from Carla about Ben;
- the photo opened and reported.

**Checked later on the test project** (the reruns below): the points of **Feito** after a photo.

### 17: a tester with a player who isn't one

The first run, at 21:28, gave 33 of 35. Both failures were wrong expectations in the script, confirmed in the migration:

- `set_truth_or_dare_photos` records the caller's own agreement whoever the partner is; the game's photos still need both players to be testers.
- A send outside a photo turn is refused for the turn (`invalid_request`) before photos are checked.

The second run, at 21:34 to 21:37, gave **35 of 35**:

- **A mixed Verdade ou Desafio:** neither got a photo notice. Davi's agreement was refused (`photos_unavailable`), and the game's photos weren't available even with Ben's agreement. Levels 3 and 4 were locked for Davi, so the game ran at 2. The photo wasn't on the wheel, and 8 real spins never landed on it. Ben's send was refused, and the game was closed.
- **A mixed Cartas da Sedução:** the request was live (on screen at 1.3 s). Provocante was locked for Davi, and the game ran at 2. Neither got a card photo agreement, and Ben's API agreement changed nothing. Card 6 was a photo card: Davi wasn't offered the photo, and his send was refused. No photo was stored.
- **Davi's attempts, every one refused:**
  - opening Ana and Ben's photo;
  - listing or reporting it;
  - changing that game's agreement;
  - reading the testers list (`Invalid schema: private`);
  - granting himself (no such function for players);
  - writing a photo row directly (permission denied);
  - writing a Minha curiosidade question.
- **Minha curiosidade:** Ana (a tester for photos only) couldn't write one either, and was told it isn't available. No question exists on the project.
- **The count:** out of 116 accounts, exactly 3 have each of the three features and none Minha curiosidade.

### 18: Entre Nós

At 21:30 to 21:32, between Ana and Carla:

- No Minha curiosidade box appeared for either.
- The invitation arrived live (1.26 s), and accepting it moved Ana's page by itself.
- test.9 offered no "Pular pergunta", and `can_skip_quiz_questions` said false.
- The other's answers arrived by themselves (about 2 to 2.4 s on screen).
- An answer given offline was kept and sent once on reconnecting.
- A new browser resumed at the right question.
- Both saw the result.

The last check used a column that doesn't exist (`skipped`), so the script was fixed. A read-only check of quiz `3770cd45` in its place: **completed, 10 answers, 5 from each** (`journey-18-after-check.txt`).

### What couldn't be tested on the test project

- **Minha curiosidade:** creating a question, the two-a-day limit, the random insertion, the hidden author and the improved skip between testers. It's granted to nobody until the versions are confirmed. It passed on this computer: journey Q 46 of 46, Q2, Q3 and the 178-check matrix ([designated-testers.md](designated-testers.md)). On the test project, only the refusals were tried (journeys 17 and 18). Ana's allowance is untouched: 2 of 2, resetting at 03:00 UTC.
- **Unopened photos expiring after 24 hours:** this can't be watched in one evening. The setting is 24 hours, and both photos of this phase were opened.
- **A real camera, a real phone, two networks:** these are for the client's two-phone test.

### The photo clean-up

The read-only check at 21:37:54 (`photo-cleanup-check-2026-12-24.txt`):

- **Journey 15's photo** (opened 21:24:37, not reported) has **no picture any more**. The `delete-old-photos` run at 21:35:04 deleted it once the 10 minutes had passed.
- **Journey 16's card photo**, reported, keeps its picture until the report is reviewed, as designed.
- One picture is stored on the project: that one, from Chrome's fake camera.

## 6. After (read-only, 21:39)

The final state (`final-state-activation-2026-12-24.txt`, `designated-testers-state-final.txt`, `age-state-five-final.txt`):

- **Switches:** 10 on (`adult_area`, `ai_companion`, `couple_activities`, `couples_mode`, `discovery`, `game_responses`, `quiz`, `seduction_cards`, `tic_tac_toe`, `truth_or_dare`). 5 off: `ai_provider`, plus the four that take testers.
- **Grants:** 9 in force, none revoked or expired, all until 27 December, 21:11:22 UTC.
- **Who has the features:** out of 116 accounts, 3 have photos, 3 the camera, 3 card photos and 0 Minha curiosidade. 3 can enter the 18+ area. Nobody else has any of the four.
- **Age checks:** the area open to the three until 25 December, 21:12:25 UTC. Davi_Basico has only the basic check, and tutra's strong check is lapsed.
- **Open games of the four client accounts:** only those from before this phase. Those are the quiz between Ben and Carla, the Verdade ou Desafio, card room and Jogo da Velha room between Ana and Carla, and Carla's Modo Casal with another test account. Every game of this phase is closed.
- **Reports and blocks:** Carla has one open report about Ben, now with journey 16's photo. Davi has two old ones about made-up accounts. There are no blocks among the four.
- **New Android sign-ins since 21:00:** none.

The server on port 4183 was stopped, and the other local servers were left as they were.

## Not done

- **Minha curiosidade**, for anyone: it needs the owner's confirmation of each tester's installed app version, on every phone they use (test.8 or later).
- **No migration**, no switch turned on for everyone, no password or account changed, and no consent accepted for anyone.
- **Nothing deployed, published, committed or sent.** No APK was overwritten. The new client folder (`multifulgame-client-delivery-1.0-test.9-r2`) was made beside the earlier one, which wasn't changed.
- **The live project:** not contacted.

## The reruns after the corrections (22:40 to 23:16 UTC)

Under the final review brief, each script error above was investigated, corrected without weakening a check, and its **whole journey run again**. Same accounts, same test.9 APK web files, same test project; no switch or grant changed.

| Journey | First result | Cause                                                                                                            | Correction                                                      | Rerun                                                                |
| ------- | ------------ | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | -------------------------------------------------------------------- |
| 16      | 28 of 29     | The script queried `public.blocks`; the table is `public.player_blocks`. The crash skipped its last three checks | The table name                                                  | **33 of 33** at 22:44, and again at 22:50 with the timing correction |
| 18      | 17 of 18     | The script queried a `skipped` column; a skip is stored as the answer `option_id = 'skipped'`                    | The column, keeping the same assertion (10 answers and no skip) | **18 of 18** at 22:45                                                |
| 17      | 33 of 35     | Two wrong expectations (above)                                                                                   | The expectations, confirmed in the migration                    | **35 of 35** at 21:37                                                |

The three checks journey 16's first run never reached all passed: no block between them; the game goes on for both; **Feito after the photo gives the option's points only** (0 → 1; nothing for the photo).

A read-only check of journey 18's first quiz (`3770cd45`) also gave: completed, 10 answers, 0 skipped.

### The photo timing

The scripts started watching the recipient's screen only after a pause and two database reads, so the "on screen" times above are upper bounds: journey 16's 4.5 s was mostly the script's own wait. `journeys/real.mjs` now has `watchFor`, which starts watching just before the photo is sent; journeys 15 and 16 use it. Measured properly:

| Game                            | Broadcast | On screen |
| ------------------------------- | --------- | --------- |
| Cartas da Sedução (journey 16)  | 331 ms    | **0.8 s** |
| Verdade ou Desafio (journey 15) | 2.9 s     | **9.8 s** |

**Why Verdade ou Desafio is slower:** no logic defect was found; the photo always arrived without a reload. Two things add up:

- **The test project stalled at those moments.** The recipient's requests took 2.4 to 4.9 s (`get_my_truth_or_dare_games` 4,031 ms, then `get_truth_or_dare_photos` 2,756 ms), where the same calls took about 200 ms on the turn before. Across the project since 14 December (`pg_stat_statements`), `get_my_truth_or_dare_games` averages 76 ms over 1,593 calls, with a maximum of 4.9 s.
- **The game's screen reads twice, one after the other.** On the live message it refreshes the game list, and only after that the photos. The card game does a single read.

**Recommended for the next build** (needs a new APK, so not done): fetch the photos directly when the photo message arrives, and read less after each change in Verdade ou Desafio (its two players made 133 and 154 requests in their busiest minute). Until then, the client guide asks for a report if a photo takes more than 15 s on a phone.

### Every screen of the test.9 APK (journey 19)

At 23:01 to 23:16, read-only, signed in as Davi_Basico at 390 × 844 in Portuguese: **36 of 36**. 7 signed-out pages, 21 signed-in pages (including Davi and Ben's match, its conversation and flirts), 5 addresses with an id that doesn't exist (each a clear message, no error screen), and the development pages `/style-guide` and `/dev/avatar-preview` plus an unknown address (each "Essa carta não está no baralho"). No error screen, no page error, no file of the app missing.

A first run at 22:59 to 23:01 opened the pages too fast: after about ten fresh loads, the server's limit of 60 reads a minute per account refused the rest (`too_many_requests`), so 13 checks failed. **Even then, no page showed an error screen.** The rerun waits for the next minute after 30 reads.
