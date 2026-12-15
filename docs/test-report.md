# Test report

> This is Milestone 1's report. Milestone 2, Steps 1 to 7, is tested in [the complete testing report](milestone-2/final-validation/complete-testing-report.md), on 15 December 2026.

10 December 2026, version 0.1.0. Everything here ran on one Windows computer, using the production build and the live Supabase project. All test accounts have been deleted.

## Where things stand

| Status                               | What                                                                                                                                                                                                                                                                                                                            |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Completed and verified**           | Logging in and out, profiles, avatars, invitations, rooms, the card game, live updates, reconnecting, deleting an account, the nightly clean-up, access rules, keyboard use, layout                                                                                                                                             |
| **Implemented but not fully tested** | Registering, confirming an email and resetting a password: everything except the emails themselves. The settings for each web host.                                                                                                                                                                                             |
| **Not tested**                       | Real phones, a real web host, many players at once, screen readers                                                                                                                                                                                                                                                              |
| **Needs setting up by hand**         | The [Supabase settings](security.md#settings-that-only-you-can-change), the database password, the Portuguese [email templates](deployment.md#in-supabase) and the new card migration                                                                                                                                           |
| **Blocked**                          | Real email, until there's an email provider. Going live, until there's a web host and a domain. The Android app on phones in Brazil, until it's registered with Google. The iOS app, until there's an Apple Developer Program membership, and a Mac or the [cloud build](native-apps.md#build-the-ios-app-in-the-cloud) set up. |

## Results

| Test                       | What it covers                                                                | Checks        | Failed |
| -------------------------- | ----------------------------------------------------------------------------- | ------------- | ------ |
| `npm run check`            | Types, lint and formatting                                                    |               | 0      |
| `npm test`                 | Access rules, accounts, invitations, the game, the clean-up, forms, app links | 60            | 0      |
| Two players, whole journey | The 20 steps below, over HTTPS, in three pairs of browsers                    | 184           | 0      |
| Accounts                   | Login, registration forms, password reset, sessions, tabs                     | 97            | 0      |
| Registering and logging in | Every reply Supabase might give, simulated, in three browsers                 | 121           | 0      |
| Profiles and avatars       | Including avatars in all three browsers                                       | 149           | 0      |
| Invitations and rooms      | Including sharing, expired links and both players acting at once              | 123           | 0      |
| The card game              | Including refreshing, losing the connection and missed updates                | 105           | 0      |
| Deleting an account        | From the app and against the API                                              | 42            | 0      |
| Security, in the browser   | Injected code, odd addresses, what's left in storage                          | 89            | 0      |
| Attacks on the API         | Cheating, replaying, forging, spying, guessing, and racing requests           | 256           | 0      |
| The API                    | Every function and rule, called directly                                      | 314           | 0      |
| Limits                     | What players see when they reach one                                          | 6             | 0      |
| Nightly clean-up           | On the live database, including the scheduler                                 | 24            | 0      |
| Keyboard                   | Every screen, without a mouse, in three browsers                              | 359           | 0      |
| Missing or secret settings | The app and the build                                                         | 61            | 0      |
| Layout                     | Every screen and state at the ten widths below                                | 1,358 screens | 0      |
| Clean install              | `npm ci`, checks, tests and build in a fresh copy                             |               | 0      |
| `npm audit`                | Known problems in the packages that are used                                  |               | 0      |

Only `npm run check` and `npm test` are part of this project. The rest were scripts written for this report.

## Two players, start to finish

Player 1 used a desktop-sized window and Player 2 a phone-sized one, each in a different browser with their own account. Pairs tested: Chrome and Safari's engine, Safari's engine and Firefox, Firefox and Chrome.

| Step                                                     | Result               |
| -------------------------------------------------------- | -------------------- |
| 1. Player 1 logs in                                      | Pass                 |
| 2. Finishes their profile                                | Pass                 |
| 3. Chooses an avatar                                     | Pass                 |
| 4. Creates an invitation                                 | Pass                 |
| 5. Player 2 opens the link                               | Pass                 |
| 6. Logs in, with the invitation still waiting            | Pass                 |
| 7. Accepts                                               | Pass                 |
| 8. Both are taken to the same room                       | Pass                 |
| 9. They see each other's name and avatar                 | Pass                 |
| 10. Each gets ready                                      | Pass                 |
| 11. The game starts for both                             | Pass                 |
| 12. Player 1 draws a card                                | Pass                 |
| 13. Both see the same one                                | Pass, in about 0.6 s |
| 14. Player 1 completes it                                | Pass                 |
| 15. It's Player 2's turn                                 | Pass                 |
| 16. They carry on, and no card repeats                   | Pass                 |
| 17. The game ends for both                               | Pass                 |
| 18. They play again                                      | Pass                 |
| 19. A player leaves and comes back, then closes the room | Pass                 |
| 20. Refreshing keeps everything as it was                | Pass                 |

**Things that shouldn't work, and don't:** a third player entering the room or playing, used and made-up invitations, made-up rooms, moving out of turn, pressing a button three times, and using an expired or broken session. A player who loses their connection is told, and catches up when it's back.

The accounts were made in the database, because registering needs email. From logging in onwards, everything was done through the app.

## Browsers and screens

| Browser | Version                                  | How it was used                                               |
| ------- | ---------------------------------------- | ------------------------------------------------------------- |
| Chrome  | 158                                      | Everything                                                    |
| Firefox | 159                                      | The journey, keyboard and avatars                             |
| Safari  | WebKit 27.2, Safari's engine, on Windows | The journey, keyboard, avatars and layout at 320, 390 and 768 |

Widths: 320, 360, 375, 390, 414, 430, 768, 1024, 1280 and 1440 pixels, plus a phone held sideways. Each screen was checked for sideways scrolling, anything cut off or hidden behind the tab bar, touch targets under 44 pixels, missing labels and errors in the console. The one thing found is deliberate: in a game, a name of 20 wide letters is cut off after two lines.

**No real phone or tablet was used.** These were phone-sized windows on a computer. They can't show how the on-screen keyboard, the notch, switching apps, a weak signal or a low battery affect the app. Safari's engine on Windows isn't the same as Safari on an iPhone, and by default it skips links when you press Tab, as Safari does.

## Speed

| JavaScript              | Before                     | Now                        |
| ----------------------- | -------------------------- | -------------------------- |
| Largest file            | 660 kB (189 kB compressed) | 318 kB (100 kB compressed) |
| To show the home screen | 660 kB (189 kB compressed) | 569 kB (169 kB compressed) |
| Number of files         | 1                          | 7                          |

On a simulated slow phone, the home screen showed up after:

| Connection                       | Before | Now   |
| -------------------------------- | ------ | ----- |
| Slow 4G (1.6 Mbps, 150 ms delay) | 2.1 s  | 1.7 s |
| 3G (750 kbps, 300 ms delay)      | 3.3 s  | 2.9 s |

The login screen takes about as long as it did. No file is over 500 kB now. Most of what's left is React and the Supabase client, and loading the Supabase client later would mean rewriting how the app starts.

## Found and fixed

| What                                                                   | Where                     |
| ---------------------------------------------------------------------- | ------------------------- |
| Players couldn't delete their account                                  | A new feature             |
| Old invitations, rooms and games were kept for ever                    | A new nightly job         |
| Players could edit their profile as often as they liked                | The limit on moves        |
| Past the email limit, the app said to wait minutes rather than an hour | `authFailures.ts`         |
| A new confirmation link could only be asked for once                   | `ResendConfirmation.tsx`  |
| On a phone with a keyboard, the tab bar could cover the button in use  | `index.css`               |
| Focus was lost after cancelling or saving a profile                    | `ProfilePage.tsx`         |
| Focus was lost after pressing **Play again**                           | `RoomPage.tsx`            |
| A friend whose room vanished was told it had never existed             | `RoomPage.tsx`            |
| Leaving out the Supabase settings built a broken app without saying so | `vite.config.ts`          |
| All the code was in one 660 kB file                                    | `router.tsx`              |
| The security headers had to be set up by hand                          | `_headers`, `vercel.json` |

## The Android and iOS apps

11 December 2026. The Android app has been compiled, but neither app has been installed or opened on a phone or emulator, so nothing about them has been tested on a device.

| Checked                                        | Result                                                                                                                                                                                                       |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `npm run check`, `npm test`, `npm run build`   | Passed, with the native code in place                                                                                                                                                                        |
| `npx cap sync`                                 | Copied the build and the three plugins into both projects                                                                                                                                                    |
| Which links may open which pages               | 5 tests in `tests/appLink.test.ts`, including links that try to lead out of the app                                                                                                                          |
| Android manifest, resources and iOS Info.plist | Well-formed XML. Not yet checked by the Android build tools or Xcode.                                                                                                                                        |
| Icons and start-up screens                     | Every size looked at, or measured, after it was made. The iOS icon has no transparency, as Apple requires.                                                                                                   |
| The website, after the changes                 | Its public pages in a phone-sized Chrome window: no errors, nothing blocked by the security policy, and the native-only code isn't downloaded                                                                |
| Building the Android app                       | Debug APK built with the Gradle wrapper (Gradle 9.8.2, Android Gradle Plugin 9.4.1, Java 25). Its signature verifies, and its manifest, link scheme and packed web app were checked. Not installed anywhere. |
| Building the iOS app                           | Not possible on Windows                                                                                                                                                                                      |

## Portuguese and the new name

11 December 2026. The app was translated into Brazilian Portuguese and renamed Multiplayergame for dating. These checks ran against a simulated Supabase that runs the project's real migrations, not the live project, whose cards stay in English until the new migration is applied.

| Checked                                      | Result                                                                                                                                                                                                                                               |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`, `npm test`, `npm run build` | Passed. There are now 60 tests: the new one checks that the deck is in Portuguese. Tests that checked English messages check the Portuguese ones instead.                                                                                            |
| English left in the app                      | A script listed every string in `src`. What's left is for developers only: setup errors, the style guide (development only) and Supabase's own messages, which the app reads but never shows.                                                        |
| The whole journey                            | Registering, confirming, the profile, an invitation, the room, a game, logging in, a password reset and deleting the account, in Chrome set to Portuguese, at phone and computer sizes. No errors.                                                   |
| The cards                                    | `translate_cards_to_portuguese` ran on the test database. All 24 cards changed, and none is longer than 200 characters.                                                                                                                              |
| Android app                                  | Rebuilt from a clean build folder with the new app ID, `com.multiplayergamefordating.app`. The APK is called Multiplayergame for dating, opens links with the new ID, holds the Portuguese build and its signature verifies. Not installed anywhere. |
| iOS app                                      | Its name, language, bundle identifier and link scheme changed. Not built: that needs a Mac.                                                                                                                                                          |
| Demo video                                   | Recorded again in Portuguese: `docs/multiplayergame-for-dating-demo.mp4`, 3 minutes. It played through with no errors.                                                                                                                               |

The longer checks under [Results](#results) ran on the English version and haven't been repeated. Portuguese text is longer in places, so the layout check at all ten widths is the one most worth running again.

## The client's phone

12 December 2026.

| Checked                                                | Result                                                                                                                                                                                                                                                                                                |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The debug APK on the client's Android phone, in Brazil | Blocked by Play Protect: "O app foi bloqueado para proteger seu dispositivo. O Play Protect nunca viu um app desse desenvolvedor." Since 30 September 2026, phones there block apps from developers Google doesn't know. See [When the phone blocks it](native-apps.md#when-the-phone-blocks-it).     |
| Release APK                                            | Built and signed with the app's own key. Its signature verifies, it can't be debugged, its name, app ID and Portuguese build were checked, and the three plugins kept their names after the code was shrunk. Not installed anywhere, and it will be blocked the same way until the app is registered. |
| iOS app                                                | Not built: that needs a Mac, and installing it on the client's iPhone needs TestFlight.                                                                                                                                                                                                               |

## The red redesign

13 December 2026. The look changed to a bright ruby background, white cards, glossy red buttons, gold sparkles and drifting hearts: see [Visual identity](design.md). A darker wine version came first the same day and was replaced. Only styles, fonts, pictures and the home page's decoration changed. No routes, services, database files, migrations or tests were touched.

| Checked                                      | Result                                                                                                                                                                                                                                                                                                                                    |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`, `npm test`, `npm run build` | Passed. All 60 tests pass, unchanged.                                                                                                                                                                                                                                                                                                     |
| The whole journey                            | Registering, confirming, the profile and avatar picker, an invitation, the room, a game to the end, logging in and the password screens, against a simulated Supabase that runs the real migrations. No errors, at phone, tablet and computer widths, and no sideways scrolling on any screen at 768px.                                   |
| Logged-out pages at ten widths               | Home, login, registration, forgotten password, invitation and not found, from 320px to 1920px: no sideways scrolling, no errors.                                                                                                                                                                                                          |
| Contrast                                     | Every text and background pair meets WCAG AA. See [Contrast](design.md#contrast). The glowing words were measured against the real pixels behind them, at four widths, while the background lights moved.                                                                                                                                 |
| The apps                                     | `npm run build:native` copied the new design into both. Compared with copies saved on 11 December, their Capacitor settings differ only in the start-up colour, changed on purpose (see below), and the plugin list is identical. The release APK was rebuilt, and its signature verifies with the app's own key. Not installed anywhere. |

Two contrast problems were found and fixed. "for dating" in the wordmark was a gold-to-pink gradient, and its pink parts measured 2.1 to 4.0 against the glow, under the 4.5 needed for its size: it's plain gold now, at 4.8. A white button label on the red end of the gradient measured 4.1 under the button's gloss: the red was deepened slightly (`scarlet`, `#e5262f` to `#dc1f2d`) and the gloss now fades out above the label, which gives 4.6 at worst.

### Effects and app icons

Later the same day, the moments that matter got small celebrations, such as hearts from main buttons, a burst as a card turns over, a heart that beats when both players are in the room and hearts rising at the end of a game: see [Effects and emotion](design.md#effects-and-emotion). The app icons and start-up screens were redrawn in the ruby look, and the start-up colour changed from `#1a0830` to `#2a0616`, with the user's approval.

| Checked                                      | Result                                                                                                                                                                                                          |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`, `npm test`, `npm run build` | Passed. All 60 tests pass, unchanged.                                                                                                                                                                           |
| The whole journey, ten widths, a tablet      | As above: no errors, no sideways scrolling.                                                                                                                                                                     |
| Each effect                                  | Choosing an avatar, a main button, a partner arriving, a card turning over and a turn coming round were each caught mid-flight and paused at their peak, then checked by eye. So was the end of a game.         |
| Less motion                                  | With the browser asking for less motion, pressing a main button draws nothing: the effects layer is never even created.                                                                                         |
| Icons and start-up screen                    | Checked under an iPhone's rounded corners and Android's round and rounded-square masks. The images inside the rebuilt APK were taken out and checked by eye.                                                    |
| The release APK                              | Rebuilt and signed with the app's own key; the signature verifies. It's 5.8 MB, up from 3.0 MB, mostly because the new start-up images have smooth gradients, which compress less well. Not installed anywhere. |

Found and fixed along the way:

- The first bursts were almost invisible: pale pink and white hearts on white cards, which also faded out too early. Hearts are now deep reds with a faint dark edge, and they stay bright for most of their flight.
- A card's burst was measured while the card was still edge-on mid-flip, so its hearts covered the text. It now starts from the card's edges once the flip ends.
- After choosing an avatar near the bottom of the screen, the page can scroll, and the hearts stayed where the avatar had been. Bursts now move with the page.
- "Que química!" was crimson on pale pink at 4.49, just under 4.5. It's wine now, at 6.3.
- Capacitor's icon tool shrank the Android icon with a 16.7% inset and added 13 MB of extra start-up images, so the images were rendered straight from the SVGs instead, at the sizes the projects already had.

## Ready for testers

13 December 2026. Prepared so the client can test on their own phones, through Google Play internal testing or a registered APK on Android, and TestFlight on iOS. Nothing was uploaded, registered or bought, and no accounts were opened.

| Checked                                                        | Result                                                                                                                                                                                                                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Android app bundle, for Google Play                            | Built and signed with the app's own key. The signature verifies, and the certificate's SHA-256 fingerprint is the key's. Version 1.0 (build 1), app ID `com.multiplayergamefordating.app`, 6.2 MB, holding the same web app and start-up colour as the release APK. Not uploaded anywhere. |
| The iOS cloud build, `codemagic.yaml`                          | Valid YAML. Not run: it needs a Codemagic account, the Apple Developer Program and an App Store Connect key, which don't exist yet. So the iOS app still hasn't been built.                                                                                                                |
| Shared Xcode scheme, and the encryption answer in `Info.plist` | Well-formed XML, written by hand. Not yet read by Xcode.                                                                                                                                                                                                                                   |

## A livelier site

13 December 2026. The site keeps moving gently and answers the mouse, and big screens show the page larger: see [Always alive](design.md#always-alive) and [Big screens](design.md#big-screens). Only styles, decoration and the home page's layout changed. No routes, services, database files, migrations or tests were touched.

| Checked                                      | Result                                                                                                                                                                                                                           |
| -------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`, `npm test`, `npm run build` | Passed. All 60 tests pass, unchanged.                                                                                                                                                                                            |
| The whole journey                            | As before, against the simulated Supabase: no errors, and every screen finished arriving.                                                                                                                                        |
| Ten widths                                   | The logged-out pages from 320px to 1920px: no sideways scrolling, no errors. The ribbon runs edge to edge without causing any.                                                                                                   |
| Following the mouse                          | Moving the mouse right and then left, the home page's cards leaned each way, and a link card leaned towards the mouse over it. Checked in screenshots and in the cards' computed transforms.                                     |
| Big screens                                  | At 1440 and 1920 wide, the page is unchanged. At 2560 by 1305 it's drawn 1.2 times larger, at 3840 by 2000 1.85 times, and at 8478 by 7216 4.4 times, each showing the same layout as at 1920. No sideways scrolling, no errors. |
| Less motion                                  | With the browser asking for less motion and a mouse moving over the home page: no animation runs at all, nothing follows the mouse, the link cards stay flat and the ribbon's pause button is hidden.                            |

Found and fixed along the way: on phones, the ribbon's pause button covered the text of the card passing beneath it, so there it sits below the ribbon. The light that trails the mouse was too faint to notice at first, and was made a little stronger.

### Phones and narrow windows

The same day, the user found the home page poor on phones and in a 662px window, and saw no movement at all. Both were checked:

- **No movement:** the development computer has **Show animations in Windows** turned off, so Chrome asks every page for less motion, and the app rightly stood still. See [Animations turned off](design.md#animations-turned-off). The code was serving correctly.
- **Phones:** the cards came first and the main button was off the first screen: its top was at 767px, below a 740px-tall phone and behind the tab bar on an 844px one. The home page is now one centred column below 1024px, with the buttons first: "Criar conta" now starts at 365px on 360 by 740 and 390 by 844 phones, and 388px on a 412 by 915 one.
- **Narrow windows and tablets:** from 640px the page split into two cramped columns. It now stays one column until 1024px.

| Checked                                      | Result                                                                                                                       |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `npm run check`, `npm test`, `npm run build` | Passed. All 60 tests pass, unchanged.                                                                                        |
| Seven sizes, from 360 by 740 to 1280 by 720  | Looked at one by one. No sideways scrolling, no errors. At 1280 and wider the home page looks as before.                     |
| Ten widths, the whole journey, less motion   | As above: no sideways scrolling, no errors, every screen finished arriving, and nothing moves when less motion is asked for. |
| Login and registration                       | Checked at 360, 412, 662 and 768px. They already fitted, and weren't changed.                                                |

## Pages translated by the browser

13 December 2026. The user had Chrome translate the app into English and then saved their profile. The screen turned into "Something went wrong"; reloading showed the right page. The cause: Google Translate replaces the page's text with its own, and when a button then showed its spinner, React looked for text that was no longer there and failed ([React issue #11538](https://github.com/facebook/react/issues/11538)). Any screen could fail like this when it changed while translated, not just the profile.

Two changes: [src/lib/translators.ts](../src/lib/translators.ts), called once in [src/main.tsx](../src/main.tsx) before anything is drawn, lets the page carry on when text it expects has been moved; and buttons keep their label in a wrapper of their own, so the spinner appearing leaves it in place. Nothing else changed.

| Checked                                      | Result                                                                                                                                                                                                              |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The user's steps, before the change          | Against the simulated Supabase, with a script swapping the page's text the way Google Translate does: saving the profile showed "Algo deu errado" and the same browser error the user saw. Untranslated, it worked. |
| The same steps, after                        | Three runs: the profile saved and stayed on screen, no errors.                                                                                                                                                      |
| The whole journey, translated throughout     | Both players, from registration to the end of a game, with the text swapped again after every change: no errors, and the profile, room, card and game-over screens looked right.                                    |
| `npm run check`, `npm test`, `npm run build` | Passed. All 60 tests pass, unchanged. The untranslated journey and the ten widths also ran again: no errors, no sideways scrolling.                                                                                 |

Google Translate itself wasn't run: it doesn't work in the test browser, so a script did what it does to the page. The user can confirm it in their own Chrome.

## Not tested

- **Email.** No real email has been sent. Supabase refuses to, because its built-in email has reached [its limit](deployment.md#3-set-up-email). What happens after someone opens a link was tested with Supabase's real replies to expired links, and simulated ones for the rest.
- **Hosting.** The headers and addresses were tested on a local HTTPS server set up the same way. Netlify, Vercel, Cloudflare Pages and nginx weren't.
- **Real devices,** as above. The Android APKs are built, and the client's phone blocked the debug one; the iOS app hasn't been built. So nobody has seen the new icon on a real home screen, or how smoothly the effects run on a real phone.
- **Lots of players.** The most at once was three.
- **Screen readers.** Labels, focus and announcements were checked by script, but nobody listened to them.
- **The clean-up at 03:30.** The scheduler ran a copy of the job, but the real one hasn't come round yet.

[The production checklist](deployment.md#5-test-it) covers most of these.
