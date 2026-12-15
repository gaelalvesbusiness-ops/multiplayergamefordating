# The database

Postgres 17, in Supabase. Every change to it is a file in `supabase/migrations`, and those files are the only complete description. This is an overview.

## Tables

```mermaid
erDiagram
  auth_users ||--|| profiles : "has"
  profiles ||--|| public_profiles : "has"
  auth_users ||--o{ game_invitations : "sends"
  auth_users ||--o{ game_rooms : "plays in"
  game_invitations ||--o| game_rooms : "opens"
  game_rooms ||--o{ game_sessions : "holds"
  game_cards ||--o{ game_sessions : "is in play in"
  profiles ||--o| discovery_preferences : "filters"
  profiles ||--o{ discovery_actions : "likes or skips"
  profiles ||--o{ matches : "is in"
  profiles ||--o{ player_blocks : "blocks"
  profiles ||--o{ player_reports : "reports"
  profiles ||--o{ age_verifications : "is checked"
  profiles ||--o{ moderation_actions : "is suspended or banned"
  matches ||--o{ interactions : "holds"
  interactions ||--o{ interaction_messages : "holds"
  interactions ||--o| game_rooms : "opens"
  game_rooms ||--o{ tic_tac_toe_games : "holds"
  tic_tac_toe_games ||--o{ tic_tac_toe_moves : "records"
  profiles ||--o{ ai_conversations : "talks with the companion in"
  ai_conversations ||--o{ ai_messages : "holds"
  ai_messages ||--o{ ai_message_reports : "is reported in"
  experience_themes ||--o{ interactions : "sets the theme of"
  interactions ||--o{ experience_consents : "needs"
  profiles ||--o{ area_agreements : "agrees to the guidelines in"
  profiles ||--o| experience_preferences : "chooses themes in"
```

The Tic-tac-toe and companion tables come from Step 5, applied to the live project on 15 December 2026 ([below](#tic-tac-toe-and-the-ai-companion)). The themes, agreements, consents and preferences come from Step 6, whose migrations, with Step 7's, are on the test project only ([below](#the-18-area)).

Supabase Auth owns `auth.users`, which holds email addresses and hashed passwords. The rest belong to the app.

### `profiles`

One row for each account, added when it's created.

| Column               | What it holds                                                                       |
| -------------------- | ----------------------------------------------------------------------------------- |
| `id`                 | The account's id                                                                    |
| `username`           | 3 to 20 letters, numbers or underscores. Unique, ignoring capitals. Empty at first. |
| `avatar_id`          | One of the 12 avatars. Empty at first.                                              |
| `preferred_language` | `pt-BR`, `en` or `es`, if the player chose one. Empty means "follow the device".    |
| `created_at`         | When the account was made                                                           |

### `public_profiles`

One row for each profile, added with it: the settings that other players may see. Players read only their own row. Others see what they allow only through the discovery functions, on a card or a match.

| Column                | What it holds                                                                     |
| --------------------- | --------------------------------------------------------------------------------- |
| `id`                  | The profile's id                                                                  |
| `country_code`        | An ISO 3166-1 alpha-2 code, such as `BR`, or empty. Chosen by the player.         |
| `show_country`        | Whether to show the country. Off at first.                                        |
| `availability_status` | `available` (the default), `busy` or `hidden`. This isn't whether they're online. |
| `discoverable`        | Whether they've chosen to appear in discovery. Off at first.                      |
| `languages`           | The languages they talk in, such as `{pt,en}`. Empty at first.                    |
| `show_online`         | Whether others may see that they're online. Off at first.                         |
| `last_active_at`      | When they last used discovery or matches. Never shown, even to them.              |
| `updated_at`          | When they last changed one of these                                               |

### `game_invitations`

| Column                                       | What it holds                                    |
| -------------------------------------------- | ------------------------------------------------ |
| `id`                                         |                                                  |
| `inviter_id`                                 | Who sent it                                      |
| `invitation_token_hash`                      | A SHA-256 hash of the link's secret              |
| `status`                                     | `pending`, `accepted`, `declined` or `cancelled` |
| `accepted_by`                                | Who accepted it                                  |
| `created_at`, `expires_at`                   | 24 hours apart                                   |
| `accepted_at`, `declined_at`, `cancelled_at` | When it was answered                             |

The app can only read the id, status, and the first two times. An invitation that has run out of time stays `pending`, but can't be used.

### `game_rooms`

| Column                           | What it holds                 |
| -------------------------------- | ----------------------------- |
| `id`                             |                               |
| `player_one_id`, `player_two_id` | The inviter, then the friend  |
| `invitation_id`                  | The invitation that opened it |
| `status`                         | `active` or `closed`          |
| `created_at`, `closed_at`        |                               |

### `game_sessions`

One row for each game.

| Column                                    | What it holds                                                            |
| ----------------------------------------- | ------------------------------------------------------------------------ |
| `id`, `room_id`                           |                                                                          |
| `player_one_id`, `player_two_id`          | The same as the room's                                                   |
| `status`                                  | `waiting`, `active`, `completed` or `abandoned`                          |
| `player_one_ready`, `player_two_ready`    |                                                                          |
| `current_player_id`                       | Whose turn it is                                                         |
| `current_card_id`                         | The card in play, if any                                                 |
| `drawn_card_ids`                          | The cards drawn so far, so none comes up twice. The app can't read this. |
| `completed_turns`, `deck_size`            | How far through the deck they are                                        |
| `created_at`, `started_at`, `finished_at` |                                                                          |

A room can only have one game that's `waiting` or `active`. Checks on the table make sure that the columns agree with each other: for example, only an active game has a current player.

### `game_cards`

The deck: 12 questions and 12 challenges, in Brazilian Portuguese, English and Spanish.

| Column         | What it holds                                                                                                                              |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `id`           | Such as `q06` or `c07`. Never change or reuse one.                                                                                         |
| `category`     | `question` or `challenge`                                                                                                                  |
| `body`         | What the card says in Brazilian Portuguese, in up to 200 characters                                                                        |
| `translations` | The same in other languages, such as `{"en": "…", "es": "…"}`, each up to 200 characters. `ja`, `fr`, `de` and `it` are allowed for later. |
| `is_active`    | Set this to false to leave a card out of future games                                                                                      |

### Discovery, matching and safety

Added in Milestone 2, Step 3. [Its database guide](milestone-2/step-3/database-migrations.md) has every column.

| Table                   | What it holds                                                                                                  |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| `discovery_preferences` | Each player's own filters: a language and a country                                                            |
| `discovery_actions`     | Likes and skips. One per pair.                                                                                 |
| `matches`               | One per pair of players, ever: `active` or `ended`, and when each first saw it                                 |
| `player_blocks`         | Who blocked whom                                                                                               |
| `player_reports`        | Reports, with a reason, optional details and a status. Kept without the accounts if they're deleted.           |
| `age_verifications`     | Results from a trusted age verification service. Written only with the secret key. Never any documents or ids. |
| `moderation_actions`    | Suspensions and bans                                                                                           |

### Interactions

Added in Milestone 2, Step 4, and applied to the live project on 14 December 2026. Nobody can use them while discovery is switched off. [Its database guide](milestone-2/step-4/database-migrations.md) has every column.

| Table                  | What it holds                                                                                         |
| ---------------------- | ----------------------------------------------------------------------------------------------------- |
| `predefined_messages`  | The 53 message and gesture ids players can send. The texts are in the app.                            |
| `interactions`         | Requests between two matched players, for a conversation, gestures or a game, and what became of each |
| `interaction_messages` | Each message sent: who sent it, and its id from `predefined_messages`. Never any text.                |

`game_rooms` gains `interaction_id`, for a room opened by a game interaction, and `player_reports` gains `interaction_id`, for a report from a conversation.

### Tic-tac-toe and the AI companion

Added in Milestone 2, Step 5. Applied to the live project on 15 December 2026, by [the guide](milestone-2/step-5/applying-migrations.md), with their switches off: nobody can play Tic-tac-toe with a match or talk to the companion until one is switched on. The game against the computer runs on the device and uses none of this. [Their database guide](milestone-2/step-5/database-migrations.md) has the details.

| Table                | What it holds                                                                                              |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `tic_tac_toe_games`  | One row per game between two matches: the players and their marks, the board, the result, rematch requests |
| `tic_tac_toe_moves`  | One row per move: the game, its number, the square and who played it                                       |
| `ai_conversations`   | Each player's conversations with the companion, Rubi: open or ended, how many messages, when               |
| `ai_messages`        | What the player wrote and the replies: the text, who wrote it, its status, and whether it's a test reply   |
| `ai_message_reports` | Players' reports about a reply: the reason, any details, a copy of the reply, and a status for moderators  |

`game_rooms` gains `game`: `cards` or `tic_tac_toe`. It's `cards` by default, which is what every existing room is.

The companion's replies come from the `ai-companion` server function (a Supabase Edge Function), which alone holds the AI provider's key. It writes to these tables only through four functions of its own ([below](#who-can-do-what)).

### The 18+ area

Added in Milestone 2, Step 6. **On the test project only**, since 15 December 2026, with Step 7; not on the live project. On each project the area starts switched off, under its own switch. An experience is a kind of interaction (Step 4), `experience`, in a theme, and needs a yes from both players. [Step 6's database guide](milestone-2/step-6/database-migrations.md) has the details.

| Table               | What it holds                                                                                                                                       |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `experience_themes` | The six themes, none explicit: their names and descriptions in three languages, their colours, message categories and games, and whether each is on |

`interactions` gains `theme_id`, and the kind `experience`. `predefined_messages` gains the kind `themed`, with 37 messages. `player_reports` gains two reasons, `unwanted_interaction` and `consent_violation`, and the context `experience`.

### `private` tables

Players can't reach the `private` schema: only the database's own functions use it. The secret key can't read or change the two Step 3 tables, the five Step 5 tables or the four Step 6 tables either.

| Table                    | What it holds                                                                                                                                                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `game_action_counts`     | How many moves each player has made this minute and today                                                                                                                                                                     |
| `request_counts`         | How many discovery, matching and safety requests each player has made, by kind                                                                                                                                                |
| `feature_switches`       | Four rows, all off: `discovery` ([switching it on](milestone-2/step-3/security-and-privacy.md#switching-discovery-on)), and Step 5's `tic_tac_toe`, `ai_companion` and `ai_provider`. Step 6 adds a fifth, `adult_area`, off. |
| `ai_settings`            | One row (Step 5): the companion's limits, lengths and spending caps, and whether test replies are allowed (they aren't, by default)                                                                                           |
| `ai_requests`            | One row per message sent to the companion (Step 5): its status, provider, model, tokens and cost. Never any text.                                                                                                             |
| `ai_usage_counts`        | How many messages each player has sent the companion this minute and today (Step 5)                                                                                                                                           |
| `ai_spend`               | What the companion has cost the whole app each day (Step 5)                                                                                                                                                                   |
| `ai_consents`            | Each consent a player gave to the companion's notice (Step 5): the notice's version, the provider, the language, and when it was given and withdrawn. Never anything the player wrote.                                        |
| `experience_settings`    | One row (Step 6): the age check the area needs (high assurance) and how long it counts (24 hours), the guidelines' and consent notice's versions, and the area's limits                                                       |
| `area_agreements`        | Each time a player agreed to the area's guidelines (Step 6): the version, the language, and when it was given and withdrawn                                                                                                   |
| `experience_consents`    | Each player's consent to each experience (Step 6): the theme, the notice's version, the language, and when it was given and withdrawn. Never a reason.                                                                        |
| `experience_preferences` | Whether a player is open to invitations, and to which themes (Step 6). Deleted when they leave the area.                                                                                                                      |

## Who can do what

Row level security is on for every table. Nobody who's logged out can read or change anything.

| Table                        | Players can read                                  | Players can change directly                                |
| ---------------------------- | ------------------------------------------------- | ---------------------------------------------------------- |
| `profiles`                   | Their own                                         | Their own `username`, `avatar_id` and `preferred_language` |
| `public_profiles`            | Their own                                         | Nothing                                                    |
| `game_invitations`           | The ones they sent                                | Nothing                                                    |
| `game_rooms`                 | The ones they're in                               | Nothing                                                    |
| `game_sessions`              | The ones they're in                               | Nothing                                                    |
| `game_cards`                 | Only the card that's in play in a game of theirs  | Nothing                                                    |
| The seven Step 3 tables      | Nothing                                           | Nothing                                                    |
| The three Step 4 tables      | Nothing                                           | Nothing                                                    |
| `tic_tac_toe_games`          | The ones they play in (Step 5)                    | Nothing                                                    |
| The other four Step 5 tables | Nothing                                           | Nothing                                                    |
| `experience_themes` (Step 6) | Nothing: players get the themes through functions | Nothing                                                    |

Everything else goes through these functions. Each one works out who's asking from their session.

| Function                               | What it does                                                                                                    |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `create_invitation()`                  | Makes an invitation, and returns its secret this once                                                           |
| `check_invitation(invitation_token)`   | Says whether an invitation can be used                                                                          |
| `accept_invitation(invitation_token)`  | Opens a room                                                                                                    |
| `decline_invitation(invitation_token)` |                                                                                                                 |
| `cancel_invitation(invitation_id)`     | For the player who sent it                                                                                      |
| `get_friend(room_id)`                  | The other player's username and avatar, while the room is open                                                  |
| `set_ready(room_id, ready)`            | Starts the game once both players are ready                                                                     |
| `draw_card(session_id, turn)`          | `turn` is the number of the turn that the player thinks it is, so a repeated request does nothing               |
| `complete_turn(session_id, turn)`      | Passes the turn, or ends the game after the last card                                                           |
| `finish_game(session_id)`              |                                                                                                                 |
| `restart_game(session_id)`             | Abandons this game, and gets ready for another                                                                  |
| `close_room(room_id)`                  | Closes the room, and abandons its game                                                                          |
| `delete_account()`                     | Deletes the account that's asking, and everything in it                                                         |
| `update_public_profile(changes)`       | Changes the asking player's `country_code`, `show_country` or `availability_status`: only the ones in `changes` |

Discovery, matching, blocking and reporting have 14 more functions, from `get_discovery_status()` to `get_my_reports()`: see [Step 3's list](milestone-2/step-3/database-migrations.md#the-functions-players-call). They refuse anything to do with discovery while it's switched off, or for players who aren't verified adults in good standing. Blocking and reporting work regardless. A suspended or banned player also can't make, open or accept invitations, or make moves: `create_invitation`, `check_invitation`, `accept_invitation`, `decline_invitation`, `get_friend` and the moves in a game refuse them, and their rooms close when the suspension is recorded. A suspension starts when it's recorded: one set to start later is refused. See [suspensions and bans](milestone-2/step-3/security-and-privacy.md#suspensions-and-bans).

Interactions have 9 more, from `request_interaction()` to `mark_interactions_read()`: see [Step 4's list](milestone-2/step-4/database-migrations.md#the-functions-players-call). They are for the same players as discovery, and only between two players with an active match and no block.

Step 5 adds 11, applied to the live project on 15 December 2026: see [its list](milestone-2/step-5/database-migrations.md#for-players). `get_feature_availability()` says what a player can use now. `join_tic_tac_toe()`, `play_tic_tac_toe()` and `request_tic_tac_toe_rematch()` are the moves in a game between matches, checked by the database, which decides the result. Seven are for conversations with the companion, from `get_ai_companion_status()` to `report_ai_message()`. Players can always read, end, delete and report their own conversations, whatever the switches. Four more, from `ai_begin_turn()` to `ai_record_blocked()`, are only for the server function, with the secret key: players can't run them.

Step 6 adds 13, on the test project only: see [its list](milestone-2/step-6/database-migrations.md#for-players). `get_area_status()` says whether a player can enter the 18+ area, and what they still need. Entering takes a recent, strong age check recorded by the trusted service, never by the player, and agreeing to the guidelines. Inside, players choose their themes, ask a match for an experience and accept one, send the theme's predefined messages, and leave whenever they like. Leaving the area and withdrawing consent always work, whatever the switch.

Step 7 adds one, on the test project only: `get_match_game_history(match_id)`, the newest 20 games the two players of a match finished together, with each one's result ([Step 7's database guide](milestone-2/step-7/database-migrations.md#3-a-matchs-game-history)). It also closes an experience for both players as soon as either can't be in the area: at once when an age check changes, within a minute when one runs out (the job `close-lapsed-experiences`), and before any read ([how](milestone-2/step-7/database-migrations.md#2-closing-experiences-when-access-lapses)).

### Limits

| What                                                                                     | How many                                                                                                                                                                                                                                                     |
| ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Invitations                                                                              | 20 in 24 hours for each player                                                                                                                                                                                                                               |
| Moves in a game, card or Tic-tac-toe, and changes to profiles and settings, put together | 120 a minute and 2,000 a day for each player                                                                                                                                                                                                                 |
| Discovery, matching, blocking and reporting                                              | Separate limits for each kind: see [discovery](milestone-2/step-3/discovery-system.md#limits). Reports: 3 a minute, 10 a day.                                                                                                                                |
| Interactions (Step 4)                                                                    | Separate limits for asking, sending and reading: see [interactions](milestone-2/step-4/interaction-system.md#the-rules).                                                                                                                                     |
| The 18+ area (Step 6)                                                                    | Step 4's limits for asking, sending and reading, and 3 requests per match a day, a day's wait after a "not now", and an hour before a request expires: see [consent and boundaries](milestone-2/step-6/consent-and-boundaries.md#limits-and-cool-downs).     |
| Messages to the companion (Step 5)                                                       | 6 a minute and 50 a day for each player, one at a time. 25 waiting for a reply across the app. Spending caps of $2 a day and $30 a month for the whole app. All in `private.ai_settings`: see [the cost estimates](milestone-2/step-5/ai-cost-estimates.md). |

Requests that fail don't count. A message to the companion is the exception: it counts once it has been sent, even if no reply comes, since the provider may have charged for it, and so does one the server function stopped for holding personal details.

## Deleting an account

Players do this themselves, on the Profile screen. They have to enter their password, and the database checks that they did so in the last five minutes. Then:

1. Their open rooms are closed, so friends' apps hear about it.
2. The account is deleted, along with their profile and settings, the invitations they sent, their rooms, and every game in those rooms. So are their discovery settings, likes, skips, matches, blocks, age checks and suspensions, and their interactions, with every message in them. With Step 5: their Tic-tac-toe games and moves, their conversations with the companion and every message in them, the records and counts of their requests, and the reports they made about the companion's replies. With Step 6: their agreements to the area's guidelines, their preferences, every experience they were in, with its messages and both players' consents.

With Step 6, it first waits for any request of theirs already under way, for instance from another device. With Step 7, requests that come while it's being deleted, or after, stop at once with `account_deleted`, which the app explains before logging out. Requests from other players about them can't fail with a database error either: they finish first, or answer that the player isn't there ([Step 7](milestone-2/step-7/database-migrations.md#1-deleting-an-account-while-its-in-use)).

Invitations that they accepted belong to the friend who sent them. Those stay, without any link to the deleted account. So do reports they made or that were made about them, for moderators. Nothing else of theirs is left in the app's tables, and it can't be undone.

Supabase keeps its own logs and backups for a while. See your plan for how long.

## How long things are kept

`private.delete_old_records()` runs every night at 03:30 UTC:

| What                                                                   | Deleted                                 |
| ---------------------------------------------------------------------- | --------------------------------------- |
| Invitations that were declined, cancelled or expired                   | 30 days after that                      |
| Closed rooms, with their invitations and games                         | 30 days after they close                |
| Earlier games in a room that's still open                              | 30 days after they finish               |
| Counts of moves, and of discovery requests                             | The next day                            |
| Skips                                                                  | After 30 days                           |
| Likes that didn't lead to a match                                      | After 180 days                          |
| Reports, once a moderator has closed them                              | 2 years after that                      |
| Interaction requests declined, cancelled or expired (Step 4)           | 30 days after that                      |
| Ended interactions, and messages (Step 4)                              | After a year                            |
| Earlier Tic-tac-toe games in a room that's still open (Step 5)         | 30 days after they finish               |
| Conversations with the companion, with their messages (Step 5)         | A year after the last message           |
| Records of messages sent to the companion (Step 5)                     | After 90 days                           |
| Counts of messages to the companion (Step 5)                           | The next day                            |
| The companion's daily spending (Step 5)                                | After 400 days                          |
| Reports about the companion's replies, once closed (Step 5)            | 2 years after that                      |
| Interactions of a match that ended (Step 4)                            | 30 days after it ended                  |
| Experiences that took place, with their messages and consents (Step 6) | 90 days after they end                  |
| Invitations to an experience that never started (Step 6)               | 30 days after they closed, as in Step 4 |

It never deletes open rooms, games in progress, the latest game in an open room, or invitations that can still be answered. Closed Tic-tac-toe rooms go with their interaction, as in Step 4. The Step 5 and Step 6 periods are provisional, until the lawyer answers ([D17](milestone-2/step-1/decisions-required.md#d17-how-long-data-is-kept)). Step 6's start once its migrations are applied. A player's experience preferences are deleted when they leave the area, and their agreements are kept until they delete their account. Nor does it delete interactions or messages between two players while a report between them is open or being reviewed. Matches, including ended ones, and blocks are kept while both accounts exist: they stop two players meeting again. Accounts are kept until their owner deletes them.

Dates of birth aren't kept at all: they're checked when someone registers, then discarded.

## Live updates

Triggers send messages over private Supabase Realtime channels. They only say that something has changed, and the app then reads it again.

| Channel       | Who can listen     | What it carries                                                                                                                                                                                                                                                                          |
| ------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `player:<id>` | That player        | `changed`: their invitations or rooms have changed. `matches`: their matches have, or a match partner's settings. `interactions` (Step 4): their interactions or messages have, experiences included (Step 6). Every message is empty: what changed is read again through the functions. |
| `room:<id>`   | The room's players | Its game has changed, and which of them is in the room now. A Tic-tac-toe game (Step 5) sends the same `changed` message after each change to it: a player arriving, a move, a rematch request.                                                                                          |

## Migrations

| File                                    | What it adds                                                                                                                                                                                                                                             |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `create_profiles`                       | Profiles, made automatically for each account                                                                                                                                                                                                            |
| `restrict_profile_reads`                | Players can only see their own                                                                                                                                                                                                                           |
| `screen_age_at_sign_up`                 | The check that players are 18 or over                                                                                                                                                                                                                    |
| `add_avatars_and_reserved_usernames`    |                                                                                                                                                                                                                                                          |
| `create_invitations_and_rooms`          |                                                                                                                                                                                                                                                          |
| `send_live_updates_privately`           | Private Realtime channels                                                                                                                                                                                                                                |
| `create_card_game`                      | Games and their rules                                                                                                                                                                                                                                    |
| `add_cards`                             | The 24 cards                                                                                                                                                                                                                                             |
| `show_friends_in_rooms`                 | `get_friend`                                                                                                                                                                                                                                             |
| `limit_game_actions`                    | The limit on moves                                                                                                                                                                                                                                       |
| `keep_new_objects_private`              | New tables and functions start out private                                                                                                                                                                                                               |
| `delete_accounts`                       | `delete_account`                                                                                                                                                                                                                                         |
| `limit_profile_edits`                   | Profile edits count towards the limit                                                                                                                                                                                                                    |
| `delete_old_records`                    | The nightly clean-up. Turns on the `pg_cron` extension.                                                                                                                                                                                                  |
| `translate_cards_to_portuguese`         | The same 24 cards, in Brazilian Portuguese                                                                                                                                                                                                               |
| `add_player_preferences`                | Language, country and availability                                                                                                                                                                                                                       |
| `translate_cards`                       | The cards in English and Spanish                                                                                                                                                                                                                         |
| `add_eligibility_checks`                | The discovery switch, age checks, suspensions and bans, and their limits. Applied to the live project on 14 December 2026.                                                                                                                               |
| `add_discovery_and_matching`            | Discovery, likes, skips and matches. Applied to the live project on 14 December 2026.                                                                                                                                                                    |
| `add_blocking_and_reports`              | Blocking and reporting. Applied to the live project on 14 December 2026.                                                                                                                                                                                 |
| `restrict_suspended_players`            | Suspended and banned players kept out of invitations and games. Applied to the live project on 14 December 2026.                                                                                                                                         |
| `add_message_catalog`                   | The 53 predefined messages and gestures. Applied to the live project on 14 December 2026: see [applying them](milestone-2/step-4/applying-migrations.md).                                                                                                |
| `add_interactions`                      | Interactions, their messages, and rooms from a game interaction. Applied to the live project on 14 December 2026.                                                                                                                                        |
| `connect_interactions_to_safety`        | Blocks, removed matches, suspensions and deleted accounts close interactions; reports from a conversation. Applied to the live project on 14 December 2026.                                                                                              |
| `add_tic_tac_toe`                       | Tic-tac-toe between matches, the rooms' `game` column, the feature switches. Applied to the live project on 15 December 2026: see [applying them](milestone-2/step-5/applying-migrations.md).                                                            |
| `add_ai_companion`                      | The AI companion: conversations, messages, reports, limits and spending caps. Applied to the live project on 15 December 2026.                                                                                                                           |
| `keep_step_5_records_for_a_while`       | The nightly clean-up, for Step 5's tables. Applied to the live project on 15 December 2026.                                                                                                                                                              |
| `add_themed_experiences`                | The 18+ area: its switch (off), settings, themes, themed messages, agreements, consents and preferences, and experiences. **On the test project only**, since 15 December 2026: see [applying Steps 6 and 7](milestone-2/step-7/applying-migrations.md). |
| `connect_experiences_to_safety`         | The area's report reasons, the pause on a report that someone seems under 18, the clean-up for experiences, and the player's gate when deleting an account. On the test project only.                                                                    |
| `refuse_requests_from_deleted_accounts` | Step 7: requests from an account being deleted stop at once with `account_deleted`; requests about a player being deleted can't fail with a foreign-key error. On the test project only.                                                                 |
| `close_experiences_when_access_lapses`  | Step 7: experiences close for both players as soon as either can't be in the area; the job `close-lapsed-experiences`. On the test project only.                                                                                                         |
| `add_match_game_history`                | Step 7: `get_match_game_history`. On the test project only.                                                                                                                                                                                              |
| `let_area_lookups_count_requests`       | Step 7: Step 6's two lookups made volatile, so they work through the API. On the test project only.                                                                                                                                                      |

Never edit one that has been applied. [The README](../README.md#database-changes) explains how to add one, and [the deployment guide](deployment.md#applying-migrations) how to set up a new project.
