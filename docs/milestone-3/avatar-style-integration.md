# Avatar style integration

24 December 2026. **The app is ready for one avatar style on every screen, and still shows the classic avatars.** The client hasn't chosen a style, and the pictures of the candidates don't exist ([the preview](../../src/dev/avatarPreview/), Modelo 1, semi-realistic 3D, recommended). Nothing about 3D customization, rigging, animation or 3D gameplay was built: that's the next milestone. Intimate anatomical customization stays out of scope.

## What was done

**One place decides every avatar picture.** `src/lib/avatarStyles.ts` names the look (`SELECTED_AVATAR_STYLE`, `classic` today), and `src/lib/avatars.ts` takes every picture from it. Every screen already gets its avatar from `avatars.ts`, through `findAvatar()` and `AvatarPicture`, so changing the look changes all of them together:

| Screen                   | Where the avatar is                                                        |
| ------------------------ | -------------------------------------------------------------------------- |
| Registration and Profile | The picker (`AvatarPicker`), the player card (`PlayerCard`), `ProfileForm` |
| Discover                 | `SwipeCard`, `MatchCelebration`                                            |
| Matches                  | `MatchesPage`, `AreaPage`                                                  |
| Flirting and talking     | `TalkPage`, `ResponseList`                                                 |
| Friends                  | `FriendsPage`, `SafetySettings`                                            |
| Card games               | `TurnSeat` (classic deck), `SeductionTable` (Cartas da Sedução)            |
| Entre Nós                | `QuizPage`, `QuizSessionPage`, `NewQuizPage`                               |
| Verdade ou Desafio       | `TruthOrDarePage`, `TruthOrDareGamePage`, `NewTruthOrDarePage`             |
| Modo Casal               | `PartnerHero`, `CoupleOnboarding`, `CoupleInvitePage`                      |
| Others                   | `HomeScene`, `ExperiencePage` (the 18+ area)                               |

**Two looks are never mixed.** A look is used only if all 12 of its pictures are there. With one missing, every screen keeps the classic look, and the tests fail. A player's choice is saved as the avatar's id (`amber` … `luna`), so it carries over to the new look, with nothing to migrate.

**The existing avatars are kept** as they are, in `src/assets/avatars/`, and are what every player sees.

**Tests:** `tests/avatarStyles.test.ts`, 5 tests:

- the 12 ids are the database's, the classic files' and the app list's;
- no file outside `avatars.ts` imports an avatar picture;
- the classic look stays selected and complete;
- a look shows only with all 12 pictures, and similar names don't count;
- the folder for other looks holds only complete looks.

## The exact files needed

For the chosen style, **12 pictures, one per avatar**, in a folder named after the style, for example `modelo-1`:

```
src/assets/avatars/styles/modelo-1/amber.webp
src/assets/avatars/styles/modelo-1/basil.webp
src/assets/avatars/styles/modelo-1/cleo.webp
src/assets/avatars/styles/modelo-1/dune.webp
src/assets/avatars/styles/modelo-1/ember.webp
src/assets/avatars/styles/modelo-1/frost.webp
src/assets/avatars/styles/modelo-1/grove.webp
src/assets/avatars/styles/modelo-1/haze.webp
src/assets/avatars/styles/modelo-1/indie.webp
src/assets/avatars/styles/modelo-1/jet.webp
src/assets/avatars/styles/modelo-1/koa.webp
src/assets/avatars/styles/modelo-1/luna.webp
```

Each picture should be:

- a portrait, **4:5**, at least 640 × 800 px, WebP, under 150 KB. Screens show it cropped to 4:5, from small thumbnails in lists to the profile card;
- **an adult**, fully clothed, with a plain or softly blurred background, so it still reads as a small thumbnail;
- the same character as the classic avatar with that id, or a new cast of 12 the client approves. The descriptions in `profile.avatars`, in all three languages, then need to match the new pictures;
- original work the project may use commercially. The prompts are in `C:\Users\root\Documents\multifulgame-avatar-preview\PROMPTS-PARA-AS-IMAGENS.md`.

**Before that, the 12 concept images** for the preview (2 characters × 3 styles × portrait and full body) are needed for the client to choose. They're listed in `src/dev/avatarPreview/art/README.md`. None exists yet: there's no image tool on this computer.

## Then, to switch

1. Put the 12 files in the folder above.
2. In `src/lib/avatarStyles.ts`, set `SELECTED_AVATAR_STYLE` to the folder's name.
3. Update the 12 descriptions in `src/i18n/locales/*/profile.ts`.
4. Run `npm run check` and `npm test`, and look at the screens at phone sizes.
5. Build a new TEST app: the pictures are part of the app.

No database change is needed.

**Classification:** awaiting client content approval (the style) and external work (the pictures). The integration code is done and tested on this computer; it's in test.9 and changes nothing visible there.

## Added on 25 December: vector concept drafts (nothing in the app)

`scripts/avatar-concepts.ts` draws, in code, a concept for each of the 12 avatar ids, in the burgundy-and-gold presentation:

- **Concepts 01 and 02 are the initial ones:** `amber` (feminine) and `basil` (masculine), each with a portrait (4:5) and a full-body picture (2:3).
- **Concepts 03 to 12 are provisional:** portraits in the same direction.
- **Each keeps what identifies its classic avatar** (hair, beard, glasses, scarf), so a player's saved choice still looks like the same person.
- **All are adults and fully clothed,** with "RASCUNHO" on every picture.

They are flat vector drafts of the direction (cast, clothes, colours, framing), not the final finish, and the client hasn't approved any of them.

- **Output:** `node scripts/avatar-concepts.ts --out <folder>`. It refuses any folder inside `src/`.
- **What it writes:**
  - SVG sources;
  - PNG portraits (1080 × 1350) and full-body pictures (1024 × 1536);
  - WebP at 640 × 800, 13–21 KB, in the format the app needs but not in it;
  - three boards;
  - `inventario.json`, with every file's size and SHA-256.
- **This run:** `C:\Users\root\Documents\multifulgame-current-milestone-local-completion\AVATAR-CONCEPTS\`.
- **For the client:** [local-completion/AVATAR-CONCEPT-REVIEW.md](local-completion/AVATAR-CONCEPT-REVIEW.md), in Portuguese.

`SELECTED_AVATAR_STYLE` stays `classic`, and `src/assets/avatars/styles/` stays empty. No reference images from the client were found on this computer.
