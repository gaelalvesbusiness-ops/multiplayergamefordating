# Database migrations

Milestone 2, Step 4. Written on 14 December 2026.

Three new files in `supabase/migrations`. **Applied to the live project on 14 December 2026,** with your approval, after they were validated on the separate test project: see [the testing report](testing-report.md#on-the-live-project). [Applying the migrations](applying-migrations.md) says how it was done. Each is applied as one transaction: all of it or none of it.

| Order | File                                                | What it does                                                                                                                                   |
| ----: | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
|     1 | `20261215120000_add_message_catalog.sql`            | The list of 53 predefined messages and gestures, as ids                                                                                        |
|     2 | `20261215130000_add_interactions.sql`               | Interactions and their messages, the 9 functions players call, rooms from game interactions, the limits, and the live updates. Needs 1.        |
|     3 | `20261215140000_connect_interactions_to_safety.sql` | Matches ending, blocks, suspensions and account deletion close interactions; reports from a conversation; the nightly clean-up. Needs 1 and 2. |

They add three tables, one column to `game_rooms` and one to `player_reports`, and replace four existing functions. They change no existing row and delete nothing. Existing rooms keep their invitation, and an invitation link works exactly as before.

[Interactions](interaction-system.md) explains the rules these enforce; [security and privacy](security-and-privacy.md) who can reach what.

## The tables

### `public.predefined_messages`

The catalog: one row per message or gesture, with no text. [The message catalog](message-catalog.md) lists them, with their texts.

| Column             | What it holds                                                                     |
| ------------------ | --------------------------------------------------------------------------------- |
| `id`               | Such as `greetings.hello`: `<category>.<name>`, lower case, at most 60 characters |
| `category`         | One of the seven categories, or `gestures`. Must be the id's prefix.              |
| `interaction_kind` | `conversation`, or `social` for gestures, and only for gestures                   |
| `content_rating`   | `general`, the only one allowed                                                   |
| `sort_order`       | Its place in its category                                                         |
| `is_active`        | Set to false to stop it being sent. Never delete a row.                           |
| `created_at`       |                                                                                   |

### `public.interactions`

One row per request, from asking to its end.

| Column                                   | What it holds                                                                                                                                                                                                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`                                     |                                                                                                                                                                                                                                                                                            |
| `match_id`                               | The match it's in. Deleted with it.                                                                                                                                                                                                                                                        |
| `kind`                                   | `conversation`, `social` or `game`                                                                                                                                                                                                                                                         |
| `requester_id`, `recipient_id`           | Who asked, and who was asked: always the match's two players, never the same                                                                                                                                                                                                               |
| `status`                                 | `pending`, `accepted`, `declined`, `cancelled`, `expired` or `ended`                                                                                                                                                                                                                       |
| `created_at`, `expires_at`               | When it was asked for, and until when it can be answered: 48 hours, or 1 hour for a game (24 hours instead of 48 on the live project, until [`let_match_invitations_wait_two_days`](../../../supabase/migrations/20261220120000_let_match_invitations_wait_two_days.sql) is applied there) |
| `accepted_at`                            | Set exactly when it's `accepted` or `ended`                                                                                                                                                                                                                                                |
| `closed_at`                              | Set exactly when it's declined, cancelled, expired or ended                                                                                                                                                                                                                                |
| `closed_by`                              | Who declined, withdrew or ended it. Empty when the database did.                                                                                                                                                                                                                           |
| `closed_reason`                          | Why the database closed it: `removed`, `blocked`, `moderation`, `restricted` or `room_closed`. Never shown to players.                                                                                                                                                                     |
| `requester_read_at`, `recipient_read_at` | When each last read its messages, for their own unread count. Never shown to the other player.                                                                                                                                                                                             |

Checks on the table keep the columns consistent: for example, a row has `accepted_at` exactly when its status is `accepted` or `ended`. A unique index allows only one `pending` or `accepted` row of each kind per match.

### `public.interaction_messages`

| Column           | What it holds                                                                                                  |
| ---------------- | -------------------------------------------------------------------------------------------------------------- |
| `id`             |                                                                                                                |
| `interaction_id` | The conversation or gestures it was sent in. Deleted with it.                                                  |
| `sender_id`      | Who sent it                                                                                                    |
| `message_id`     | An id from `predefined_messages`: never text                                                                   |
| `client_id`      | Chosen by the app for each message. Unique per sender and interaction, so a message sent twice is stored once. |
| `created_at`     |                                                                                                                |

There's no column for text, and nothing a player sends can become one.

### `public.game_rooms`: one new column

| Column           | What it holds                                                                                                                          |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `interaction_id` | New: the game interaction it came from. Unique: one room per interaction. Deleted with it.                                             |
| `invitation_id`  | Now optional: empty for a room from an interaction. A check (`game_rooms_one_origin`) makes sure each room has exactly one of the two. |

Players aren't given the new column: a room without an invitation is one from an interaction, which is all the app needs. The rule that players see only their own rooms is unchanged.

### `public.player_reports`: one new column

| Column           | What it holds                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------- |
| `interaction_id` | New: for a report made from a conversation or gestures, the latest one between the two. Empty otherwise. |
| `context`        | Can now also be `conversation`                                                                           |

If the interaction is deleted with an account, the column is emptied and the report is kept, as before.

## The functions players call

Each runs with its owner's rights, because players have none on the tables; takes the player from their session; checks everything; and answers with a short code if it refuses. Players can call them; logged-out visitors and the secret key can't.

| Function                                                                   | What it does                                                                                                                                              |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `request_interaction(match_id, kind)`                                      | Asks the other player. Returns the interaction, its status, and a game's room if it started: it does when the other had already asked for the same thing. |
| `accept_interaction(interaction_id)`                                       | Accepts, starts it, and opens a game's room. Returns the same as asking.                                                                                  |
| `decline_interaction(interaction_id)`                                      | Says "Not now"                                                                                                                                            |
| `cancel_interaction(interaction_id)`                                       | Withdraws the player's own request                                                                                                                        |
| `end_interaction(interaction_id)`                                          | Ends it for both. A game's room closes.                                                                                                                   |
| `send_interaction_message(interaction_id, message_id, client_id)`          | Sends a message or gesture. Returns its id and time.                                                                                                      |
| `get_my_interactions()`                                                    | The player's open requests and interactions, and those that closed in the last day, with unread counts. At most 300.                                      |
| `get_interaction_messages(match_id, kind, before_id, after_id, page_size)` | A match's conversation or gestures, oldest first, in pages of at most 50: the newest, those before one, or those after one                                |
| `mark_interactions_read(match_id, kind)`                                   | Notes that the player has read them, for their own devices                                                                                                |

`request`, `accept`, `send`, and the two reading functions need both players to be able to meet players, an active match, and no block. `decline` and `end` always work: saying no and stopping are never blocked. `cancel` and `mark_interactions_read` only change the player's own things. `tests/restrictions.test.ts` sorts every function players can call by how it treats a suspended player, and fails if a new one isn't sorted: the 9 new ones are in it.

### Changed

Each is as before, plus what's marked "Interactions" in the file:

| Function                     | What changes                                                                                                                                 |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `private.take_allowance`     | Three new kinds of limit: `interaction`, `message` and `conversation`                                                                        |
| `report_player`              | Accepts `conversation` as where the report was made, and records the interaction                                                             |
| `private.delete_old_records` | Marks requests that ran out as expired, and deletes old interactions and messages: see [how long things are kept](#how-long-things-are-kept) |
| `delete_account`             | Locks the player's profile first, as recording a suspension does, so it never waits for a request that's waiting for it                      |

### Behind the scenes

In the `private` schema, which players can't reach:

| Function                                        | What it does                                                                                                  |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `interaction_lifetime(kind)`                    | 1 hour for a game, 48 hours otherwise (24 on the live project for now)                                        |
| `lock_players(one, other)`                      | Step 3's pair lock, plus a share lock on both profiles, so a suspension or a deletion waits, or is waited for |
| `require_open_match(player, partner, match_id)` | Stops unless both can meet players, the match is active, and neither has blocked the other                    |
| `expire_requests(match_id)`                     | Marks a match's requests that ran out as expired                                                              |
| `require_pending(interaction)`                  | Stops unless a request is still waiting                                                                       |
| `start_interaction(interaction)`                | Marks it accepted, and opens a game's room                                                                    |
| `interaction_outcome(id)`                       | What asking and accepting return                                                                              |
| `interactions_for(viewer)`                      | Everything a player may see of their interactions, and only that                                              |
| `under_report(one, other)`                      | Whether either has an open report about the other                                                             |

### Triggers

| Trigger                             | On                               | Does                                                                                         |
| ----------------------------------- | -------------------------------- | -------------------------------------------------------------------------------------------- |
| `close_room_with_interaction`       | `interactions`, when a game ends | Closes its room, which ends the game                                                         |
| `end_interaction_with_room`         | `game_rooms`, when one closes    | Ends its game interaction: leaving the room, a block, a suspension or a deletion             |
| `announce_interaction`              | `interactions`                   | Tells both players' apps, with an empty message. Only the reader, when a player reads.       |
| `announce_interaction_message`      | `interaction_messages`           | Tells both players' apps, with an empty message                                              |
| `close_interactions_with_match`     | `matches`, when one ends         | Cancels its requests and ends its interactions, for any reason: removed, a block, moderation |
| `close_interactions_on_restriction` | `moderation_actions`             | When a suspension or ban is in force, closes all of that player's requests and interactions  |

## How long things are kept

The nightly clean-up (`private.delete_old_records()`, 03:30 UTC) now also:

| What                                              | Deleted                                              |
| ------------------------------------------------- | ---------------------------------------------------- |
| Requests that were declined, withdrawn or expired | 30 days after they closed                            |
| Conversations, gestures and games that ended      | A year after they ended, with their messages         |
| Messages and gestures                             | A year after they were sent, even in one still going |
| Everything in a match that ended                  | 30 days after it ended                               |

**Never** while either player has a report about the other that a moderator hasn't closed: then everything between them is kept until it's closed, for the moderator. A game interaction is kept while its room is, as with invitations: until 30 days after it closes. Deleting an account deletes its interactions and messages at once, through the match and the profile.

The catalog is never cleaned up.

## Existing players and data

Nothing existing changes. No row of any existing table is changed or deleted: [the security review](testing-report.md#security-review) compared every row of all 16 existing tables, column by column, before and after. A game in progress carries on. An invitation link sent before the migrations still opens a room.

Discovery stays switched off, so after applying them nobody can use interactions on the live project, and the app looks exactly as it does now.

## Why it's built this way

**One table for every kind.** A request and its interaction are the same row, from `pending` to its end. A conversation, gestures and a game share the rules for asking, answering, expiring, ending, safety and live updates, so they share one implementation, and a later kind gets them for free. Step 1 had separate `conversations` and `conversation_members` tables; one row per interaction, with the two players on it, is simpler for two-player matches and gives the request states the brief asks for.

**Ids, not text.** Step 1 planned a `messages` table with a `body` column, and presets with a text per language in the database. The brief asked for no free text, each player reading their own language, and stable ids. Storing only the id gives all three: there's no column text could go in, translations live with the rest of the app's texts, and a reworded message keeps its meaning. Free text, if it's ever allowed, would need its own decision ([D11](../step-1/decisions-required.md#d11-how-conversations-start)) and its own moderation.

**Players don't read the catalog.** Step 1 planned to let players read presets filtered by language. Here the app already has every text, so the table exists only so the database can refuse anything else.

**One history per match.** Messages belong to an interaction, but the app reads them by match and kind. So ending a conversation keeps its history, and a new one continues it.

**The existing private channels.** Step 1 planned a `conversation:<id>` channel. The existing `player:<id>` channels already reach exactly the right people, carry nothing but a signal, and are cleaned up on logout. A new event on them needs no new Realtime policy: see [live updates](realtime-integration.md).

**The existing rooms.** A game interaction opens a room in the same table, with the same game, rather than a second kind of room. Milestone 1's game, its rules and its tests are untouched.

**Expiry without a schedule.** A request past its time is shown as expired straight away, and marked so whenever the match is next used, or by the nightly clean-up. Nothing else needs to run.

**Not built**, as the brief said: free text, read receipts, typing indicators, push notifications, muting, AI, adult content and new games. Nothing records when a player was last seen in a conversation.
