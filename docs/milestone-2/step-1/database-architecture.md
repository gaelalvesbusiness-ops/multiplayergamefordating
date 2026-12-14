# Database architecture

Milestone 2, Step 1. Written on 13 December 2026.

**Everything here is proposed.** No migration has been written or run, and the live database hasn't changed. It builds on the existing Supabase project and on the patterns [the audit](existing-system-audit.md#database) found working. Choices that the client has to make are marked with their number in [decisions required](decisions-required.md), such as (D9).

## Rules every new table follows

These are the rules Milestone 1 already uses. Keeping them means the existing access tests check every new table automatically.

1. **RLS on, everything revoked, then grant back single columns.** New objects already start private (migration `20261210220000`).
2. **Players never write tables directly.** Changes go through `security definer` functions that:
   - take the caller from `auth.uid()`;
   - check their standing;
   - lock the rows they change;
   - raise short error codes.
3. **Outside facts come in through Edge Functions only.** This covers verification results, AI replies and purchases. They hold the secrets, check the sender's signature, and write with the service role. That role never reaches an app.
4. **Live updates stay empty.** A trigger sends `changed` (or just an id) on a private channel; the app reads again through RLS.
5. **New migrations only.** Applied migrations are never edited. Changes to existing tables, such as `game_rooms`, are new migrations that keep current behaviour.
6. **Every table says what happens when an account is deleted** (cascade, anonymise or keep) and how long rows are kept. See [Retention](#retention-and-deletion).

## Shared checks

Small functions in the `private` schema, used by every policy and function below, so a rule is written once:

| Function                             | True when                                                                                                             |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------------- |
| `private.in_good_standing(user)`     | Profile finished, email confirmed, and no active suspension or ban                                                    |
| `private.is_verified_adult(user)`    | A `passed` age verification that hasn't expired or been revoked                                                       |
| `private.has_consent(user, kind)`    | The latest consent record of that kind, at the current document version, is granted and not withdrawn                 |
| `private.blocked_between(a, b)`      | Either has blocked the other                                                                                          |
| `private.take_allowance(user, kind)` | Counts an action against its limit, or raises `too_many_<kind>`: the existing rate-limit counter, generalised by kind |
| `private.is_staff(user, role)`       | A moderator or admin, used only by admin functions                                                                    |

## The main relationships

```mermaid
erDiagram
  profiles ||--o| public_profiles : "shows, if chosen"
  profiles ||--o| discovery_preferences : has
  profiles ||--o{ age_verifications : "proved by"
  profiles ||--o{ consent_records : gives
  profiles ||--o{ swipes : makes
  profiles ||--o{ matches : "is in (as a or b)"
  matches ||--o{ interaction_requests : "allows"
  matches ||--o| conversations : opens
  conversations ||--o{ messages : holds
  conversation_presets ||--o{ messages : "used by"
  interaction_requests ||--o| game_rooms : "can open"
  game_invitations ||--o| game_rooms : "can open"
  game_rooms ||--o{ game_sessions : "card games"
  game_rooms ||--o{ tic_tac_toe_games : "board games"
  game_rooms ||--o{ room_consents : "entered with"
  profiles ||--o{ blocks : makes
  profiles ||--o{ reports : files
  reports ||--o{ moderation_actions : "leads to"
  ai_characters ||--o{ ai_conversations : "talked to in"
  ai_conversations ||--o{ ai_messages : holds
  profiles ||--o{ entitlements : owns
```

## 1. Discovery and matching

### `public_profiles`: what other players may see

- **Purpose:** the discovery card. Kept apart from `profiles`, which stays private, so nothing becomes visible by accident.
- **Fields:**
  - user_id (PK → profiles);
  - `bio` (≤ 300 characters);
  - `languages` (ISO 639-1 list);
  - `country` (ISO 3166-1);
  - `age_shown` (D8);
  - `availability` (`available` | `busy` | `hidden`) and `available_until`;
  - `is_discoverable`;
  - `updated_at`.
  - Username and avatar come from `profiles`.
- **Owner:** the player.
- **Access:** no table reads at all, so the whole table can't be scraped.
  - Others see a card only through `discover_players()` (a few at a time, rate-limited) or `get_match_profile(match_id)`.
  - The owner edits through `update_public_profile()`, which checks lengths and allowed values.
- **RLS:** select own row only. No insert, update or delete grants.

### `discovery_preferences`: who a player wants to meet

- **Fields:**
  - wanted languages and countries;
  - age range;
  - `interested_in` (D9);
  - `paused`.
- **Sensitive data:** who someone wants to meet can reveal their sexual orientation, which Brazil's LGPD treats as **sensitive personal data**. It needs its own consent (`consent_records`, kind `sensitive_discovery`), may only be used for matching, and must never be shown to others.
- **Location:** country only. No precise location (D10).
- **Owner and access:** the player only. Select and update their own row through a function.

### `swipes`: likes and skips

- **Fields:** swiper_id, target_id, `action` (`like` | `skip`), created_at. Primary key (swiper_id, target_id).
- **Written by** `swipe(target, action)`, which checks that:
  - both players are in good standing and discoverable;
  - neither has blocked the other;
  - the target isn't the swiper;
  - the swipe is within the rate limit.
- **Mutual likes:** if both have liked each other, the same transaction creates the match. Locking the pair in a fixed order means two likes at the same moment make exactly one match.
- **Access:** players can't read the table.
  - "Who liked you" isn't shown unless decided (D12).
  - Skips are deleted after 90 days, so a person can come round again.

### `matches`

- **Fields:**
  - `id`;
  - `user_a` and `user_b` (`user_a < user_b`, unique pair);
  - `status` (`active` | `ended`);
  - created_at, ended_at, ended_by;
  - `end_reason` (`unmatched` | `blocked` | `account_deleted` | `moderation`).
- **Access:** both players can read their own matches. `unmatch(match_id)` ends one. Blocking, deletion and moderation end it automatically.
- **Live:** a new or ended match signals `player:<id>` for both, as invitations do now.

### `interaction_requests`

- **Purpose:** after a match, one player asks for something specific:
  - to chat freely;
  - to play a game (with a game type);
  - to open a private room;
  - in the adult area, to start a scenario.
- **Fields:**
  - match_id, from_id, to_id;
  - `kind`, `game_type`;
  - `status` (`pending` | `accepted` | `declined` | `cancelled`; expiry computed from `expires_at`, as invitations do);
  - created_at, expires_at (24 hours), responded_at.
- **Rules:** functions `request_interaction`, `accept_…`, `decline_…`, `cancel_…`. Accepting a game or room request opens a `game_rooms` row in the same transaction. Requests stop working when the match ends or either player blocks.
- **Access:** both players can read the request.

## 2. Safety

### `blocks`

- **Fields:** blocker_id, blocked_id, created_at. Primary key is the pair.
- **Effects** (inside `block_player()`):
  - ends their match;
  - closes rooms they share;
  - cancels pending requests;
  - hides each from the other's discovery, both ways, for good.
- **Access:** the blocker can list and remove their own blocks. The blocked player can never see the block, and nothing tells them.

### `reports`

- **Fields:**
  - reporter_id;
  - reported_user_id;
  - `context_type` (`profile` | `message` | `room` | `ai_message` | `character`) and context_id;
  - `reason`, including `underage` and `non_consensual`;
  - `details` (≤ 1,000);
  - `evidence`;
  - `status` (`open` | `reviewing` | `actioned` | `dismissed`);
  - created_at, resolved_at, handled_by.
- **Evidence:** a snapshot **taken by the database** when the report is filed (for example the reported messages), so it can't be forged by the reporter or erased by the reported player.
- **Written by:** `report(…)`, which is rate-limited and offers to block at the same time.
- **Access:** reporters see their own reports' status only. Staff see everything through admin functions.
- **Urgent reports:** `underage` or `non_consensual` reports go straight to the front of the queue and can restrict the account automatically until reviewed (D16).

### `moderation_actions`

- **Fields:**
  - user_id;
  - `action` (`warning` | `restrict_messaging` | `suspend` | `ban` | `lift`);
  - reason, report_id;
  - starts_at, ends_at;
  - created_by;
  - note (staff only).
- **Effect:** `private.in_good_standing()` reads it, so every function refuses a suspended player at once. A ban also bans the account in Supabase Auth through an admin Edge Function, which ends their sessions.
- **Access:** players see their own active restriction and its reason category. Only staff write.

### `staff_members` (private schema)

- **Fields:** user_id, `role` (`moderator` | `admin`), added_by, added_at.
- **Access:** admin tools run as Edge Functions. They check this table and that the staff member logged in with two-factor authentication (Supabase Auth MFA, `aal2`). Never exposed to the app.

### `audit_log` (private schema)

- **Purpose:** who did what to whom, for moderation, disputes and the law.
- **What's logged:**
  - staff actions;
  - verification outcomes;
  - bans;
  - deletions;
  - consent changes;
  - purchases.
- **Fields:** id, at, actor_id, `actor_kind` (`player` | `staff` | `system` | `provider`), action, target_type, target_id, `details` (no message text, no documents).
- **Access:** written only by functions and triggers, never updated or deleted except by the retention job. Read only by admin functions.
- **Access records (Brazil):** Brazil's Marco Civil da Internet (Art. 15) requires app providers to keep access records (IP address, date and time) for six months. Supabase's own logs aren't kept that long on most plans, so these records would live here or in a log service (D17, legal review).

### `age_verifications`

- **Purpose:** proof that a player was found to be an adult, how and when, without keeping the evidence itself. See [the age verification strategy](age-verification-strategy.md).
- **Fields:**
  - id, user_id;
  - `provider` and `provider_reference` (the provider's session id);
  - `method` (`facial_estimation` | `document_liveness` | `government_database` | `platform_signal` | `card_check`);
  - `outcome` (`pending` | `passed` | `failed` | `needs_review` | `expired` | `revoked`);
  - `assurance` (`basic` | `high`);
  - `threshold` (18);
  - `country` (optional);
  - checked_at, valid_until;
  - failure_code;
  - attempt_number.
- **Never stored:**
  - images;
  - document numbers or CPF numbers;
  - full dates of birth (unless D8 decides otherwise);
  - names from documents.
- **Duplicate detection (only if the lawyer approves):** a keyed one-way fingerprint of the provider's person or document id, to stop one ID verifying many accounts. ECA Digital (Art. 13) limits age-check data to age checking, and its decree bans traceability, so it's off by default and never used for bans (D5).
- **Written by:** only the `verification-webhook` Edge Function, after checking the provider's signature. A row is never changed after it's final: a new row records an expiry or a revocation.
- **Access:** players read their own status (outcome, method, date) through `my_verification()`. Staff read through admin functions.

### `consent_records`

- **Purpose:** what each player agreed to, which version, when and where. Required by LGPD for sensitive data. Also the evidence for "explicit consent before entering".
- **Fields:**
  - id, user_id;
  - `kind`:
    - `terms`, `privacy`;
    - `sensitive_discovery`;
    - `ai_companion`;
    - `adult_area`;
    - `explicit_ai` (if ever built);
    - `marketing`;
  - `document_version`;
  - granted_at, withdrawn_at;
  - `channel` (`web` | `android` | `ios`).
- **Rules:** append-only, through `give_consent()` and `withdraw_consent()`. Withdrawing takes effect at once: for example, withdrawing `adult_area` closes adult rooms and hides adult content.
- **Access:** the player reads their own.

### `room_consents`

- **Purpose:** per room, and per scenario in the adult area, each participant's explicit "yes" before it starts. Either can withdraw at any moment, which pauses or ends it for both.
- **Fields:** room_id, user_id, `kind` (`enter` | `scenario:<id>`), granted_at, withdrawn_at.
- **Access:** both participants can read the room's consents. Each writes only their own, through functions.

## 3. Communication

### `conversations` and `conversation_members`

- **conversations:**
  - id;
  - `kind` (`match` | `room`);
  - match_id or room_id;
  - `mode` (`presets_only` | `free_text`; D11);
  - status;
  - created_at, closed_at.
- **conversation_members:** conversation_id, user_id, last_read_at, muted.
- **Access:** members read their own conversations. A conversation closes when its match ends or its room closes. It stays readable for the retention period, but no one can send to it.

### `messages`

- **Fields:**
  - id;
  - conversation_id, sender_id;
  - `kind` (`text` | `preset` | `system`) and preset_id;
  - `body` (≤ 1,000);
  - created_at, deleted_at;
  - `moderation` (`ok` | `flagged` | `hidden`);
  - client_id (for safe retries).
- **Written by:** `send_message()`, which checks that:
  - the sender is a member;
  - the match or room is open;
  - no block exists;
  - the sender is in good standing;
  - the conversation's mode allows free text (or it's a preset);
  - the message is within length and rate limits.
- **Moderation:** an automated check can mark a message `flagged` and hide it while staff review.
- **Access:** members read their conversation's messages, except `hidden` ones, which only their sender sees. Deleting a message keeps a tombstone.
- **Live:** a trigger signals `conversation:<id>`. Only members may join that channel, under a policy shaped like today's `room:<id>` rule.

### `conversation_presets`

- **Purpose:** the predefined conversations: openers and replies players tap instead of typing.
- **Fields:**
  - id (never changes, like card ids);
  - `category`;
  - `locale`;
  - `body`;
  - `content_rating` (`general` | `suggestive`);
  - `sort`;
  - `is_active`.
- **Access:** readable by players in good standing, filtered by their language. `suggestive` ones only for verified adults. Written by staff only.

## 4. AI companions

### `ai_characters`

- **Fields:**
  - id, slug, name;
  - `tagline`, `description`, `traits`;
  - `avatar_id`;
  - `languages`;
  - `content_rating` (`standard` | `adult`);
  - `is_active`;
  - `system_prompt` and `model_profile` (provider, model, settings).
- **Access:** public columns are readable by players in good standing. `system_prompt` and `model_profile` are **never granted** to players: they're read only by the AI Edge Function. `adult` characters never appear outside the adult area (D14). Written by staff only.

### `ai_conversations` and `ai_messages`

- **ai_conversations:** id, user_id, character_id, `language`, title, `summary` (kept by the server to keep long chats short), created_at, last_message_at.
- **ai_messages:**
  - id, conversation_id;
  - `role` (`user` | `assistant`);
  - `body`;
  - created_at;
  - model;
  - tokens_in and tokens_out;
  - `safety_flags`;
  - provider_request_id.
- **Written by:** the `ai-chat` Edge Function, which writes both sides. A player can't insert a fake "assistant" message, and every message counts towards the limit.
- **Access:** the owner reads, and deletes whole conversations. Nobody else can read them, including other players. Staff only see them through a report.

### `private.ai_usage` and `private.ai_safety_events`

- **ai_usage:** user_id, day, messages, tokens. Checked and counted by the Edge Function before calling the provider. Limits by plan (D13).
- **ai_safety_events:** inputs or replies the safety checks stopped, such as self-harm, minors or prompt-injection attempts. Used for review and for any reporting duties companion-chatbot laws impose (see [compliance](app-store-compliance.md)).

## 5. Games

### `game_rooms` (existing, extended by a new migration)

- **New columns:**
  - `origin` (`invitation` | `interaction_request`);
  - `match_id` (nullable);
  - `kind` (`game` | `private_room` | `adult_room`);
  - `theme_id` (adult area).
- **Change:** `invitation_id` becomes nullable, with a check that it's set exactly when `origin = 'invitation'`. Existing rooms keep working unchanged.
- **Access:** unchanged. The two players read their own rooms, and changes go through functions.

### `tic_tac_toe_games`

- **Fields:**
  - id, room_id;
  - player_x, player_o;
  - `board` (9 characters, `-`/`X`/`O`);
  - next_player, move_count;
  - `status` (`waiting` | `active` | `won` | `draw` | `abandoned`);
  - winner_id;
  - rematch_of;
  - created_at, finished_at.
- **Moves:** `play_move(game_id, cell, move_number)`. As with cards, the move number makes a late or repeated request do nothing. The database works out wins and draws, and constraints keep the board consistent.
- **Rematch:** `request_rematch(game_id)` uses the existing "both must be ready" pattern. The new game links back with `rematch_of`, and the other player starts.
- **Access:** the two players read their games. Writes only through functions, all counted by the existing per-minute game action limit.

### Game results

- A view, `my_game_history`, joins finished card and tic-tac-toe games for the asking player: opponent, game, result and date. It's built with `security_invoker`, so the tables' own RLS still applies.

## 6. The adult area

**Where these live depends on [the distribution decision](distribution-strategy.md) (D1, D19).** The recommendation is that explicit material never lives in the database the store apps use. The design is the same either way.

| Table                  | Purpose and key fields                                                                                                    | Access                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| `room_themes`          | Environments. Fields: name, description, locale, background and sound asset ids, `content_rating`, `is_active`.           | Verified adults who have consented to `adult_area`. Staff write.                                                     |
| `scenario_collections` | Groups of scenarios. Fields: title, description, locale, `content_rating`, `is_premium`, sort.                            | As above. Premium ones also need an entitlement.                                                                     |
| `scenarios`            | One scenario. Fields: collection_id, locale, body or steps, `intensity`, `content_rating`, `is_active`. Ids never change. | Like cards: a room's players can read only the scenario in play. Browsing shows titles and descriptions, not bodies. |
| `room_consents`        | See [Safety](#room_consents).                                                                                             | Both participants.                                                                                                   |

## 7. Purchases and notifications

| Table                     | Purpose and key fields                                                                                                                                            | Access                                                                                                           |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| `entitlements`            | What a player has paid for. Fields: user_id, product_id, `source` (`app_store` / `google_play` / `web`), original_transaction_id, status, started_at, expires_at. | Owner reads. Written only by store and payment webhooks in Edge Functions, after verification. Never by the app. |
| `private.purchase_events` | Each store or payment notification, with personal details removed, for disputes.                                                                                  | Admin functions only.                                                                                            |
| `push_tokens`             | Device tokens for "your turn" and "new match" notifications. Fields: user_id, platform, token, last_seen.                                                         | Owner adds and removes their own through functions.                                                              |

## Live channels

| Channel                | Who may join                                        | Signals                                                           |
| ---------------------- | --------------------------------------------------- | ----------------------------------------------------------------- |
| `player:<id>` (exists) | That player                                         | Invitations, rooms, **new** matches, requests, moderation notices |
| `room:<id>` (exists)   | The room's two players while it's open              | Games (card and board), consents, presence                        |
| `conversation:<id>`    | Its members while it's open and neither has blocked | New or hidden messages                                            |

AI replies don't use Realtime. The Edge Function streams them straight back to the asking player.

## Retention and deletion

Proposed periods, for the client and a lawyer to confirm (D17).

| Data                                       | On account deletion                                                         | Kept for                                                             |
| ------------------------------------------ | --------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Profile, public profile, preferences       | Deleted                                                                     | While the account exists                                             |
| Swipes                                     | Deleted                                                                     | Skips 90 days, likes until matched or 180 days                       |
| Matches, requests                          | Deleted with the account; the other player sees "ended"                     | 30 days after they end                                               |
| Messages                                   | The deleted player's messages are deleted; others see "message removed"     | Until the conversation is deleted, at most 1 year after it closes    |
| AI conversations                           | Deleted                                                                     | Until the player deletes them, or 1 year without use                 |
| Games, rooms                               | As today                                                                    | 30 days after they end (today's job)                                 |
| Blocks                                     | Deleted                                                                     | While both accounts exist                                            |
| Reports, moderation actions, safety events | **Kept**, with the deleted person's id replaced by a one-way reference      | 2 years (to stop banned people returning; legal duties). For review. |
| Age verification records                   | **Kept** as outcome, date and provider reference, unlinked from any profile | Long enough to answer a regulator (proposed 2 years). For review.    |
| Consent records                            | Kept, unlinked                                                              | 5 years (proof of consent). For review.                              |
| Access records (IP, time)                  | Kept                                                                        | 6 months (Marco Civil Art. 15)                                       |
| Audit log                                  | Kept                                                                        | 2 years                                                              |
| Entitlements, purchase events              | Kept as the law on accounting requires                                      | 5 years (tax). For review.                                           |

`delete_account()` grows a step for each row above. A test per table proves that deletion takes what it should and keeps only what it should, as `accounts.test.ts` does today.

## What changes in existing tables

Only additions, in new migrations:

- `game_rooms`: the columns in [Games](#5-games).
- `profiles`: no new columns. Public facts go in `public_profiles`, so the private row stays private.
- `private.count_game_action`: kept. `private.take_allowance(kind)` sits beside it with its own limits per kind.
- The existing card game, invitations and their functions: unchanged.
