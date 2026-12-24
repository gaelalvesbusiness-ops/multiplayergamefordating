# Minha curiosidade: questions players write for Entre Nós

24 December 2026, the principal requirement of the final development phase. Built and checked on this computer only: in the code, the database tests (PGlite) and the local backend (a real PostgreSQL 17, two browsers). **Not committed. Not on either Supabase project.** The migration is `supabase/migrations/20261231140000_add_personalized_quiz_questions.sql`, and its switch, `personalized_quiz_questions`, is **off**. Both players need **1.0-test.8 or later** once the switch is on (see [Compatibility](#compatibility)).

**Update, 24 December 2026:** the migration is on the test project, the switch still off there. The local checks of that day and the exact procedure to turn it on, for approval: [personalized-questions-activation-procedure.md](personalized-questions-activation-procedure.md).

## Contents

- [What the player sees](#what-the-player-sees)
- [The rules](#the-rules)
- [How a question reaches a quiz](#how-a-question-reaches-a-quiz)
- [Answering](#answering)
- [Safety](#safety)
- [Compatibility](#compatibility)
- [Files](#files)
- [How it was checked](#how-it-was-checked)
- [Decisions made, for the client to confirm](#decisions-made-for-the-client-to-confirm)

## What the player sees

**In Entre Nós** (`/quiz`), a card "Minha curiosidade", with the client's text:

> Tem alguma curiosidade que gostaria de perguntar sem precisar perguntar diretamente? Crie uma pergunta personalizada e ela poderá aparecer misturada às demais perguntas do próximo quiz, sem identificar quem a criou.

It opens **Minha curiosidade** (`/quiz/questions`):

- **The allowance:** "Você ainda pode criar 2 perguntas hoje." / "…1 pergunta hoje.", or, at the limit, "Você atingiu o limite de perguntas de hoje." with "Você poderá criar outras a partir de {data}." (midnight in São Paulo, in the player's own format).
- **The warning about wording**, always next to the button: "A pergunta não mostra quem a criou, mas o jeito de escrever pode deixar claro que foi você."
- **Criar uma pergunta:**
  - "Para quem?": the players this player can play Entre Nós with now: matches, friends, someone in the same room, a couple in Modo Casal.
  - "Sua pergunta", with a live counter, "{n} de 250 caracteres". It counts characters as a person does: an emoji is one.
  - "Opções de resposta": 3 to start, "Adicionar uma quarta opção" up to 4, "Tirar a última opção" back to 3. Each option takes up to 80 characters.
  - "Ver como vai aparecer": the question as a quiz card will show it.
  - "Salvar pergunta" and "Cancelar".
- **Esperando o próximo quiz:** the questions not yet asked, each with "Para {nome}", when it would be deleted, "Mudar" and "Apagar". Apagar asks first and says "Apagar não devolve a pergunta ao limite de hoje.".
- **Já perguntadas:** the date each was asked. They can't be changed.
- **The preference:** "Quero perguntas criadas por jogadores nos meus quizzes", on by default. Off, none come up in this player's quizzes, and they can't write one.
- **The general notice**, at the bottom, and on the Minha curiosidade card in Entre Nós: "Os quizzes podem incluir perguntas criadas pelos jogadores. Elas aparecem como as outras, sem mostrar quem as escreveu, mas isso não garante anonimato."

The same texts are in English and Spanish ([`src/i18n/locales/*/quiz.ts`](../../src/i18n/locales/pt-BR/quiz.ts) and `failures.ts`). The three messages of the brief:

| Message           | pt-BR                                        | en                                         | es                                        |
| ----------------- | -------------------------------------------- | ------------------------------------------ | ----------------------------------------- |
| What's left today | Você ainda pode criar {n} pergunta(s) hoje.  | You can still write {n} question(s) today. | Todavía puedes crear {n} pregunta(s) hoy. |
| The limit         | Você atingiu o limite de perguntas de hoje.  | You’ve reached today’s limit of questions. | Llegaste al límite de preguntas de hoy.   |
| When it resets    | Você poderá criar outras a partir de {data}. | You can write more from {date}.            | Podrás crear otras a partir del {fecha}.  |

## The rules

All enforced by the database, whatever the app does:

- **Two a day per player**, for every partner together (`per_day` in `private.quiz_question_settings`).
- **The day is São Paulo's**: it starts at midnight in `America/Sao_Paulo`, wherever the player is.
- **Safe when two arrive at once.** The count is taken in a single statement (`insert … on conflict … do update … where written < per_day returning`), so two writes at the same moment can't both take the last one. On the local backend, five at the same moment gave exactly two saved and three "limit" refusals.
- **Deleting doesn't give it back.** The day's count is of questions written, not of those kept.
- **A question is plain text**: at most 250 characters, cleaned as answers are (spaces trimmed, control characters removed). It has 3 or 4 options of up to 80 characters, all different.
- **For one partner**, someone the author can play Entre Nós with at the moment of writing.
- **At most 10 waiting for the same partner** (`queued_per_partner`), so a player can't fill someone's quizzes.
- **Changed or deleted only by the author, only while waiting.** Once asked, it's part of a quiz and stays as it was.
- **Kept 30 days while waiting** (`queue_days`), then deleted by a daily job (`delete-old-quiz-questions`, 03:55 UTC). An asked question goes with its quiz, when quizzes are cleaned up.

## How a question reaches a quiz

When one player invites the other to a quiz, `invite_to_quiz` draws the quiz's questions as before. Then, if the switch is on:

- **At most one written question per quiz**, waiting for this pair, by either of them. It takes the place of one of the drawn questions, at a **random position**. The quiz keeps its number of questions (5), and **both players get the same questions in the same order.**
- **The rest wait** for the next quizzes, in order. If both players have questions waiting, the one whose last question was asked longest ago goes first, so they take turns. Then the oldest goes first.
- **Taken once.** The question is locked while it's taken (`for update skip locked`), and marked as asked in that quiz. Two invitations at the same moment give one quiz, and the question is in only one.
- **Given back** if the invitation is declined, cancelled or runs out, or if the quiz ends before either player reached the question. If one of them answered it, it was asked.
- **Never between unrelated players.** Only the pair it was written for, and only while they can still play together.
- **Not when there's a reason not to:** neither player may have said they don't want written questions, and neither may have an open report about the other.
- **Not distinguishable.** Its card, its heading ("Pergunta 3 de 5" and the quiz's category) and its look are those of every question. Its id is random (`custom.q<32 hex>`). The quiz, its answers, its history and the live updates (always empty) say nothing about who wrote it.

## Answering

- **The same mechanism as every question**: each chooses an option, the other sees it at once, and the result compares them.
- **Its own language.** It's shown exactly as written, in its author's language, to both players. The app never translates it. A Portuguese question appears in Portuguese in an English app, and no external translation service is involved.
- **Pular pergunta**: with the switch on, a player can skip any question, written or not, with no penalty. A skipped question isn't counted as "the same answer" in the result, in Modo Casal's history or in its insights.
- **Denunciar pergunta**: any question can be reported, with the same reply ("Denúncia enviada. Obrigado por avisar.") whoever wrote it, so a report says nothing about the author either.

## Safety

| Need                           | How                                                                                                                                                                                                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Players can't touch the tables | `public.quiz_custom_questions` has row-level security and no rights for players. Only the functions read or write it, and they check who is asking, the partner, the quiz and the switch. The private tables (allowance, preferences, catalogue reports) are out of players' reach                       |
| The text reaches only the two  | `get_quiz_custom_questions(session_id)` returns a quiz's written questions only to its two players, only once the quiz was accepted                                                                                                                                                                      |
| Reports                        | A written question reported makes an ordinary report about its author (`player_reports`, context `quiz_question`), kept with the question for moderators while open. A catalogue question reported is kept for the content review. Reporting your own question changes nothing, and says so the same way |
| Blocks                         | A block deletes the questions waiting between the two, unless one has an open report about the other (kept as evidence). It also ends their quizzes, as before                                                                                                                                           |
| Withdrawing consent            | The preference off: nothing more comes up, nothing can be written. Questions already asked stay readable in their quiz                                                                                                                                                                                   |
| Spam                           | 2 a day, 10 waiting per partner, 1 per quiz                                                                                                                                                                                                                                                              |
| Suspended players              | Can't write, change or read written questions. They can still delete theirs, say no, and report                                                                                                                                                                                                          |
| Deleted accounts               | The questions they wrote, and those written for them, are deleted with them                                                                                                                                                                                                                              |
| Retention                      | 30 days waiting; asked ones go with their quiz                                                                                                                                                                                                                                                           |
| Logs                           | The app logs no question text and no answer                                                                                                                                                                                                                                                              |
| Off by default                 | `personalized_quiz_questions` is off after the migration. Off: nothing written, nothing asked, nothing skipped. The page isn't offered                                                                                                                                                                   |

**Moderators** (the service role) can see who wrote a question. Players can't.

**What "não garante anonimato" means.** In a quiz between two people, a player who sees a question they didn't write and that doesn't look like the others may guess the other wrote it. The app never says so, but it can't stop a guess. That's why the wording warning and the general notice are there.

## Compatibility

- **An app from before 1.0-test.8**, with the switch on, doesn't know written questions. If a quiz picks one, that app can't show or answer it. **Turn the switch on only once both players, every tester, have 1.0-test.8.** This is in the [deployment plan](final-test-deployment-plan.md#9-turning-on-the-ordinary-features).
- **1.0-test.8 on a database without the migration** (the test project until 24 December 2026, 11:04 UTC; it now has the migration, with the switch off: [the record](test-project-migration-2026-12-24.md)): the card and the page don't appear, and quizzes work as before. Checked on the local backend at 42 migrations, the test project's state (see [test-report.md](test-report.md#final-phase-24-december-2026)).

## Files

**Database:** `supabase/migrations/20261231140000_add_personalized_quiz_questions.sql` (new). It needs add_quiz, add_couples_mode, add_game_responses and add_card_game_photos_switch. It replaces `invite_to_quiz`, `submit_quiz_answer`, `report_player`, `get_couple_history`, `get_couple_insights` and `get_feature_availability`, from copies of their latest versions plus the marked changes. Its header has the rollback.

**App:**

| File                                                                       | Change                                                                   |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| [`src/services/quizQuestions.ts`](../../src/services/quizQuestions.ts)     | New: the eight calls                                                     |
| [`src/pages/QuizQuestionsPage.tsx`](../../src/pages/QuizQuestionsPage.tsx) | New: Minha curiosidade                                                   |
| `src/pages/QuizPage.tsx`                                                   | The card, when the switch is on                                          |
| `src/pages/QuizSessionPage.tsx`, `src/hooks/useQuizSession.ts`             | Load a quiz's written questions; skip and report                         |
| `src/components/quiz/QuizQuestionCard.tsx`, `QuizResults.tsx`              | "Pular pergunta", "Denunciar pergunta", skipped answers                  |
| `src/content/quiz/index.ts`                                                | `isWrittenQuestion`, `writtenQuestion` (the same text in every language) |
| `src/components/safety/ReportForm.tsx`, `src/services/safety.ts`           | The report's context `quiz_question` and its heading                     |
| `src/services/features.ts`                                                 | `personalizedQuizQuestions`                                              |
| `src/routes/*`                                                             | `/quiz/questions`                                                        |
| `src/types/database.ts`                                                    | The eight functions' types                                               |
| `src/i18n/locales/{pt-BR,en,es}/quiz.ts`, `failures.ts`                    | The texts                                                                |

## How it was checked

- **Database tests** ([`tests/personalizedQuizQuestions.test.ts`](../../tests/personalizedQuizQuestions.test.ts), 22, on PGlite). They cover:
  - the switch;
  - the text and options rules;
  - partners only;
  - 2 a day, deletes not giving it back, the São Paulo day, the single-statement count;
  - 10 per partner;
  - the author's rights;
  - one per quiz, in place of a drawn question, the same for both;
  - taking turns;
  - never to anyone else;
  - given back after a decline, cancel or timeout, or an early end;
  - the preference;
  - skipping;
  - reports;
  - blocks;
  - no rights on the tables;
  - suspension;
  - retention;
  - deleted accounts.

  Plus checks added to `access`, `experiences`, `restrictions` and `couples` (skipped and written questions aren't in the insights).

- **Journey Q** on the local backend (`journeys/journey-q.mjs`), two players in two browsers, the production build, PostgreSQL 17 with all 48 migrations: **46 of 46**. It covers:
  - the card and the page;
  - the counter, the preview and the 250 limit;
  - 2 a day, change, delete without giving it back;
  - the question in Ana and Bruno's quiz, at the same place, as she wrote it (Portuguese, in Bruno's English app);
  - nothing showing the author;
  - skip, and report (an ordinary report about the author, for moderators);
  - the result;
  - **five writes at the same moment: exactly 2 through, 3 refused**;
  - **two invitations at the same moment: one quiz, the question in one only**.

  Requests over the whole journey: Ana 104, Bruno 85. Screenshots in `results\journey-q\`, and in [screenshots/final-phase/](screenshots/final-phase/).

### Checked again for designated testers (24 December 2026, later)

Every item the brief listed, with migration 49 and grants, on this computer. "Unit" is `personalizedQuizQuestions.test.ts` (22) or `designatedTesters.test.ts` (11); journeys ran with test.8's own files and test.9's.

| Item                         | Evidence                                                                                                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Creating a question          | Journey Q (the page, the preview, saving); unit                                                                                                                                                                          |
| 3 or 4 options               | Unit (the option rules); journey Q (a fourth option added); Q2 (three)                                                                                                                                                   |
| 250 characters               | Unit; journey Q (the counter and the limit)                                                                                                                                                                              |
| 2 a day                      | Unit; journey Q (five at the same moment: exactly 2 through)                                                                                                                                                             |
| The São Paulo day            | Unit (the day starts at midnight in `America/Sao_Paulo`)                                                                                                                                                                 |
| Choosing the partner         | Unit (partners only); Q2 (a player not connected can't write one)                                                                                                                                                        |
| Random insertion             | Unit (in place of a drawn question, the same for both); Q2 (5,000 draws: each of the 5 places about a fifth)                                                                                                             |
| At most one per quiz         | Unit; journey Q (two invitations at the same moment: one quiz, the question in one only)                                                                                                                                 |
| The queue                    | Unit (10 waiting per partner; taken in turn; given back after a decline, cancel, timeout or early end)                                                                                                                   |
| Editing and deleting         | Unit (the author's rights); journey Q (change, delete without giving the day's allowance back); Q2 (others can't)                                                                                                        |
| Automatic delivery           | Journey Q (each sees the other's answer at once); Q3 (after a lost connection)                                                                                                                                           |
| The author hidden            | Journey Q (nothing on the card); Q2 (nothing in any reply or live message to the partner)                                                                                                                                |
| Report and skip              | Journey Q (skip; report, an ordinary report for moderators); journey T (skip only between two testers)                                                                                                                   |
| Offline recovery             | **Journey Q3, new: 13 of 13 with test.8 and with test.9.** The answer waits on the phone, nothing reaches the database, it goes by itself once when the connection is back, and the partner sees it; `quizQueue.test.ts` |
| Portuguese, English, Spanish | `i18n.test.ts` (every key in the three); the language journey, 31 of 31 screens, Minha curiosidade's included; journey Q (a question shown as written, never translated)                                                 |
| Older apps never get one     | Unit: a grant needs the confirmed version (8 or more); a question is asked only when both players qualify                                                                                                                |
| No promise of anonymity      | The notice and this document say it can be guessed in a quiz for two                                                                                                                                                     |

## Decisions made, for the client to confirm

1. **"Partner" means anyone the player can play Entre Nós with**: a match, a friend, someone in the same room, a couple. The brief says "matches and couples"; friends and rooms are included because the quiz already allows them. To restrict it, change `private.quiz_connection` for questions only.
2. **The author answers their own question too**, like every question in the quiz: a quiz is the same for both. This is also what keeps it from standing out.
3. **On by default for receiving**, with a clear switch to turn it off. The client may prefer off by default.
4. **Skipping is allowed for every question** once the switch is on, not just written ones: otherwise "Pular" would mark a question as written.
5. **The general notice** appears on Minha curiosidade and on its card in Entre Nós, not on each quiz screen (so a quiz with a written question looks like any other). Its wording is a proposal.
