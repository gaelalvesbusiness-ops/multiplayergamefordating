# Minha curiosidade: verification and activation procedure

24 December 2026, Phase 5 of the activation brief; updated the same day after the photo switches were turned off. `personalized_quiz_questions` **stays off** on the test project (read at 13:36 UTC: off, last changed 11:04:15 UTC by migration 48; 10 switches on). This page has the local verification done today and the exact procedure for turning it on, **for the next approval**. Nothing here has been run on either Supabase project.

## In short

**When:** once every tester (the client and anyone else) has confirmed that test.8 is installed on every phone they test with, and the owner approves.

**No new APK.** test.8 already has everything Minha curiosidade needs: the web files inside the signed release APK contain all eight of its functions (`create_quiz_question`, `update_quiz_question`, `delete_quiz_question`, `get_my_quiz_questions`, `get_quiz_question_status`, `set_quiz_question_preference`, `get_quiz_custom_questions`, `report_quiz_question`), its page (`/quiz/questions`), its texts and the check of its switch (checked at 13:35 UTC on 24 December). The database part has been on the test project since 11:04 UTC. Turning it on is one switch: the app shows the feature at its next page load.

**Steps:**

1. Every tester confirms test.8 (Configurações > Apps > TEST · Multiplayergame for dating: 1.0-test.8).
2. The owner approves, naming the test project and `personalized_quiz_questions`.
3. Read the state; run `sql/PREPARED-enable-personalized-quiz-questions.sql` through the guard; read it again ([the procedure](#the-procedure)). The SQL changes this one switch and checks that no other switch changed.
4. Test with two made-up accounts ([the checks](#verification-on-the-test-project)): creating a question, choosing the partner, the daily limit, random insertion, hidden authorship, automatic delivery of answers, editing and deleting unused questions, reporting and skipping.
5. If something fails because of the feature, run `sql/PREPARED-disable-personalized-quiz-questions.sql` ([turning it back off](#turning-it-back-off)).

Both SQL files were tried on a local copy of the 48 migrations (PGlite) on 24 December: on, refused a second time, off, no other switch touched.

What the feature is: [personalized-quiz-questions.md](personalized-quiz-questions.md).

**Update, 24 December 2026, later the same day: a second route, for designated compatible testers only.** With migration 49 ([designated testers](designated-testers.md), on this computer only), Minha curiosidade can be turned on for chosen accounts instead of every account:

- each grant records the app version the tester confirmed on every phone (8 or more), and the database refuses one without it;
- a written question is asked, and a question can be skipped, only when **both** players of the quiz are testers;
- a tester can still write a question for a partner who isn't one: it waits, and is never asked of them.

The steps: apply migration 49 (its own approval), then `sql/PREPARED-designated-testers-on.sql` with `personalized_quiz_questions` in its list, then the checks below with two tester accounts. To end it: `sql/PREPARED-designated-testers-off.sql`.

- **Verified on this computer with test.8's own web files:** journey Q 46 of 46 between two testers, journey T 31 of 31 between a tester and a player who isn't one.
- **The one difference test.8 shows:** in a quiz between a tester and a player who isn't one, the tester is offered "Pular pergunta". The database refuses it, and test.8 says "Algo nesse pedido não estava certo…" without keeping or resending the skip. test.9 asks first and doesn't offer it. **For testing with test.8, testers play Entre Nós with each other.**

**Update, 25 December 2026: a narrower script for this feature alone.** Migration 49 and the other designated grants (photos, camera and card photos for three accounts) went onto the test project at 21:11 UTC on 24 December, with Minha curiosidade granted to nobody. `PREPARED-designated-testers-on.sql` would set new end times on every grant in its list. So the ops folder now has two scripts for this feature only, neither run on any project: `sql/PREPARED-grant-minha-curiosidade-testers.sql` and `sql/PREPARED-revoke-minha-curiosidade-testers.sql`.

- **The grant script refuses** if any of these is true: a placeholder is still unfilled; the end time is missing, in the past or more than 72 hours ahead; an account isn't a test account; Davi_Basico or tutra is in the list; a version is missing or below 8; the switch is on for everyone; Entre Nós is off.
- **The grant script checks afterwards** that only this feature was granted, that every other grant's end time and revocation are unchanged, and that no switch changed.
- **The revoke script** revokes only this feature.
- **Tested** on a local copy of the database with made-up accounts: 14 of 14 checks.
- **The client's steps,** in Portuguese, are in [local-completion/MINHA-CURIOSIDADE-GUIDE.md](local-completion/MINHA-CURIOSIDADE-GUIDE.md).

The route below, the switch for every account, is unchanged.

## Contents

- [In short](#in-short)
- [Verified locally](#verified-locally)
- [What is not verified yet](#what-is-not-verified-yet)
- [Preconditions](#preconditions)
- [The procedure](#the-procedure)
- [Verification on the test project](#verification-on-the-test-project)
- [Turning it back off](#turning-it-back-off)
- [What not to do](#what-not-to-do)

## Verified locally

On this computer only: the database tests (PGlite) and the local backend (PostgreSQL 17 with all 48 migrations, every switch on except `ai_provider`, two or more browsers with the production build). **Not on the test project, not on a phone.**

| Requirement                             | Result                                                                                                                                                                                                                                                                                      | Where                                                     |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Two a day per player                    | The third is refused with "Você atingiu o limite de perguntas de hoje."; deleting doesn't give one back. **Five writes at the same moment: exactly 2 saved, 3 refused**                                                                                                                     | Tests; journey Q                                          |
| The day resets at midnight in São Paulo | The count is per `America/Sao_Paulo` day, whatever the player's zone; the reset time shown is that midnight in the player's format                                                                                                                                                          | Test "the day starts at midnight in São Paulo"; journey Q |
| 3 or 4 options                          | 3 to start, a fourth added and removed; 2 or 5 refused; options all different, at most 80 characters                                                                                                                                                                                        | Tests; journey Q; journey Q2                              |
| 250 characters                          | The counter counts an emoji as one; 251 refused on screen and by the database                                                                                                                                                                                                               | Tests; journey Q                                          |
| Random insertion                        | It replaces one of the five drawn questions; the quiz keeps 5. **Over 5,000 draws of the same rule: places 1 to 5 came up 986, 1,043, 937, 1,034 and 1,000 times**                                                                                                                          | Test; journey Q2 (E)                                      |
| At most one per quiz                    | With several waiting, one per quiz; the others wait, the two players taking turns. **Two invitations at the same moment: one quiz, the question in it once**                                                                                                                                | Tests; journey Q                                          |
| No author shown                         | The card, heading and look are those of every question; the id is random (`custom.q` + 32 hex)                                                                                                                                                                                              | Journey Q; journey Q2 (B)                                 |
| No author through the API or Realtime   | The partner's answers from `get_my_quizzes` (803 characters), `get_quiz_custom_questions` (only the question's id, text and options), `get_quiz_answers` and `get_quiz_question_status` carry no author id or name; the 2 Realtime messages the partner got were "something changed", empty | Journey Q2 (B)                                            |
| Changing and deleting before it's used  | Only the author, only while waiting; the partner and an outsider get `quiz_question_not_found`; once asked it can't change                                                                                                                                                                  | Tests; journey Q; journey Q2 (A)                          |
| Skip and report                         | Any question can be skipped, no penalty, not counted as "the same answer"; any can be reported, with the same reply; a written one makes an ordinary report about its author for moderators                                                                                                 | Tests; journey Q                                          |
| Consent                                 | "Quero perguntas criadas por jogadores nos meus quizzes" off: none comes up for that player and they can't write one                                                                                                                                                                        | Test                                                      |
| Partner isolation                       | Only for a player the author can play Entre Nós with; an unconnected player can't write to them (`quiz_partner_not_found`) or read the pair's questions (`quiz_not_found`); no player, and no visitor, can read the table                                                                   | Tests; journey Q2 (A, B, C)                               |
| No repeats                              | Marked as asked in its quiz; the next quiz between the same two doesn't ask it again                                                                                                                                                                                                        | Tests; journey Q2 (D)                                     |

Runs today: **journey Q 46 of 46** (12:51 UTC), **journey Q2 27 of 27** (12:52 UTC), and the node tests `personalizedQuizQuestions` (22), `viewOncePhotos` (18), `seductionCardPhotos` (10) and `gameResponses` (25), **75 of 75**. The journeys are in `C:\Users\root\Documents\multifulgame-local-backend\journeys\` and their results in `results\journey-q\` and `results\journey-q2\` there.

**A limit of the design, for the client:** in a quiz between two players, the one who didn't write a question can work out that the other did. The app never says so; the warning on wording and the general notice ("isso não garante anonimato") are there because of it.

## What is not verified yet

- On the test project, with real Supabase Realtime.
- On a phone.
- With the client's answers to the five decisions in [personalized-quiz-questions.md](personalized-quiz-questions.md#decisions-made-for-the-client-to-confirm).

## Preconditions

All of them, before the switch:

1. **The owner's explicit approval** of this step, naming the test project and `personalized_quiz_questions`.
2. **Every tester on 1.0-test.8.** An older app can't show or answer a written question once one is in a quiz. The client and anyone else testing must have installed test.8 (or later) on every phone.
3. **The client's answers to the five decisions**, or the owner's decision to test with the current defaults. A different answer may need a change and a new build first.
4. **No one else changing the test project** during the procedure.
5. **The state as recorded** (below). Stop if anything differs.

## The procedure

From `C:\Users\root\Documents\multifulgame-test-ops`, one command at a time (never two database scripts at once):

1. **Check the target:** `node guard.mjs verify` must report `ciagvzclbkjyucjjtzco`, "multifulgame-test", ACTIVE_HEALTHY.
2. **Read the state before:** `node guard.mjs ro -f sql/personalized-questions-state.sql`. Expected, as read at 13:36 UTC on 24 December:
   - `switch.enabled` false; `switches_on` 10 (as read at 13:36 UTC; it changes if other switches are approved meanwhile: the SQL checks the set, not the number);
   - `settings`: `per_day` 2, `day_zone` America/Sao_Paulo, `max_length` 250, `option_max_length` 80, `queued_per_partner` 10, `queue_days` 30;
   - `questions` 0 queued, 0 used; `allowance_rows` 0; `preferences_off` 0; reports 0;
   - `cleanup_job` "55 3 \* \* \*", active;
   - `open_quizzes` 1 (Ben and Carla's, since 23 December). If it's different, find out why before going on.
3. **Turn it on:** `node guard.mjs write -f sql/PREPARED-enable-personalized-quiz-questions.sql enable-personalized-quiz-questions`. The script refuses to run if any account isn't `@example.com`, if `quiz` is off, or if the switch is already on. It changes one row, then checks that the switches on are exactly those before plus this one, and that `card_game_photos` and `ai_provider` are still off.
4. **Read the state after**, the same query: `switch.enabled` true with the new time, `switches_on` one more than before, the rest unchanged.
5. **Write down** the time from the operations log.

## Verification on the test project

With the made-up accounts only, on the test.8 release web files (served from `web-test8-release-apk` on port 4182) and, if approved, on two phones. A journey script for this does not exist yet: it would be adapted from the local journeys Q and Q2 and written at the time of the approval.

**Pairs:** Ana_Teste and Ben_Test (friends; Ana's app in Portuguese, Ben's in English) for the questions; Carla_Prueba as the outsider for Ana and Ben's quiz. Not Ben and Carla: their quiz from 23 December is still open and stays as it is.

| #   | What                        | Check                                                                                                                                                      | Expected                                                                                                            |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| 1   | The feature is there        | Entre Nós shows the "Minha curiosidade" card and its notice; the page opens                                                                                | In Portuguese (Ana) and English (Ben)                                                                               |
| 2   | Creating a question         | Ana writes a question for Ben with 3 options, using the counter and "Ver como vai aparecer"                                                                | Saved; listed under "Esperando o próximo quiz", "Para Ben_Test"                                                     |
| 3   | Choosing the partner        | "Para quem?" lists only players Ana can play Entre Nós with (Ben, Carla); she chose Ben. Then a quiz between Ana and Carla                                 | The question is **not** in Ana and Carla's quiz: it's only for Ben                                                  |
| 4   | The daily limit             | Ana writes a second (4 options, an emoji in the text), then tries a third                                                                                  | "Você ainda pode criar 1 pergunta hoje.", then the limit, with the reset at São Paulo's midnight; the third refused |
| 5   | Editing and deleting unused | Ana changes the first, deletes the second. Ben, and Carla, try to change or delete it through the API                                                      | Allowed for Ana, the count stays at the limit; the others get `quiz_question_not_found`                             |
| 6   | Random insertion            | Ana invites Ben to a quiz; Ben accepts                                                                                                                     | 5 questions; the written one in one of them, at the same place on both screens, in Portuguese on Ben's English app  |
| 7   | Hidden authorship           | Ben's answers from `get_my_quizzes`, `get_quiz_custom_questions`, `get_quiz_answers`, `get_quiz_question_status`, and every Realtime message on his socket | No author id, no name; Realtime messages empty. The card looks like every other                                     |
| 8   | Automatic delivery          | Each answers the written question in their own time                                                                                                        | Each answer reaches the other's screen live, by Realtime, without reloading                                         |
| 9   | Isolation                   | Carla calls `get_quiz_custom_questions` for Ana and Ben's quiz; anyone reads `quiz_custom_questions`                                                       | `quiz_not_found`; permission denied                                                                                 |
| 10  | Reporting and skipping      | Ben skips one question and reports the written one                                                                                                         | No penalty; "Denúncia enviada. Obrigado por avisar."; an open report about Ana, context `quiz_question`             |
| 11  | No repeats                  | The next quiz between them                                                                                                                                 | The asked question doesn't come again                                                                               |
| 12  | Consent                     | Ben turns off "Quero perguntas criadas por jogadores…"; Ana tries to write for him                                                                         | No new written question in their quizzes; Ben can't write one                                                       |
| 13  | Load                        | The counts (read-only): requests, HTTP 429, duplicates                                                                                                     | No 429, one row per action                                                                                          |
| 14  | Nothing else changed        | A normal quiz between Ana and Carla, a card game, Verdade ou Desafio                                                                                       | As before                                                                                                           |

**Clean up after:** Ben turns the preference back on through the app; the test report (step 9) is left open and marked as a test, as with the other journey reports. Nothing is deleted.

**The São Paulo reset** can't be waited for in a run. It's checked by the database test and by reading `private.quiz_question_allowance` (the day stored is São Paulo's date: before 03:00 UTC it's still the previous day there).

## Turning it back off

If any check fails because of the feature (not the script):

1. `node guard.mjs write -f sql/PREPARED-disable-personalized-quiz-questions.sql disable-personalized-quiz-questions`: it turns off this switch only and checks that no other switch changed.
2. Read the state again: off, the other switches as before.
3. Nothing is deleted: written questions stay, unused, and quizzes work as before. Any quiz already holding a written question still shows it to its two players (the text was already theirs).
4. Write down the cause in the record.

## What not to do

- Don't turn it on with any tester still on an app older than test.8.
- Don't turn on any other switch at the same time (`card_game_photos` stays off).
- Don't use real accounts or real people's questions. Don't export or log question text, options or answers.
- Don't translate written questions: they're shown as written.
- Don't renew age checks or change passwords for this; Minha curiosidade doesn't need the 18+ area.
