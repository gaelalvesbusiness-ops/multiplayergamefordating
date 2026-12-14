# Live updates

Milestone 2, Step 3. Written on 14 December 2026.

How the app hears about new and ended matches straight away, without push notifications. It reuses Milestone 1's private channels, and adds no new channel.

## What's sent

Each player already has a private Supabase Realtime channel, `player:<id>`, which only they can join (`send_live_updates_privately.sql`). Milestone 1 sends a `changed` event on it when their invitations or rooms change. Step 3 adds a second event, **`matches`**, on the same channel.

| Event     | Sent by                   | When                                                                                                         | To                                                                     |
| --------- | ------------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| `matches` | `announce_match`          | A match is made, ended (removed, blocked) or deleted with an account                                         | Both players                                                           |
| `matches` | `announce_match`          | A player has seen a match                                                                                    | **Only that player**, for their other devices                          |
| `matches` | `announce_partner_change` | A player changes their availability, country, whether they show it, or whether they show when they're online | Each of their active matches, unless the player is suspended or banned |
| `matches` | `apply_restriction`       | A suspension or ban is recorded, lifted, or changed in any other way                                         | The player, and each of their active matches                           |
| `changed` | Milestone 1's triggers    | Blocking closes a room the two share, or a suspension or ban closes the player's rooms                       | Both players, as before                                                |

**Every message is empty.** It only says "your matches have changed". The app then asks `get_my_matches()`, which decides what this player may see. So nothing private can leak through a message, and a message sent to the wrong moment can't show anything it shouldn't.

Nothing is ever sent about likes, skips, reports, blocks themselves, or who's online.

## In the app

```mermaid
flowchart LR
  DB[(Database triggers)] -- "player:&lt;id&gt; · changed" --> Hub
  DB -- "player:&lt;id&gt; · matches" --> Hub
  Hub["One shared channel per player<br/>src/services/live.ts"] -- changed --> Games["GamesProvider<br/>invitations and rooms"]
  Hub -- matches --> Discovery["DiscoveryProvider<br/>status and matches"]
  Discovery --> Popup[The pop-up]
  Discovery --> Badge[The count in the navigation]
  Discovery --> Screens[Matches screens]
```

### One channel, shared

Supabase's client keeps one channel per name. Two parts of the app opening `player:<id>` separately would share it by accident, and the first to stop would close it for the other. So `watchPlayer()`, in `src/services/live.ts`, now opens **one channel per player and shares it**:

- each listener says which event it wants, `changed` (the default, so Milestone 1's code is unchanged) or `matches`;
- a listener that starts later is told at once whether the channel is connected;
- the channel closes when the last listener stops. Moving between screens that stop and start again straight away keeps it open.

The browser test counted the joins: **one per page load**, none when moving between screens, and the channel closed on logging out.

### Who listens

`DiscoveryProvider`, in `src/components/discovery/`, wraps every logged-in screen. It listens for `matches` and reads the status and matches again:

- on each message, at most once every 2 seconds, so a burst of changes is one request;
- when the connection comes back, to catch up on anything missed;
- when the player comes back to the app or back online;
- every minute anyway, or every 5 seconds while live updates can't connect, which is the fallback if Realtime isn't working.

While discovery is switched off, it reads only the player's status, and never their matches. On a database without the Step 3 migrations, as the live project is today, it asks once, gets "not ready", and stops checking.

### Logging out

The provider is tied to the logged-in player. Logging out stops it, which closes the channel, and the next player starts with nothing from the last.

## What it doesn't do

- **No push notifications.** A player with the app closed isn't told. They see new matches, and the count, next time they open it.
- **Nothing opens by itself.** A match shows a pop-up, which the player closes or follows. It never opens a room, starts a game or sends an invitation.
- **No presence in discovery.** "Online" comes from the database (active in the last 5 minutes), not from Realtime presence, so nobody can watch the channel to see who's around.

## Tested

| Where                             | What                                                                                                                                                                                |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/matching.test.ts`          | A match tells both players, once. Seeing it tells only that player, and seeing it again tells nobody. Ending it tells both. A partner's change of availability tells their matches. |
| `tests/restrictions.test.ts`      | A suspension, and its lifting, tell the player and their match partner, with empty messages. A suspended player's changes tell nobody else.                                         |
| `tests/access.test.ts`            | Players can only join their own channel                                                                                                                                             |
| The browser test, on the stand-in | The other player's pop-up and count arrive live, on another screen. A block reaches the other player live. One join per page load, closed on logout.                                |

Tested through Supabase's own Realtime server on [the test project](testing-report.md#on-a-real-supabase-test-project): pop-ups and disappearing matches on other screens within seconds, other players' channels refused, and catching up after a lost connection. Not yet with the app on the live project, where the migrations are applied. The [two-account test](applying-migrations.md#test-it-with-two-accounts) covers what can be checked while discovery is off.
