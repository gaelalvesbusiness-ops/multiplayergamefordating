# Verdade ou Desafio

Verdade ou Desafio is a truth-or-dare game for two players, played around a wheel. It was added in Milestone 3 Step 3. It is built on the same foundations as Entre Nós and the card game: the database decides everything that matters, and each player's app only shows it. Every question and dare was written for this app, in Brazilian Portuguese, English and Spanish; the full list is at the end of this document.

The game is complete, but it is **off** and **on no database yet**: its migration has only run on the local test database. See [What it needs before it can be used](#what-it-needs-before-it-can-be-used).

**Step 6 (23 December 2026).** Played end to end on a local copy of the database with all 42 migrations, in two browsers (journey C of [test-report.md](test-report.md), 27 of 27): private levels with the lower one played, levels 3 and 4 locked without the 18+ area, the same wheel result on both screens, one turn from two spins at the same moment, Skip, "Not this one" and Done. Still on no Supabase project.

## Contents

- [How a game goes](#how-a-game-goes)
- [Intensity levels](#intensity-levels)
- [The wheel](#the-wheel)
- [Skipping, declining and leaving](#skipping-declining-and-leaving)
- [Where the photo and couples segments plug in](#where-the-photo-and-couples-segments-plug-in)
- [The content](#the-content)
- [Database and security](#database-and-security)
- [The app](#the-app)
- [Tests](#tests)
- [Limitations](#limitations)
- [What it needs before it can be used](#what-it-needs-before-it-can-be-used)
- [Changing the content](#changing-the-content)
- [Every prompt](#every-prompt)

## How a game goes

1. **Invitation.** Player A opens **Jogar → Verdade ou Desafio → Novo jogo**, or the game's card on a match's page, a friend's card or a private room. They choose who to play with and how long the game is: 6, 10 or 20 turns, half each (10 unless chosen; any even number from 2 to 40 is allowed by the database). They can invite their matches, their friends, and the other player in a room from an invitation link. The database decides which of these applies, in that order, as it does for Entre Nós.
2. **Accepting or declining.** Player B sees the invitation in Verdade ou Desafio and on the badge on **Jogar**. It waits an hour, like the other games' requests. B accepts or declines; A can cancel. If each invites the other, the game simply starts.
3. **Levels.** Each player chooses, privately, how far the game may go: Leve, Divertido, Provocante or Íntimo. Neither ever sees the other's choice, only whether they have made it. The game starts as soon as both have chosen, at the lower of the two.
4. **Spinning.** On their turn, a player presses **Girar a roleta**. A spins the odd turns, B the even ones. The server picks where the wheel stops and what it asks, and keeps it. Both players' wheels then turn to the same place.
5. **The result.** Both see the segment, the prompt in their own language, and what to do: answer out loud, do the dare, or, for the segments meant for both, do it together.
6. **Acting on it.** The player whose turn it is presses **Feito** when it's done. Either player can press **Pular** (skip) or **Esse não** (not this one) instead, at any moment, with no penalty.
7. **The next turn.** The turn passes to the other player, and the wheel waits for them.
8. **The end.** After the last turn, both see **Fim de jogo**: how many turns they played, how many were done and how many skipped, and every turn with its prompt.
9. **Again.** **Jogar de novo** invites the same player to a game of the same length.
10. **History.** Finished games stay in Verdade ou Desafio for 180 days, with every turn.

Either player can leave a game at any time, before it starts or during it. It ends for both, and nothing counts against anyone.

The two answer and act **out loud, in person or on a call**. Matches have no free-text chat (they talk through predefined messages), so the game shows the prompt and records what happened, but never asks anyone to write an answer. The screens say so.

**Changed on 24 December 2026, behind a new switch:** with `game_responses` on, the game can be played from different places, with an answer field in each round (not a chat), and prompts for in person only drawn only when both say they're together. Off, everything here is as described. See [remote-answers.md](remote-answers.md). **Final phase (24 December 2026):** of the prompts both players answer, only 5, made to be answered at the same moment (a countdown, a word "on three", rock-paper-scissors, a race, a guess), hide the first answer until the second; the others show each answer as it arrives (`20261231120000_revise_game_answers.sql`; [the five](remote-answers.md#answers-at-the-same-moment-5-prompts-not-21)). Journey C was updated for answers in the game when apart, and passes 27 of 27 with `game_responses` on.

## Intensity levels

| Level | pt-BR      | en       | es         | What it holds                                | Who can choose it                       |
| ----- | ---------- | -------- | ---------- | -------------------------------------------- | --------------------------------------- |
| 1     | Leve       | Light    | Ligero     | Icebreakers anyone can answer                | Anyone who can play                     |
| 2     | Divertido  | Fun      | Divertido  | Silly, playful and a little embarrassing     | Anyone who can play                     |
| 3     | Provocante | Flirty   | Provocador | Flirting, charm and teasing, never explicit  | Only players who can enter the 18+ area |
| 4     | Íntimo     | Intimate | Íntimo     | Closeness, tenderness and desire, tastefully | Only players who can enter the 18+ area |

- **Private choice.** Each player chooses on their own. The database stores both choices but only ever tells a player their own, and whether the other has chosen.
- **Mutual confirmation.** The game starts only when both have chosen. Until then, either can change their choice.
- **Never above what both accepted.** The game's level is the lower of the two choices. The database refuses any level above either player's choice; this is a constraint on the table, not only a check in a function.
- **Lowering, at once.** During the game, either player can lower the level, alone, without asking. Lowering also cancels any request to go up. If the prompt on screen is now above the level, a lower one replaces it, on both screens; if there's none of that kind, the turn is skipped.
- **Raising, only together.** To go up, one player asks for a level and the other answers **Sim, vamos** or **Agora não**. Nothing changes until they say yes. A player can take back their own request.
- **Age eligibility.** Levels 3 and 4 need both players to be able to enter the 18+ area: the `adult_area` switch on, a high-assurance age check and the area's guidelines accepted (the same check as the themed experiences, `private.can_enter_area`). A player who can't sees those levels locked, with a short explanation and a link to the area. If either player stops qualifying during a game, because their check runs out, they withdraw from the area or the area is switched off, the game drops to level 2 as soon as either player’s app next reads it, which it does after every change. Any request above 2 is dropped too.
- **Consent and safety.** Everything that already protects players applies: blocking ends the game, reporting keeps its turns for moderators, and a suspension ends it. Nobody learns why a game ended.

## The wheel

### Segments

| Id                  | pt-BR                      | en                 | es                     | What it does                                                      | Status                                                                                                           |
| ------------------- | -------------------------- | ------------------ | ---------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `truth`             | Verdade                    | Truth              | Verdad                 | A question for the player whose turn it is, answered out loud     | On                                                                                                               |
| `dare`              | Desafio                    | Dare               | Reto                   | Something for the player whose turn it is to do now               | On                                                                                                               |
| `surprise`          | Surpresa                   | Surprise           | Sorpresa               | Something quick both players do together                          | On                                                                                                               |
| `special`           | Pergunta especial          | Special question   | Pregunta especial      | A deeper question both answer, the player who spun first          | On                                                                                                               |
| `partner_choice`    | Escolha do parceiro        | Partner’s pick     | Elección de la pareja  | The other player chooses truth or dare; the server then draws one | On                                                                                                               |
| `view_once_photo`   | Foto de visualização única | View-once photo    | Foto de una sola vista | A photo that can be seen once                                     | Step 5: for two verified adults who both agreed to photos ([view-once photos](view-once-photos.md))              |
| `couples_challenge` | Desafio para casais        | Couples’ challenge | Reto para parejas      | A challenge to do as a pair                                       | Step 4: for a couple in Modo Casal who are together ([Modo Casal](couples-mode.md#on-verdade-ou-desafios-wheel)) |

The wheel shows **only the segments both players can play**: a segment is on a game's wheel only if it's switched on and has at least one prompt the two can still be given at the game's level. The partner's choice needs both a truth and a dare. The couples challenge (Step 4) and the view-once photo (Step 5) have their own switches and conditions besides, so they're on a wheel only for the players they're meant for. The list is worked out again when the level changes, and before every spin.

### How the result is decided

- **The server decides.** `spin_truth_or_dare` picks the segment at random from the game's wheel, then where in it the wheel stops (between 15% and 85% of the way through, so it's never on a line), then the prompt. It saves all three before answering. The app sends only the game and the turn's number; it can't suggest a result.
- **The same for both.** Both players' apps read the same saved turn. Each turns its wheel to that segment and that point in it, so the pointer stops in the same place on both screens. No device ever draws a result of its own.
- **Drawing prompts.** At the game's level first, then the levels below. Prompts already asked in this game come last, so none repeats within a game while there are others; after that, those the two had longest ago, or never, come first. A prompt either player has declined never comes back for the two.

### How the animation stays in step

- **Who sees it turn.** The player who spins sees the wheel turn as soon as the server answers. The other player's wheel turns when the live update reaches them, if they were watching the turn wait for its spin. Both stop at the same place.
- **Coming back.** A player who opens the game, or reconnects, after a spin sees the wheel standing where it stopped, without turning again, and the result under it.
- **Timing.** A spin lasts 4.8 seconds: a short pull back, five full turns speeding up, then a long slowing down to the stop. The status line says "A roleta está girando…", and the result appears once it stops, with "A roleta parou em Verdade."
- **Less motion.** On a device that asks for reduced motion, the wheel doesn't turn: it stands at the result straight away. The same applies to the result card's entrance.
- **Accessibility.** The spin button is a real button with a clear label, and it can't be pressed twice while it works. The wheel is described to screen readers by its segments, and the status line is announced: whose turn it is, that the wheel is spinning, and where it stopped.

### Look

The wheel is drawn in SVG, so it's sharp at any size. It has seven warm colours from the app's palette: crimson, champagne, wine, blush, copper, rose gold and garnet. Each segment keeps its colour wherever it is, with ivory or ink text chosen for contrast. White lines separate the segments, and each has its icon and a name on up to three lines. A still, gold-rimmed border has small lights, and the fixed pointer sits at the top. It fills the width of a phone (it was checked at 320 px) and stops growing at 24 rem on larger screens.

## Skipping, declining and leaving

- **Pular** (skip) ends the turn. The prompt may come back in a later game.
- **Esse não** (not this one) ends the turn, and the prompt never comes back for the two.
- Either player can skip or decline, at any moment, whoever's turn it is. On a partner's choice still being made, either can skip the whole turn.
- **Sair do jogo** (leave) ends the game for both, with a confirmation first.
- None of these is counted, scored or shown to anyone else. The summary only says how many turns were done and how many were skipped.

## Where the photo and couples segments plug in

Step 3 prepared the view-once photo and the couples challenge without building them. Step 4 filled in the couples challenge ([Modo Casal](couples-mode.md#on-verdade-ou-desafios-wheel)), and Step 5 the view-once photo ([view-once photos](view-once-photos.md)), each through the points below:

- **Database.** Both have a row in `truth_or_dare_segments`, with `is_active = false`. A segment can also name a switch of its own in `needs_feature`, which must be on as well as the game's. `private.truth_or_dare_segment_ready` decides whether a segment can be on a wheel. It has a branch for each kind of segment, and returns false for any it doesn't know, so a segment is never shown before its step adds its own check (both players' consent to photos, for example).
- **Turns.** A turn records its segment, and `prompt_id` may be empty for segments that don't draw from the prompt list. A later step can add what it needs (a photo's id, say) without changing how turns, skipping or leaving work.
- **App.** `src/content/truthOrDare/segments.ts` names both segments in every language and marks them `ready: false`. `segmentStyles.ts` already gives each a colour and an icon. The app draws whatever segments the database puts on a game's wheel, and ignores any it doesn't know, so an older app never breaks on a new segment.

## The content

There are 104 prompts, 26 at each level, for the five segments Step 3 built. Step 5 adds 12 photo prompts for the view-once photo, six at each of levels 1 and 2, listed in [view-once photos](view-once-photos.md#the-content):

| Kind                 | Level 1 | Level 2 | Level 3 | Level 4 | Total |
| -------------------- | ------- | ------- | ------- | ------- | ----- |
| Truths               | 10      | 10      | 10      | 10      | 40    |
| Dares                | 10      | 10      | 10      | 10      | 40    |
| Special questions    | 3       | 3       | 3       | 3       | 12    |
| Surprises (for both) | 3       | 3       | 3       | 3       | 12    |

The brief asked for at least 30 truths and 30 dares. There are 40 of each, plus 24 for the two segments meant for both players.

- **Tone.** Mature, playful and never explicit or graphic, within the app's policies. Nothing involves drinking, undressing, photos (except the photo prompts, which ask for ordinary pictures), or anything a player couldn't do on a video call. Kisses appear only at levels 3 and 4, and only as something to talk about, describe or blow, never to do to someone. A test checks every language for explicit words, drinking, photos outside the photo prompts, and kisses below level 3.
- **For anyone.** No prompt assumes the players' genders or that they are already a couple: "a outra pessoa", "alguém", never "namorado" or "esposa". A test checks for those words.
- **Every language.** Each prompt has its text in pt-BR, en and es, with no copies between languages and none longer than 150 characters. Truths and special questions are questions.
- **No repeats.** No two prompts have the same text in any language. In a game, the drawing order above avoids repeats while it can.
- **Ids, not text.** The database stores `truth.laughed_until_you_cried`, never the words, so each player reads the prompt in their own language: a Portuguese speaker and a Spanish speaker can play together.

## Database and security

One new migration, [`20261224120000_add_truth_or_dare.sql`](../../supabase/migrations/20261224120000_add_truth_or_dare.sql). No existing migration was changed.

- **Tables.**
  - `truth_or_dare_segments` and `truth_or_dare_prompts`: the catalogue, ids only.
  - `truth_or_dare_games`: who, how, the state, both private levels, the game's level, a request to go up, the wheel's segments and the turn.
  - `truth_or_dare_turns`: one row per spin, with its segment, where it stopped, its prompt and how it ended.
  - `private.truth_or_dare_settings`: the default length, the one-hour invitation, the limits and the clean-up periods.
- **Rules kept by the tables themselves.**
  - A game is never above either player's choice of level.
  - Two players have one game invited or under way at a time.
  - A turn number is spun once.
  - A request to go up is always higher than the game.
  - Statuses and times always agree.
- **Access.** Row-level security is on, and players have no rights on any of the tables. Everything goes through 11 functions that check who's asking:
  - `get_truth_or_dare_partners`, `invite_to_truth_or_dare`, `accept_truth_or_dare` and `close_truth_or_dare`.
  - `set_truth_or_dare_level` and `answer_truth_or_dare_raise`.
  - `spin_truth_or_dare`, `choose_truth_or_dare_for_partner` and `resolve_truth_or_dare_turn`.
  - `get_my_truth_or_dare_games` and `get_truth_or_dare_turns`.

  A player sees and changes only their own games, and only while the two can still play together.

- **Turns and races.** Every change locks the two players, then the game, in the same order as the rest of the app, so two devices acting at once are handled one after the other.
  - **Double spins and retries.** A second tap, a retry or two devices spinning the same turn get the same saved result.
  - **Out of turn.** Spinning someone else's turn is refused (`not_your_turn`), and so is a turn that's over (`turn_over`).
  - **Done.** Only the player whose turn it is can say it's done.
  - **Repeated answers.** Ending a turn the same way twice changes nothing, and a game is completed once.
- **Limits.** The existing ones apply. Invitations, answers to them and levels use the interaction allowance. Spins, choices and outcomes count as game moves (120 a minute). Reading uses the browse and conversation allowances. Against pestering, a player can have 10 invitations a day to the same player that come to nothing, and must wait an hour after a decline before inviting them again. Playing itself has no daily limit.
- **Switch.** `truth_or_dare`, **off**. While it's off, every function except `close_truth_or_dare` refuses, and the app shows nothing of the game. Leaving always works. A suspended or banned player can't play, but can still leave.
- **When a game ends by itself.** A game ends for both, and nobody learns why, when:
  - their match ends;
  - they're no longer friends;
  - their room closes (for a game from a room);
  - either blocks the other;
  - either is suspended or banned.

  Deleting an account deletes its games.

- **Live updates.** Every change to a game or a turn tells both players, on their private channels (`player:<id>`, event `truth_or_dare`), with an empty message. Each app then reads the game again through the functions above.
- **Clean-up**, each night at 03:50 UTC (`delete-old-truth-or-dare`):
  - Invitations nobody answered expire.
  - Games nobody has played for 24 hours end.
  - Completed games are deleted after 180 days, and the rest 30 days after they end.
  - Nothing between two players is deleted while one has an open report about the other.

## The app

- **Where it is.**
  - **Jogar** has a Verdade ou Desafio section, and its badge counts the games waiting for the player: an invitation, a level to choose, a request to answer, a spin, a choice to make for the other player, or their own prompt.
  - A match's page, a friend's card and a private room each have a way in.
- **Screens.**
  - `/truth-or-dare`: invitations, games in progress and history.
  - `/truth-or-dare/new`: with whom, and how long.
  - `/truth-or-dare/:gameId`: the invitation, the levels, the wheel and each turn, or the summary.

  They download in the background with the other screens, in their own bundle, so the prompts don't slow the app's first load.

- **Keeping up.** The game listens for live updates, and also checks every 60 seconds (every 5 while live updates are down), on coming back to the app and on coming back online. A player who loses the connection is told; when it returns, the game catches up to where it is.
- **Files.**
  - `src/services/truthOrDare.ts` holds the calls.
  - `src/components/truthOrDare/` holds the provider, the wheel, the level screens, the result card, the history and the medallion.
  - `src/pages/TruthOrDare*.tsx` and `NewTruthOrDarePage.tsx` are the screens.
  - `src/content/truthOrDare/` holds the content.
  - `src/i18n/locales/*/truthOrDare.ts` holds the texts.

## Tests

34 new tests, all passing (412 in all).

- **`tests/truthOrDare.test.ts` (25), on a real PostgreSQL database (PGlite) with every migration applied.**
  - **Invitations.** The switch; who can be invited and how; the hour an invitation waits and the number of turns; one game per pair, and inviting each other; declining, cancelling, expiring and leaving without penalty; the limit on invitations that come to nothing.
  - **Levels.** The private choice and the start at the lower; levels 3 and 4 needing both players in the 18+ area, and the area being switched off; dropping to 2 when a check runs out; lowering at once and raising only with agreement; a prompt above a lowered level replaced.
  - **Spins.** Both players getting the same result, told at once on their channels; a second spin, a retry and two spins at once spinning once; turn ownership.
  - **Turns.** Done, skipped and declined, and who can do each; declined prompts never coming back and none repeating in a game; the partner's choice; the wheel's segments.
  - **Completion and coming back.** Completion, once, then replay and history; coming back after a disconnection.
  - **Privacy and ending.** Strangers refused everywhere; games ending on a block, the end of a friendship, a match or a room, and a suspension; the switch turned off; account deletion; the nightly clean-up.
- **`tests/truthOrDareContent.test.ts` (9).**
  - The counts per kind and level, and valid, lasting, unique ids.
  - Every text in every language.
  - Nothing explicit, about drinking or photos, and no kisses below level 3.
  - No duplicates.
  - Prompts for both players saying so.
  - Level and segment names complete.
  - The database's catalogue equal to the content, and its constraints.

Three existing tests were changed only to include the game, and none was weakened:

- **`access.test.ts`** lists the four new tables, which players can't read or change, and counts the 11 new functions, which anonymous visitors can't call.
- **`restrictions.test.ts`** refuses the game to suspended players and still lets them leave one.
- **`experiences.test.ts`** includes `truth_or_dare` in the list of features older builds see.

The screens were checked in Chrome on the local dev server, with the database calls answered in the browser, so nothing reached the test or live project. They were checked at 320, 390, 662 and 1280 px, in all three languages, with no page errors:

- the hub;
- a new game;
- both sides of an invitation;
- choosing a level, and having chosen;
- a turn waiting for its spin;
- a result for each player;
- the partner's choice;
- a request to go up, with the level panel open;
- the summary;
- a declined invitation.

The spin was recorded with motion on, from the side that spins and from the side that watches the other's spin arrive. Both wheels stopped on the server's result.

## Limitations

- **Out loud only**, while the switch `game_responses` is off. Answers are spoken, in person or on a call. With it on, they can be written in the game, round by round: see [remote-answers.md](remote-answers.md).
- **No notifications outside the app.** The app has no push notifications yet. An invitation or a turn reaches the other player as soon as they open the app, and waits on the **Jogar** badge until then.
- **The two later segments.** Built in Steps 4 and 5, each behind its own switch, off: see [Modo Casal](couples-mode.md) and [view-once photos](view-once-photos.md).
- **A watching player can miss the turning.** If the other player spins and finishes the turn before this player's app has heard of the spin (a very slow connection, say), this player sees the result in the history, without the wheel turning.

## What it needs before it can be used

1. **The migrations it builds on.** These are on the test project only. Live needs them, in this order, before this one:
   - the Friends migration (`20261219120000_add_friends.sql`);
   - Steps 6 and 7 of Milestone 2 (the 18+ area, for `can_enter_area`);
   - Step 2's quiz migration (`20261223120000_add_quiz.sql`), for the shared way of finding who two players are to each other.
2. **Applying it**, first to the test project, with approval, a verified backup and the usual checks.
3. **A two-account check on the test project**: two phones inviting, choosing levels, spinning, skipping, one going offline and coming back.
4. **Turning on the switch** (`truth_or_dare`). This is the project owner's decision. Levels 3 and 4 also need the 18+ area's switch.

## Changing the content

1. Edit the files in `src/content/truthOrDare/prompts`. Keep every id that already exists; give anything new a new id of the form `<kind>.<words>`. Every text needs all three languages.
2. Run `npm test`. `tests/truthOrDareContent.test.ts` checks the counts, ids, translations and tone, and that the database's catalogue matches the content.
3. Bring the database catalogue up to date. While `20261224120000_add_truth_or_dare.sql` is on no database, its catalogue (the `insert` near its end) can be changed: it lists ids, kinds and levels, so changing only a text needs nothing in the database. Once it has been applied anywhere, it must not be edited: a new migration adds new prompts and switches retired ones off (`is_active = false`) instead of deleting them, so past turns still read.
4. Update the list below to match.

## Every prompt

Generated from the content files on 22 December 2026, in the order the files list them.

### Level 1: Leve (Light, Ligero)

> Para quebrar o gelo: perguntas e desafios tranquilos.
>
> To break the ice: easy questions and dares.
>
> Para romper el hielo: preguntas y retos tranquilos.

#### Truths, level 1 (10)

**`truth.laughed_until_you_cried`**

- pt-BR: Quando foi a última vez que você riu até chorar? Do quê?
- en: When did you last laugh until you cried? What about?
- es: ¿Cuándo fue la última vez que te reíste hasta llorar? ¿De qué?

**`truth.smell_that_feels_like_home`**

- pt-BR: Que cheiro faz você se sentir em casa?
- en: Which smell makes you feel at home?
- es: ¿Qué olor te hace sentir en casa?

**`truth.place_you_would_return_to`**

- pt-BR: De todos os lugares que você já conheceu, para qual voltaria amanhã?
- en: Of all the places you’ve been, which would you go back to tomorrow?
- es: De todos los lugares que conoces, ¿a cuál volverías mañana?

**`truth.first_live_show`**

- pt-BR: Qual foi o primeiro show ou espetáculo que você viu ao vivo?
- en: What was the first gig or show you ever saw live?
- es: ¿Cuál fue el primer concierto o espectáculo que viste en vivo?

**`truth.speciality_in_the_kitchen`**

- pt-BR: Qual é a sua especialidade na cozinha, nem que seja um ovo mexido caprichado?
- en: What’s your speciality in the kitchen, even if it’s just very good scrambled eggs?
- es: ¿Cuál es tu especialidad en la cocina, aunque sean unos huevos revueltos bien hechos?

**`truth.advice_you_still_follow`**

- pt-BR: Que conselho você recebeu um dia e leva para a vida até hoje?
- en: What piece of advice were you once given that you still follow today?
- es: ¿Qué consejo te dieron alguna vez que sigues aplicando hoy?

**`truth.last_first_time`**

- pt-BR: Qual foi a última coisa que você fez pela primeira vez?
- en: What’s the last thing you did for the first time?
- es: ¿Cuál fue la última cosa que hiciste por primera vez?

**`truth.film_or_series_for_everyone`**

- pt-BR: Se você pudesse fazer todo mundo assistir a um filme ou série, qual seria?
- en: If you could make everyone watch one film or series, which would it be?
- es: Si pudieras hacer que todo el mundo viera una película o serie, ¿cuál sería?

**`truth.small_win_this_week`**

- pt-BR: Que pequena vitória você teve nesta semana, por menor que pareça?
- en: What small win did you have this week, however tiny it seems?
- es: ¿Qué pequeña victoria tuviste esta semana, por mínima que parezca?

**`truth.most_used_emoji`**

- pt-BR: Qual emoji você mais usa, e o que essa escolha revela sobre você?
- en: Which emoji do you use most, and what does it give away about you?
- es: ¿Qué emoji usas más y qué revela de ti?

#### Dares, level 1 (10)

**`dare.mood_weather_forecast`**

- pt-BR: Apresente a previsão do tempo do seu humor de hoje, como se estivesse num telejornal.
- en: Present today’s weather forecast for your mood, as if you were reading the evening news.
- es: Presenta el pronóstico del tiempo de tu estado de ánimo de hoy, como si estuvieras en el noticiero.

**`dare.object_with_a_story`**

- pt-BR: Mostre um objeto aí perto que tenha uma história por trás e conte tudo em até um minuto.
- en: Show an object near you that has a story behind it, and tell that story in under a minute.
- es: Muestra algún objeto cercano con una historia detrás y cuéntala en menos de un minuto.

**`dare.hidden_small_talent`**

- pt-BR: Mostre um talento escondido, por menor que seja, como um truque com as mãos ou um som que só você sabe fazer.
- en: Show off a hidden talent, however small, like a trick with your hands or a sound only you can make.
- es: Muestra un talento oculto, por pequeño que sea, como un truco con las manos o un sonido que solo tú sabes hacer.

**`dare.mime_dream_job`**

- pt-BR: Faça a mímica da profissão dos seus sonhos até a outra pessoa adivinhar qual é.
- en: Mime your dream job until the other person guesses what it is.
- es: Haz la mímica del trabajo de tus sueños hasta que la otra persona adivine cuál es.

**`dare.hometown_three_reasons`**

- pt-BR: Convença a outra pessoa a conhecer a cidade onde você cresceu, com três motivos irresistíveis.
- en: Convince the other person to visit the town where you grew up, with three irresistible reasons.
- es: Convence a la otra persona de conocer la ciudad donde creciste, con tres motivos irresistibles.

**`dare.two_truths_one_lie`**

- pt-BR: Diga duas verdades e uma mentira sobre você. A outra pessoa tenta descobrir qual é a mentira.
- en: Tell two truths and one lie about yourself. The other person tries to spot the lie.
- es: Di dos verdades y una mentira sobre ti. La otra persona intenta descubrir cuál es la mentira.

**`dare.gold_medal_victory_pose`**

- pt-BR: Faça a pose de vitória que você faria ao ganhar uma medalha de ouro e diga em qual esporte foi.
- en: Strike the pose you’d make on winning a gold medal, and say which sport it was for.
- es: Haz la pose de victoria que harías al ganar una medalla de oro y di en qué deporte fue.

**`dare.hobby_without_hands`**

- pt-BR: Explique seu passatempo favorito em 30 segundos, sem mexer as mãos.
- en: Explain your favourite hobby in 30 seconds without moving your hands.
- es: Explica tu pasatiempo favorito en 30 segundos sin mover las manos.

**`dare.motto_for_today`**

- pt-BR: Crie um lema para o seu dia de hoje e anuncie em voz alta, com toda a convicção.
- en: Come up with a motto for today and announce it out loud, with total conviction.
- es: Inventa un lema para tu día de hoy y anúncialo en voz alta, con toda la convicción.

**`dare.good_morning_many_languages`**

- pt-BR: Diga “bom dia” em todos os idiomas que você souber, com o sotaque mais convincente possível.
- en: Say “good morning” in every language you know, in your most convincing accent.
- es: Di “buenos días” en todos los idiomas que sepas, con el acento más convincente posible.

#### Special questions (both answer), level 1 (3)

**`special.what_you_have_in_common`**

- pt-BR: Cada um responde: o que você acha que vocês têm em comum, mesmo sem terem conversado sobre isso?
- en: Both of you: what do you think you have in common, even if you’ve never talked about it?
- es: Cada quien responde: ¿qué crees que tienen en común, aunque nunca lo hayan hablado?

**`special.rare_thing_you_value_in_a_friendship`**

- pt-BR: Cada um responde: o que você mais valoriza numa amizade e acha difícil de encontrar?
- en: Both of you: what do you value most in a friendship, and find hardest to come by?
- es: Cada quien responde: ¿qué es lo que más valoras en una amistad y te cuesta encontrar?

**`special.what_to_know_about_you_from_the_start`**

- pt-BR: Cada um responde: o que você gostaria que a outra pessoa soubesse sobre você logo de cara?
- en: Both of you: what would you like the other person to know about you right from the start?
- es: Cada quien responde: ¿qué te gustaría que la otra persona supiera de ti desde el principio?

#### Surprises (both together), level 1 (3)

**`surprise.countdown_favourite_time_of_day`**

- pt-BR: Contem juntos até três e digam ao mesmo tempo a hora do dia de que vocês mais gostam.
- en: Count to three together, then both say your favourite time of day at the same moment.
- es: Cuenten juntos hasta tres y digan los dos, al mismo tiempo, su momento favorito del día.

**`surprise.rock_paper_scissors_best_of_three`**

- pt-BR: Disputem pedra, papel e tesoura, melhor de três: quem ganhar escolhe o próximo assunto da conversa.
- en: Play rock, paper, scissors against each other, best of three: the winner picks the next topic of conversation.
- es: Jueguen piedra, papel o tijera, al mejor de tres: quien gane elige el siguiente tema de conversación.

**`surprise.three_things_in_common_race`**

- pt-BR: Vocês dois têm 30 segundos para descobrir três coisas em comum que ainda não sabiam. Valendo!
- en: Both of you have 30 seconds to find three things you have in common that you didn’t know about. Go!
- es: Ustedes dos tienen 30 segundos para descubrir tres cosas en común que todavía no sabían. ¡Ya!

### Level 2: Divertido (Fun, Divertido)

> Bobagens, risadas e alguns micos.
>
> Silly, playful and a little embarrassing.
>
> Tonterías, risas y algún que otro bochorno.

#### Truths, level 2 (10)

**`truth.embarrassing_moment_now_funny`**

- pt-BR: Que mico você já pagou e hoje conta dando risada?
- en: Which embarrassing moment of yours can you now tell as a funny story?
- es: ¿Qué momento vergonzoso tuyo hoy puedes contar entre risas?

**`truth.cheesy_song_you_know_by_heart`**

- pt-BR: Que música brega você sabe cantar do começo ao fim sem errar uma palavra?
- en: Which cheesy song can you sing from start to finish without missing a word?
- es: ¿Qué canción cursi te sabes de principio a fin sin equivocarte en una palabra?

**`truth.swap_lives_with_someone_famous`**

- pt-BR: Se pudesse trocar de vida com uma pessoa famosa por um dia, quem você escolheria?
- en: If you could swap lives with someone famous for a day, who would you choose?
- es: Si pudieras cambiar de vida con una persona famosa por un día, ¿a quién elegirías?

**`truth.odd_food_combination`**

- pt-BR: Que combinação esquisita de comida você defende com unhas e dentes?
- en: Which odd food combination will you defend to the bitter end?
- es: ¿Qué combinación rara de comida defiendes a capa y espada?

**`truth.most_random_online_search`**

- pt-BR: Qual foi a coisa mais aleatória que você já pesquisou na internet?
- en: What’s the most random thing you’ve ever looked up online?
- es: ¿Qué es lo más extraño que has buscado en internet?

**`truth.most_useless_talent`**

- pt-BR: Qual é o seu talento mais inútil, e como você descobriu que tinha esse dom?
- en: What’s your most useless talent, and how did you find out you had it?
- es: ¿Cuál es tu talento más inútil y cómo descubriste que lo tenías?

**`truth.pretended_to_be_an_expert`**

- pt-BR: Sobre que assunto você já fingiu saber muito mais do que sabia?
- en: Which subject have you pretended to know far more about than you really did?
- es: ¿De qué tema has fingido saber mucho más de lo que sabías?

**`truth.role_in_a_zombie_apocalypse`**

- pt-BR: Num apocalipse zumbi, qual seria o seu papel no grupo?
- en: In a zombie apocalypse, what would your role in the group be?
- es: En un apocalipsis zombi, ¿cuál sería tu papel en el grupo?

**`truth.message_to_the_wrong_person`**

- pt-BR: Você já mandou uma mensagem para a pessoa errada? O que aconteceu depois?
- en: Have you ever sent a message to the wrong person? What happened next?
- es: ¿Alguna vez le mandaste un mensaje a la persona equivocada? ¿Qué pasó después?

**`truth.biggest_fuss_over_nothing`**

- pt-BR: Por qual bobagem você já fez o maior drama?
- en: What’s the silliest thing you’ve ever made a huge fuss about?
- es: ¿Cuál es la tontería por la que has armado más drama?

#### Dares, level 2 (10)

**`dare.toothbrushing_opera`**

- pt-BR: Cante, como numa ópera, o passo a passo para escovar os dentes.
- en: Sing the step-by-step guide to brushing your teeth as if it were an opera.
- es: Canta, como si fuera una ópera, el paso a paso para cepillarte los dientes.

**`dare.tragic_to_do_list_monologue`**

- pt-BR: Declame sua lista de tarefas de amanhã como se fosse um monólogo trágico de teatro.
- en: Recite tomorrow’s to-do list as if it were a tragic stage monologue.
- es: Declama tu lista de pendientes de mañana como si fuera un monólogo trágico de teatro.

**`dare.object_grumbles_about_life`**

- pt-BR: Dê voz a algum objeto ao seu redor e deixe que ele reclame da vida por 20 segundos.
- en: Give a voice to an object around you and let it grumble about its life for 20 seconds.
- es: Dale voz a algún objeto a tu alrededor y deja que se queje de su vida durante 20 segundos.

**`dare.jingle_about_the_other_person`**

- pt-BR: Invente e cante um jingle de comercial sobre a outra pessoa.
- en: Make up and sing an advert jingle about the other person.
- es: Inventa y canta un jingle publicitario sobre la otra persona.

**`dare.celebrity_impression_guess`**

- pt-BR: Imite uma celebridade até a outra pessoa adivinhar quem é.
- en: Do an impression of a celebrity until the other person guesses who it is.
- es: Imita a una celebridad hasta que la otra persona adivine quién es.

**`dare.funniest_face_ten_seconds`**

- pt-BR: Faça a careta mais engraçada que conseguir e segure por dez segundos sem rir.
- en: Pull the funniest face you can and hold it for ten seconds without laughing.
- es: Pon la cara más graciosa que puedas y aguántala diez segundos sin reírte.

**`dare.signature_dance_move`**

- pt-BR: Mostre por 15 segundos seu passo de dança marca registrada, cantarolando a própria trilha sonora.
- en: Show off your signature dance move for 15 seconds, humming your own soundtrack.
- es: Muestra durante 15 segundos tu paso de baile característico, tarareando tu propia música.

**`dare.wildlife_documentary_narration`**

- pt-BR: Narre por 30 segundos o que a outra pessoa está fazendo, como num documentário sobre vida selvagem.
- en: For 30 seconds, narrate what the other person is doing as if it were a wildlife documentary.
- es: Narra durante 30 segundos lo que hace la otra persona, como en un documental sobre la vida salvaje.

**`dare.tongue_twister_faster`**

- pt-BR: Diga um trava-língua três vezes seguidas, cada vez mais rápido.
- en: Say a tongue twister three times in a row, faster each time.
- es: Di un trabalenguas tres veces seguidas, cada vez más rápido.

**`dare.useless_superpower_origin`**

- pt-BR: Revele a origem do seu superpoder mais inútil, com toda a emoção de um filme de super-herói.
- en: Reveal the origin story of your most useless superpower, with all the drama of a superhero film.
- es: Revela el origen de tu superpoder más inútil, con todo el drama de una película de superhéroes.

#### Special questions (both answer), level 2 (3)

**`special.film_genre_of_your_duo`**

- pt-BR: Cada um responde: se vocês fossem uma dupla de cinema, de que gênero seria o filme?
- en: Both of you: if you two were the duo in a film, what genre would it be?
- es: Cada quien responde: si ustedes fueran un dúo de película, ¿de qué género sería?

**`special.guess_the_other_persons_habit`**

- pt-BR: Cada um responde: que mania você acha que a outra pessoa tem? Quem chegou mais perto?
- en: Both of you: which little habit do you think the other person has? Who got closest?
- es: Cada quien responde: ¿qué manía crees que tiene la otra persona? ¿Quién se acercó más?

**`special.who_would_get_lost_first`**

- pt-BR: Cada um responde: se vocês viajassem para algum lugar, quem se perderia primeiro, e por quê?
- en: Both of you: if you two went on a trip, who’d get lost first, and why?
- es: Cada quien responde: si viajaran a algún lugar, ¿quién se perdería primero y por qué?

#### Surprises (both together), level 2 (3)

**`surprise.staring_contest_first_blink`**

- pt-BR: Desafio do olhar: encarem-se em silêncio, e quem piscar primeiro perde.
- en: Staring contest: both of you lock eyes in silence, and whoever blinks first loses.
- es: Duelo de miradas: mírense fijamente en silencio, y quien parpadee primero pierde.

**`surprise.mirror_game`**

- pt-BR: Jogo do espelho: por 20 segundos, quem está na vez faz movimentos lentos e a outra pessoa copia tudo.
- en: Mirror game: for 20 seconds, whoever’s turn it is moves slowly and the other person copies everything.
- es: Juego del espejo: durante 20 segundos, quien tiene el turno se mueve despacio y la otra persona lo copia todo.

**`surprise.four_line_duet_song`**

- pt-BR: Inventem juntos e cantem uma música de quatro versos sobre esta partida: dois versos para cada pessoa.
- en: Together, make up and sing a four-line song about this game: two lines each.
- es: Inventen juntos y canten una canción de cuatro versos sobre esta partida: dos versos cada quien.

### Level 3: Provocante (Flirty, Provocador)

> Flerte, charme e provocação, sem nada explícito.
>
> Flirting, charm and teasing, nothing explicit.
>
> Coqueteo, encanto y provocación, sin nada explícito.

#### Truths, level 3 (10)

**`truth.most_creative_chat_up_line`**

- pt-BR: Qual foi a cantada mais criativa que já usaram com você? Funcionou?
- en: What’s the most creative chat-up line anyone’s ever tried on you? Did it work?
- es: ¿Cuál es la frase de conquista más creativa que te han dicho? ¿Funcionó?

**`truth.secret_flirting_weapon`**

- pt-BR: Na hora de flertar, qual é a sua arma secreta?
- en: When it comes to flirting, what’s your secret weapon?
- es: A la hora de coquetear, ¿cuál es tu arma secreta?

**`truth.outfit_that_boosts_confidence`**

- pt-BR: Que roupa faz você se sentir mais confiante num encontro?
- en: Which outfit makes you feel most confident on a date?
- es: ¿Qué ropa te hace sentir con más confianza en una cita?

**`truth.fictional_character_crush`**

- pt-BR: Que personagem de filme ou série já fez seu coração bater mais forte?
- en: Which character from a film or series has made your heart beat faster?
- es: ¿Qué personaje de película o serie te ha acelerado el corazón?

**`truth.flirting_by_message_or_in_person`**

- pt-BR: Você flerta melhor por mensagem ou cara a cara? Por quê?
- en: Are you better at flirting by message or face to face? Why?
- es: ¿Coqueteas mejor por mensaje o cara a cara? ¿Por qué?

**`truth.secret_crush_kept_for_ages`**

- pt-BR: Você já guardou uma paixonite em segredo por muito tempo? Chegou a se declarar?
- en: Have you ever kept a crush secret for ages? Did you ever tell them?
- es: ¿Alguna vez te gustó alguien en secreto durante mucho tiempo? ¿Llegaste a decírselo?

**`truth.most_romantic_thing_you_did`**

- pt-BR: Qual foi a coisa mais romântica que você já fez por alguém?
- en: What’s the most romantic thing you’ve ever done for someone?
- es: ¿Qué es lo más romántico que has hecho por alguien?

**`truth.what_makes_you_blush`**

- pt-BR: O que é capaz de fazer você corar na mesma hora?
- en: What’s guaranteed to make you blush on the spot?
- es: ¿Qué es capaz de sonrojarte al instante?

**`truth.flirting_noticed_much_later`**

- pt-BR: Alguém já flertou com você e você só percebeu muito tempo depois?
- en: Has anyone ever flirted with you and you only realised much later?
- es: ¿Alguna vez alguien coqueteó contigo y te diste cuenta mucho después?

**`truth.perfect_first_kiss_setting`**

- pt-BR: Debaixo de chuva, ao pôr do sol ou numa noite estrelada: qual é o cenário perfeito para um primeiro beijo?
- en: In the rain, at sunset or on a starry night: what’s the perfect setting for a first kiss?
- es: Bajo la lluvia, al atardecer o en una noche estrellada: ¿cuál es el escenario perfecto para un primer beso?

#### Dares, level 3 (10)

**`dare.slowest_charming_wink`**

- pt-BR: Dê uma piscadinha bem lenta para a outra pessoa, com todo o charme que você tiver.
- en: Give the other person your slowest, most charming wink.
- es: Guíñale un ojo a la otra persona muy despacio, con todo el encanto que tengas.

**`dare.late_night_radio_compliment`**

- pt-BR: Faça um elogio à outra pessoa com aquela voz aveludada de programa de rádio da madrugada.
- en: Pay the other person a compliment in a velvety late-night radio voice.
- es: Hazle un cumplido a la otra persona con esa voz aterciopelada de programa de radio de madrugada.

**`dare.original_chat_up_line`**

- pt-BR: Crie uma cantada original para a outra pessoa e diga como se fosse a melhor de todos os tempos.
- en: Come up with an original chat-up line for the other person and deliver it as if it were the best of all time.
- es: Crea una frase de conquista original para la otra persona y dísela como si fuera la mejor de todos los tiempos.

**`dare.plan_perfect_date_for_two`**

- pt-BR: Descreva, em poucas frases, o encontro perfeito que você planejaria para vocês dois.
- en: In a few sentences, describe the perfect date you’d plan for the two of you.
- es: Describe en pocas frases la cita perfecta que planearías para los dos.

**`dare.across_a_crowded_room_look`**

- pt-BR: Lance para a outra pessoa aquele olhar de quem encontrou alguém especial do outro lado de uma festa lotada.
- en: Give the other person the look you’d give across a crowded room on spotting someone special.
- es: Dedícale a la otra persona esa mirada de quien descubre a alguien especial al otro lado de una fiesta llena de gente.

**`dare.romantic_film_line_delivery`**

- pt-BR: Diga para a outra pessoa, com toda a intensidade dramática, uma frase romântica de filme.
- en: Deliver a romantic film line to the other person with full dramatic intensity.
- es: Dile a la otra persona una frase romántica de película, con toda la intensidad dramática.

**`dare.smile_as_travel_attraction`**

- pt-BR: Descreva o sorriso da outra pessoa como se fosse a atração principal de um guia de viagem.
- en: Describe the other person’s smile as if it were the top attraction in a travel guide.
- es: Describe la sonrisa de la otra persona como si fuera la atracción principal de una guía de viajes.

**`dare.period_drama_flirting`**

- pt-BR: Flerte com a outra pessoa como num romance de época, cheio de reverências e palavras rebuscadas.
- en: Flirt with the other person as if you were in a period drama, all bows and flowery words.
- es: Coquetea con la otra persona como en una novela de época, con reverencias y palabras rebuscadas.

**`dare.eyebrow_teasing`**

- pt-BR: Provoque a outra pessoa só com as sobrancelhas, sem dizer uma palavra, por dez segundos.
- en: Tease the other person with nothing but your eyebrows for ten seconds, without a word.
- es: Provoca a la otra persona solo con las cejas, sin decir nada, durante diez segundos.

**`dare.name_three_ways`**

- pt-BR: Diga o nome da outra pessoa de três jeitos: com timidez, com confiança e de um jeito irresistível.
- en: Say the other person’s name three ways: shyly, confidently and irresistibly.
- es: Di el nombre de la otra persona de tres maneras: con timidez, con seguridad y de forma irresistible.

#### Special questions (both answer), level 3 (3)

**`special.one_word_for_the_other_persons_charm`**

- pt-BR: Cada um responde: que palavra resume o charme da outra pessoa?
- en: Both of you: what one word sums up the other person’s charm?
- es: Cada quien responde: ¿qué palabra resume el encanto de la otra persona?

**`special.direct_subtle_or_playful_flirting`**

- pt-BR: Cada um responde: você gosta mais de flerte direto, sutil ou bem-humorado?
- en: Both of you: do you like flirting best when it’s direct, subtle or playful?
- es: Cada quien responde: ¿qué coqueteo te gusta más: directo, sutil o con humor?

**`special.moment_in_this_game_that_made_you_smile`**

- pt-BR: Cada um responde: que momento desta partida te fez sorrir sem querer?
- en: Both of you: which moment of this game made you smile without meaning to?
- es: Cada quien responde: ¿qué momento de esta partida te sacó una sonrisa sin querer?

#### Surprises (both together), level 3 (3)

**`surprise.one_word_for_the_mood`**

- pt-BR: No três, digam os dois ao mesmo tempo uma palavra que resuma o clima entre vocês agora.
- en: On three, both of you say one word that sums up the mood between you right now.
- es: A la cuenta de tres, digan los dos una palabra que resuma el ambiente entre ustedes ahora.

**`surprise.soundtrack_for_this_scene`**

- pt-BR: Sem pensar muito, escolham juntos a música que tocaria agora se esta cena fosse de um filme romântico.
- en: Without overthinking it, choose together the song that would be playing if this were a scene in a romantic film.
- es: Sin pensarlo mucho, elijan juntos la canción que sonaría ahora si esta fuera una escena de película romántica.

**`surprise.compliment_duel`**

- pt-BR: Duelo de elogios: revezem-se em elogios rápidos até alguém hesitar ou ficar sem graça.
- en: Compliment duel: take turns trading quick compliments until one of you hesitates or blushes.
- es: Duelo de cumplidos: túrnense para decirse cumplidos rápidos hasta que alguien dude o se sonroje.

### Level 4: Íntimo (Intimate, Íntimo)

> Proximidade, carinho e desejo, com delicadeza.
>
> Closeness, tenderness and desire, tastefully.
>
> Cercanía, ternura y deseo, con delicadeza.

#### Truths, level 4 (10)

**`truth.gesture_that_makes_you_feel_wanted`**

- pt-BR: Vindo de alguém especial, que gesto faz você se sentir desejável de verdade?
- en: What gesture from someone special makes you feel truly wanted?
- es: ¿Qué gesto de alguien especial te hace sentir deseable de verdad?

**`truth.hug_that_disarms_you`**

- pt-BR: Que tipo de abraço te desarma por completo?
- en: What kind of hug completely disarms you?
- es: ¿Qué tipo de abrazo te desarma por completo?

**`truth.tender_words_you_keep_to_yourself`**

- pt-BR: Que coisa carinhosa você sente vontade de dizer, mas costuma guardar só para você?
- en: What tender thing do you often feel like saying but usually keep to yourself?
- es: ¿Qué cosa cariñosa te dan ganas de decir, pero sueles guardarte?

**`truth.understood_without_explaining`**

- pt-BR: Você se lembra da última vez que alguém te entendeu sem você precisar explicar nada?
- en: Do you remember the last time someone understood you without you having to explain a thing?
- es: ¿Recuerdas la última vez que alguien te entendió sin que tuvieras que explicar nada?

**`truth.side_shown_only_with_trust`**

- pt-BR: O que você só mostra para quem já conquistou a sua confiança?
- en: What side of you do you only show to people who’ve earned your trust?
- es: ¿Qué lado tuyo solo le muestras a quien se ha ganado tu confianza?

**`truth.beauty_of_someone_opening_up`**

- pt-BR: O que você acha mais bonito quando alguém se abre com você?
- en: What do you find most beautiful when someone opens up to you?
- es: ¿Qué te parece más bonito cuando alguien se abre contigo?

**`truth.how_you_know_you_are_falling`**

- pt-BR: Como você percebe que está começando a se apaixonar?
- en: How do you know you’re starting to fall for someone?
- es: ¿Cómo te das cuenta de que te estás empezando a enamorar?

**`truth.words_that_would_melt_you`**

- pt-BR: Que frase, dita baixinho, te derreteria na hora?
- en: What could someone say softly that would melt you?
- es: ¿Qué frase, dicha en voz baja, te derretiría?

**`truth.kiss_that_says_the_most`**

- pt-BR: Beijo na testa, no rosto ou na mão: qual deles diz mais para você?
- en: A kiss on the forehead, the cheek or the hand: which says the most to you?
- es: Un beso en la frente, en la mejilla o en la mano: ¿cuál te dice más?

**`truth.showing_you_miss_someone`**

- pt-BR: Quando bate a saudade de alguém especial, como você demonstra?
- en: When you miss someone special, how do you let them know?
- es: Cuando extrañas a alguien especial, ¿cómo se lo demuestras?

#### Dares, level 4 (10)

**`dare.eye_contact_what_caught_you`**

- pt-BR: Olhe nos olhos da outra pessoa e diga, sem desviar o olhar, o que mais chamou sua atenção desde que vocês se conheceram.
- en: Look the other person in the eye and, without glancing away, say what has caught your attention most since you met.
- es: Mira a los ojos a la otra persona y dile, sin apartar la mirada, qué es lo que más te llamó la atención desde que se conocieron.

**`dare.whisper_what_brings_closeness`**

- pt-BR: Sussurre o que faz você se sentir perto de alguém, mesmo quando há distância.
- en: Whisper what makes you feel close to someone, even when you’re far apart.
- es: Susurra qué te hace sentir cerca de alguien, incluso cuando hay distancia.

**`dare.ideal_first_kiss_three_words`**

- pt-BR: Descreva em três palavras, bem devagar, o seu primeiro beijo ideal.
- en: Describe your ideal first kiss in three words, slowly.
- es: Describe en tres palabras, muy despacio, tu primer beso ideal.

**`dare.blown_kiss_with_message`**

- pt-BR: Mande um beijo no ar para a outra pessoa e conte o que vai junto com ele.
- en: Blow the other person a kiss and say what you’re sending along with it.
- es: Lánzale un beso a la otra persona y cuéntale qué va junto con él.

**`dare.describe_hug_you_would_give`**

- pt-BR: Descreva, sem pressa, o abraço que você daria agora na outra pessoa: quanto tempo duraria e o que ele diria.
- en: Take your time describing the hug you’d give the other person right now: how long it would last and what it would say.
- es: Describe sin prisa el abrazo que le darías ahora a la otra persona: cuánto duraría y qué le diría.

**`dare.verse_for_this_moment`**

- pt-BR: Recite um verso de música ou de poema que traduza o que você sente neste momento.
- en: Quote a line from a song or poem that captures how you feel right now.
- es: Recita un verso de una canción o de un poema que exprese lo que sientes en este momento.

**`dare.love_letter_opening_lines`**

- pt-BR: Improvise em voz alta as primeiras linhas de uma carta de amor para a outra pessoa.
- en: Improvise, out loud, the opening lines of a love letter to the other person.
- es: Improvisa en voz alta las primeras líneas de una carta de amor para la otra persona.

**`dare.what_charms_you_about_their_voice`**

- pt-BR: Diga o que mais encanta você na voz da outra pessoa e quando reparou nisso pela primeira vez.
- en: Tell the other person what charms you most about their voice, and when you first noticed it.
- es: Dile a la otra persona qué es lo que más te encanta de su voz y cuándo lo notaste por primera vez.

**`dare.small_promise_you_can_keep`**

- pt-BR: Faça uma pequena promessa à outra pessoa, daquelas que você consegue cumprir a partir de hoje.
- en: Make the other person a small promise, the kind you can actually keep, starting today.
- es: Hazle a la otra persona una pequeña promesa, de esas que puedes cumplir desde hoy.

**`dare.hope_you_never_forget`**

- pt-BR: Complete esta frase para a outra pessoa: “Espero que você nunca esqueça que eu…”
- en: Finish this sentence to the other person: “I hope you never forget that I…”
- es: Completa esta frase para la otra persona: “Ojalá nunca olvides que yo…”

#### Special questions (both answer), level 4 (3)

**`special.attraction_versus_connection`**

- pt-BR: Cada um responde: para você, qual é a diferença entre atração e conexão?
- en: Both of you: for you, what’s the difference between attraction and connection?
- es: Cada quien responde: para ti, ¿cuál es la diferencia entre atracción y conexión?

**`special.simple_moment_over_grand_gestures`**

- pt-BR: Cada um responde: que momento simples a dois você acha mais romântico do que qualquer grande gesto?
- en: Both of you: which simple moment for two feels more romantic to you than any grand gesture?
- es: Cada quien responde: ¿qué momento sencillo para dos te parece más romántico que cualquier gran gesto?

**`special.taking_good_care_of_your_heart`**

- pt-BR: Cada um responde: o que alguém precisa saber para cuidar bem do seu coração?
- en: Both of you: what does someone need to know to take good care of your heart?
- es: Cada quien responde: ¿qué necesita saber alguien para cuidar bien de tu corazón?

#### Surprises (both together), level 4 (3)

**`surprise.breathe_in_sync`**

- pt-BR: Façam dez respirações no mesmo ritmo, olhos nos olhos, e depois digam como foi.
- en: Both of you take ten breaths in time with each other, holding each other’s gaze, then say how it felt.
- es: Hagan diez respiraciones al mismo ritmo, mirándose a los ojos, y luego digan cómo se sintieron.

**`surprise.sweet_nicknames_for_each_other`**

- pt-BR: Em meio minuto, criem juntos um apelido carinhoso para cada pessoa da partida.
- en: Together, in half a minute, come up with a sweet nickname for each of you.
- es: En medio minuto, inventen juntos un apodo cariñoso para cada quien.

**`surprise.eyes_closed_picture_a_smile`**

- pt-BR: Fechem os olhos por dez segundos, imaginem a outra pessoa sorrindo e, ao abri-los, contem o que viram.
- en: Both of you close your eyes for ten seconds and picture the other person smiling, then open them and describe what you saw.
- es: Cierren los ojos diez segundos, imaginen a la otra persona sonriendo y, al abrirlos, cuenten lo que vieron.
