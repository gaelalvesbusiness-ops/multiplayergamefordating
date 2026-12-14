# Visual identity

Multiplayergame for dating should feel like a night out: bright, warm, flirty and a little glamorous, the way a good dating app does, not a children's card game or a business tool. The client asked for red, burgundy or wine, and named Tinder's red as a reference. The app takes that direction its own way: a glowing ruby background, crisp white cards, glossy raspberry-to-red buttons and gold sparkle. Tinder's pink-to-orange flame and its layouts aren't used.

An earlier version on 13 December used a darker wine-black background, a serif for headlines and arched portraits. It was replaced the same day because it felt too heavy for a dating game.

Every colour, font, corner and shadow is a token at the top of `src/styles/index.css`. Use the tokens, not new colours. To see them together, run the dev server and open http://localhost:5173/style-guide.

## Palette

The token names `velvet` and `ivory` come from the darker version. Their values are now brighter, but the names were kept so that every screen didn't have to change.

| Token        | HEX       | Use                                                                                     |
| ------------ | --------- | --------------------------------------------------------------------------------------- |
| `velvet-950` | `#1c0410` | The darkest shade: the edge of the screen, the phone tab bar                            |
| `velvet-900` | `#2a0616` | The background behind every screen, and the browser and status bar colour               |
| `velvet-800` | `#3d0a22` | An avatar that hasn't been chosen yet                                                   |
| `velvet-700` | `#5a1034` | Not used yet: kept for lines on the background                                          |
| `velvet-600` | `#7d1a48` | Scroll bars, the icon in an avatar that hasn't been chosen                              |
| `velvet-200` | `#ffd0dc` | Secondary text on the background                                                        |
| `velvet-100` | `#fff1f5` | Main text on the background                                                             |
| `ivory`      | `#ffffff` | Cards: forms, game cards and anything to read                                           |
| `ivory-tint` | `#fff1f5` | Fields being typed in, quiet badges                                                     |
| `ivory-edge` | `#f7d4df` | Lines and outlines on white                                                             |
| `field`      | `#b97a8f` | Field borders                                                                           |
| `ink`        | `#2d0718` | Text on white                                                                           |
| `ink-muted`  | `#7a4a5c` | Secondary text on white                                                                 |
| `wine`       | `#b0124f` | A deep raspberry: the start of the main gradient                                        |
| `crimson`    | `#e0004a` | The brand red: the middle of the gradient, and red on white (links, outlines, ticks)    |
| `scarlet`    | `#dc1f2d` | A true red: the end of the gradient, one of the background lights                       |
| `flame`      | `#ff4f79` | A hot pink: hearts, the ring around the player whose turn it is, the logo tile          |
| `blush`      | `#ffb3c6` | Soft pink: floating hearts, "coming soon" labels                                        |
| `champagne`  | `#ffd38a` | Gold: sparkles, "for dating", the edge of the ace and of profile cards, the Mars symbol |
| `online`     | `#34d399` | Someone is in the room                                                                  |
| `heart`      | `#d6003f` | Errors, and the challenge card's label                                                  |
| `diamond`    | `#b0127a` | The question card, a magenta so it differs from challenges                              |
| `club`       | `#047857` | Success and "open"                                                                      |

The main gradient, `passion-gradient`, runs from wine through crimson to scarlet. Buttons show its first half and slide towards scarlet on hover, while a glint sweeps across. It's for one main action per screen, the current item in the navigation, the "waiting" badge and the game's progress bar. Secondary buttons are frosted glass on the background, or a crimson outline on white.

### Light and colour

The background is a ruby sky: bright raspberry light at the top left, a warmer red at the top right and magenta at the bottom, fading to deep wine at the edges. Red is the light, not the fill of every surface. Content sits on white cards, because long text and forms are easiest to read dark on light, and white against ruby looks fresh and confident.

### Contrast

Every pair below meets WCAG AA: 4.5:1 for normal text, 3:1 for large text, focus rings and field borders. "The brightest glow" is the lightest point of the background, at the top left.

| Pair                                                 | Ratio           |
| ---------------------------------------------------- | --------------- |
| `velvet-100` on `velvet-900`                         | 16.9            |
| `velvet-200` on the brightest glow                   | 4.7             |
| White on the brightest glow                          | 6.5             |
| White focus ring on the brightest glow               | 6.5             |
| `champagne` "for dating", against the glow behind it | 4.8             |
| `champagne` on `velvet-900`                          | 13.2            |
| The glowing headline words (large text), at worst    | 3.1             |
| `ink` on white                                       | 18.2            |
| `ink-muted` on white                                 | 7.1             |
| `ink-muted` on `ivory-tint`                          | 6.5             |
| `crimson` on white                                   | 4.9             |
| `heart` / `diamond` / `club` on white                | 5.3 / 6.5 / 5.5 |
| White on `wine` / `crimson` / `scarlet`              | 6.9 / 4.9 / 4.9 |
| A white button label under the gloss, at its worst   | 4.6             |
| "Que química!": `wine` on `ivory-tint`               | 6.3             |
| `field` border on white                              | 3.4             |

Two rules keep these true:

- **Glowing text (`glow-text`) is only for large headline words.** Its rose and flame parts reach 3:1 on the glow, not 4.5:1, so small text such as "for dating" is plain gold.
- **The gloss on buttons fades out above the middle,** so a white label never sits on the lightest part. Focus rings are white on the background and crimson on white, because a red ring disappears into the red glow.

## Typography

| Font                             | Where                                                                                        |
| -------------------------------- | -------------------------------------------------------------------------------------------- |
| Gabarito (`font-display`)        | Headlines, the wordmark, buttons, player names, the text on game cards. Bold and extra bold. |
| Fraunces italic (`font-romance`) | A few words in a headline, such as "uma carta de cada vez", and "for dating" in the wordmark |
| Figtree (`font-sans`)            | Everything else: body text, labels, the navigation                                           |

All three are variable fonts bundled with the app, so nothing is fetched from Google. Gabarito is round and confident, and the italic serif adds the romantic note.

## Surfaces, corners and light

- **Cards** are white, with corners of 1.5 rem (`rounded-card`), a deep warm shadow (`shadow-card`) and a fine white edge. Fields and small panels use 1 rem (`rounded-control`). Buttons and the navigation are pills.
- **Gloss.** The main buttons, the current navigation item and the ace of hearts have a lacquer-like highlight across the top (`gloss`). Main actions glow red (`shadow-glow`, and `shadow-glow-lg` on hover).
- **The background** (`Backdrop`) has two lights that slowly breathe, seven gold sparkles that twinkle, and pink and gold hearts that drift up the screen.
- **Game cards** are white, inside a gradient frame: magenta to pink to gold for questions, red to pink to gold for challenges. The label is a solid chip in the card's colour. The back of a card is a raspberry-to-red gradient with a gold diamond pattern and small hearts.
- **The home page** shows two profile cards, Cleo and Basil, each with "Quer jogar" and a green dot, either side of a glossy ace of hearts, with floating "Pergunta" and "Desafio" labels. Two small avatars sit in the label above the headline.
- **Animation** stays light: hearts drift, sparkles twinkle, the headline's gold shimmers, cards are dealt and flip, and the main button glints on hover. With reduced motion turned on, all of it stops and the hearts are hidden.

## Effects and emotion

A dating game should feel warm when something happens between two people, so the moments that matter answer with a little celebration. Every effect is decoration only: it changes nothing in the game, ignores the pointer, is hidden from screen readers, and doesn't run at all for players whose device asks for less motion.

| Moment                        | What happens                                                                                                                                                      |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pressing a main button        | A small burst of hearts and gold sparkles from the finger, or from the middle of the button when it's pressed with the keyboard.                                  |
| Choosing an avatar            | Hearts burst from the chosen picture.                                                                                                                             |
| A profile card appears        | A band of light sweeps across it once, like light on a glossy photo, and again on hover (`shine-pass`). Profile cards, the hidden card and the home page's cards. |
| The partner arrives in a room | A heart between the two profile cards turns from dim to glossy red, starts to beat and throws off hearts, and the two cards lean towards each other.              |
| Your turn to draw             | The deck glows and gives a little nudge every few seconds.                                                                                                        |
| A card turns over             | Hearts and sparkles in the card's colours fly out from its edges, and a band of gold light crosses it.                                                            |
| The turn comes round to you   | Hearts burst from your seat. Whoever's turn it is has a soft ring that keeps spreading out from their picture.                                                    |
| The end of a game             | Hearts and sparkles float up the whole screen, the existing burst of hearts surrounds the score, and "Que química!" appears above it after any round.             |
| The home page                 | Small hearts keep floating up from the ace between Cleo and Basil. See also [Always alive](#always-alive).                                                        |
| Loading                       | Two soft rings spread out from the beating heart.                                                                                                                 |

The bursts are drawn by `src/lib/effects.ts` on one layer above the page. A burst that belongs to a place on the page moves with it if the page scrolls while it flies. Hearts use the deep reds, so they show on white cards as well as on the ruby background, and sparkles are always gold.

### Always alive

Between those moments, the app keeps moving gently, and answers the mouse, so it never feels like a still picture. Like the effects, all of it is decoration, and none of it runs for players who ask for less motion.

| Where                 | What moves                                                                                                                                                                                                                 |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behind every screen   | Hearts drift up and sway, soft lights wander, sparkles twinkle, and every few seconds a shooting star crosses. With a mouse, a soft rose light trails it.                                                                  |
| Opening any screen    | Its parts arrive one after another, rising into place.                                                                                                                                                                     |
| The home page's title | "Conheça alguém," arrives word by word, out of a blur, then "uma carta de cada vez." glows in.                                                                                                                             |
| The home page's cards | With a mouse, Cleo, Basil and the ace lean towards it, the Pergunta and Desafio chips follow it as if close by, and the sparkles drift the other way, as if further off.                                                   |
| The main button       | On the home page, rings keep spreading out from "Criar conta" (or "Ir para Jogar"), and a glint crosses it every few seconds.                                                                                              |
| The card ribbon       | Under the title, a tilted ribbon of real cards from the deck slides past, right across the screen. It stops while the mouse is over it or something in it has focus, and its button stops it for good, as WCAG 2.2.2 asks. |
| Link cards            | With a mouse, they lean towards it, with a soft blush of light where it points.                                                                                                                                            |

The mouse effects use `usePointerLook` (a whole scene) and `useTilt` (one card), and the `look-*`, `spotlight` and `tilt` classes in `index.css`. Neither does anything on a touch screen.

### Big screens

On screens bigger than 1920 by 1080, the whole page is drawn larger, in step with the screen, so a big monitor shows the same layout as an ordinary one instead of a small island in the middle. It's done with the root text size (`html` in `index.css`), which every size in the app follows; the bursts grow with it too. The layout's breakpoints don't move.

### Phones and tablets

Below laptop width (1024px), the home page is one centred column: the badge, the title, the words and the buttons first, so "Criar conta" is on the first screen of every phone, then the cards, then the highlights. The cards and their scene are smaller on phones and middle-sized on tablets. From 1024px, the words and highlights sit on the left and the cards on the right.

### Animations turned off

Browsers tell pages when their computer or phone asks for less motion, and the app then draws the same screens standing still. Windows Server, and Windows over Remote Desktop, often have **Show animations in Windows** turned off, and Chrome passes that on: on such a computer, none of the movement shows. To see it, turn on **Settings > Ease of Access > Display > Show animations in Windows** (on Windows 11, **Settings > Accessibility > Visual effects > Animation effects**), then reload. For one tab, Chrome's DevTools can pretend instead: **More tools > Rendering > Emulate CSS media feature prefers-reduced-motion > no-preference**.

## Avatars

Avatars are part of who a player is, so large ones are shown as dating-style profile cards:

- **The profile card.** A 4:5 picture with rounded corners, inside a frame that runs from gold through pink to crimson, with the player's name across the bottom of the picture over a dark fade (`PlayerCard`, built from `AvatarPicture` and the classes in `portraitStyles.ts`). The profile and the room use it. In a room, the other player's card is face down until they join (`HiddenPlayerCard`).
- **The picker** uses the same shape. The chosen avatar grows a little, gets a crimson ring and a tick, and glows.
- **Small avatars,** beside the cards in a game and on the home page, stay round, with a gold, flame or white ring.
- **The backdrop.** All twelve pictures share one backdrop, a rose spotlight (`#ff9bb0` to `#e2336b` to `#8a0c3f`) with a soft halo behind the head, so they look like one set. Their characters didn't change.

The avatars stay non-explicit: they're the same friendly, clothed characters. The client wants more sensual characters in time; that's new artwork, and a later stage, with the avatar creator.

## Logo

The client sent interlocked female and male symbols as a reference. The logo (`src/assets/logo.svg`, also the browser icon) draws that idea again for this palette: a glossy tile running from flame through crimson to wine, with a white Venus symbol and a gold Mars symbol, really linked, each passing over the other once. The wordmark sets "Multiplayergame" in Gabarito and "for dating" in gold italic.

The app icon is the same symbols on a full-bleed glossy ruby square, which phones round off themselves. Android's adaptive icon puts the symbols alone, inside the circle no phone's mask cuts off, on the same ruby. The start-up screen is the logo glowing on the app's dark ruby (`#2a0616`, which is also the start-up colour in `capacitor.config.ts`), with a few gold sparkles and hearts near the middle, because phones crop the edges. The sources are in `assets/`; see [Changing the icon or start-up screen](native-apps.md#changing-the-icon-or-start-up-screen).

The symbols say "a woman and a man". The game itself is written for any two people, so if the client wants to welcome every couple, a two-hearts or two-rings mark would say the same thing more widely.

## Before and after

Screenshots from 12 and 13 December 2026, against a simulated Supabase. The top row of each picture is the earlier pink and purple design, the bottom row this one.

- [Welcome, logging in, registering, the Play screen](redesign/phone-welcome-and-login.jpg)
- [The profile and avatar picker, a room, the deck and a card](redesign/phone-profile-and-game.jpg)
- [Invitations, waiting for the other player, the end of a game](redesign/phone-invitations-and-end.jpg)
- [Home and logging in on a computer](redesign/desktop.jpg)
- [The effects, each caught at its peak](redesign/effects.jpg)
- [The app icons and start-up screen](redesign/app-icons.jpg)

## Not changed yet

- **The screenshots in `docs/screenshots`** show the first, English version, and the demo video shows the pink and purple design.
