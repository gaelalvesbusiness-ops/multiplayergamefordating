# Profile changes

Milestone 2, Step 2. Written on 13 December 2026.

The Profile screen used to end with a placeholder: "Configurações: Suas preferências vão ficar aqui." In its place is a **Settings** section, where players choose their language, their country, whether to show it, and their availability. It also shows whether they're online. Everything else on the screen is as it was, and registration and the first profile set-up haven't changed: a player still only chooses a username and an avatar.

## Where things stand

| Status                   | What                                                                                                                                                                                                                 |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Completed and tested** | The settings section in three languages. Choosing a language, a country, whether to show it, and availability. Each is saved as soon as it changes and kept after reloading and logging in again. The online status. |
| **Completed and live**   | Saving country, show-country and availability uses [the new migration](database-migrations.md), now on the live project. On a project without it, the section says it can't save yet, and only the language works.   |
| **Stored, not used yet** | Country, show-country and availability are saved, but nothing reads them yet. Discovery, a later step, will. Nobody else can see them.                                                                               |
| **Not tested**           | Real phones. The settings with real accounts on the live project, where so far only the database has been checked ([still to do](testing-report.md#still-to-check-on-the-live-project)).                             |

## The settings

In order, on the Profile screen, under the account card. The section's heading says "Only you can see these choices."

### Language

A list of the three languages, each in its own name, and **Automatic**, which follows the device and says which language that gives, such as "Automatic: English". The same choice is in the header on every screen. [How the choice is kept and shared between devices](internationalization-implementation.md#by-hand) is in the implementation document.

### Country

Optional, and empty at first. "Only the country, never your city or where you are."

- **Searching:** players type part of a country's name. Capitals and accents don't matter, and the English name and the two-letter code also work. In Spanish, "peru" finds Perú, "Germany" finds Alemania, and "BR" finds Brasil.
- **The list:** all 249 countries and territories in ISO 3166-1, named in the app's language and in that language's alphabetical order. The browser provides the names, so they stay correct without the app keeping a list of names.
- **Flags:** each country shows its flag. Windows shows the two letters instead.
- **Keyboard:** the arrow keys move through the list, Enter chooses, and Escape closes it. Screen readers hear how many countries match.
- **Removing it:** a button clears the country.

The app never works out where a player is. It doesn't use their IP address or the phone's location, and it doesn't ask for location permission. Only what the player picks is saved.

### Show my country on my profile

Off at first, and greyed out until there's a country. "For now, only you can see your profile. This applies once others can see profiles."

### Availability

Three choices, shown as cards with an icon:

| Choice        | Says                                                      | Default |
| ------------- | --------------------------------------------------------- | ------- |
| **Available** | "I'd like invitations and to meet people."                | Yes     |
| **Busy**      | "I don't want invitations right now."                     |         |
| **Hidden**    | "I don't want to show up for people looking for players." |         |

Above them: "For now, this is only saved. It will apply once you can meet new players." Nothing acts on it yet. In particular, being busy doesn't stop a private invitation link from working. Players choose by clicking, or with the arrow keys.

### Connection

**Online** or **Offline**, with a green or grey dot. "Changes by itself with your connection to the game. It isn't the same as your availability."

This isn't a setting, and it isn't stored. It's online when the device has a connection and the app's existing live connection for the player (`player:<id>`, which already brought invitations and room changes) is open. No new connection was added. The room's own presence, which shows each player whether the other is in the room, is unchanged.

## Saving

- Each setting is saved as soon as it changes. "Saved." appears beside it, and is read out by screen readers.
- Changes are sent one at a time, in the order they were made, so several quick changes end with the last one.
- If saving fails, the setting goes back to what the database has, and the reason appears beside it, in the player's language.
- If the settings can't be loaded, the section says so, with a button to try again.
- Changes count towards the same limit as profile edits: 120 a minute and 2,000 a day, with moves in a game.

## What other players can see

Nothing new. In a room, the other player still gets only a username and an avatar. Country, show-country and availability can't be read by anyone but the player, through the app or through Supabase's API. When discovery is built, it will decide what to show, through its own functions, and respect show-country and availability.

## What wasn't added

Step 1 planned these for the public profile. They belong to discovery, so they wait for it:

- a short bio;
- the languages a player speaks, for matching;
- "available until";
- whether the player can be discovered at all.

As the brief asked, there's no new avatar customisation and no discovery or filtering by country.

## Files

| File                                                              | What changed                                                             |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------ |
| `src/components/profile/PlayerSettings.tsx`                       | New. The settings section.                                               |
| `src/components/profile/CountryPicker.tsx`                        | New. The country search.                                                 |
| `src/hooks/usePublicProfile.ts`                                   | New. Loads the settings, and saves each change.                          |
| `src/services/preferences.ts`                                     | New. Reads and saves the language, country and availability in Supabase. |
| `src/lib/countries.ts`                                            | New. The 249 codes, their names and flags, and searching them.           |
| `src/pages/ProfilePage.tsx`                                       | The placeholder is replaced by the settings section.                     |
| `src/components/games/GamesProvider.tsx`, `src/hooks/useGames.ts` | Share whether the existing live connection is open.                      |
