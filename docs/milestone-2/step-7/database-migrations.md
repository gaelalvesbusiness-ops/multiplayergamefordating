# Database migrations

Milestone 2, Step 7. Written on 15 December 2026, for developers and whoever applies them.

Step 7 adds four migrations. All four are additive:

- they add functions, triggers, an index and a scheduled job;
- they replace ten functions with versions that do more;
- they change no table and no existing row.

None of the 27 migrations applied to the live project was edited, and neither were Step 6's two.

**Applied to the test project only.** All four went onto `multifulgame-test` on 15 December 2026, with Step 6's two ([test-project validation](test-project-validation.md)). They were tested first on this computer, on Postgres 17 set up the way Supabase is ([testing report](testing-report.md)). **Not on the live project:** [the guide](applying-migrations.md) is for later, with your approval.

| Order | File                                                                           | What it does                                                                                                                                                                  |
| ----: | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|     1 | `supabase/migrations/20261218120000_refuse_requests_from_deleted_accounts.sql` | The player's gate. While an account is being deleted, or after, its requests stop at once with `account_deleted`. Fixes four ways two requests could each wait for the other. |
|     2 | `supabase/migrations/20261218130000_close_experiences_when_access_lapses.sql`  | An experience closes for both players as soon as either can't be in the 18+ area. Triggers, a job every minute, and a check each time a player reads.                         |
|     3 | `supabase/migrations/20261218140000_add_match_game_history.sql`                | `get_match_game_history`: the games two matched players finished together.                                                                                                    |
|     4 | `supabase/migrations/20261218150000_let_area_lookups_count_requests.sql`       | Fixes two of Step 6's functions, which failed through the API.                                                                                                                |
|       | `docs/milestone-2/step-7/rollback.sql`                                         | Undoes all four, newest first, in one transaction.                                                                                                                            |

Each file is one transaction. Each file's header says what it does and how to undo it.

## 1. Deleting an account while it's in use

**The problem (Step 6's report, "23503").** Deleting an account removes every row that names the player. Meanwhile, the same player on another device, or one of their matches, could still be asking for something that writes a row naming them, such as a like, a message, a move or a report. Postgres made the request wait for the deletion and then refused it, because the player it named no longer existed. That refusal is the foreign-key error 23503, and the app could only call it "something went wrong". Nothing was left behind, but the error wasn't controlled.

**What changed.**

- **The player's gate.** Every request a player makes first goes through `private.enter_player_gate(player)`. The gate is a shared advisory lock, keyed on the player's id.
  - `delete_account()` takes the same lock for itself, exclusively.
  - The gate is only ever tried, never waited for. A request that can't get through stops at once with `account_deleted`, and so does a request from an account that no longer exists.
  - A request that got through before the deletion started finishes first. The deletion waits for it, then deletes everything, that request's rows included.
- **Which requests go through it.** Everything that counts requests: the general allowance (`take_allowance`), game moves and profile edits (`count_game_action`), the companion (`take_ai_allowance`), rooms (`lock_room`), creating and accepting an invitation, and a rematch. Profile edits also go through it with a new trigger, `gate_profile_edits`, before each update to `profiles`.
- **Requests about another player.** Reporting, blocking or passing on a player, and asking for a rematch, now lock the other player before storing anything that names them, as every other request between two players already did. If the other player's account is deleted at that moment, one of two things happens. Either the deletion finishes first, and the request answers that the player isn't there. Or the request finishes first, and the deletion waits for it.
- **Four deadlocks fixed**, all found by the new tests, and each there since an earlier step. In each case, two requests could each wait for the other until Postgres stopped one:
  - accepting an invitation while its sender deletes their account (since Step 3);
  - a rematch against a deletion (since Step 5);
  - two reports that the same player seems under 18 (since Step 6);
  - two players reporting each other as seeming under 18 (since Step 6).
- **Nothing else changes.** The checks, limits and answers are the same as before. The foreign keys are unchanged, and no error is hidden: a request either finishes, or gets an answer the app knows.

**What the player sees.** The app explains `account_deleted`, logs out, and the login page says the account was deleted ([the app](implementation-overview.md#the-app)). A session that only finds out later, because the deletion finished first, gets answers such as `discovery_unavailable`. Those make the app ask Supabase Auth whether the account is still there.

It replaces ten functions: `private.take_allowance()`, `private.count_game_action()`, `private.take_ai_allowance()`, `private.lock_room()`, `public.create_invitation()`, `public.accept_invitation()`, `public.report_player()`, `public.block_player()`, `public.skip_player()` and `public.request_tic_tac_toe_rematch()`. It adds `private.enter_player_gate(uuid)`, plus `private.gate_profile_edits()` and its trigger.

## 2. Closing experiences when access lapses

**The problem (Step 6's report).** Being in the 18+ area needs all of the following, all the time:

- the area switched on;
- being able to meet players;
- an age check that counts;
- the current guidelines agreed to.

When a player stopped meeting one of these, most often because their age check ran out, they already couldn't send anything. Every step checks both players each time. But the experience stayed open until something else closed it, so the app could show it as going on.

**What changed.** An experience now closes for both players as soon as either can't be in the area. It's closed by nobody, with the reason `unavailable`, which neither player is shown. Each player is told over Realtime, with an empty message, as before. It happens in three ways, so nothing depends on one alone:

| When                                                                                            | How                                                                                                                                                                                                    |
| ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| An age check is recorded as expired or revoked, a new one is added, or one is deleted           | At once, in the same transaction: a trigger on `age_verifications`.                                                                                                                                    |
| The area's settings change, such as how long a check counts                                     | At once, for every open experience: a trigger on `experience_settings`.                                                                                                                                |
| A check simply runs out as time passes                                                          | Within a minute: the job `close-lapsed-experiences` runs every minute. It looks at how things are now, not at what happened since its last run, so a run that's missed or late is made up by the next. |
| A player reads their experiences or an experience's messages: opening, refreshing, reconnecting | Before answering, the player's lapsed experiences are closed. So a reload never shows one as going on, whether the job has run or not.                                                                 |

**Refusing doesn't wait for any of these.** Sending, accepting and every other step refuse the moment either player can't be in the area, as in Step 6. A message can't be stored after a check runs out, even in the minute before the job runs. Closing is about what each player is shown.

Also:

- the list of a player's experiences now says whether the other player closed each one (`closed_by_partner`), so the app can tell "they left" from "it has ended";
- closing every experience at once locks the players first, then the experiences, as requests do, so a deletion at the same moment can't leave both waiting;
- a new index finds open experiences quickly, for the job.

It replaces three functions:

- `private.close_open_experiences()`;
- `public.get_my_experiences()`, which gains a column, so it's dropped and created again with its grant;
- `public.get_experience_messages()`.

It adds:

- `private.close_lapsed_experiences(uuid)`;
- two trigger functions with their triggers, `close_experiences_on_age_check` and `close_experiences_on_settings_change`;
- the index `interactions_open_experiences_idx`;
- the job.

**A side effect to know about.** Being in the area needs discovery, so switching **discovery** off now also closes every experience, within a minute. In Step 6 they stayed open, though nothing more could be sent in them ([known limitations](known-limitations.md)).

## 3. A match's game history

`get_match_game_history(match_id)` returns the newest 20 games that the player asking and their match finished together, whether the room began with a game request in the match or with an invitation link.

- **Which games.** Tic-tac-toe, with who won or a draw, and the card game, played to the end or left. Only games that started are listed.
- **How far back.** A room's records are deleted 30 days after it closes, so that's as far back as it goes.
- **Who can call it.** Only a player in an active match, with neither player blocking the other and both able to meet players, as for every request in a match. It counts against the same allowance as reading a conversation.
- **Nothing new is stored.** It reads the games' own records. The game against the computer still keeps nothing, since it runs on the device.

The match page shows it under **Games together**, in the player's language. It reads the list again when the two players' interactions change, so a game shows soon after they leave its room ([screenshots](implementation-overview.md#what-it-looks-like)).

## 4. The area's two lookups

`get_experience_themes()` and `get_experience_options(uuid)` count each call against the player's allowance, which writes a row. Step 6 declared them `stable`. The API (PostgREST) runs a stable function in a read-only transaction, so on Supabase every call failed with "cannot execute INSERT in a read-only transaction", and the area's pages couldn't load. The tests on this computer ran every function read-write, so they didn't show it; the test project did. Declared `volatile`, as every other function that counts requests is, they work. Nothing else about them changes.

The tests now run stable functions read-only, as the API does. They also check that no stable function a player can call writes anything, directly or through another function ([testing report](testing-report.md#the-area-failed-through-the-api)).

## Rights and security

- **New functions:** one for players, `get_match_game_history`, which only signed-in players can call, and five private ones, which nobody can call through the API. Each has a fixed search path.
- **Rights:** no table gained a right, and players still read or change nothing directly.
- **Security Advisor on the test project:** 92 findings, of the same three kinds as after Step 5. 19 are new: Step 6's tables and functions, and `get_match_game_history`. None has gone ([applying the migrations](applying-migrations.md#15-the-dashboards-advisor)).

## Undoing them

`docs/milestone-2/step-7/rollback.sql` undoes all four, newest first, in one transaction. Undoing them:

- makes the two lookups stable again;
- drops the history function;
- unschedules the job;
- drops the triggers, the index and the new functions;
- puts back the ten functions and the three from Step 6.

It deletes no row. Experiences closed by the job stay closed. On 15 December 2026 it was carried out on a throwaway copy of the test project, then Step 6's. The result was identical to the backup taken before Steps 6 and 7, every row included ([test-project validation](test-project-validation.md#the-rollback-rehearsal)).
