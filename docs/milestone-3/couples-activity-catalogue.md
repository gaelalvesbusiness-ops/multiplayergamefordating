# The couples activity catalogue ("Kama Sutra")

Updated 25 December 2026. **The requirement is not complete: everything new below is a draft awaiting the client's review, and nothing is client-approved.** The client asked for an illustrated catalogue of couples activities, in the spirit of a Kama Sutra. Their preference: realistic illustrations and suitable suggestions in the main app, and explicit content kept for a separate web experience, assessed on its own. This page says what's built, what was added on 24 and 25 December, and **what the client still has to decide, write or approve**. No artwork was copied from anywhere, and nothing explicit was written or drawn.

## Added on 25 December (local only, in no build sent to anyone)

All of it is on this computer, on branch `milestone-3-completion`. Migration 50 is on no project.

**A catalogue to browse**, from Modo Casal's challenges panel ("See the activity catalogue"), at `/couple/activities` (`src/pages/CoupleCataloguePage.tsx`):

- every open activity, each with its theme, collection, intensity, difficulty, estimated minutes and a "Draft" mark where it applies;
- filters for collection, theme, intensity, difficulty and (when the server can say) what the couple has done; they're kept in the address, so going back keeps them;
- each activity on a page of its own (`/couple/activities/<id>`): description, picture if any, steps, what it needs, where it comes from, how many times it was done or skipped and when it was last done, and previous/next within the filtered list ("2 of 12");
- restricted packs are never listed, and a restricted activity can't be opened by its address;
- it needs the couples challenges' switch (`couple_activities`), like the panel. Without migration 50 the list still works, with a quiet note that progress isn't shown by this server yet.

**Details for every activity, all 48 existing ones included:** `minutes` (2 to 60) and `needs` (16 kinds: privacy, space, music, paper, cushions, a candle, drinks, lotion, a scarf, a bath, a comb, scents, the sky, small things, a photo, planning). **These are proposals for the client to review, like the difficulties.** The words of the needs are in `NEED_CONTENT` (`levels.ts`), in three languages.

**A draft "Kama Sutra" collection of 12 activities** (`src/content/coupleActivities/packs/kamaSutra.ts`, `kama_sutra`), two per theme, levels 1 and 2 only:

- inspired by the Kama Sutra's non-sexual parts (its 64 arts, courtship, embraces named after plants, quarrels and making up): drawing portraits, finishing a verse, scents with eyes closed, combing hair, a garland as a gift, looking at the sky; **no sexual position and nothing explicit**; the test that refuses explicit, graphic or gendered words reads their steps and inspiration too;
- each has three steps and a line saying where it comes from, in Portuguese, English and Spanish;
- `draft: true`: shown only where drafts are shown (below), marked "Draft" on its card and page with a notice that it isn't reviewed or approved, and **never drawn in a session**: migration 50 inserts the pack with `is_active = false`.

**12 draft pictures**, one per draft activity (`src/assets/couple-activities-drafts/kama_sutra/*.webp`):

- original, drawn in code by `scripts/couple-activity-drafts.ts` (SVG, rendered to WebP by Chrome): an arch, burgundy, ruby and gold, symbolic motifs (moons, vines, a comb, a garland, two cups), **no bodies at all**;
- 1200 × 900, 30 to 54 KB each; each with a description in three languages;
- each carries the words "RASCUNHO · AGUARDA APROVAÇÃO DO CLIENTE" in the picture, and the app adds "Draft illustration, not yet approved" above it;
- `approved: false`. They aren't the realistic illustrations the client asked for. They show the layout and style until the client approves pictures or commissions an illustrator. SVG and PNG copies are in the local completion folder.

**Where drafts are shown** (`showsDrafts` in `src/lib/nativeBuild.ts`):

| Build                                                  | Draft collection and pictures              |
| ------------------------------------------------------ | ------------------------------------------ |
| `npm run dev`                                          | Shown                                      |
| TEST apps (`native-test`)                              | Shown (only on the TEST project's servers) |
| A website preview with `MULTIFULGAME_SHOW_DRAFTS=true` | Shown                                      |
| `npm run build` (the website)                          | **Absent** from the files                  |
| Store apps (`native`)                                  | **Absent** from the files                  |

Absent means the files are replaced at build time (`packs/leftOut.ts` and `draftIllustrationFiles.leftOut.ts`), as the restricted pack is in the store apps. Checked on 25 December: the store and website builds contain none of the drafts' words or pictures, only the id `kama_sutra`.

**Migration 50** (`20270101120000_add_couple_activity_catalogue.sql`, on no project):

- the draft pack and its 12 activities, off (`is_active = false`);
- `get_couple_activity_progress(couple_id)`: for each activity, how many times the couple did and skipped it, and when it was last done. Only for the two partners of an open couple, both of whom agreed to the challenges, while the switch is on and neither is suspended; it counts towards the `conversation` allowance. It returns counts only, no words.

**Tests** (all pass: 659 unit and database tests, 12 browser tests, `npm run check`):

- `tests/coupleActivitiesContent.test.ts`: 60 activities; every one has minutes and needs; the drafts have steps and inspiration in three languages; the database and the app agree, and the draft pack is off;
- `tests/coupleActivityCatalogue.test.ts`: no approved picture exists; the 12 draft pictures are 1200 × 900 WebP under 200 KB with no stray file; when a draft picture shows; the catalogue's filters and order;
- `tests/coupleActivityProgress.test.ts` (new): the counts; who is refused (a stranger, a logged-out visitor, a partner who hasn't joined, the switch off, a suspended player); the draft pack never drawn, even when both apps send it;
- `tests/nativeBuild.test.ts`: drafts only in the development server, the TEST apps and previews that ask for them;
- `tests/restrictions.test.ts`, `tests/access.test.ts`, `tests/featureSwitches.test.ts`: the new function and pack added to their exact lists.

**Browser journeys on the local backend** (`multifulgame-local-backend/journeys/journey-catalogue.mjs`): 38 of 38 on a database with 49 migrations (as the TEST project is), and 43 of 43 with migration 50, in English and Portuguese, at 390, 662 and 1280 px wide.

## What already exists, and was reused

Modo Casal's couples challenges ([couples-mode.md](couples-mode.md)) already do most of what a catalogue needs. All of it is verified on the test project (journey 13) and on this computer (journey D):

| Needed                        | How it works today                                                                                                                                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Categories                    | Six focuses: Conexão, Carinho, Conversa, Confiança, Conforto, Romance. Each partner chooses privately which they're open to                                                                                           |
| Titles and descriptions       | Every activity has both, in Portuguese, English and Spanish                                                                                                                                                           |
| Intensity                     | Three levels: Suave, Próximo, Íntimo. Each partner chooses privately; a session never goes past the lower choice                                                                                                      |
| Mutual consent                | Both agree to Modo Casal, then to the challenges. Either can leave at any moment, with no explanation                                                                                                                 |
| Random selection              | The server draws each card, from what both are open to, never one already done in the session                                                                                                                         |
| The wheel                     | Verdade ou Desafio's "Desafio para casais" segment draws from the same catalogue, when the two are in Modo Casal and together                                                                                         |
| The same card on both screens | Live (Realtime), with recovery after a lost connection                                                                                                                                                                |
| Skipping and changing         | "Pular" with no penalty, then the next card; the level can be lowered mid-session                                                                                                                                     |
| History                       | Earlier sessions and their counts, and Modo Casal's shared history                                                                                                                                                    |
| Phones                        | Laid out for 320 px wide and up                                                                                                                                                                                       |
| Restricted content            | Level 3 is only in restricted packs, which need both partners' strong age check and the 18+ area's agreement. The one restricted pack, `intimate`, is off in the database and left out of every Android and iOS build |

The catalogue today: **36 activities in the essentials pack** (levels 1 and 2), and 12 in the intimate pack (level 3, off). None is explicit; a test refuses explicit, graphic or gendered words in every language.

## Added on 24 December (in test.9, not in test.8)

- **Difficulty**, shown on each card next to the intensity: Fácil, Médio, Desafiador (`difficulty` in each activity; `DIFFICULTY_CONTENT` in `src/content/coupleActivities/levels.ts`).
  - **The 48 values given are a proposal**, from reading each activity, for the client to review. Essentials: 17 easy, 14 moderate and 5 challenging.
  - Difficulty is only shown. What can be drawn is still decided by the level and the focuses.
- **Intensity and difficulty marks** on the Modo Casal card (`src/components/couples/ActivityCardExtras.tsx`): two labels with dots, and a description on hover.
- **Picture support** (`src/content/coupleActivities/illustrations.ts`):
  - an activity can have an `illustration` (a description in three languages, the credit, and the client's approval);
  - its file goes in `src/assets/couple-activities/<pack>/<activity id>.webp`, which the build picks up;
  - the card shows it above the title, in Modo Casal and on the wheel's "Desafio para casais";
  - **a picture is shown only once approved and its file is there. Otherwise the card shows no picture, never a stand-in.** No placeholder is in any build;
  - only open packs can have pictures today. A restricted pack's pictures would need a file of their own, left out of the native builds like the pack itself.
- **Tests:** `tests/coupleActivityCatalogue.test.ts`, 5 tests:
  - every activity has a difficulty, and every difficulty is named in every language;
  - no picture exists yet, and no file waits without an activity;
  - an approved picture needs its file, its credit and three descriptions;
  - only open packs' folders are read;
  - nothing shows without approval, a file, or for a restricted pack.

## What is still needed before this requirement is complete

**0. The client's review of the 25 December drafts:** the 12 draft activities (keep, change or drop each), their 12 pictures (as a style, or to be replaced), and the proposed minutes and needs of all 60. [KAMA-SUTRA-CONTENT-REVIEW.md](local-completion/KAMA-SUTRA-CONTENT-REVIEW.md) lists them, in Portuguese. Once approved, a new migration turns the pack on (`is_active = true`), `draft` comes off in the app, and each approved picture moves to `src/assets/couple-activities/` with `approved: true`.

**1. The client's decision on what the catalogue is.** Two different things fit "Kama Sutra":

- **(a)** illustrated intimacy activities for the main app, non-explicit, like the essentials pack with pictures; or
- **(b)** sexual positions.

Only (a) fits the store apps. Google Play doesn't allow apps that "contain or promote sexual content". Apple allows "sensual or suggestive imagery" at an 18+ rating, but explicit content makes an app Unrated, which can't be published ([the store findings](../milestone-2/step-1/app-store-compliance.md)). (b) belongs to the separate web experience, which the client put aside to be assessed on its own. It isn't built and isn't part of this milestone's code. **Nothing here is postponed without the client's agreement.**

**2. The content** for each activity of the catalogue:

- its category (one of the six focuses, or new ones the client asks for);
- its intensity (1 to 3) and difficulty (1 to 3);
- a title and a description in Portuguese, English and Spanish;
- anything to take care of.

Written or approved by the client. For the main app it must be non-explicit, and level 3 stays restricted. A new pack also needs its rows in a new migration, off until reviewed; the catalogue test checks that the app and the database agree. **The client also needs to review the 48 proposed difficulties.**

**3. The illustrations**, one per activity that should have one:

- **original work**: commissioned from an illustrator or made with an image tool the project may use commercially, never copied;
- realistic, non-explicit, consistent with the avatar style the client chooses ([avatar-style-integration.md](avatar-style-integration.md)); adults only;
- 4:3, at least 1200 × 900 px, WebP, under 200 KB;
- a description of each in three languages, for players who can't see it;
- the credit and licence;
- **the client's approval, picture by picture.**

If the essentials pack is to be illustrated, these are the 36 files, each in `src/assets/couple-activities/essentials/` as `essentials.<name>.webp`:

| Focus     | Activities (level, difficulty)                                                                                                                                    |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Conexão   | `three_good_things` (1, 1), `eye_contact_minute` (1, 2), `first_impressions` (1, 1), `breathing_together` (2, 2), `soundtrack_for_two` (2, 2), `map_of_us` (2, 2) |
| Carinho   | `long_hug` (1, 1), `compliment_exchange` (1, 1), `hand_lines` (1, 1), `forehead_to_forehead` (2, 1), `head_in_your_lap` (2, 1), `kitchen_slow_dance` (2, 1)       |
| Conversa  | `best_and_hardest` (1, 2), `mirror_listening` (1, 2), `one_wish_this_week` (1, 1), `feeling_loved` (2, 2), `note_read_aloud` (2, 3), `zero_to_ten` (2, 3)         |
| Confiança | `guided_walk` (1, 2), `few_people_know` (1, 2), `small_promise` (1, 2), `lean_back` (2, 3), `share_a_worry` (2, 3), `felt_safe` (2, 2)                            |
| Conforto  | `cosy_corner` (1, 2), `drink_just_right` (1, 1), `comfort_signal` (1, 1), `hand_massage` (2, 1), `feet_in_your_lap` (2, 1), `quiet_together` (2, 1)               |
| Romance   | `first_date_again` (1, 3), `toast_to_us` (1, 1), `photo_with_a_story` (1, 1), `by_candlelight` (2, 2), `hidden_love_note` (2, 2), `kiss_on_the_hand` (2, 1)       |

For new activities, one file each, named by its id.

**4. For anything at level 3,** a decision on whether it can ever be in the native apps (today it can't), after the lawyer's view and each store's rules.

**5. A phone test** of the cards with pictures, once there are pictures.

**Classification:** awaiting client content approval (the decision, the drafts, the difficulties, minutes and needs) and external work (the illustrator, if realistic pictures are wanted). The code is done and tested on this computer. The catalogue and the drafts need test.10 and migration 50 on the TEST project (which needs the owner's approval) to be seen on a phone with progress; without migration 50, test.10 shows the catalogue without progress.
