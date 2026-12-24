# Final phase on the test project: the deployment plan

24 December 2026. Written to be carried out with the owner's approval for each part. When it was written, neither Supabase project had been changed, and the only contact with the test project was the read-only inspection the owner authorized: the switches and the migration history, at 05:37 UTC.

**Parts 5 to 8, and the backup of 13, were then done on the test project on 24 December 2026, from 11:01 to 11:09 UTC, with the owner's approval.** See [what was done on 24 December 2026](#what-was-done-on-24-december-2026). Then, the same day, **part 9 in part:** `seduction_cards` on at 11:49:36 UTC and `game_responses` at 12:00:01 UTC, each with the owner's approval and each verified on the test project ([the activation record](test-project-activation-2026-12-24.md)). `personalized_quiz_questions` stays off ([its procedure](personalized-questions-activation-procedure.md)); part 10 (`card_game_photos`) and part 11 (phones) have not been done. At 13:27:04 UTC, with the owner's approval, `view_once_photos` and `private_camera` were turned **off** until a supervised phone test ([photos off](test-project-activation-2026-12-24.md#then-the-photos-turned-off)); the procedure for turning the three photo switches on for that test is in [photo-camera-device-checklist.md](photo-camera-device-checklist.md#the-supervised-phone-test). The rest of this plan is kept as it was written, before the migrations.

The live project (`vtlxjkrtalbkkmfvoidy`, us-west-2) is out of scope: nothing here is for it.

## What was done on 24 December 2026

The full record is [test-project-migration-2026-12-24.md](test-project-migration-2026-12-24.md).

| Part                                           | Done                                                                                                                                                                         |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [1](#1-the-test-projects-history) to 4         | Read again at 10:47 UTC: 42 migrations, the six pending, the 11 switches as at 05:37, none of the new objects present. Nothing unexpected                                    |
| [5](#5-backup)                                 | `test-2026-12-24-before-43-48`, 11:01 to 11:03 UTC                                                                                                                           |
| [6](#6-restore-check)                          | **PASS**: 60 tables, every row count the same; fingerprint 1,798 of 1,798                                                                                                    |
| [7](#7-commands)                               | The dry run listed the six; the push at 11:04:10 UTC applied them, with no error                                                                                             |
| [8](#8-validation)                             | 48 in both columns, nothing pending; **17 of 17** true; the security sweep identical to before; every row count the same, except the additions                               |
| [13](#13-backup-afterwards)                    | `test-2026-12-24-after-43-48`, 11:06 to 11:08 UTC, and its restore check: **PASS**                                                                                           |
| [9](#9-turning-on-the-ordinary-features) to 11 | Not done at 11:09 UTC: the four new switches off. Later that day, `seduction_cards` and `game_responses` on ([the activation record](test-project-activation-2026-12-24.md)) |

The 11 earlier switches kept their values and their times. No account or age check was changed. The live project was never contacted.

## Contents

1. [The test project's history](#1-the-test-projects-history)
2. [What is pending](#2-what-is-pending)
3. [Dependency order](#3-dependency-order)
4. [The switches](#4-the-switches)
5. [Backup](#5-backup)
6. [Restore check](#6-restore-check)
7. [Commands](#7-commands)
8. [Validation](#8-validation)
9. [Turning on the ordinary features](#9-turning-on-the-ordinary-features)
10. [Keeping the sensitive features apart](#10-keeping-the-sensitive-features-apart)
11. [Integration tests](#11-integration-tests)
12. [Rollback](#12-rollback)
13. [Backup afterwards](#13-backup-afterwards)

Also: [what was done on 24 December 2026](#what-was-done-on-24-december-2026), [the future-dated migration names](#the-future-dated-migration-names), [the rehearsal on this computer](#the-rehearsal-on-this-computer) and [what the testers see at each stage](#what-the-testers-see-at-each-stage).

## 1. The test project's history

The test project is `ciagvzclbkjyucjjtzco` ("multifulgame-test", us-east-2). As read at 2026-12-24 05:37:11 UTC, in a read-only transaction through `multifulgame-test-ops\guard.mjs`. The record is `multifulgame-test-ops\results\final-phase-state-2026-12-24.txt`.

- **42 migrations recorded**, from `20261210120000` to `20261228120000`. (**48 since 11:04 UTC**: see [what was done](#what-was-done-on-24-december-2026).) The last nine are add_friends, let_match_invitations_wait_two_days, replace_gestures_with_flirting, add_quiz, add_truth_or_dare, add_couples_mode, let_matches_join_couples_mode, add_view_once_photos and harden_view_once_photos.
- **No table of the pending migrations exists yet**: `public.seduction_cards` and `public.game_round_responses` are absent.
- **Switches:** see [4. The switches](#4-the-switches).

How it got there: migrations 36 to 42 were applied on 23 December 2026 at 04:32 UTC, after a backup (`test-2026-12-23-before-36-42`). The ordinary switches went on at 04:35 UTC. The photo and camera switches went on at 16:21 UTC, the owner's decision ("always on"), after another backup (`test-2026-12-23-before-photos-on`). All of this is in `multifulgame-test-ops\log\ops.log`.

## 2. What is pending

Six migrations, all in this folder. **Applied to the test project on 24 December 2026 at 11:04 UTC**; not on the live project:

| #   | File                                                 | What it does                                                                                                                                           | New switch (off)              |
| --- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------- |
| 43  | `20261229120000_add_seduction_cards.sql`             | Cartas da Sedução: the 60 cards, the deck, turns, points, the levels                                                                                   | `seduction_cards`             |
| 44  | `20261229130000_add_photos_to_card_game.sql`         | The optional view-once photo on some cards                                                                                                             | none                          |
| 45  | `20261230120000_add_game_responses.sql`              | Answers in the game (Verdade ou Desafio and the cards) when the two are apart                                                                          | `game_responses`              |
| 46  | `20261231120000_revise_game_answers.sql`             | Content only: 5 prompts (not 21) reveal both answers together; 13 more card options take a written answer (106 of 110)                                 | none                          |
| 47  | `20261231130000_add_card_game_photos_switch.sql`     | Card photos get a switch of their own, so turning on the card game no longer turns on its photos                                                       | `card_game_photos`            |
| 48  | `20261231140000_add_personalized_quiz_questions.sql` | "Minha curiosidade": questions players write for Entre Nós, 2 a day, with reports, blocks and a preference ([details](personalized-quiz-questions.md)) | `personalized_quiz_questions` |

Each migration's header explains it in full. Four new switches, all **off** after the migrations. No existing switch is changed by them.

## 3. Dependency order

The order is the files' order, and `db push` applies them in that order. Each one needs the ones before it:

- 44 needs 43 (it adds photos to the card game) and the photo migrations already on the project (40 and 41).
- 45 needs 43 (answers to cards) and the wheel (38).
- 46 changes the content that 43 and 45 created.
- 47 replaces functions that 44 and 45 wrote.
- 48 needs the quiz (37), Modo Casal (39) and 45 (it reuses its cleaning of text, and replaces the `report_player` and `get_feature_availability` that 45 and 47 wrote).

**Apply all six together.** Stopping after 43 would leave the card game's photos following the photo switches alone, which are on: that is what 47 fixes. If one fails, `db push` stops there. What came before stays applied, with its switches off, which is harmless.

## 4. The switches

| Switch                        | Now (read 05:37 UTC)                      | After the six migrations | Proposed afterwards                                                  |
| ----------------------------- | ----------------------------------------- | ------------------------ | -------------------------------------------------------------------- |
| `discovery`                   | on                                        | on                       | on                                                                   |
| `tic_tac_toe`                 | on                                        | on                       | on                                                                   |
| `adult_area`                  | on                                        | on                       | on                                                                   |
| `ai_companion`                | on                                        | on                       | on                                                                   |
| `ai_provider`                 | off                                       | off                      | **off** (paid AI: never here)                                        |
| `quiz`                        | on                                        | on                       | on                                                                   |
| `truth_or_dare`               | on                                        | on                       | on                                                                   |
| `couples_mode`                | on                                        | on                       | on                                                                   |
| `couple_activities`           | on                                        | on                       | on                                                                   |
| `view_once_photos`            | on (owner: always on, since 23 Dec 16:21) | on                       | on (owner's decision)                                                |
| `private_camera`              | on (owner: always on, since 23 Dec 16:21) | on                       | on (owner's decision)                                                |
| `seduction_cards`             | doesn't exist                             | **off**                  | on: ordinary ([9](#9-turning-on-the-ordinary-features))              |
| `game_responses`              | doesn't exist                             | **off**                  | on: ordinary ([9](#9-turning-on-the-ordinary-features))              |
| `personalized_quiz_questions` | doesn't exist                             | **off**                  | on: ordinary, with care ([9](#9-turning-on-the-ordinary-features))   |
| `card_game_photos`            | doesn't exist                             | **off**                  | a separate decision ([10](#10-keeping-the-sensitive-features-apart)) |

**Read again at 11:05 UTC on 24 December, after the migrations:** exactly the "After the six migrations" column. The 11 earlier switches kept their times.

**Why some earlier documents say the photo switches are off:** they were written before 23 December 16:21 UTC, when the owner turned them on. Both were true when written.

## 5. Backup

The test project is on the free plan, which has no backups to restore from. The backup is made from this computer with the scripts already used on 23 December, in `C:\Users\root\Documents\multifulgame-test-ops`. They only read from the test project, refuse the live one, and keep the short-lived database login in memory only.

```powershell
cd C:\Users\root\Documents\multifulgame-test-ops
node guard.mjs verify
node backup.mjs test-<date>-before-43-48
```

`verify` must print the test project's ID, name and region. The backup goes to `C:\Users\root\Documents\multifulgame-backups\test-<date>-before-43-48\`: the app's schemas with their rows, a snapshot of row counts and a fingerprint. **It holds the test accounts' data**: it stays on this computer, is never shared or uploaded, and is deleted 30 days after the migrations have been working.

Also record the switches, to put them back if needed (read-only):

```powershell
node guard.mjs ro "select name, enabled, updated_at from private.feature_switches order by name"
```

## 6. Restore check

A backup that was never restored isn't known to work.

```powershell
node restore-check.mjs test-<date>-before-43-48
```

It restores the backup into a throwaway PostgreSQL 17 on this computer (127.0.0.1:54398), compares it with the snapshot and the fingerprint, and deletes it. It doesn't connect to either Supabase project. **It must end with every check passed.** If not, stop: keep the test project as it is.

## 7. Commands

**First the history, read-only.** It must show the 42 in both columns and the six of [2](#2-what-is-pending) only in this folder's column:

```powershell
node compare-history.mjs
node guard.mjs cli migration list
```

If anything else is in only one column, stop. Don't use `--include-all`, and don't repair the history.

**Then a dry run.** It changes nothing and must list exactly the six, in order:

```powershell
node guard.mjs cli db push --skip-vault --dry-run
```

**Then, with approval, the push:**

```powershell
node guard.mjs cli db push --skip-vault --yes
```

It prints "Applying migration …" six times. The guard always adds `--remote=ciagvzclbkjyucjjtzco`. **Without the guard, never use a bare `--remote` or `link`:** the project folder is linked to the live project (`supabase/.temp/linked-project.json`), and a bare `--remote` means the live one.

## 8. Validation

**The history again:** `node compare-history.mjs` and the dry run of [7](#7-commands). All 48 should be in both columns, with nothing left to apply.

**The checklist query.** It only reads. **All 17 rows should say `true`.** The file is `C:\Users\root\Documents\multifulgame-local-backend\checks\final-phase-check.sql`:

```powershell
node guard.mjs ro -f C:\Users\root\Documents\multifulgame-local-backend\checks\final-phase-check.sql
```

It checks:

- the 4 new switches exist and are off;
- the 4 new public tables have row-level security, and players can't write them or read answers and written questions directly;
- the 7 new private tables are out of reach;
- every player function runs as its owner with an empty `search_path`, can be run by logged-in players only, and not by visitors;
- the 116 prompts' answer types; 5 reveal together; 106 of the 110 card options take a written answer;
- the 5 triggers and the 2 clean-up jobs;
- reports can be about an answer or a written question;
- the `custom` category is out of every mix; the limit is 2 a day in America/Sao_Paulo;
- nothing was sent yet;
- the 100 quiz questions are unchanged.

It was run on this computer on a copy that went through the same history: 35 migrations with data, then 42, then the six. See [the rehearsal](#the-rehearsal-on-this-computer).

## 9. Turning on the ordinary features

One at a time, each followed by a look in the app. Each takes effect at once for everyone on the test project. Each is a separate approval. The guard runs a write only from a file and logs it:

```sql
-- 1. Cartas da Sedução (the card game's new deck). Its photos stay off: see part 10.
update private.feature_switches set enabled = true, updated_at = now() where name = 'seduction_cards';
-- 2. Answers in the game, in Verdade ou Desafio and in the cards.
update private.feature_switches set enabled = true, updated_at = now() where name = 'game_responses';
-- 3. Minha curiosidade, only once every tester has 1.0-test.8 (see below).
update private.feature_switches set enabled = true, updated_at = now() where name = 'personalized_quiz_questions';
```

For example: put the first line alone in `sql\enable-seduction-cards-<date>.sql`, then run `node guard.mjs write -f sql\enable-seduction-cards-<date>.sql "turn on seduction_cards"`.

**Why this order:** the card game first, as it changes nothing for anyone who doesn't choose its new deck. Answers next, as they change how Verdade ou Desafio plays when apart. Written questions last, because they need both players on 1.0-test.8:

**Minha curiosidade needs 1.0-test.8 on both phones.** An earlier app (test.7 or before) doesn't know written questions. If a quiz picks one, that app shows a question it can't read, and its player can't answer it. Turn the switch on only once every tester has installed 1.0-test.8, and say so in the message to the testers.

## 10. Keeping the sensitive features apart

- **Card photos (`card_game_photos`) stay off** unless the owner decides otherwise, separately from the card game. Before migration 47, turning on `seduction_cards` would also have turned on card photos, because the photo switches are on. Now card photos need all three: `seduction_cards`, `view_once_photos` and `card_game_photos`. To turn them on, after its own approval:

  ```sql
  update private.feature_switches set enabled = true, updated_at = now() where name = 'card_game_photos';
  ```

- **Photos and the camera** (`view_once_photos`, `private_camera`) stay as the owner set them (on). Turning them off later takes card photos with them.
- **Never here:** `ai_provider`, or anything that needs a paid service; `update public.couple_activity_packs set is_active = true` (the intimate pack); artificial age checks for real people.
- **The 18+ area** stays as it is (on). Level 3 cards and levels 3 and 4 of the wheel need it for both players.

## 11. Integration tests

With made-up accounts only (`@example.com`), never with a real person's account, and **two phones with 1.0-test.8**. Each scenario has already passed on this computer's local backend (see [test-report.md](test-report.md#final-phase-24-december-2026)). On the test project, they check the real servers and phones:

1. **Before the migrations** (42): test.8 works as test.7 did, and the new features say they're unavailable. Flirting, the quiz, the wheel, Modo Casal and the photos work. (No longer possible on the test project, now at 48: this passed on this computer only.)
2. **After the migrations, switches off:** the same. Nothing new appears. (The test project's state since 24 December 11:04 UTC.)
3. **`seduction_cards` on:** a room, the deck "Cartas da Sedução", both choose a level, a card on both screens, A or B, "Feito" with points, a special card. No photo offer while `card_game_photos` is off.
4. **`game_responses` on:** "Onde vocês estão?" → "Longe". A written answer arrives live. "Próxima rodada". A both-answer prompt that isn't one of the five shows each answer as soon as it's sent; one of the five (for example `surprise.one_word_for_the_mood`, a word said "on three") hides the first until the second.
5. **`personalized_quiz_questions` on:** "Minha curiosidade" in Entre Nós. Write a question for the other account (the counter, the preview, 2 a day: the third is refused with "Você atingiu o limite de perguntas de hoje."). Invite to a quiz: the question appears once, among the 5, looking like the others. "Pular pergunta" works without penalty. "Denunciar pergunta" sends a report. A block removes what's waiting.
6. **Card photos**, only if approved: a card with a photo offer, the camera, a view-once photo opened once.

Photos only of things that show nothing personal: a wall, a cup, a test pattern.

## 12. Rollback

From the lightest to the heaviest. Use the lightest that is enough.

1. **Turn the new switches off.** Instant, nothing deleted. The features say they're unavailable; everything else works as before.

   ```sql
   update private.feature_switches set enabled = false, updated_at = now()
   where name in ('seduction_cards', 'game_responses', 'card_game_photos', 'personalized_quiz_questions');
   ```

   With `personalized_quiz_questions` off, nothing can be written, nothing new is asked, and no question can be skipped. Questions already asked can still be read in their quiz.

2. **Undo migrations**, in reverse order (48 back to 43), only as far as needed. Each header says how ("Rollback" or "To undo this"). For 46, which changes content only, put back `reveal_together` and the card answers as 45 set them. Undoing deletes those features' tables and everything played in them. Then mark them reverted: `node guard.mjs cli migration repair --status reverted <version>`. This deletes data and rewrites the history: it needs the developer and its own approval.
3. **Restore the backup** of [5](#5-backup), only if the data itself is damaged. Table by table, with a plan, never over a working database: ask the developer.

## 13. Backup afterwards

Once [8](#8-validation) has passed, and before turning on any switch:

```powershell
node backup.mjs test-<date>-after-43-48
```

This is the starting point if testing has to be repeated. The restore check of [6](#6-restore-check) is optional this time. Then write in the ops log what was done, as on 23 December.

**Done on 24 December 2026:** `test-2026-12-24-after-43-48`, from 11:06 to 11:08 UTC. Its restore check was run too, and passed: 71 tables, fingerprint 2,195 of 2,195, the 15 switches. The ops log has a closing note at 11:09:16 UTC.

## The future-dated migration names

The six pending migrations are named 29, 30 and 31 December 2026, and the test project already has some from 25 to 28 December. All were written earlier than those dates. The names only set the order; Supabase doesn't compare them with the clock, and the test project accepted the 25 to 28 December ones on 23 December. Two consequences:

- **The next migration must sort after `20261231140000`.** `supabase migration new` names a file with today's date, which would sort before these and be refused as out of order on a project that has them. Name it by hand, for example `20261231150000_…` or `20270101120000_…`.
- **Keep the order of the six.** Don't rename them; the test project will record them under these names.

## The rehearsal on this computer

See [test-report.md](test-report.md#final-phase-24-december-2026) for the results.

The rehearsal uses the local backend (`C:\Users\root\Documents\multifulgame-local-backend`), with a real PostgreSQL 17 and made-up players. It goes through the test project's history:

1. 35 migrations, with the old gestures of the flirting scenario;
2. upgraded to 42, the test project's state, with the test project's switches;
3. the app of 1.0-test.8 on that database, where the new features must say they're unavailable;
4. upgraded with the six, switches left as the migrations leave them;
5. the checklist query;
6. the journeys again.

**Run on 24 December 2026, from about 06:50 to 07:09 UTC.** Every step passed:

| Step | What                                                                                                          | Result                                                                                                                                                           |
| ---- | ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1    | 35 migrations, `discovery` and `tic_tac_toe` on; the flirting scenario's old gestures (`flirt-history-setup`) | 5 of 5                                                                                                                                                           |
| 2    | `upgrade.mjs` to 42 (36 to 42 applied), then the test project's 10 switches                                   | Applied with no error                                                                                                                                            |
| 3    | test.8's code on 42: `older-database-q`, `older-database-r`, flirting, the classic card game                  | 13 of 13, 10 of 10, 65 of 65, 10 of 10. The only failed requests are the expected "not found" for the new functions, once each                                   |
| 4    | 43, 44 and 45, switches kept; then 46, 47 and 48                                                              | Applied with no error. Before 46: 21 prompts reveal together and 93 card options take an answer; after: 5 and 106. The 10 switches unchanged; the 4 new ones off |
| 5    | `checks/final-phase-check.sql`                                                                                | **17 of 17** true                                                                                                                                                |
| 6    | `seduction_cards`, `game_responses` and `personalized_quiz_questions` on; journeys Q, R, S and flirting       | 46 of 46, 80 of 80, 20 of 20, 65 of 65                                                                                                                           |
| 7    | With `card_game_photos` still off: `private.card_game_photos_on()`                                            | false, though `seduction_cards` and `view_once_photos` are on                                                                                                    |
| 8    | `card_game_photos` on; journey H (the card game, its photo, the camera)                                       | 55 of 55                                                                                                                                                         |

Journey Q stopped once in its own setup, before testing anything: on this copy `discovery` is on, as on the test project, and the celebration of the new match arrived a moment after the script looked for it. The script now waits up to 6 seconds for it. Run again: 46 of 46. The two "problems" of the flirting journey are the refusals it causes on purpose (`too_many_messages`, sending too fast).

Logs: `C:\Users\root\Documents\multifulgame-local-backend\results\*.after-48.out` and the `*-after-48` folders.

## What the testers see at each stage

| Stage                                  | 1.0-test.7 and earlier                                                                                                                                                                                                                                                                                                                                                   | 1.0-test.8                                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| Before the migrations (42)             | As today                                                                                                                                                                                                                                                                                                                                                                 | The same; Cartas da Sedução, answers in the game and Minha curiosidade say they aren't available or don't show |
| After the six (switches off): **now**  | As today                                                                                                                                                                                                                                                                                                                                                                 | The same                                                                                                       |
| `seduction_cards`, `game_responses` on | The new deck (test.6 and test.7) and the answers (test.7 only). Test.7 keeps its own, older lists: it offers a written answer on 93 card options, not on the 13 that 46 adds, and on 16 prompts it still adds the sentence that both answers appear together, though the server now shows each at once (only the sentence is wrong; what is shown comes from the server) | The new deck and the answers, with the final rules: 5 prompts reveal together, 106 written options             |
| `personalized_quiz_questions` on       | **Not supported**: a written question can't be read or answered there                                                                                                                                                                                                                                                                                                    | Minha curiosidade                                                                                              |
| `card_game_photos` on (if approved)    | Card photos (test.6 and test.7 builds)                                                                                                                                                                                                                                                                                                                                   | Card photos                                                                                                    |
