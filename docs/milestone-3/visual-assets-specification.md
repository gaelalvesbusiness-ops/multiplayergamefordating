# Visual assets still needed for this milestone

24 December 2026. Two sets of pictures are missing: the **avatars** in the client's chosen style, and the **illustrations** for the couples activity catalogue. The app's code for both is done and tested, and shows nothing in their place: no placeholder artwork exists or is shipped. Details behind this page: [avatar-style-integration.md](avatar-style-integration.md) and [couples-activity-catalogue.md](couples-activity-catalogue.md).

**For every picture, in both sets:**

- original work the project may use commercially: commissioned, or made with an image tool whose licence allows it, never copied from another app, book or site. Keep the licence and the credit;
- **adults only**, fully clothed, nothing explicit;
- no text, logo, watermark or signature in the picture;
- the files' metadata (location, camera, the tool's prompt) stripped before they're added.

There is no image tool on the development computer. The pictures have to come from outside; the developer only checks, converts and integrates them.

## 1. Avatars

### First: the 12 concept images, for the client to choose a style

The client chooses between three styles on a comparison page (the recommendation is Modelo 1, semi-realistic 3D). The page waits for these 12 images: 2 characters × 3 styles × a portrait and a full body. They're only for choosing, and never go into an app.

| File name (`.png`, `.webp` or `.jpg`) | Shape and size           |
| ------------------------------------- | ------------------------ |
| `modelo-1-feminino-retrato`           | 4:5, e.g. 1080 × 1350 px |
| `modelo-1-feminino-corpo`             | 2:3, e.g. 1024 × 1536 px |
| `modelo-1-masculino-retrato`          | 4:5                      |
| `modelo-1-masculino-corpo`            | 2:3                      |
| `modelo-2-feminino-retrato`           | 4:5                      |
| `modelo-2-feminino-corpo`             | 2:3                      |
| `modelo-2-masculino-retrato`          | 4:5                      |
| `modelo-2-masculino-corpo`            | 2:3                      |
| `modelo-3-feminino-retrato`           | 4:5                      |
| `modelo-3-feminino-corpo`             | 2:3                      |
| `modelo-3-masculino-retrato`          | 4:5                      |
| `modelo-3-masculino-corpo`            | 2:3                      |

- **Folder:** `C:\Users\root\Documents\multifulgame-avatar-preview\arte\` (the package's tool copies them to `C:\Users\root\Documents\Multifulgame\src\dev\avatarPreview\art\` and takes the screenshots for the client).
- **Prompts** for each: `C:\Users\root\Documents\multifulgame-avatar-preview\PROMPTS-PARA-AS-IMAGENS.md`.

### Then: the 12 avatar pictures, for the chosen style

One picture per avatar the players choose from. The names are fixed: they're the ids saved on every account.

| #   | File         | #   | File         | #   | File         |
| --- | ------------ | --- | ------------ | --- | ------------ |
| 1   | `amber.webp` | 5   | `ember.webp` | 9   | `indie.webp` |
| 2   | `basil.webp` | 6   | `frost.webp` | 10  | `jet.webp`   |
| 3   | `cleo.webp`  | 7   | `grove.webp` | 11  | `koa.webp`   |
| 4   | `dune.webp`  | 8   | `haze.webp`  | 12  | `luna.webp`  |

| Requirement  | Value                                                                                                                                                                                           |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Format       | **WebP** in the app (the app reads only `.webp`). PNG or JPG are fine to deliver: the developer converts them                                                                                   |
| Aspect ratio | **4:5**, portrait                                                                                                                                                                               |
| Size         | At least **640 × 800 px**; **960 × 1200 px** recommended, so they stay sharp on the Discover card of large phones. Under **150 KB** each, after conversion                                      |
| Background   | **Opaque**, plain or softly blurred, dark and warm enough to sit on the app's wine and velvet tones. No transparency                                                                            |
| Framing      | Head and shoulders, the face centred, with space above the head. Large views show the whole 4:5 picture; small ones (36 to 48 px) cut a **circle from the centre**, so the face must read there |
| Consistency  | The same light, angle and finish for all 12, so the list looks like one set                                                                                                                     |
| Cast         | The 12 characters of the classic avatars, or a new cast of 12 the client approves                                                                                                               |

- **Destination folder**, named after the style, for example `modelo-1`: `C:\Users\root\Documents\Multifulgame\src\assets\avatars\styles\modelo-1\`. It doesn't exist yet: create it.
- **The existing avatars stay** in `C:\Users\root\Documents\Multifulgame\src\assets\avatars\` and keep being shown until the switch.

### Integrating them

1. Check each picture against the rules above. Convert to WebP, 4:5, under 150 KB, metadata stripped.
2. Save the 12 with the exact names in the style's folder. **All 12 or none**: with one missing, the app keeps the classic look everywhere.
3. In `src/lib/avatarStyles.ts`, set `SELECTED_AVATAR_STYLE` to the folder's name (`'modelo-1'`).
4. Rewrite the 12 avatar descriptions, for players who can't see them, in `src/i18n/locales/pt-BR/profile.ts`, `en/profile.ts` and `es/profile.ts`.
5. **Add `object-cover`** to the three round thumbnails that don't have it yet: `src/components/cardGame/TurnSeat.tsx`, `src/components/seductionCards/SeductionTable.tsx` and `src/components/responses/ResponseList.tsx`. The classic pictures are square, so they look right today; a 4:5 picture would be squashed in a circle without it.
6. Update the test that says the classic look stays until the client approves another (`tests/avatarStyles.test.ts`). It fails on purpose when the look changes.
7. `npm run check`, `npm test` and `npm run test:browser`; look at Discover, Profile, the card tables and the written answers at phone sizes.
8. Build a new TEST app: the pictures are part of the app. No database change is needed: each account keeps its avatar's id.

## 2. The couples activity catalogue ("Kama Sutra")

### What exists

The catalogue is Modo Casal's couples challenges: **48 original activities**, none explicit, each with a title and a description in Portuguese, English and Spanish.

| Pack                    | Activities                | Shown today                                                                                                                                                      |
| ----------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `essentials` (open)     | **36**, intensity 1 and 2 | In Modo Casal, and on Verdade ou Desafio's "Desafio para casais"                                                                                                 |
| `intimate` (restricted) | 12, intensity 3           | Off in the database, and left out of every Android and iOS app. **It can't have pictures today**: that would need its own decision, the lawyer, and its own file |

Each activity has:

- **a category**, one of six: Conexão, Carinho, Conversa, Confiança, Conforto, Romance (6 activities each in `essentials`);
- **an intensity**: 1 Suave, 2 Próximo, 3 Íntimo;
- **a difficulty**: 1 Fácil, 2 Médio, 3 Desafiador. New in test.9, and a proposal for the client to review (essentials: 17, 14 and 5).

The card shows a picture **only** when the activity has one that the client approved and its file is in the app; otherwise it shows the text alone. The 36 file names, with each activity's intensity and difficulty, are in [couples-activity-catalogue.md](couples-activity-catalogue.md#what-is-still-needed-before-this-requirement-is-complete).

### The illustrations

| Requirement   | Value                                                                                                              |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| Format        | **WebP** in the app. PNG or JPG are fine to deliver: the developer converts them                                   |
| Aspect ratio  | **4:3**, landscape                                                                                                 |
| Size          | At least **1200 × 900 px**, under **200 KB** each after conversion                                                 |
| Content       | Realistic, non-explicit, two adults, fully clothed, showing the activity. Consistent with the chosen avatar style  |
| Background    | Opaque, uncluttered. The card shows the whole picture across its width, with rounded corners                       |
| With each one | A short description in Portuguese, English and Spanish (for players who can't see it), the credit, and the licence |
| Approval      | **The client approves each picture** before it's added                                                             |

- **File name:** the activity's id, for example `essentials.three_good_things.webp`.
- **Destination folder:** `C:\Users\root\Documents\Multifulgame\src\assets\couple-activities\essentials\`. It doesn't exist yet: create it.

### How many to start with

**A pilot of 6**, one per category (one level-1 activity each), to settle the style and the approval process on a TEST app. Then **the other 30**, so that all 36 `essentials` cards have one before real players see them: a pack where only some cards have a picture looks unfinished.

### Integrating them

1. Check each picture against the rules above. Convert to WebP, 4:3, under 200 KB, metadata stripped.
2. Save it with its activity's id as the name in the `essentials` folder.
3. In `src/content/coupleActivities/packs/essentials.ts`, give that activity `illustration: { alt: { 'pt-BR': …, en: …, es: … }, credit: '…', approved: true }`, only once the client approved that picture.
4. Update the test that says no activity has a picture yet (`tests/coupleActivityCatalogue.test.ts`). It fails on purpose when the first picture arrives. The other catalogue tests then check that every approved picture has its file, credit and three descriptions, and that no file waits without an activity.
5. `npm run check` and `npm test`; look at the cards in Modo Casal and on the wheel, at phone sizes.
6. Build a new TEST app. No database change is needed for pictures of existing activities. New activities would need a new migration, off until reviewed.

### The client's decisions, still open

1. **What "Kama Sutra" means here:** illustrated, non-explicit intimacy activities in the main app (this catalogue), or sexual positions. Only the first fits the store apps; the second belongs to the separate web experience the client put aside, which isn't part of this milestone.
2. **Text only, illustrations, or both.**
3. **Who makes the illustrations**, and under which licence.
4. **The style**: realistic, consistent with the avatar style, which the client hasn't chosen yet. Choosing the avatar style first is simplest.
5. **The 48 proposed difficulties**: agree, or change.
6. **New activities or categories**, if any: the client writes or approves them, in three languages.
7. **The intimate pack (intensity 3)**: whether it can ever be in the native apps, after the lawyer and each store's rules. Today it can't.
8. **Whether the catalogue must be in the iPhone app.**
9. **Each picture's approval.**

## Not part of this milestone

3D avatars, rigging, animation, 3D gameplay and character customization are the next milestone. Intimate anatomical customization is out of scope.
