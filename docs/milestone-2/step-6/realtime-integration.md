# Live updates

Milestone 2, Step 6. Written on 15 December 2026, for developers.

How the two players in an experience hear about invitations, answers, messages and endings straight away. Step 6 adds **no new channel, event, rule or trigger** for this: an experience is an interaction, so it uses Step 4's live updates ([Step 4's live updates](../step-4/realtime-integration.md)).

## What's sent

| When                                                                                                                                            | Sent by                         | To                                               |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------------------------ |
| An invitation is made, accepted, declined, withdrawn or expires; an experience ends                                                             | Step 4's `announce_interaction` | Both players                                     |
| The database closes one: the switch turned off, a block, a suspension, a report that someone seems under 18, a match ending, an account deleted | The same                        | Both players                                     |
| A message or gesture is sent                                                                                                                    | `announce_interaction_message`  | Both players: the sender for their other devices |
| A player reads their messages                                                                                                                   | `announce_interaction`          | Only that player, for their other devices        |
| A player agrees to the guidelines, leaves the area, or changes their preferences                                                                | Nothing                         | Nobody                                           |

Every message is the event `interactions` on the player's own private channel, `player:<id>`, which only they can join, and **every message is empty: `{}`**. It says only "your interactions have changed". The app then asks the database, which returns only what this player may see. So none of these ever travels on a channel:

- a theme;
- a consent;
- a preference;
- a message or gesture;
- a reason;
- who reported whom.

**Preferences send nothing at all.** A match finds out which themes they have in common only by asking, and only for themselves ([consent and boundaries](consent-and-boundaries.md#preferences)). So changing preferences can't be watched, and nobody learns that someone opted in or out.

## In the app

The app reads everything again when it's told something changed. It never applies a change on top of what's on screen.

- **`useExperiences`** (`src/hooks/useExperiences.ts`) reads the player's experiences each time Step 4's `InteractionsProvider` reads their interactions. That happens:
  - on each live update;
  - when the connection comes back;
  - when the app comes back to the foreground, or the device back online;
  - every minute anyway, or every 5 seconds while live updates can't connect.

  One copy serves every screen, and an answer that arrives after a newer one is dropped.

- **The experience screen** catches up on its messages the way Step 4's conversation does: after the newest it has, page by page, in order, without duplicates. It marks them read only while the page is in view (`useVisible`).
- **`useArea`** (`src/hooks/useArea.ts`) reads where the player stands with the area when a screen asks, at most once a minute, and again after they act. The database checks every request again, so a screen that's out of date can't let anyone in.
- **The match screen** reads which themes the two have in common when it opens, and again when an experience between them closes.
- **No pop-up notices for experiences.** Step 4's notices ("Ana wants to chat with you") leave experiences out. Instead, Matches' link to the area says how many invitations are waiting, and the match's card shows the invitation, both live.

## Refreshing, reconnecting, and two devices

- **Refreshing** reads the experience, its messages and its state from the database, so it's just as it was. A request is a row in the database, so an invitation also survives a refresh, on both sides.
- **Losing the connection:** the screen keeps what it read, and reads everything again as soon as the device is back online. Sending uses the same code as Step 4's conversations: a message pressed while offline isn't sent, the player is told, and can send it again. A message sent twice with the same `client_id` is stored once. The browser test covered a message arriving after a lost connection, not one sent while offline.
- **Two devices for one player:** both follow the same channel, and each reads the same experience. Accepting from both returns `accepted` on both, and starts it once.
- **Never moved anywhere:** a player is never taken into an experience. The one who accepts goes to it, because they chose to. The one who asked is told it's on, and opens it when they like.

## When it ends

Whoever ends it, and however, both players' apps are told at once. The one who left reads "You left the experience. It has ended for both of you." The other reads only "This experience has ended.":

- never why;
- never that a report, a block, a suspension or a lapsed check was involved.

A player who blocks, or whose match ends, goes back to Matches, as for any interaction.

## What it doesn't do

- No push notifications, as before.
- No new channel, rule or event name.
- No presence or typing in experiences.

## Tested

| What                                                                                      | Where                                                       | Result                                                                               |
| ----------------------------------------------------------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| Every change to an experience sends empty messages, on the two players' own channels only | `tests/experiences.test.ts`                                 | Passes                                                                               |
| Agreeing, leaving the area and changing preferences send nothing                          | The same                                                    | Passes                                                                               |
| The payloads are `{}`, and only the player can read their channel                         | The security review, on Postgres 17                         | Passes                                                                               |
| 2,028 live updates sent while everything ran at the same instant: none had any content    | The concurrency tests                                       | Passes                                                                               |
| An invitation, its acceptance and a message reach the other player live, in Chrome        | Two made-up players, two browser sessions, on this computer | Passes                                                                               |
| Refreshing in the middle of an experience                                                 | The same                                                    | Passes: the same experience, still on, with its message                              |
| Losing the connection while the other player sends                                        | The same                                                    | Passes: the message arrived once back online, without reloading                      |
| Switching the area off while an experience is open                                        | The same                                                    | Passes: it ended at once, live, and the area said it wasn't open                     |
| Every live update in the browser session was empty                                        | The same                                                    | Passes                                                                               |
| Supabase's own Realtime server                                                            | Not done: the migrations aren't on any Supabase project yet | **Not tested.** [The test project's procedure](test-project-validation.md) covers it |
| Two physical devices                                                                      | Not done                                                    | **Not tested.** For Step 7                                                           |

The browser tests ran on this computer, with the project's migrations on Postgres (PGlite) and a stand-in for Supabase's Realtime that sends what `realtime.messages` stores. Supabase's own server sends the same messages, as the test project showed for Steps 4 and 5, but that hasn't been checked for Step 6.
