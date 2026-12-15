# Final manual testing checklist

Milestone 2, final validation. Written on 15 December 2026, for the client and whoever tests the app by hand. It replaces [the earlier list](../manual-tests.md) and covers Steps 2 to 7.

Every test here needs a person, a real device, a real account, or a decision. **None of them has been done.** Scripts on this computer and on the test project did a great deal, as [the testing report](complete-testing-report.md) shows, but a script isn't a person holding a phone.

Tick an item only once it has really been done, and note the date, the device and what was seen.

## Before you start

- **Use made-up accounts** with addresses ending `@example.com`, on the test project, until the live project has Steps 6 and 7 and you choose to test there.
- **Never record a made-up age check for a real person.** On the test project, the made-up ones are marked `made-up-for-testing`.
- **Switch things on only on the test project**, as [its procedure](../step-6/test-project-validation.md) does, and off again afterwards. On the live project, every switch stays off until you decide otherwise.

## On the live project, after your approval

- [ ] **Apply Steps 6 and 7** with [the guide](../step-7/applying-migrations.md), checklist included. It's the same procedure that passed on the test project.
- [ ] **The two-account test** from [the guide](../step-7/applying-migrations.md#test-it-with-two-accounts), and the ones from Steps 2 to 6 that were never done on the live project:
  - [ ] Step 2: [how](../step-2/applying-migrations.md#test-it-with-two-accounts).
  - [ ] Step 3: [how](../step-3/applying-migrations.md#test-it-with-two-accounts).
  - [ ] Step 4: [how](../step-4/applying-migrations.md#test-it-with-two-accounts).
  - [ ] Step 5: [how](../step-5/applying-migrations.md#test-it-with-two-accounts).
  - [ ] Step 6: [how](../step-6/applying-migrations.md#test-it-with-two-accounts).

  With every switch off, nothing new should appear apart from the computer game, and card rooms should work as before.

- [ ] **The Security Advisor page** on the dashboard: 92 findings of three kinds are expected, or 91 if leaked-password protection is on ([what to expect](../step-7/applying-migrations.md#15-the-dashboards-advisor)).
- [ ] **The job's runs** in the dashboard (Integrations, Cron): `close-lapsed-experiences` every minute, succeeding.
- [ ] **An installed Android build** from before Step 7 against the live project after it: log in, open Profile, play a turn.
- [ ] **The companion's function logs**, once it's deployed: event names, codes and counts only, never what anyone wrote.

## On a real Android phone

Install [the debug or release APK](android-build.md#the-builds-of-15-december-2026). Brazilian phones may block it until the app is registered with Google ([native apps](../../native-apps.md#when-the-phone-blocks-it)).

- [ ] It installs, opens on the start-up screen, and starts in the phone's language.
- [ ] Register, confirm the email from the phone (the link opens the app), log in, log out.
- [ ] The Back button: back a page; from Home, the app goes to the background.
- [ ] The keyboard: the page shrinks above it, and the tab bar steps aside.
- [ ] Dragging discovery cards with a finger; the match pop-up.
- [ ] Interactions between two phones: asking, accepting, conversations, gestures, the card game.
- [ ] Tic-tac-toe by touch, against the computer and with a match; the game history afterwards.
- [ ] Airplane mode in a game, a conversation and an experience, then back: nothing lost, nothing twice.
- [ ] The app sent to the background for a few minutes, then back: it catches up without a restart.
- [ ] Rubi with the keyboard open, a long reply, "Rubi is writing…".
- [ ] The 18+ area between two phones, with made-up strong checks on the test project: guidelines, preferences, inviting, accepting, sending, "not now", leaving.
- [ ] **Step 7:** an experience open on both phones when one player's check runs out. Within a minute, with nobody touching either phone:
  - one phone says it has ended;
  - the other says the area isn't available on the account.

  Then the same with one phone in the background, brought back afterwards.

- [ ] **Step 7:** the same account on two phones. Delete it on one. The other logs out by itself, says why, with its next action or when brought back to the front.
- [ ] **Step 7:** the game history updates after a game, on the match's page.
- [ ] TalkBack on the main screens.

## On an iPhone

Needs [the iOS build](ios-build.md), through TestFlight. Everything in the Android list, plus:

- [ ] Swiping back from the left edge, and the home bar not covering anything.
- [ ] VoiceOver on the main screens.
- [ ] The app's dates in the Brazilian format.

## On a tablet

An Android tablet with the APK, and an iPad through TestFlight, or a tablet's browser. Scripts only checked tablet sizes in desktop Chrome (768 × 1024 and 820 × 1180).

- [ ] Held upright and sideways. Android 16 and later ignore the app's portrait setting on tablets, so the app must work both ways.
- [ ] The navigation: on wider screens it moves into the header, with nothing cut off or overlapping.
- [ ] Discovery's cards and filters side by side, dragged with a finger.
- [ ] A conversation, a card game, Tic-tac-toe and an experience, against a phone.
- [ ] The on-screen keyboard in Rubi and in the forms, upright and sideways.
- [ ] Split screen or a floating window, if the tablet has one: the app at a phone's width.

## On a computer

Scripts used desktop Chrome at 1280 × 800 and 1440 × 900. By a person:

- [ ] Chrome, Edge, Firefox and Safari at the usual window sizes, and a wide screen.
- [ ] The whole app with the keyboard only: every page, form, game and dialog, with the focus always visible.
- [ ] Zoomed to 200%, and with larger text: nothing cut off or overlapping.
- [ ] Two browser windows as two players, as in the journey on the test project, with one window's network turned off for a minute.

## Browsers, assistive technology, translation

Every scripted test used Chrome.

- [ ] **Firefox and Safari** (macOS and iOS) on the screens of Steps 2 to 7.
- [ ] **A screen reader, listened to by a person:** NVDA or Narrator on Windows. In particular:
  - the deck and the match pop-up;
  - notices and conversations;
  - the Tic-tac-toe board and its results;
  - Rubi's messages as they arrive;
  - the area's guidelines and tick box, and the consent notice;
  - an experience's messages, and its ending;
  - the game history.

  axe, an automated checker, found nothing on the pages it checked, but it can't listen.

- [ ] **Google Translate** in Chrome, on the screens of Steps 3 to 7. The app guards against the screens breaking, but the area, the experience and the history were never translated in a test.
- [ ] **The animations, watched with motion turned on:** the deck, the match pop-up's hearts, the hearts after a Tic-tac-toe win. This computer turns animations off.
- [ ] **Native speakers** reading the English and Spanish, and the area's texts in Portuguese too: the app's texts, the 53 messages and gestures, Rubi's screens, the guidelines, the consent notice, the six themes and the 37 themed messages, and the history and deletion notices.

## Waiting rather than moving the clock

The scripts moved stored times. A person should wait, at least once:

- [ ] an age check no longer counting for the area after 24 hours, with an experience open;
- [ ] an invitation to an experience expiring after an hour;
- [ ] the day's wait after a "not now";
- [ ] a day's limits, and a request expiring;
- [ ] the break reminder after 20 minutes of talking to Rubi.

## Odds and ends

- [ ] **Emails:** none were sent in testing. They're in Portuguese.
- [ ] **An invitation link made before Step 3.**
- [ ] **Typing the database password for a backup,** as the guides' backup step does. The scripts used the CLI's temporary login.
- [ ] **An account deleted during a Tic-tac-toe game, or during an experience,** seen from the other player's screen. On the test project the deleted player's other device logged out correctly, and the database closes everything for the partner, but nobody has watched the partner's screen.
- [ ] **The discovery choices right after a first profile** (seen in the Step 4 build): greyed out until Profile is opened again, or a minute passes. Decide whether it's worth fixing.

## Before anything is switched on for players

Each needs its own end-to-end test once it exists:

- [ ] **Age verification** with a real provider, at a high level of assurance, recording checks for discovery and for the area.
- [ ] **Moderation:** who moderates, how fast, with what tool. Today it's the SQL editor.
- [ ] **The lawyer's answers** ([the questions](../step-6/platform-compliance.md#questions-for-the-lawyer)).
- [ ] **The texts approved:** the guidelines, the consent notices, the themes, the companion's consent, the privacy notice, in three languages.
- [ ] **The AI provider chosen,** with an account, billing and a spending limit, first on the test project:
  - Rubi's replies read by a person, in three languages;
  - the safety checks;
  - costs against [the estimates](../step-5/ai-cost-estimates.md);
  - the caps;
  - the provider being unreachable.
- [ ] **Each store's review,** with every switch described in the review notes.
