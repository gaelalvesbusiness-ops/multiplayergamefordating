# Fewer repeated reads: Entre Nós, Verdade ou Desafio and Modo Casal

**23 December 2026. Done and measured on this computer only, against the local backend; uncommitted.** Not yet run against the test project or on a phone: see [what needs testing again](#what-needs-testing-again).

The test project's journeys found Verdade ou Desafio reading its list of games about 35 to 40 times a minute, twice after each move, and Entre Nós about 30 times a minute. Modo Casal once took 11.4 seconds to open. This is what caused the repeated reads, what changed, and what was measured before and after. The database's allowances weren't touched.

## Contents

- [Summary](#summary)
- [What was looked at](#what-was-looked-at)
- [The causes](#the-causes)
- [The change](#the-change)
- [Measured before and after](#measured-before-and-after)
- [Modo Casal and the 11.4 seconds](#modo-casal-and-the-114-seconds)
- [What it costs](#what-it-costs)
- [Checked afterwards](#checked-afterwards)
- [Left as it is](#left-as-it-is)
- [What needs testing again](#what-needs-testing-again)

## Summary

The same moves, at the same pace, on the same build of the website, before and after, per player:

| What                                   |  Before | After | Change |
| -------------------------------------- | ------: | ----: | -----: |
| Entre Nós, 5 questions: quiz list      |   25–26 | 15–16 |  −40 % |
| Entre Nós: answers read                |      27 |    15 |  −44 % |
| Entre Nós: every request               |   62–63 | 40–41 |  −35 % |
| Verdade ou Desafio, 6 turns: game list |   31–33 |    16 |  −50 % |
| Verdade ou Desafio: turns read         |   37–39 |    15 |  −60 % |
| Verdade ou Desafio: couple read        |   29–30 |     1 |  −97 % |
| Verdade ou Desafio: every request      | 170–177 | 77–78 |  −55 % |
| Modo Casal, 5 rounds: refused requests |      16 |     0 |        |

The other player saw each change as fast as before, or faster: see [the times](#times-on-the-other-screen).

## What was looked at

| Asked about                      | Found                                                                                                                                                                                                                                |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Duplicate Realtime subscriptions | **None.** Each player has one channel, `player:<id>`, shared by every list (`watchPlayer` in `src/services/live.ts`), and each list's provider is mounted once, in the app's layout.                                                 |
| Redundant state refreshes        | **Yes, three kinds:** a second read for the second message of the same change; an explicit read after the player's own change, then another for that change's live update; and per-game reads on every list read, changed or not.    |
| Overlapping polling              | **No.** Each list also checks once a minute with live updates working (every 15 seconds without them), which adds at most one read to a 24-second measurement. That check now also counts as the read a live update was waiting for. |
| React effect dependencies        | **Yes.** The turns, the couple's Verdade ou Desafio settings, a quiz's answers and Modo Casal's details were read again whenever any list was read (`changes`), not when what they show had changed.                                 |
| Event-triggered refetching       | **Yes.** A live update is an empty message, one for each row a change touches. A spin touches two rows, so it came as two messages, and each was read.                                                                               |
| Request deduplication            | **Missing.** Nothing tied a waiting read to one already under way. Now one read covers every message that came before it started.                                                                                                    |

## The causes

1. **Two reads for one change.** A spin adds a turn and changes its game. The database sends one empty message per row, a few milliseconds apart. The lists read at once on the first, and again about 300 ms later for the second. The test project showed it for the partner in Verdade ou Desafio: the list at +212 ms and again at +508 ms, each followed by the turns and the couple.
2. **The player's own change, read twice.** After a move, the screen read the list itself. The move's own live update then arrived and read it again.
3. **Per-game reads for nothing.** Each list read also read the game's turns (`useTruthOrDareGame`), the couple's settings for the game (`CoupleTogether`, even for players who aren't a couple) and, in Entre Nós, the quiz's answers (`useQuizSession`). On top of that, the Verdade ou Desafio page read the turns itself after a move, in parallel with the list.
4. **Modo Casal's details for every list.** The dashboard read the couple's history, insights and sessions again after every Modo Casal, Entre Nós or Verdade ou Desafio list read: six times on opening it.

The repeated reads did more than cost requests. The lists share one allowance per player, 60 reads a minute (`browse`). Spent on repeats, it ran out, and the next read was refused: see [Modo Casal](#modo-casal-and-the-114-seconds).

## The change

`src/lib/liveRefresh.ts`, new, decides when a list is read; the Entre Nós, Verdade ou Desafio and Modo Casal providers use it:

- **One read per burst.** A list is read once, 40 ms after a burst's first message, not once per message.
- **A read covers what came before it.** Whatever starts a read (a live update, the regular check, coming back to the app, a retry), a read waiting for messages already in is dropped.
- **The player's own change is read once.** After it, the screen waits for that change's live update (200 ms at most), then reads once for both. Without live updates, it reads at once.
- Live updates that keep coming are still read at most once every 300 ms, as before.

And what's read alongside the lists follows what it shows:

| What                                              | Read again when                                                                                                         |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| A game's turns (`useTruthOrDareGame`)             | the game has changed: every change to a game or a turn updates the game, which the list returns (`gameVersion`)         |
| A couple's settings for a game (`CoupleTogether`) | once per game; again when the game changes only if they're a couple who can play together there                         |
| A quiz's answers (`useQuizSession`)               | the number of answers has changed: answers are only ever added, one per question                                        |
| Modo Casal's details (`useCoupleDetails`)         | the couple, or a quiz or game between the two, has changed; one read at a time, and one more at most if asked meanwhile |
| Any of these after a failed read                  | at every list read, as before, until one succeeds                                                                       |

`tests/liveRefresh.test.ts` covers the timing with a made-up clock: bursts, the gap, a read covering a waiting one, the player's own change with and without live updates, and stopping.

## Measured before and after

**How.** On the local backend (`C:\Users\root\Documents\multifulgame-local-backend`: PostgreSQL 17 with all 42 migrations, PostgREST, and stand-ins for Supabase Auth and Realtime). Two browsers played the same moves at a fixed pace: 1.5 seconds between one person's actions, as in the test project's journeys, and 4 seconds counted after the last one. The switches were as on the test project (photos and the private camera off). The script is `journeys/measure.mjs` there; the results are in `results/measure-before` and `results/measure-after`. Both builds are the website's production build: the same code before and after, apart from this change.

### Requests per player

| Part                                                                             | Before                                                                | After                                                             |
| -------------------------------------------------------------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------- |
| Entre Nós, 5 questions (24–25 s)                                                 | list 25 and 26, answers 27, in all 62 and 63                          | list 15 and 16, answers 15, in all 40 and 41                      |
| Verdade ou Desafio, 6 turns (23–24 s)                                            | list 33 and 31, turns 39 and 37, couple 30 and 29, in all 177 and 169 | list 16 and 16, turns 15 and 15, couple 1 and 1, in all 77 and 78 |
| Modo Casal, 5 rounds of leaving and confirming, and opening the dashboard afresh | 16 requests refused (`too_many_requests`); one dashboard never opened | none refused; every dashboard opened                              |

After the change, a list is read about once for each change either player makes. In this measurement a move came every 1.5 seconds, so 16 reads in 24 seconds is still about 40 a minute. With people playing, a turn lasts as long as the truth or the dare takes, and the rate falls with it.

The Verdade ou Desafio totals include the view-once photo reads (about 15 of each, once per list read): the website has them, the store apps don't. See [left as it is](#left-as-it-is).

### Times on the other screen

From the action to the other player's screen showing it, in milliseconds, on the local backend:

| What                                                    | Before: median (max) | After: median (max) |
| ------------------------------------------------------- | -------------------: | ------------------: |
| Entre Nós: "Ana has answered" on Bruno's screen         |            153 (187) |           148 (198) |
| Entre Nós: Bruno's answer arrives on Ana's screen       |            300 (643) |           138 (265) |
| Verdade ou Desafio: the spin on the other screen        |            132 (255) |           148 (226) |
| Verdade ou Desafio: the turn passes on the other screen |            102 (134) |           122 (139) |
| Modo Casal: the dashboard opens for the partner         |            131 (344) |            47 (148) |
| Modo Casal: opening the dashboard afresh                |   350 (383), 1 never |           247 (314) |

## Modo Casal and the 11.4 seconds

**The 11.4 seconds wasn't reproduced, so it isn't claimed fixed.** It happened once, in the fourth run of the test project's Modo Casal journey (`test-project-report.md`, journey 4). What its record shows:

- The timer started before the script's pause of about 1 to 2 seconds before Ana's tap, not at the tap.
- The script looked at Ben's screen only after Ana's own dashboard had opened.
- The broadcast reached Ben 3.8 seconds after the timer started: 2 to 3 seconds after the tap, instead of the usual 0.2. That's on the server's side, not the app's.
- Ben's app had started every read the dashboard needs by 4.6 seconds (the couple, friends, history, insights and sessions), and none was refused.

So most of the 11.4 seconds was the script waiting, and the rest a late broadcast whose cause isn't known. In the fifth run, timed from the tap with Ben's screen watched first, it took 0.9 seconds.

**On this computer**, in 5 rounds on each build, the partner's dashboard opened in 131 ms at the median before and 47 ms after, 344 ms and 148 ms at most.

**What was reproducible, and fixed:**

| Checked                      | Found                                                                                                                                                                                                                                                           |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sequential database requests | One necessary step: the history, insights and sessions need the couple's id, so they follow the list of couples. The three are read together. Everything else on opening starts at once.                                                                        |
| A request waterfall          | None beyond that step.                                                                                                                                                                                                                                          |
| Subscription start-up        | Each list reads once on opening, and once more when live updates connect, to catch anything between the two. Kept: without it, a change made in that moment would be missed until the next check.                                                               |
| Loading-state dependencies   | The dashboard waits only for the couple. The details show as they come.                                                                                                                                                                                         |
| Unnecessary reads            | The details were read six times on opening the dashboard (cause 4). Now two or three times.                                                                                                                                                                     |
| **Refused reads**            | **The cause of a slow dashboard.** Before the change, the repeated reads used up the player's allowance, the dashboard's own list of couples was refused, and in one round it didn't open within 15 seconds. After: none refused, every one open within 314 ms. |

## What it costs

- The other player's screen waits up to 40 ms more for a change than it would without the gathering of a burst. The measured times above include it.
- The player's own screen updates when their change's live update arrives, 200 ms at most after the change, instead of reading at once. Without live updates, it reads at once, as before.
- Reconnecting still reads straight away, 40 ms after the connection is back. The regular checks are unchanged.

## Checked afterwards

On the local backend, with the changed build:

| Journey                                            | Result                                                                        |
| -------------------------------------------------- | ----------------------------------------------------------------------------- |
| A: sign-up, Discover, a match                      | 21 of 21                                                                      |
| B: messages, flirting, the 48-hour requests        | 21 of 21                                                                      |
| C: Entre Nós                                       | 27 of 27                                                                      |
| D: Verdade ou Desafio and Modo Casal               | 33 of 33 (the 2 problems are the intended `couple_already_linked`, as before) |
| E: view-once photos and the private camera         | 40 of 40, three runs                                                          |
| F: the 18+ area                                    | 14 of 14                                                                      |
| Live updates down: the lists fall back to checking | 2 of 2, no refused reads                                                      |

Journey E spins the wheel as fast as the computer can, without pauses, until it lands on a photo. Before the change, its runs had 5 and 21 refused reads, and in the second one check failed: the wheel still offered a photo after the player withdrew, most likely because a read that would have removed it was refused. After the change, two runs had no refused reads and one had 8, with every check passed. Two runs also had reads of a game that had just ended: they started a few milliseconds before the journey's block ended it, and were answered `truth_or_dare_not_found`. The page keeps what it shows and shows the game as gone at the next read. The build before the change sent the same reads; they didn't show because the lists before them were being refused.

The unit tests pass: see the [regression results](client-delivery-preparation.md#regression-checks).

## Left as it is

- **The view-once photo reads.** On the website and in the camera test app, the photo agreement and the game's photos are read again at every list read. They can't follow the game like the turns do: a photo or an agreement changing doesn't change the game. The store apps leave these screens out (`src/lib/nativeBuild.ts`), so they make none of these reads.
- **The read when live updates connect.** Kept, for the reason in [the table](#modo-casal-and-the-114-seconds).
- **The allowances.** Unchanged: 60 list reads a minute per player.

## What needs testing again

Against the test project, with `1.0-test.4` or the website built from this code, and only with approval, since the journeys add test data:

- the journeys for Entre Nós (E), Verdade ou Desafio (F), Modo Casal (G) and the card game and Tic-tac-toe (H), to measure the reads per minute there and confirm every live update still arrives;
- in Modo Casal, the dashboard opening for the partner, several times, to see whether a late broadcast happens again;
- on two phones, a game of each, including turning the network off and on in the middle.
