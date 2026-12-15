# Milestone 2: final implementation overview

Milestone 2, final validation. Written on 15 December 2026, for you and the client, before your acceptance testing.

## In short

**Milestone 2 is built, in all seven steps, and tested.** The app now has discovery, matching, conversations with predefined messages, friendly gestures, Tic-tac-toe, an AI companion, and an 18+ area with themed experiences. Everything is in Portuguese, English and Spanish, and works on phones, tablets and computers.

**Players can't use any of it yet.** The live database has Steps 2 to 5, with every new feature switched off. Steps 6 and 7 are only on the separate test project. The web app and the AI function aren't deployed, and the Android and iOS apps aren't published. Each of those waits for your approval. Discovery, the companion and the 18+ area also need real age verification, an AI provider, a lawyer's answers and the stores' review.

| Where                                      | What happened there                                                                                                                                                                                                                                                                       |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **This computer** (local)                  | Every step built and tested: 310 automated tests; concurrency on real Postgres; Chrome against a simulated Supabase; every screen at five sizes in three languages; the Android builds                                                                                                    |
| **The test project** (`multifulgame-test`) | All 33 migrations applied and checked; a backup restored; a rollback rehearsed on a copy; the API, Realtime, the scheduled job and the AI function (test replies) exercised; the whole journey, from registration to deleting the account, with two new made-up players: 64 checks passed |
| **Physical devices**                       | **Nothing.** No phone or tablet was available, and the emulator can't run on this computer                                                                                                                                                                                                |
| **The live project and production**        | Steps 2 to 5 applied there earlier, with your approval, switches off. **Nothing in Step 7 or this validation touched it.** Nothing is deployed                                                                                                                                            |

## How the statuses are used

The brief asked for these classes. This page and [production readiness](production-readiness.md) use them as follows:

- **Completed:** built, tested, and nothing else needed for what it is (documents, decisions, research).
- **Validated on test project:** built, tested on this computer, and also checked on the test project through Supabase itself.
- **Implemented but not validated:** built and tested on this computer only.
- **Requires manual testing:** needs a person, a real device or a real account ([the checklist](final-manual-testing-checklist.md)).
- **Requires external approval:** waits for you, the client, a lawyer, a provider or a store.
- **Not implemented:** not built in this milestone.
- **Not permitted under the intended distribution requirements:** the stores don't allow it in the apps ([app store compliance](app-store-compliance.md)).

## The seven steps

| Step                                                                          | What it delivered                                                                                                                                                               | Database                      | Status                                                                                                            |
| ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| [1. Architecture and compliance](../step-1/decisions-required.md)             | The audit of Milestone 1, the architecture, the age-verification strategy, the stores' rules, the risks, and 23 decisions for you and the client                                | None                          | **Completed.** Many decisions are still open ([outstanding decisions](outstanding-client-decisions.md))           |
| [2. Languages and profiles](../step-2/internationalization-implementation.md) | Portuguese, English and Spanish throughout, chosen by the player and kept with the account; country and availability on the profile                                             | Live, 14 Dec                  | **Validated on test project**, and its checks passed on the live project; not deployed                            |
| [3. Discovery and matching](../step-3/implementation-overview.md)             | Discover with like and skip, filters, matches with a pop-up, removing, blocking and reporting, moderation by SQL, suspensions                                                   | Live, 14 Dec, switched off    | **Validated on test project**; **requires external approval** to switch on (age verification, moderators, lawyer) |
| [4. Conversations and interactions](../step-4/implementation-overview.md)     | Predefined conversations in each player's language, friendly gestures, the card game started from a match, with consent for each                                                | Live, 14 Dec, needs discovery | **Validated on test project**; switched on with discovery                                                         |
| [5. AI companion and Tic-tac-toe](../step-5/implementation-overview.md)       | Rubi, the AI companion, with consent, limits, spending caps and safety checks; Tic-tac-toe against the computer and with a match                                                | Live, 15 Dec, switched off    | **Validated on test project** with test replies; a real provider **requires external approval**                   |
| [6. The 18+ area](../step-6/implementation-overview.md)                       | A separate area for strongly verified adults, guidelines, six non-explicit themes, an experience only with both players' consent, leaving at any moment, its own reports        | Test project only             | **Validated on test project**; applying it to live, and switching it on, **require external approval**            |
| [7. Mobile and final functionality](../step-7/implementation-overview.md)     | Android builds, iOS readiness, every screen checked at every size and language; deletion made safe under load; experiences closed when access lapses; each match's game history | Test project only             | **Validated on test project**, apart from the native apps, which **require manual testing** on devices            |

## The client's requests

From the client's list at the start of the milestone, as recorded in [Step 1](../step-1/distribution-strategy.md):

| Request                                           | What was built                                                                                            | Status                                                                                                                                                 |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The app on Android and iOS                        | Android: debug, release and Play builds. iOS: the project and a cloud build, ready for a Mac              | Android **requires manual testing** on a phone and Google's registration; iOS **requires external approval** (an Apple membership, a Mac or Codemagic) |
| Three languages                                   | Portuguese, English and Spanish, everywhere, including the server's messages and the companion's replies  | **Validated on test project**                                                                                                                          |
| Tinder-style discovery, likes and skips           | Discover, with cards, drag and buttons, filters, a random pick                                            | **Validated on test project**; **requires external approval** to switch on                                                                             |
| Matching                                          | A match when both like; the pop-up; Matches; removing                                                     | **Validated on test project**                                                                                                                          |
| New conversations and preset conversation buttons | Conversations made of predefined messages, each shown in the reader's language; gestures                  | **Validated on test project**                                                                                                                          |
| AI companions                                     | One companion, Rubi, clearly an AI, with consent, limits and safety checks; tested with test replies only | **Validated on test project** with test replies; a real provider **requires external approval**                                                        |
| New multiplayer games                             | Tic-tac-toe, with a match or against the computer; the card game from a match; each match's game history  | **Validated on test project**                                                                                                                          |
| Adult interaction rooms and scenarios             | The 18+ area: private themed experiences for verified adults, with consent and non-explicit content       | **Validated on test project**; switching on **requires external approval** (strong age checks, lawyer, stores)                                         |
| More sexual scenarios, explicit content           | Not built                                                                                                 | **Not permitted under the intended distribution requirements** in the store apps ([app store compliance](app-store-compliance.md))                     |
| An advanced, intimate avatar creator              | Not built; the avatars are still Milestone 1's set                                                        | **Not implemented**; [backlog](app-store-compliance.md#monetization-backlog)                                                                           |
| A premium marketplace, purchases, subscriptions   | Not built; a technical backlog for store purchases is written                                             | **Not implemented**; needs your approval before any payment provider ([backlog](app-store-compliance.md#monetization-backlog))                         |
| Push notifications                                | Not built: the brief said not without approval                                                            | **Not implemented**                                                                                                                                    |

## What players would see today

Nothing new. The web app isn't deployed anywhere, and the live database has every new switch off. When the web app is deployed with the switches off, players get Milestone 1's app in three languages, with Tic-tac-toe against the computer, Matches saying it comes with discovery, and no sign of the companion or the 18+ area.

## The final validation documents

| Document                                                            | What's in it                                                                                |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [Complete testing report](complete-testing-report.md)               | Every test run, with its exact results, the end-to-end journey, languages and accessibility |
| [Database validation](database-validation.md)                       | Where each migration is, the test project's checks, rollback, concurrency, backups          |
| [Security review](security-review.md)                               | Each area of Section 11, and the secrets check before the commit                            |
| [Mobile testing](mobile-testing.md)                                 | Sizes, layouts and what was and wasn't tested on devices                                    |
| [Android build](android-build.md)                                   | The builds of 15 December 2026: app ID, signing, permissions, links, versions               |
| [iOS build](ios-build.md)                                           | What's ready, and what needs a Mac and an Apple membership                                  |
| [App store compliance](app-store-compliance.md)                     | What each store allows, feature by feature, and the monetization backlog                    |
| [Known limitations](known-limitations.md)                           | What doesn't work yet, or works with limits                                                 |
| [Outstanding client decisions](outstanding-client-decisions.md)     | What only you, the client, a lawyer or a provider can decide or do                          |
| [Production readiness](production-readiness.md)                     | Area by area, and a suggested order                                                         |
| [Final manual testing checklist](final-manual-testing-checklist.md) | The tests that need a person or a device                                                    |

Screenshots of made-up players are in [screenshots](screenshots/): the sweep of every screen, and the journey on the test project (`journey-*.jpg`).
