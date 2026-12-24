# The couples activity catalogue ("Kama Sutra")

24 December 2026. **The requirement is not complete.** The client asked for an illustrated catalogue of couples activities, in the spirit of a Kama Sutra. Their preference: realistic illustrations and suitable suggestions in the main app, and explicit content kept for a separate web experience, assessed on its own. This page says what's built, what was added today, and **exactly what content and artwork are still needed**. No illustration, position or new activity was written or drawn, and no artwork was copied from anywhere.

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

**Classification:** awaiting client content approval (the decision, the content, the 48 difficulties) and external work (the illustrator). The code for it is done and tested on this computer. It needs test.9 to be seen on a phone.
