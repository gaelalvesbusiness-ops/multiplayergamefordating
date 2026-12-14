# Live updates

Milestone 2, Step 4. Written on 14 December 2026.

How each player hears about requests, answers and messages straight away, without push notifications. It reuses the private channels from Milestone 1 and Step 3, and adds no new channel and no new Realtime rule.

## What's sent

Each player has a private Supabase Realtime channel, `player:<id>`, which only they can join. It already carries `changed` (invitations and rooms) and `matches` (Step 3). Step 4 adds a third event, **`interactions`**, on the same channel.

| Sent by                        | When                                                                                           | To                                               |
| ------------------------------ | ---------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `announce_interaction`         | A request is made, accepted, declined, withdrawn, expires, ends, or is deleted with an account | Both players                                     |
| `announce_interaction`         | A player reads their messages                                                                  | **Only that player**, for their other devices    |
| `announce_interaction_message` | A message or gesture is sent                                                                   | Both players: the sender for their other devices |
| Milestone 1's triggers         | A game interaction's room opens or closes                                                      | Both players, with `changed`, as before          |

**Every message is empty: `{}`.** It says only "your interactions have changed". (On Supabase, Realtime adds one field of its own to every message it stores and sends, `id`: a new random id for that message, the same as its row in `realtime.messages`. It names no player, match, interaction or message. The test project confirmed this for every one of its messages.) The app then asks the database, through `get_my_interactions()` and, if a conversation is open, `get_interaction_messages()`, which return only what this player may see. So no message, gesture, id, name or status ever travels on a channel, and a message that arrives late can't show anything it shouldn't. The browser tests read every message sent during a whole session: all were `{}`, all on the two players' own channels. On the test project, every stored message was `{}` apart from that `id`.

Nothing is sent when a player is blocked, beyond what Step 3 already sends: the blocked player's app reads its matches and interactions again, and finds the match gone, as if removed. Nothing is sent about reading to the other player.

## In the app

```mermaid
flowchart LR
  DB[(Database triggers)] -- "player:&lt;id&gt; · interactions" --> Hub
  DB -- "player:&lt;id&gt; · changed" --> Hub
  DB -- "player:&lt;id&gt; · matches" --> Hub
  Hub["One shared channel per player<br/>src/services/live.ts"] -- interactions --> Interactions["InteractionsProvider<br/>requests, unread counts, notices"]
  Hub -- changed --> Games["GamesProvider<br/>invitations and rooms"]
  Hub -- matches --> Discovery["DiscoveryProvider<br/>matches"]
  Interactions --> Talk["The conversation screen<br/>(catches up on its history)"]
  Interactions --> Options[The match screen's cards]
  Interactions --> Notice[The notice]
  Interactions --> Badge[The counts in Matches and the navigation]
```

`InteractionsProvider`, in `src/components/interactions/`, wraps every logged-in screen, inside Step 3's `DiscoveryProvider`. It listens for `interactions` on the shared channel that Step 3 introduced, and reads the player's interactions again:

- on each message, at most once every 0.4 seconds, so a burst of changes is one request;
- when the connection comes back, to catch up on anything missed, messages included;
- when the player comes back to the app or back online;
- every minute anyway, or every 5 seconds while live updates can't connect, which is the fallback if Realtime isn't working.

It does nothing while the player can't see matches: while discovery is switched off, it never asks the database for interactions. On a database without the Step 4 migrations, it would get "not ready", and the match screen would leave the section out.

**An open conversation catches up.** Each time the interactions are read again, the conversation screen asks for messages after the newest it has, page by page, until it has them all. So after a lost connection, a sleeping phone or a reload, the history fills in, in order, without duplicates.

## Notices

When something happens that the player didn't do themselves, a notice appears at the top of whatever screen they're on, with **View** and **Dismiss**:

| What happened                    | The notice says (in English)              | View goes to     |
| -------------------------------- | ----------------------------------------- | ---------------- |
| The other player asks            | "Ana wants to chat with you."             | The match        |
| They accept the player's request | "Ana accepted. You can chat now."         | The conversation |
| They accept a game               | "Ana accepted. Your room is open."        | The room         |
| They say "Not now"               | "Ana said not now."                       | The match        |
| They withdraw their request      | "Ana withdrew a request."                 | The match        |
| They end it                      | "Ana ended the conversation."             | The match        |
| They send a message or gesture   | "Ana sent you a message." / "…a gesture." | The conversation |

The notice is a polite status message, so a screen reader announces it without interrupting. It never takes focus.

**Worked out, never repeated.** The app compares each answer from the database with the one before, and says only what changed since. So:

- **No duplicates.** A notice is shown once, however many messages, reconnections or refreshes follow. When several things happen at once, the latest is shown.
- **A reload isn't news.** After opening or reloading the app, what's waiting is shown in the counts and on the match screen, not as notices.
- **Nothing the player is looking at.** No notice for messages in the conversation that's open on screen, and a notice goes away by itself once the player reaches what it's about.
- **Not during a game.** While a player is in a game room, notices wait until they leave it, so a message doesn't interrupt their turn. Accepting a game from a match doesn't show Milestone 1's "Your invitation has been accepted" as well: one notice is enough.

The counts of waiting requests and unread messages, on the match screen, in the Matches list and on the Matches link in the navigation, are always up to date, notice or not.

![A request, from elsewhere in the app](screenshots/notice-request-phone-en.png)

## Logging out

The provider belongs to the logged-in player. Logging out stops it: it stops listening, the shared channel closes once nothing else needs it, and the next player starts with nothing from the last, not even which notices were shown. The browser test logged out and checked that the channel was left, and that the app asked for nothing more as that player.

## What it doesn't do

- **No push notifications**, as the brief said. A player hears about requests and messages only while the app is open, in the foreground or recently. Otherwise they see them, with the counts, the next time they open it.
- **No typing indicator, read receipt or "last seen"**.
- **No new channel.** There's no `conversation:<id>` channel as Step 1 planned: the player channel reaches exactly the two players, already has its rule, and is already cleaned up on logout.

## Tested

In Chrome, with two players on two phone-sized screens, against a local stand-in for Supabase that sends each event as the database does, with an empty message, and refuses to let a player join another's channel:

- requests, answers, messages, gestures and games reached the other player within moments, and the right notice appeared once;
- no notice for the open conversation, none during a game, and the message that arrived during the game was there afterwards;
- after a reload, the history and choices came back; after the live updates dropped and came back, the missed message arrived; offline, a message said "Not sent" and was sent once when tried again;
- every message on a channel was `{}`, only on the two players' own channels, and joining another player's channel was refused;
- logging out left the channel.

In the database: each event is sent to exactly the two players, and when a player reads, only to them. See [the testing report](testing-report.md).

Not tested: a real Supabase Realtime server, and real phones. The [test project procedure](test-project-validation.md) does the first.
