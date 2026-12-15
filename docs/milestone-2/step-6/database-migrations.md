# Database migrations

Milestone 2, Step 6. Written on 15 December 2026, for developers and whoever applies them.

Step 6 adds two migrations. They're additive:

- they add tables, a column, functions, triggers, a switch, a settings row, 37 messages and 6 themes;
- they replace six functions with versions that do more, two of them only to fix a deadlock that was possible since Step 4;
- they change no existing row.

None of the 27 applied migrations was edited. **They haven't been applied anywhere:** not to the test project, not to the live project. They were tested only on this computer, on Postgres 17 set up the way Supabase is ([the results](testing-report.md)).

| Order | File                                                                   | What it adds                                                                                                                                                                    |
| ----: | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     1 | `supabase/migrations/20261217120000_add_themed_experiences.sql`        | The 18+ area: the `adult_area` switch (off), its settings, 6 themes, 37 themed messages, 4 tables, `interactions.theme_id`, 13 player functions, 3 triggers                     |
|     2 | `supabase/migrations/20261217130000_connect_experiences_to_safety.sql` | Two report reasons and the context `experience`, the pause on a report that someone seems under 18, the clean-up for experiences, and the player's gate for deleting an account |
|       | `docs/milestone-2/step-6/rollback.sql`                                 | Undoes both, newest first, in one transaction                                                                                                                                   |

Each file is one transaction, and each header says what it does and how to undo it.

## The tables

| Table                    | Schema    | What it holds                                                                                                          | Players can                         | The secret key can   |
| ------------------------ | --------- | ---------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | -------------------- |
| `experience_themes`      | `public`  | One row per theme: its id, order, whether it's on, its look, names and descriptions in three languages, what it offers | Nothing directly: through functions | Read, for moderators |
| `experience_settings`    | `private` | One row: the age check the area needs, how long a check counts, the two text versions, the request limits              | Nothing                             | Nothing              |
| `area_agreements`        | `private` | Each time a player agreed to the guidelines: version, language, when, when withdrawn                                   | Nothing directly: through functions | Nothing              |
| `experience_consents`    | `private` | Each player's consent to one experience: theme, notice version, language, when, when withdrawn                         | Nothing directly: through functions | Nothing              |
| `experience_preferences` | `private` | Whether a player can be invited, and to which themes                                                                   | Nothing directly: through functions | Nothing              |

An experience is a row in Step 4's `interactions` table, of the new kind `experience`. Its messages are rows in `interaction_messages`. So an experience has no table of its own: **the accepted request is the room.** Step 4's partial unique index allows one open interaction of each kind in a match, so there's at most one experience at a time in a match.

Row level security is on for all five. None has a rule for players: everything goes through functions. Moderators read `experience_themes` with the secret key, to see what a theme is. The private tables can't be reached through the API at all ([what moderators can see](security-and-privacy.md#for-moderators)).

**What's kept, and what isn't:**

- A consent holds the theme, the notice version, the language and two times. It has no reason, no preference and no message.
- Preferences hold a yes or no and a list of at most 20 theme ids. They're never shown to anyone else.
- [Security and privacy](security-and-privacy.md#whats-kept-and-what-isnt) has the full list.

**Foreign keys:**

- Every player column references `profiles` with `on delete cascade`, so deleting an account deletes its agreements, consents and preferences ([below](#deleting-an-account)).
- A consent goes with its experience (`interactions`, `on delete cascade`).
- A consent and an experience keep their theme (`experience_themes`, no cascade). A theme is never deleted: one that's no longer wanted is switched off ([adding or retiring a theme](themed-experiences.md#adding-changing-or-retiring-a-theme)).

**Indexes** cover every foreign key and what each function looks for:

- `area_agreements` by player and date;
- `experience_consents` by experience and player (its primary key), by player, and by theme;
- `interactions.theme_id`, where it isn't empty;
- `experience_themes` by order;
- `player_reports` for open reports that someone seems under 18, by player and date.

A partial unique index lets **one agreement stand per player and guidelines version**. The primary key allows **one consent per player per experience**.

**Checks:**

- A theme's id and look are lower-case words. Its names and descriptions must be there in all three languages: a name of up to 60 characters and a description of up to 240.
- What a theme offers must make sense: `conversation` always, `gestures` only with the gestures category, and `boundaries` always.
- Every message category a theme offers must have messages (a trigger).
- A theme's rating, like every message's, can only be `general`.
- Only an experience has a theme, and every experience has one.
- The settings stay within limits: a check counts for 1 to 8,760 hours, a request waits 5 to 1,440 minutes, the cool-down is 0 to 720 hours, and there are 1 to 10 requests per match a day.

### Changed

| What                              | Change                                                                                                                           |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `interactions`                    | New column `theme_id`. The kind can be `experience`. A closing reason can be `unavailable`                                       |
| `predefined_messages`             | A new kind, `themed`, and six categories for it. 37 new messages, all `general`                                                  |
| `player_reports`                  | Two more reasons, `unwanted_interaction` and `consent_violation`, and the context `experience`                                   |
| `private.feature_switches`        | The name can be `adult_area`. Its row is added, **off**                                                                          |
| `private.start_interaction`       | An experience starts only with the switch on, both players able to enter the area, and both consents standing                    |
| `public.get_feature_availability` | Also says whether the area is switched on for this player                                                                        |
| `public.report_player`            | Takes the new reasons and context, and links a report from an experience to the latest experience between the two                |
| `private.delete_old_records`      | Also clears experiences ([below](#how-long-things-are-kept))                                                                     |
| `private.take_allowance`          | Also holds the player's gate, shared, until the request ends ([locks and timing](#locks-and-timing))                             |
| `public.delete_account`           | Takes the player's gate first, so the player's own requests under way finish first ([deleting an account](#deleting-an-account)) |

## The functions

### For players

All `security definer`, with an empty, fixed search path and every name qualified by its schema. Each takes the player from `auth.uid()`, checks every argument, and treats anyone else's experience as missing. Players can run them. Logged-out visitors and the secret key can't.

| Function                                                                  | What it does                                                                                                            |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `get_area_status()`                                                       | Where the player stands with the area, until when their age check counts, the text versions, their own preferences      |
| `give_area_agreement(guidelines_version, language)`                       | Records that they agreed to the current guidelines; only with a check that counts                                       |
| `withdraw_area_agreement()`                                               | Leaves the area: withdraws every agreement, closes every experience they're in, forgets their preferences. Always works |
| `get_experience_themes()`                                                 | Every theme, for a player who can enter, and nobody else                                                                |
| `set_experience_preferences(open_to_invitations, themes)`                 | Whether they can be invited, and to which themes: at most 20, all switched on                                           |
| `get_experience_options(match_id)`                                        | The themes they can ask this match for: only those both chose, if both can be invited. Empty otherwise                  |
| `request_experience(match_id, theme, consent_version, language)`          | Asks, consenting under the current notice. Two players asking for the same theme is a yes from each                     |
| `accept_experience(interaction_id, consent_version, language)`            | Accepts, consenting under the current notice. It has started by the time this returns                                   |
| `withdraw_experience_consent(interaction_id)`                             | Withdraws their consent, which ends it for both. Always works                                                           |
| `get_my_experiences()`                                                    | Their open experiences and requests, and those that closed in the last day; at most 100                                 |
| `send_experience_message(interaction_id, message_id, client_id)`          | Sends a message or gesture from the theme's categories; sending the same `client_id` again returns the first            |
| `get_experience_messages(interaction_id, before_id, after_id, page_size)` | A page of messages, oldest first, at most 50                                                                            |
| `mark_experience_read(interaction_id)`                                    | Marks their messages read, on every device. The other player isn't told                                                 |

Leaving the area, withdrawing consent, declining, cancelling, ending and reporting work whatever the switch and the player's standing. Step 4's `decline_interaction`, `cancel_interaction` and `end_interaction` work on an experience too. `accept_interaction` refuses one, so consent can't be skipped.

Every reason a player can't be invited looks the same to the one asking: `experience_unavailable`, or an empty list. So nobody can learn from the answers whether another player opted in, which themes they chose, or whether their check has lapsed.

### Behind the scenes

These are `private` functions, which nobody can call through the API:

- `lock_area_switch`;
- `theme_labels_valid` and `theme_lists_valid`;
- `area_check_until`, `area_verified` and `area_agreement_state`;
- `can_enter_area` and `themes_between`;
- `close_open_experiences`;
- the trigger functions.

### Triggers

| Trigger                               | On                         | Does                                                                                                |
| ------------------------------------- | -------------------------- | --------------------------------------------------------------------------------------------------- |
| `check_theme_categories`              | `experience_themes`        | Every category a theme offers has messages                                                          |
| `stamp_experience_closing`            | `interactions`             | An experience closes at the moment it's closed, after the messages sent before it                   |
| `record_experience_withdrawal`        | `interactions`             | A player who leaves, cancels or declines, by any function, has withdrawn their consent: it's marked |
| `close_experiences_when_switched_off` | `private.feature_switches` | Switching the area off closes every experience at once                                              |
| `pause_area_on_underage_report`       | `player_reports`           | A report that someone seems under 18, from a match, closes every experience they're in              |

Step 4's triggers still apply to experiences:

- they close with the match, and with a suspension or ban;
- they send each player an empty live update ([live updates](realtime-integration.md)).

## Locks and timing

Every change is one transaction. Locks are taken in the same order as everywhere since Step 4, so two requests never wait for each other in a circle:

1. **The area's switch**, shared, while a player asks or accepts. Switching the area off takes it exclusively, so it waits for those under way, then closes what they made. Those that come after wait, then find it off.
2. **The player's gate, shared, and their request count.** The gate is new in Step 6: see below.
3. **The two players**, as every interaction does.
4. **The experience.**
5. **The consents.**

A player leaving the area, or being reported as seeming under 18 by a match, **locks that player's profile for update**, as a suspension does. So a request or an acceptance of theirs under way finishes first and is closed with the rest. One that comes later waits, then finds they've left, or are paused.

**Deleting an account takes the player's gate exclusively, before anything else.** Every request a player makes holds that gate, shared, from the moment it counts itself. Before, a request of the player's from another device, counted but not yet at step 3, and the deletion, which locked the profile first and the counts later, could each wait for the other until Postgres stopped one. The final concurrency run found it ([bugs found and fixed](testing-report.md#bugs-found-and-fixed)). It had been possible since Step 4, in Step 4's requests too, so this fixes theirs as well. Now a request that has counted itself finishes first, and one that comes later waits until the account has gone, then fails.

**Times are read from the clock when each thing happens**, not when its transaction began:

- a consent is given;
- then the experience starts (`accepted_at`);
- then its messages are sent;
- then it closes (`closed_at`).

They come in that order on record, whatever ran at the same moment. Postgres's usual `now()` is the time the transaction began, which put some of these out of order when they ran at the same instant. The concurrency tests found this and it was fixed ([bugs found and fixed](testing-report.md#bugs-found-and-fixed)).

The concurrency tests ran all of this at the same instant, 281 times in 13 ways, with no deadlock and no contradiction left behind, in each of three runs with the final migrations ([the testing report](testing-report.md#at-the-same-instant)).

## Bounded

Every list a player can ask for has a limit:

- 100 experiences;
- 50 messages a page;
- 20 themes in their preferences.

Every function a player calls is counted against Step 4's per-minute and per-day limits:

- `interaction` for asking and accepting;
- `message` for sending;
- `conversation` for reading;
- `settings` for agreeing and preferences;
- `safety` for leaving and withdrawing;
- `browse` for themes and options.

On top of those, from `private.experience_settings`:

- 3 requests per match a day (and Step 4's 10 requests of every kind);
- 24 hours before asking again in a match after a "not now";
- a request waits 60 minutes, then expires.

## How long things are kept

Provisional, until the lawyer answers ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)). Every night, `private.delete_old_records()` also deletes:

| What                                                                 | When                                                    |
| -------------------------------------------------------------------- | ------------------------------------------------------- |
| An experience that took place, with its messages and consents        | 90 days after it ends                                   |
| An invitation that never started: declined, withdrawn or expired     | 30 days after it closed, as every request does (Step 4) |
| Anything in a match that ended                                       | 30 days after the match ended (Step 4)                  |
| Any of these, while either player has an open report about the other | Kept until the report is closed                         |

Agreements stay until the account is deleted. Preferences go when the player leaves the area, or deletes their account. [Consent and boundaries](consent-and-boundaries.md#retention) explains why.

## Deleting an account

`delete_account()` gains one line: it takes the player's gate first ([locks and timing](#locks-and-timing)). Then, as before, it locks the player's profile, deletes the user, and the database does the rest:

- **their agreements, consents and preferences** go with their profile (`on delete cascade`);
- **every experience they were in, with its messages and the other player's consent,** goes with the match and the profile, as every interaction does since Step 4;
- **the other player's app is told**, through Step 4's live update, and finds the match gone;
- **reports about them, or by them, stay** for the moderators, with that player's id emptied (Step 3). A report that came from an experience loses its link to it (`on delete set null`), so the moderator can no longer read those messages.

This means the record of a player's consent is deleted with their account. Step 1 had proposed keeping consent records, unlinked, as proof. Whether to do that is for the lawyer ([consent and boundaries](consent-and-boundaries.md#still-to-decide)).

The tests delete accounts in the middle of experiences, and at the same instant as accepting, asking and sending ([E5 and E6](testing-report.md#at-the-same-instant)).

## Existing players and data

- **No existing row changes.** The new column is empty for every existing interaction, which is right: none is an experience. The switch, the settings, the themes and the messages are new rows. The security review compared every row of the 29 existing tables in `public` and `private` before and after, column for column: identical, apart from the new switch and messages ([security review](testing-report.md#security-review)).
- **Nothing is announced:** applying sends no live update.
- **Nobody gains anything** while the switch is off. Logged-out visitors gain nothing at all, and the secret key gains only reading the themes.
- **Older builds keep working.** The Step 5 build, on a database with experiences in it, skips the kind it doesn't know ([tested](testing-report.md#older-builds)).
- **The new build works without them.** It reads the new functions only once they exist, and leaves the area out otherwise ([tested](testing-report.md#without-the-step-6-migrations)).

## Applying, checking and undoing

All in [applying the migrations](applying-migrations.md):

- the backup;
- the dry run;
- the counts before and after;
- the checklist;
- the access test;
- the Security Advisor;
- regenerating the types;
- rolling back.

Every SQL query in it was run on a throwaway Postgres 17 server set up the way Supabase is ([the guides' SQL](testing-report.md#the-guides-sql)).

**The database types** in `src/types/database.ts` were written by hand for Step 6: the new functions, the new column and the new table. They can't be generated until the migrations are on a Supabase project. Once they are, generate them again ([how](applying-migrations.md#regenerate-the-database-types)) and keep the generated file.

## Changes from the Step 1 plan

| Step 1 planned                                                                | Step 6 does                                                           | Why                                                                                                     |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `room_themes`, with background and sound assets                               | `experience_themes`, with a named look the app draws, and no assets   | Nothing to host or review; the look is gradients and icons ([themes](themed-experiences.md#the-themes)) |
| `scenario_collections` and `scenarios`, with bodies and an intensity          | Not built: themes offer predefined messages, gestures and games       | Scenarios with bodies would need content the stores and the brief don't allow yet                       |
| `consent_records`, one table for every kind of consent, kept 5 years unlinked | `area_agreements` and `experience_consents`, deleted with the account | Kept separate, like the AI companion's; keeping them after deletion is for the lawyer                   |
| `room_consents`, per room and per scenario                                    | `experience_consents`, per experience                                 | The experience is the room                                                                              |
| Adult rooms as a kind of game room, with a `room:<id>` channel                | Experiences as interactions, on each player's own channel             | Reuses Step 4's requests, limits, closing rules and live updates                                        |
| Premium collections                                                           | Not built                                                             | No payments in this step                                                                                |
