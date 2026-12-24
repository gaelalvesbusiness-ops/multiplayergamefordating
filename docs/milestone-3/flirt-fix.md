# Flirting on a phone: the buttons out of reach, and the new panel

24 December 2026, from the client's feedback (tasks 6 and 7 of the brief of that day). Built and checked on this computer only, with the local copy of the backend. Not committed; neither Supabase project was touched; the APKs of 1.0-test.7 have it. Not yet tried on a phone.

## What went wrong

The client wrote: "Nessa opção de flerte não consegui enviar nada, está travado, normal isso?" Their screenshot showed "Flerte com Ana_Teste", "Vocês estão flertando." and a history of old gestures from 15 December (Soquinho, Aceno, Joinha), and no flirt to send.

On a phone, in a match's flirting screen with some history, the flirts could not be reached: the history filled the screen, the flirt buttons were under it, and swiping did not bring them up. The old gestures were not the problem: they read as intended. With the code as it was, once the flirts were brought on screen, a wink could be sent, so the session, its acceptance, the database's rules and the limits worked. The cause was the layout.

Reproduced on the local backend with two made-up players and 19 old gestures plus new flirts in the history (`flirt-repro-before`, the code as it was): **10 of 21 checks passed**. At 320×568, 360×640, 360×800 and 390×844 the first flirt started below the screen (top at 612, 646, 723 and 744 px). At 360×640, 360×800 and 390×844 a swipe on the history moved nothing (page scroll 0 → 0). At 320×568 it moved the page past the flirts (their top at −135 px).

## Why

Three things together:

1. **The history had a fixed height, 48 % of the screen (`48dvh`), and the flirts came after it.** With the header above, that put the flirts at the bottom of the screen or below it, where the floating tab bar (Descobrir, Matches, Jogar, Amigos, Perfil) covers them.
2. **The history kept every swipe to itself (`overscroll-contain`).** The history takes up most of the screen, so most swipes start on it. When it reached its end, the swipe still didn't pass to the page, so the page never scrolled and the flirts stayed out of reach. Only a swipe on the narrow header could move the page.
3. **The authors' names for screen readers made the page longer.** They are hidden with `sr-only`, which places them absolutely. The history wasn't a positioned box, so each one was placed relative to the page, and added empty space at its bottom.

## The fix

- **A flirt panel kept in view** ([`FlirtPanel.tsx`](../../src/components/interactions/FlirtPanel.tsx), new). On a phone it sticks to the bottom of the screen, just above the tab bar. It has two rows of flirts that scroll sideways, or one row on a short screen, so the history keeps its room. Where there's space (64rem and wider), it's a grid beside the history. A flirt can be tapped as soon as the screen opens, at every size tried.
- **The history fits the screen** ([`useFitToScreen.ts`](../../src/hooks/useFitToScreen.ts), new): its height is worked out so that it reaches down to the panel. It is never less than 136 px, enough for a message or two; below that the page scrolls. On wide screens the layout decides, as before.
- **Swipes pass to the page again** ([`TalkHistory.tsx`](../../src/components/interactions/TalkHistory.tsx)): `overscroll-contain` removed, so once the history has nothing more to show, a swipe on it moves the page. The history is `relative`, so the hidden names stay inside it and the page is as long as what's on it.
- **The panel says why flirts wait** ([`TalkPage.tsx`](../../src/pages/TalkPage.tsx)):
  - offline: "Verifique sua conexão.", and the flirts come back when the connection does;
  - too fast, when the database refuses a flirt (`too_many_messages`): "Aguarde alguns segundos para enviar outro flerte.", for 10 seconds;
  - "Aguardando o outro participante aceitar." while a request waits;
  - "Esta interação foi encerrada." with a button to ask again, once it's ended.
- **"Convidar para jogar"** at the end of the panel: not a flirt, it moves to the invitations to play on the same screen.
- **The flirts' texts and order, from the list the brief suggests** ([`interactions.ts`](../../src/i18n/locales/pt-BR/interactions.ts) and `messages.ts`, in the three languages). They reuse the ten flirt ids added in Step 1, with no new id. The database and the limits are unchanged, and there is no migration.

| Order | Button (pt-BR)           | Button (en)           | What the other player reads (pt-BR)                                | Icon           |
| ----- | ------------------------ | --------------------- | ------------------------------------------------------------------ | -------------- |
| 1     | Piscadinha               | Send a wink           | Uma piscadinha para você.                                          | Winking face   |
| 2     | Mandar um beijo          | Send a kiss           | Um beijo para você.                                                | Blowing a kiss |
| 3     | Olhar provocante         | A flirty look         | Te lancei um olhar provocante. Percebeu?                           | Eye            |
| 4     | Sorriso especial         | A special smile       | Um sorriso especial, só para você.                                 | Half smile     |
| 5     | Fazer um elogio          | Pay a compliment      | Você tem um charme difícil de ignorar.                             | Gem            |
| 6     | Demonstrar interesse     | Show interest         | Quero conhecer você melhor.                                        | Heart          |
| 7     | Mandar uma indireta      | Drop a hint           | Tem alguém aqui chamando muito a minha atenção…                    | Speech bubble  |
| 8     | Surpreender              | Surprise them         | Surpresa! Passei só para arrancar um sorriso seu.                  | Gift           |
| 9     | Convidar para um desafio | Invite to a challenge | Te desafio para um jogo. Topa?                                     | Bolt           |
| 10    | Revelar uma curiosidade  | Reveal a fun fact     | Tem uma curiosidade sobre mim que você ainda não sabe. Quer saber? | Open lock      |

Histories keep reading as before, old gestures included (Aceno, Soquinho, Joinha), in each player's language.

## How it was checked

On the local backend (`C:\Users\root\Documents\multifulgame-local-backend`), two made-up players, Ana and Carla, in two browsers at once, in Portuguese. The results are in `results\kept-2026-12-24\`:

- `flirt-history-setup`: **5 of 5**. Builds the history: the 19 old gestures, sent before flirting replaced them, then new flirts.
- `flirt-repro-before`, the code as it was: **10 of 21**, the failures described above.
- `flirt-repro-after`, the fix: **61 of 61**. It ran at seven sizes: 320×568, 360×640, 360×800, 390×844, 430×932, 768×1024 and 1366×768. At each size:
  - a flirt can be tapped without scrolling;
  - the page has no empty space at its bottom;
  - the history opens on the newest flirt, and the old gestures still read;
  - a swipe on the history moves the page, and so does a swipe above it.

  It also checked flirts arriving both ways, the history following the newest flirt, ending and asking again, offline, too fast, and "Convidar para jogar". The run noted two page problems, both from the too-fast check: the database refusing, on purpose, a flirt sent too soon (`400`, `too_many_messages`).

The checks that cover the whole app passed after the fix: `npm run check`, `npm test` and `npm run test:browser`; see [remote-answers.md](remote-answers.md#tests-and-checks).

Screenshots, in [`screenshots/flirt/`](screenshots/flirt/):

- `before-*`: the code as it was. The flirts are under the tab bar at 320×568, 360×800 and 390×844, and the page didn't move after a swipe at 360×800.
- `after-*`: the fix, at every size, plus offline, too fast, waiting, ended, "Convidar para jogar", and both players' screens.

## Still to do

- Try it on two Android phones with 1.0-test.7, and on an iPhone once there is an iOS build.
- The client: whether the new texts and the order are as wanted.
