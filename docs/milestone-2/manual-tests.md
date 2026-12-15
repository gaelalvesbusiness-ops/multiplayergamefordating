# Manual tests still to do: Steps 2 to 6

> **Replaced on 15 December 2026** by [the final manual testing checklist](final-validation/final-manual-testing-checklist.md), which covers Steps 2 to 7. Since this list was written, Step 6 and Step 7 were validated on the test project by the developer's scripts, including two devices at once and a dropped connection ([test-project validation](step-7/test-project-validation.md)). Nothing in this list was done by a person. It is kept as it was, for reference.

Milestone 2. Written on 14 December 2026, at the end of Step 5, for the comprehensive testing phase planned for Step 7. Updated the same day, after Step 5 was validated on the test project, and on 15 December, after the older builds were checked and Step 5 went on the live project, and again at the end of Step 6, which isn't on any Supabase project yet.

Every test here needs a person, a real device, a real account or a decision. None of them has been done, and none is needed before Step 7. Automated and scripted tests are in each step's testing report. Tick an item only once it has really been done, and note the date and what was seen.

## On the live project, with your own accounts

Each step's guide has a test with two accounts. They need two real accounts, logged in on two devices or browsers, and they're the first use of the app against the migrated live database.

- [ ] **Step 2:** language, country, availability, cards in two languages, and who can see what. [How](step-2/applying-migrations.md#test-it-with-two-accounts)
- [ ] **Step 3:** the app against the migrated database, and live updates through the live project's Realtime server. Discovery stays off. [How](step-3/applying-migrations.md#test-it-with-two-accounts)
- [ ] **Step 4:** the same, after Step 4. Interactions can't be used while discovery is off. [How](step-4/applying-migrations.md#test-it-with-two-accounts)
- [ ] **Step 5:** its migrations were applied to the live project on 15 December 2026 and checked at the database, but no app has been used against it since. With every switch off, nothing new appears except the computer game, and card rooms work as before. [How](step-5/applying-migrations.md#test-it-with-two-accounts)
- [ ] **Step 6**, once you approve it and it's applied: with the area switched off, nothing new appears anywhere, `/area` says the area isn't open, and Steps 2 to 5 work as before. [How](step-6/applying-migrations.md#test-it-with-two-accounts)
- [ ] **An installed Android build on a phone**, such as the Milestone 1 build sent to the client, against the live database after Step 5: log in, open Profile and play a turn. No web build is deployed. On the test project, with Step 5 applied and every switch off, the web app inside the Milestone 1 Android builds and the Step 4 build were run in Chrome, and everything worked ([older builds](step-5/old-build-compatibility.md)). On a phone, they haven't been tried.
- [ ] **The dashboard's Security Advisor page** after each step's migrations. Its checks were read through the CLI, which runs the same ones, not on the page (Steps 2 to 5). For Step 5, on the test project and then on the live one: the same 22 notices and 50 warnings of the expected kinds, and Auth's leaked-password warning. For Step 6, 91 findings of the same three kinds are expected, and haven't been seen on Supabase yet ([what to expect](step-6/applying-migrations.md#12-the-dashboards-advisor)).
- [ ] **The server function's logs** on the dashboard (Edge Functions, `ai-companion`, Logs), once it's deployed: they should hold event names, codes and counts only, never what anyone wrote. The CLI can't read them, so on the test project they were checked only through the code and the tests.

## On the test project, with your approval

Step 5's procedure, with the test provider, was carried out by the developer's scripts on 14 December 2026: the migrations applied, undone and applied again, the server function deployed on Supabase, and the whole of Step 5 through the API and in Chrome, with made-up players. [What happened](step-5/test-project-validation.md#what-happened-on-14-december-2026). What's left there needs a person:

- [ ] **Step 5 by hand on the test project**, by a person, in two browsers: [part 7](step-5/test-project-validation.md#7-try-the-whole-of-step-5-on-the-test-project-only) switches things on again there, and part 8 off. Scripts did it; nobody has looked at it with their own eyes on Supabase.
- [ ] **The real AI provider**, once chosen, on the test project first, with a small spending limit at the provider:
  - Rubi's replies, read by a person, in Portuguese, English and Spanish;
  - the checks: personal details, attempts to change Rubi's instructions, explicit requests, and someone at risk, who should be pointed to CVV on 188;
  - how often the classifier stops something harmless, or lets something through;
  - how long a reply takes, and what a day of use really costs against [the estimates](step-5/ai-cost-estimates.md);
  - reaching the spending caps, and the provider being unreachable.
- [ ] **Step 6 on the test project:** nothing has been done there. [Validating on the test project](step-6/test-project-validation.md) applies it, undoes it and applies it again, then, in [part 7](step-6/test-project-validation.md#7-try-the-18-area-on-the-test-project-only), a person tries the area in two browsers, with made-up players and made-up strong age checks, and switches everything off again in part 8.
- [ ] **Before discovery is ever switched on:** an end-to-end test with the real age verification provider, on a separate project with made-up accounts and on real phones (Step 3).

## Real phones and tablets, Android and iOS

Nothing has been tried on a physical device since Milestone 1.

- [ ] The app starts in the phone's language (Step 2).
- [ ] Dragging cards with a finger, and the layouts at real sizes (Step 3).
- [ ] Interactions end to end: asking, accepting, conversations, gestures and the card game, between two phones (Step 4).
- [ ] Tic-tac-toe by touch, against the computer and with a match. Then losing the signal mid-game, for instance in airplane mode, and coming back. Then leaving the app and returning to it (Step 5).
- [ ] Rubi on a phone: the message box with the on-screen keyboard open, a long reply, and "Rubi is writing…" (Step 5).
- [ ] The 18+ area between two phones: the guidelines, preferences, inviting with the consent notice, accepting, the experience in its theme's colours, sending, a "not now", and leaving. Then losing the signal in an experience and coming back, and a message sent while the other is offline (Step 6).
- [ ] **One player on two devices:** notices, conversations, a game and Rubi's history on both (Steps 4 and 5); an experience open on both, and leaving it on one (Step 6). So far only simulated with two browser sessions.
- [ ] The native apps, built and installed, for each of the above.

## Browsers, assistive technology and translation

- [ ] **Firefox and Safari**, on the screens of Steps 2 to 6. Every step since Milestone 1 used Chrome only.
- [ ] **A screen reader, listened to by a person**: NVDA or Narrator on Windows, TalkBack on Android, VoiceOver on iOS. In particular: the deck and the match pop-up (Step 3), notices and conversations (Step 4), the Tic-tac-toe board's squares and results, and Rubi's messages as they arrive (Step 5), and the area's guidelines and tick box, the consent notice, the category tabs and an experience's messages as they arrive (Step 6).
- [ ] **Google Translate** on the screens of Steps 3 to 6. It once broke screens, and is guarded against in the app. The area and the experience were never translated in a test.
- [ ] **The animations, watched with motion turned on**: the deck, the match pop-up's hearts (Step 3), and the hearts after a Tic-tac-toe win (Step 5). The developer's computer turns animations off.
- [ ] **Native speakers** read the English and Spanish: the app's texts (Step 2), the 53 messages and gestures (Step 4), Rubi's screens and instructions (Step 5), and the area's texts: the guidelines, the consent notice, the six themes and the 37 themed messages, in Portuguese too (Step 6).

## Odds and ends

- [ ] **Emails**: none were sent in testing. They stay in Portuguese in any case (Step 2).
- [ ] **Accepting an invitation link made before Step 3** (Step 3).
- [ ] **Typing the database password for a backup**, with the `postgres` user. On the test project, the CLI's temporary login was used instead (Step 3).
- [ ] **An account deleted during a Tic-tac-toe game**, seen from the other player's screen (Step 5). Tested in the database, and through the API on the test project, but not on the other player's screen.
- [ ] **An account deleted during an experience**, seen from the other player's screen (Step 6). Tested in the database, and with the Step 5 build in Chrome, but not on the other player's screen.
- [ ] **The break reminder by really talking for 20 minutes** (Step 5). Tested with the page's clock moved forward.
- [ ] **Limits by waiting**: a day's limits and a request expiring, by waiting rather than by moving the stored times (Steps 3 to 5); an invitation to an experience expiring after an hour, the day's wait after a "not now", and an age check no longer counting for the area after 24 hours (Step 6).
- [ ] **The discovery choices right after a first profile** (Step 4). A new player saves their profile, and on the same page the discovery choices stay greyed out, as if the profile were unfinished, until Profile is opened again.
  - The app reads the status again every minute, and when the player comes back to the app, so it corrects itself.
  - Seen by a script in the Step 4 build, during [the older-build check](step-5/old-build-compatibility.md#seen-along-the-way). It doesn't depend on the database.
  - The Step 5 build reads the status the same way, so expect the same; it wasn't tried there.
  - Check how long it lasts on a phone, and decide whether it's worth fixing. It wasn't changed, so as not to touch working code.

## Before anything is switched on for players

These aren't tests, but each one needs its own end-to-end test once it exists:

- [ ] **Age verification** with a real provider (Step 3).
- [ ] **Moderation**: who moderates, how, and with what tool; today it's the SQL editor (Steps 3 to 6). For the area, how fast a report that someone seems under 18 is looked at, and who it goes to ([for moderators](step-6/security-and-privacy.md#for-moderators)).
- [ ] **The 18+ area** ([switching it on](step-6/security-and-privacy.md#switching-it-on)), each with its own test once it exists (Step 6):
  - real age verification at a high level of assurance, recording its checks for the area;
  - the lawyer's answers about the ECA Digital and its decree ([the questions](step-6/platform-compliance.md#questions-for-the-lawyer));
  - the themes, the guidelines and the consent notice, approved by the client and the lawyer in three languages ([what's to decide](step-6/consent-and-boundaries.md#still-to-decide));
  - each store's review, with the area described in the review notes.
- [ ] **The companion's consent wording**, approved by the client and a lawyer in three languages, with the provider named, its retention, and the transfer abroad. The screen exists and works; its wording is a draft. [What's to decide](step-5/ai-consent.md#still-to-decide) (Step 5).
- [ ] **The break reminders' interval**, 20 minutes, confirmed (Step 5).
- [ ] **The AI provider chosen**, with an account, billing and a spending limit, and the end-to-end test above with it (Step 5). Until then no real provider has been tried: only the test provider.
- [ ] **The privacy notice**, covering discovery, conversations, reports, the companion and the 18+ area (Steps 3 to 6).
- [ ] **The lawyer's answers**: how long each kind of data is kept ([D17](step-1/decisions-required.md#d17-how-long-data-is-kept)), the companion-chatbot laws in the countries served, and whether sending messages to a provider in the United States needs more than the consent notice under the LGPD (Steps 3 to 5).
