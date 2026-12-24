# Client feedback assessment

**An assessment only, for approval.** Milestone 3 hasn't started. Nothing was built, changed, applied, switched on, deployed or published to write this.

- **Checked against:** the repository at commit `ea64b77`, plus the uncommitted work in the working tree (Friends, the 18+ area page changes and the experiences loading fix). Read on 17 December 2026.
- **Evidence:** every finding was checked in the migration, source file, test or document it cites. Earlier milestone reports weren't taken as evidence on their own.
- **Supabase:** neither the live project nor `multifulgame-test` was connected to.

**Limits:**

- **The six screenshots** weren't attached to the request. This relies on the request's descriptions of them: a Truth or Dare setup, player names and gender selection, a randomized wheel, individual challenges with next-round actions, a couples-only experience and a game dashboard.
- **The reference site** (https://interactivewish.com/pt-br/) refused automated access with HTTP 403. A web search returned nothing from it, so nothing here describes that site. Similar listings on the Brazilian App Store were used instead ([sources](#sources)).
- **Effort figures** are estimates in working days for one developer who knows this codebase, including tests and documentation. They leave out what only the client can provide: store accounts, a lawyer, moderators, art, and the prompts' content unless noted.
- **Legal points** are for a Brazilian lawyer to confirm. Nothing here promises Apple's or Google's approval.

**Labels:** **verified** means checked in this repository or in the rule quoted. **Uncertain** means the client, a lawyer, Apple, Google or Supabase must confirm it.

## Contents

- [A. Executive summary](#a-executive-summary)
- [B. Existing functionality versus new requirements](#b-existing-functionality-versus-new-requirements)
- [C. What can reuse existing infrastructure](#c-what-can-reuse-existing-infrastructure)
- [D. New frontend and backend work](#d-new-frontend-and-backend-work)
- [E. Database changes and migrations](#e-database-changes-and-migrations)
- [F. Security and privacy risks](#f-security-and-privacy-risks)
- [G. Apple compatibility](#g-apple-compatibility)
- [H. Recommended architecture](#h-recommended-architecture)
- [I. Effort by feature](#i-effort-by-feature)
- [J. Roadmap](#j-roadmap)
- [K. Acceptance criteria](#k-acceptance-criteria)
- [L. Questions for the client](#l-questions-for-the-client)
- [M. The R$1,000 budget](#m-the-r1000-budget)
- [N. Reply to the client](#n-reply-to-the-client)
- [Sources](#sources)

## A. Executive summary

| #   | Request                          | Short answer                                                                                                                                                                      | Effort (days)                                     | Class ([G](#g-apple-compatibility))              |
| --- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------------ |
| 1   | Requests last 48 hours           | One database function changes. Game invitations and every other period stay as they are.                                                                                          | 1–1.5                                             | A                                                |
| 2   | Truth-or-dare wheel for two      | Feasible as a new game on the existing rooms, requests, live updates and safety rules. The intimate levels and the "preferred intimate area" carry the risk, not the engineering. | 11–14 for general levels; 4–6 more for 18+ levels | A (general); A with risk (sensual); C (explicit) |
| 3   | One-time-view photo              | Nothing exists for media. One viewing can be enforced on the server. Screenshots can't be prevented.                                                                              | 15–22, plus moderation                            | A with risk (ordinary); C (intimate)             |
| 4   | Kama Sutra couples mode          | Apple's guideline 4.3(b) names "Kama Sutra" apps as low-value. Illustrated positions are sexual content.                                                                          | 6–10 after the wheel, text only                   | C in the iOS app; B on the web                   |
| 5   | First experience free, then paid | Nothing exists for payments. Needs store billing, checks on the server and a record of what each player owns.                                                                     | 12–20                                             | A, through In-App Purchase and Play billing only |
| 6   | The card game                    | Exists since Milestone 1, works in the automated tests and is on the live database. No app using it is deployed anywhere public.                                                  | Demonstration: 0.5–1                              | A                                                |
| 7   | Private camera                   | Unclear what's wanted. The client's reference app with "câmera" in its name describes no camera feature.                                                                          | 0 if a reference; 20–35 for video calls           | C if intimate                                    |

**In short:**

- **Item 1 is the only small change.** It fits the R$1,000 with a demonstration of the card game ([M](#m-the-r1000-budget)). Every other item is at least 11 days of work.
- **The card game shouldn't be rebuilt.** The wheel would be a separate game beside it, built like Tic-tac-toe was ([B.6](#item-6-the-existing-card-game)).
- **Intimate features are blocked by more than code.**
  - Steps 6 and 7 (the 18+ area) are on the test project only.
  - No age-verification provider is connected.
  - The `adult_area` switch is off.
  - Nobody moderates reports yet.
  - No iOS build exists: it needs an Apple Developer Program membership.
- **One-time photos, the Kama Sutra mode and video** are the riskiest items, for Apple and under Brazilian law. They're best decided after the wheel, once the client has answered the questions in [L](#l-questions-for-the-client).

## B. Existing functionality versus new requirements

### What exists today

This answers item 9. It's what the repository shows, not what earlier reports say.

| Area                     | What exists                                                                                                                                                                                                                                                                                                                                               | Evidence                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Milestones               | Milestone 1: accounts, profiles, invitations, rooms, the card game, live updates, account deletion and record clean-up. Milestone 2, Steps 1–7: languages and country, discovery and matching, blocking and reports, predefined conversations, gestures, Tic-tac-toe, the AI companion (no provider), the 18+ area and themed experiences. Friends since. | [`supabase/migrations/`](../../supabase/migrations/), 34 files                                                                                                                                                                                                                                                                                           |
| Where it's applied       | **Live database:** everything up to Step 5, with every new feature switched off. **Test project:** Steps 6–7 and Friends as well. **Players:** nothing is deployed and no app is published.                                                                                                                                                               | [README](../../README.md), "Status"; [production-readiness.md](../milestone-2/final-validation/production-readiness.md#in-short)                                                                                                                                                                                                                         |
| Access rules             | Row level security on every table. Players mostly read through functions that return only what they may see. New tables and functions start private.                                                                                                                                                                                                      | [security.md](../security.md#whats-protecting-players); [`keep_new_objects_private.sql`](../../supabase/migrations/20261210220000_keep_new_objects_private.sql)                                                                                                                                                                                          |
| Matches                  | A like from both sides makes a match. Matches don't expire. They end when removed, blocked or by moderation.                                                                                                                                                                                                                                              | [`add_discovery_and_matching.sql`](../../supabase/migrations/20261214130000_add_discovery_and_matching.sql), `matches_end_reason_known` (line 141)                                                                                                                                                                                                       |
| Requests between matches | `public.interactions`: kinds `conversation`, `social`, `game`, `tic_tac_toe` and `experience`. Statuses pending, accepted, declined, cancelled, expired and ended. Limits: 10 a day per match, 1 hour after a decline.                                                                                                                                    | [`add_interactions.sql`](../../supabase/migrations/20261215130000_add_interactions.sql), lines 10–14; [`add_tic_tac_toe.sql`](../../supabase/migrations/20261216120000_add_tic_tac_toe.sql), `request_interaction`                                                                                                                                       |
| Live updates             | Each player has a private channel `player:<id>`. Its messages are empty: the app reads what changed through functions.                                                                                                                                                                                                                                    | [`send_live_updates_privately.sql`](../../supabase/migrations/20261210170000_send_live_updates_privately.sql)                                                                                                                                                                                                                                            |
| Two-player games         | The card game (Milestone 1) and Tic-tac-toe (Step 5). The database referees every move.                                                                                                                                                                                                                                                                   | [`create_card_game.sql`](../../supabase/migrations/20261210180000_create_card_game.sql); [`add_tic_tac_toe.sql`](../../supabase/migrations/20261216120000_add_tic_tac_toe.sql)                                                                                                                                                                           |
| Feature switches         | `private.feature_switches`: discovery, tic_tac_toe, ai_companion, ai_provider and adult_area, read through `private.feature_is_on()`. All are off on live.                                                                                                                                                                                                | [`add_eligibility_checks.sql`](../../supabase/migrations/20261214120000_add_eligibility_checks.sql); [`add_tic_tac_toe.sql`](../../supabase/migrations/20261216120000_add_tic_tac_toe.sql)                                                                                                                                                               |
| Age checks               | `public.age_verifications`, written only by a trusted service. Methods: facial estimation, document with liveness, government database, platform signal, card check. A date of birth or a CPF never counts. **No provider is connected.**                                                                                                                 | [`add_eligibility_checks.sql`](../../supabase/migrations/20261214120000_add_eligibility_checks.sql), line 67; [age-eligibility.md](../milestone-2/step-6/age-eligibility.md#what-the-provider-integration-will-need)                                                                                                                                     |
| 18+ area                 | Themed experiences between two matched players. Needs the `adult_area` switch, a recent high-assurance age check, the guidelines agreed and both players' consent to each experience. Six themes, all rated `general`, using predefined messages only.                                                                                                    | [`add_themed_experiences.sql`](../../supabase/migrations/20261217120000_add_themed_experiences.sql), lines 1–55, 282 and 326; [consent-and-boundaries.md](../milestone-2/step-6/consent-and-boundaries.md)                                                                                                                                               |
| Blocking and reports     | Blocking works both ways and ends the match and its rooms. Report reasons: underage, harassment, inappropriate, fake profile, spam, other. Contexts: discovery, match, profile, conversation, experience.                                                                                                                                                 | [`add_blocking_and_reports.sql`](../../supabase/migrations/20261214140000_add_blocking_and_reports.sql), lines 149–152; [`connect_experiences_to_safety.sql`](../../supabase/migrations/20261217130000_connect_experiences_to_safety.sql), line 46                                                                                                       |
| Conversations            | Predefined messages only. No free text, no pictures, no files.                                                                                                                                                                                                                                                                                            | [`add_message_catalog.sql`](../../supabase/migrations/20261215120000_add_message_catalog.sql)                                                                                                                                                                                                                                                            |
| Records kept             | A daily clean-up at 03:30, with 30, 90 and 180-day cut-offs. `public.delete_account()` deletes an account.                                                                                                                                                                                                                                                | [`delete_old_records.sql`](../../supabase/migrations/20261210232000_delete_old_records.sql), line 57; [`keep_step_5_records_for_a_while.sql`](../../supabase/migrations/20261216140000_keep_step_5_records_for_a_while.sql); [`connect_experiences_to_safety.sql`](../../supabase/migrations/20261217130000_connect_experiences_to_safety.sql), line 367 |
| Languages                | pt-BR, en and es, with en as the fallback.                                                                                                                                                                                                                                                                                                                | [`src/i18n/languages.ts`](../../src/i18n/languages.ts)                                                                                                                                                                                                                                                                                                   |
| Apps                     | One React web app, wrapped by Capacitor for Android and iOS. Android test builds exist. No iOS build exists: it needs a Mac and an Apple Developer Program membership.                                                                                                                                                                                    | [native-apps.md](../native-apps.md); [ios-build.md](../milestone-2/final-validation/ios-build.md)                                                                                                                                                                                                                                                        |
| Payments                 | **None.** No purchases, subscriptions, entitlements or payment provider, in the app, the database or the native projects. A backlog exists as a plan only.                                                                                                                                                                                                | Searched `src/`, `supabase/` and the native projects; [app-store-compliance.md](../milestone-2/final-validation/app-store-compliance.md#monetization-backlog)                                                                                                                                                                                            |
| Pictures, camera, video  | **None.** No Supabase Storage, uploads, camera or WebRTC. Android asks only for `INTERNET`. The iOS `Info.plist` has no camera or photo purpose strings. The content security policy allows images only from the app itself and `data:`.                                                                                                                  | [`AndroidManifest.xml`](../../android/app/src/main/AndroidManifest.xml), line 51; [`Info.plist`](../../ios/App/App/Info.plist); [`vite.config.ts`](../../vite.config.ts), line 73                                                                                                                                                                        |
| Server functions         | One: `ai-companion`.                                                                                                                                                                                                                                                                                                                                      | [`supabase/functions/`](../../supabase/functions/)                                                                                                                                                                                                                                                                                                       |
| Gender                   | **Not stored anywhere.** It was a decision ([D9](../milestone-2/step-1/decisions-required.md#d9-gender-and-interested-in)), never built. The card texts are written to work "whatever the players' genders".                                                                                                                                              | [`translate_cards_to_portuguese.sql`](../../supabase/migrations/20261211120000_translate_cards_to_portuguese.sql), line 4                                                                                                                                                                                                                                |

### Item 1: requests that last 48 hours

> **Update, 17 December 2026: done on the test project.** With your approval, after this assessment:
>
> - **The migration:** [`let_match_invitations_wait_two_days.sql`](../../supabase/migrations/20261220120000_let_match_invitations_wait_two_days.sql) makes conversation and gesture requests wait 48 hours. Game and Tic-tac-toe requests still wait 1 hour.
> - **The test:** `tests/interactions.test.ts` now expects 48 hours for `conversation` and `social`, and 1 hour for `game`. It fails without the migration and passes with it.
> - **Locally:** all 330 tests pass, and so do `npm run check` and `npm run build`.
> - **On `multifulgame-test`:**
>   - Backed up before and after (`before-48h-test-2026-12-17-20-33.dump` and `after-48h-test-2026-12-17-20-35.dump`, 712 entries each, in `C:\Users\root\Documents\multifulgame-backups`).
>   - A dry run listed only this file. It was applied in 3.8 seconds, and 35 of 35 migrations are now in both columns.
>   - The function returns 48 hours for `conversation` and `social`, and 1 hour for `game` and `tic_tac_toe`. Its access rights are unchanged.
>   - Invitation links still default to 24 hours, and experience invitations to 60 minutes.
>   - No rows changed, and no requests were waiting, so none needed extending.
> - **Not done:** live is untouched and still has 24 hours. Nothing was deployed or committed.
>
> The findings below are as written before the change.

**Verified.**

- **The function:** `private.interaction_lifetime(kind)` decides how long a request between two matched players waits for an answer. Its current definition is in [`add_tic_tac_toe.sql`](../../supabase/migrations/20261216120000_add_tic_tac_toe.sql), lines 326–337: 1 hour for `game` and `tic_tac_toe`, 24 hours for everything else. The original is [`add_interactions.sql`](../../supabase/migrations/20261215130000_add_interactions.sql), lines 201–210.
- **When it's used:** only when a request is made. `public.request_interaction` stores `expires_at = now() + private.interaction_lifetime(wanted)` (line 457 of `add_tic_tac_toe.sql`).
- **How expiry happens:** lazily. `private.expire_requests(match_id)` ([`add_interactions.sql`](../../supabase/migrations/20261215130000_add_interactions.sql), lines 258–268) marks pending requests whose time has passed. It runs whenever someone asks, accepts or declines in that match.
- **The screens:** they read the time from the database ("O pedido expira {time}", [`interactions.ts`](../../src/i18n/locales/pt-BR/interactions.ts), line 52). `formatTimeUntil` ([`dates.ts`](../../src/lib/dates.ts), line 27) counts in hours, so a new request shows "O pedido expira em 24 horas", and would show "em 48 horas". No text says "24 hours" for these requests, so no text changes.
- **What expiry loses:** only the request. The match stays, and either player can invite again at once. The one-hour wait after a request applies only to a declined one (`request_cooldown`, [`add_tic_tac_toe.sql`](../../supabase/migrations/20261216120000_add_tic_tac_toe.sql), lines 434–443).

**Today's 24-hour windows that are NOT request expiry, and stay as they are:**

| Period                                     | Where                                                                                                                                                                                                                                        |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Game invitation links last 24 hours        | `game_invitations.expires_at` ([`create_invitations_and_rooms.sql`](../../supabase/migrations/20261210160000_create_invitations_and_rooms.sql), line 25); the texts in [`games.ts`](../../src/i18n/locales/pt-BR/games.ts), lines 34 and 116 |
| 20 invitations a day                       | `create_invitation` ([`refuse_requests_from_deleted_accounts.sql`](../../supabase/migrations/20261218120000_refuse_requests_from_deleted_accounts.sql), line 247)                                                                            |
| 10 requests a day per match                | `too_many_requests` ([`add_tic_tac_toe.sql`](../../supabase/migrations/20261216120000_add_tic_tac_toe.sql), lines 445–451)                                                                                                                   |
| Answered requests stay listed for 24 hours | [`add_interactions.sql`](../../supabase/migrations/20261215130000_add_interactions.sql), line 837                                                                                                                                            |
| Game requests wait 1 hour                  | `interaction_lifetime`, for `game` and `tic_tac_toe`                                                                                                                                                                                         |
| 18+ experience invitations wait 60 minutes | `private.experience_settings.request_minutes` ([`add_themed_experiences.sql`](../../supabase/migrations/20261217120000_add_themed_experiences.sql), lines 105 and 1126). Not this function. Test project only.                               |
| A "not now" on an experience: 24 hours     | `decline_cooldown_hours`, line 107                                                                                                                                                                                                           |
| An age check counts for 24 hours           | `check_valid_hours`, line 99                                                                                                                                                                                                                 |

**Answered by the client (17 December 2026):** it's the invitation sent after a match, which they saw expire in 24 hours. The other person may not open the app the same day and miss it, so 48 hours is better. That's "Convidar para conversar" and "Convidar para trocar gestos" on a match's screen (`conversation` and `social`), the only invitations on a match that last 24 hours. Game and Tic-tac-toe invitations from a match wait 1 hour, and stay so.

**Uncertain:**

- **Requests already waiting.** Should they get the extra 24 hours, or only new ones? A new function changes only new requests.
- **Getting it to live.** The live database lacks Steps 6–7 and Friends, and a new migration would come after them. The Supabase CLI applies pending migrations in order. So applying this one alone means applying a single file out of order, or waiting until Steps 6–7 go live. The procedure needs writing and approving before anything touches live.
- **Players won't see it until an app is deployed.**

### Item 2: a truth-or-dare wheel for two

| What's asked                           | What exists                                                                                                                                                                                    | Gap                                                                                                                                                                                             |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Two players, synced                    | Rooms, invitations, requests from a match, private live channels, the database as referee (card game, Tic-tac-toe)                                                                             | A new game on the same pattern                                                                                                                                                                  |
| Names and personalization              | Usernames and avatars. Two players on two devices are already named.                                                                                                                           | Typed names only make sense if both play on one device ([L](#l-questions-for-the-client)). Gender isn't stored ([D9](../milestone-2/step-1/decisions-required.md#d9-gender-and-interested-in)). |
| A wheel                                | Nothing                                                                                                                                                                                        | An animation that lands on the result the database chose, with a still version when the device reduces motion                                                                                   |
| Truth and dare                         | The card game's `game_cards` has `question` and `challenge` cards: 24, general audience, none asking for photos                                                                                | A separate set of prompts with levels ([C](#c-what-can-reuse-existing-infrastructure) explains why separate)                                                                                    |
| Intensity levels                       | Nothing. Themes have a `content_rating` that only allows `general` ([`add_themed_experiences.sql`](../../supabase/migrations/20261217120000_add_themed_experiences.sql), line 282)             | Levels, agreed by both players: the game uses the lower of the two choices                                                                                                                      |
| Accept, skip, next                     | The card game has "Done" only. Its rules say "No card is compulsory. If one isn't for you, mark it done and move on." ([`cardGame.ts`](../../src/i18n/locales/en/cardGame.ts), line 53)        | A real "Skip", unlimited and never counted against anyone                                                                                                                                       |
| Consent, decline, leave                | Requests are accepted or declined. Leaving closes the room. The 18+ area records consent per experience and its withdrawal (`withdraw_experience_consent`).                                    | Consent to the levels, changeable at any time, recorded like experience consent                                                                                                                 |
| "Preferred intimate area"              | Nothing                                                                                                                                                                                        | High risk: see [F](#f-security-and-privacy-risks) and [G](#g-apple-compatibility). Recommend not storing it.                                                                                    |
| The couples-only and dashboard screens | The Play page lists the games ([`PlayPage.tsx`](../../src/pages/PlayPage.tsx)). The 18+ area lists themes and the matches who can be invited ([`AreaPage.tsx`](../../src/pages/AreaPage.tsx)). | Depends on the answers in [L](#l-questions-for-the-client)                                                                                                                                      |

**Verdict: feasible, reusing most of the infrastructure.** The engineering is like Tic-tac-toe. The risk is in the content.

### Item 3: a photo that can be seen once

**Nothing exists** ([what exists](#what-exists-today), last rows). Everything is new: storage, upload, processing, a server function to show the photo, deletion, reports, moderation and a native change for screenshots. Details are in [F](#f-security-and-privacy-risks).

### Item 4: a Kama Sutra couples mode

**Nothing exists.** The closest is the "Couples conversation" theme in the 18+ area, which is predefined messages rated `general` ([`add_themed_experiences.sql`](../../supabase/migrations/20261217120000_add_themed_experiences.sql), line 360).

- **"Together"** (one device, in the same room) and **"remote"** (each on their own device, synced) are two different builds. Remote uses the same pattern as the wheel.
- **Text or illustrations:**
  - Text needs writing and review in three languages.
  - Illustrations need original, commissioned art. Nothing may be copied from other apps or sites.
- **Apple names this kind of app** in 4.3(b) ([G](#g-apple-compatibility)).

### Item 5: first experience free, then paid

**Nothing exists**, verified by searching the code. [app-store-compliance.md](../milestone-2/final-validation/app-store-compliance.md#technical-backlog) holds a plan: a catalogue of items, entitlements written only by the server, StoreKit and Play Billing, checking receipts on the server, restore purchases.

**Uncertain:** what "experience" means here (a wheel game, a themed experience, a couples session?) and whether one partner pays for both.

### Item 6: the existing card game

**Verified, working, and not to be rebuilt.**

- **Where it is:**
  - Database: [`create_card_game.sql`](../../supabase/migrations/20261210180000_create_card_game.sql) (`game_cards`, `game_sessions`), with `set_ready`, `draw_card`, `complete_turn`, `finish_game`, `restart_game`, and the `abandon_game` and `announce_game` triggers.
  - Cards: 24, from [`add_cards.sql`](../../supabase/migrations/20261210190000_add_cards.sql), translated in [`translate_cards_to_portuguese.sql`](../../supabase/migrations/20261211120000_translate_cards_to_portuguese.sql) and [`translate_cards.sql`](../../supabase/migrations/20261213130000_translate_cards.sql).
  - Rooms and invitations: [`create_invitations_and_rooms.sql`](../../supabase/migrations/20261210160000_create_invitations_and_rooms.sql).
  - Limits: [`limit_game_actions.sql`](../../supabase/migrations/20261210210000_limit_game_actions.sql), 120 moves a minute and 2,000 a day.
  - App: [`PlayPage.tsx`](../../src/pages/PlayPage.tsx), [`RoomPage.tsx`](../../src/pages/RoomPage.tsx), [`InvitePage.tsx`](../../src/pages/InvitePage.tsx), [`InvitationsPage.tsx`](../../src/pages/InvitationsPage.tsx), [`src/components/cardGame/`](../../src/components/cardGame/), [`useCardGame.ts`](../../src/hooks/useCardGame.ts), [`cardGame.ts`](../../src/services/cardGame.ts).
  - Explained in [architecture.md](../architecture.md#what-happens-when-a-player-draws-a-card).
- **How players get in:**
  1. **Play:** create a private link, send it, and the other person accepts. The link works once for 24 hours, and only its hash is stored.
  2. **From a match:** one asks for a "game", the other accepts, and a room opens. This needs discovery switched on.
  3. **Friends:** "Invite again". Test project only.
- **How it plays:**
  - Both say they're ready, and the player who invited goes first.
  - On their turn, a player draws a card, both see it, and "Done" passes the turn.
  - The game ends when the deck runs out or either player finishes. "Play again" needs both.
- **Is it working:** yes.
  - `tests/game.test.ts` (12 tests) and `tests/invitations.test.ts` (8) pass in the full run of 330.
  - It has been on the live database since Milestone 1.
  - No app using it is deployed anywhere public ([README](../../README.md)).
- **What can be shown now:** the whole flow, on the test project, with two of the made-up test accounts.
  - The test build kit's web build (`serve-web.mjs`, `http://localhost:4180`, on this computer; stopped since the last session) or its `1.0-test.2` Android test builds.
  - The client can't try it themselves without one of those. A short recorded video is the simplest demonstration.
- **The wheel would be separate**, a new game beside the card game. Reasons:
  - The card game is live and general-audience.
  - The wheel's levels need the 18+ area's checks.
  - Changing the card game's tables would change a live Milestone 1 feature and its tests.

### Item 7: a private camera

**Nothing exists.** The meaning is unclear:

- **A reference only.** One of the client's six apps is called "Ações sexuais - câmera", but its description has no camera feature ([Apple investigation](../milestone-2/apple-app-store-investigation.md#what-each-one-is-and-how-it-compares)). If that's the source, nothing needs building.
- **Taking a photo in the app**, for item 3: the camera permission and a Capacitor plugin. Small, as part of item 3.
- **Video calls between two matched players**: a separate product. It needs WebRTC, a signalling channel, relay (TURN) servers or a paid video service, and moderation of live video, which is very hard.
- **Video rooms for more than two**: harder still, and outside what the app is.

## C. What can reuse existing infrastructure

| Existing piece                                                                                                                                                                    | Reused by                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `game_rooms`, its `game` column ('cards' or 'tic_tac_toe') and `close_room`                                                                                                       | The wheel (a third value)                                                                                        |
| Invitations, Friends, and requests from a match (`request_interaction`, `start_interaction`)                                                                                      | How players start the wheel or a couples session                                                                 |
| Tic-tac-toe's pattern: its own tables, lock order, a switch, rematch, closing on match end, block or suspension                                                                   | The wheel, line for line ([`add_tic_tac_toe.sql`](../../supabase/migrations/20261216120000_add_tic_tac_toe.sql)) |
| Private channels with empty messages                                                                                                                                              | Wheel state and photo notices                                                                                    |
| `private.feature_switches`, `private.feature_is_on`, `public.get_feature_availability`                                                                                            | A switch for each new feature, off by default                                                                    |
| `private.can_enter_area`, the agreements, consent per experience and `withdraw_experience_consent`                                                                                | The wheel's 18+ levels and the couples mode                                                                      |
| `public.age_verifications` and `private.is_verified_adult`                                                                                                                        | Anything for adults. Still needs a provider.                                                                     |
| `block_player`, `player_reports`, `moderation_actions`                                                                                                                            | Every new feature: new report contexts ('wheel', 'photo')                                                        |
| `private.request_counts` and `private.take_allowance`                                                                                                                             | Limits on spins, photos and purchases                                                                            |
| The daily clean-up and `delete_account`                                                                                                                                           | New tables join both                                                                                             |
| Catalogues with labels in three languages (`experience_themes.labels`, the predefined messages)                                                                                   | The wheel's prompts and the couples content                                                                      |
| The UI: `GettingReady`, `GameOver` and the room layout in [`src/components/cardGame/`](../../src/components/cardGame/) and [`src/components/games/`](../../src/components/games/) | The wheel's screens                                                                                              |
| The `ai-companion` function's way of keeping keys in Supabase secrets                                                                                                             | Photo processing, purchase checks                                                                                |

**Not reusable:** anything for files, payments or video. None exists.

## D. New frontend and backend work

| Feature           | Frontend                                                                                                                                                                                                                                                     | Backend                                                                                                                                                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. 48 hours       | None                                                                                                                                                                                                                                                         | A new migration redefining `private.interaction_lifetime`. Update `tests/interactions.test.ts`, lines 264–276, which asserts 24 hours: that's a change of expected behaviour, not a weaker test. Update four Step 4 documents ([E](#e-database-changes-and-migrations)).     |
| 2. Wheel          | A Play card for the wheel. Setup (levels, ready). The wheel, with a still version when motion is reduced. Prompt card with Done, Skip and Next. Leave and Report in the room. Game over and rematch. Texts in 3 languages. Accessible without the animation. | Prompt catalogue, game and turn tables. Functions to join, set levels, spin, complete, skip, leave and rematch, with the database choosing the result. Interaction kind or `game_rooms.game` value. Switch, limits, report context, clean-up, closing on block or match end. |
| 3. One-time photo | Opt in to receive. Choose or take a photo, with metadata removed on the device too. A "photo waiting" notice, no preview. A viewer that holds the image in memory only. Report. The screenshot protection plugin.                                            | A private bucket. A server function to upload (checks, size and type, re-encoding without metadata, moderation) and one to open (one time, streamed, then deleted). A photo table. Expiry job. Report context and moderator view. CSP change.                                |
| 4. Couples mode   | Content viewer (text, optional art), together or remote, skip, leave.                                                                                                                                                                                        | Content catalogue with levels and consent. Remote mode reuses the wheel's room pattern.                                                                                                                                                                                      |
| 5. Payments       | Store, buy, restore, show what's owned, "first one free" notice. Different on web, Android and iOS.                                                                                                                                                          | Catalogue and entitlements, written only by server functions. Receipt checks with Apple and Google, store notifications for refunds, "first one free" decided by the database.                                                                                               |
| 7. Video          | Camera and microphone permissions, call screen, visible recording indicator, report.                                                                                                                                                                         | Signalling, TURN or a paid video service, call records, limits, moderation.                                                                                                                                                                                                  |

**Native projects:**

- Items 3 and 7 need native changes:
  - Android: the camera permission, and `FLAG_SECURE` for the photo screen.
  - iOS: purpose strings and screen-capture detection.
- Item 5 needs a billing plugin for StoreKit and Play Billing.
- **Uncertain:** which Capacitor plugins. Some billing services, RevenueCat for example, charge above a threshold: any paid service needs approval first.

## E. Database changes and migrations

**Rules, as before:**

- Existing migration files are never edited.
- Every change is a new migration, with its undo steps written at the top.
- Each goes to the test project first, with a backup before and after, and the types are regenerated.
- Live only with approval, and with a verified backup.

| Feature          | Proposed migration             | What it does                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ---------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. 48 hours      | `…_give_requests_two_days.sql` | `create or replace function private.interaction_lifetime`: `game` and `tic_tac_toe` stay 1 hour; everything else becomes 48 hours. Any later game kind (the wheel) is listed with the games. Optionally, if the client wants: `update public.interactions set expires_at = created_at + interval '48 hours' where status = 'pending' and kind in ('conversation', 'social')`. Undo: the previous definition. **Docs to update then:** [database-migrations.md](../milestone-2/step-4/database-migrations.md) (lines 44 and 119), [implementation-overview.md](../milestone-2/step-4/implementation-overview.md) (lines 25 and 90), [interaction-system.md](../milestone-2/step-4/interaction-system.md) (line 91, whose reason "24 hours matches invitation links" no longer holds), and the header comment's meaning in `add_interactions.sql` (read-only: the new migration explains it). |
| 2. Wheel         | `…_add_wheel_game.sql`         | `public.wheel_prompts` (id, truth or dare, level, labels in 3 languages, active). `public.wheel_games` (room, players, status, round, whose turn, current prompt, each player's chosen level, the level in use). `public.wheel_turns` (history: prompt, done or skipped, when). Functions as in [D](#d-new-frontend-and-backend-work), all `security definer` with the usual lock order. Switch `wheel`, off. `game_rooms.game` gains 'wheel'. Report context 'wheel'. Clean-up rules. Levels above "general" call `private.can_enter_area`, so they need Steps 6–7 on the same database.                                                                                                                                                                                                                                                                                                   |
| 2. Wheel content | `…_add_wheel_prompts.sql`      | The approved prompts, as data. New prompts later need no app update.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 3. Photo         | `…_add_photo_messages.sql`     | A private bucket with no policies for players. `private.photo_messages` (sender, recipient, match, status sent, opened, expired, reported or removed, object path, checksum, created, expires, opened). Each player's opt-in. Report context 'photo'. A job removing unopened photos when they expire. Block, match end and account deletion remove pending photos both ways.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 4. Couples       | `…_add_couples_mode.sql`       | A content catalogue with levels, consent per session, remote sessions on the wheel's room pattern.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 5. Payments      | `…_add_purchases.sql`          | `public.store_items`, `private.purchases` (store, transaction id unique, product, environment, status), `private.entitlements` (player, item, from which purchase, revoked). Read through functions. Written only by the server function that checks receipts. Account deletion and the privacy notice are updated.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

**Order on live (uncertain until decided):** live has up to Step 5. Items 2 (18+ levels), 3 and 4 depend on Steps 6–7, which are on the test project only. The order of applying them needs a plan approved before any of it.

## F. Security and privacy risks

### The one-time photo (item 3)

| Topic                     | Finding                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Storage                   | A private Supabase Storage bucket. No public access, no listing, no player policies. Unguessable object names. Only server functions, holding the service key in Supabase secrets, touch it.                                                                                                                                                                                                                                                            |
| One-time authorization    | Enforced in a server function: it marks the photo opened in the same statement that checks it hasn't been (`update … where status = 'sent' returning …`), then streams the bytes with `Cache-Control: no-store` and deletes the object. A second request finds it opened.                                                                                                                                                                               |
| Signed URLs               | **Not enough on their own.** A signed URL works for anyone who has it, as many times as they like, until it expires. Suitable for the upload (a signed upload URL to a holding area), not for one-time viewing.                                                                                                                                                                                                                                         |
| Deletion                  | After opening; after a time limit if never opened; at once on block, match end or account deletion. A reported photo is kept, restricted to moderators, for a fixed period. That conflicts with "deleted after viewing", so the privacy notice must say so. Decision needed.                                                                                                                                                                            |
| Metadata (EXIF, location) | Removed on the device before sending and again on the server, by decoding and re-encoding the image. **Uncertain:** Supabase's image transformations may need a paid plan; re-encoding inside a server function has memory and time limits to test.                                                                                                                                                                                                     |
| Unauthorized access       | The open function checks: the caller is the recipient, the match is active, neither has blocked the other, neither is suspended, the switch is on. Limits per player per day.                                                                                                                                                                                                                                                                           |
| Consent                   | Off by default. Each player opts in to receiving photos, per match, and can turn it off. The recipient sees "a photo is waiting" with no preview and can decline without opening it. The sender isn't told why.                                                                                                                                                                                                                                         |
| Reporting and blocking    | Report from the viewer, even after opening. Blocking deletes pending photos both ways. Reports reach moderators with the kept copy.                                                                                                                                                                                                                                                                                                                     |
| Moderation                | Apple's 1.2 requires "a method for filtering objectionable material from being posted". For images that means automatic scanning (a paid provider, needs approval) and people reviewing reports quickly. Child sexual abuse material must be blocked and reported to the authorities. **For the lawyer:** the exact obligations in Brazil.                                                                                                              |
| Backups and retention     | **Uncertain:** Supabase's documentation is understood to say database backups hold only Storage metadata, not the files. The photo rows themselves stay in database backups for as long as the plan keeps them. Confirm before writing the privacy notice. Retention joins [D17](../milestone-2/step-1/decisions-required.md#d17-how-long-data-is-kept).                                                                                                |
| Screenshots               | **They can't be completely prevented, on any platform.** Android: `FLAG_SECURE` blocks screenshots and screen recording of that screen on ordinary devices, not on modified ones. iOS: no API blocks them. The app can only learn afterwards that one was taken, or see that the screen is being recorded or mirrored. Web: nothing. Anywhere: another phone's camera. The app may say it tries to discourage screenshots, never that it prevents them. |

### Law (all for the lawyer to confirm)

- **LGPD:** data about someone's sex life is sensitive personal data (Lei 13.709/2018, Art. 5 II). It needs specific, highlighted consent for a stated purpose (Art. 11 I). That covers intimate photos, the "preferred intimate area", and a player's chosen intensity level, which may reveal sexual preferences.
- **Non-consensual sharing:**
  - Sharing intimate images without consent is a crime (Código Penal, Art. 218-C).
  - A platform must remove private intimate content after the person in it asks, or answer for it (Marco Civil da Internet, Lei 12.965/2014, Art. 21).
  - So the app would need a fast takedown path.
- **Minors:** the ECA Digital (Lei 15.211/2025, Art. 9) and Decree 12.880 (Art. 15) require reliable age checks for every access to barred content ([platform-compliance.md](../milestone-2/step-6/platform-compliance.md#brazilian-law)). A shared device (one phone, two players) makes "every access" hard to show for the second player.

### The wheel (item 2)

- **Pressure:** one player pushing the other past their limit. Mitigations:
  - Levels are agreed by both; the lower choice wins.
  - Skip is free and never counted.
  - Either player can stop at once, for both.
  - Reports and blocks come from inside the game.
  - The database refuses a prompt above the agreed level.
- **Strangers:** sensual levels between people matched through Discovery are the riskiest case ([G](#g-apple-compatibility)).
- **The "preferred intimate area":** recording it creates sensitive data and sexualizes the profile. **Recommendation:** don't store it. If the client insists, keep it per game, with specific consent, never shown to the other player, and deleted when the game ends. Only outside the iOS app.

### Payments (item 5)

**Abuse:**

- New accounts to get the free item again.
- Shared accounts.
- Refunds after use.
- Replayed or forged receipts.
- A changed device clock.

**Mitigations:**

- The database decides what's free.
- Receipts are checked with Apple or Google, and each transaction id is used once.
- Refund notifications revoke the entitlement.
- **Uncertain:** whether "one free per verified person" is possible depends on what the age-verification provider returns.
- Purchases are personal data: the privacy notice and the store declarations change.

### Video (item 7)

- Live video can't be filtered like text.
- Recording needs consent and a visible indicator (Apple 2.5.14).
- Intimate calls fall under the same laws as intimate photos.

## G. Apple compatibility

**Rules quoted** (App Review Guidelines, 16 October 2026; more in the [Apple investigation](../milestone-2/apple-app-store-investigation.md#2-apples-applicable-requirements)):

- **1.1.4:** "Overtly sexual or pornographic material, defined as 'explicit descriptions or displays of sexual organs or activities intended to stimulate erotic rather than aesthetic or emotional feelings.' This includes 'hookup' apps…"
- **1.2:** apps with user content face "nonconsensual intimate imagery", and must include filtering, reporting "and timely responses", blocking and published contact information. Apps that "end up being used primarily for pornographic content, Chatroulette-style experiences, random or anonymous chat… do not belong on the App Store".
- **4.3(b):** "Other kinds of apps, such as drinking games, Kama Sutra, fart, and burp apps, are mediocre, low-quality, or low-effort and do not add value to the App Store." Dating is named as "well established", needing "a meaningfully different or improved experience".
- **2.5.14:** consent and "a clear visual and/or audible indication" when using the camera or microphone to record.
- **3.1.1:** unlocking features or content inside the app must use In-App Purchase.
  - A free time-based trial is allowed as a free non-consumable named "XX-day Trial".
  - Free content followed by paid content is ordinary In-App Purchase.
- **Brazil, 3.1.1(a) and 3.1.3:**
  - From iOS 26.5, another processor or an out-of-app offer needs Apple's entitlement and commission, with In-App Purchase offered at the same time.
  - No out-of-app offers for under-18s.
  - Selling on a website doesn't escape these rules if the app links to it, mentions it or steers players to it. Under 3.1.3(b), what was bought on the web can be used in the app only if it's also sold through In-App Purchase there.

**Classes:** A = can be in the App Store app; B = only in a separate web product, with no path from the iOS app; C = substantial risk anywhere. **None of these is a promise of approval.**

| Feature                                                                           | Class                          | Why                                                                                                                                                                                                     |
| --------------------------------------------------------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Requests last 48 hours                                                            | A                              | No content change                                                                                                                                                                                       |
| The card game                                                                     | A                              | General audience                                                                                                                                                                                        |
| Wheel, general levels (fun, getting to know each other)                           | A                              | Like the card game. Many truth-or-dare apps are on the Brazilian store ([sources](#sources)), so a standalone one would face 4.3(b) saturation. Inside a larger app this is less likely (**inferred**). |
| Wheel, sensual but non-graphic levels, between partners linked by invitation      | A, with risk                   | Matrix row 26 of the [Apple investigation](../milestone-2/apple-app-store-investigation.md#what-the-client-may-have-wanted-not-built): YELLOW. Needs an honest 18+ rating, and Apple's reaction first.  |
| The same levels between strangers matched in Discovery                            | C                              | Row 27: RED, the "hookup" risk                                                                                                                                                                          |
| Wheel, explicit levels                                                            | C; B at best                   | 1.1.4 in the app. On the web, only if the lawyer confirms a lawful form with age checks.                                                                                                                |
| "Preferred intimate area"                                                         | C                              | Sexual personalization and sensitive data                                                                                                                                                               |
| One-time photo, ordinary pictures                                                 | A, with risk                   | Row 29: YELLOW, with image moderation                                                                                                                                                                   |
| One-time photo, intimate or nude pictures                                         | C                              | Row 30: RED. 1.1.4 and the rule on nonconsensual intimate imagery. On the web: the criminal and civil exposure above.                                                                                   |
| Kama Sutra mode, any form                                                         | C in the iOS app; B on the web | 4.3(b) names it. Illustrated positions are 1.1.4 material.                                                                                                                                              |
| First item free, then In-App Purchase or Play billing                             | A                              | Ordinary freemium                                                                                                                                                                                       |
| Paying for access to the 18+ area itself                                          | C                              | Rated "High… Not recommended" in [app-store-compliance.md](../milestone-2/final-validation/app-store-compliance.md#other-ideas-if-ever-wanted)                                                          |
| A website checkout linked or mentioned from the app, outside Apple's entitlements | C                              | 3.1.1, 3.1.3                                                                                                                                                                                            |
| A web product selling its own access, with no path from the iOS app               | B                              | Outside the App Store. Still under Brazilian law and the payment provider's rules.                                                                                                                      |
| Camera for ordinary photos                                                        | A                              | Permissions, 2.5.14                                                                                                                                                                                     |
| Video calls between matched adults                                                | A, with risk (**uncertain**)   | Moderation duties under 1.2. Not researched for this assessment.                                                                                                                                        |
| Intimate video, or random video with strangers                                    | C                              | 1.1.4; 1.2's "Chatroulette-style"                                                                                                                                                                       |

**Google Play** has its own rules on sexual content and payments ([platform-compliance.md](../milestone-2/step-6/platform-compliance.md#google-play); [app-store-compliance.md](../milestone-2/final-validation/app-store-compliance.md#the-stores-rules-as-published-on-15-december-2026)). Play's user choice billing in Brazil is only for apps that aren't games. Whether this app counts as a game is **uncertain**.

## H. Recommended architecture

It follows the [Apple investigation's recommendation](../milestone-2/apple-app-store-investigation.md#recommendation) and adds the new items.

1. **One codebase and one database, as now.** New features follow the Tic-tac-toe pattern:
   - their own tables and functions;
   - a switch, off by default;
   - the database as referee;
   - empty live messages;
   - the same block, report and clean-up rules.
2. **The wheel as a separate game**, with two kinds of levels:
   - **General levels** in Play, playable with friends from invitations and with matches.
   - **18+ levels** only through the 18+ area, which requires `private.can_enter_area`, consent to the levels, and partners linked by invitation rather than strangers, unless the client and the lawyer decide otherwise.
3. **Server functions for anything with files or money.** Photo upload and viewing, receipt checks, store notifications. Keys stay in Supabase secrets, never in `VITE_` variables.
4. **Content as data.** Prompts and couples content live in catalogue tables with labels in three languages and a level. They can be changed without an app update. Every change is approved, and nothing is unlocked after review that the reviewers didn't see.
5. **The iOS app holds only class A.** Class B features, if the client wants them and the lawyer confirms a lawful form, go in a separate web product with its own age checks and no link from the iOS app.
6. **Nothing hidden from review.** Every feature in a binary is described and switched on when it's reviewed.

## I. Effort by feature

Working days, one developer, including automated tests, a browser check on the test project, and documentation in English with texts in three languages.

| Feature                                           | Breakdown                                                                                                                                           | Total    | Not included                                                          |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------------------- |
| 1. Requests last 48 hours                         | Migration and test 0.25; test project with backups and checks 0.25; documents 0.25; live, if approved, with a verified backup 0.25–0.5              | 1–1.5    | Deploying an app                                                      |
| 6. Card game demonstration                        | Restart the kit server, prepare two test accounts, record and caption a short video in Portuguese                                                   | 0.5–1    | Nothing to build                                                      |
| 2. Wheel, general levels                          | Database 3–4; screens and wheel 4–5; tests 2; texts and documents 1–2; test project 1                                                               | 11–14    | Writing the prompts: 2–3 more if written here, or the client's        |
| 2. Wheel, 18+ levels                              | Level consent, checks through the area, extra tests                                                                                                 | 4–6 more | Steps 6–7 on live, an age-verification provider, a lawyer, moderators |
| 3. One-time photo, ordinary pictures              | Storage and functions 5–7; screens 3–4; metadata removal 1–2; screenshot plugin 2–3; moderation integration 2–3; tests and documents 2–3            | 15–22    | A moderation provider (paid), moderators                              |
| 4. Couples mode, text, remote and together        | On the wheel's infrastructure                                                                                                                       | 6–10     | Writing the content; art                                              |
| 5. First free, then paid (iOS and Android stores) | Catalogue and entitlements 2–3; billing plugin 3–4; receipt checks and notifications 3–5; restore and screens 2–3; sandbox tests 2–3; documents 1–2 | 12–20    | Store accounts, tax and invoicing set-up, a lawyer                    |
| 5. Selling on the web too                         | Payment provider, webhooks, same entitlements                                                                                                       | 5–8 more | The provider's account and fees                                       |
| 7. Video calls, one to one                        | Signalling, TURN or a video service, call screens, permissions, limits, moderation hooks, tests                                                     | 20–35    | Relay or video service costs, moderation                              |

**Uncertain:** these assume the answers in [L](#l-questions-for-the-client) don't widen the scope. Anything needing a Mac (iOS builds) or store accounts waits on the client.

## J. Roadmap

Each milestone ends with tests, a check on the test project and a report. Each waits for approval before the next starts.

| Milestone | Contents                                                                                                                                                                              | Needs first                                                                                                           |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **3.0**   | 48-hour requests on the test project, then live with approval. The card-game demonstration video. The client's answers to [L](#l-questions-for-the-client).                           | Approval of this assessment; the R$1,000                                                                              |
| **3.1**   | The wheel with general levels, in Play, with friends and with matches. Test project only.                                                                                             | Answers on how it's played and who writes the prompts; a budget                                                       |
| **3.2**   | Getting adult features ready on live: Steps 6–7 applied, an age-verification provider, a moderation process, the lawyer's review. Then the wheel's 18+ levels, Android and web first. | The client's accounts and contracts; the lawyer                                                                       |
| **3.3**   | Payments: entitlements, In-App Purchase and Play billing, "first one free".                                                                                                           | Decision [D15](../milestone-2/step-1/decisions-required.md#d15-monetisation); store accounts; Apple Developer Program |
| **3.4**   | One-time photos, ordinary pictures first.                                                                                                                                             | A moderation provider and people; the retention decision                                                              |
| Later     | The couples mode (web, class B), intimate photos and video. Only if the client still wants them after 3.1–3.4, and the lawyer confirms a lawful form.                                 | Separate approval                                                                                                     |

## K. Acceptance criteria

### 1. Requests last 48 hours

- A new conversation or gestures request expires 48 hours after it's made. `tests/interactions.test.ts` asserts 48 for `conversation` and `social`, and 1 for `game` and `tic_tac_toe`.
- Invitation links still last 24 hours, and the limits of 20 invitations a day and 10 requests a day per match are unchanged. Existing tests pass unchanged.
- 18+ experience invitations still use their setting (60 minutes).
- Requests already waiting are handled as the client decided.
- The screens show the new time with no text changes, in all three languages.
- `npm test`, `npm run check` and `npm run build` pass. The four Step 4 documents are updated.

### 2. The wheel

- Two players on two devices see the same spin result and prompt within a second or two of each other. The result is chosen by the database, and neither device can choose it.
- Each player picks a maximum level; the game uses the lower. A player can lower it at any time, which applies at once; raising it needs both.
- Skip is always available, unlimited, and not shown as a score.
- Leaving ends the game for both, and the other player is told the game ended, not why.
- Report and block are reachable from the game. Blocking, ending the match, a suspension or deleting an account ends the game.
- 18+ levels are refused unless both players pass `private.can_enter_area` and have consented to the levels. The database enforces this, not only the screens.
- The wheel works with reduced motion and with a screen reader.
- The switch is off by default. With it off, the Play page doesn't offer the wheel, and the functions refuse.
- Prompts are original, approved, non-explicit in the app, and in three languages.
- Automated tests cover turns, levels, skip, leave, blocks and the switch. A two-account browser check passes on the test project.

### 3. One-time photo

- A photo opens once: a second request, from the same or any other account, gets nothing.
- An unopened photo is deleted when it expires. An opened one is deleted at once, unless reported.
- No location or camera metadata reaches the recipient: checked on test images carrying GPS data.
- Only the recipient can open it, and only while the match is active and neither has blocked the other.
- Players who haven't opted in can't be sent photos.
- Android: the viewer can't be captured by the system screenshot on an ordinary device. iOS: the sender is told if a screenshot was detected. Neither is described as prevention.
- Reports keep the photo for moderators for the agreed period; then it's deleted.
- Moderation blocks the test images it should, before delivery.
- The privacy notice describes all of this. The store declarations are updated.

### 4. Couples mode

- Available only to two partners linked as the client decides, both consenting to the session and its level.
- Each item can be skipped, and either partner can stop for both.
- Works together on one device and remotely on two, as specified.
- Not in the iOS app unless Apple's answer allows it.

### 5. First free, then paid

- The first item is free once per account, decided by the database. A second account gets it once too, unless the client chooses a stricter rule.
- A purchase unlocks only after the server checks it with Apple or Google. A transaction id is used once.
- Refunds revoke. Restore purchases works on a new device.
- Prices come from the stores. The iOS app never mentions or links to a website for buying, outside Apple's entitlements.
- Sandbox purchases pass on Android and iOS. No real money is used in testing.
- Deleting an account deletes its entitlements. The store keeps its own records.

### 7. Camera or video

- To be written once the client says what's wanted.
- Any recording or live camera shows a visible indicator and asks for permission with a clear purpose string.

## L. Questions for the client

1. **48 hours:** answered, it's the invitations sent after a match. Still open: should invitations already waiting get the extra time?
2. **The wheel, devices:** each player on their own phone, or both on one phone passed between them, as in the screenshots? Or both?
3. **The wheel, who plays:** matches, friends from invitations, couples who joined together, or all of these?
4. **Levels:** how many, and what is the highest? Explicit content can't go in the App Store app.
5. **The "preferred intimate area":** what is it for, and must it be saved? Would "topics I don't want" work instead?
6. **Names and gender:** are usernames enough? Do the prompts need gender, or can they be written to work for everyone, as the cards are?
7. **Prompts:** who writes them, how many, and who approves them?
8. **One-time photo:** what kind of photos, and between whom? Is it needed for launch?
9. **Kama Sutra mode:** text, illustrations, or both? Who provides the art? Is it needed in the iPhone app?
10. **"First experience free":** first of what? What price? A subscription or one-off purchases? Does one partner pay for both? Selling on the web too?
11. **Private camera:** video calls, taking photos, or only the name of the app in the screenshot?
12. **Platforms:** Android first? The iPhone app needs an Apple Developer Program membership and a Mac, or a cloud build service.
13. **Moderation:** who will review reports and photos, and how quickly?
14. **Lawyer:** is there one, for the LGPD consent texts, the age checks and intimate content?
15. **Budget:** is the R$1,000 for milestone 3.0 only?

## M. The R$1,000 budget

**It covers item 1 and the card-game demonstration. It doesn't cover any of items 2, 3, 4, 5 or 7, or a working part of them.**

| Subset                                                                                        | Days    | Implied day rate |
| --------------------------------------------------------------------------------------------- | ------- | ---------------- |
| Item 1 only                                                                                   | 1–1.5   | R$670–1,000      |
| Item 1 and the card-game demonstration                                                        | 1.5–2.5 | R$400–670        |
| Item 1, the demonstration, and a written wheel specification (screens, levels, data, no code) | 2.5–4.5 | R$220–400        |
| The wheel with general levels alone                                                           | 11–14   | R$70–90          |

The day rate is yours to set. At any ordinary rate, only the first two rows fit.

**Recommendation:** propose item 1 plus the demonstration for the R$1,000. Quote the wheel separately once the client answers [L](#l-questions-for-the-client).

## N. Reply to the client

A short message in Portuguese, ready to send:

> Oi! Obrigado pelo retorno e pelas referências. Analisei cada pedido no código atual:
>
> 1. **Pedidos com 48 horas:** é uma mudança pequena. Os convites de jogo continuam como estão.
> 2. **Jogo de cartas:** já existe e funciona. Posso gravar um vídeo curto mostrando como os dois entram e jogam.
> 3. **Roleta de verdade ou desafio para dois:** dá para fazer como um jogo novo, aproveitando as salas, os convites e a sincronização que já existem. São cerca de duas a três semanas de trabalho, fora do orçamento atual.
> 4. **Foto de visualização única, modo Kama Sutra, câmera privada e cobrança:** são partes grandes, com regras fortes da Apple e da LGPD, e precisam de moderação. Sugiro planejar depois da roleta. E nenhum app consegue impedir 100% os prints de tela.
>
> Com os R$ 1.000, proponho fazer agora a mudança para 48 horas, com testes, e o vídeo do jogo de cartas.
>
> Para planejar o resto, preciso saber:
>
> - A roleta é para jogar cada um no seu celular, ou os dois no mesmo aparelho?
> - Até que nível de intensidade você imagina? Conteúdo explícito não entra no app da Apple.
> - A "câmera privada" é chamada de vídeo, foto, ou era só referência do app que você mandou?
> - "Primeira experiência grátis": experiência de quê? E quanto pretende cobrar?
>
> Se quiser, mando o relatório completo com os detalhes.

## Sources

**In this repository:** the files linked above.

**Apple:**

- App Review Guidelines, last updated 16 October 2026: https://developer.apple.com/app-store/review/guidelines/ (1.1.4, 1.2, 2.5.14, 3.1.1, 3.1.3, 4.3(b) quoted from a copy read for the [Apple investigation](../milestone-2/apple-app-store-investigation.md#sources))
- Brazil's payment and distribution rules: as cited in the [Apple investigation](../milestone-2/apple-app-store-investigation.md#guideline-31-payments-and-subscriptions)

**Similar apps on the Brazilian App Store**, from a web search on 17 December 2026 (listings only; nothing was copied from them):

- [Sex Roleta](https://apps.apple.com/BR/app/id1093683062)
- [Fuego](https://apps.apple.com/us/app/%EC%BB%A4%ED%94%8C%EC%9D%84-%EC%9C%84%ED%95%9C-%EC%84%B9%EC%8A%A4-%EA%B2%8C%EC%9E%84/id6736650179?l=pt-BR)
- [Verdade ou Desafio? Para Casal](https://apps.apple.com/BR/app/id1632515959)
- [Verdade ou Desafio: Jogo Casal](https://apps.apple.com/br/app/id6736514028)
- [Jogo de Casal - Desafios](https://apps.apple.com/BR/app/id933524873)
- [Heat Game](https://apps.apple.com/BR/app/id6742337191)
- [Verdade ou Consequência? 18+](https://apps.apple.com/BR/app/id6473765914)
- [Partybus](https://apps.apple.com/BR/app/id1625682712)
- [Verdade ou Desafio - 18 Hot](https://apps.apple.com/BR/app/id6648795903)
- [Verdade ou Desafio, Fun e Hot](https://apps.apple.com/BR/app/id898735886)
- Articles: [AhaSlides](https://ahaslides.com/gl/blog/truth-or-dare-questions/), [casamentos.com.br](https://www.casamentos.com.br/artigos/perguntas-e-desafios-verdade-ou-consequencia-para-apimentar-o-casal--c11198)

**Not reachable:** https://interactivewish.com/pt-br/ (HTTP 403 to automated access).

**Brazilian law** (not re-read for this assessment; for the lawyer):

- LGPD, Lei 13.709/2018: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- Marco Civil da Internet, Lei 12.965/2014: https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2014/lei/l12965.htm
- Código Penal, Art. 218-C: https://www.planalto.gov.br/ccivil_03/decreto-lei/del2848compilado.htm
- ECA Digital and Decree 12.880: as cited in [platform-compliance.md](../milestone-2/step-6/platform-compliance.md#sources)
