# The avatar creator

Milestone 2, remaining features. Written on 25 December 2026. Back to [the overview](README.md).

Players can build their own avatar from parts, in place of one of the 12 portraits. **Switched off** with the `avatar_creator` switch, and applied to no project. When it's off, every player shows their portrait, and saved avatars wait unchanged.

**Non-intimate by design.** The avatar is a head and shoulders, always clothed. No part changes the body, and there is no nudity or anatomy option. Intimate anatomical customization stays outside this milestone, as agreed.

## What players can do

At **Profile → Create your avatar** (`/profile/avatar`). Once an avatar is saved, the button says **Edit your avatar**.

- **The preview** at the top shows the avatar as others will see it. Under it, who sees it: "Your matches, friends and partner see it, and so do players discovery shows you to. Everyone else sees your portrait."
- **13 choices,** each a row of buttons:
  - background, skin tone (8), face, eyes, eye colour, eyebrows, mouth;
  - hair (10 styles), hair colour, facial hair;
  - outfit, outfit colour, accessory.

  Each button has a name in all three languages, so a screen reader reads "Hair: Curly", never a code.

- **Locked parts** show which pack they come with:
  - the gown, tuxedo and velvet jacket come with the Evening pack;
  - pearls, the gold chain, hoops and the two kinds of glasses come with the Jewellery pack;
  - Premium unlocks both packs.

  Each pack's locked parts link to [the shop](shop.md). While the shop is off, locked pack parts aren't shown at all.

- **Save avatar**, and **Use my portrait instead**, which deletes the saved avatar. The portrait the player chose stays theirs either way.

| Phone                                                | 662 px                                       | The profile after saving                          | Seen by a match                                      |
| ---------------------------------------------------- | -------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------- |
| ![The creator](screenshots/avatar-creator-phone.png) | ![Wider](screenshots/avatar-creator-662.png) | ![Profile](screenshots/profile-custom-avatar.png) | ![Matches](screenshots/match-sees-custom-avatar.png) |

The screenshots come from the local backend, with made-up accounts. The Evening pack had been bought with the test store, which unlocked the gown.

## Who sees a custom avatar

The database decides (`get_avatar_looks`); the app only draws what it's given. A player's custom avatar is shown to:

- the player themselves;
- their active matches;
- their friends;
- their linked Modo Casal partner;
- players that discovery would show them to.

**Nobody else**, and **no one** while either player is blocked by the other or either is suspended. Everyone else sees the player's portrait, as before. A request for more than 100 players at once is refused.

**Where it's drawn:** wherever the app shows a large portrait of a player:

- profile;
- discovery cards;
- Matches, a match's page, the match celebration;
- Friends, the partner's card;
- the game screens of Entre Nós and Verdade ou Desafio;
- talks and experiences.

Small round icons keep the portrait. These are the card table's seats, the answers list, the blocked players list and the home scene.

## What the database checks

- **A look is one known part for every slot,** and nothing else. Anything else is refused as `invalid_avatar_look`.
- **A part from a pack the player doesn't own** is refused as `item_not_owned`.
- **If a player stops owning a part** (Premium ended, or a refund), others see the slot's first free part in its place. The saved look is kept, and comes back if they own it again.
- **Avatars go with the account** when it's deleted.

## The art

**A placeholder.** The parts are flat drawn layers (`src/components/profile/CustomAvatar.tsx`, one SVG, 400 × 500), made so the creator could be built and tested now. They don't match the premium portraits' finish.

The names of the slots and parts are fixed in the database (`private.avatar_parts`) and in `src/lib/avatarParts.ts`. So new art can replace the drawings part by part, with no change to the database or the screens. Commissioning that art, or a 3D version, is a later decision: the advanced 3D milestone hasn't started.

## Files

- **Database:** `supabase/migrations/20270102130000_add_avatar_creator.sql`.
- **App:**
  - `src/lib/avatarParts.ts`;
  - `src/services/avatarLooks.ts`, `src/hooks/useAvatarLook.ts`;
  - `src/components/profile/CustomAvatar.tsx`, `src/components/profile/AvatarPicture.tsx`;
  - `src/pages/AvatarCreatorPage.tsx`.
- **Texts:** `src/i18n/locales/*/avatarCreator.ts`.
- **Tests:** `tests/avatarCreator.test.ts` (9).
