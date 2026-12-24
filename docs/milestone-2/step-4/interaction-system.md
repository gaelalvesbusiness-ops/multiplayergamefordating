# Interactions

Milestone 2, Step 4. Written on 14 December 2026.

> **Update, 17 December 2026.** Requests to talk or to swap gestures now wait **48 hours** instead of 24, from [`let_match_invitations_wait_two_days`](../../../supabase/migrations/20261220120000_let_match_invitations_wait_two_days.sql), at the client's request. It's applied to the test project only: the live project keeps 24 hours until it's applied there. Game requests still wait an hour.

A match on its own lets two players do nothing together. One of them asks for an **interaction**, the other says yes or no, and it starts only once they've said yes. Either of them can end it at any time. The database enforces every rule here, whatever the app sends.

## The three kinds

| Kind           | Called in the app                     | What it is                                                                                                            | A request waits |
| -------------- | ------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------- |
| `conversation` | Conversation (Conversa, Conversación) | Chatting with [predefined messages](predefined-conversations.md). Never free text.                                    | 48 hours        |
| `social`       | Friendly gestures                     | Swapping gestures, such as a wave or a fist bump. This is the brief's "social interaction".                           | 48 hours        |
| `game`         | Card game                             | The existing card game. Accepting opens a private room for the two of them. [The card game](#the-card-game) has more. | 1 hour          |

A game is for playing now, so its request lasts an hour. A conversation or gestures can wait until the other player next opens the app, even on another day.

Nothing else is offered: no AI, no adult content, no other games, nothing paid, and nothing shown as "coming soon". [Adding a kind](#adding-a-kind-later) says how a later step would add one.

## From a request to the end

```mermaid
stateDiagram-v2
  [*] --> pending: A asks
  pending --> accepted: B accepts, or B asks for the same
  pending --> declined: B says "Not now"
  pending --> cancelled: A withdraws it
  pending --> expired: nobody answers in time
  accepted --> ended: either ends it
  pending --> cancelled: the match ends, a block, a suspension
  accepted --> ended: the match ends, a block, a suspension, the room closes
  declined --> [*]
  cancelled --> [*]
  expired --> [*]
  ended --> [*]
```

| State       | Means                                                                                                          | Who moves it on                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| `pending`   | Waiting for the other player's answer                                                                          | The other player accepts or declines; the one who asked cancels |
| `accepted`  | It has started: they can chat, swap gestures, or play                                                          | Either player ends it                                           |
| `declined`  | The other player said "Not now"                                                                                | Nobody: it's over                                               |
| `cancelled` | The player who asked withdrew it, or the database did when the match ended                                     | Nobody                                                          |
| `expired`   | Nobody answered in time                                                                                        | Nobody                                                          |
| `ended`     | Either player ended it, or the database did: the match ended, a block, a suspension, or the game's room closed | Nobody                                                          |

Nothing goes back to an earlier state. After any of the last four, either player can ask again, as a new request. The history of a conversation or of gestures carries on across requests: [conversations](predefined-conversations.md#one-history-per-match) explains.

A request whose time has run out is shown as expired straight away, and marked so the next time anyone touches the match. Nothing needs to run on a schedule for that.

## The rules

All checked by the database, on every request.

**Who may take part.** Both players must be able to meet players, exactly as for discovery: verified adults, in good standing, with discovery switched on. Their match must be active, and neither may have blocked the other. Players can't mark themselves verified, and the switch is off on the live project, so today nobody there can use interactions. See [security and privacy](security-and-privacy.md#who-may-use-interactions).

**Who may do what.**

| Action                                       | Who                                  | Function                                                                                         |
| -------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Ask                                          | Either player in the match           | `request_interaction(match_id, kind)`                                                            |
| Accept                                       | Only the player who was asked        | `accept_interaction(interaction_id)`                                                             |
| Decline ("Not now")                          | Only the player who was asked        | `decline_interaction(interaction_id)`                                                            |
| Withdraw                                     | Only the player who asked            | `cancel_interaction(interaction_id)`                                                             |
| End                                          | Either player, once it has started   | `end_interaction(interaction_id)`                                                                |
| Send a message or gesture                    | Either player, while it's `accepted` | `send_interaction_message(interaction_id, message_id, client_id)`                                |
| Read the list, the history, and mark it read | Either player                        | `get_my_interactions()`, `get_interaction_messages(…)`, `mark_interactions_read(match_id, kind)` |

Nobody can ask themselves, answer their own request, or reach a match that isn't theirs. Another player's interaction is reported as "not found", the same as one that doesn't exist, so ids can't be tested.

**One at a time.** A match has at most one open request or interaction of each kind: a unique index on the table makes sure of it. So the two players can be chatting, swapping gestures and playing at the same time, but never have two conversations open.

**Both asking at once is a yes.** If one player asks for something the other has already asked for, it starts: each asked, so each said yes. It doesn't matter if the two requests arrive in the same instant: they take turns, and the second finds the first.

**Asking again changes nothing.** Asking for something that's already pending or started returns it as it is. Accepting twice, declining twice, withdrawing twice and ending twice all give the same answer as the first time. A message sent twice with the same `client_id`, such as after a lost reply, is stored once. So the app can safely try again after a network error.

**After a "Not now", wait an hour.** The player who was declined can ask for the same kind again an hour later (`request_cooldown`). The app shows when. A request that expired or was withdrawn can be made again straight away, as can one that ended.

**At most 10 requests a day in one match.** For each player, counting all three kinds, over the last 24 hours (`too_many_requests`). Enough to ask, be declined and ask again several times; not enough to pester.

**Limits on how often.** As in Step 3, each player has a count per minute and per day for each kind of request, kept in `private.request_counts`:

| Kind           | For                                                | A minute | A day |
| -------------- | -------------------------------------------------- | -------: | ----: |
| `interaction`  | Asking, accepting, declining, withdrawing          |       20 |   300 |
| `message`      | Sending a message or gesture                       |       30 | 1,000 |
| `conversation` | Reading the list or a history, and marking it read |      120 | 5,000 |
| `safety`       | Ending (shared with blocking and removing a match) |       20 |   200 |

Over the limit, the database answers `too_many_requests`, or `too_many_messages` for messages, and the app says to wait a moment. A request that's refused for any reason doesn't count.

**Why these numbers.** 48 hours leaves time for the other player to open the app on another day: the client found 24 too short. An hour for a game is long enough to finish what you're doing, short enough that an old request doesn't drop someone into a room when they've moved on. An hour after a "Not now" is a respectful pause that doesn't stop two people who changed their minds. 30 messages a minute is one every two seconds, which nobody tapping predefined messages needs to go over. These are settings in [the migration](database-migrations.md) and easy to change in a later one.

## Taking turns

Two requests about the same two players never run at the same time. Asking, answering, withdrawing and ending all take the same lock as liking, removing a match and blocking (`private.lock_pair`, from Step 3), plus a share lock on both profiles, which a suspension and an account deletion also wait for. Then each checks the rules again, now that nothing can change underneath it.

So a block always wins against a request made at the same moment, a suspension always closes what the player had open, and two players accepting and withdrawing at once get exactly one outcome.

Every function takes its locks in the same order: the request count, the two players, a game's room, then the interaction. Leaving a room, ending a match, recording a suspension and deleting an account take rooms before interactions too. With the same order everywhere, two requests can't each wait for the other. The concurrency tests found such deadlocks in an earlier version: between accepting and declining, between ending and a suspension, between a suspension and a new request, and between ending and deleting an account. This order fixed them all: see [the testing report](testing-report.md#at-the-same-instant).

## The card game

Accepting a game request opens a private room, exactly like accepting an invitation link: the same `game_rooms` table, the same game, the same rules, the same live updates and the same translated cards. The player who asked is player one, as with invitations.

- **One room.** A room can belong to only one game interaction (`game_rooms_interaction_key`), so requests at the same instant can't open two.
- **From a link or from a match.** Each room has exactly one origin: an invitation or an interaction (`game_rooms_one_origin`). Invitation links work exactly as before, including for players who aren't matched, and rooms that already exist keep their invitation.
- **Leaving.** Either player can close the room, as before, which ends the game interaction. Either can also end the game interaction from the match screen, which closes the room. Either way, both screens update at once.
- **Declined or expired.** Nothing opens. The player who asked sees what happened on the match screen.
- **The game itself is unchanged.** Milestone 1's rules, the turn-taking, and the cards in three languages are untouched.

Players can ask from the match screen, or from the conversation or gestures screen, where the card game sits below the messages. Whoever accepts goes straight to the room. The other player is told "Ana accepted. Your room is open.", with a button that takes them there.

## In the app

**The match screen** gains a section, "Do something together", with a card for each kind. Each card shows where things stand and the one or two things the player can do now:

| Where things stand        | The card says                                                 | Buttons                                             |
| ------------------------- | ------------------------------------------------------------- | --------------------------------------------------- |
| Nothing yet, or it's over | How the last one ended, if it did                             | Ask to chat / Ask to swap gestures / Invite to play |
| Waiting for their answer  | "Waiting for Ben to answer. The request expires in 47 hours." | Withdraw request                                    |
| They asked                | "Ben wants to chat with you."                                 | Accept, Not now                                     |
| Started                   | "You're chatting."                                            | Open the conversation (or Go to the room), End      |
| They said "Not now"       | "Ben said not now." and "You can ask again in 59 minutes."    | Ask, disabled until then                            |

A count of new messages appears on the card. Ending asks first ("End this conversation for both of you?"), with "Keep going" as the safe answer.

![The match screen, on a phone, in Portuguese](screenshots/match-options-phone-pt.png)

**The Matches list** shows, for each match, how many requests are waiting and how many messages are new. The Matches link in the navigation counts both, with the new matches from Step 3.

**Notices.** Anywhere in the app, a notice says when the other player asks, accepts, declines, withdraws or ends, or sends a message, with a button to see it. [Live updates](realtime-integration.md) explains when they're shown, and when they're held back.

**Focus.** Buttons that replace each other take focus with them: after asking, focus is on "Withdraw request"; after ending, on the Ask button that takes its place. Everything works by keyboard alone: see [the testing report](testing-report.md#keyboard-only).

## Codes the database can answer with

The app turns each into a message in the player's language.

| Code                                                                                | Means                                                                                             |
| ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `not_logged_in`                                                                     | No session                                                                                        |
| `discovery_unavailable`                                                             | This player can't meet players: discovery is off, or they aren't eligible                         |
| `match_not_found`                                                                   | No such active match for this player, a block, or the partner can't take part. All look the same. |
| `interaction_not_found`                                                             | No such interaction for this player                                                               |
| `interaction_pending`, `_accepted`, `_declined`, `_cancelled`, `_expired`, `_ended` | It's in that state, so that action doesn't apply                                                  |
| `own_request`                                                                       | A player tried to answer their own request                                                        |
| `request_cooldown`                                                                  | Asked again within an hour of a "Not now"                                                         |
| `invalid_message`                                                                   | Not a message from the list, switched off, or for the other kind                                  |
| `invalid_request`                                                                   | A missing or unknown value, such as a kind or a page size over 50                                 |
| `too_many_requests`, `too_many_messages`                                            | Over a limit                                                                                      |

## Adding a kind later

The design is meant to take more kinds without changing the rest:

1. A new migration adds the kind to `interactions_kind_known`, and its lifetime to `private.interaction_lifetime`. If it uses messages, its own category in `predefined_messages`, with `interaction_kind` set to it.
2. If it opens something, as a game opens a room, `private.start_interaction` does that, and a trigger ends the interaction when it closes.
3. In the app, the kind is added to `INTERACTION_KINDS`, with an icon and its texts in the three languages. The match screen shows a card for each kind on that list.

Anything for adults would need far more than this: it stays out until the decisions in [Step 1](../step-1/decisions-required.md) are made.
