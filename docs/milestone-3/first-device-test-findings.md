# First device test of 1.0-test.4: findings, 23 December 2026

The owner installed the test.4 release APK and tried it before sending it to the client. Their questions are answered below; two were fixed in the code.

## 1. Invitation links can't be accepted on a second phone: fixed

**Cause.** The Android app has no website of its own, because `VITE_PUBLIC_APP_URL` is empty. Its links therefore use its own scheme: `com.multiplayergamefordating.app://app/invite#…` for a room, `…/couple/invite#…` for Modo Casal. WhatsApp and other chats don't make such a link tappable, and a browser won't open it. The app also had nowhere to paste one. So a link sent to the other phone couldn't be accepted there.

**Fix, uncommitted.** A **"Recebeu um link?"** box: in Amigos for a room, and in Modo Casal as "Recebeu um link do seu par?". Each accepts:

- the link in any of its forms: the app's own, or a web address such as `http://localhost:4180/invite#…`;
- the whole shared message;
- the token alone.

It opens the invitation's own page, which takes the token out of the address at once, as opening a link does. Only the page and the token are used; the address in a pasted link is never followed.

When the app shares a link, the message now also says where the other person pastes it: "No outro celular: abra o app, vá em Amigos…". This hint is added only where links can't open the app by themselves.

| File                                                                       | Change                                        |
| -------------------------------------------------------------------------- | --------------------------------------------- |
| `src/lib/pastedInvitation.ts`                                              | New: reads a pasted link, message or token    |
| `src/components/games/PasteInvitationLink.tsx`                             | New: the box                                  |
| `src/pages/FriendsPage.tsx`, `src/components/couples/CoupleOnboarding.tsx` | Show the box                                  |
| `src/components/games/ShareLink.tsx`, `src/lib/platform.ts`                | The "where to paste it" hint, in the app only |
| `src/i18n/locales/{en,pt-BR,es}/games.ts`, `couples.ts`                    | Its texts, in the three languages             |
| `tests/pastedInvitation.test.ts`                                           | New: 4 tests                                  |

**Checked:**

- **Static checks:** type checking, lint and formatting pass.
- **Unit tests:** 525 pass, including the 4 new ones.
- **End to end on the local backend** (`journey-g.mjs`, 12 of 12 checks):
  - a room link, pasted as the Android app shares it (the message with the app's own link), opens the invitation;
  - the token leaves the address, accepting opens the room, and the two become friends;
  - a Modo Casal link, pasted alone, opens the partner invitation and links the couple;
  - text with no invitation in it is refused, with a message.
- **In the test.5 APKs**, built with the owner's go-ahead on 23 December: `C:\Users\root\Documents\multifulgame-test-build-1.0-test.5` (README there). The test.4 APKs don't have the fix. The web app inside test.5 is identical, file for file, to the preview at `http://localhost:4180` (`C:\Users\root\Documents\multifulgame-test-ops\preview-web`), which points at the test project.
- **Not yet checked on the test project or on a phone.** Nothing on the server changed for this fix.

## 2. Discover doesn't open for a new account: by design, needs a test age check

Discover opens only for a verified adult. The app has no real age-verification provider yet, so a new account sees "Só para adultos verificados … Isso ainda não está disponível no app." On the test project, the developer gives a made-up check to accounts with an `@example.com` address. The test.5 guide explains this in step 9 and in a new section, "Como funciona a verificação de idade nos testes":

- a basic check opens Discover;
- a strong check, for 24 hours, plus the area's rules accepted in the app, opens the 18+ area and levels 3 and 4 of Verdade ou Desafio.

- **The owner's new account:** it uses an `@example.com` address and has no age check, which is why Discover stays closed for it. It is the only account made since the test.4 run, and the project still has no account with any other kind of address.
- **Done, with the owner's approval:** that account, `tutra`, got a made-up **strong** check on the test project on 23 December at 15:26 UTC (`multifulgame-test-ops/sql/strong-check-tutra-2026-12-23.sql`, through the guard; exactly one row added). The script refuses unless:
  - the project has no account outside `@example.com`;
  - exactly one `@example.com` account is called `tutra`.

  The effects, read back with `sql/tutra-area-state.sql`:
  - **Discover is open** for it, and stays open, because the check has no end date.
  - **The 18+ area** opens once the owner accepts its rules in the app (Matches > Área 18+). It counts a strong check for 24 hours, so it stays open until about 24 December, 15:26 UTC.

- **The four ready accounts:** they have already liked or skipped each other, and a skip lasts 30 days, so their Discover is empty. That is expected too.

## 3. "A few gestures": as built, to be confirmed with the client

The client asked to replace the friendly gestures with more provocative interactions. The eight friendly ones (wave, fist bump, thumbs up…) can't be sent any more. There are **10 flirting gestures**:

- trocar olhares;
- piscadinha;
- beijo;
- sorriso provocante;
- elogio;
- demonstrar interesse;
- indireta;
- desafio;
- curiosidade;
- surpresa.

They appear after a flirt invitation is accepted. Each is an icon with a short message that the other player reads in their own language. When one arrives, its icon plays a 0.9-second entrance, which phones with animations turned off don't show.

They are deliberately suggestive but not explicit, and quiet, because the same client asked for a mature look without animated hearts, and for content that store rules allow. Bolder or more animated gestures would be a design change: what the client means by "more provocative" should be confirmed first. Nothing was changed.

## 4. Why the Kama Sutra content isn't complete

The owner asked why only the framework is done. Requirement 13 is **partially implemented, pending the client's confirmation**, for these reasons, all recorded since the assessment of 17 December ([client-feedback-assessment.md](client-feedback-assessment.md#item-4-a-kama-sutra-couples-mode), [couples-mode.md](couples-mode.md#app-stores-and-the-law)):

- **The client hasn't said what it should be.** Question 9 of the assessment is still open: text, illustrations, or both? Who provides the art? Is it needed in the iPhone app?
- **App stores.**
  - Apple's guideline 4.3(b) names "Kama Sutra" apps as low-value.
  - Illustrated sexual positions are overtly sexual material, which guideline 1.1.4 doesn't allow; Google Play also restricts sexual content.
  - Content like that would put the whole app's approval at risk, not just this mode.
- **Brazilian law (LGPD).** Information about a person's sex life is sensitive data, and needs the lawyer's view on what's kept and for how long.
- **Age verification.** Intimate content needs a real age-verification service, which isn't chosen yet. The test checks are made by hand.
- **Illustrations need original art.** It would have to be commissioned, since nothing may be copied from other apps or sites, and the developer can't produce it.

**What is built, and works on the test project:**

- the framework: consent from both partners, private levels and themes, synchronised sessions and history;
- 48 original activities, none explicit: 36 in the essentials pack and 12 in an intimate pack;
- the intimate pack is off, and left out of the Android and iOS builds.

**What could be done next, once the client decides:**

- More original, text-only, non-explicit activities for the intimate pack, in the three languages. Each needs a new migration, applied with approval.
- The pack would stay off in the store builds, and open only to verified adults, on the web or the test project.
- An illustrated positions guide isn't something this project can ship in the stores.

## 5. Some text didn't change with the language: Chrome's Translate, now handled

**The app itself follows a language change everywhere.** `language-switch.mjs`, in the local backend's journeys, opens 30 screens with real data: a match, a conversation, flirting, quizzes, a game of Verdade ou Desafio, Modo Casal and Discover. On each, it changes the language from the menu, in turns en → pt-BR → es → en, then compares the screen with a fresh load in the new language. This counts visible text, the tab's title, labels for screen readers, placeholders and image descriptions. All 30 screens passed: nothing was left in the old language. The scan was paced like a person; a first, faster run reached the app's limit of 60 reads a minute, and is not counted.

**The cause, under a translator.** The owner reads the app through Chrome's Google Translate. A translator replaces each piece of text with its own copy. When the app's language changes, React writes the new text into its own pieces, which are no longer on the page, so some of the translator's copies of the old text stay.

This was reproduced with an emulated translator: after a change from Portuguese to English, the Profile screen kept "Você não aparece na descoberta.".

**Fix, uncommitted.** When the language changes while the page is being translated (Chrome and Edge mark it with a `translated-ltr` or `translated-rtl` class), the app now draws everything on screen afresh. The data already loaded stays; only what's drawn is replaced. Without a translator nothing changes, since every text already changes in place. It's in the test.5 APKs and the 4180 preview. It matters only in a browser: the Android app has no page translator.

| File                                   | Change               |
| -------------------------------------- | -------------------- |
| `src/hooks/useRedrawWhenTranslated.ts` | New                  |
| `src/lib/translators.ts`               | `pageIsTranslated()` |
| `src/layouts/AppLayout.tsx`            | Uses them            |

**Checked after the fix:**

- **Emulated translator:** six screens (Play, Profile, Friends, Entre Nós, Verdade ou Desafio and Modo Casal) left nothing in the old language.
- **Automated tests:** 525 unit tests and 12 browser tests pass; type checking, lint and formatting pass.

**Still in the old language, by design:**

- **A message already on screen**, such as "Convite cancelado", stays in the language it appeared in until it closes.
- **Android's own windows**, such as the camera permission, follow the phone's language, not the app's.

A saved language beats the phone's: changing the phone's language doesn't change an account that has saved one. Ana's is English and Carla's Portuguese; Ben's and Davi's follow the phone.

## 6. The camera wasn't in the debug app: as built, now in the client's package

The owner installed the test.5 **debug** APK and found no camera. That is by design. The release and debug apps are the store build, with no photos or camera. Only the separate **CAMERA TEST** app (`com.multiplayergamefordating.app.cameratest`, never for a store) has them, and until now it was meant for a supervised session only.

The client wants to see the function, so at the owner's request its APK was added to the client folder, `multifulgame-client-delivery-1.0-test.5`. The guide, the summary and "Em desenvolvimento" were updated to match, and the checksums and the credential scan were run again: nothing found.

What photos need on the test project:

- the `view_once_photos` and `private_camera` switches on. **Turned on, and left on, at the owner's request**: see below;
- both players in the CAMERA TEST app;
- both players verified adults. A basic check is enough, and the four accounts' checks have no end date;
- both players agreeing to photos in that Verdade ou Desafio game.

### Photos turned on on the test project, and tested there

The owner asked for the function to be on all the time ("I want for this function to turn on always"). On the test project only, on 23 December 2026:

1. **State before, read-only** (`multifulgame-test-ops/sql/photos-state.sql`, `out/photos-state-before.txt`):
   - both switches off;
   - no photo ever sent;
   - the `delete-old-photos` clean-up job active, every 5 minutes;
   - the intimate pack off;
   - 113 accounts, all made-up `@example.com` ones;
   - 42 migrations.
2. **Backup:** `multifulgame-backups\test-2026-12-23-before-photos-on`.
3. **The change**, at 16:21 UTC, through the guard: `sql/enable-photo-switches-2026-12-23.sql` turned on `view_once_photos` and `private_camera` and nothing else. It refuses, and undoes everything, if:
   - the project has any account outside `@example.com`;
   - any other switch would differ;
   - the intimate pack is on.

   To turn them off again: the same update, with `enabled = false`.

4. **The test**, `journeys/journey-8.mjs`. It ran the CAMERA TEST web build, the same files as inside the test.5 CAMERA TEST APK, in headless Chrome with Chrome's made-up camera (a test pattern), between Ana_Teste and Carla_Prueba. **21 of 21 checks passed:**
   - the camera check in Profile;
   - the notice and agreement on both sides;
   - the photo on the wheel, and the wheel landing on it;
   - the sender asked for a photo, and the other told one is coming, live;
   - the app's camera turning on, the preview, and sending;
   - the stored picture: 1280 × 1280, 17 KB, a JPEG without Exif;
   - the camera off after sending;
   - the sender unable to open it;
   - "sent a photo" reaching the other live;
   - opening it once, with the "only time" warning;
   - a second opening giving no picture;
   - leaving the game, with nothing left open.

   "Switch camera" wasn't tried on the test project. It was tested locally in Step 5.

Not tested on a phone. The first run stopped early, because Carla_Prueba's saved language is now English, not the Portuguese the guide said: it was changed after the morning's check, probably during the owner's own testing. It left an invitation, which the second run cancelled. The guide now says Carla's account opens in English, and step 1 has the client choose Portuguese for Carla.
