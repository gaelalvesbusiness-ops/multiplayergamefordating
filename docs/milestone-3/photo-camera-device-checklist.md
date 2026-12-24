# View-once photos and the private camera: verification and the supervised phone test

24 December 2026. Written for Phase 6 of the activation brief; updated the same day for the final preparation for controlled Android client testing. **On the test project, `view_once_photos` and `private_camera` were turned off at 13:27:04 UTC with the owner's approval** (they had been on since 23 December, 16:21 UTC). `card_game_photos` has been off since migration 48 (11:04:15 UTC). The three stay off until the supervised phone test below. None of the photo code was removed: the test.8 app still has it all.

This page has what was checked on this computer, the procedure for a **supervised** test on two Android phones (turning the three switches on for it and off after it), and the answer to whether that test can be limited to chosen test accounts.

**No phone has been used.** Every camera result below comes from Chrome on this computer, with Chrome's simulated camera.

## Contents

- [The state on the test project](#the-state-on-the-test-project)
- [What is in the test.8 app](#what-is-in-the-test8-app)
- [Code inspection](#code-inspection)
- [Local tests](#local-tests)
- [With the photos off: checked on the test project](#with-the-photos-off-checked-on-the-test-project)
- [The supervised phone test](#the-supervised-phone-test)
- [Limiting the test to chosen accounts](#limiting-the-test-to-chosen-accounts)

## The state on the test project

Read-only, after the change (13:32 UTC; `sql/photos-state.sql` and `sql/personalized-questions-state.sql` in the operations folder, the second at 13:36 UTC):

- Switches: `view_once_photos` **off** (13:27:04), `private_camera` **off** (13:27:04), `card_game_photos` **off** (11:04:15). 10 on in all: `adult_area`, `ai_companion`, `couple_activities`, `couples_mode`, `discovery`, `game_responses`, `quiz`, `seduction_cards`, `tic_tac_toe`, `truth_or_dare`. Off: `ai_provider`, `card_game_photos`, `personalized_quiz_questions`, `private_camera`, `view_once_photos`.
- Every one of the 116 accounts is `@example.com`.
- **No picture is stored** (`private.view_once_photo_images`: 0). 1 photo record (opened, 23 December) and 2 agreements are left from the tests of 23 December. The clean-up job ran at 13:30:00 UTC and succeeded.
- Settings (unchanged): at most 2,048 px and 1 MiB a picture; 20 photos a day per sender; an unopened photo goes after 24 hours; after opening, the picture is kept 10 minutes so it can be reported, then deleted; records 30 days. The clean-up job `delete-old-photos` runs every 5 minutes, active.
- The intimate pack is off.

**Who would get photos if the switches were on:** any two players who are verified adults, have both agreed for that game, and can play together. "Verified adult" is the **basic** check (`private.is_verified_adult`), not the 18+ area's check. On the test project, **96 of the 116 accounts** have a basic check in force (read at about 13:40 UTC), including Ana_Teste, Ben_Test, Carla_Prueba, Davi_Basico and tutra. Photo prompts come up only at levels 1 and 2, and ask for ordinary pictures (the view, an object, a funny face).

## What is in the test.8 app

- The test.8 APKs (release and debug) are built in vite's `native-test` mode: **they include view-once photos in both games, the private camera and the camera check** ("Teste da câmera (versão de teste)" under Perfil). The web files extracted from the signed release APK contain `PhotoCapture`, the camera and the camera check. **A separate camera app (CAMERA TEST) is no longer needed.**
- What the app shows follows the switches, read at each page load (`get_feature_availability`). With the switches off it shows no photo agreement, no photo segment and no "Foto opcional"; turning them on shows them again. **No new APK is needed either way.**
- The camera check under Perfil is compiled into the test app and doesn't follow the switches: it stays in the list with the photos off. It only shows the phone's camera on the phone itself; nothing is sent or saved. Hiding it would need a source change and another APK, so it was kept, and the client's guide says it's for the supervised test.
- The test apps ask for **the camera permission**. A camera isn't required to install them; Android asks the person before the camera first turns on.
- **The Google Play build leaves all of this out** and never asks for the camera (`tests/nativeBuild.test.ts`: the store build replaces the photos with `leftOut.tsx`; its manifest has no camera). So the photos are in the test apps only.

## Code inspection

| Requirement             | How the code does it                                                                                                                                                                                                                                                                                   | Where                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| Consent                 | The photo segment is on a game's wheel only while both players have agreed, for that game, to the notice in force. Either can withdraw at any time, switch or not: waiting photos go both ways and a photo turn on screen is skipped                                                                   | `add_view_once_photos.sql` (header, line 417 on); `tests/viewOncePhotos.test.ts` |
| Opens once              | Opening returns the picture in the same transaction that marks it opened, so a second request, from any device, gets nothing; a dropped connection still counts. The answer carries `Cache-Control: no-store`                                                                                          | `add_view_once_photos.sql`; `harden_view_once_photos.sql`                        |
| The viewer              | Closes for good when the player leaves the app or tab; the picture isn't draggable; the screen says a screenshot can't be prevented                                                                                                                                                                    | `src/components/viewOncePhotos/PhotoViewer.tsx`                                  |
| Camera permission       | `getUserMedia` (video only, no sound). Refused gives "denied", none or busy gives "unavailable", another app taking it gives "lost": each with its message, no crash                                                                                                                                   | `src/components/viewOncePhotos/PrivateCamera.tsx` lines 61–99                    |
| The camera stops        | Every track is stopped when the camera closes, after a photo is taken, and when the player leaves: the tab hidden, the page closed, or the Android app going into the background (`useOnLeave`: `visibilitychange`, `pagehide`, the app's pause event). Coming back doesn't turn it on again by itself | `PrivateCamera.tsx` lines 22–27, 95–103, 114–116; `src/hooks/useOnLeave.ts`      |
| Not in the gallery      | The photo is drawn from the video into memory and never written to a file. Choosing a picture opens the picker **without** `capture`, which would have the phone's camera app write a file                                                                                                             | `src/lib/photoImage.ts`; `PhotoCapture.tsx` lines 95–107                         |
| Metadata removed        | The picture is redrawn as a new JPEG (at most 1,280 px), which leaves out where and when it was taken and the camera; `stripJpeg` removes anything the browser's encoder adds. The database refuses any JPEG with Exif, XMP, IPTC, a comment or another extra segment (`private.inspect_photo`)        | `src/lib/photoImage.ts`; `src/lib/jpeg.ts`; `add_view_once_photos.sql`           |
| Reporting and deletion  | The receiver can report a photo, opened or not; it's kept for moderators until the report is reviewed, then deleted; the sender isn't told. Declined, taken back, expired, blocked or a game ending early: the picture goes at once. A deleted account takes its photos                                | `tests/viewOncePhotos.test.ts`                                                   |
| Switched off            | With `view_once_photos` off, agreeing, sending and opening are refused (`photos_unavailable`) and the wheel has no photo segment; declining, taking back, withdrawing and reporting still work; the clean-up removes waiting photos (`not_allowed`) and keeps reported ones                            | `require_photo_player`, `photos_allowed`; `tests/photosSwitchedOff.test.ts`      |
| Card photos unavailable | Nothing about photos is shown in Cartas da Sedução unless `seduction_cards`, `view_once_photos` and `card_game_photos` are all on; the card camera also needs `private_camera`                                                                                                                         | `add_card_game_photos_switch.sql`; `tests/seductionCardPhotos.test.ts`           |
| Stored where            | In the database (`private.view_once_photo_images`), not in Storage, so nothing else can serve them. A deleted picture may stay in the database's backups as long as they're kept                                                                                                                       | `add_view_once_photos.sql` (header)                                              |

## Local tests

Run on this computer on 24 December:

- **Database tests** (PGlite): `viewOncePhotos` 18, `seductionCardPhotos` 10, `jpeg` 4, all passing; with `personalizedQuizQuestions` and `gameResponses`, 75 of 75 in the same run. New today, `photosSwitchedOff` (3 tests, passing): with both switches off, the feature list says photos and camera are unavailable, agreeing, sending and opening are refused with `photos_unavailable`, and no spin lands on the photo segment; declining, taking back, withdrawing and reporting still work, and a report keeps its picture; the clean-up removes a waiting photo and keeps the reported picture.
- **Journey E** on the local backend (two browsers, PostgreSQL 17 with all 48 migrations, Chrome's simulated camera): **40 of 40** at 12:55 UTC. It covers the two agreements (after the notice is ticked), the photo on the wheel, the camera turning on, switching cameras, the preview, cancelling (nothing sent, the camera off), sending, the picture made smaller and stored as a JPEG with no metadata segments, the sender unable to open it, two openings at once showing it once, the report window, a report keeping the picture, declining, expiry, a lapsed age check refusing the opening, withdrawing, and blocking. The camera turning off when the app goes into the background is in the code (above) but was not exercised by this journey.
- The two prepared SQL files for the supervised test (below) were tried on a local copy of the 48 migrations: the three switches on and nothing else, a second run refused ("a photo switch is already on"), then all three off and nothing else.

What a computer can't show: the Android permission dialog, the camera light, the phone's gallery and Google Photos, the app going into the background, and a real camera's pictures.

## With the photos off: checked on the test project

After the switches were turned off, with the test.8 release APK's web files in Chrome (journeys in the operations folder):

- **Journey 14, 22 of 22.** The feature list for Ana, Ben, Carla and Davi: photos, camera, card photos and Minha curiosidade unavailable; cards, answers, Verdade ou Desafio, the quiz and Modo Casal available. Ben (Portuguese) and Carla (English) played Verdade ou Desafio at level 2: no photo agreement on screen, agreeing through the API refused (`photos_unavailable`), the wheel's segments without the photo one, 8 real spins and none on a photo, sending a photo through the API refused, withdrawing allowed. 2 written answers delivered live by Realtime (248 and 230 ms), none missed. The camera check is still listed under Perfil (as expected, above). The game was closed.
- **Journey 11 again, 60 of 60.** Cartas da Sedução with written answers (Ben in English, Davi in Spanish): 9 live deliveries by Realtime, none missed, no "Foto opcional".
- After both, read-only: 0 pictures stored, the records as before.

## The supervised phone test

For the owner, or someone the owner chooses, with the client, on **two Android phones** with test.8 (the TEST app, teal icon). The client's own form is [two-phone-checklist-pt-BR.md](two-phone-checklist-pt-BR.md); this procedure replaces its section 3 (which, while the photos are off, only checks that they don't appear) for the session.

### Who and which accounts

- Two made-up accounts chosen for the session and signed in only on the two phones of the test, for example Ana_Teste and Ben_Test (both have a basic check in force). If the owner prefers accounts used only for this, two new `@example.com` accounts can be made and given a basic check through the TEST site's own test check, with approval at the time; their passwords are given in the session, never in a file sent to the client.
- **The switches are global** (see [the next section](#limiting-the-test-to-chosen-accounts)): while they're on, any two of the 96 accounts with a basic check can use photos if both agree in the same game. So the session is short, the client's other testers are told not to play during it, and the switches go off as soon as it ends.

### Images

Only ordinary, non-sensitive pictures: a wall, a cup, a plant, a sheet of paper. **No faces, no people, no documents, nothing with a location or a name.** The same rule for any picture chosen from the gallery.

### Turning the switches on, and off at the end

All three are turned on together and off together, through the guard (it refuses the live project and logs every write), each only with the owner's approval at the time:

1. **Before:** `node guard.mjs ro -f sql/photos-state.sql`: no picture stored, the three switches off, the other switches as in [the state](#the-state-on-the-test-project). Note the time.
2. **On:** `node guard.mjs write -f sql/PREPARED-enable-supervised-photo-test.sql enable-supervised-photo-test`. It refuses to run if any account isn't `@example.com`, if a photo switch is missing or already on, or if `truth_or_dare` or `seduction_cards` is off; it turns on `view_once_photos`, `private_camera` and `card_game_photos`, then checks that the switches on are exactly those before plus these three, and that `ai_provider` is off.
3. **Read again:** the three on with the new time, the rest unchanged. The phones reload the app (close it and open it again).
4. **The tests below.**
5. **Off:** `node guard.mjs write -f sql/PREPARED-disable-supervised-photo-test.sql disable-supervised-photo-test`. It turns off the three and checks that no other switch changed. Run it at the end, **or at once if anything goes wrong**. Nothing is deleted by the SQL: waiting photos are removed by the clean-up within five minutes, and a reported picture is kept until its report is reviewed.
6. **After (read-only):** as in [After the test](#after-the-test).

Both files are in the operations folder, prepared on 24 December and **not run**.

### Two-player tests: Verdade ou Desafio and the camera

| #   | What                     | Step                                                                                                  | Expected                                                                                                 | Pass/Fail |
| --- | ------------------------ | ----------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------- |
| 1   | Camera permission        | Phone A: Perfil > Teste da câmera                                                                     | Android asks whether the app may use the camera                                                          |           |
| 2   | Permission refused       | Deny                                                                                                  | "O app não recebeu permissão para usar a câmera…", with the choice of a picture instead; nothing freezes |           |
| 3   | Permission given         | Allow it in Android's settings, return                                                                | The camera turns on in the app, with "Câmera ligada"; the phone shows its camera indicator               |           |
| 4   | Both cameras             | "Trocar de câmera"                                                                                    | The picture changes                                                                                      |           |
| 5   | Background               | Press Home with the camera on                                                                         | The camera indicator goes off within a second or two                                                     |           |
| 6   | Coming back              | Return to the app                                                                                     | The camera stays off until tapped                                                                        |           |
| 7   | Screen locked            | Lock the screen with the camera on, unlock                                                            | Off, as above                                                                                            |           |
| 8   | Consent                  | A and B start Verdade ou Desafio (level 1 or 2). A ticks the notice and taps "Concordar com as fotos" | B sees "Ana_Teste concordou com as fotos"; no photo segment yet                                          |           |
| 9   | Consent of both          | B agrees too                                                                                          | Both see "As fotos estão na roleta deste jogo."                                                          |           |
| 10  | Capture                  | Spin until the photo segment; A taps "Abrir a câmera" and "Tirar a foto" (an object)                  | The preview: "É assim que Ben_Test vai ver a foto, uma vez só."                                          |           |
| 11  | Preview and retaking     | "Tirar outra"                                                                                         | The camera again; a new preview                                                                          |           |
| 12  | Cancelling               | "Cancelar"                                                                                            | Nothing sent; the camera off (indicator off); B sees no photo                                            |           |
| 13  | Sending                  | Spin to a photo again; take a picture; "Mandar a foto"                                                | B is told a photo is waiting, with no preview                                                            |           |
| 14  | Single viewing           | B: "Ver a foto, uma vez"; closes it; tries again                                                      | It opens once; then "Aberta", and it can't be opened again                                               |           |
| 15  | Leaving the viewer       | A sends one more; B opens it and presses Home while it's open                                         | It closes for good                                                                                       |           |
| 16  | Gallery protection       | Both phones: Gallery, Google Photos, Files > Downloads                                                | **No** picture from the app                                                                              |           |
| 17  | A picture from the phone | A taps "Escolher uma foto" and picks a non-sensitive picture                                          | It's sent the same way; (supervisor) nothing new in the gallery                                          |           |
| 18  | Declining                | A sends one more; B taps "Recusar"                                                                    | "Recusada" for both; the picture is gone                                                                 |           |
| 19  | Taking back              | A sends one more and, before B opens it, taps "Apagar a foto"                                         | "Apagada" for both                                                                                       |           |
| 20  | Reporting                | A sends one more; B taps "Denunciar a foto"                                                           | "Você denunciou esta foto…"; A isn't told; (supervisor) a report with context `photo`, the picture kept  |           |
| 21  | Withdrawing              | B taps "Não quero mais fotos"                                                                         | Waiting photos go; the photo segment leaves the wheel                                                    |           |
| 22  | Screenshot               | A screenshot on B while a photo is open                                                               | **Expected to work**: the app can't prevent it and says so. Note it, don't treat it as a failure         |           |
| 23  | No connection            | Airplane mode on B while opening a photo                                                              | It counts as opened; it can't be opened again                                                            |           |

### Two-player tests: card photos (Cartas da Sedução)

| #   | What         | Step                                                                                   | Expected                                                                       | Pass/Fail |
| --- | ------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | --------- |
| 24  | Consent      | A and B start Cartas da Sedução; both agree to the photos                              | "As fotos estão ligadas neste jogo."                                           |           |
| 25  | The offer    | Play until a card with "Foto opcional" (8 cards in the deck have one)                  | "Mandar uma foto" and "Agora não"; the card counts the same with or without it |           |
| 26  | Not now      | "Agora não"                                                                            | The round goes on; nothing sent                                                |           |
| 27  | Camera, send | On the next such card: "Mandar uma foto", take a picture of an object, "Mandar a foto" | "Foto enviada. A rodada continua."; B opens it once, as in 14                  |           |
| 28  | Report       | B reports it                                                                           | As in 20                                                                       |           |
| 29  | Points       | Finish the game                                                                        | Photos gave no points                                                          |           |

### Other features still work

| #   | Step                                                                    | Expected                                                 | Pass/Fail |
| --- | ----------------------------------------------------------------------- | -------------------------------------------------------- | --------- |
| 30  | With photos on, a written answer in Verdade ou Desafio and in the cards | Delivered live, as before                                |           |
| 31  | After the switches are off again: reopen the app on both phones         | No photo agreement, no photo segment, no "Foto opcional" |           |

### After the test

Read-only, by the supervisor: the pictures of the opened, declined and taken-back photos are gone; only the reported ones are kept; after the 10-minute window no other picture remains; 0 HTTP 429. Then close the test reports as reviewed, so the clean-up deletes their pictures (with approval, as a write through the guard). Write down the time the switches went on and off, the phones (model, Android version), and the result of each row.

## Limiting the test to chosen accounts

**Update, 24 December 2026, later the same day: built as migration 49, on this computer only.** [Designated testers](designated-testers.md) do what the recommendation below proposed, and more:

- the three photo switches and `personalized_quiz_questions` can take testers;
- each grant can expire and can be revoked at once;
- both players of a game must qualify;
- the clean-up removes a waiting photo between players who no longer both qualify;
- test.8 works with it with no new APK: the signed test.8 APK's own web files passed journeys E (40 of 40), H (55 of 55) and T (31 of 31) on the local backend with the final migration 49 and the switches off for everyone (E and H run again on the final version at 15:41 and 15:43 UTC).

**It isn't on the test project.** Applying it and granting are separate approvals. Until then, the supervised session below, with the switches on for everyone during it, remains the way to test photos on the test project. With migration 49 there, the session would use `PREPARED-designated-testers-on.sql` and `PREPARED-designated-testers-off.sql` instead of the switch files, and the other testers wouldn't need to stay away.

What follows was written before migration 49, and is kept as it was.

**Can the photos be turned on only for chosen test accounts, without a new migration? No.**

- The switches are one global true or false each, in `private.feature_switches (name, enabled, updated_at)`, read by `private.feature_is_on(feature)`, which takes no player. Nothing in the 48 migrations lists accounts per feature.
- Eight functions read the photo switches directly, in their current versions: `get_feature_availability`, `private.require_photo_player`, `private.photos_allowed` and `get_truth_or_dare_photo_consent` (Verdade ou Desafio), and `private.card_game_photos_on`, `private.card_photos_allowed`, `private.card_game_photos_for` and `private.require_card_photo_player` (the cards). Everything else (the wheel, sending, opening, the clean-up) goes through them.
- Other ways that exist today would do harm: taking away the basic checks of the other accounts changes their age records and takes other features from them; restricting accounts blocks them from everything; changing the functions directly on the test project, outside a migration, would break the rule that every database change is a new migration. None of them is recommended.

**Recommendation for now (no migration):** a short supervised session, with the three switches on only during it, both changes through the guard and logged, two chosen accounts on the two test phones, the other testers told not to play during it, and the switches off at once at the end. What limits the risk meanwhile, beyond the time: a photo needs **both** players to agree in that game, so nobody receives one without agreeing; the 96 accounts with a basic check are all made-up `@example.com` accounts; the client's guide says not to test photos outside the session.

**If the photos need to stay on for chosen testers for longer** (a later decision, with approval): one new migration, not written or applied now:

1. A table `private.feature_testers (feature text, player_id uuid, added_at timestamptz)`, for the three photo switches only, written by the operations scripts, never by the app.
2. A function `private.feature_is_on_for(feature, player)`: the switch is on, **or** the player is listed for it.
3. The eight functions above use it, with **both** players of a game listed (or the switch on) before anything about photos is allowed; `get_feature_availability` with the player asking.
4. Tests: a listed pair can agree, send and open; a pair with one unlisted player can't; the clean-up removes a listed pair's waiting photos when one is taken off the list; with the switch on, everyone as today.

The app reads only `get_feature_availability` and each game's state, so this should need no new APK; that would be confirmed with the test.8 web files before applying it.
