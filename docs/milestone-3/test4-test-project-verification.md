# Version 1.0-test.4 on the test project, 23 December 2026

With the owner's approval, and on the **test** project only (`ciagvzclbkjyucjjtzco`, us-east-2), the following was done: the four client accounts' passwords were changed, the 24-hour age checks were renewed for the three accounts that use them, and test.4's code was run end to end against the real Supabase backend.

The live project (`vtlxjkrtalbkkmfvoidy`) wasn't contacted. None of the following happened:

- no switch was changed;
- photos, the camera and the restricted intimate pack stayed off;
- no paid service was turned on;
- no test data was deleted;
- nothing was committed, pushed, published or sent to the client.

Nothing was tested on a phone.

## Contents

- [Summary](#summary)
- [Passwords](#passwords)
- [Age checks](#age-checks)
- [What was run](#what-was-run)
- [The journeys](#the-journeys)
- [Live updates](#live-updates)
- [Reconnecting](#reconnecting)
- [Requests and speed](#requests-and-speed)
- [Rate limits](#rate-limits)
- [Findings](#findings)
- [The APK is the code tested](#the-apk-is-the-code-tested)
- [What the test project holds now](#what-the-test-project-holds-now)
- [Files](#files)

## Summary

| Item                    | Result                                                                                                                                                                                                           |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Passwords               | All four changed. For each account, the new password logs in, the old one is refused, and its other sessions were ended. No password appears in any output                                                       |
| Age checks              | Renewed for Ana, Ben and Carla (13:46 UTC, valid until about 13:46 UTC on 24 December). Davi keeps only the basic check, by design                                                                               |
| Journeys                | 9 journeys, 207 checks: 206 passed. The one failure was a wrong expectation in the script, not an app fault ([findings](#findings))                                                                              |
| Live updates            | 58 of 58 arrived through Supabase Realtime: none needed polling, none was missed. On the other screen in 0.87 s (median); 90 % within 1.24 s                                                                     |
| Reconnecting            | Flirting, Entre Nós and Verdade ou Desafio catch up by themselves after the connection drops, in 0.5–0.8 s                                                                                                       |
| Fewer requests          | Compared with test.3, in the same journeys on the same project: Verdade ou Desafio −43 % and −50 %, Entre Nós −23 % and −21 %, Modo Casal −18 % and −23 %                                                        |
| Rate limits             | Nothing was refused in 1,542 requests. Each allowance's use today is well under its limits                                                                                                                       |
| APK                     | The release APK's web files are identical to the build served to the journeys; checksums unchanged                                                                                                               |
| Ready for client tests? | **Yes, for controlled testing**: the client's run on Android phones will be the first on a phone. Use the guide's sequence and send the passwords separately. Photos and the camera only in a supervised session |

## Passwords

`rotate-test-passwords.mjs` was used ([procedure](test-account-passwords.md)). The check-only run went first, then `--apply` with the test project's ID typed out. The script exited with code 0.

| Account        | Outcome   | New password logs in | Old password refused | Other sessions ended |
| -------------- | --------- | -------------------- | -------------------- | -------------------- |
| `Ana_Teste`    | `changed` | yes                  | yes                  | yes                  |
| `Ben_Test`     | `changed` | yes                  | yes                  | yes                  |
| `Carla_Prueba` | `changed` | yes                  | yes                  | yes                  |
| `Davi_Basico`  | `changed` | yes                  | yes                  | yes                  |

- **The passwords:** four different passwords of 20 characters each, with lower case, upper case and digits; none equals the old shared password.
- **The file:** they are kept only in `C:\Users\root\Documents\multifulgame-test-ops\secrets\test-accounts.json`, a folder that only this computer's administrators, `SYSTEM` and `root` can open. It is outside the project, Git and the delivery folders.
- **Printed output:** everything printed was searched for every password, and none was found.
- **The old kit file:** the private `TEST-ACCOUNTS.md` in the old kit now says at the top that the shared password no longer works.
- **Afterwards:** every journey logged in with the new passwords.

## Age checks

These were read before and after the change, read-only (`sql/age-state.sql`). The project has no account whose address isn't `@example.com`.

| Account        | Before                                                 | After                                                                  |
| -------------- | ------------------------------------------------------ | ---------------------------------------------------------------------- |
| `Ana_Teste`    | Strong check from 15 December, lapsed: 18+ area closed | New made-up strong check at 13:46 UTC: 18+ area open, guidelines given |
| `Ben_Test`     | The same                                               | The same                                                               |
| `Carla_Prueba` | The same                                               | The same                                                               |
| `Davi_Basico`  | Basic check (it doesn't expire): 18+ area closed       | Unchanged                                                              |

**How the checks were added.** `sql/renew-strong-checks-2026-12-23.sql`, run through the ops guard, added one made-up check per account: `document_liveness`, `high`, from the provider `made-up-for-testing`. It refuses to run:

- if the project holds any account whose address isn't `@example.com`;
- unless exactly these three accounts match;
- unless exactly three rows are added.

No real person's record exists on the project, and none was touched.

**Davi was left as he was.** He has no 24-hour record to renew: his role is the player without the strong check, who sees levels 3 and 4 locked.

## What was run

- **The build tested:** test.4's web build, from the test.4 kit's `web` folder, served on this computer. All 42 assets served are byte-identical to the kit, and the kit is identical to the APK's web files ([below](#the-apk-is-the-code-tested)).
- **The browsers:** headless Chrome through Playwright, two or three players at once, each in their own browser.
- **The backend:** each browser used the test project's real Supabase Auth, the REST API and Realtime.
- **What was recorded:** every request, every WebSocket frame and every page error.
- **Where the scripts are:** `C:\Users\root\Documents\multifulgame-test-ops\journeys\`, outside Git.

## The journeys

| Journey | What it covers                                                                                                                                                                  | Players and languages              | Checks | Live |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ------ | ---- |
| 1       | Registration through the app, profile, login, Discover, a match, flirting both ways, a kiss sent while the other is offline, 48-hour requests and their expiry, preset messages | a new made-up player, Davi (en)    | 30/30  | 9    |
| 2       | Entre Nós: invitation, answers delivered automatically both ways, an answer kept offline and sent on reconnecting, resuming in a new browser, the result, cancelling            | Ben (en), Carla (pt-BR)            | 23/23  | 5    |
| 3       | Verdade ou Desafio at levels 1 and 2: private choices, the same wheel stop on both screens every turn, the turn passing, completion                                             | Ben (es), Carla (pt-BR)            | 34/34  | 10   |
| 4       | Modo Casal: invitation through a friendship, both confirming, the dashboard, presence, a couples' challenges session, a quiz from the dashboard, leaving, undoing the link      | Ana, Ben                           | 26/26  | 5    |
| 5       | Friends list, the card game in a private room (each in their own language), Tic-tac-toe to a win, ending both                                                                   | Ana, Ben (en), Carla (pt-BR), Davi | 21/21  | 8    |
| 6       | All four levels: chosen 4 and 3 privately, 3 played; a request to go up to 4, accepted; lowered to 2 and to 1 at once. Each turn's level and prompt checked in the database     | Ben (en), Carla (pt-BR), then Davi | 43/44  | 14   |
| 6b      | The server's limit: with Davi (basic check), level 3 is refused even from a modified app, and Ben's request to go up is refused, the level staying at 2                         | Ben, Davi                          | 10/10  | 1    |
| 6c      | A closer timing of the request to go up a level, measured from the tap                                                                                                          | Ben (en), Carla (pt-BR)            | 7/7    | 3    |
| 7       | Reconnecting in Verdade ou Desafio: Carla offline while Ben plays a turn, then back                                                                                             | Ben (en), Carla (pt-BR)            | 12/12  | 3    |

In journey 6, the turns at each level used prompts of that level or lower:

| Level | Turns | Prompts drawn (and each prompt's level)                                                   |
| ----- | ----- | ----------------------------------------------------------------------------------------- |
| 3     | 1, 2  | `surprise.soundtrack_for_this_scene` (3), `special.direct_subtle_or_playful_flirting` (3) |
| 4     | 3, 4  | `dare.love_letter_opening_lines` (4), `truth.showing_you_miss_someone` (4)                |
| 2     | 5     | `special.film_genre_of_your_duo` (2)                                                      |
| 1     | 6     | `dare.hometown_three_reasons` (1)                                                         |

**Multilingual communication:** in the same game, each player saw what the other did in their own language. This covers the quiz's notices and result (journey 2, English and Portuguese), the wheel and its prompts (journeys 3 and 6, Spanish, English and Portuguese) and the card game (journey 5, Portuguese and English).

**Leaving nothing open:** every journey ended or left what it started, so no game stays open.

## Live updates

| Measure                                                | Result                                                                    |
| ------------------------------------------------------ | ------------------------------------------------------------------------- |
| Deliveries checked                                     | 58: 58 by Realtime broadcast, 0 by polling, 0 missed                      |
| Broadcast reaching the other browser, after the action | median 228 ms; 181–684 ms, apart from the quiz's (see below)              |
| On the other screen, after the action                  | median 0.87 s; 90 % within 1.24 s                                         |
| Modo Casal's dashboard opening for the partner         | 810 ms for Ben, by itself; 814 ms for Ana after her tap (test.3: 851/861) |

Three figures look slower but aren't app delays:

- **The quiz's answers (1.8–1.9 s to the broadcast, 2.85 s on screen).** The figure includes the script's own pause, of 0.9–1.8 s, before tapping an answer.
- **The request to go up to level 4 (3.98 s in journey 6).** The broadcast arrived at 684 ms, and Carla's app had finished reading by about 1.9 s. The script only began looking at her screen after Ben's own had settled. Journey 6c timed it from the tap instead: 0.79 s, twice, and 0.79 s for Ben to see the level change.
- **One read of 2.2 s** (`get_my_truth_or_dare_games`, journey 6). It isn't tied to any delivery. In all 1,542 requests, only this read and one of 1.07 s took over a second. The median request took 160–225 ms per player.

The 11.4-second Modo Casal delay seen once on test.3 didn't happen again.

## Reconnecting

| Where                          | What happened                                                                                                                                                                 |
| ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Flirting (journey 1)           | Nothing reached Davi offline; back online, the kiss showed by itself 509 ms later                                                                                             |
| Entre Nós (journey 2)          | An answer given offline was kept on the device and sent by itself on reconnecting; a new browser resumed at the right question                                                |
| Verdade ou Desafio (journey 7) | Offline, Carla's screen stayed at turn 3 and told her she was offline. Back online, it caught up by itself to turn 4, her turn, in 790 ms; live updates then worked both ways |

Journey 7 exercised test.4's new reading code (`src/lib/liveRefresh.ts`), which Entre Nós and Modo Casal use too. On reconnecting, Carla's app read the game list twice (7 and 52 ms after) and the turns once (470 ms after). It also did the app's usual refresh of its other lists, all within the 790 ms.

## Requests and speed

These are the same journeys, run on the same project, with test.3 earlier on 23 December and test.4 now:

| Journey and player                  | Requests, test.3 → test.4 | Busiest minute      | The reads test.4 changed                          |
| ----------------------------------- | ------------------------- | ------------------- | ------------------------------------------------- |
| Verdade ou Desafio (3), Ben / Carla | 140 → 80 / 149 → 75       | 124 → 66 / 138 → 66 | games 35 → 20 / 40 → 20; turns 33 → 14 / 38 → 14  |
| Entre Nós (2), Ben / Carla          | 120 → 92 / 56 → 44        | 92 → 70 (Ben)       | quizzes 30 → 17; answers 31 → 12                  |
| Modo Casal (4), Ana / Ben           | 119 → 98 / 133 → 103      | 92 → 73 / 100 → 75  | couples 24 → 16 / 23 → 16; history 8 → 5 / 12 → 7 |

The busiest minute of any player in any journey had 125 requests: Davi in journey 1, which covers registration, Discover, flirting and chat. These reads weren't changed in test.4.

## Rate limits

- **No refusals:** not one request was refused for being too many (`too_many_requests` or HTTP 429) in any journey.
- **Today's use:** this was read afterwards, read-only (`sql/allowances-test4.sql`). Today's counts include both full runs, test.3 and test.4:

| Allowance        | Limit (a minute / a day) | Most used today, by one account |
| ---------------- | ------------------------ | ------------------------------- |
| `browse`         | 60 / 2,000               | 726 (Ben)                       |
| `conversation`   | 120 / 5,000              | 582 (Ben)                       |
| `interaction`    | 20 / 300                 | 78 (Ben)                        |
| `message`        | 30 / 1,000               | 15 (Carla)                      |
| `safety`         | 20 / 200                 | 6 (Ben)                         |
| `like` / `swipe` | 30 / 200, 60 / 1,000     | 3 (Davi)                        |
| Game actions     | 120 / 2,000              | 53 (Ben)                        |

The database keeps only the current minute, so the busiest minute against each allowance can't be read back. No minute's allowance was exceeded, since nothing was refused.

## Findings

| Finding                                                                                                                                                                                                                                                | What was done                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| Journey 6's one failure: the script expected Ben, playing with Davi, to see levels 3 and 4 locked. By design, each player sees only their own limit, so Davi's age check isn't revealed to Ben. The database keeps the game at 2 or below (journey 6b) | The check was corrected in the script for future runs. Not an app fault                     |
| When Ben asks for a level that Davi's limit rules out, he's told "That level isn’t available to you right now." The limit is his partner's, not his                                                                                                    | Reported only. Clearer wording would need care, so as not to reveal the partner's age check |
| The four client accounts have all liked or skipped each other in Discover already, and a skip lasts 30 days. Their Discover is empty                                                                                                                   | The guide says so, and explains how to test Discover with a new made-up account             |
| Journey 1 registered one more made-up account, `Eva_6uh3i` (`eva.6uh3i@example.com`), with a made-up basic check and a match with Davi                                                                                                                 | Hidden from Discover, like the earlier `Eva_…` accounts; nothing deleted                    |
| Ben's and Davi's accounts have no saved language: they follow the phone's                                                                                                                                                                              | The guide says so; it suggests choosing English for Ben, to see two languages at once       |

## The APK is the code tested

- **The served build:** the 42 assets and `index.html` served to the journeys are byte-identical to the test.4 kit's `web` folder.
- **The APKs:** `tools\verify-apks.mjs` in the kit was run again after the journeys. The release and debug APKs' web files match that folder, with 0 differences apart from Capacitor's `cordova.js` and `cordova_plugins.js`. It found no problems, and each APK's checksum is unchanged.
- **The delivery copies:** the copies in the delivery folders have the same checksums.

| APK                                                | SHA-256                                                            |
| -------------------------------------------------- | ------------------------------------------------------------------ |
| `TEST-multiplayergame-1.0-test.4-release.apk`      | `12efbde74c168a94dc308387ce2f2a9b7d0fa8f9221aee3516aec79750a1429f` |
| `TEST-multiplayergame-1.0-test.4-debug.apk`        | `0191bd85bf2ccf945b64df663e0b8bf8cb4986dcac10e44eb2a0d3ba280e18a6` |
| `CAMERA-TEST-multiplayergame-1.0-test.4-debug.apk` | `94afe81769be41c6df77d53acd4058dbb0636a4c8c1c3c2ae4acd9b40ad2d95c` |

The delivery folders, the unpacked APKs and the web build (1,539 files) were searched again for every known secret, including the four new passwords. Nothing was found.

## What the test project holds now

- **Switches:** unchanged. On: `adult_area`, `ai_companion`, `couple_activities`, `couples_mode`, `discovery`, `quiz`, `tic_tac_toe`, `truth_or_dare`. Off: `ai_provider`, `private_camera`, `view_once_photos`.
- **Open between the test accounts:** the same as before the run. Nothing is open between the four apart from what was open since 18 December: Ana and Carla's conversation, card game and Tic-tac-toe, and Ben and Davi's conversation. There are no open quizzes, games of Verdade ou Desafio or couples, and no photos.
- **Added, nothing deleted:**
  - the three strong checks;
  - the account `Eva_6uh3i`, with its basic check;
  - the journeys' finished or ended games, quizzes, couple and rooms;
  - the password changes.
- **Recorded:** each change went through the ops guard, which logs it in `log\ops.log`.

## Files

Outside Git, in `C:\Users\root\Documents\multifulgame-test-ops\`:

| File                                                                                      | What                                                               |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| `out\rotation-test-2026-12-23.txt`                                                        | The password change's output (no password in it)                   |
| `out\age-state-before.json`, `out\age-state-after.json`, `out\age-state-final.txt`        | The age checks, before and after                                   |
| `out\test4-journey-*.txt`, `results\journey-*\`                                           | Each journey's output, screenshots and recorded calls              |
| `results-test3-2026-12-23\`                                                               | test.3's results, kept for the comparison                          |
| `out\allowances-test4.txt`, `out\open-state-after-test4.txt`, `out\guide-state.txt`       | Allowances, what's open, the accounts' relationships (read-only)   |
| `journeys\journey-6.mjs`, `6b`, `6c`, `7`                                                 | The new journeys                                                   |
| `sql\renew-strong-checks-2026-12-23.sql`, `sql\hide-journey-account-2026-12-23-test4.sql` | The two changes                                                    |
| `guard.mjs`, `journeys\serve.mjs`                                                         | Now pointing at the test.4 kit (the test.3 versions are in `out\`) |
