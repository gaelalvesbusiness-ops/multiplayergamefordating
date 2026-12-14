# Database migrations

Milestone 2, Step 3. Written on 14 December 2026.

Step 3 adds four migrations. They only add: no existing table, column, row or rule is removed. The only existing functions that change gain new rules: the four that make, check, accept and decline invitations, the one every move in a game goes through, the one that shows who's in a room, and the nightly clean-up. **None has been applied to the live project.** [Applying the migrations](applying-migrations.md) explains how, once approved.

| File                                            | What it adds                                                                                           |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `20261214120000_add_eligibility_checks.sql`     | The switch, age checks, suspensions and bans, and the limits                                           |
| `20261214130000_add_discovery_and_matching.sql` | Discovery settings, likes and skips, matches, blocks, the functions players call, and the live updates |
| `20261214140000_add_blocking_and_reports.sql`   | Blocking, unblocking and reporting. Blocks in invitations and in the nightly clean-up.                 |
| `20261214150000_restrict_suspended_players.sql` | Keeps suspended and banned players out of games with anyone                                            |

Each file starts with the SQL that reverses it. They have to be applied in this order.

```mermaid
erDiagram
  profiles ||--|| public_profiles : "has"
  profiles ||--o| discovery_preferences : "filters"
  profiles ||--o{ discovery_actions : "likes or skips"
  profiles ||--o{ matches : "is in"
  profiles ||--o{ player_blocks : "blocks"
  profiles ||--o{ player_reports : "reports"
  profiles ||--o{ age_verifications : "is checked"
  profiles ||--o{ moderation_actions : "is suspended or banned"
  player_reports |o--o{ moderation_actions : "leads to"
```

## The tables

Row level security is on for every new table. **Players and logged-out visitors have no rights on any of them**: everything goes through the functions below. The secret key (`service_role`) has only the rights stated.

### `public.public_profiles`: four new columns

| Column           | What it holds                                                                                         | Players can read |
| ---------------- | ----------------------------------------------------------------------------------------------------- | ---------------- |
| `discoverable`   | Whether the player has chosen to appear in discovery. Off for everyone at first.                      | Their own        |
| `languages`      | The languages they talk in, such as `{pt,en}`. Empty at first. Also allows `ja`, `fr`, `de` and `it`. | Their own        |
| `show_online`    | Whether others may see that they're online. Off at first.                                             | Their own        |
| `last_active_at` | When they last used discovery or matches, to the minute. Never shown.                                 | No               |

The rule from Step 2 is unchanged: players read only their own row, and change it only through functions. Players can't read `last_active_at` even on their own row: nothing needs it.

### `public.discovery_preferences`

The player's own filters. One row per player, added the first time they set a filter.

| Column         | What it holds                                                                               |
| -------------- | ------------------------------------------------------------------------------------------- |
| `id`           | The profile's id                                                                            |
| `language`     | Only players who talk in this language. Empty means any.                                    |
| `country_code` | Only players who show this country. Empty means anywhere. The same 249 countries as Step 2. |
| `updated_at`   |                                                                                             |

### `public.discovery_actions`

Likes and skips. Nobody can read this through the API, so players never learn who liked or skipped them.

| Column                   | What it holds                                                |
| ------------------------ | ------------------------------------------------------------ |
| `player_id`, `target_id` | Who decided, about whom. One row per pair. Never the same.   |
| `action`                 | `like` or `skip`. A skip can become a like, not the reverse. |
| `created_at`             |                                                              |

### `public.matches`

One row per pair of players, ever.

| Column                                     | What it holds                                                 |
| ------------------------------------------ | ------------------------------------------------------------- |
| `player_one_id`, `player_two_id`           | The pair, smaller id first. Unique.                           |
| `status`                                   | `active` or `ended`                                           |
| `created_at`, `ended_at`                   |                                                               |
| `ended_by`                                 | Who ended it. Emptied if their account is deleted.            |
| `end_reason`                               | `removed`, `blocked` or `moderation`. Never shown to players. |
| `player_one_seen_at`, `player_two_seen_at` | When each first saw it, so it's announced once                |

### `public.player_blocks`

| Column                     | What it holds                       |
| -------------------------- | ----------------------------------- |
| `blocker_id`, `blocked_id` | Who blocked whom. One row per pair. |
| `created_at`               |                                     |

### `public.player_reports`

| Column                       | What it holds                                                                              |
| ---------------------------- | ------------------------------------------------------------------------------------------ |
| `reporter_id`, `reported_id` | Who reported whom. Emptied if either account is deleted, so the report stays without them. |
| `reason`                     | `underage`, `harassment`, `inappropriate`, `fake_profile`, `spam` or `other_safety`        |
| `details`                    | Optional, up to 1,000 characters                                                           |
| `context`                    | Where they saw the player: `discovery`, `match` or `profile`                               |
| `status`                     | `open`, `reviewing`, `actioned` or `dismissed`                                             |
| `created_at`, `reviewed_at`  | `reviewed_at` is set exactly when a report is closed                                       |
| `moderator_note`             | For moderators only, up to 2,000 characters                                                |

One open report per player about the same player. Another can follow once a moderator closes the first. **The secret key** can read and update reports, not add or delete them.

### `public.age_verifications`

What a trusted age verification service has recorded. **Never written by the app or by players.** No images, documents, CPF numbers, names or dates of birth are ever stored.

| Column                           | What it holds                                                                                      |
| -------------------------------- | -------------------------------------------------------------------------------------------------- |
| `user_id`                        | Who was checked                                                                                    |
| `provider`, `provider_reference` | The service, and its own id for the check. The same result can't be recorded twice.                |
| `method`                         | `facial_estimation`, `document_liveness`, `government_database`, `platform_signal` or `card_check` |
| `outcome`                        | `pending`, `passed`, `failed`, `needs_review`, `expired` or `revoked`                              |
| `assurance`                      | `basic` or `high`                                                                                  |
| `checked_at`, `valid_until`      | An empty `valid_until` means it doesn't expire                                                     |

A row is never changed: an expiry or a revocation is a new row. A player counts as verified if their latest `passed`, `expired` or `revoked` row is `passed` and still valid. A failed attempt after a pass doesn't undo it. **The secret key** can read and add rows, not change or delete them.

### `public.moderation_actions`

Suspensions and bans.

| Column                              | What it holds                                                                                                                                       |
| ----------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `user_id`                           | Who                                                                                                                                                 |
| `action`                            | `suspend` or `ban`                                                                                                                                  |
| `reason`                            | Up to 500 characters. Never shown to the player.                                                                                                    |
| `report_id`                         | The report that led to it, if any                                                                                                                   |
| `starts_at`, `ends_at`, `lifted_at` | In force from the start until it ends or is lifted. No end means until lifted. The start is when it's recorded, or earlier: a later one is refused. |
| `created_by`                        | Which moderator, for the record                                                                                                                     |

**The secret key** can read, add and update, not delete.

### `private.feature_switches` and `private.request_counts`

Not reachable through the API at all, even with the secret key. `feature_switches` has one row, `discovery`, which is **off**. Only the project's owner can change it, in the SQL editor. `request_counts` holds one row per player and kind of request, for [the limits](discovery-system.md#limits).

## The functions players call

Each runs as its owner, with a fixed, empty search path. Each works out who's asking from their session, checks everything, counts towards a limit, and answers with a short code if it refuses. None can be called while logged out.

| Function                                           | What it does                                                                                                              |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `get_discovery_status()`                           | The player's status and settings: see [discovery](discovery-system.md#who-sees-the-discover-screen)                       |
| `update_discovery_settings(changes)`               | Changes any of `discoverable`, `languages`, `show_online`, `filter_language`, `filter_country`. Anything else is refused. |
| `get_discovery_candidates(page_size, exclude_ids)` | Up to 20 cards, leaving out up to 100 the app already has                                                                 |
| `get_random_candidate()`                           | One eligible player, at random. Saves nothing.                                                                            |
| `like_player(target)`                              | Likes, and makes the match if it's mutual                                                                                 |
| `skip_player(target)`                              | Skips for 30 days                                                                                                         |
| `get_my_matches()`                                 | Active matches, newest first, up to 200                                                                                   |
| `mark_match_seen(match_id)`                        | Notes that the player has seen a match                                                                                    |
| `remove_match(match_id)`                           | Ends a match, for both                                                                                                    |
| `block_player(target)`                             | Blocks, ends the match, closes shared rooms                                                                               |
| `unblock_player(target)`                           | Removes the player's own block                                                                                            |
| `get_blocked_players()`                            | Who the player has blocked, up to 500                                                                                     |
| `report_player(target, reason, details, context)`  | Reports a player                                                                                                          |
| `get_my_reports()`                                 | The player's own reports and their status, up to 100                                                                      |

### Changed

| Function                                                            | Change                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check_invitation()`, `accept_invitation()`, `decline_invitation()` | An invitation between two players where either has blocked the other, or from a suspended or banned player, looks like a link that doesn't work. A suspended or banned player can't open, accept or decline one (`account_restricted`). Accepting takes turns with a block or a suspension recorded at the same moment. Otherwise as before. |
| `create_invitation()`                                               | A suspended or banned player can't make one (`account_restricted`). Otherwise as before.                                                                                                                                                                                                                                                     |
| `private.lock_room()`, which every move goes through                | A suspended or banned player can't make a move (`account_restricted`), and nor can the other player in their room (`room_closed`). Otherwise as before.                                                                                                                                                                                      |
| `get_friend()`                                                      | Shows nobody if either player is suspended or banned. Otherwise as before.                                                                                                                                                                                                                                                                   |
| `private.delete_old_records()`                                      | Also deletes old skips, likes, request counts and closed reports: see [below](#how-long-things-are-kept)                                                                                                                                                                                                                                     |

### Behind the scenes

`private.discovery_is_open`, `is_verified_adult`, `is_restricted`, `in_good_standing`, `can_meet_players`, `take_allowance`, `lock_pair`, `blocked_between`, `can_use_discovery`, `is_discoverable_by`, `touch_activity` and `find_candidates`. Nobody can call them through the API.

- `is_restricted` says whether a suspension or ban is in force. It goes by the clock rather than by when the request began, so a request that had to wait while a suspension was being recorded still counts it.
- `lock_pair` makes requests between the same two players take turns: liking, removing a match, blocking, unblocking and accepting an invitation. Without it, a block made while two players were matching could leave their match active. Requests between other players don't wait.

### Triggers

| Trigger                   | On                                                         | What it does                                                                                                                                                                                                                  |
| ------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `announce_match`          | `matches`: added, changed, deleted                         | Tells the players' apps. See [live updates](realtime-integration.md).                                                                                                                                                         |
| `announce_partner_change` | `public_profiles`: availability, country or online setting | Tells the player's active matches, unless the player is suspended or banned                                                                                                                                                   |
| `apply_restriction`       | `moderation_actions`: added or changed                     | Refuses one that would start later. If it's in force, closes every room the player is in, which ends their games and tells both players' apps. Tells the player's and their match partners' apps to read their matches again. |

## How long things are kept

The nightly clean-up, at 03:30 UTC, now also deletes:

| What                                      | When                           |
| ----------------------------------------- | ------------------------------ |
| Skips                                     | After 30 days                  |
| Likes that didn't lead to a match         | After 180 days                 |
| Request counts                            | The next day                   |
| Reports, once a moderator has closed them | 2 years after they were closed |

Kept while both accounts exist: matches, including ended ones, and blocks. They're what stops two players being shown to each other again.

Deleting an account deletes the player's settings, filters, likes, skips, matches, blocks, age checks and suspensions. Reports they made, or that were made about them, stay without them. The lawyer should confirm these periods ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)).

## Existing players

Nothing they have changes. Each keeps their public profile, with discovery off, no languages, and online hidden. Nobody has an age check, so nobody could use discovery even if it were switched on. The counts of accounts, profiles, invitations, rooms, games and cards are the same before and after, which [the apply guide](applying-migrations.md#10-nothing-was-lost) checks.

A game that's going when the migrations run carries on.

## Why it's built this way

- **No broad read access.** Players can't read anyone else's profile, public profile, likes, matches or blocks. Cards and matches come only from functions, which build exactly what may be shown. This is what the brief asked, and what the Step 1 design proposed.
- **The rules are on every request.** Eligibility is checked each time, not stored, so switching discovery off, suspending a player, or an age check expiring takes effect at once.
- **Codes, not messages.** Functions answer with short codes, such as `player_unavailable`, and the app shows the message in the player's language. The codes never say whether someone blocked, reported or hid themselves.
- **One shared limit table.** `private.request_counts` keeps one row per player and kind, so it never grows. Step 2's limit on profile edits and game moves is separate and unchanged.
