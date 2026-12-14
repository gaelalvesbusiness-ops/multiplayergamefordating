# Discovery

Milestone 2, Step 3. Written on 14 December 2026.

How players find each other: who appears, what others see, and how the Discover screen works. [Matching](matching-architecture.md) covers what happens after a like.

## Who sees the Discover screen

The database works out each player's status every time the app asks, with `get_discovery_status()`. The app only shows it.

| Status               | When                                                                               | What the player sees                                                            |
| -------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `profile_incomplete` | No username or avatar yet                                                          | "Finish your profile first", with a link to Profile                             |
| `closed`             | Discovery is switched off for everyone. **This is how it starts.**                 | "Discovery isn't open yet. It opens once age verification is ready."            |
| `restricted`         | The player is suspended or banned                                                  | "Discovery isn't available on your account." Nothing says why, or for how long. |
| `unverified`         | No age check has been passed, or it has expired or been revoked                    | "For verified adults only." There's nothing to click to claim it.               |
| `not_opted_in`       | Verified, but hasn't chosen to appear, or hasn't said which languages they talk in | [The opt-in screen](#choosing-to-appear)                                        |
| `ready`              | Can use discovery                                                                  | The deck                                                                        |

The statuses are checked in that order. While discovery is switched off, every player is `closed` or `profile_incomplete`, whatever else is true.

After logging in, a `ready` player lands on Discover. Everyone else lands on Play, as before Step 3. The Discover and Matches tabs appear only for players who are `ready` or `not_opted_in`. Typing the address of Discover still works for anyone, and shows the right message.

![Discovery while it's switched off](screenshots/after-phone-discover-closed.png) ![An unverified player](screenshots/after-phone-discover-unverified.png)

## Choosing to appear

Nobody appears in discovery until they choose to. Existing players start out of it.

![Choosing to appear](screenshots/after-phone-opt-in.png)

- **Languages they talk in.** Players tick at least one of Português, English and Español. This is separate from the app's language: someone using the app in English may well talk in Portuguese. The app suggests the language it's in, and nothing more. The database also accepts `ja`, `fr`, `de` and `it` for later, without a new migration.
- **Appearing.** "Show me" saves both at once. The database refuses to make a player discoverable without at least one language (`languages_needed`).
- **Hiding again.** In Profile, "Show me in discovery" turns it off. A hidden player keeps their matches, can still open the Matches screen, and can turn it back on at any time.
- **Availability** from Step 2 still applies. Only players who are **Available** appear. **Busy** and **Hidden** players don't. In the settings, a note explains this when a player isn't Available.
- **Online.** "Show when I'm online" is off by default. When it's on, others see "Online" if the player's app has read their cards or matches in the last 5 minutes. The app reads their matches about once a minute while it's open and in front, so in practice it means the app is open. The time itself is never shown, and nothing records activity anywhere else.

These settings are in Profile, under **Discovery**, with the Step 2 settings. They save as they change, like those.

![The settings in Profile](screenshots/after-phone-profile.png)

## Who appears

`private.find_candidates()` decides, on every request. A player appears to someone else only if all of this is true:

| Rule                                                                               | Checked by                                  |
| ---------------------------------------------------------------------------------- | ------------------------------------------- |
| Discovery is switched on                                                           | `private.discovery_is_open()`               |
| They've chosen to appear, and said which languages they talk in                    | `public_profiles.discoverable`, `languages` |
| They're Available, not Busy or Hidden                                              | `public_profiles.availability_status`       |
| Their profile is finished, and they aren't suspended or banned                     | `private.in_good_standing()`                |
| A trusted service has recorded that they passed an age check, which hasn't expired | `private.is_verified_adult()`               |
| Neither has blocked the other                                                      | `private.blocked_between()`                 |
| They've never been matched, even if the match has ended since                      | `public.matches`                            |
| The asking player hasn't liked them, or skipped them in the last 30 days           | `public.discovery_actions`                  |
| They aren't the asking player                                                      |                                             |
| They match the asking player's filters                                             | `public.discovery_preferences`              |

The asking player must pass the same checks themselves. A deleted account has no profile, so it can't appear.

## What a card shows

![A card](screenshots/after-phone-deck.png)

| Shown                      | When                                                         |
| -------------------------- | ------------------------------------------------------------ |
| Avatar and username        | Always                                                       |
| Available                  | Always: only available players appear                        |
| Online                     | Only if they allow it, and were active in the last 5 minutes |
| Country, with its flag     | Only if they've chosen to show it                            |
| The languages they talk in | Always: it's what they chose to appear with                  |
| "Talks in your language"   | When they share one with the asking player                   |

Nothing else is ever sent to the app: no age, date of birth, email, last active time, or private country. The database builds each card itself, so the app can't ask for more.

## The order

Players who share one of the asking player's languages come first. Within that, the order is shuffled differently for each player and each day, so everyone sees a different order, and it doesn't change every time the screen opens.

## The deck

`src/components/discovery/DiscoveryDeck.tsx`.

- **Pages.** The app asks for 10 cards at a time, and for more when 3 are left. It tells the database which cards it already has (the last 100), so a new page has new players. The database refuses more than 20 at a time, or a list of more than 100.
- **Liking and skipping.** Three ways, which do the same:
  - the **Like** and **Skip** buttons, round, under the card;
  - **dragging** the card right to like or left to skip, by at least 96 pixels, with a "Like" or "Skip" stamp that grows as it moves. Less than that and the card settles back. The card can still scroll the page up and down;
  - the **right and left arrow keys**, when nothing else on the page has the keyboard and no dialog is open. The Like and Skip buttons name their keys for assistive technology, and a line under the card says the keys and buttons do what dragging does.
- **What's announced.** Each button's name includes the player's name, such as "Like Bia". After each decision, screen readers hear "You liked Bia." or "You skipped Bia."
- **If it fails.** A like or skip that the database refuses brings the card back, with a message. If the player can no longer be shown (`player_unavailable`), for example because they've just hidden themselves, the card simply goes.
- **Reduced motion.** When the device asks for less motion, cards change without flying off or springing back.
- **The keyboard keeps its place.** After a like or skip by button or arrow key, focus stays on Like, for the next card. While a card flies off, the buttons say they're unavailable but keep focus. Opting in moves focus to the top of the cards; changing or clearing a filter leaves it on the filter. Tab goes Skip, Like, Random player, Report, then the filters. Tested with the keyboard alone: see [the testing report](testing-report.md#keyboard-only).

### The random pick

"Random player" asks `get_random_candidate()` for one eligible player, chosen at random from everyone who'd appear in the deck, and puts them on top, marked "Random pick". It's for players with nobody in mind. It only shows a card: nothing is saved, and liking still has to be mutual.

![A random pick](screenshots/after-phone-random.png)

### Reporting from a card

**Report**, under the card, opens the report form without leaving the deck, and moves focus to it. Escape or Cancel closes it, and focus goes back to Report. After sending, the card goes, and the confirmation takes focus so screen readers read it. If the player also blocked them, they're gone for good. Otherwise they're skipped. See [reporting](security-and-privacy.md#reporting).

![Reporting from a card](screenshots/after-phone-report-form.png)

### Loading, empty and failed

| State            | What the player sees                                                                                                     |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Loading          | A card-shaped space saying "Loading…", announced to screen readers                                                       |
| Nobody left      | "No one new right now. Come back later to see who's joined." and **Look again**. With filters on, a hint to change them. |
| Couldn't load    | The reason, and **Try again**. Cards already shown stay.                                                                 |
| Asking too often | "Too many requests", from the limits below. It passes after a minute.                                                    |

![Nobody left](screenshots/after-phone-deck-empty.png)

## Filters

Beside the deck on a large screen, and behind **Show filters** on a phone.

- **Talks in:** any language, or only players who talk in Português, English or Español.
- **Country:** anywhere, or only players who **show** that country. A player who keeps their country private never matches any country filter. So a filter can't reveal it, even by elimination.
- **Clear filters** goes back to any language, anywhere.

Filters are saved in the database (`discovery_preferences`), with the player's other settings, so they follow the player to other devices. Nobody else can read them. Changing a filter starts the deck again.

There's no distance or location filter, and the app never asks for the device's location.

![A country filter with nobody to show](screenshots/after-phone-deck-filtered-empty.png)

## Limits

Counted for each player, in the database. A request that's refused isn't counted.

| Kind      | What counts                                  | A minute | A day |
| --------- | -------------------------------------------- | -------: | ----: |
| Browsing  | Loading cards, a random pick, or the matches |       60 | 2,000 |
| Deciding  | Liking or skipping                           |       60 | 1,000 |
| Liking    | Liking only, as well as the above            |       30 |   200 |
| Safety    | Blocking, unblocking or removing a match     |       20 |   200 |
| Reporting | Reporting a player                           |        3 |    10 |
| Settings  | Changing discovery settings or filters       |       30 |   500 |

These are separate from Step 2's limit on profile edits and game moves. They're in `private.take_allowance()`, in `20261214120000_add_eligibility_checks.sql`. A new migration can change them.

## In each language

Every text is in Portuguese, English and Spanish, and `npm run check` makes sure none is missing. The screenshots below were taken with the app set to each language.

| Português                                                             | Español                                                         |
| --------------------------------------------------------------------- | --------------------------------------------------------------- |
| ![Discover in Portuguese](screenshots/after-phone-discover-pt-BR.png) | ![Discover in Spanish](screenshots/after-phone-discover-es.png) |
