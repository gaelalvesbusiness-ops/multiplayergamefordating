# Milestone 3: database changes

Last updated 23 December 2026, at the end of Step 6.

Milestone 3 adds **seven migrations**. No existing migration was edited. They ran first on local databases (PGlite in the unit tests, and PostgreSQL 17.12 in Step 6's local backend and race scripts). **On 23 December 2026 all seven were applied to the test project**, with approval, after a verified backup: see [test-database-deployment-plan.md](test-database-deployment-plan.md#what-was-done-on-23-december-2026). **None is on the live project.**

## Where each project stands

| Project                                   | Migrations                                                                                      | Milestone 3                                                                                                                  |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| **Live** (us-west-2)                      | Up to Milestone 2 Step 5 (27): no Steps 6 and 7, no Friends, match requests still wait 24 hours | None                                                                                                                         |
| **Test** (`multifulgame-test`, us-east-2) | 35, up to `20261220120000_let_match_invitations_wait_two_days`                                  | None. Read-only check on 23 December: the quiz, Verdade ou Desafio, Modo Casal and photo functions don't exist; Friends does |
| **Local** (this computer only)            | All 42                                                                                          | All seven                                                                                                                    |

## What Milestone 3 builds on

Already in the repository before Milestone 3, and applied to the test project only:

| #     | Migration                                                      | Why Milestone 3 needs it                                                                |
| ----- | -------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| 28–33 | Milestone 2 Steps 6 and 7: the 18+ area and themed experiences | Levels 3 and 4 of the wheel, and Modo Casal's intimate level, use the 18+ area's checks |
| 34    | `20261219120000_add_friends.sql`                               | The quiz, the wheel and Modo Casal can be played with friends                           |
| 35    | `20261220120000_let_match_invitations_wait_two_days.sql`       | Requirement 3: match requests, flirts included, wait 48 hours                           |

## The seven migrations

| #   | Migration                                           | Step | Adds                                                                                                                                                                                                                                                                                           | Switches (default)                        |
| --- | --------------------------------------------------- | ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| 36  | `20261222120000_replace_gestures_with_flirting.sql` | 1    | 10 flirts in the `gestures` category; the 8 friendly gestures switched off (kept for old histories); one 18+ theme's description                                                                                                                                                               | none                                      |
| 37  | `20261223120000_add_quiz.sql`                       | 2    | Entre Nós: 10 categories, 100 questions, sessions, answers, read markers, insights; the `delete-old-quizzes` clean-up                                                                                                                                                                          | `quiz` (off)                              |
| 38  | `20261224120000_add_truth_or_dare.sql`              | 3    | Verdade ou Desafio: 7 segments, 4 levels, 116 prompts, games, turns, level changes; the `delete-old-truth-or-dare` clean-up                                                                                                                                                                    | `truth_or_dare` (off)                     |
| 39  | `20261225120000_add_couples_mode.sql`               | 4    | Modo Casal: couples (one at a time per player), members, consents, links and invitations, the dashboard's history and insights, the couples challenges (2 packs, 48 activities; the `intimate` pack off), sessions and cards; the couple's presence channel; the `delete-old-couples` clean-up | `couples_mode`, `couple_activities` (off) |
| 40  | `20261226120000_let_matches_join_couples_mode.sql`  | 4    | Matches can invite each other to Modo Casal; removing a match ends the couple it made                                                                                                                                                                                                          | none                                      |
| 41  | `20261227120000_add_view_once_photos.sql`           | 5    | View-once photos: consents, photos, the pictures in a private table, settings, reports with the picture kept; the photo segment; the `delete-old-photos` clean-up, every 5 minutes                                                                                                             | `view_once_photos` (off)                  |
| 42  | `20261228120000_harden_view_once_photos.sql`        | 5    | The camera's own switch; `Cache-Control: no-store` on the picture's answer                                                                                                                                                                                                                     | `private_camera` (off)                    |

Each runs as one transaction, and each header says how to undo it.

**In numbers:** 17 new public tables, each with row-level security; 5 new private tables; 51 functions players call, each `security definer` with an empty `search_path`, none callable by a logged-out visitor; 4 new scheduled clean-ups; 6 new switches, all off. The checklist query in the deployment plan checks all of it: 16 of 16 on the local copy.

## The switches

All in `private.feature_switches`, changed only by the project owner in the SQL editor. `get_feature_availability()` tells the app what the player can use.

| Switch              | Default | Turns on                              | Also needs                                                                         | Group     |
| ------------------- | ------- | ------------------------------------- | ---------------------------------------------------------------------------------- | --------- |
| `quiz`              | off     | Entre Nós                             | The player not suspended                                                           | Ordinary  |
| `truth_or_dare`     | off     | Verdade ou Desafio, levels 1 and 2    | The player not suspended; levels 3 and 4 need both in the 18+ area (`adult_area`)  | Ordinary  |
| `couples_mode`      | off     | Modo Casal                            | The player not suspended                                                           | Ordinary  |
| `couple_activities` | off     | The couples challenges                | `couples_mode`; both partners agree; the intimate level needs both verified adults | Ordinary  |
| `view_once_photos`  | off     | Photos on the wheel                   | `truth_or_dare`; both agree to the notice; both verified adults                    | Sensitive |
| `private_camera`    | off     | The app's own camera for those photos | `view_once_photos`                                                                 | Sensitive |

From before: `discovery`, `tic_tac_toe`, `adult_area` (sensitive), `ai_companion`, `ai_provider`. On the live project every switch stays as it is (the seven migrations aren't there). On the test project, since 23 December 2026, `quiz`, `truth_or_dare`, `couples_mode` and `couple_activities` are **on**, and `view_once_photos` and `private_camera` **off**; the table above gives each switch's default. All of the test project's switches are listed in [the deployment plan](test-database-deployment-plan.md#the-switches-now).

Not a switch: the `intimate` pack of couples challenges is off in `public.couple_activity_packs` (`is_active = false`), and isn't in the Android or iOS builds at all.

## Live updates

- `player:<id>` gains the events `quiz`, `truth_or_dare` and `couple`, each an empty message telling the app to read again.
- `couple:<id>`, new, presence only: which partner has the dashboard open. Only the two partners can join it.

## Limits

The new functions use the existing per-player allowances (`private.take_allowance`), and no new kind:

| Allowance (a minute, a day) | Functions                                                                                                                                           |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| browse (60, 2000)           | The lists: `get_my_quizzes`, `get_my_truth_or_dare_games`, `get_my_couples`, `get_quiz_partners`, `get_truth_or_dare_partners`, `check_couple_link` |
| conversation (120, 5000)    | Reading: a quiz's answers, a game's turns and photos, the couple's history, insights and sessions; marking a quiz read; opening a photo             |
| interaction (20, 300)       | Changes: inviting, accepting, declining, levels, consents, links, sessions, joining and leaving Modo Casal and the challenges                       |
| message (30, 1000)          | Answering a quiz question                                                                                                                           |
| settings (30, 500)          | The couple's themes                                                                                                                                 |
| report (3, 10)              | Reports, photos included                                                                                                                            |

Each game also limits unanswered invitations to the same player (10 a day) and has a cooldown after a decline. Photos have their own limit: 20 a day per sender.

## Details

- Entre Nós: [quiz-content.md](quiz-content.md)
- Verdade ou Desafio: [truth-or-dare.md](truth-or-dare.md)
- Modo Casal: [couples-mode.md](couples-mode.md)
- View-once photos: [view-once-photos.md](view-once-photos.md)
- Each step: [implementation-status.md](implementation-status.md)
