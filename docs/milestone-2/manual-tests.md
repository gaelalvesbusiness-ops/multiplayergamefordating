# Manual tests still to do: Steps 2 to 5

Milestone 2. Written on 14 December 2026, at the end of Step 5, for the comprehensive testing phase planned for Step 7.

Every test here needs a person, a real device, a real account or a decision. None of them has been done. Automated and scripted tests are in each step's testing report. Tick an item only once it has really been done, and note the date and what was seen.

## On the live project, with your own accounts

Each step's guide has a test with two accounts. They need two real accounts, logged in on two devices or browsers, and they're the first use of the app against the migrated live database.

- [ ] **Step 2:** language, country, availability, cards in two languages, and who can see what. [How](step-2/applying-migrations.md#test-it-with-two-accounts)
- [ ] **Step 3:** the app against the migrated database, and live updates through the live project's Realtime server. Discovery stays off. [How](step-3/applying-migrations.md#test-it-with-two-accounts)
- [ ] **Step 4:** the same, after Step 4. Interactions can't be used while discovery is off. [How](step-4/applying-migrations.md#test-it-with-two-accounts)
- [ ] **Step 5:** once its migrations are applied, which they aren't yet. With every switch off, nothing new appears except the computer game, and card rooms work as before. [How](step-5/applying-migrations.md#test-it-with-two-accounts)
- [ ] **The build that's deployed now**, against the database after Step 5, before the new build replaces it.
- [ ] **An older build, if one is installed**, such as an earlier Android build: log in, open Profile and play a turn. By analysis it keeps working, but it hasn't been tried (Step 3).
- [ ] **The dashboard's Security Advisor page** after each step's migrations. Its checks were read through the CLI, which runs the same ones, not on the page (Steps 2 to 5).

## On the test project, with your approval

- [ ] **Step 5's procedure**, with the test provider: the migrations, the server function deployed on Supabase, and the whole of Step 5 with made-up players. [How](step-5/test-project-validation.md)
- [ ] **The real AI provider**, once chosen, on the test project first, with a small spending limit at the provider:
  - Rubi's replies, read by a person, in Portuguese, English and Spanish;
  - the checks: personal details, attempts to change Rubi's instructions, explicit requests, and someone at risk, who should be pointed to CVV on 188;
  - how often the classifier stops something harmless, or lets something through;
  - how long a reply takes, and what a day of use really costs against [the estimates](step-5/ai-cost-estimates.md);
  - reaching the spending caps, and the provider being unreachable.
- [ ] **Before discovery is ever switched on:** an end-to-end test with the real age verification provider, on a separate project with made-up accounts and on real phones (Step 3).

## Real phones and tablets, Android and iOS

Nothing has been tried on a physical device since Milestone 1.

- [ ] The app starts in the phone's language (Step 2).
- [ ] Dragging cards with a finger, and the layouts at real sizes (Step 3).
- [ ] Interactions end to end: asking, accepting, conversations, gestures and the card game, between two phones (Step 4).
- [ ] Tic-tac-toe by touch, against the computer and with a match. Then losing the signal mid-game, for instance in airplane mode, and coming back. Then leaving the app and returning to it (Step 5).
- [ ] Rubi on a phone: the message box with the on-screen keyboard open, a long reply, and "Rubi is writing…" (Step 5).
- [ ] **One player on two devices:** notices, conversations, a game and Rubi's history on both (Steps 4 and 5). So far only simulated with two browser sessions.
- [ ] The native apps, built and installed, for each of the above.

## Browsers, assistive technology and translation

- [ ] **Firefox and Safari**, on the screens of Steps 2 to 5. Every step since Milestone 1 used Chrome only.
- [ ] **A screen reader, listened to by a person**: NVDA or Narrator on Windows, TalkBack on Android, VoiceOver on iOS. In particular: the deck and the match pop-up (Step 3), notices and conversations (Step 4), the Tic-tac-toe board's squares and results, and Rubi's messages as they arrive (Step 5).
- [ ] **Google Translate** on the screens of Steps 3 to 5. It once broke screens, and is guarded against in the app.
- [ ] **The animations, watched with motion turned on**: the deck, the match pop-up's hearts (Step 3), and the hearts after a Tic-tac-toe win (Step 5). The developer's computer turns animations off.
- [ ] **Native speakers** read the English and Spanish: the app's texts (Step 2), the 53 messages and gestures (Step 4), and Rubi's screens and instructions (Step 5).

## Odds and ends

- [ ] **Emails**: none were sent in testing. They stay in Portuguese in any case (Step 2).
- [ ] **Accepting an invitation link made before Step 3** (Step 3).
- [ ] **Typing the database password for a backup**, with the `postgres` user. On the test project, the CLI's temporary login was used instead (Step 3).
- [ ] **An account deleted during a Tic-tac-toe game**, seen from the other player's screen (Step 5). Tested in the database only.
- [ ] **Limits by waiting**: a day's limits and a request expiring, by waiting rather than by moving the stored times (Steps 3 to 5).

## Before anything is switched on for players

These aren't tests, but each one needs its own end-to-end test once it exists:

- [ ] **Age verification** with a real provider (Step 3).
- [ ] **Moderation**: who moderates, how, and with what tool; today it's the SQL editor (Steps 3 to 5).
- [ ] **The companion's consent screen**, naming the provider, and **break reminders** (Step 5).
- [ ] **The privacy notice**, covering discovery, conversations, reports and the companion (Steps 3 to 5).
