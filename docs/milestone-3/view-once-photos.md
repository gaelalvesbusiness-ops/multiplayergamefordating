# Foto de visualização única (view-once photos)

On Verdade ou Desafio's wheel, the **Foto de visualização única** segment asks the player whose turn it is for an ordinary photo: the view from where they are, the sky, a funny face. They take it with the app's **private camera**, or choose one, and send it. The other player can open it **once**. It was added in Milestone 3 Step 5, and it fills in the segment Step 3 left switched off.

Where it stands, on 24 December 2026:

- **The live project** has none of it.
- **The test project** has both migrations since 23 December. At the owner's request, its `view_once_photos` and `private_camera` switches were turned on there at 16:21 UTC that day ([first-device-test-findings.md](first-device-test-findings.md)). **Since 24 December 2026, 13:27 UTC, they are off again**, with the owner's approval, until a supervised test on two phones ([the procedure](photo-camera-device-checklist.md#the-supervised-phone-test)). The photos and the camera stay in the test.8 app; turning the switches on again needs no new build.
- **The store builds** of the Android and iOS apps are made without it.
- **On phones, for testing:** the CAMERA TEST apps up to test.5, and, from **1.0-test.6**, the standard TEST app itself, with the camera built in. See [Where the camera works](#where-the-camera-works).
- **Cartas da Sedução**, the card game's second deck, offers the same photos on eight of its cards: see [In Cartas da Sedução](#in-cartas-da-sedução). Its migrations are on no remote project.

Not for real players yet: see [What it needs before it can be used](#what-it-needs-before-it-can-be-used).

## Contents

- [The brief](#the-brief)
- [How it goes](#how-it-goes)
- [Consent](#consent)
- [The private camera](#the-private-camera)
- [Where the camera works](#where-the-camera-works)
- [What leaves the phone](#what-leaves-the-phone)
- [Opening once](#opening-once)
- [When a photo is deleted](#when-a-photo-is-deleted)
- [Reports and blocking](#reports-and-blocking)
- [Screenshots](#screenshots)
- [The content](#the-content)
- [Database and security](#database-and-security)
- [Security review](#security-review)
- [Storage: advantages and limitations](#storage-advantages-and-limitations)
- [Step 6 verification](#step-6-verification)
- [In Cartas da Sedução](#in-cartas-da-sedução)
- [Feature controls](#feature-controls)
- [The app](#the-app)
- [The Android and iOS apps](#the-android-and-ios-apps)
- [App stores and the law](#app-stores-and-the-law)
- [Tests](#tests)
- [Limitations](#limitations)
- [What it needs before it can be used](#what-it-needs-before-it-can-be-used)

## The brief

The written brief for Step 5 ("private camera and single-view photo") **could not be found** in the project's notes when the step was built. The step was built from what the project already recorded about these two requests:

- the [client feedback assessment](client-feedback-assessment.md):
  - item 3, a photo that can be seen once;
  - item 7, a private camera;
  - section F, security and privacy;
  - section G, Apple;
  - the acceptance criteria in section K.3;
- Step 3's prepared `view_once_photo` segment on Verdade ou Desafio's wheel, which this step switches on.

The assumptions it makes:

- **The private camera** is the device's camera inside the app, for taking the photo. It is not video calls, which item 7 lists as a separate, much larger product.
- **Photos belong to Verdade ou Desafio**, where Step 3 prepared them. There is no separate photo chat.
- **Ordinary photos only.** Without automatic image moderation, which needs a paid provider, nothing intimate is invited, and the notice asks for nothing intimate.

**Approved.** On 23 December 2026 the client approved these assumptions for this implementation:

1. the private camera means taking a photo in the app, without live video calls;
2. view-once photos belong to Verdade ou Desafio;
3. there's no separate photo messaging;
4. ordinary, non-explicit photos only;
5. automatic content moderation stays pending;
6. no paid services;
7. sensitive features stay off in production.

The same day they asked for corrections: the camera on the website for local and isolated testing, the camera in the native test builds, a security review, the feature controls, and a final validation. All are in this document.

## How it goes

1. **Both players agree**, for this game, after reading a short notice. Both must be verified adults. Until both have agreed, the photo segment isn't on their wheel. See [Consent](#consent).
2. **The wheel lands on the photo.** The server draws a photo prompt, such as "Take a photo of the sky right now, through a window or outside."
3. **The player whose turn it is** opens the private camera, or chooses a photo. They see it as the other player will, then send it, take another, or cancel. Sending ends the turn as done. Like any turn, either player can skip it ("Pular"), or decline it ("Esse não") so that prompt doesn't come back.
4. **The other player** sees that a photo is "Waiting to be opened", with no preview, and how long they have to open it (24 hours). They can open it, once, or decline it.
5. **Opening** shows the photo full screen, on black. Closing it, pressing Escape, or leaving the app or the tab closes it for good.
6. **Afterwards**, both see the photo's status: waiting, opened, declined, expired or removed. Nobody sees the picture again.

The sender can take back a photo that hasn't been opened yet. The player it was sent to can report it, opened or not.

## Consent

- **Per game, and versioned.** Each player agrees for one game at a time, against the notice's version, in the language they read it in (`view_once_photo_consents`), like the 18+ area's and Modo Casal's consents. A new notice version asks everyone again. The notice is a draft: `2026-12-22-draft`.
- **What the notice says**, before anyone agrees:
  - the photo opens once, and isn't saved on anyone's device;
  - once opened, it's kept for 10 minutes, hidden from both, so it can be reported, then deleted;
  - if nobody opens it, it's deleted after 24 hours;
  - a reported photo is kept for the moderation team until the report is reviewed;
  - nobody can stop a screenshot, or another device's camera, so only send what you wouldn't mind someone keeping;
  - ordinary photos only: nothing intimate, and nobody else in it without their permission;
  - you can change your mind at any time, and photos still waiting are deleted.
- **Both must be verified adults** (`private.is_verified_adult`): the same high-assurance age check as the 18+ area. A player without one sees why photos can't be on their wheel.
- **Withdrawing always works**, even with the switch off or the account suspended. It removes the game's waiting photos, both ways, and skips a photo turn that's on screen.
- **The wheel is worked out again** whenever an agreement changes, as it is for levels.

## The private camera

- **Inside the app.** It uses the camera through the browser, or the Android or iOS app's web view (`getUserMedia`), without sound, starting with the back camera. A button switches cameras when there's more than one: the camera that's on stops before the other starts.
- **Clearly on.** A "Camera on" label with a red dot shows while it's on, as well as the browser's and phone's own indicators. This is Apple's 2.5.14 rule.
- **Off as soon as possible.** Taking the photo turns the camera off at once and keeps one frame in memory. It also turns off when the player:
  - closes the camera;
  - leaves the screen;
  - switches to another tab;
  - sends the Android or iOS app to the background. The apps send `app-paused` from `src/native/setup.ts`, and `src/hooks/useOnLeave.ts` listens for it.

  It never comes back on by itself.

- **Nothing is sent until Send.** After taking or choosing a photo, the player sees it as it will be sent, and chooses:
  - **Send the photo**;
  - **Take another** (**Choose another**, for a chosen photo);
  - **Cancel**, which drops it.
- **Nothing saved.** The frame is never written to the device: no gallery, no download, no file. The photo chooser has no `capture` attribute, on purpose. In the Android app, that attribute would have the phone's camera app write the photo to a file first, which Capacitor never deletes (`createImageFileUri`). Without it, Android opens only the picker, and the app writes nothing.
- **Mirrored like a mirror.** The front camera's picture is flipped, as the player saw it.
- **If the camera can't open, or stops**, the player is told why:
  - **refused**, by the player, the browser or the phone's settings: where to allow it, and they can choose a photo instead;
  - **no camera, or it's busy**: they can choose a photo instead;
  - **stopped while in use**, because another app took it: they can open it again.

  In a browser they can still take a photo with the device's camera app, through the chooser.

- **A switch of its own.** `private_camera`, **off**. The app offers the camera only while it's on and photos are available (`get_feature_availability`). Otherwise it offers only choosing a photo. This switch is for the app, not a security boundary: a photo reaches the database only through `send_truth_or_dare_photo`, which needs `view_once_photos`. The database can't tell whether a picture came from the camera, and doesn't need to.

Whether the camera can open at all depends on where the app runs: see the next section.

## Where the camera works

| Where                                                 | The camera                                  | Photos                             | Set by                                                                                                                                                                                                     |
| ----------------------------------------------------- | ------------------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The deployed website                                  | **Blocked**                                 | Choosing a photo, once switched on | `Permissions-Policy: camera=()` in `public/_headers` and `vercel.json`, unchanged. The app sees the block and doesn't offer the camera.                                                                    |
| `npm run dev` and `npm run preview`, on this computer | Allowed on the app's own pages              | As the database's switches say     | The site's own headers, with `camera=(self)` and without HSTS: `src/lib/securityHeaders.ts`, read by `vite.config.ts`.                                                                                     |
| The camera check, `/camera-check`                     | Always offered                              | Nothing is sent                    | The development server and the CAMERA TEST apps only. See below.                                                                                                                                           |
| The Android CAMERA TEST app                           | Allowed once the player says yes to Android | As the test project's switches say | `android/camera-test/`. See [The Android and iOS apps](#the-android-and-ios-apps).                                                                                                                         |
| The Android standard TEST app, from 1.0-test.6        | Allowed once the player says yes to Android | As the test project's switches say | The kit's `tools\test-build.init.gradle`, which adds `android/camera-test/AndroidManifest.xml`'s camera permission, with a `native-test` build. See [The Android and iOS apps](#the-android-and-ios-apps). |
| The iOS CAMERA TEST app                               | Allowed once the player says yes to iOS     | As the test project's switches say | The `ios-camera-test` workflow in `codemagic.yaml`.                                                                                                                                                        |
| The store apps                                        | Never asked for                             | Left out                           | As before.                                                                                                                                                                                                 |

**The local servers.** `npm run dev` and `npm run preview` send exactly the deployed site's headers, read from `public/_headers`, with two differences:

- **`camera=(self)`.** The app's own pages may ask for the camera. Frames and other sites still can't, and the microphone and location stay blocked (`geolocation=()`, `microphone=()`).
- **No `Strict-Transport-Security`.** It's meant for HTTPS. Sent from a local server, it would have the browser insist on HTTPS for every project on `localhost` for a year.

Because `vite.config.ts` reads `public/_headers`, the two can't drift apart, and it refuses to start if the site's policy has no camera rule. The test kit's own web server (`serve-web.mjs`, outside the repository) wasn't changed.

Browsers only allow a camera on HTTPS pages or on `localhost`. On a phone, `npm run dev -- --host` over Wi-Fi is neither, so the app offers choosing a photo there. A CAMERA TEST app is the way to try the camera on a phone.

**The camera check.** `src/pages/CameraCheckPage.tsx`, at `/camera-check`, with a link on the Profile page. It exists only in the development server and the CAMERA TEST apps: `vite.config.ts` compiles in `__CAMERA_CHECK__`, and every other build is made without the screen.

- It runs the same capture screen as a photo turn (`PhotoCapture`), with the camera offered whatever the switches say.
- It lists what happened: which camera came on, how many the device has, and when it went off.
- **"Check it, without sending"** only checks the photo the way the server would, and shows its size. Nothing is sent or saved.
- It's there because the photos' migrations aren't on the test project yet, so a phone can't reach a real photo turn. With it, the camera can be tried on phones now.

**The built app's security policy** needs no change. It's `default-src 'none'`, with `img-src 'self' data:`:

- the camera's picture is a `MediaStream`, which the policy doesn't cover;
- the preview and the viewer are `data:` images, which it allows.

A browser test runs the camera in a built app, under that policy, and no violation is reported.

## What leaves the phone

The photo the app sends is always a **new picture**, never the original file:

1. The app draws the frame, or the chosen photo (turned the right way up), on a canvas of at most **1280 pixels** on its longer side.
2. It saves that canvas as a JPEG at quality 0.82, or 0.72 or 0.6 if needed to stay under 1 MB.
3. It keeps only the parts of the JPEG that make up the picture: the JFIF header, a colour profile, the tables and the image. Anything else is taken out.
4. It checks the result with the same rules as the server (`src/lib/jpeg.ts`).

So the location, the date, the camera's make and model, thumbnails and comments never leave the phone.

The **server checks it again** (`private.inspect_photo`) before accepting it. The photo must be:

- a baseline JPEG;
- at most 1 MB (`max_bytes`) and 2048 pixels on a side (`max_side`);
- free of anything but the parts above: no Exif, XMP, IPTC, comments, thumbnails, or bytes hidden in the data or after its end.

A photo that fails is refused with `invalid_photo` or `photo_too_large`. Real JPEGs made by Chrome, from the camera and from chosen photos, were checked against both rules (see [Tests](#tests)).

## Opening once

- **Only the player it was sent to** can open it, while the two can still share photos: both agreed, both verified adults, no block, no suspension, and still matched, friends or sharing the room. Anyone else gets `photo_not_found`, the same answer as for a photo that doesn't exist.
- **Once, in one transaction.** `open_truth_or_dare_photo` locks the photo, marks it opened, and returns the picture in the same transaction. A second request, from any device, gets the status and no picture. If the connection drops after that, it still counts as opened.
- **Never cached.** The answer is a POST, which browsers don't cache. Since `harden_view_once_photos.sql`, `open_truth_or_dare_photo` also has the API send `Cache-Control: no-store` (PostgREST's `response.headers`), so no browser, proxy or app cache keeps it. The app has no service worker.
- **Proven under real concurrency** on a real PostgreSQL 17.12 server, with all 42 migrations applied (last run on 23 December). Five races, each on two connections, all held:
  - opened on two devices at once: one gets the picture, the other nothing;
  - sent twice at once: one photo, the same id for both;
  - declined while being opened, and opened while being declined: one wins, and the picture is never returned after a decline;
  - blocked just as it was being opened: the opening waited for the block, got nothing, and the picture was deleted.
- **No preview, ever.** Until it's opened, the list shows only that a photo is waiting.
- **The viewer holds the picture in memory only**, as a `data:` URL. There's no link to it, no menu to save or copy it, and it can't be dragged out. It closes, and the picture is dropped, when the player closes it, presses Escape, or leaves the tab or app.

## When a photo is deleted

The picture (`private.view_once_photo_images`) is deleted separately from the photo's record:

| When                                                                                                                  | The picture                                                        |
| --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Opened                                                                                                                | 10 minutes later, within five more minutes                         |
| Declined, or taken back by the sender                                                                                 | At once                                                            |
| Not opened in 24 hours                                                                                                | Within five minutes of expiring                                    |
| Either player withdraws their agreement                                                                               | At once, for the game's waiting photos                             |
| Either player blocks the other                                                                                        | At once                                                            |
| The game ends before its last turn (left, cancelled, expired)                                                         | At once                                                            |
| The two can no longer share photos: match or friendship ended, an age check lapsed, a suspension, a switch turned off | Within five minutes                                                |
| Reported                                                                                                              | Kept until a moderator closes the report, then within five minutes |
| An account is deleted                                                                                                 | At once, with all of that player's photos                          |

A completed game's waiting photo can still be opened until it expires.

The **records**, without the picture (who sent it, when, its prompt and status), are deleted 30 days after the photo was opened or closed, unless they belong to an open report, or the game goes first. The job `delete-old-photos` (`private.delete_old_photos()`) runs **every five minutes**. The periods are in `private.photo_settings`, and are provisional until the lawyer's answer on retention ([D17](../milestone-2/step-1/decisions-required.md#d17-how-long-data-is-kept)).

**Backups.** Pictures are kept in the database, so a deleted picture can remain in the database's backups for as long as Supabase keeps them (and in point-in-time recovery, if the plan has it). The privacy notice must say so. See [Database and security](#database-and-security) for why they're in the database.

## Reports and blocking

- **Reporting.** The player a photo was sent to can report it, opened or not, from the list or from the viewer. The reasons are a photo's own:
  - inappropriate;
  - a consent violation;
  - harassment;
  - the sender looks under 18;
  - unwanted;
  - another safety problem.

  Reporting a waiting photo also declines it.

- **What a report is.** An ordinary `player_reports` row, with context `photo`, through the existing `report_player`. Moderators see it with the others. The photo points to it (`view_once_photos.report_id`), and the picture is kept while the report is open or being reviewed. Moderators read the picture in Supabase's SQL editor, as they do other reports. Once a moderator closes the report, the next clean-up deletes the picture.
- **Reporting again.** A player who already has an open report about the sender has the photo joined to it, instead of a second report.
- **The sender is never told.** Their list shows the photo as opened or declined, as usual.
- **Blocking** removes every waiting photo between the two at once, both ways, and ends the game, as it already did.

## Screenshots

**Nothing can stop a screenshot**, a screen recording or another phone's camera, on any platform, and the app never says otherwise. The notice says so before anyone agrees, and the viewer says it again under the photo: "Screenshots can't be prevented. Respect the person who sent it."

What the app does:

- the picture opens once, and is in memory only while it's shown;
- it can't be saved, copied or dragged from the page;
- it closes when the player leaves the tab or app.

The assessment's ideas for Android (`FLAG_SECURE`) and iOS (screenshot detection) only apply to the native apps. The store apps don't have photos, and the CAMERA TEST apps, which are only for trying the camera, don't add either (see [below](#the-android-and-ios-apps)).

## The content

Twelve photo prompts, six at level 1 (Leve) and six at level 2 (Divertido), in all three languages. Photo prompts exist **only at levels 1 and 2**, whatever the game's level: the database refuses a photo prompt above level 2 (`truth_or_dare_prompts_photo_levels`). They ask for places, things and faces, never for anyone else, and never for anything intimate.

Every other prompt still never mentions photos: a test checks that only photo prompts do, and that every photo prompt does.

| Id                                         | Level | pt-BR                                                                               | en                                                                                      | es                                                                                   |
| ------------------------------------------ | ----- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `photo.view_from_where_you_are`            | 1     | Tire uma foto da vista de onde você está agora, do jeito que ela está.              | Take a photo of the view from where you are right now, just as it is.                   | Toma una foto de la vista desde donde estás ahora, tal como está.                    |
| `photo.something_that_made_you_smile`      | 1     | Mande uma foto de algo perto de você que te fez sorrir hoje.                        | Send a photo of something near you that made you smile today.                           | Manda una foto de algo cerca de ti que te hizo sonreír hoy.                          |
| `photo.mug_you_use_most`                   | 1     | Fotografe a caneca ou o copo que você mais usa.                                     | Take a photo of the mug or cup you use the most.                                        | Fotografía la taza o el vaso que más usas.                                           |
| `photo.something_in_your_favourite_colour` | 1     | Encontre por perto algo da sua cor favorita e mande uma foto.                       | Find something nearby in your favourite colour and send a photo of it.                  | Encuentra cerca algo de tu color favorito y manda una foto.                          |
| `photo.sky_right_now`                      | 1     | Tire uma foto do céu agora, pela janela ou lá fora.                                 | Take a photo of the sky right now, through a window or outside.                         | Toma una foto del cielo ahora, por la ventana o afuera.                              |
| `photo.object_with_a_story`                | 1     | Fotografe um objeto que tem uma história e conte essa história em voz alta.         | Take a photo of an object with a story behind it, then tell the story out loud.         | Fotografía un objeto que tenga una historia y cuéntala en voz alta.                  |
| `photo.most_dramatic_face`                 | 2     | Faça a sua cara mais dramática de novela e mande a foto.                            | Pull your most dramatic soap-opera face and send the photo.                             | Pon tu cara más dramática de telenovela y manda la foto.                             |
| `photo.strangest_thing_within_reach`       | 2     | Mande uma foto da coisa mais estranha que está ao seu alcance agora.                | Send a photo of the strangest thing within reach right now.                             | Manda una foto de lo más raro que tengas al alcance ahora.                           |
| `photo.copy_an_emoji`                      | 2     | Imite um emoji com o rosto e tire a foto: a outra pessoa adivinha qual é.           | Copy an emoji with your face and take the photo: the other person guesses which.        | Imita un emoji con la cara y toma la foto: la otra persona adivina cuál es.          |
| `photo.tiny_work_of_art`                   | 2     | Monte uma pequena obra de arte com três coisas por perto e fotografe.               | Make a tiny work of art from three things nearby, then take a photo of it.              | Arma una pequeña obra de arte con tres cosas cercanas y fotografíala.                |
| `photo.shoes_as_film_characters`           | 2     | Fotografe os seus sapatos como se fossem personagens de um filme.                   | Take a photo of your shoes as if they were characters in a film.                        | Fotografía tus zapatos como si fueran personajes de una película.                    |
| `photo.mystery_close_up`                   | 2     | Tire uma foto bem de perto de algo da casa: a outra pessoa tenta adivinhar o que é. | Take a close-up photo of something at home: the other person tries to guess what it is. | Toma una foto muy de cerca de algo de casa: la otra persona intenta adivinar qué es. |

The texts are in `src/content/truthOrDare/prompts/photos.ts`. The database has only the ids, kinds and levels.

## Database and security

Two new migrations. No existing migration was changed.

- [`20261227120000_add_view_once_photos.sql`](../../supabase/migrations/20261227120000_add_view_once_photos.sql): the photos. It needs `add_couples_mode` and `let_matches_join_couples_mode` first, and everything they need.
- [`20261228120000_harden_view_once_photos.sql`](../../supabase/migrations/20261228120000_harden_view_once_photos.sql), from Step 5's corrections:
  - the camera's switch, `private_camera`, off, which `get_feature_availability` reports available only while photos are;
  - `Cache-Control: no-store` on the one answer that carries a picture.

  How long anything is kept doesn't change. Its header says how to undo it.

**Tables.**

| Table                            | What it holds                                                                                                                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `view_once_photo_consents`       | Each player's agreement to photos in a game: the notice's version, the language, and when it was given and withdrawn. Deleted with the game.                                                                                               |
| `seduction_cards`                | Database switch                                                                                                                                                                                                                            | Off | Cartas da Sedução, and the photos on its cards (`seduction_cards_unavailable`) |
| `view_once_photos`               | One row per photo: its game and turn, sender and recipient, prompt, status (waiting, opened, declined, expired, removed), why it was removed, its size, its dates, and the report it belongs to. Never the picture. Deleted with the game. |
| `private.view_once_photo_images` | The pictures themselves, one per photo, and when each may be deleted. Nobody but the database's own functions can read it: not players, and not the service key.                                                                           |
| `private.photo_settings`         | One row: the notice's version, the largest picture (1 MB, 2048 px), photos a day per sender (20), how long a photo waits (24 hours), the report window (10 minutes), and how long records are kept (30 days).                              |

**Why the pictures are in the database, not Supabase Storage.** Opening a photo has to mark it opened and return it in one step, so no second request can get it. With the picture in the database, that happens in one transaction, with the same locks as the rest of the game. Deleting it is a row deletion in the same transaction as the decline, block or withdrawal that causes it. Storage would need a server function holding the service key, and deleting files apart from the rows. Pictures are at most 1 MB and live for minutes to hours, so the database's size isn't a concern. Storage, with an Edge Function, remains possible later if photos are kept longer or get larger.

**Functions.** Seven new ones, for signed-in players only:

- `get_truth_or_dare_photo_consent(game_id)`: whether photos could be offered, and who has agreed.
- `set_truth_or_dare_photos(game_id, agree, notice_version, language)`: agree or withdraw. Returns the wheel.
- `get_truth_or_dare_photos(game_id)`: the game's photos, never their pictures.
- `send_truth_or_dare_photo(game_id, turn_number, image)`: sends the photo for a photo turn, which ends it. A second send for the same turn returns the same photo.
- `open_truth_or_dare_photo(photo_id)`: the picture, once.
- `close_truth_or_dare_photo(photo_id)`: declines one sent to the player, or takes back one they sent.
- `report_truth_or_dare_photo(photo_id, reason, details)`: reports the sender.

Each one checks who's asking, and that the game or photo is theirs.

- **Agreeing, sending and opening** also check that the two can still share photos. They need the switch (otherwise `photos_unavailable`), and refuse a suspended or banned player (`account_restricted`).
- **Reading** the agreements and the list needs only Verdade ou Desafio's own switch, and never returns a picture.
- **Withdrawing, declining, taking back and reporting** always work, switch or not, suspended or not.

**Also changed.**

- The `view_once_photo` segment is switched on, under its own switch, and draws `photo` prompts.
- `private.truth_or_dare_segment_ready` puts it on a wheel only while photos are allowed.
- A trigger lets a photo turn end as done only once its photo was sent (`photo_not_sent`).
- `report_player` and the reports' contexts accept `photo`.
- `get_feature_availability` lists `view_once_photos`.
- Triggers remove waiting photos when a game ends early or a player blocks the other, and tell both players of every change on their `player:<id>` channel, with an empty `truth_or_dare` message.

**Limits.**

- 20 photos a day per sender, in all their games.
- The game moves' limit for agreeing and sending.
- The `conversation` limit for reading and opening.
- The `report` limit for reports.

**Switches.** `view_once_photos`, **off**. Photos also need `truth_or_dare` on. The camera's own switch, `private_camera`, is also off, and only says whether the app offers the camera (see [The private camera](#the-private-camera)).

**Lock order**, as everywhere: the player's request count, the two players, the game, its turn, then the photo.

## Security review

Done on 23 December 2026, against the code as it is, at the client's request. Each point says what the code does, and what checks it.

| Point                               | What the code does                                                                                                                                                                                                                                                                                                                                               | Checked by                                                                                |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Where the pictures are stored       | **In PostgreSQL**, as `bytea` in `private.view_once_photo_images`, one row per photo. **Not** in object storage (Supabase Storage). The table is in the private schema, and every API role is refused, the secret key included. See [why](#database-and-security).                                                                                               | `access.test.ts`; "players can't reach photos, pictures or agreements any other way"      |
| Largest picture                     | The app makes at most 1280 pixels on the longer side, under 1 MB. The server accepts at most 1 MB (`max_bytes`) and 2048 pixels (`max_side`), otherwise `photo_too_large`.                                                                                                                                                                                       | `jpeg.test.ts`; the browser test of a photo turn (at most 1280 pixels)                    |
| Format                              | A baseline JPEG with only the picture's own parts, checked by the app (`src/lib/jpeg.ts`) and again by the server (`private.inspect_photo`), otherwise `invalid_photo`. **This checks the format, never what the picture shows.**                                                                                                                                | `jpeg.test.ts`                                                                            |
| Metadata                            | The picture is drawn anew on a canvas, so the location, date and camera details are never in it. The server refuses any metadata part (Exif, XMP, IPTC, comments, thumbnails).                                                                                                                                                                                   | `jpeg.test.ts`; the browser test checks that the photo sent has no Exif                   |
| Who may do what                     | Seven `security definer` functions, each checking who's asking. Only the player it was sent to can open a photo (anyone else gets `photo_not_found`), and only while both are verified adults who agreed, with no block and no suspension, and still matched, friends or sharing the room.                                                                       | `viewOncePhotos.test.ts`                                                                  |
| Opened once, in one step            | Opening locks the photo, marks it opened and returns the picture in one transaction. Every later request gets no picture.                                                                                                                                                                                                                                        | "a photo opens once"                                                                      |
| Requests at the same moment         | Five races on a real PostgreSQL 17.12, two connections each, all held, with all 42 migrations.                                                                                                                                                                                                                                                                   | The race script (outside the repository), 23 December                                     |
| Caching                             | The picture comes in the answer to a POST, with `Cache-Control: no-store`, and is kept in memory only, as a `data:` URL. There's no service worker. The viewer closes when the player leaves the tab or the app.                                                                                                                                                 | "opening tells the API not to keep its answer anywhere"; the browser test of the viewer   |
| Consent withdrawn                   | The game's waiting photos are removed at once, both ways, and a photo turn on screen is skipped.                                                                                                                                                                                                                                                                 | "withdrawing removes the game's waiting photos"                                           |
| Blocked accounts                    | Waiting photos between the two are removed at once, and the game ends.                                                                                                                                                                                                                                                                                           | "blocking, or the game ending before its last turn"                                       |
| Suspended accounts                  | Agreeing, sending and opening are refused. A waiting photo can't be opened (`photo_unavailable`), and the clean-up deletes its picture within five minutes.                                                                                                                                                                                                      | "a photo can't be opened once the two can no longer share photos"; `restrictions.test.ts` |
| Deleted accounts                    | The photos and their pictures are deleted at once, **a reported picture included**: the report stays, without it. Left as it is, because changing it is a retention decision for the lawyer (see [App stores and the law](#app-stores-and-the-law)).                                                                                                             | "deleting an account deletes its photos and their pictures"                               |
| Expired age checks                  | A passed check past its `valid_until`, or one since marked expired or revoked, stops photos: the player can't agree, a waiting photo can't be opened, and the clean-up deletes its picture.                                                                                                                                                                      | "an age check that has run out stops photos, like a revoked one" (new)                    |
| Unopened photos                     | They expire after 24 hours (`unopened_hours`). Opening checks this itself, and the clean-up marks them expired and deletes their pictures within five minutes.                                                                                                                                                                                                   | "declining, taking back and expiry delete the picture at once"                            |
| The clean-up                        | `delete-old-photos` runs `private.delete_old_photos()` every five minutes, with pg_cron, which Supabase includes at no cost.                                                                                                                                                                                                                                     | "… and the clean-up is scheduled"                                                         |
| The database and the pictures agree | Both are in one database, changed in the same transactions, and a picture is deleted with its photo (`on delete cascade`). A test goes through every picture left after all the others: each belongs to a waiting photo, an open report or the report window, and no waiting photo has lost its picture.                                                         | "after everything above, every picture kept belongs to a photo that may keep it" (new)    |
| Reports and evidence                | The picture is kept while its report is open or being reviewed, past every time limit. The clean-up after the report is closed deletes it. Moderators read it in Supabase's SQL editor.                                                                                                                                                                          | "a report keeps the picture for moderators until it's reviewed"                           |
| The ten-minute report window        | After opening, the picture stays 10 minutes, hidden from both, only so it can be reported. **It is never given back**: opening again, the list, reporting (once or twice) and declining return no picture. A check over every function players can call finds that only opening returns one, and that sending only takes one in.                                 | "during the report window the picture is kept, and still never given back" (new)          |
| "Ordinary photos only"              | **The software can't enforce it.** Enforced: photo prompts only at levels 1 and 2 (a database constraint), both players verified adults, consent to the notice, 20 photos a day, reports that keep the picture, and blocking. Not enforced: what a picture shows. The format check can't tell, and there's no automatic moderation, which needs a paid provider. | `truthOrDareContent.test.ts`, for the levels                                              |

So **real players' photo sharing stays off**: `view_once_photos` and `private_camera` are off on the test project (where the photos' migrations were applied on 23 December 2026), and don't exist on the live project. It stays that way until image moderation and retention are decided. Nothing about how long anything is kept was changed: the periods and the deleted-account question wait for the lawyer and the client's approval.

**Update, 23 December 2026, 16:21 UTC: both switches are now on on the test project**, at the owner's request ("I want for this function to turn on always"), so the client can test photos in the CAMERA TEST app. The test project has only made-up `@example.com` accounts, which the change checked. The live project still has neither the photos' migrations nor the switches. The store apps still leave photos out. Moderation and retention are still undecided, so this applies to the test project only. The change and the photo test that followed are in [first-device-test-findings.md](first-device-test-findings.md#6-the-camera-wasnt-in-the-debug-app-as-built-now-in-the-clients-package).

**Update, 24 December 2026, 13:27 UTC: both switches are off again on the test project**, with the owner's approval, before the client tests without supervision, until a supervised test on two phones ([the procedure](photo-camera-device-checklist.md#the-supervised-phone-test)). With them off, agreeing, sending and opening are refused and the photo segment leaves the wheel; withdrawing, declining, taking back and reporting still work; the clean-up removes waiting photos within five minutes and keeps reported ones (`tests/photosSwitchedOff.test.ts`; journey 14 on the test project, 22 of 22). The separate CAMERA TEST app is no longer needed: test.8 has the camera.

## Storage: advantages and limitations

Reviewed in Step 6, on 23 December 2026. Nothing was changed: moving the pictures to another service needs approval, and how long they are kept waits for the lawyer.

The pictures are kept **in PostgreSQL**, as `bytea` in `private.view_once_photo_images`, and travel as base64 text inside the API's answers.

**Advantages**

- **Once means once, in one transaction.** Opening locks the photo, marks it opened and returns the picture together. Two devices opening at the same moment get one picture between them: checked on a real PostgreSQL 17.12, and in two browser tabs.
- **No orphans.** A picture is deleted in the same transaction as what deletes it (declining, withdrawing, blocking, the game ending), and with its photo (`on delete cascade`). A test checks that every picture left belongs to a photo that may keep it.
- **One set of rules.** The same row-level security, locks and functions as the rest of the game. No storage bucket, signed URL or policy to keep in step, and no server function holding the secret key.
- **Out of reach.** The table is in the private schema. No API role can read it, the secret key included; only the database's own functions can.
- **No cost, no new service.** It's part of the database the app already has.

**Limitations**

- **Size.** Each picture takes database space while it's kept: at most 1 MB (the app sends 1280 px JPEGs, a few tens to a few hundred KB). Pictures live minutes to hours: 24 hours at most unopened, 10 minutes after opening, longer only while reported. With 20 photos a day per sender, the worst case is 20 MB per very active sender a day. The free plan's database has 500 MB, so a busy service would need watching, or a paid plan.
- **Transfer.** Base64 makes each picture about a third larger on the way in and out, and it goes through the database connection. Fine at these sizes; a poor fit for large or many images.
- **Backups.** Database backups contain whatever pictures exist at that moment: a picture deleted afterwards can live on in a backup until the backup expires. On the free plan there are no automatic backups; the dumps of the [deployment plan](test-database-deployment-plan.md) would hold them too. How long backups are kept, and whether that's acceptable, is one of the lawyer's items.
- **Moderators read pictures in the SQL editor.** There's no moderation screen yet.
- **No image processing on the server.** The server checks the format (a plain JPEG without metadata), never what the picture shows. Automatic moderation needs a paid provider.

**When to move them.** Supabase Storage, with a server function holding the key, would suit photos kept longer, larger or in large numbers. It would need the opening, deletion and report rules rebuilt around separate files. Not proposed now.

## Step 6 verification

On 23 December 2026, against a real PostgreSQL 17.12 with all 42 migrations, PostgREST and the app's production build in Chrome (journey E, 40 of 40; see [test-report.md](test-report.md#end-to-end-journeys)):

- consent from both, after ticking the notice; the photo segment on the wheel;
- the private camera with Chrome's fake camera: on, switching, taking, the preview, Take another, Cancel turning it off;
- the stored picture 1280 × 1280, a JPEG without metadata segments;
- refused to a logged-out visitor, to the sender, and to a direct read of the table;
- opened in two tabs at once: shown once, the other told it was already opened; a second opening gives no picture;
- reporting; declining; the report window; expiry after 24 hours; an expired age check; withdrawing; blocking.

Still not tried on a real phone. The standard TEST apps of test.3 leave photos out; only the CAMERA TEST app has them.

## In Cartas da Sedução

Added on 23 and 24 December 2026 with the card game's second deck ([card-game.md](card-game.md#photos)), by the migration `20261229130000_add_photos_to_card_game.sql`. On no remote project yet.

- **Where.** Eight of the deck's 55 standard cards suggest a photo of something ordinary ("a place near you that would be good for a date"). While such a card is on screen and an option is chosen, the player who does it sees **Foto opcional** and can tap **Mandar uma foto**. After Desafio em dupla, when both do the card, the player whose turn it is sends.
- **The same rules**, tables and notice as Verdade ou Desafio: both verified adults; both agree for this game, after the notice; the private camera or the chooser; the same picture checks; opening once; declining, taking back, the report window, expiry, withdrawing and blocking.
- **Different from the wheel:**
  - a photo is never the turn: it's optional, earns **no points**, and the turn ends the same with it or without it;
  - **one photo a turn**; a second send, or two at once, gives back the same photo;
  - the photos and both agreements are read **with the game**, in `get_card_game()`, so they cost no request of their own;
  - a photo or an agreement belongs to a Verdade ou Desafio game or to a card game (`card_session_id`), never both;
  - waiting photos are removed when the game ends before its last card, or its room closes.
- **New functions:** `set_card_game_photos`, `send_card_game_photo`, `open_card_game_photo`, `close_card_game_photo` and `report_card_game_photo`, each with the same checks as Verdade ou Desafio's.
- **The screens are shared.** `PhotoList.tsx` (the list, the viewer and reporting) and `ConsentCard.tsx` (the notice and agreeing) serve both games. `CardGamePhotos.tsx` has the card game's consent card, its list and **Foto opcional**. The store builds replace all of them with stand-ins that show nothing.
- **Tests:** `tests/seductionCardPhotos.test.ts` (10), journey H's photo checks, and two of the card-game races (five sends at once; opened while taken back). Journey E passed 40 of 40 again after the screens were shared.

**Two switches, not one.** Photos in the card game are on when `seduction_cards` and `view_once_photos` both are, and its camera when `private_camera` is too. On the test project the last two are on, so **turning `seduction_cards` on there would turn on the card game's photos at the same time.** That is for the owner to decide, separately.

## Feature controls

Each sensitive feature has its own control, and each is off as delivered. (On the test project, `view_once_photos` and `private_camera` were on from 23 December, at the owner's request, and are off again since 24 December, 13:27 UTC.)

| Control                       | Where it is                                                        | As delivered          | With it off                                                                                                        |
| ----------------------------- | ------------------------------------------------------------------ | --------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `view_once_photos`            | Database switch                                                    | Off                   | Agreeing, sending and opening refused (`photos_unavailable`); the photo segment isn't on any wheel                 |
| `private_camera`              | Database switch                                                    | Off                   | The app offers only choosing a photo. It lets nothing through by itself: with photos off, sending is still refused |
| `truth_or_dare`               | Database switch                                                    | Off                   | The game, and the photos with it (`truth_or_dare_unavailable`)                                                     |
| `couples_mode`                | Database switch                                                    | Off                   | Modo Casal (`couples_unavailable`)                                                                                 |
| `couple_activities`           | Database switch                                                    | Off                   | Couples challenges (`couple_activities_unavailable`)                                                               |
| Restricted packs (`intimate`) | `couple_activity_packs.is_active`, and the packs each app can show | Off                   | Its cards are never drawn. The native apps don't contain its text at all                                           |
| The camera on the website     | `Permissions-Policy`, in `public/_headers` and `vercel.json`       | `camera=()`           | The browser refuses the camera                                                                                     |
| The camera in the native apps | The camera permission, in the manifest and `Info.plist`            | Not in the store apps | Android refuses the page; the iOS store app never asks                                                             |

**Direct routes and made-up requests.** The screens read `get_feature_availability()` and say a feature isn't available while it's off, but they aren't what protects it. Every function behind a switch checks the switch first, before it looks anything up, so the API refuses a request made by hand exactly as it refuses the app. `tests/featureSwitches.test.ts` checks this on a new database:

- every switch is off, and the intimate pack is inactive;
- with everything off, each function behind them refuses, even with made-up ids;
- each switch is separate: Verdade ou Desafio without photos, Modo Casal without its challenges, and the camera's switch on lets no photo through;
- declining and reporting a photo never wait for a switch;
- neither players nor the secret key can turn a switch or a pack on.

The tests use only made-up pictures: a small generated JPEG, the moving test pattern from Chrome's fake camera, and a drawn gradient.

## The app

- **On the game's page:**
  - the **consent card**, while the game is being set up or played;
  - on a photo turn, the **camera or chooser** for the player whose turn it is, and "{username} is taking a photo for you" for the other;
  - the **game's photos**, above the history, with Open, Decline, Take back and Report.
- **The camera's frame, the preview and the viewer** live only in the screen's memory.
- **Texts** in all three languages (`src/i18n/locales/*/photos.ts`), and the ten new errors in each `failures.ts`.
- **Files:**
  - the screens, in `src/components/viewOncePhotos/`: `PhotoCapture` (taking or choosing, the preview, Send, Take another and Cancel), `PrivateCamera`, `PhotoTurn`, `PhotoViewer`, the consent card and the list;
  - leaving the app or the tab, in `src/hooks/useOnLeave.ts`;
  - the camera check, in `src/pages/CameraCheckPage.tsx`;
  - the database calls, in `src/services/photos.ts`;
  - the picture's preparation, in `src/lib/photoImage.ts` and `src/lib/jpeg.ts`;
  - whether the camera is allowed, in `src/lib/camera.ts`.
- **The page's security policy** is unchanged: it already allows `data:` images, which the preview and the viewer use.

## The Android and iOS apps

There are two kinds of native build, each set up in its own files, and both listed in `src/lib/nativeBuild.ts`.

**The store apps are unchanged.** They're what goes to Google Play and the App Store, built with `npm run build:native` (mode `native`), **without photos**. The build replaces `src/components/viewOncePhotos/index.tsx` with `leftOut.tsx`. There, the notice and the photo list show nothing, and a photo turn says "View-once photos aren't in this app. Skip this turn." The camera check isn't in them either. The Android manifest asks only for the internet, and the iOS `Info.plist` has no camera purpose string.

**From 1.0-test.6, the standard TEST app has the camera itself**, so testers need no second app. Its kit (`C:\Users\root\Documents\multifulgame-test-build-1.0-test.6\`) builds the `native-test` web app for the test project, and its Gradle script adds the CAMERA TEST manifest's camera permission (a camera not required) to the TEST app's debug and release builds. The app IDs stay the standard TEST ones, so test.6 updates test.5's standard apps in place. The script refuses bundles and publishing, and `android/` itself is unchanged: the store app still asks only for the internet. See [test-report.md](test-report.md#the-android-test-package-10-test6).

**The CAMERA TEST apps** are for testing on phones only, against the test Supabase project:

- **Their web app:** `npm run build:camera-test-web` (mode `native-test`). It keeps the photos and the camera check, and still leaves out the restricted pack. It reads the test project from `.env.native-test.local`, and refuses to build without it, or with the same project as `.env.local`.
- **Android:** `android/camera-test/`, with a Gradle script, an addition to the app's manifest, and the app's name. From `android/`, `gradlew -I camera-test/camera-test.init.gradle assembleDebug` makes:
  - `com.multiplayergamefordating.app.cameratest`, named CAMERA TEST, a separate app from the real one;
  - an app that asks for the camera (`CAMERA`, with a camera not required to install it);
  - a debug build, in `android/camera-test/build`. The script refuses release builds and bundles, and never touches `android/app` or its build folder.
- **iOS:** the `ios-camera-test` workflow in `codemagic.yaml`. It's a development build, for the iPhones registered in the Apple account only. On Codemagic's copy of the project, it sets its own bundle identifier (`…cameratest`), the name CAMERA TEST and `NSCameraUsageDescription`. It takes the test project from its own environment group, `supabase_camera_test`, and is never uploaded. The repository's iOS project is unchanged.

**No new dependency.** Capacitor's web view already passes the page's camera request to the phone:

- **Android:** `BridgeWebChromeClient.onPermissionRequest` asks the player for the `CAMERA` permission, and gives the page the camera only if they allow it. Without the permission in the manifest, the page is refused, which is why the store app can't open the camera.
- **iOS:** `WebViewDelegationHandler` lets the page ask, and iOS shows its own question, which needs `NSCameraUsageDescription`. Without it, iOS closes the app. Capacitor's web view plays the camera inline, with no tap needed.
- **The background:** Capacitor's `pause` event (`@capacitor/app`, already installed) becomes the app's `app-paused`, which turns the camera off and closes an open photo.

`@capacitor/camera` wasn't added: it hands photos over as files that the phone's camera app writes.

**Temporary files: none.**

- The camera's frames stay in memory.
- The chooser opens only the picker (see [The private camera](#the-private-camera)).
- The app writes no file of its own.

**Checked on this computer**, which can't run an Android emulator:

- The CAMERA TEST web build has the photos and the camera check, and the test project only, with no intimate pack.
- The Android CAMERA TEST app was built. Android's own tool (`aapt2`) shows:
  - its identifier and name;
  - `CAMERA` and `INTERNET`;
  - a camera not required;
  - a debug build;
  - the CAMERA TEST web build inside.
- With the script, `assembleRelease` and `bundleRelease` are refused.
- The store app's merged manifests, release and debug, built into a separate folder, ask only for `INTERNET`.
- The store web build has no camera call, no camera check, no photo screens and no intimate pack.
- The APKs and bundle in `android/app/build`, from 15 December, are untouched.

**Not checked: anything on a real phone**, or the iOS workflow, which needs Apple's membership and Codemagic.

Why the store apps leave photos out:

- **Apple's 1.2** asks apps with user content for "a method for filtering objectionable material from being posted". For pictures, that means automatic scanning, which needs a paid provider and the project owner's approval.
- **The native projects ask for no camera permission.** Adding one (`NSCameraUsageDescription`, Android's `CAMERA`) is a store-review change of its own.
- **Nothing is hidden from reviewers.** The feature isn't in the store builds at all, not just switched off. The CAMERA TEST apps are debug and development builds, which can't be sent to a store.

## App stores and the law

- **Apple** ([assessment](../milestone-2/apple-app-store-investigation.md), and section G of the [client assessment](client-feedback-assessment.md#g-apple-compatibility)):
  - 1.2 asks for filtering, reporting with timely responses, and blocking;
  - 2.5.14 asks for consent and a clear indication when recording.

  Photos aren't in the store apps, so nothing changes for the App Store now. The CAMERA TEST apps are never submitted. Before adding them, decide on image moderation, add the camera permission with an honest purpose string, and describe the feature to Apple.

- **The website.** The same moderation question applies: the switch should stay off on the website too until the project owner decides on moderation.
- **For the lawyer:**
  - **LGPD.** A photo can show a person, a place or a home: it's personal data, and the consent records the notice and language. Intimate photos aren't invited, and the notice asks for none, but a player could still send one. Is the notice's consent enough, and is the 10-minute report window acceptable when the notice says "deleted"?
  - **Non-consensual sharing.** Sharing intimate images without consent is a crime in Brazil (Código Penal, Art. 218-C), and a platform must remove such content when asked (Marco Civil da Internet, Art. 21). Reports, the moderators' access and the takedown path need the lawyer's review.
  - **Minors.** Both players must be verified adults. A photo reported as showing a minor needs the legal reporting path decided before launch.
  - **Backups.** How long deleted pictures can stay in backups, and how the privacy notice says so.
  - **Deleted accounts.** Deleting either player's account deletes the game, its photos and their pictures, even a reported one: the report stays, as reports always do, but without the picture. So a sender could remove a reported picture by deleting their account. Keeping it for moderators after an account is deleted would need a legal basis.

## Tests

`npm test`: **498 tests, all passing**, the 475 from before included. `npm run test:browser`: **12 browser tests, all passing**.

Step 5 added 17 tests, and its corrections 35 more: 23 in `npm test`, and the 12 browser tests.

- **`tests/viewOncePhotos.test.ts` (18), on a real PostgreSQL database (PGlite) with every migration applied:**
  - the photo is on the wheel only for two verified adults who have both agreed, for that game;
  - nothing is offered while the switch is off, and the database says what's available;
  - the player whose turn it is sends a photo, once, which ends the turn;
  - a photo opens once, for the player it was sent to, and never again;
  - declining, taking back and expiry delete the picture at once;
  - withdrawing removes the game's waiting photos and skips a photo turn on screen;
  - blocking, or the game ending before its last turn, removes waiting photos at once;
  - a photo can't be opened once the two can no longer share photos (an age check lapsed, a suspension, the friendship or match ended), and the clean-up removes it;
  - a report keeps the picture for moderators until it's reviewed, and the sender is never told;
  - a player sends at most so many photos a day;
  - both players are told of each change, with an empty message;
  - players can't reach photos, pictures or agreements any other way;
  - deleting an account deletes its photos and their pictures, and the clean-up is scheduled;
  - from the corrections:
    - an age check that has run out stops photos, like a revoked one: past its `valid_until`, or marked expired;
    - during the report window the picture is kept, and still never given back, and no function players can call returns a picture but opening;
    - opening tells the API not to keep its answer anywhere (`no-store`);
    - the camera has its own switch, off, and is available only while photos are;
    - after everything above, every picture kept belongs to a photo that may keep it.
- **`tests/featureSwitches.test.ts` (5), from the corrections:** see [Feature controls](#feature-controls).
- **`tests/securityHeaders.test.ts` (4), from the corrections:**
  - the deployed site blocks the camera, the microphone and location, the same on every host;
  - the local servers allow the camera on the app's own pages, and change nothing else;
  - without the camera in the site's policy, the local servers don't start;
  - `vite.config.ts` sends the local headers from both servers.
- **`tests/nativeBuild.test.ts` (9), from the corrections:**
  - what each native build leaves out, and that the website's builds keep everything;
  - each file left out has a stand-in with the same exports;
  - the rest of the app reaches the photos only through the file the store build replaces;
  - the camera check is only in the development server and the camera test build;
  - the camera test build refuses the real app's Supabase project, or none;
  - the store Android app never asks for the camera;
  - the CAMERA TEST Android app has its own identifier and name, and the camera, and is a debug build only;
  - the iOS project never asks for the camera;
  - Codemagic builds the TestFlight app as before, and the CAMERA TEST app apart from it.
- **`tests/browser/camera.test.ts` (12), from the corrections**, run with `npm run test:browser`. They use Chrome without a window, driven over its DevTools protocol (`tests/browser/chrome.ts`), with two fake cameras. The test's own server answers every database call, and Chrome resolves no other address. They're skipped if Chrome isn't installed.
  - the development server's headers;
  - the camera check: the back camera first, switching to the front one, taking, the preview, taking another and cancelling, with at most one camera on, and none once it's closed;
  - the camera check sends, downloads and saves nothing;
  - choosing a photo: no `capture` attribute, and "Choose another";
  - leaving: the app going to the background, the tab hidden, or the screen left, each turns the camera off, and it doesn't come back on;
  - refused, missing and lost cameras;
  - a photo turn offers the camera only while `private_camera` is on, and sends only on Send: one JPEG, with no Exif, at most 1280 pixels;
  - an open photo closes when the app goes to the background or the tab is hidden;
  - neither the website's build nor the store apps' build has the camera check, and the store build has no camera call;
  - the website's build shows no camera check at its address;
  - the camera works in a built camera test app, under its security policy;
  - with the deployed site's headers, the camera is blocked and only choosing a photo is offered.
- **`tests/jpeg.test.ts` (4):** the app and the database accept the same pictures and read the same size; both refuse anything that could carry more than the picture (Exif with GPS, XMP, IPTC, comments, thumbnails, hidden markers, trailing data, progressive, cut short); stripping takes out the metadata, and the database accepts the result; base64 is what the database decodes.

Existing tests changed only to include photos, none weakened:

- `truthOrDareContent.test.ts`: the photo prompts' counts and levels; only they mention photos; the segment is ready; the database refuses a photo prompt above level 2.
- `access.test.ts`: the two tables and seven functions.
- `restrictions.test.ts`: suspended players refused, and withdrawing, declining and reporting still allowed.
- `experiences.test.ts`: the switches in the feature list.
- `restrictions.test.ts`, from the corrections: `private_camera` in what a suspended player is offered.

**Also checked, outside the test suite:**

- **Concurrency.** The five races above, on a real PostgreSQL 17.12 server run only for this check, outside the project. They were run again on 23 December with all 42 migrations, and Modo Casal's six races passed again too.
- **Real browser pictures.** Seven JPEGs that Chrome made through the app's own code were accepted by both the app's and the database's checks, which agreed on every size:
  - four from the camera;
  - a 4000 × 3000 picture of noise, which came out at 1280 × 960 and 620 KB;
  - a 3024 × 4032 portrait photo, which kept its orientation;
  - a WebP.
- **The screens**, in Chrome on the local dev server with a fake camera and the database calls answered in the browser. They were checked at 320, 390, 662 and 1280 px, in all three languages, with no page errors:
  - the notice, agreeing, and waiting for the other player;
  - a photo turn, the camera on, the preview, and sending;
  - the other player's turn;
  - the list;
  - the viewer;
  - the report form.

  The camera was confirmed off after the photo was taken.

## Limitations

- **The brief wasn't available.** See [The brief](#the-brief).
- **No automatic image moderation.** It needs a paid provider. Reports reach moderators, who review them in the SQL editor; there's no moderation screen yet.
- **Screenshots can't be prevented**, anywhere. See [Screenshots](#screenshots).
- **Not in the store apps.** On phones, only the CAMERA TEST apps have it, and they haven't been tried on a real phone yet.
- **The deployed site blocks the app's camera** until `Permissions-Policy` is changed. Until then, players choose a photo instead.
- **"Ordinary photos only" can't be enforced by the software.** See [Security review](#security-review).
- **The camera's switch is for the app only.** A photo chosen another way is accepted as long as photos are switched on.
- **No two-account check yet.** The flows are tested on a database and in a browser, but not on two phones against the test project.
- **No notifications outside the app.** A waiting photo shows when the other player opens the game.
- **A deleted account takes its reported pictures with it.** The report stays, but not the picture. See the lawyer's items in [App stores and the law](#app-stores-and-the-law).

## What it needs before it can be used

1. **The migrations it builds on**, in order: the Friends migration, Milestone 2 Steps 6 and 7, then Milestone 3's `add_quiz`, `add_truth_or_dare`, `add_couples_mode` and `let_matches_join_couples_mode`.
2. **Applying both of its migrations**, `add_view_once_photos` then `harden_view_once_photos`, first to the test project, with approval, a verified backup and the usual checks.
3. **A decision on image moderation**: a provider (paid, needs approval), or keeping photos to games between people who already know each other.
4. **The lawyer's view** on the items in [App stores and the law](#app-stores-and-the-law), and **the privacy notice**: the report window, reports kept for moderators, and backups.
5. **The client's review** of the notice (`2026-12-22-draft`) and the twelve prompts.
6. **Allowing the camera on the site**: `camera=(self)` instead of `camera=()` in `Permissions-Policy`, in both `public/_headers` and `vercel.json`.
7. **Trying the camera on real phones**, with the CAMERA TEST apps and the camera check:
   - the front and back cameras, switching, taking, the preview, taking another, and cancelling;
   - refusing the permission, then allowing it in the settings;
   - going to the background with the camera on, and the camera light going off;
   - nothing in the gallery afterwards.

   For Android, install the APK. For iOS, it needs Apple's membership, Codemagic, a registered iPhone, the `.cameratest` identifier and the `supabase_camera_test` group.

8. **A two-account check on the test project**: agreeing, sending from a phone's camera, opening on another phone, opening twice, declining, taking back, a report, a block, and withdrawing.
9. **Turning on the switches**, `view_once_photos`, then `private_camera`. This is the project owner's decision.
10. **For the store apps, later:**
    - remove the photo screens from the store build's list in `src/lib/nativeBuild.ts`;
    - add the camera permission and purpose strings to the store apps, as the CAMERA TEST apps have them;
    - add `FLAG_SECURE` on Android for the viewer;
    - describe the feature to Apple.
