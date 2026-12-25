# The moderators' console

25 December 2026. **Built and tested on this computer only. Migration 51 is on no project, and the console is in no build.** Until the project's owner decides who moderates, it stays behind three locks, all closed:

1. **The page is in the development server only** (`npm run dev`), at `/dev/moderation`. `router.tsx` adds it when `import.meta.env.DEV`, and its path isn't in `paths.ts`. Checked on 25 December: the website, store and TEST (`native-test`) builds contain none of it.
2. **The switch `moderation_console` is off** (migration 51).
3. **Nobody is a moderator**: `private.moderators` starts empty, and only the project's owner can add someone, in the SQL editor.

Until now, moderators review reports with the secret key or the SQL editor ([security.md](../security.md)). Nothing about that changes.

## What a moderator can do

| In the console                                                                               | Database function                                                                                                | Allowance    |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------ |
| See reports, newest first, 25 a page, filtered by status, reason and where they were made    | `moderation_list_reports(status_filter, reason_filter, context_filter, before_created_at, before_id, page_size)` | browse       |
| Open one: what the reporter wrote, who reported whom, the evidence, the player's suspensions | `moderation_get_report(report_id)`; opening it is recorded                                                       | conversation |
| See its history: who opened, changed or noted it, and when                                   | `moderation_get_report_history(report_id)`                                                                       | browse       |
| Move it on: open → reviewing → actioned or dismissed, or back to reviewing                   | `moderation_set_report_status(report_id, status, note)`; closing needs a note                                    | interaction  |
| Write a note in its history                                                                  | `moderation_add_report_note(report_id, note)`                                                                    | interaction  |
| Suspend the reported player for 1 to 365 days, or ban them                                   | `moderation_restrict_player(report_id, action, reason, days)`                                                    | interaction  |
| Lift a suspension or ban still in force, with a note                                         | `moderation_lift_restriction(action_id, note)`                                                                   | interaction  |

Every function refuses a logged-out visitor (no right to run it), anyone not in `private.moderators` (`not_moderator`), everyone while the switch is off (`moderation_unavailable`), and a suspended or banned moderator (`account_restricted`). A moderator can't restrict themselves or another moderator.

A suspension or ban made here is an ordinary row of `moderation_actions`, with `created_by = 'moderator:<id>'` and the report's id. It starts at once and closes the player's open rooms, as any suspension does ([restrict_suspended_players.sql](../../supabase/migrations/20261214150000_restrict_suspended_players.sql)).

## Evidence, privacy and how long things are kept

- **Nothing is deleted** by the console. There's no function for it, and players still can't read or change reports.
- **The reports' retention doesn't change.** The nightly clean-up deletes a report two years after it was closed, as before; its history (`private.moderation_audit`) goes with it.
- **A photo's picture is kept while its report is open or being reviewed**, as before (`private.photo_kept`). **Closing a report lets the existing clean-ups delete what it kept** (the picture, and conversations kept by `private.under_report`). Reopening it doesn't bring back what was already deleted. The console says so above the list.
- **The picture itself is never sent to the console.** It shows whether the picture is still kept, its size and when it was sent and opened. Letting moderators see reported pictures is a separate decision (below).
- **A reported answer or written quiz question is shown**: it was kept for moderators for this reason.
- **A conversation** shows only how many messages it has: they're ids from the predefined list.
- **Nothing is logged** in the app, and the history records who did what, not the evidence.
- **Deleted accounts:** a moderator's account deleted leaves the history, without their name. A reported player's account deleted takes their suspensions with it, as before, and their history entries.

## Tables

| Table                      | What it holds                                                                                                                                                             | Who can read it                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| `private.moderators`       | Who may use the console: the account, who added them and why, when, and when they were removed (the row stays)                                                            | The owner (SQL editor)                |
| `private.moderation_audit` | Every opening, status change, note, suspension and lifting: which report or suspension, which moderator, the statuses, the note, when. Nothing can change or remove a row | The owner, and the secret key to read |

## What the owner must decide before it's used

1. **Who moderates**: names, and on which project (TEST first).
2. **Whether the console goes into a build** (for example the TEST app, or a separate admin site), and so who can reach its address. Today it's only in the development server.
3. **Whether moderators may see reported pictures.** Today they can't. If yes, it needs its own function, recorded in the history, with the picture never cached.
4. **Applying migration 51** to the TEST project, after a backup, as for the earlier migrations.

### Adding a moderator (for the owner, in the SQL editor, after approval)

Not run anywhere. On the TEST project only, once migration 51 is applied:

```sql
-- 1. The account, by its email (a synthetic test account).
select id from auth.users where lower(email) = lower('<moderator email>');

-- 2. Add it.
insert into private.moderators (user_id, added_by, why)
values ('<id from step 1>', '<owner name>', '<why: e.g. TEST moderation trial>');

-- 3. Turn the console on (TEST only).
update private.feature_switches set enabled = true, updated_at = now()
where name = 'moderation_console';

-- To remove a moderator, keeping the record:
update private.moderators set removed_at = now() where user_id = '<id>';
-- To turn the console off again:
update private.feature_switches set enabled = false, updated_at = now()
where name = 'moderation_console';
```

## Tests

- `tests/moderation.test.ts`, 8 tests with synthetic reports: the switch off and no moderators on a new database, the tables private; every function refused for a logged-out visitor, a player, a removed or suspended moderator, and while off; the queue's order, filters and pages; details, history, status changes and notes; suspending, banning and lifting; a reported photo described without its picture, and kept while open; nothing deleted, the two-year clean-up unchanged and taking the history with it; a moderator's deleted account.
- `tests/restrictions.test.ts`: a suspended moderator is refused by all seven. `tests/access.test.ts`: 155 player functions, each needing a login with a fixed search path. `tests/featureSwitches.test.ts`: the switch starts off.
- Browser journey on the local backend, `multifulgame-local-backend/journeys/journey-moderation.mjs` with `node dev-server.mjs`: 20 of 20, in Portuguese, at 390 and 1280 px. The page problems it logs are the refusals it asks for on purpose (switch off, not a moderator, closing without a note).
