# Complete testing report

Milestone 2, final validation. Written on 15 December 2026, for you, the client and developers.

Every result on this page is from the final code and all 33 migrations, unless it says otherwise. Each step's own report has more detail: [Step 2](../step-2/testing-report.md), [Step 3](../step-3/testing-report.md), [Step 4](../step-4/testing-report.md), [Step 5](../step-5/testing-report.md), [Step 6](../step-6/testing-report.md) and [Step 7](../step-7/testing-report.md).

## Where the tests ran

| Where                                       | What ran there                                                                                                                                                                                      |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **This computer** (local)                   | The automated tests; type checks, lint, formatting and the builds; Postgres 17.12 set up as Supabase is, for the races and the security review; Chrome against a simulated Supabase                 |
| **The test project** (`multifulgame-test`)  | Supabase itself: Auth, the API, Realtime, the scheduled job and the AI function, with made-up `@example.com` players only. Steps 3 to 7 were each validated there, and the whole journey at the end |
| **Physical devices**                        | **None.** No phone or tablet was available, and Android's emulator can't run on this computer                                                                                                       |
| **Production** (the live project, any host) | **None in this phase.** Steps 2 to 5 were applied and checked on the live project earlier, with your approval. Nothing is deployed                                                                  |

## Summary

| What                                                       | Where       | Result                                                                                                                                                                           |
| ---------------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                                 | Local       | 310 tests, all passed, none skipped, in 40 seconds                                                                                                                               |
| `npm run format`, `npm run check`, `npm run build`         | Local       | All passed: formatting, types, lint with no warnings, the build                                                                                                                  |
| `deno check` of the AI function                            | Local       | Passed                                                                                                                                                                           |
| Concurrency: the races of Steps 4, 5, 6 and 7              | Local       | All passed: 113 + 16 + 15 + 25 checks across four runs, no deadlock, no contradictory state                                                                                      |
| Security review of Step 7                                  | Local       | 76 passed, 0 failed                                                                                                                                                              |
| The guides' SQL, every block                               | Local       | All ran as described                                                                                                                                                             |
| Chrome, with the final build: Steps 4 to 7's suites        | Local       | 328 passed, 0 failed                                                                                                                                                             |
| The final build against older databases                    | Local       | All passed: 12, 11 and 17, against Steps 5, 4 and 3's databases                                                                                                                  |
| Older builds against the final database                    | Local       | The Step 6 build: 63 passed. The Step 5 build: 131 passed                                                                                                                        |
| Every screen at five sizes, in three languages             | Local       | 235 screen views, no problem, no page error                                                                                                                                      |
| Accessibility (axe-core, WCAG 2.1 A and AA, best practice) | Local, test | No findings on any of 34 pages and states checked                                                                                                                                |
| Applying, checking and rolling back Steps 6 and 7          | Test        | All passed ([database validation](database-validation.md))                                                                                                                       |
| Through the API and Realtime                               | Test        | Every part passed                                                                                                                                                                |
| Steps 6 and 7 in the browser                               | Test        | 24 passed, 0 failed                                                                                                                                                              |
| The companion, with test replies                           | Test        | 15 passed, 0 failed                                                                                                                                                              |
| **The end-to-end journey**, registration to deletion       | Test        | 64 passed, 0 failed (the second run; the first failed one check, the script's own mistake)                                                                                       |
| Android builds                                             | Local       | A debug APK, a signed release APK and an App Bundle; signatures, version, permissions and the web app inside checked ([Android build](android-build.md)). Not installed anywhere |
| iOS build                                                  | —           | **Not done:** needs a Mac ([iOS build](ios-build.md))                                                                                                                            |
| Physical devices                                           | —           | **Not done** ([the checklist](final-manual-testing-checklist.md))                                                                                                                |

## Automated tests

`npm test` runs every file in `tests/` with Node's test runner, on PGlite: Postgres compiled for JavaScript, in memory, with all 33 migrations applied in order. **310 tests, all passed**, none skipped or left to do, in 40 seconds, on 15 December 2026 after the last change to the code. `npm run check` (TypeScript, ESLint with no warnings allowed, Prettier) and `npm run build` passed too, and `deno check` passed for the AI function.

They cover Milestone 1 as well as Milestone 2: registration and its form checks, profiles, invitations, rooms and the card game, its translations, account deletion, discovery, matching, safety, the message catalogue, interactions, Tic-tac-toe and its rules, the companion and its providers, the 18+ area and experiences, languages, and who can reach what.

### No test was weakened

Each step's report lists what its tests changed. For Step 7, `git diff e9539be -- tests/` removes six lines, each replaced by something at least as strict: the old count of functions players can run (67, now 68), an import line, the old stand-in for scheduling a job, the old signature of a helper, and one test whose behaviour changed on purpose. That test, "losing the age check part-way stops messages, never leaving", became "…ends the experience for both at once, and stops messages", with nine checks instead of three ([details](../step-7/testing-report.md#changed)). Eleven tests were added. None was skipped, and none is marked to be skipped.

The browser suites were made stricter, too. The simulated Supabase now runs stable functions read-only, as Supabase's API does, so the suites would have caught the bug the test project found ([what happened](../step-7/testing-report.md#the-area-failed-through-the-api)).

## The database

[Database validation](database-validation.md) has the details. In short:

- **Races**, on Postgres 17.12 with separate connections, as separate phones would have:
  - Step 7's, R1–R7: 113 deleted accounts, nothing left of them, never the foreign-key error 23503;
  - Step 6's, E1–E13: 16 checks;
  - Step 4's, on all 33 migrations: 15;
  - Step 5's, Tic-tac-toe and the companion: 25.

  All passed, with no contradictory state and no deadlock. Run on the database before Step 7, Step 7's races fail twice, with the problems Step 7 fixed.

- **Rolling back**: on this computer and on a copy of the test project, each rollback gave back exactly what was there before, and the migrations then applied again identically.
- **Backups**: the test project's, restored on a throwaway Postgres, every row identical.

## Security

[The security review](security-review.md) goes through each area of Section 11 of the brief. The tests behind it:

- Step 7's own review, 76 checks, on Postgres with Supabase's roles;
- the access tests on the test project: 46 for Step 6 and 21 for Step 7, as players, as logged-out visitors and with the secret key, all passed, nothing saved;
- `access.test.ts` in `npm test`: every function players can run needs a login and has a fixed search path, and none declared stable writes anything;
- the races above, for concurrency;
- the journey below, for deletion, blocking and consent through the app.

## In the browser, on this computer

Chrome, driven by Playwright, against a simulated Supabase: the project's own migrations in PGlite, behind the same API the app uses. Made-up players only; nothing left this computer. Each suite was run with the final build after the last change to the app.

| Suite                    | Result                   | What it covers                                                                                                |
| ------------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------- |
| Step 7 (`s7-flow`)       | 38 passed                | Game history; a check revoked or running out during an experience; an account deleted on one of four devices  |
| Step 6 (`s6-flow`)       | 63 passed                | The 18+ area: guidelines, preferences, inviting with consent, the experience, reports, leaving, switching off |
| Step 5 (`s5-flow`)       | 64 passed                | The companion with test replies; Tic-tac-toe against the computer and with a match                            |
| Step 5, keyboard         | 26 passed                | Every part of the companion and Tic-tac-toe by keyboard only                                                  |
| Step 5, consent          | 31 passed                | The companion's consent: agreeing, withdrawing, a new notice, the break reminder                              |
| Step 5, recovery         | 10 passed                | Tic-tac-toe offline and back                                                                                  |
| Step 4 (`r4-flow`)       | 57 passed                | Asking and answering, conversations, gestures, the card game from a match, ending, blocking                   |
| Step 4, keyboard         | 26 passed                | The same by keyboard only                                                                                     |
| Step 4, Step 3's screens | 13 passed                | Discover, the match pop-up and Matches, on the new build                                                      |
| **Total**                | **328 passed, 0 failed** |                                                                                                               |

**Older databases and older builds.** Players can have any build while the database is at any step, so both directions were run:

| Build              | Database                                                               | Result                                                                                                                                                                                                      |
| ------------------ | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Final              | Up to Step 5, as the live project is now                               | 12 passed. Nothing of Step 6 is offered or asked for, apart from the area's address when typed. Each time the match page asked for the history, it was told it isn't there and showed none. No page errors. |
| Final              | Up to Step 4                                                           | 11 passed                                                                                                                                                                                                   |
| Final              | Up to Step 3, with Milestone 1's invitation links, rooms and card game | 17 passed                                                                                                                                                                                                   |
| Step 6 (`e9539be`) | All 33 migrations                                                      | 63 passed                                                                                                                                                                                                   |
| Step 5 (`33404bd`) | All 33 migrations                                                      | 131 passed, in four suites                                                                                                                                                                                  |

## On the test project

Each step from 3 to 7 was validated on the test project when it was built, as its own page describes. For Steps 6 and 7 together, on 15 December 2026 ([test-project validation](../step-7/test-project-validation.md)):

| Part                         | Result                                                                                                                                                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Backup and restore           | 415,036 bytes; restored on a throwaway Postgres; every row of 29 tables identical                                                                                                                            |
| Applying                     | The first five in 6.7 seconds; the sixth after the bug below; 33 of 33 in the migration history                                                                                                              |
| The guides' checklists       | Step 6: 15 rows true (one false at the end, as expected once players use the area). Step 7: 15 of 15                                                                                                         |
| Access tests                 | Step 6: 46 passed. Step 7: 21 passed. Nothing saved                                                                                                                                                          |
| The scheduled job            | Every minute; 80 runs, none failed                                                                                                                                                                           |
| The database types           | One difference from the code's, now in the code                                                                                                                                                              |
| Through the API and Realtime | Game history; a check revoked and one running out during an experience; deletions over HTTP while the account's other session and its match kept asking: every deletion completed, every answer a known code |
| A bug found there            | The area's page failed through the API: fixed by the sixth migration ([details](../step-7/testing-report.md#the-area-failed-through-the-api))                                                                |
| In the browser               | 24 passed (the sixth run; earlier runs found the bug and a second problem, both fixed)                                                                                                                       |
| The companion                | 15 passed: test replies in three languages; ten accounts deleted while a message was on its way, nothing left                                                                                                |
| Rollback rehearsal           | On a copy: exactly the database from before Steps 6 and 7, then the six applied again identically                                                                                                            |
| At the end                   | Every switch off, the companion with no provider; a final backup, 512,825 bytes                                                                                                                              |

### The journey

Section 12 of the brief asked for one journey from registration to account deletion, on the test project. Two new made-up players went through it in the final build, `tp7-journey`, in Chrome, against the test project's Auth, API, Realtime, database and AI function:

- **Rosa**, on a phone (390 × 844), in Brazilian Portuguese because the phone was, switching to English for a while; then on a tablet as well;
- **Teo**, on a desktop (1440 × 900), in Spanish because the computer was; then at a tablet's size (820 × 1180).

**64 checks passed, 0 failed**, with no page errors and no request to any other Supabase project. It was the second run. The first passed 63 and failed one: after Rosa chose to show up in discovery, the script waited for a heading the page doesn't have (the deck is a labelled region). Everything after it passed, matching included. With the wait corrected, the second run passed in full. Screenshots are in [screenshots](screenshots/), named `journey-*.jpg`.

| Section 12             | What happened                                                                                                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Registration        | Each registration page opened in the device's language. A date of birth under 18 was refused, saying why, and no account was made. Both registered on the app's own page and landed on Play.                     |
| 2. Profile set-up      | Both chose a username and an avatar; the database had them.                                                                                                                                                      |
| 3. Language            | Rosa switched to English: the page changed at once, stayed English after a reload, and the choice was saved with the profile. Then back to Portuguese.                                                           |
| 4. Discovery           | With no age check, Discover said it's for verified adults only, with no way round it. With a made-up basic check, each chose languages and showed up.                                                            |
| 5. Matching            | Teo liked Rosa, then Rosa liked Teo, among other made-up players (56 skipped on the way): "É recíproco!" and "¡Es mutuo!" for both, and one active match.                                                        |
| 6. Conversations       | Rosa asked, Teo accepted; "¡Hola!" reached Rosa as "Olá!". Rosa's phone went offline while Teo sent; back online, it arrived. The database kept three message ids, never words.                                  |
| 7. Social interactions | Teo asked to swap gestures, Rosa accepted and waved; Teo saw it in Spanish.                                                                                                                                      |
| 8. Card games          | Rosa invited, Teo accepted, both went to a private room, said they were ready and played a turn, each in their language. Rosa ended it from the match; no room stayed open.                                      |
| 9. Tic-tac-toe         | Teo invited, Rosa accepted; each move reached the other live; Teo won down the middle. Teo left; Rosa's room said it closed. The match's history listed the win and the card game, for both, in their languages. |
| 10. Mock AI            | Rosa opened Rubi, agreed to the notice, wrote, and got a reply marked as a test reply, in Portuguese.                                                                                                            |
| 11. Age eligibility    | Discovery needed a check (above). The 18+ area, with only a basic check, asked for a strong one and had nothing to press. With made-up strong checks, both could enter.                                          |
| 12. Themed experiences | Both agreed to the guidelines and chose the lounge. Rosa agreed and invited; Teo agreed and started it. Rosa's message reached Teo in Spanish. Teo reloaded: still on, with the message.                         |
| 13. Consent withdrawal | Rosa withdrew consent to the companion: told nothing more is sent, no message box, recorded as withdrawn. Teo left the experience: it ended for both at once, with Teo's consent withdrawn.                      |
| 14. Report and block   | Rosa reported Teo from the conversation, then blocked Teo: back to Matches, saying so. For Teo, the match had gone. Nothing stayed open; the block was recorded.                                                 |
| 15. Account deletion   | Each deleted the account from Profile with the password, was told so, and couldn't log in again. Nothing of either account was left in any table of `public`, `private` or `auth`, and the match went with them. |

Also covered, as Section 12 asked:

- **Three languages:** Portuguese and Spanish throughout, English for a part; no key names on any page.
- **Desktop and mobile:** a phone, a tablet and a desktop.
- **Network interruptions and reconnection:** Rosa's phone offline mid-conversation.
- **Refresh:** after the language change, and during the experience.
- **Simultaneous sessions:** Rosa on a phone and a tablet at once; a reply from the phone reached both.

Before and after the journey, the AI function on the test project was deployed with test replies, then set back to no provider. Every switch was off again at the end.

## Languages

Section 5 of the brief:

| Check                   | How it was tested                                                                                                                                                                         | Result |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Every text translated   | `i18n.test.ts`: every language has every text, with the same placeholders and tags; English and Spanish have no Portuguese in them. The sweep and the journey: no key names on any screen | Passed |
| The language kept       | `i18n.test.ts`: the last language asked for wins. The journey: kept after a reload and saved with the account                                                                             | Passed |
| The device's language   | `i18n.test.ts`: matched exactly, then by its main part, then English. The journey: a Spanish computer and a Portuguese phone opened in their languages                                    | Passed |
| Dates and times         | `i18n.test.ts`: dates follow the language, and the device's variety of it. Step 7's suite: the history's dates as real time elements, in each language                                    | Passed |
| Error messages          | `i18n.test.ts`: form checks and failures speak the current language. Checked for this report: each of the 68 codes the migrations raise by name has a text in all three languages         | Passed |
| Notifications           | The in-app notices, in each player's language, in Steps 4 to 7's suites and the journey. There are no push notifications: not built without your approval                                 | Passed |
| Accessibility labels    | Translated with everything else; axe checks that each control has a name                                                                                                                  | Passed |
| Read by native speakers | **Not done** ([the checklist](final-manual-testing-checklist.md#browsers-assistive-technology-translation))                                                                               | —      |

## Screen sizes

[Mobile testing](mobile-testing.md) has the details. The sweep opened every screen at 320 × 640, 375 × 812, 662 × 900, 768 × 1024 and 1280 × 800, in all three languages: 235 screen views. None was wider than the screen, each had one main heading, and no key name showed. The suites and the journey added 390, 820 and 1440 pixels. All in desktop Chrome.

## Accessibility

- **axe-core**, WCAG 2.1 A and AA plus best practice: no findings on any of the 34 pages and states checked. In the final browser runs on this computer: 8 in Step 4's suite, 7 in Step 5's, 3 in its consent suite, 7 in Step 6's and 4 in Step 7's. In the journey on the test project: registration (Spanish, desktop), discovery (Spanish, desktop), a conversation, a match with its history and an experience (Portuguese, phone).
- **Keyboard only**: Steps 4 and 5's keyboard suites, 52 checks, all passed. Step 6's and 7's suites use the keyboard where it matters: tabs move with the arrow keys, Escape closes dialogs and focus returns.
- **Not done:** a screen reader listened to by a person, zoom and large text by a person ([the checklist](final-manual-testing-checklist.md)).

## Milestone 1

Milestone 1's functions were tested again with the final code:

- `npm test`: registration, profiles, invitations, rooms, the card game and its translations, account deletion;
- in the browser, the final build with Milestone 1's invitation links: a link accepted, a room opened, both ready, the game started (17 passed);
- the journey: registration, profile, the card game, account deletion, on the test project.

## Not tested

- **Physical devices:** no Android phone, iPhone or tablet. The Android builds weren't installed anywhere ([mobile testing](mobile-testing.md)).
- **iOS:** not built.
- **The live project and production:** not touched without your approval.
- **A real AI provider, real age verification:** none approved. Test replies, and made-up checks for made-up players, only.
- **Emails:** none sent.
- **Firefox, Safari, screen readers by ear, Google Translate, animations, a real day's wait:** [the checklist](final-manual-testing-checklist.md).

## Before the commit

Checked on 15 December 2026, just before the final commit:

- **Secrets.** A scan of all 901 files in the commit, for: either Supabase project's reference; the values of both publishable keys; connection strings with a password; secret keys, tokens and private keys; AI provider keys; the made-up passwords the test scripts use; your email address; keystore passwords. Three matches, none of them a secret:
  - `android/app/build.gradle` names the two keystore passwords it reads from `keystore.properties`, which Git ignores;
  - `tests/aiProviders.test.ts` has a made-up, key-shaped string of 20 characters, there since Step 5, for the companion's checks to refuse.
- **Files that mustn't be committed:** no `.env` file apart from `.env.example`; no signing key, keystore or `keystore.properties`; no database backup; no build of the apps.
- **Settings left alone:** `.env.local` unchanged, and the project folder still connected to the live project. The scripts named the test project in every command and never relinked the folder.
- **Real player data:** none. Every screenshot and record in the documents is of made-up `@example.com` players.
- **Links:** 1,471 links and anchors in the documents, none broken.
- **Formatting and checks:** `npm run format` and `npm run check` passed after the last change to the documents.
