# Visual identity

Multiplayergame for dating should feel like an evening out for two adults: warm, sensual and quietly premium, like a good wine bar, not a children's card game or a business tool. The client asked for red, burgundy or wine. In Milestone 3 they asked to keep the warm reds but drop the floating hearts and romantic animations, which felt too cute. So the app now uses ruby, burgundy and dark wine with restrained gold, on clean, still backgrounds, and leaves the decoration out.

The earlier looks, for the record: a darker wine-black design on 13 December 2026, replaced the same day as too heavy; then a bright, flirty ruby with drifting hearts, sparkles and bursts of hearts, used until Milestone 3, Step 1 (22 December 2026).

Every colour, font, corner and shadow is a token at the top of `src/styles/index.css`. Use the tokens, not new colours. To see them together, run the dev server and open http://localhost:5173/style-guide.

## Palette

The token names `velvet` and `ivory` come from the first version. Their values changed with each look, but the names were kept so that every screen didn't have to change.

| Token        | HEX       | Use                                                                         |
| ------------ | --------- | --------------------------------------------------------------------------- |
| `velvet-950` | `#170509` | The darkest shade: the edge of the screen, the phone tab bar                |
| `velvet-900` | `#2b0a12` | The background behind every screen, and the browser and status bar colour   |
| `velvet-800` | `#3d0f1a` | An avatar that hasn't been chosen yet, the back of a card                   |
| `velvet-700` | `#561626` | One theme's room in the 18+ area                                            |
| `velvet-600` | `#742035` | Scroll bars, the icon in an avatar that hasn't been chosen                  |
| `velvet-200` | `#f0d3d6` | Secondary text on the background                                            |
| `velvet-100` | `#fcf1f0` | Main text on the background                                                 |
| `ivory`      | `#fffaf5` | Cards: forms, game cards and anything to read. A warm white, not pure white |
| `ivory-tint` | `#f8eee8` | Fields being typed in, choices, the other player's messages                 |
| `ivory-edge` | `#ecdad2` | Lines and outlines on ivory                                                 |
| `field`      | `#a07d84` | Field borders                                                               |
| `ink`        | `#2a0b12` | Text on ivory                                                               |
| `ink-muted`  | `#6c4a51` | Secondary text on ivory                                                     |
| `wine`       | `#6f1024` | Dark wine: icon medallions, the end of the main gradient                    |
| `crimson`    | `#a3172f` | Ruby, the brand red: your messages, counts, red on ivory (links, ticks)     |
| `scarlet`    | `#c22434` | A warm red: the start of the main gradient                                  |
| `flame`      | `#e8606b` | A light ruby, readable on the dark background: connection warnings          |
| `blush`      | `#e7b9bc` | Dusty rose: quiet outlines on hover                                         |
| `champagne`  | `#d6b77c` | Restrained gold: hairlines, frames, eyebrows, icons in medallions, "&"      |
| `online`     | `#34d399` | Someone is in the room, or available                                        |
| `heart`      | `#b42033` | Errors, and the challenge card's label                                      |
| `diamond`    | `#7a1f4b` | The question card, a deep plum so it differs from challenges                |
| `club`       | `#047857` | Success and "open"                                                          |

**Gradients.** `passion-gradient` runs from scarlet through crimson to wine, at an angle. It's only for the main action on a screen (the primary button) and a few states, such as Tic-tac-toe's winning line. Secondary buttons are a quiet outline: on the background, a light edge; on ivory, a crimson one. `gold-frame` draws a gold hairline around profile cards, game cards and the companion's picture. `gold-text` is for a few large words in gold.

**Medallions.** An icon that marks a kind of thing, such as the conversation or the flirt on a match's screen, sits in a round wine medallion with a gold icon and a faint gold ring. There's one style for all of them, so no screen has a rainbow of icon tiles.

### Light and colour

The background (`Backdrop`, the `velvet-sky` class) is still: a soft ruby light at the top fading to burgundy and then dark wine, with a quiet vignette at the edges. Nothing moves in it. Red is the light, not the fill of every surface: content sits on ivory cards, because long text and forms are easiest to read dark on light.

### Contrast

Every pair below meets WCAG AA: 4.5:1 for normal text, 3:1 for large text, focus rings and field borders. "The brightest glow" is the lightest point of the background, at the top.

| Pair                                    | Ratio            |
| --------------------------------------- | ---------------- |
| `velvet-100` on `velvet-900`            | 16.4             |
| `velvet-200` on the brightest glow      | 7.0              |
| White on the brightest glow             | 9.8              |
| `champagne` on the brightest glow       | 5.1              |
| `champagne` on `velvet-900`             | 9.5              |
| `ink` on `ivory`                        | 17.5             |
| `ink-muted` on `ivory` / `ivory-tint`   | 7.4 / 6.7        |
| `crimson` on `ivory` / `ivory-tint`     | 7.4 / 6.8        |
| `heart` / `diamond` / `club` on `ivory` | 6.3 / 9.5 / 5.3  |
| White on `wine` / `crimson` / `scarlet` | 11.8 / 7.7 / 5.8 |
| `wine` on `ivory-tint`                  | 10.4             |
| `velvet-950` on `champagne`             | 10.3             |
| `field` border on `ivory`               | 3.5              |

Focus rings are light on the background and crimson on ivory, because a red ring disappears into the red background.

## Typography

| Font                             | Where                                                                                     |
| -------------------------------- | ----------------------------------------------------------------------------------------- |
| Fraunces (`font-display`)        | Headlines, the wordmark, player names, the text on game cards. Semibold, never extra bold |
| Fraunces italic (`font-romance`) | A few words in a headline, such as "uma carta de cada vez", and "for dating"              |
| Figtree (`font-sans`)            | Everything else: body text, buttons, labels, the navigation                               |

Both are variable fonts bundled with the app, so nothing is fetched from Google. A serif for headlines reads as an evening out rather than a game show; buttons and labels stay in the sans, so actions look like actions. Small labels above a section (the "eyebrows") are gold, in capitals, widely spaced, after a short gold rule.

## Surfaces, corners and light

- **Cards** are ivory, with corners of 1.25 rem (`rounded-card`), a soft warm shadow (`shadow-card`) and a fine light edge. Fields, choices and small panels use 0.875 rem (`rounded-control`). Buttons and the navigation are pills.
- **Buttons.** The primary button is the ruby gradient with a faint gloss and a thin gold edge; it darkens a little on hover and sinks slightly when pressed. Everything else is quieter.
- **Navigation.** The current item is an ivory pill with wine text, in the header on a computer and in the tab bar on a phone.
- **Game cards** are ivory inside a gold hairline. The label is a solid chip in the card's colour. The back of a card is wine and dark burgundy with a fine gold lattice and a small gold diamond.
- **Page headers** have a serif title and a short gold rule under it.
- **Loading** is a thin ring turning, gold on dark, with a quiet label.

## Motion

Motion is short and serves the content: things settle into place, and nothing loops for show.

| Where                      | What moves                                                                                                |
| -------------------------- | --------------------------------------------------------------------------------------------------------- |
| Opening a screen           | The page fades in and rises half a rem (`AppLayout`).                                                     |
| A card turns over          | It flips face up (`animate-flip`).                                                                        |
| A chosen mark, a new badge | It settles into place, without overshoot (`animate-pop`).                                                 |
| A menu                     | It drops open from its button (`animate-menu-in`).                                                        |
| Waiting                    | Three dots pulse, or the loading ring turns.                                                              |
| A flirt arrives            | The new bubble settles in and a thin gold ring fades out around it, once (`animate-flirt-in`). See below. |
| Swiping in Discover        | The card follows the finger, as before.                                                                   |

There are no hearts, particles, bursts, shooting stars, sparkles, floating labels, glints, tilting cards or lights that follow the mouse. `src/lib/effects.ts`, `usePointerLook`, `useTilt`, `CardRibbon` and `CardFan` were removed in Milestone 3, Step 1. `src/lib/motion.ts` keeps only `prefersLessMotion()`, for the few places that move in code.

### Flirting

When a player sends a flirt, the gesture's medallion on the button they pressed gets the same thin gold ring, so they see it went. A flirt from the other player that arrives while the history is open gets it too; older ones, and conversation messages, don't. Sending also shows the bubble straight away, marked "Enviando…" until the server has it.

The flirts' icons come from the icon set (an eye, a gem, a heart, a speech bubble, a bolt, an open lock, a gift, a rose for flirting itself). The set has no wink, blown kiss or teasing smile, so those three faces are drawn on its grid in its style, in `src/components/interactions/interactionIcons.ts`.

### Phones and tablets

Below laptop width (1024px), the home page is one centred column: the eyebrow, the title, the words and the buttons first, so "Criar conta" is on the first screen of every phone, then the two profile cards with a question card between them, then the highlights. From 1024px, the words sit on the left and the cards on the right. Check layouts at about 360px, 662px and a laptop width.

On the narrowest phones (under 360px), the wordmark is set a little smaller so the language menu fits beside it, and the eyebrow loses its rule.

The flirt buttons show their picture above their words where a button is narrow (a phone, or the column beside the history on a computer), and beside them where there's room. They do this by the button's own width (a container query), not the screen's.

### Big screens

On screens bigger than 1920 by 1080, the whole page is drawn larger, in step with the screen, so a big monitor shows the same layout as an ordinary one instead of a small island in the middle. It's done with the root text size (`html` in `index.css`), which every size in the app follows. The layout's breakpoints don't move.

### Animations turned off

Browsers tell pages when their computer or phone asks for less motion, and the app then draws the same screens standing still: every animation is behind `motion-safe`. Windows Server, and Windows over Remote Desktop, often have **Show animations in Windows** turned off, and Chrome passes that on: on such a computer, none of the movement shows. To see it, turn on **Settings > Ease of Access > Display > Show animations in Windows** (on Windows 11, **Settings > Accessibility > Visual effects > Animation effects**), then reload. For one tab, Chrome's DevTools can pretend instead: **More tools > Rendering > Emulate CSS media feature prefers-reduced-motion > no-preference**.

## Avatars

Avatars are part of who a player is, so large ones are shown as dating-style profile cards:

- **The profile card.** A 4:5 picture with rounded corners, inside a gold hairline, with the player's name across the bottom of the picture over a dark fade (`PlayerCard`, built from `AvatarPicture` and the classes in `portraitStyles.ts`). The profile, Discover and the room use it. In a room, the other player's card is face down until they join (`HiddenPlayerCard`).
- **The picker** uses the same shape. The chosen avatar gets a crimson ring and a tick.
- **Small avatars,** beside the cards in a game, stay round.
- **The pictures** share one rose backdrop, so they look like one set.

The avatars are still the friendly, clothed cartoon characters from before, and they're now the most playful thing on screen. More mature artwork is new artwork, for a later step with the avatar creator.

The client is choosing the new style from three options on a development-only page, using the same 4:5 cards and round seats: see [the avatar style preview](avatars/avatar-preview.md). [The future avatar system](avatars/future-avatar-system.md) plans the avatar creator.

## Logo

The client sent interlocked female and male symbols as a reference. The logo (`src/assets/logo.svg`, also the browser icon) draws that idea for this palette: a ruby tile running from scarlet through crimson to wine, with a thin gold edge, a warm white Venus symbol and a gold Mars symbol, really linked, each passing over the other once. The wordmark sets "Multiplayergame" in Fraunces and "for dating" in gold italic.

The phone app's icon and start-up screen weren't redrawn in Step 1: they're still the brighter ruby with sparkles and hearts (`#2a0616`, which is also the start-up colour in `capacitor.config.ts`). The sources are in `assets/`; see [Changing the icon or start-up screen](native-apps.md#changing-the-icon-or-start-up-screen).

The symbols say "a woman and a man". The game itself is written for any two people, so if the client wants to welcome every couple, a two-rings mark would say the same thing more widely.

## Before and after

Screenshots from 12 and 13 December 2026, against a simulated Supabase, show the pink and purple design and the bright ruby one that followed. They don't show the Milestone 3 look yet.

- [Welcome, logging in, registering, the Play screen](redesign/phone-welcome-and-login.jpg)
- [The profile and avatar picker, a room, the deck and a card](redesign/phone-profile-and-game.jpg)
- [Invitations, waiting for the other player, the end of a game](redesign/phone-invitations-and-end.jpg)
- [Home and logging in on a computer](redesign/desktop.jpg)
- [The effects of the bright ruby look, each caught at its peak](redesign/effects.jpg) (since removed)
- [The app icons and start-up screen](redesign/app-icons.jpg)

## Not changed yet

- **The phone app's icon and start-up screen,** and the start-up colour in `capacitor.config.ts` (see [Logo](#logo)).
- **The avatars** (see [Avatars](#avatars)).
- **The screenshots in `docs/screenshots`** show the first, English version, and the demo video shows the pink and purple design.
