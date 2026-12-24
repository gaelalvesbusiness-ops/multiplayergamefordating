# Milestone 3: test report

Step 6's final verification, on 23 December 2026, of the code as it is in the working folder: commit `ea64b77` plus every uncommitted change of Milestone 2's later work and Milestone 3's Steps 1 to 6. Nothing was committed, pushed, deployed or applied to either Supabase project, and no switch was changed on either.

Every result here was run and observed. Where something couldn't be run, it says so.

**Later the same day**, with approval, the seven migrations were applied to the test project and the app was tested there, against the real logins and live updates: see [test-project-report.md](test-project-report.md). This report stays as Step 6's record, so where it says the test project wasn't used, that was true at the time. On 24 December 2026 the final phase's migrations, then two of its switches, went on the test project too: [the migration record](test-project-migration-2026-12-24.md) and [the activation record](test-project-activation-2026-12-24.md).

**On 24 December 2026**, Cartas da Sedução, the card game's second deck, and the Android test package 1.0-test.6 were checked: see [The seduction deck and test.6](#the-seduction-deck-and-test6-24-december-2026). Later that day, answers in the game, the flirt fix, the client's review package and 1.0-test.7: see [Remote answers and the flirt fix](#remote-answers-and-the-flirt-fix-24-december-2026). Last, the final development phase, Minha curiosidade, the deployment rehearsal and 1.0-test.8: see [the last section](#final-phase-24-december-2026).

## Contents

- [Summary](#summary)
- [What was real, what was a stand-in, what wasn't run](#what-was-real-what-was-a-stand-in-what-wasnt-run)
- [Automated tests](#automated-tests)
- [The local backend](#the-local-backend)
- [End-to-end journeys](#end-to-end-journeys)
- [The new app on the old database](#the-new-app-on-the-old-database)
- [Without live updates](#without-live-updates)
- [Screens at six sizes](#screens-at-six-sizes)
- [Security, data and performance](#security-data-and-performance)
- [Builds](#builds)
- [The Android test package](#the-android-test-package)
- [Defects found and fixed in Step 6](#defects-found-and-fixed-in-step-6)
- [Known issues left as they are](#known-issues-left-as-they-are)
- [Not tested](#not-tested)
- [The seduction deck and test.6 (24 December 2026)](#the-seduction-deck-and-test6-24-december-2026)
- [Remote answers and the flirt fix (24 December 2026)](#remote-answers-and-the-flirt-fix-24-december-2026)
- [Final phase (24 December 2026)](#final-phase-24-december-2026)
- [Designated testers and test.9 (24 December 2026)](#designated-testers-and-test9-24-december-2026)

## Summary

| Check                                     | Result                                                                              |
| ----------------------------------------- | ----------------------------------------------------------------------------------- |
| Types, lint, formatting (`npm run check`) | Pass                                                                                |
| Unit and database tests (`npm test`)      | **508 of 508** pass (498 before Step 6; 10 added)                                   |
| Browser tests (`npm run test:browser`)    | **12 of 12** pass                                                                   |
| Concurrency races on PostgreSQL 17.12     | **11 of 11**: 6 for Modo Casal, 5 for photos                                        |
| End-to-end journeys A to F, local backend | **156 of 156** checks pass                                                          |
| The new app on a 35-migration database    | 7 of 8: the one failure is expected (flirting needs migration 36)                   |
| Without live updates                      | 2 of 2: no request refused; the browsing lists use about 18 of 60 requests a minute |
| 30 screens at 6 sizes                     | 31 of 31: nothing off the side of the screen, the main buttons clear of the menu    |
| Builds                                    | Web, store (native), camera test, standard test: all built and inspected            |
| Android APKs, 1.0-test.3                  | Release, debug and camera test built, signed and inspected                          |
| Real phones, iOS, the remote test project | **Not run**: see [Not tested](#not-tested)                                          |

Four defects in the app were found and fixed: see [Defects found and fixed](#defects-found-and-fixed-in-step-6).

## What was real, what was a stand-in, what wasn't run

| Part                             | In Step 6's tests                                                                                                                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PostgreSQL                       | **Real**: PostgreSQL 17.12 (embedded-postgres), all 42 migrations as written, with every function, trigger, policy, constraint and lock                                                                  |
| The API in front of it           | **Real**: PostgREST 14.18, the program Supabase uses, with Supabase's roles (`anon`, `authenticated`, `service_role`) and JWTs                                                                           |
| The app                          | **Real**: the production build of the app (`vite build`), served by `vite preview`, in Chrome, driven by Playwright; the app's own supabase-js 2.120.0                                                   |
| Logins (Supabase Auth)           | **Stand-in**, written for these tests: sign-up, email confirmation, password login, refresh, logout, as supabase-js expects them. Confirmation emails aren't sent: a tool confirms the address           |
| Live updates (Supabase Realtime) | **Stand-in**, written for these tests, with the same protocol: private channels authorised by the database's own `realtime.messages` policies, the database's `realtime.send()` broadcasts, and presence |
| Scheduled clean-ups (pg_cron)    | **Stand-in**: the same functions the jobs call, run on demand by the tests (for example after moving the clock), instead of on a timer                                                                   |
| Age checks                       | Recorded by the tools as the project owner would, with the service role. No age-check provider                                                                                                           |
| The camera                       | Chrome's fake camera: two made-up devices showing a test pattern                                                                                                                                         |
| The unit tests' database         | PGlite 0.6.3 (PostgreSQL 17 compiled to WebAssembly), with stand-ins for Supabase's schemas, as since Milestone 2                                                                                        |
| The browser tests (12)           | The real built app in Chrome, against a **fake database** that answers the app's requests, for the camera and photo screens                                                                              |
| The remote test project          | **Not used** for testing. Only read-only, logged-out requests asking whether functions exist (see [the deployment plan](test-database-deployment-plan.md#where-the-test-project-stands))                 |
| Real phones, iOS                 | **Not run**                                                                                                                                                                                              |

## Automated tests

| Command                | Before Step 6 | After Step 6                    |
| ---------------------- | ------------- | ------------------------------- |
| `npm run check`        | Pass          | Pass                            |
| `npm test`             | 498 pass      | **508 pass, 0 fail, 0 skipped** |
| `npm run test:browser` | 12 pass       | **12 pass**                     |

No test was removed, skipped or loosened. The ten new tests:

| File                             | Tests | What they hold                                                                                                                                                                 |
| -------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `tests/refreshTiming.test.ts`    | 3     | How often the app checks by itself; the four lists that count as browsing say so; without live updates they leave at least two thirds of the browsing allowance to the player  |
| `tests/finishingProfile.test.ts` | 2     | Tic-tac-toe with a match waits for a finished profile (on the database); saving the profile reads discovery and the features again                                             |
| `tests/look.test.ts`             | 5     | No animation about hearts, floating or beating; only the "working on it" dots move without end; no heart icon is animated; the background is still; Discover on a short screen |

**Concurrency races**, on a real PostgreSQL 17.12 with all 42 migrations, two connections each, both held at the same moment (`races/` in the local backend):

| Race                                                       | Result                                                                     |
| ---------------------------------------------------------- | -------------------------------------------------------------------------- |
| The same player accepts two Modo Casal invitations at once | One couple; the second waits for the lock and gets `couple_already_linked` |
| Two players accept invitations involving the same player   | One couple; `couple_already_linked`                                        |
| The same, the other way round                              | One couple; `couple_invitation_cancelled`                                  |
| Two matches invite each other at once                      | One couple, linked                                                         |
| One link accepted by two players at once                   | Two members; `couple_invitation_used`                                      |
| The match removed while its invitation is accepted         | Cancelled; no members                                                      |
| A photo opened on two devices at once                      | One picture given; the other gets none                                     |
| The same photo sent twice at once                          | One photo, the same id                                                     |
| Declined while being opened                                | Opened; one picture given                                                  |
| Opened while being declined                                | Declined; no picture given                                                 |
| Blocked while being opened                                 | Removed; no picture kept                                                   |

## The local backend

Built for Step 6, outside the repository, in `C:\Users\root\Documents\multifulgame-local-backend`. Nothing of it ships with the app. It starts PostgreSQL 17.12 on this computer, applies the project's migrations as they are, and serves Supabase's API with PostgREST and the two stand-ins above, all on `127.0.0.1`. Its own secrets are made up for it and used nowhere else.

- `node backend.mjs`: everything, with all 42 migrations and every switch on except `ai_provider`. `--upto <migration>` stops at a migration; `--switches` chooses which are on.
- `node build-app.mjs`: the app's production build, pointed at it, in `app-dist`. It refuses a build that names any Supabase project.
- `journeys/`: the end-to-end journeys. `results/`: their logs and screenshots.
- `checks/`: the deployment plan's checklist query, and a script that runs it here.
- `races/`: the two race scripts.

`smoke.mjs`, supabase-js against it: 13 of 13 (sign-up waits for confirmation, logging in, a function, row-level security, a private channel, a database broadcast, someone else's channel refused, logging out).

## End-to-end journeys

Two or three new made-up players each time, each in their own Chrome profile, registering through the app's own pages. The app is the production build; the database is real; logins and live updates are the stand-ins. Logs and screenshots: `C:\Users\root\Documents\multifulgame-local-backend\results\journey-<letter>\`.

| Journey                   | What it covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Result       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **A. Match and flirting** | Registering, the profile, Discover, the "it's mutual" moment; a flirt request reaching the other live; both requests waiting **48 hours**; a wink and a compliment each way, live; going offline and the live connection dropping, then catching up without a reload; still there after a reload; a request expiring after the clock moves 49 hours                                                                                                                                                                                                     | **21 of 21** |
| **B. Entre Nós**          | Inviting to a quiz, live both ways; each at their own pace; a new browser resuming at the right question; the result and the insights; the history; playing again                                                                                                                                                                                                                                                                                                                                                                                       | **21 of 21** |
| **C. Verdade ou Desafio** | Private levels, the lower one played; levels 3 and 4 locked without the 18+ area; both see the wheel stop in the same place; the other player can't spin; the offline notice; two spins at once in two tabs make one turn; Skip, "Not this one" and Done; a 6-turn game ending; playing again                                                                                                                                                                                                                                                           | **27 of 27** |
| **D. Modo Casal**         | A match's invitation, confirmed by both; the dashboard and presence; a quiz and a game from the dashboard; the couples challenges: agreeing, a session, an activity, the history; leaving and confirming again; a third player's link refused for one already in a couple; a friend's link accepted; undoing the link; a couple from a friendship; removing the match warns, then ends the couple                                                                                                                                                       | **33 of 33** |
| **E. View-once photos**   | Both agreeing, after ticking the notice; the photo on the wheel; the private camera: on, switching cameras, taking, the preview, Take another; Cancel sends nothing and turns the camera off; the photo made smaller (1280 px) and stripped of metadata; refused to a logged-out visitor, to its sender, and to a direct table read; opened in two tabs at once: shown once; a second opening gives no picture; reporting; declining deletes; the report window; an unopened photo expiring after 24 hours; an expired age check; withdrawing; blocking | **40 of 40** |
| **F. Languages**          | One player in Portuguese and one in English, through flirting, the quiz and the wheel: the same question and prompt ids, each in their own language; changing language mid-session re-renders the open screens without a reload                                                                                                                                                                                                                                                                                                                         | **14 of 14** |

Notes:

- **D's two "page problems"** are the refusal the journey checks for (`couple_already_linked`, HTTP 400).
- **C and E logged `too_many_requests`** on lists such as `get_my_truth_or_dare_games`: 2 in C, 5 in E. The journeys play a whole game in under a minute (E: about 240 requests in its busiest minute, with the test's own driver spinning turns as fast as the database allows). The app kept what it had shown and caught up on its next check. A real game, a turn every half minute or more, stays far below the limits.
- **E's first final run** stopped on a timing problem in the test script, not the app: when one tab opened the photo, the other tab's button went away (the live update arrived first) before the script's click, and the script waited for it. The app showed the photo once, as it should. The script now accepts either outcome; the rerun passed 40 of 40, with both clicks landing and the second tab told "That photo has already been opened."

## The new app on the old database

The test project has 35 migrations. The same app was run against a local copy of the database stopped at `20261220120000`, with discovery and Tic-tac-toe on (`results\old-database\`):

| Check                                                        | Result                                                                                                                                 |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Registration, the profile, Discover, matching                | Pass                                                                                                                                   |
| The quiz, the wheel and Modo Casal say they aren't available | Pass, all three                                                                                                                        |
| A flirt request reaches the other player                     | Pass                                                                                                                                   |
| A wink is delivered                                          | **Fail, as expected**: `invalid_message`. The app says "Not sent. That message isn't available. Choose another." It needs migration 36 |
| Tic-tac-toe can be offered                                   | Pass, after the fix below (it failed first)                                                                                            |

## Without live updates

`journeys/realtime-down.mjs`: two players, the live connection blocked for 70 seconds while they sit on five screens. Before Step 6's fix, the four lists that count as browsing checked every 5 seconds and used about **46** of the 60 browsing requests a minute with the player doing nothing. After it:

| Measure                       | Result                                                                          |
| ----------------------------- | ------------------------------------------------------------------------------- |
| Browsing requests, 70 seconds | 21 (matches 5, couples 5, games 5, quizzes 5, friends 1): about **18 a minute** |
| Requests refused              | **0**                                                                           |

## Screens at six sizes

`journeys/screens.mjs` opened **30 screens** with real data (a match, a conversation, flirting, a finished and an unfinished quiz, a game with photos agreed, a linked couple with challenges agreed, a third player) at **320 × 568, 360 × 800, 390 × 844, 430 × 932, 768 × 1024 and 1366 × 768**. For each, it checked that nothing sticks out past the sides of the screen, and saved the whole page and the first screen.

- **Result:** 31 of 31, after one fix: at 320 × 568, Discover's Skip and Like buttons started out under the menu at the bottom. Fixed: see below.
- **Screenshots:** 180 of whole pages in `C:\Users\root\Documents\multifulgame-local-backend\results\screens\`, and 180 of the first screen in its `first-screen\` folder. Named `<screen>-<width>x<height>.png`.
- **Looked at by eye:** Discover, the quiz result and question, the wheel and a turn, the flirt screen, the couple's dashboard, Modo Casal's first screen, a match and registration, at the smallest and largest sizes. The look is the mature one of Step 1: ruby, burgundy and wine, still.
- **Hearts:** no animated hearts anywhere. Heart icons are still (Like, Modo Casal's icon). The one heart that moves is the "Show interest" flirt's icon, which settles in once when it arrives, like every flirt, with a thin gold ring that fades. Nothing floats, beats or loops. Covered by `tests/look.test.ts`.
- **Full-page captures** draw fixed parts (the menu at the bottom, the background) where the first screen ends. That's how the capture works, not the app; the first-screen captures show the real view.

## Security, data and performance

**Migrations.** None of the 35 existing migrations was edited. The 7 new ones were checked on the local copy with the deployment plan's checklist query: **16 of 16**. Across the whole database, all 42 migrations:

| Check                                                                 | Result                                                                        |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Public tables without row-level security                              | None                                                                          |
| Public functions without a fixed, empty `search_path`                 | None                                                                          |
| Public functions a logged-out visitor can call                        | None                                                                          |
| Private functions anyone can call through the API                     | None                                                                          |
| Public tables a logged-out visitor has any right on                   | None                                                                          |
| Public tables players can insert into, update or delete from directly | None: every change goes through the database's own functions or column rights |
| Views                                                                 | None                                                                          |

The journeys also tried, as real requests: the photo as a logged-out visitor (`permission denied for function`), as its sender (`photo_not_found`), and the photos table directly (`permission denied for table`); someone else's private channel (refused); a Modo Casal link for a player already in a couple (`couple_already_linked`).

**Photo storage.** Pictures are kept in PostgreSQL, in a private table nobody but the database's own functions can read (not even with the secret key). Advantages and limitations are in [view-once-photos.md](view-once-photos.md#storage-advantages-and-limitations). No change: moving the pictures elsewhere needs approval, and how long they're kept needs the lawyer.

**Frontend performance.** The production build loads about 37 KB (compressed) of the app's own code first, plus React (101 KB) and supabase-js (57 KB), which rarely change. Each area (players, the quiz, the wheel, Modo Casal, the languages) loads only when opened. Since Step 6, the four browsing lists check every 15 seconds without live updates (5 seconds before), and the rest every 5 seconds; every list checks once a minute with live updates.

## Builds

| Build                       | Command                                   | Talks to         | Photos and camera    | Camera check | Intimate pack            | Secret keys |
| --------------------------- | ----------------------------------------- | ---------------- | -------------------- | ------------ | ------------------------ | ----------- |
| Website                     | `npm run build`                           | live project     | in (switches decide) | out          | in (off in the database) | none        |
| Store apps (Android, iOS)   | `npm run build:native-web`                | live project     | **out**              | out          | **out**                  | none        |
| Camera test app             | `npm run build:camera-test-web`           | **test project** | in                   | in           | **out**                  | none        |
| Standard TEST apps (test.3) | `tools\build-standard-web.mjs` in the kit | **test project** | **out**              | out          | **out**                  | none        |

The standard TEST apps are the store build itself (`native` mode, the same files left out), pointed at the test project. The kit's script refuses, and deletes, a build that names the live project. "Secret keys: none" means no key follows `sb_secret_` anywhere: the only such text is the app's own check that refuses a secret key.

## The Android test package

`C:\Users\root\Documents\multifulgame-test-build-1.0-test.3\`. The earlier test.1 and test.2 files are untouched in `C:\Users\root\Documents\multifulgame-test-build\`, and Step 5's camera test APK is kept in the new kit's `previous\` folder. The production APKs in `android\app\build\outputs` are unchanged (15 December).

|                              | Standard release                                                    | Standard debug                                                     | Camera test                                                        |
| ---------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| File                         | `TEST-multiplayergame-1.0-test.3-release.apk`                       | `TEST-multiplayergame-1.0-test.3-debug.apk`                        | `CAMERA-TEST-multiplayergame-1.0-test.3-debug.apk`                 |
| App ID                       | `com.multiplayergamefordating.app.test`                             | `com.multiplayergamefordating.app.test.debug`                      | `com.multiplayergamefordating.app.cameratest`                      |
| Version                      | `1.0-test.3`, code 3                                                | `1.0-test.3-debug`, code 3                                         | `1.0-test.3-cameratest`, code 3                                    |
| Name on the phone            | TEST · Multiplayergame for dating                                   | TEST debug · Multiplayergame for dating                            | CAMERA TEST                                                        |
| Build type                   | release, not debuggable                                             | debug, debuggable                                                  | debug, debuggable (release refused)                                |
| Android                      | 8 (API 26) and later, target API 37                                 | the same                                                           | the same                                                           |
| Permissions                  | Internet only                                                       | Internet only                                                      | Internet and camera (camera optional on the device)                |
| Backups, unencrypted traffic | off, off                                                            | off, off                                                           | off, off                                                           |
| Signature                    | v2, the release key, SHA-256 `34ae556a…a7cf3f0d`                    | v2, the debug key                                                  | v2, the debug key                                                  |
| Supabase                     | the test project only; the live project's ID in no file             | the same                                                           | the same                                                           |
| Feature code                 | the store build's: no photos, camera, camera check or intimate pack | the same                                                           | photos, camera, camera check; no intimate pack                     |
| Web files                    | byte-identical to the kit's `web\`                                  | the same                                                           | byte-identical to `android\camera-test\build\assets\public`        |
| SHA-256                      | `c55487ca06d70e2d3297277e837e2c813285c14d8c2bb64ed0f2b569c08ef43c`  | `a5a7d1acc7a2900529707274521f5f06cac89e6797395771ebbb8d3a07dd757a` | `006841b41901e4af890bbc64335783b3f32e541e4819a32c3e17a7d11fa06e43` |

The three can be installed side by side: their app IDs differ from each other and from the real app.

**Built but not installed.** None has been installed on a phone or emulator.

## Defects found and fixed in Step 6

| #   | Found by                   | Defect                                                                                                                                                                                                              | Fix                                                                                                   | Test                                                                     |
| --- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| 1   | Journey A                  | A new player who had just finished their profile saw "Finish your profile first" in Discover, and no Discover or Matches in the menu, until the next regular check, up to a minute later                            | `ProfileForm` reads discovery again after saving                                                      | `finishingProfile.test.ts`                                               |
| 2   | The old-database journey   | The same for the features: Tic-tac-toe with a match wasn't offered until the features were read again. The database needs a finished profile for it, and the app had read them at login, before the profile existed | `ProfileForm` reads the features again after saving                                                   | `finishingProfile.test.ts`, on the database and in the code              |
| 3   | `realtime-down.mjs`        | Without live updates, four lists checking every 5 seconds used about 46 of the 60 browsing requests a minute, leaving the player little for Discover                                                                | Those four check every 15 seconds without live updates (`src/lib/refreshTiming.ts`); the rest every 5 | `refreshTiming.test.ts`; measured again: about 18 a minute, none refused |
| 4   | The six-size screen review | At 320 × 568, Discover's Skip and Like buttons started out under the menu                                                                                                                                           | On screens up to 600 px high, the card may be smaller and the description is read out but not shown   | `look.test.ts`; the screen review, 31 of 31                              |

Also corrected: the local backend's stand-in for live updates (a missing sequence right), and several test scripts. Neither is part of the app.

## Known issues left as they are

- **Flirting needs migration 36**, and the quiz, the wheel and Modo Casal need 37 to 40, on the test project. See the [deployment plan](test-database-deployment-plan.md).
- **The "Show interest" flirt's heart settles in once** when it arrives, like every flirt. Not floating, beating or looping hearts; the client may still want a different icon.
- **Labels at the bottom of the wheel read upside down**, as on any wheel that turns. Each segment's name is also read out, and shown in the result.
- **On the smallest phones** (320 × 568), the name and tags cover more of the Discover portrait.
- **Very fast play** can meet the per-minute limits, as in journeys C and E. The app keeps what it shows and catches up.

## Not tested

- **On a real phone**: none of the three APKs has been installed. The camera's system permission, the camera light, the gallery, background behaviour, the keyboard and the back button on Android are still to be tried by hand.
- **iOS**: no iOS app has been built or compiled. It needs Apple's developer membership, Codemagic and a registered iPhone.
- **The remote test project**: not changed and not tested against; the migrations aren't on it.
- **Supabase's own Auth and Realtime services**: the journeys used stand-ins with the same protocol. Their behaviour on the test project was last tested in Milestone 2, for the features of that time.
- **Emails**: confirmation and password emails weren't sent.
- **Screen readers** (TalkBack, VoiceOver): not tried in Step 6.
- **The AI companion with a real provider**: no paid service is used.

## The seduction deck and test.6 (24 December 2026)

The checks of [Cartas da Sedução](card-game.md), the second deck of the card game, with its photos, and of the Android test package 1.0-test.6, which has the camera in the standard TEST app. Run on 23 and 24 December 2026, on the code in the working folder: commit `ea64b77` plus every uncommitted change, including this work. Nothing was committed, pushed, deployed, published or applied to either Supabase project, and no switch was changed on either.

### Summary

| Check                                         | Result                                                          |
| --------------------------------------------- | --------------------------------------------------------------- |
| Types, lint, formatting (`npm run check`)     | Pass                                                            |
| Unit and database tests (`npm test`)          | **571 of 571** pass, 0 skipped (525 at test.5)                  |
| Browser tests (`npm run test:browser`)        | **12 of 12** pass, twice                                        |
| The 44 migrations on PostgreSQL 17            | All applied, in order, with no error                            |
| Journey H: Cartas da Sedução, two players     | **54 of 54**                                                    |
| The classic deck, in three set-ups            | **31 of 31**                                                    |
| Journey E: Verdade ou Desafio's photos, again | **40 of 40**                                                    |
| Races on the card game                        | **11 of 11**                                                    |
| Builds                                        | Website, store (native) and native-test: built and inspected    |
| Android APKs, 1.0-test.6                      | Release and debug built, signed and inspected: no problem found |
| The earlier APKs and bundles                  | All 28 unchanged, by checksum                                   |
| Real phones, iOS, the remote test project     | **Not run**                                                     |

### What was real and what was a stand-in

As in Step 6 ([above](#what-was-real-what-was-a-stand-in-what-wasnt-run)): a real PostgreSQL 17 (embedded-postgres) with all 44 migrations, the real PostgREST, the app's production build in Chrome driven by Playwright; logins and live updates by the local backend's stand-ins; Chrome's made-up camera. The unit tests' database is PGlite.

### Automated tests

No test was removed, skipped or loosened. New:

| File                                  | Tests | What they hold                                                                                                                                                                                                                                           |
| ------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/seductionCards.test.ts`        | 17    | The switch, also turned off during a game; choosing the deck and level, privately; level 3 only with the 18+ area for both; the deal; turns, A or B, Done and Skip; points, doubled or for both; the specials; lowering; finishing; restarting; refusals |
| `tests/seductionCardPhotos.test.ts`   | 10    | Consent for each game; one photo a turn, by the right player, with no points; opening once; declining, taking back, reporting; blocks and the game ending; the switches                                                                                  |
| `tests/seductionCardsContent.test.ts` | 9     | 60 cards (15, 15, 15, 10 and 5), two different options on each, three languages, ids, levels and classifications; the database's catalogue the same as the app's; nothing web-only                                                                       |

Also extended: `access`, `experiences`, `viewOncePhotos`, `restrictions` and `nativeBuild` (the store build leaves out the photo screens and the web-only pack; the stand-ins have the same names as what they replace).

**Found while writing the documents, and fixed:** the `seduction_cards` switch was checked when a game started, but not on each move, so a game already being played when the switch went off could go on. Verdade ou Desafio checks its switch on every move. Drawing, choosing and resolving a card now refuse while the switch is off, before anything is looked up; reading, lowering the level and ending the game still work. The change is in the new migration `20261229120000_add_seduction_cards.sql`, which is on no remote project, with a new test. Afterwards, on a new local database with all 44 migrations: `npm test` 571 of 571, journey H 54 of 54, the races 11 of 11, and the classic deck 11 of 11. The other classic set-ups and journey E ran before this change, which touches only Cartas da Sedução's moves. The test.6 APKs hold no migration, so they're unchanged.

One test caught a real problem: the English and Spanish texts said "Cartas da Sedução", with Portuguese letters, which `tests/i18n.test.ts` refuses. The game is now "Seduction Cards" in English and "Cartas de Seducción" in Spanish.

### Journeys

Two made-up players, Ana and Bruno, each in their own Chrome profile, on the local backend. Logs and screenshots: `C:\Users\root\Documents\multifulgame-local-backend\results\<journey>\`.

| Journey                                                           | What it covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Result       |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------ |
| **H. Cartas da Sedução** (`journey-h`)                            | Choosing the deck and level; Provocante locked without the 18+ area; the game at the lower level; the same card on both screens, live; a double tap choosing once; the choice seen live; Done giving points, on both scoreboards; Skip giving none; agreeing to photos; Carta coringa ×2 on a photo card; the camera on, the preview, sending; one photo, no points, the turn not ended; Bruno opening it once; Escolha do parceiro; lowering to Leve, nothing above it left; reconnecting after the live connection drops; ending; the result on both; the history; Jogar de novo | **54 of 54** |
| **The classic deck, new app, new database** (`journey-h-classic`) | The classic deck as before, from choosing it to the end                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            | **11 of 11** |
| **The classic deck, test.4's app, new database**                  | The app already sent to the client, on the database with the two new migrations                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | **10 of 10** |
| **The classic deck, new app, 42 migrations**                      | The new app on a database like the test project today: Cartas da Sedução isn't offered, the classic deck works                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | **10 of 10** |
| **E. View-once photos** (`journey-e`)                             | Verdade ou Desafio's photos and camera, after the photo screens were shared with the card game                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | **40 of 40** |

Notes:

- **Requests.** In journey H's minute of fast automated play, Ana made 96 requests (41 of them `get_card_game`) and Bruno 105 (34). None was refused.
- **Journey H's script** depended once on the random deal: when Troca de vez came before Bruno's card, Ana did the card, so Bruno, as designed, had no Skip button, and the script waited for one. Its first two turns now use plain cards. The app was right; the script wasn't.
- **The 42-migration set-up** logs one expected "not found" for `get_card_game` per page load (Ana 2, Bruno 1), after which the app reads the room as before.
- **The camera** was Chrome's made-up camera, not a phone's.

### Races

`races/card-race.mjs`, on PostgreSQL 17, two or more connections held at the same moment:

| Race                                        | Result                                |
| ------------------------------------------- | ------------------------------------- |
| Both players ready at once                  | One game, dealt once                  |
| Eight draws at once                         | One card                              |
| Option A and option B chosen at once        | One kept                              |
| Done five times and Skip five times at once | One outcome, with the matching points |
| A draw while both players lower the level   | Nothing above the new level           |
| Five photo sends at once                    | One photo, the same id                |
| Opened while the sender takes it back       | Either removed or opened, never both  |
| Both players end the game at once           | Ended once                            |
| Both players play again at once             | One new game                          |
| Turn numbers                                | Unique                                |

**11 of 11.**

### Builds

| Build                       | Command                                                        | Talks to         | Cartas da Sedução | Photos and camera | Web-only pack | Intimate pack |
| --------------------------- | -------------------------------------------------------------- | ---------------- | ----------------- | ----------------- | ------------- | ------------- |
| Website                     | `npm run build`                                                | live project     | in (switch off)   | in (switches off) | in (empty)    | in (off)      |
| Store apps                  | `npm run build:native-web`                                     | live project     | in (switch off)   | **out**           | **out**       | **out**       |
| Standard TEST apps (test.6) | `tools\build-standard-web.mjs` in the kit (mode `native-test`) | **test project** | in                | **in**            | **out**       | **out**       |

On the website, the card content and the photo code are in a chunk that loads only with the room, not in the first download. In the store build, no photo function, no camera call and no web-only pack is present; the photo suggestions' text is, as part of the cards, and is never shown there.

### The Android test package 1.0-test.6

`C:\Users\root\Documents\multifulgame-test-build-1.0-test.6\`. For the developer only: **not sent, and no client folder made.**

|                              | Release                                                                                          | Debug                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------ |
| File                         | `TEST-multiplayergame-1.0-test.6-release.apk`                                                    | `TEST-multiplayergame-1.0-test.6-debug.apk`                        |
| App ID                       | `com.multiplayergamefordating.app.test`                                                          | `com.multiplayergamefordating.app.test.debug`                      |
| Version                      | `1.0-test.6`, code 6                                                                             | `1.0-test.6-debug`, code 6                                         |
| Build type                   | release, not debuggable                                                                          | debug, debuggable                                                  |
| Android                      | 8 (API 26) and later, target API 37                                                              | the same                                                           |
| Permissions                  | Internet and **camera** (a camera not required to install)                                       | the same                                                           |
| Backups, unencrypted traffic | off, off                                                                                         | off, off                                                           |
| Signature                    | v2, the release key, SHA-256 `34ae556a…a7cf3f0d`                                                 | v2, the debug key                                                  |
| Supabase                     | the test project only; the live project's ID in no file                                          | the same                                                           |
| Feature code                 | Cartas da Sedução, photos (both games), camera, camera check; no intimate pack, no web-only pack | the same                                                           |
| Web files                    | identical to the kit's `web\`, besides Capacitor's two files                                     | the same                                                           |
| SHA-256                      | `704dafb0e55dc7c1d3f81b7fef367a35a79bb519f71c75b6fce3b1f5617abe5d`                               | `5acfb9ce69c966f055bdb4aad79c7e165309a8a5062a2631228c58a8bc3ad606` |

- They update test.5's standard apps in place: the same IDs and keys, a higher version code. **No separate CAMERA TEST app is needed** with them.
- The kit's scan searched 1,107 files for 7 known secret values and 6 patterns: nothing found.
- **On the test project as it is today**, test.6 plays the classic deck (Cartas da Sedução needs the two migrations), and has Verdade ou Desafio's photos and camera, which are on there.
- **Built but not installed** on any phone or emulator.

### Not tested

- **On a real phone**: test.6 hasn't been installed. The camera's permission, its light, the gallery, the background and the back button on Android are still to be tried by hand.
- **iOS**: not built.
- **The remote test project**: the two migrations aren't on it, and nothing was tested against it in this work.
- **Screen readers**: not tried.

## Remote answers and the flirt fix (24 December 2026)

The checks of [answers in the game](remote-answers.md), for playing Verdade ou Desafio and Cartas da Sedução from different places, of the [flirt fix](flirt-fix.md), of the client's review package, and of the Android test package 1.0-test.7. Run on 24 December 2026, on the code in the working folder: commit `ea64b77` plus every uncommitted change, this work included. Nothing was committed, pushed, deployed, published or applied to either Supabase project, and no switch was changed on either.

### Summary

| Check                                              | Result                                                                                |
| -------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Types, lint, formatting (`npm run check`)          | Pass                                                                                  |
| Unit and database tests (`npm test`)               | **602 of 602** pass, 0 skipped (571 at test.6)                                        |
| Browser tests (`npm run test:browser`)             | **12 of 12** pass                                                                     |
| The 45 migrations on PostgreSQL 17                 | All applied, in order, with no error; also on top of a database with data             |
| Journey R: Verdade ou Desafio answers, two players | **80 of 80**                                                                          |
| Journey S: Cartas da Sedução answers               | **20 of 20**                                                                          |
| Journeys H and E, again                            | **54 of 54** and **40 of 40**                                                         |
| The new app on 42 migrations                       | **10 of 10**, no failed request                                                       |
| Flirting with an old history, two players          | **61 of 61** (the code as it was: 10 of 21)                                           |
| Checklist query for the three migrations           | **13 of 13** true                                                                     |
| The review package against the app's files         | **17 of 17**                                                                          |
| Builds                                             | Website and store (native): pass; native-test, in the kit                             |
| Android APKs, 1.0-test.7                           | Release and debug built, signed and inspected: no problem found; the kit's scan clean |
| The earlier APKs and bundles                       | All 30 unchanged, by checksum                                                         |
| Real phones, iOS, the remote test project          | **Not run**                                                                           |

### Automated tests

No test was removed, skipped or loosened. New:

| File                                 | Tests | What they hold                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------ | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/gameResponses.test.ts`        | 24    | Off by default and games as before; written answers, by one or both; a retry sent once, a second refused; plain text, 300 characters, any language, never translated; hidden until both have answered; skipping; multiple choice; confirmation, photos and couples challenges take nothing written; in person only when both say so, and skipped when one says apart; only the two players, only through the functions; nothing after the game or to another round; suspension; blocks; reports; taking back; the daily limit; retention; a deleted account; the card game's answers, with points unchanged; the switch |
| `tests/gameResponsesContent.test.ts` | 7     | All 116 prompts classified, the same in the app and the database; photos are photo challenges; choices and texts complete in three languages; 34 texts for a distance, none asking to speak aloud; the original text when together; the card options that take an answer (93 of 110)                                                                                                                                                                                                                                                                                                                                    |

Outside the repository, the local backend's `journey-e` now finds the report reasons by their group, since the new "Onde vocês estão?" choice added radio buttons to the page.

### Journeys

Two made-up players, each in their own Chrome profile, on the local backend, in Portuguese. Logs and screenshots: `C:\Users\root\Documents\multifulgame-local-backend\results\kept-2026-12-24-responses\` and `results\kept-2026-12-24\`.

| Journey                                         | What it covers                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **R. Verdade ou Desafio answers** (`journey-r`) | The new sentence; a written answer arriving live in about a second, marked delivered; an emoji counted once; a double tap sending once; either player moving on; hidden until both have answered; 301 characters refused by the screen and the database; reporting; taking back; skipping; multiple choice; offline, then sent once; a draft after a reload; in person and back; the history; at most 2 reads in 15 quiet seconds; 320×568, 360×800, 390×844, 430×932 and 768×1024 with the keyboard open, and 1366×768, with no overflow |
| **S. Cartas da Sedução answers** (`journey-s`)  | The player doing the card answers, the other sees it live; points unchanged; refusals for the wrong player and an option without a field; skipping with an answer gives no points; Desafio em dupla, both answering; the results                                                                                                                                                                                                                                                                                                          |
| **Flirting** (`flirt-repro-after`)              | A match with 19 old gestures and new flirts, at seven sizes: a flirt reachable without scrolling, no empty space, the newest flirt shown, old gestures readable, swipes moving the page; both directions; ending and asking again; offline; too fast; Convidar para jogar                                                                                                                                                                                                                                                                 |
| **The new app on 42 migrations**                | As the test project is today: the game as before, with the old sentence, and no failed request                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **H and E**                                     | The card game and Verdade ou Desafio's photos, again                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |

Found and fixed along the way, each checked again afterwards:

- **A reported answer stayed on the reporter's screen until the next change.** Reporting now tells both apps to read the game again.
- **After one player said "apart", the other's screen still said they had said "together".** Saying apart now cancels what both had said.
- **The answer form's report reasons lacked "unwanted interaction".** Added, with its own list for answers.
- **On a database without the migration, the new app asked for the missing function on every read** (12 failed requests per player in the journey). It now notices once and stops; 0 failed requests.
- **For a moment after a reload, the old "Feito" button could show** before the game's mode was read. A short "Carregando…" now shows instead.
- **`photo.object_with_a_story` asked to tell a story out loud** at a distance. Found by the content test; it now has its own text for a distance (the photo, and the other player guesses its story).
- **The local backend's database couldn't store emoji** (it was in the Windows character set). It's created in UTF-8 now. This affected the test tool only.

### The review package

`C:\Users\root\Documents\multifulgame-revisao-roleta\`: the PDF (34 pages), the spreadsheet (164 rows, columns A to K), 33 images and the read-me. Every page of the PDF was rendered and the key pages looked at. The spreadsheet was read back: its headers, the frozen header, the filters, the decision list down to the last row, no empty cell in A to H. `verify-package.mjs` checks the folder against the app's own files: **17 of 17**.

### The Android test package 1.0-test.7

`C:\Users\root\Documents\multifulgame-test-build-1.0-test.7\`. For the developer only: **not sent, and no client folder made.**

|          | Release                                                            | Debug                                                              |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| File     | `TEST-multiplayergame-1.0-test.7-release.apk`                      | `TEST-multiplayergame-1.0-test.7-debug.apk`                        |
| Version  | `1.0-test.7`, code 7                                               | `1.0-test.7-debug`, code 7                                         |
| Supabase | the test project only; the live project's ID in no file            | the same                                                           |
| SHA-256  | `a791e7ac0b97056cdec268608a338fba18e68fe542266b379b0d28bb0b557924` | `81f6ea697e5363a079004f457eee70e943144042222a654ed61051fc81bcbc57` |

The same IDs, keys and permissions as test.6, and everything test.6 has, plus answers in the game and the flirt fix. **On the test project as it is today** it plays as test.6 does, with the old sentence: answers need the three migrations and the `game_responses` switch. Built but not installed on any phone or emulator.

### Not tested

- **On a real phone**: the keyboard, the panel above the tab bar and the swipes were checked in Chrome's phone mode, not on a phone.
- **iOS**: not built.
- **The remote test project**: the three migrations aren't on it.
- **Screen readers**: not tried.

## Final phase (24 December 2026)

**Later the same day**, after the photo switches were turned off on the test project (13:27 UTC, [the record](test-project-activation-2026-12-24.md#then-the-photos-turned-off)), a new database test file, `tests/photosSwitchedOff.test.ts` (3 tests: with the switches off, agreeing, sending and opening refused and no photo on the wheel; declining, taking back, withdrawing and reporting still working; the clean-up removing waiting photos and keeping reported ones). Then: **629 of 629** unit and database tests, **12 of 12** browser tests, `npm run check` passing. The rest of this section is as it was.

The checks of the final development and consolidation phase: [Minha curiosidade](personalized-quiz-questions.md), the [final review of answers in the game](remote-answers.md#the-final-review-24-december-2026), the [card photo switch](card-game.md), the corrections of earlier briefs checked again, the [deployment plan](final-test-deployment-plan.md) and its rehearsal, the content review, and the Android test package 1.0-test.8. Run on 24 December 2026, on the code in the working folder: commit `ea64b77` plus every uncommitted change, this work included. Nothing was committed, pushed, deployed, published or sent. Neither Supabase project was changed, and no switch was changed on either. The only contact with the test project was the owner's authorized read-only look at its switches and migration history (05:37 UTC).

### Summary

| Check                                                 | Result                                                                                                                                           |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Types, lint, formatting (`npm run check`)             | Pass                                                                                                                                             |
| Unit and database tests (`npm test`)                  | **626 of 626** pass, 0 skipped (602 at test.7)                                                                                                   |
| Browser tests (`npm run test:browser`)                | **12 of 12** pass                                                                                                                                |
| The 48 migrations on PostgreSQL 17                    | All applied, in order, with no error: on an empty database, and on a copy upgraded from the test project's history                               |
| Journey Q: Minha curiosidade, two players             | **46 of 46**, on the full database and again on the upgraded copy                                                                                |
| The earlier journeys, on all 48 migrations            | A 21, B 21, C 27, D 33, E 40, F 14, G 12, H 54, R 80, S 20: every check passed (D's 2 page problems are its intended refusal of a second couple) |
| The card game with motion on, and with reduced motion | 55 of 55 each: the deal and the turn-over animate with motion on; nothing animates with reduced motion                                           |
| Language switching, every screen, three languages     | **31 of 31** screens                                                                                                                             |
| Screens at six sizes                                  | 35 screens at 320, 360, 390, 430, 768 and 1366 px wide: nothing overflows. One defect found and fixed (below)                                    |
| test.8 on the test project's state (42 migrations)    | Minha curiosidade 13 of 13, answers 10 of 10, flirting 65 of 65, the classic card game 10 of 10                                                  |
| The rehearsal of the deployment                       | Every step passed; the checklist query **17 of 17** true ([the plan](final-test-deployment-plan.md#the-rehearsal-on-this-computer))              |
| The review packages against the app's files           | The wheel's 17 of 17; the cards' and the quiz's spreadsheets 26 of 26                                                                            |
| Builds                                                | Website and store (native): pass; native-test, in the kit                                                                                        |
| Android APKs, 1.0-test.8                              | Release and debug built, signed and inspected: no problem found; the kit's scan clean                                                            |
| The earlier APKs and bundles                          | All 32 unchanged, by checksum; the project's `android\` folder unchanged                                                                         |
| The client's folder                                   | 44 files, each identical to its source; no password, key, e-mail or project ID found, in the documents or inside the spreadsheets and the PDF    |
| Real phones, iOS, the remote test project             | **Not run**                                                                                                                                      |

### What was real and what was a stand-in

- **Real:** PostgreSQL 17 with the 48 migrations, PostgREST, the app's production build, two Chrome profiles at once, the APKs' contents and signatures.
- **Stand-ins:** the local backend's login and live-update servers stand in for Supabase's (the same as in earlier reports). Chrome's phone mode stands in for a phone, and its made-up camera (a test pattern) for a camera.
- **Not run:** a phone, iOS, the test project.

### Automated tests

No test was removed, skipped or loosened. New:

| File                                      | Tests | What they hold                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/personalizedQuizQuestions.test.ts` | 22    | The switch; the text and option rules; partners only; 2 a day, deleting not giving it back, the São Paulo day, the single-statement count; 10 per partner; the author's rights; one per quiz, in place of a drawn question, the same for both; taking turns; never to anyone else; given back after a decline, cancel, timeout or early end; the preference; skipping; reports; blocks; no rights on the tables; suspension; retention; deleted accounts |

Changed, each to hold more, not less:

- `gameResponses.test.ts` and `gameResponsesContent.test.ts`: the 5 prompts that reveal together, the same in the app and the database; a prompt both answer that isn't one of the five (`compliment_duel`, `what_you_have_in_common`) shows each answer as soon as it's sent; 93 + 13 = 106 card options with an answer.
- `seductionCardPhotos.test.ts`: card photos need `card_game_photos` too. With the card game, photos and the camera on but it off, the game offers no photos, agreeing to them is refused, and the card game's photos and camera say unavailable.
- `access`, `restrictions`, `experiences` and `couples`: the new tables and functions in the lists of what players can reach, each with a decision for suspended players; a written question and skipped questions left out of Modo Casal's insights.

### Journeys

Two made-up players, each in their own Chrome profile, on the local backend. Logs and screenshots: `C:\Users\root\Documents\multifulgame-local-backend\results\`, with the rehearsal's in the `*-after-48` folders; a selection in [screenshots/final-phase/](screenshots/final-phase/).

| Journey                                               | What it covers                                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Q. Minha curiosidade** (`journey-q`)                | The card and the page; the counter, the preview, the 250 limit; 2 a day, changing, deleting without giving it back; the question in the next quiz, at the same place for both, as written (Portuguese, in Bruno's English app); nothing showing the author; skipping; reporting; the result; five writes at the same moment (2 through, 3 refused); two invitations at the same moment (one quiz, the question in it once) |
| **The new app on 42 migrations** (`older-database-q`) | No Minha curiosidade card, the page saying it's unavailable, a quiz without "Pular" or "Denunciar", an answer saved, no Cartas da Sedução deck, and no failed request other than the expected "not found", once each                                                                                                                                                                                                       |
| **Flirting with the old history** (`flirt-repro`)     | The Ana_Teste scenario: a match with 19 old gestures and new flirts, at seven sizes, both directions; 65 of 65, on 42 migrations and after the six                                                                                                                                                                                                                                                                         |
| **C, F and H, again**                                 | Verdade ou Desafio and the card game with the final rules: the dare at a distance takes a written answer, the prompt shown is the distance text, and the card game deals and turns with motion on                                                                                                                                                                                                                          |
| **Language switching** (`language-switch`)            | Every screen, Minha curiosidade included, changes at once from English to Portuguese to Spanish                                                                                                                                                                                                                                                                                                                            |
| **Invitation links** (`journey-g`)                    | The "Recebeu um link?" box on a second player's screen, in three languages                                                                                                                                                                                                                                                                                                                                                 |

Found and fixed along the way, each checked again afterwards:

- **On a 320 px wide phone, the card game's scoreboard broke names mid-word**, four letters a line. Under 360 px the two seats now stack (`SeductionTable.tsx`). `screens.mjs` ran again, 36 of 36: 360 px and wider are unchanged.
- **While Minha curiosidade's migration was being written**, a scripted edit turned a `$$` into `$` in one function. The database tests caught it at once; fixed before anything ran elsewhere.
- **Two of the new read functions let a suspended player read**, unlike the newer features. They now refuse, and reporting, saying no and deleting one's own question still work for a suspended player and with the switch off.
- **Four journey scripts** expected the old rules (a dare finished with "Done" at a distance; the prompt's original text), looked for the first radio button (now the language menu's), or looked for a match's celebration a moment too early. Only the scripts changed.

### The Android test package 1.0-test.8

`C:\Users\root\Documents\multifulgame-test-build-1.0-test.8\`, and the client's folder made from it, `C:\Users\root\Documents\multifulgame-client-delivery-1.0-test.8\`. **Neither was sent.**

|          | Release                                                            | Debug                                                              |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| File     | `TEST-multiplayergame-1.0-test.8-release.apk`                      | `TEST-multiplayergame-1.0-test.8-debug.apk`                        |
| Version  | `1.0-test.8`, code 8                                               | `1.0-test.8-debug`, code 8                                         |
| Supabase | the test project only; the live project's ID in no file            | the same                                                           |
| Keys     | the release key, as test.3 to test.7                               | this computer's debug key, as test.7                               |
| SHA-256  | `d7ea530e4a69f4b2c5f12b607c24f7bd3a87533d68537cc550e9f37c3cc35e1c` | `0e9a3fdcb15d29ab8e9f074288c7cb2c71e774ad97526bf7c14cd521024b6ae1` |

The same IDs, keys and permissions (the Internet and the camera) as test.7, so it installs over test.3 to test.7. Everything test.7 has, plus Minha curiosidade, the final rules for answers, the card photo switch and the scoreboard fix. **On the test project as it is today** it plays as test.7 does: the new features need the six migrations and their switches. Built but not installed on any phone or emulator.

### Not tested

- **On a real phone**: nothing of this phase.
- **iOS**: not built.
- **The remote test project**: the six migrations weren't on it when these tests ran. They were applied later on 24 December, at 11:04 UTC, with their switches off, and checked there: 17 of 17 ([the record](test-project-migration-2026-12-24.md)). The new features haven't been used there yet.
- **Screen readers**: not tried.

## Designated testers and test.9 (24 December 2026)

The checks of the brief to give the client's chosen testers every eligible feature: [designated testers](designated-testers.md) (migration 49), Minha curiosidade's activation for compatible testers, the photo and camera route, the [age checks](age-verification-review.md), the [couples catalogue](couples-activity-catalogue.md), the [avatar layer](avatar-style-integration.md), the final UX review, and the Android test package 1.0-test.9. Everything ran **on this computer only**. The test project and the live project weren't contacted, and nothing was sent.

### Summary

| Check                                                          | Result                                                                                                                                                                                                                      |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Types, lint, formatting (`npm run check`)                      | Pass, no lint warning                                                                                                                                                                                                       |
| Unit and database tests (`npm test`)                           | **650 of 650** pass, 0 skipped (626 at test.8, then 629 with `photosSwitchedOff`)                                                                                                                                           |
| Browser tests (`npm run test:browser`)                         | **12 of 12** pass                                                                                                                                                                                                           |
| The 49 migrations on PostgreSQL 17                             | All applied, in order, with no error                                                                                                                                                                                        |
| The test.9 candidate, every journey, all four features granted | A 21, B 21, C 27, D 33, E 40, F 14, G 12, H 55, Q 46, Q2 27, R 80, S 20: every check passed                                                                                                                                 |
| One tester and one player who isn't (journey T)                | **31 of 31**: with the test.9 candidate, test.8's files and test.9's files                                                                                                                                                  |
| The flirt history at six sizes (journey W)                     | **20 of 20** with test.9; **18 of 20 with test.8**, the defect fixed (below)                                                                                                                                                |
| Screens at six sizes                                           | 35 screens at 320, 360, 390, 430, 768 and 1366 px: **36 of 36**, nothing off the side                                                                                                                                       |
| test.8's own files on the final migration 49, with grants      | E 40, H 55, Q 46, T 31: every check passed                                                                                                                                                                                  |
| test.9's own files (the signed release APK)                    | On 49 migrations: T 31, Q 46, E 40, D 33, C 27, W 20. On the test project's 48 migrations: A 21, B 21, C 27, D 33, F 14, R 80, S 20, and with Minha curiosidade on for everyone, Q 46 and Q2 27 (Skip offered as in test.8) |
| Language switching, every screen, three languages              | **31 of 31** screens follow a change between English, Portuguese and Spanish, on test.9's files with the four features granted                                                                                              |
| Minha curiosidade offline (journey Q3, new)                    | **13 of 13** with test.8's files and with test.9's: the answer waits, goes by itself once, reaches the partner                                                                                                              |
| The prepared SQL for the test project                          | Tried on a local copy (PGlite): it refuses what it should, grants 12, replaces cleanly, revokes all 12, and never changes a switch for everyone                                                                             |
| Builds                                                         | Website: built. Store (`native` mode, web part only, into a scratch folder): no photos, camera, camera check or intimate pack. `native-test`: in the kit                                                                    |
| Android APKs, 1.0-test.9                                       | Release and debug built, signed and inspected: no problem found; the kit's scan clean                                                                                                                                       |
| The earlier APKs and bundles                                   | All 38 unchanged, by checksum; the project's `android\` source files unchanged                                                                                                                                              |
| Real phones, iOS, the remote test project                      | **Not run**                                                                                                                                                                                                                 |

### Authorization, case by case

Each case the brief listed, and where it's tested. "Unit" is `tests/designatedTesters.test.ts` (11 tests, PGlite); "journey" is real PostgreSQL 17 through the real API server and the app in Chrome.

| Case                                 | Result                                                                                                                                          | Where                                      |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| Two authorized players               | Photos, the camera, card photos and written questions work, between them only                                                                   | Unit; journeys E, H, Q (test.8 and test.9) |
| One authorized, one not              | Nothing shared is offered to either; agreeing or skipping through the API is refused; a question written for the other waits and is never asked | Unit; journey T                            |
| Two unauthorized                     | Nothing offered, the same as the switch off                                                                                                     | Unit                                       |
| Expired                              | The feature goes at the expiry, with no action                                                                                                  | Unit                                       |
| Revoked                              | At once; waiting photos removed by the clean-up                                                                                                 | Unit; journey T                            |
| Blocked                              | A block ends the game and removes the waiting photo, as before                                                                                  | Unit; journey E                            |
| Suspended                            | Refused, as before; the new function is decided for suspended players                                                                           | Unit; `restrictions.test.ts`               |
| Missing consent                      | When only one of two testers has agreed in a game, the photo isn't on the wheel                                                                 | Unit                                       |
| Incompatible app versions            | A grant for Minha curiosidade without version 8 or more is refused by the database                                                              | Unit                                       |
| A player granting themself           | Refused: players can't reach the private schema                                                                                                 | Journey T                                  |
| Reading who is a tester              | Refused: no table, view or function gives the list to players                                                                                   | Unit; `access.test.ts`; journey T          |
| The global switch, and emergency off | `enabled` still turns a feature on for everyone; `designated_testers` false turns the testers' access off at once                               | Unit                                       |

### What was real and what was a stand-in

- **Real:** PostgreSQL 17 with the 49 migrations, PostgREST, the app's production builds (the test.9 candidate, and the web files taken out of the signed test.8 and test.9 release APKs, with only the address and public key changed), two Chrome profiles at once, the APKs' contents and signatures.
- **Stand-ins:** the local backend's login and live-update servers stand in for Supabase's. Chrome's phone mode stands in for a phone, and its made-up camera (a test pattern) for a camera. Every picture was made up and shows nothing personal.
- **Not run:** a phone, iOS, the test project.

### Automated tests

No test was removed, skipped or loosened. New:

| File                                    | Tests | What they hold                                                                                                                                                                                                                                                                                                |
| --------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/designatedTesters.test.ts`       | 11    | The cases above, the version rule, `can_skip_quiz_questions`, deleting an account                                                                                                                                                                                                                             |
| `tests/coupleActivityCatalogue.test.ts` | 5     | Every activity has a difficulty, named in every language; no picture yet, and no file waiting without one; an approved picture needs its file, original credits and a description in every language; only open packs can have pictures; a picture shows only once approved and in the build, never a stand-in |
| `tests/avatarStyles.test.ts`            | 5     | The ids match the database's, the classic pictures' and the app list's; every screen takes the picture from one list; the classic look stays until the client approves another; a look is shown only with all 12 pictures; the styles folder holds only complete looks                                        |

Changed, each to hold more: `access.test.ts` (147 player functions, with the new one) and `restrictions.test.ts` (the new function refused to suspended players).

### Found and fixed

- **A grant for Minha curiosidade without an app version was accepted**, because SQL lets a check on NULL pass. Found by the new tests while migration 49 was being written; fixed with `coalesce`, before it ran anywhere else.
- **A new error code for a refused skip would have stalled test.8.** The first draft refused a skip in a mixed quiz with a new code. Run with test.8's own files, the app didn't know it, so it kept the skip and sent it again, and later answers waited behind it. The database now refuses with `invalid_request`, a code test.8 already shows and doesn't resend, and test.9 asks `can_skip_quiz_questions` before offering Skip.
- **On a laptop (1366 × 768 and 1440 × 900), the flirt history ran below the window**, so the newest flirt needed a page scroll. The history now fits the window on wide screens (`useFitToScreen.ts`). Journey W: 18 of 20 with test.8, 20 of 20 with test.9; phones unchanged.
- **The new function had no decision for suspended players**, which `restrictions.test.ts` requires of every player function. It now refuses them.
- **Journey scripts:** the screens journey looked for a match's celebration once without waiting (the celebration then covered Discover, 34 of 35); journey E with grants ran into its own minute's request allowance after the extra page reloads; journey T used a wrong parameter name. Only the scripts changed.

Seen and left as they are:

- **Journey R failed once** on test.9's files at 48 migrations, 79 of 80: "A draft is still there after a reload". A draft is kept per prompt (`game:turn:prompt`), and the journey replaces the wheel's random prompt through SQL just after the spin. When that change reached the page after the script had typed, the draft was kept under the first prompt, and the page reloaded on the second. Players never have a prompt changed under them. The rerun passed 80 of 80; the app wasn't changed.
- **With test.9 on 48 migrations** and Minha curiosidade on for everyone, each player's app asks for `can_skip_quiz_questions` once per quiz and gets "not found" (logged as Q's 4 page problems), then offers Skip as test.8 does. With the switch off, as on the test project today, it doesn't ask.
- After a block, the open game page asks for the game and is told it's gone (`truth_or_dare_not_found`, shown as "Não encontramos esse jogo."), which the journeys log as page problems: E's 6. D's 2 are its intended refusal of a second couple.

### The Android test package 1.0-test.9

`C:\Users\root\Documents\multifulgame-test-build-1.0-test.9\`. **Not sent**, and no client folder made from it.

|          | Release                                                            | Debug                                                              |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------ |
| File     | `TEST-multiplayergame-1.0-test.9-release.apk`                      | `TEST-multiplayergame-1.0-test.9-debug.apk`                        |
| Version  | `1.0-test.9`, code 9                                               | `1.0-test.9-debug`, code 9                                         |
| Supabase | the test project only; the live project's ID in no file            | the same                                                           |
| Keys     | the release key, as test.3 to test.8                               | this computer's debug key, as test.8                               |
| SHA-256  | `5692ca258eb554f5054798dc91aa00b408e8e59420f08670b39b5326f5992176` | `77283b5e122e9f9c5ee3fecfcff9c6d9ce6c4a56718c371fe6e0b64bd5e5c184` |

The same IDs, keys and permissions as test.8, so it installs over test.3 to test.8. **test.8 stays usable**: see [designated-testers.md](designated-testers.md#the-apps-test8-and-test9).

### Not tested

- **On a real phone**: nothing of this brief. The camera of a phone has never been tried.
- **iOS**: not built ([the assessment](requirements-acceptance-matrix.md#ios-an-honest-assessment)).
- **The remote test project with grants**: migration 49 is on it since 24 December, 19:59 UTC ([the record](test-project-migration-49-2026-12-24.md)). The grants came later that night, without Minha curiosidade: see [below](#the-designated-testers-on-the-test-project-24-december-2026-night).
- **Screen readers**: not tried.

## Migration 49 on the test project (24 December 2026, evening)

With the owner's approval, migration 49 alone was applied to the test project at 19:59 UTC. The full record: [test-project-migration-49-2026-12-24.md](test-project-migration-49-2026-12-24.md).

### Summary

| Check                                                       | Result                                                                                                                                                                                                         |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The target, its history, switches and schema before         | As expected: 48 migrations, only 49 pending, the fingerprint the same as after 43 to 48                                                                                                                        |
| The backup before, restored on this computer                | Checksums OK; **PASS**, 2,195 of 2,195 objects                                                                                                                                                                 |
| The push                                                    | 49 alone, exit 0                                                                                                                                                                                               |
| The checklist after                                         | **16 of 16**                                                                                                                                                                                                   |
| Rows, security sweep, switches, the five accounts' features | All the same; one new table, empty; no grant                                                                                                                                                                   |
| The functions test.3 to test.9 call                         | All there, unchanged, callable by players                                                                                                                                                                      |
| The backup after, restored on this computer                 | Checksums OK; **PASS**, 2,228 of 2,228 objects                                                                                                                                                                 |
| The permission rules on a restore of the backup after       | **178 of 178**: two testers, a tester and a non-tester, two non-testers, expiry, revocation, a block, a suspension, no agreement, no age check, older app versions, the emergency switch, and changed requests |

### The regression checks afterwards

No app code changed after the test.9 build; only documents.

- `npm test`: **650 of 650** passed.
- `npm run check` (types, lint with no warnings, formatting): clean.
- `npm run test:browser`: **12 of 12** passed.
- The journeys with test.9's own files on the final migration 49 (T, Q, E, D, C, W) and on the test project's 48 (A, B, C, D, F, R, S) ran earlier the same day, with the same migration file, and passed ([above](#designated-testers-and-test9-24-december-2026)).

### Not tested

- **The grants on the test project**: not given at the time. They came later that night: see [below](#the-designated-testers-on-the-test-project-24-december-2026-night).
- **On a real phone**: test.9 hasn't been installed on one, and the camera of a phone has never been tried.

## The designated testers on the test project (24 December 2026, night)

With the owner's approval, the test project's designated testers were turned on, and the features were tried on the real test backend. The full record: [test-project-activation-testers-2026-12-24.md](test-project-activation-testers-2026-12-24.md).

### Summary

| Check                                     | Result                                                                                                                             |
| ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Before: target, history, switches, grants | 49 migrations, nothing pending, the switches as after 49, no grant                                                                 |
| The testers' installed app versions       | **None verified**: every Android sign-in of the three is from before test.6 existed. So no Minha curiosidade                       |
| The backup before, restored               | Checksums 9 of 9; **PASS**, 2,228 of 2,228 objects                                                                                 |
| The grant                                 | 9 grants at 21:11:22 UTC (photos, the camera and card photos × Ana_Teste, Ben_Test, Carla_Prueba), until 27 December, 21:11:22 UTC |
| Who has them                              | Out of 116 accounts, exactly the three for each, nobody for Minha curiosidade                                                      |
| The emergency stop, rolled back           | Every feature at 0 at once; back after the rollback                                                                                |
| The age checks                            | Strong checks renewed at 21:12:25 UTC; the 18+ area open to the three until 25 December, 21:12:25 UTC                              |
| Journey 15: photos and the camera         | **39 of 39**; rerun with exact timing: **39 of 39**                                                                                |
| Journey 16: card photos and a report      | 28 of 29 (a wrong table name in the script); corrected and rerun in full: **33 of 33**, twice                                      |
| Journey 17: a tester and a non-tester     | **35 of 35** (the first run's two failures were wrong expectations)                                                                |
| Journey 18: Entre Nós                     | 17 of 18 (a wrong column name in the script); corrected, same assertion, rerun in full: **18 of 18**                               |
| Journey 19: every screen of the APK       | 23 of 36 (the script loaded pages too fast and hit the 60-a-minute read limit; no error screen); paced rerun: **36 of 36**         |
| The photo clean-up                        | The opened photo's picture deleted on schedule; the reported one kept for review                                                   |

The journeys ran in Chrome on this computer, with the **signed test.9 release APK's own web files**, against the real test project. The camera was Chrome's fake camera. No phone was used.

### Observed

- **The new-photo notice: 0.8 s in Cartas da Sedução, 9.8 s in Verdade ou Desafio**, measured with `watchFor` (the first runs' 11.6 s and 4.5 s were read only after the script's own pause and database reads, so they are upper bounds; the 4.5 s was mostly that). The broadcasts came at 331 ms and 2.9 s. No logic defect: the test project stalled at those moments (the recipient's reads took 2.4 to 4.9 s instead of about 200 ms), and Verdade ou Desafio reads the game list and then the photos, one after the other. Recommended for the next build: fetch the photos directly on the photo message, and read less after each change. The client guide asks for a report above 15 s. Details: `test-project-activation-testers-2026-12-24.md`, "The photo timing".

### Not tested

- **Minha curiosidade between testers** on the test project: creating a question, the daily limit, the random insertion, the hidden author and the skip. Nobody has it until the versions are confirmed. On the test project, only the refusals were tried. On this computer: Q 46 of 46, Q2, Q3 and the 178-check matrix.
- **An unopened photo expiring after 24 hours**: not observable in one evening.
- **On a real phone**: test.9 hasn't been installed on one, and the camera of a phone has never been tried.
