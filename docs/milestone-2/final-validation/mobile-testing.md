# Mobile testing

Milestone 2, final validation. Written on 15 December 2026, for the client and whoever tests on phones.

**No physical device was used**, and no emulator. Android's emulator needs a hypervisor that this computer, itself a virtual machine, doesn't have, and iOS's Simulator needs a Mac. Everything on this page was done in **desktop Chrome, sized as phones, tablets and laptops**, driven by Playwright, with made-up players. It shows how the layouts and the app's behaviour hold up at those sizes. It doesn't show how real phones behave: touch, the on-screen keyboard, the notch, the network, the app going to the background. Those are in [the manual checklist](final-manual-testing-checklist.md#on-a-real-android-phone).

## Every screen, at five widths, in three languages

Every main screen of the final build was checked three times, once per language:

- by Ana in Portuguese;
- by Ben in English;
- by Eva in Spanish.

Each was checked at **320 × 640** (a small phone), **375 × 812** (a common phone), **662 × 900** (a narrow window), **768 × 1024** (a tablet) and **1280 × 800** (a laptop). At each size, three checks:

- **nothing wider than the screen:** the page's width never exceeds the window's;
- **a main heading:** each screen has one, for screen readers and for structure;
- **no untranslated text:** no message key showing instead of words, in any language.

The screens checked:

- logged out: log in, register, forgotten password;
- logged in:
  - discover;
  - matches, and a match's page with its game history;
  - the conversation and gestures;
  - play, and Tic-tac-toe against the computer;
  - friends, invitations, profile;
  - the companion;
  - the 18+ area and an experience;
  - a card room and a Tic-tac-toe room.

**Result: 235 screen views (47 screens × 5 widths), none with a problem, and no error on any page.** The app was the final build, against the project's own migrations in memory. Discovery, the area and the companion were switched on for the check, with test replies.

A selection, as screenshots: Portuguese at 320 pixels, Spanish at 662, English at 1280. All 47 are in [`screenshots/`](screenshots/).

| Portuguese, 320 px                                         | Spanish, 662 px                                                | English, 1280 px                                                |
| ---------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Log in](screenshots/login-pt-BR-320.jpg)                 | ![Log in](screenshots/login-es-662.jpg)                        | ![Log in](screenshots/login-en-1280.jpg)                        |
| ![Discover](screenshots/discover-pt-BR-320.jpg)            | ![Discover](screenshots/discover-es-662.jpg)                   | ![Discover](screenshots/discover-en-1280.jpg)                   |
| ![A match](screenshots/match-pt-BR-320.jpg)                | ![A match](screenshots/match-es-662.jpg)                       | ![A match](screenshots/match-en-1280.jpg)                       |
| ![Tic-tac-toe](screenshots/play-tic-tac-toe-pt-BR-320.jpg) | ![A Tic-tac-toe room](screenshots/room-tic-tac-toe-es-662.jpg) | ![A Tic-tac-toe room](screenshots/room-tic-tac-toe-en-1280.jpg) |
| ![The companion](screenshots/companion-pt-BR-320.jpg)      | ![The companion](screenshots/companion-es-662.jpg)             | ![The companion](screenshots/companion-en-1280.jpg)             |
| ![The 18+ area](screenshots/area-pt-BR-320.jpg)            | ![The 18+ area](screenshots/area-es-662.jpg)                   | ![The 18+ area](screenshots/area-en-1280.jpg)                   |
| ![An experience](screenshots/experience-pt-BR-320.jpg)     | ![A card room](screenshots/room-cards-es-662.jpg)              | ![An experience](screenshots/experience-en-1280.jpg)            |

The ruby look holds at every size: the gradient background, the white cards, the gold accents. On phones the tab bar sits at the bottom; on wider screens it moves into the header.

## Journeys at mobile sizes

The browser suites play whole journeys at phone, tablet and laptop sizes:

| Where                                  | What, at which sizes                                                                                                                                                                                                                                                                                                                                                                                                                     |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| This computer, final build             | **Step 7** (38 checks): game history at phone, tablet and desktop size, and at 320 pixels; an experience ending live on a phone in Spanish; an account deleted on another device. Steps 4 to 6's suites (290 checks), including their phone and 662-pixel layouts and keyboard-only use.                                                                                                                                                 |
| The test project, through Supabase     | Gil on a phone in Portuguese, Hanae on a laptop in English, Iker on a tablet in Spanish:<br>• one player on a phone and a laptop at once;<br>• the other going offline and coming back;<br>• reloads;<br>• the job ending an experience while both screens are open;<br>• an account deleted on the phone, so the laptop logs out.<br>24 checks passed ([test-project validation](../step-7/test-project-validation.md#in-the-browser)). |
| The final journey, on the test project | Rosa on a phone in Portuguese, then on a tablet as well; Teo on a desktop in Spanish, then at a tablet's size. Registration to account deletion, through every part of Milestone 2, with a phone going offline, reloads and two devices at once: 64 checks passed ([the journey](complete-testing-report.md#the-journey)).                                                                                                               |

**Network loss** was simulated by taking a browser offline, then back online. Messages sent while it was offline arrived when it came back, without a reload, and were stored once.

**Coming back to the front** was simulated with the page's visibility events. On a phone, the apps also listen to Capacitor's resume event, which only a real app sends.

## The Android apps

Built from the final web build on 15 December 2026 and signed ([Android build](android-build.md)). They weren't installed anywhere. The web app inside them is the one tested above.

## What a real device still has to show

All of these are in [the manual checklist](final-manual-testing-checklist.md):

- touch: dragging cards, tapping small targets, scrolling;
- the on-screen keyboard over the message box;
- notches and home bars;
- airplane mode during a game, a conversation and an experience;
- the app in the background, then back;
- email links opening the app;
- the Back button;
- TalkBack and VoiceOver;
- two phones together.
