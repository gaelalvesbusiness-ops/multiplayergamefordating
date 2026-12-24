# Respostas na rodada: playing from different places

24 December 2026, from the client's feedback (tasks 1 to 5, 10 and 11 of the brief of that day). Built and checked on this computer only, with a local copy of the backend. **Not committed. The migration is on the test project since 24 December 2026, not on the live project ([the record](test-project-migration-2026-12-24.md)). Its switch, `game_responses`, is off.** The Android test package 1.0-test.7 has the app's side. Not yet tried on a phone or against the test project.

**Update, 24 December 2026:** `game_responses` is **on on the test project since 12:00:01 UTC**, with the owner's approval, and answers were verified there with the test.8 web files: journeys 10 and 11 ([the activation record](test-project-activation-2026-12-24.md)). Not tried on a phone. After the photo switches were turned off (13:27 UTC), answers were verified again: journeys 14 and 11, 11 deliveries by Realtime, none missed ([photos off](test-project-activation-2026-12-24.md#then-the-photos-turned-off)).

**Revised in the final phase (24 December 2026)** by a new migration, `20261231120000_revise_game_answers.sql`, also on no project: only **5** prompts now show both answers at the same moment (not 21), and **106** of the 110 card options take a written answer (not 93). See [The final review](#the-final-review-24-december-2026). The numbers below are those of test.7, before the review, unless marked.

## Contents

- [What the client asked](#what-the-client-asked)
- [What it does](#what-it-does)
- [How each prompt is answered](#how-each-prompt-is-answered)
- [Cartas da Sedução](#cartas-da-sedução)
- [Security and privacy](#security-and-privacy)
- [The database](#the-database)
- [Migration and activation procedure](#migration-and-activation-procedure)
- [Tests and checks](#tests-and-checks)
- [The review package for the client](#the-review-package-for-the-client)
- [The final review, 24 December 2026](#the-final-review-24-december-2026)
- [Decisions for the client](#decisions-for-the-client)
- [Files](#files)

## What the client asked

"Achei muito legal a roleta, porém diz para abrir os olhos e contar o que viu, mas não tem chat aberto aqui, não tem como contar para o outro e temos que pensar que a pessoa que vai jogar não vai estar junto no momento."

Verdade ou Desafio assumed that the two players were together, or on a call: "Joguem pessoalmente ou numa chamada: as respostas são ditas em voz alta, nunca escritas." The brief asks for a way to answer inside the game, round by round. It is **not a chat**.

## What it does

**At a distance, by default.** A game is played at a distance unless both players say they're in the same place. "Onde vocês estão?" offers "À distância" and "No mesmo lugar". One player says so, and the other confirms. A couple in Modo Casal who said they're together counts as together. Either player can go back to "À distância" at any time, and that cancels what both had said.

**The sentence.** With answers on, the new-game screen and the game say: "Joguem de onde estiverem! Enviem suas respostas diretamente aqui e acompanhem as respostas um do outro em tempo real." ("Play from wherever you are! Send your answers right here and follow each other's answers in real time." / "¡Jueguen desde donde estén! Envíen sus respuestas directamente aquí y sigan las respuestas del otro en tiempo real."). In the same place: "Vocês estão no mesmo lugar: as respostas são ditas em voz alta." **While the switch is off,** and on a database without the migration, the game is as before and keeps the old sentence, because there is then nowhere to write an answer.

**A round, at a distance** (as in the brief's example):

1. A player spins; the prompt appears on both screens.
2. Each player who answers gets a field under the prompt: "Sua resposta", "Escreva sua resposta...", several lines, a counter ("12 de 300 caracteres"), and "Enviar resposta". Over 300 characters, it says how many to cut and won't send.
3. Sending: "Enviando...", then "Resposta enviada" and, once the other player's app has it, "Entregue".
4. The other player sees the answer straight away, with the author's name and avatar ("Resposta do parceiro"). Their own answer has their avatar.
5. What's still missing is always shown: "Falta a sua resposta", "Faltam as respostas de vocês dois", or "{nome} escreve a resposta. Ela aparece aqui assim que chegar."
6. When the answers the prompt needs are in: "Vocês responderam!", or "Resposta enviada! Quando quiserem, sigam para a próxima." Either player can press "Próxima rodada".
7. "Pular desafio" and "Esse não" work as before, for either player, at any time, with no penalty.

**Answered at the same moment.** For prompts both answer "at once", the first answer stays hidden: "{nome} já respondeu. A resposta aparece assim que você enviar a sua, para ninguém copiar ninguém." Both appear together.

**Losing the connection.** Offline, the answer is kept on screen: "Verifique sua conexão. Sua resposta fica guardada e é enviada assim que você voltar." It is sent once when the connection is back. An unsent answer survives a reload, kept for that round only in the browser's session storage, and is deleted once sent.

**Sent once.** The button is disabled while sending. Each answer carries an id made on the phone, so a retry or a double tap is the same answer, and the database accepts one answer per player per round.

**History.** "Rodadas até agora" lists each round's answers under its prompt. The results screen of Cartas da Sedução lists them too.

**Small screens.** The field and the button stay above the keyboard and the tab bar. This was checked at 320×568, 360×800, 390×844, 430×932 and 768×1024 with the keyboard open, and at 1366×768.

**Not a chat.** One answer per player per round, only while the round is on screen, only when the prompt asks for one, up to 300 characters. Nothing can be sent between rounds or after the game.

**Languages.** Every label is in Portuguese, English and Spanish. **Answers are never translated**: each is shown as written, in its author's language. No translation service is used.

## How each prompt is answered

All **116** prompts were reviewed (40 Verdade, 40 Desafio, 12 Pergunta especial, 12 Surpresa, 12 Foto). Each now says how it's answered at a distance, in [`src/content/truthOrDare/responses.ts`](../../src/content/truthOrDare/responses.ts) and in the database. A test checks that the two agree.

| Type                    | Prompts | At a distance                                                                                                                                          |
| ----------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `text_response`         | 65      | The player whose turn it is writes                                                                                                                     |
| `both_players_response` | 22      | Both write; 21 of them "at the same moment", hidden until both have answered                                                                           |
| `multiple_choice`       | 4       | One of three or four answers shown, with an optional note                                                                                              |
| `confirmation`          | 1       | Done where the player is, and confirmed with nothing written (`dare.tongue_twister_faster`)                                                            |
| `photo_challenge`       | 12      | A view-once photo, as before (needs the photo switches and both players' agreement)                                                                    |
| `in_person_only`        | 12      | **Never drawn at a distance.** Only when both say they're together. If one is on screen when a player says they're apart, it's skipped with no penalty |

**Adapted for playing at a distance: 34 prompts** (20 written answers, 11 for both, 1 multiple choice, 1 confirmation and 1 photo). These prompts asked to say something out loud, act something out, show something, or tell what was seen. Each keeps its id and its original text, which is shown when the two are together. A second text, shown at a distance, asks the same thing in writing. Example, the client's own wording:

- Together: "Fechem os olhos por dez segundos, imaginem a outra pessoa sorrindo e, ao abri-los, contem o que viram."
- At a distance: "Feche os olhos por dez segundos e imagine a outra pessoa sorrindo. Depois, escreva o que imaginou e envie sua resposta."

The 12 for in person only need the other person to see a physical action, such as a dance, a face, a wink or a staring contest: `dare.hidden_small_talent`, `dare.gold_medal_victory_pose`, `dare.hobby_without_hands`, `dare.celebrity_impression_guess`, `dare.funniest_face_ten_seconds`, `dare.signature_dance_move`, `dare.slowest_charming_wink`, `dare.across_a_crowded_room_look`, `dare.eyebrow_teasing`, `dare.what_charms_you_about_their_voice`, `surprise.staring_contest_first_blink` and `surprise.mirror_game`. None of the 116 involves touching, and none needs a video call. Nothing was removed.

**Every adapted text is new and needs the client's approval.** They are in the review package, marked "texto à distância novo, a aprovar". A test checks that no text drawn at a distance asks to say something out loud.

Modo Casal's 48 couples challenges are always in person: they are drawn only for a couple together, as before.

## Cartas da Sedução

When a card's chosen option asks to answer, tell, describe or explain something, the player doing the card gets the same field: "Respostas desta carta", "Se estiverem à distância, escreva aqui o que a carta pede. A pontuação não muda." The other player sees the answer live ("{nome} pode escrever a resposta aqui." while waiting). The answers stay with the card: "Respostas da carta anterior" after the turn, and in the results.

- **93 of the 110 options** take a written answer: every question, and the dares that ask to tell or describe something ([`src/content/seductionCards/responses.ts`](../../src/content/seductionCards/responses.ts)). The 17 that don't are things done rather than told (for example a pick-up line, a compliment or a promise); see [Decisions for the client](#decisions-for-the-client).
- **Turns, points and "Feito" are unchanged.** The answer is optional, and points come only from completing the card. Skipping gives no points and no penalty, even with an answer written.
- Only the player doing the card can answer. With "Desafio em dupla", both can.
- The database refuses an answer from the wrong player (`not_your_turn`), to an option that takes none (`response_not_needed`), and a second answer for the same card.

## Security and privacy

Point by point, as in the brief:

| The brief asks                          | How                                                                                                                                                                                                                                                                                                   |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Only logged-in players of the game send | Players have **no rights on the table**. They send only through `send_truth_or_dare_response` and `send_card_game_response`, which only logged-in users can run. These check that the caller is one of the game's two players, that the switch is on, and that it's their part of the round to answer |
| Only those players see answers          | Read only through `get_truth_or_dare_turns`, `get_card_game` and `get_card_game_turns`, which return a game's answers to its two players only. A hidden answer, a reported answer or an answer at the same moment isn't sent at all, not merely hidden on screen                                      |
| A valid game and round                  | The round must be the one on screen, still being played, and its prompt or option must take an answer                                                                                                                                                                                                 |
| Length checked by the server            | `private.clean_response`: invisible and direction-changing characters removed, blank lines collapsed, at most 300 characters after that (`response_too_long`), never empty                                                                                                                            |
| Plain text, no HTML injection           | Stored as written and shown as text by React, never as HTML. A test sends `<b>negrito</b>` and gets the same characters back                                                                                                                                                                          |
| No duplicates                           | One answer per player per round, or per card (unique indexes). An id from the phone makes a retry the same answer. The button is disabled while sending                                                                                                                                               |
| Rate limits                             | 300 answers a day per player (setting `responses_per_day`). Sending and taking back count towards the game moves' limit; reading uses the `conversation` allowance; reports use the `report` limit                                                                                                    |
| Nothing after the game                  | A round that's over, or a game that has ended, takes no answer                                                                                                                                                                                                                                        |
| Blocks                                  | A block ends the game, as before, and deletes every answer between the two at once, unless one has an open report about the other                                                                                                                                                                     |
| Reports                                 | "Denunciar" on the other player's answer: an ordinary report (context `response`), with the reasons harassment, unwanted interaction, consent, inappropriate, underage, spam and other safety. The answer is then hidden from the reporter and kept for the moderators; the author isn't told         |
| Suspension                              | A suspended or banned player can neither answer nor read answers                                                                                                                                                                                                                                      |
| Account deletion                        | Every answer to or from a deleted account is deleted with it                                                                                                                                                                                                                                          |
| Withdrawal of consent                   | The author can take an answer back at any time ("Apagar"): it's hidden from both, and its text is deleted unless it's under report. Either player can still leave the game, skip or say "Esse não"                                                                                                    |
| Retention                               | Deleted 7 days after the game ends, 7 days after being taken back, and in any case 30 days after being sent, except while one of the two has an open report about the other. A daily job does this (`delete-old-game-responses`, 04:05 UTC)                                                           |
| No answers in the logs                  | Errors carry codes only. Neither the database functions nor the app write an answer's text to a log                                                                                                                                                                                                   |
| Not unlimited messaging                 | See "Not a chat" above                                                                                                                                                                                                                                                                                |
| A separate switch                       | `game_responses`, off. With it off, nothing new is shown or accepted, and games are as before. Taking an answer back and reporting one still work                                                                                                                                                     |

The details are in the migration's header and in [`tests/gameResponses.test.ts`](../../tests/gameResponses.test.ts).

## The database

One new migration, after the two of Cartas da Sedução, which it needs:

- **`supabase/migrations/20261230120000_add_game_responses.sql`**
  - The switch `game_responses` (off) and `private.game_response_settings`: 300 characters, 300 answers a day, kept 7 days.
  - How each prompt is answered: `response_type`, `responders`, `choice_count` and `reveal_together` on `public.truth_or_dare_prompts`, set for all 116. Together or apart: `player_one_in_person_at` and `player_two_in_person_at` on `public.truth_or_dare_games`. Which card options take an answer: `option_a_answer` and `option_b_answer` on `public.seduction_cards`.
  - The answers: `public.game_round_responses`. Each row has the game, its round or card, the author, the recipient, the text or choice, when it was sent and delivered, and whether it was taken back or reported. Row-level security is on, and players have no rights on it.
  - New functions: `get_truth_or_dare_mode`, `set_truth_or_dare_in_person`, `send_truth_or_dare_response`, `send_card_game_response`, `withdraw_game_response` and `report_game_response`. `get_truth_or_dare_turns` and `get_card_game_turns` are dropped and created again with each round's answers.
  - Changed functions: `draw_truth_or_dare_prompt` (prompts for in person only only when together), `resolve_truth_or_dare_turn` (the answers needed at a distance), `get_card_game` (with the answers), `report_player` and the reports' contexts (plus `response`), and `get_feature_availability` (plus `game_responses`).
  - Triggers: `remove_game_responses_on_block` and `refit_truth_or_dare_distance`. One job: `delete-old-game-responses`.
- Every function has a fixed, empty `search_path`, runs as its owner, and is closed to logged-out visitors. The lock order is the same as everywhere else. No existing migration was changed.
- **Older apps keep working on the new database:** they call the same functions and get the same columns, plus a `responses` list they ignore. **The new app keeps working on a database without the migration:** it notices once that `get_truth_or_dare_mode` doesn't exist and plays as before. Both were checked; see [Tests and checks](#tests-and-checks).

All 45 migrations apply cleanly on PostgreSQL 17, both in the tests and on the local copy of the backend. They also apply on top of a database that already has players and games (`upgrade.mjs`).

## Migration and activation procedure

**For later approval. Nothing here has been done.** It is for the project owner, or whoever applies migrations, on the **test** project first (`multifulgame-test`, us-east-2). The live project comes only after the test project, and needs separate approval for each step.

### What gets applied

The test project has 42 migrations, up to `20261228120000_harden_view_once_photos.sql`. Three are new, in this order:

1. `20261229120000_add_seduction_cards.sql`: Cartas da Sedução. Switch `seduction_cards`, off.
2. `20261229130000_add_photos_to_card_game.sql`: card-game photos, which follow `seduction_cards` and the photo switches.
3. `20261230120000_add_game_responses.sql`: these answers. Switch `game_responses`, off.

All three are needed, in that order. The third changes functions the first two create.

### Before you start

- Approval for each of: applying the migrations; turning `seduction_cards` on; turning `game_responses` on. These are three separate decisions.
- **On the test project, `view_once_photos` and `private_camera` are on** (the owner's decision of 23 December 2026). So turning `seduction_cards` on there also turns on photos in the card game. Decide that knowingly.
- The Supabase CLI logged in with the owner's account, and this folder at the version to apply. No password goes in a file or a document.

### 1. Check the remote history

```powershell
npx supabase@3 migration list --remote=<test-project-id>
```

The test project should have 42 migrations, up to `20261228120000`, with the three above only in this folder. Anything else: stop.

### 2. Back up, and check that the backup restores

As in [test-database-deployment-plan.md](test-database-deployment-plan.md#2-back-up), steps 2 and 3: a full dump into a new folder under `C:\Users\root\Documents\multifulgame-backups\` (for example `test-AAAA-MM-DD-before-43-45`), restored into a throwaway local PostgreSQL 17 with the same row counts, then the throwaway copy deleted.

### 3. Apply

```powershell
npx supabase@3 db push --remote=<test-project-id> --skip-vault --dry-run
```

This changes nothing. It must list **exactly the three migrations**, in the order above. Then:

```powershell
npx supabase@3 db push --remote=<test-project-id> --skip-vault
```

If one fails, it and those after it aren't applied, and nothing of the failed one is left behind. Keep the project as it is and send the output to the developer. Those already applied stay, with their switches off, which changes nothing for players.

### 4. Validate

```powershell
npx supabase@3 migration list --remote=<test-project-id>
npx supabase@3 db push --remote=<test-project-id> --skip-vault --dry-run
```

You should see 45 migrations in both columns, and nothing left to apply. Then run this query in the SQL editor. **It only reads.** All 13 rows should say `true`. It was tried on the local copy of the backend with all 45 migrations, set as a project just migrated (the two switches off, no answers): 13 of 13 true. The same query is in `C:\Users\root\Documents\multifulgame-local-backend\checks\responses-check.sql`.

```sql
-- Checks that the three migrations 20261229120000, 20261229130000 and 20261230120000 are in
-- place, and that their two switches are still off. Reads only; changes nothing. Every row
-- should say true.
with
  new_public_tables(name) as (values
    ('public.seduction_cards'), ('public.card_game_turns'), ('public.game_round_responses')),
  new_private_tables(name) as (values
    ('private.seduction_card_settings'), ('private.seduction_card_decks'),
    ('private.game_response_settings')),
  player_functions(name) as (values
    ('get_card_game'), ('set_card_game_ready'), ('draw_seduction_card'), ('choose_card_option'),
    ('resolve_card_turn'), ('lower_card_game_level'), ('get_card_game_turns'),
    ('set_card_game_photos'), ('send_card_game_photo'), ('open_card_game_photo'),
    ('close_card_game_photo'), ('report_card_game_photo'),
    ('get_truth_or_dare_mode'), ('set_truth_or_dare_in_person'),
    ('send_truth_or_dare_response'), ('get_truth_or_dare_turns'), ('send_card_game_response'),
    ('withdraw_game_response'), ('report_game_response'), ('resolve_truth_or_dare_turn'),
    ('report_player'), ('get_feature_availability')),
  player_function_oids as (
    select f.name, p.oid, p.prosecdef, p.proconfig
    from player_functions f
    left join pg_proc p on p.proname = f.name and p.pronamespace = 'public'::regnamespace),
  new_switches(name) as (values ('seduction_cards'), ('game_responses'))
select n, check_name, ok
from (values
  (1, 'the 2 new switches exist, and both are off',
    (select count(*) = 2 and bool_and(not s.enabled)
     from new_switches w join private.feature_switches s on s.name = w.name)),
  (2, 'the 3 new public tables exist, each with row level security on',
    (select count(*) = 3 and bool_and(coalesce(c.relrowsecurity, false))
     from new_public_tables t left join pg_class c on c.oid = to_regclass(t.name))),
  (3, 'players can''t write the new tables directly; logged-out visitors can''t read them',
    (select bool_and(not has_table_privilege('authenticated', t.name, 'insert, update, delete')
                     and not has_table_privilege('anon', t.name, 'select, insert, update, delete'))
     from new_public_tables t)),
  (4, 'players can''t read game_round_responses directly',
    (select not has_table_privilege('authenticated', 'public.game_round_responses', 'select'))),
  (5, 'the 3 new private tables exist, out of players'' reach',
    (select count(*) = 3 and bool_and(c.oid is not null)
       and bool_and(not has_table_privilege('authenticated', t.name, 'select, insert, update, delete'))
     from new_private_tables t left join pg_class c on c.oid = to_regclass(t.name))),
  (6, 'every player function exists, runs as its owner, with a fixed empty search_path',
    (select bool_and(oid is not null and prosecdef and proconfig @> array['search_path=""'])
     from player_function_oids)),
  (7, 'logged-in players can run them; logged-out visitors can''t',
    (select bool_and(has_function_privilege('authenticated', oid, 'execute')
                     and not has_function_privilege('anon', oid, 'execute'))
     from player_function_oids)),
  (8, 'all 116 prompts say how they''re answered: 65 text, 22 both, 4 choice, 1 confirmation, 12 photo, 12 in person',
    (select count(*) = 116
       and count(*) filter (where response_type = 'text_response') = 65
       and count(*) filter (where response_type = 'both_players_response') = 22
       and count(*) filter (where response_type = 'multiple_choice') = 4
       and count(*) filter (where response_type = 'confirmation') = 1
       and count(*) filter (where response_type = 'photo_challenge') = 12
       and count(*) filter (where response_type = 'in_person_only') = 12
     from public.truth_or_dare_prompts)),
  (9, 'the 60 seduction cards are there; 93 of their 110 options take a written answer',
    (select count(*) = 60
       and count(*) filter (where option_a_answer) + count(*) filter (where option_b_answer) = 93
     from public.seduction_cards)),
  (10, 'the triggers for blocks, distance and finished card turns exist',
    (select count(*) = 3 from pg_trigger
     where not tgisinternal
       and tgname in ('remove_game_responses_on_block', 'refit_truth_or_dare_distance',
                      'clear_card_turn'))),
  (11, 'the clean-up job for old answers is scheduled',
    (select count(*) = 1 from cron.job where jobname = 'delete-old-game-responses')),
  (12, 'reports can now be about an answer',
    (select pg_get_constraintdef(oid) like '%response%' from pg_constraint
     where conname = 'player_reports_context_known')),
  (13, 'no answer exists yet (nothing was sent before the switch)',
    (select count(*) = 0 from public.game_round_responses))
) as checks(n, check_name, ok)
order by n;
```

Also: run the security advisor in the dashboard (no new warning), and check that test.4 to test.6, already installed, still play Verdade ou Desafio and the classic deck.

### 5. Turn the switches on, one at a time, each with approval

```sql
-- Cartas da Sedução (and, on the test project, its photos: see "Before you start").
update private.feature_switches set enabled = true, updated_at = now() where name = 'seduction_cards';
```

```sql
-- Answers in the game, in Verdade ou Desafio and Cartas da Sedução.
update private.feature_switches set enabled = true, updated_at = now() where name = 'game_responses';
```

The apps see a switch on their next read: at the latest when a screen is opened again. To turn one off, run the same statement with `false`. With `game_responses` off, games carry on as before, answers already sent aren't shown, and taking back and reporting still work. The daily clean-up keeps running.

### 6. Test with made-up accounts

On two phones with 1.0-test.7, or two browsers, with the test accounts:

- Verdade ou Desafio at a distance: a written answer each way, both answering "at the same moment", a multiple choice, over 300 characters, offline then back, "Pular desafio", "Esse não", "No mesmo lugar" and back.
- Reporting an answer, taking one back, and a block.
- A card that takes an answer in Cartas da Sedução, with the points unchanged.

Only made-up answers. No real person's data.

### 7. Roll back, if needed

First, turn the switches off (step 5): that's enough to stop everything new. To remove the migrations themselves, follow the "To undo this" paragraph in the header of each migration, newest first, after a backup. Never delete or edit the migration files.

### 8. Back up again

As in step 2, into a folder named "after".

### The live project

The same steps, only after the test project has been tested and approved, and after the client has reviewed the adapted texts. Before real players use answers, also:

- the privacy policy and terms should mention written answers, their retention and their reports (the lawyer);
- the moderators should be ready to handle reports with the context `response`;
- the store forms should mention user-written content.

## Tests and checks

| Check                                                  | Result                                                                                                                                    |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run check` (types, lint, formatting)              | Pass                                                                                                                                      |
| `npm test`                                             | **602 of 602** (571 at test.6). New: `tests/gameResponses.test.ts` (24 tests, on PostgreSQL) and `tests/gameResponsesContent.test.ts` (7) |
| `npm run test:browser`                                 | 12 of 12                                                                                                                                  |
| Builds                                                 | Website and native, pass                                                                                                                  |
| Journey R, Verdade ou Desafio, two players, Portuguese | **80 of 80**                                                                                                                              |
| Journey S, Cartas da Sedução answers                   | **20 of 20**                                                                                                                              |
| Journeys H and E, regression                           | **54 of 54** and **40 of 40**                                                                                                             |
| The new app on 42 migrations                           | **10 of 10**, with no failed request                                                                                                      |
| The migration on a database with data                  | Applied, with no error                                                                                                                    |
| Checklist query                                        | 13 of 13 true                                                                                                                             |
| Flirt fix                                              | 61 of 61; the code as it was, 10 of 21 ([flirt-fix.md](flirt-fix.md))                                                                     |
| 1.0-test.7                                             | Built, signed and inspected: test project only, no secrets                                                                                |

What the journeys check, on the local copy of the backend with two browsers at once (`C:\Users\root\Documents\multifulgame-local-backend`):

- **Journey R:** a written answer arriving in about a second and marked delivered; an emoji counted as one character; a double tap sending once; either player moving on; hidden until both have answered; 301 characters refused by the screen and by the database; a report hiding the answer from the reporter; taking an answer back; skipping; multiple choice; offline, then sent once; a draft surviving a reload; in person and back; the history; at most 2 reads in 15 quiet seconds; six screen sizes with no overflow, and the keyboard covering neither the field nor the button.
- **Journey S:** a card answer from the player doing the card only; points unchanged (1–0); `not_your_turn` and `response_not_needed`; skipping with an answer written giving no points; "Desafio em dupla" with both answering (2–1); the results.

The local backend's database is now created in UTF-8. It was in the Windows character set before, which couldn't store an emoji. This is a fix to the local test tool only.

Screenshots, in Portuguese, in [`screenshots/remote-answers/`](screenshots/remote-answers/): `tod-*` for Verdade ou Desafio (01 to 16, and the sizes, with and without the keyboard) and `cards-*` for Cartas da Sedução.

## The review package for the client

Tasks 8 and 9: everything that can come up on the wheel, for the client to decide on. It is in **`C:\Users\root\Documents\multifulgame-revisao-roleta\`**, in Brazilian Portuguese. Nothing has been sent.

- `REVISAO-COMPLETA-ROLETA.pdf`: 34 A4 pages. Cover, contents, how to use it, the wheel and its 7 segments, how a game goes, the 4 levels, every item by category and level with boxes to tick (Aprovado, Alterar, Remover, Substituir, Revisar depois) and room for notes, the couples challenges, the illustrations and icons, the totals, and a page for general notes. Page numbers on every page.
- `PERGUNTAS-E-DESAFIOS.xlsx`: one row per item, **164 rows**, columns A to K (Código, Categoria, Nível de intensidade, Pergunta ou desafio, Tipo de resposta, Disponível à distância?, Imagem associada, Status atual, Decisão do cliente, Sugestão de alteração, Observações). The header is frozen and has filters. Column I has a drop-down list. There are "Totais" and "Legenda" sheets.
- `IMAGENS-ROLETA/`, 33 files:
  - `icones-dos-segmentos/`: the 8 icons the wheel uses (7 segments and the game's emblem), each in PNG and SVG. They are the only artwork the wheel has; **no prompt has its own illustration**, and none was made up.
  - `roleta/`: 4 captures of the wheel, on a phone and a computer.
  - `capturas-de-tela/`: 13 screenshots of playing at a distance, made with made-up players and answers.
- `LEIA-ME.txt`: what's in the folder, and the totals. UTF-8.

Totals: 116 prompts (Verdade 40, Desafio 40, Pergunta especial 12, Surpresa 12, Foto 12; by level 32, 32, 26 and 26) and 48 couples challenges (Essenciais 36, Íntimo 12, off and left out of the store apps), so **164 items**. Of these, 34 have a new text for a distance.

The texts are read from the app's files by the generator (`C:\Users\root\Documents\multifulgame-revisao-roleta-tools\generate.mjs`); nothing was retyped. `verify-package.mjs` checks the folder against the app's files, item by item, and passes 17 of 17 checks: every code with its current text in the spreadsheet and the PDF; every text for a distance; the images; the page numbers; the read-me's totals and encoding. To make the package again after the client's changes, run `node generate.mjs`, then `node verify-package.mjs`, in that folder.

## The final review, 24 December 2026

Two corrections from the final brief, in the app (`src/content/truthOrDare/responses.ts`, `src/content/seductionCards/responses.ts`) and in a new migration (`supabase/migrations/20261231120000_revise_game_answers.sql`). Content only: no table, function or right changes. The 1.0-test.8 APKs have it.

### Answers at the same moment: 5 prompts, not 21

Hiding the first answer until the second arrives now applies only to activities made to be answered at the same moment. Every other prompt that both players answer shows each answer as soon as it's sent, like the quiz.

| Prompt                                       | How it's answered       | Why at the same moment                    |
| -------------------------------------------- | ----------------------- | ----------------------------------------- |
| `special.guess_the_other_persons_habit`      | Both write              | A guess, compared once both have answered |
| `surprise.countdown_favourite_time_of_day`   | Both write              | Said "on three"                           |
| `surprise.rock_paper_scissors_best_of_three` | Both choose (3 options) | Rock, paper, scissors                     |
| `surprise.three_things_in_common_race`       | Both write              | A race                                    |
| `surprise.one_word_for_the_mood`             | Both write              | Said "on three"                           |

The 16 others, among them `special.what_you_have_in_common`, `surprise.compliment_duel`, `surprise.soundtrack`, `surprise.breathe`, `surprise.nicknames` and `surprise.eyes_closed`, show each answer as it arrives. The compliment duel's text for a distance no longer says the answers appear together: "Duelo de elogios: cada um escreve três elogios rápidos para a outra pessoa, e quem receber responde à altura."

An answer already sent and still hidden, in a round on screen when the migration is applied, is shown at once if its prompt is no longer one of the five.

### The 17 card options that had no answer field: 13 now have one

Of the 110 options, 93 took a written answer in test.7: every question, and the challenges that say "conte", "descreva", "diga" and the like. The other 17 are below. 13 are done with words (a letter, a chat-up line, a compliment, an invitation, a promise, a plan), so at a distance they're now written. The answer is optional, and points still come from completing the card. The 4 left are done, not said.

| #   | Card and option                    | Text (pt-BR)                                                                                   | Text (en)                                                                              | Written answer now                                                                |
| --- | ---------------------------------- | ---------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 1   | `romance.love_letter:a`            | Comece em voz alta uma carta de amor imaginária para o seu par, com duas frases.               | Start an imaginary love letter to your partner, out loud, in two sentences.            | Yes: done with words (written at a distance)                                      |
| 2   | `flirt.pickup_line:b`              | Use a sua melhor cantada no seu par, com toda a confiança.                                     | Try your best pick-up line on your partner, with total confidence.                     | Yes: done with words (written at a distance)                                      |
| 3   | `flirt.wink:a`                     | Pisque para o seu par do jeito mais charmoso que conseguir.                                    | Wink at your partner as charmingly as you can.                                         | No: done, not said. A confirmation ("Feito"); the card offers an optional photo   |
| 4   | `flirt.wink:b`                     | Faça o seu par rir em 30 segundos, só com charme.                                              | Make your partner laugh within 30 seconds, using only charm.                           | Yes: done with words (written at a distance)                                      |
| 5   | `flirt.unforgettable_compliment:b` | Elogie o seu par de um jeito que ninguém nunca fez.                                            | Compliment your partner in a way nobody ever has.                                      | Yes: done with words (written at a distance)                                      |
| 6   | `flirt.dance_floor:b`              | Mostre ao seu par o seu passo de dança mais sedutor.                                           | Show your partner your most seductive dance move.                                      | No: done, not said. A confirmation ("Feito"); the card offers an optional photo   |
| 7   | `flirt.hold_the_gaze:a`            | Encare o seu par por 20 segundos sem rir.                                                      | Hold your partner’s gaze for 20 seconds without laughing.                              | No: works best in person. At a distance, the player can choose option B (written) |
| 8   | `flirt.first_move:b`               | Tome a iniciativa agora: convide o seu par para um encontro imaginário, com todos os detalhes. | Make the first move now: ask your partner out on an imaginary date, with every detail. | Yes: done with words (written at a distance)                                      |
| 9   | `provocative.unshared_wish:a`      | Faça um elogio inesperado ao seu par.                                                          | Pay your partner an unexpected compliment.                                             | Yes: done with words (written at a distance)                                      |
| 10  | `provocative.seduction_style:b`    | Seduza o seu par só com palavras, por 30 segundos.                                             | Seduce your partner with words alone, for 30 seconds.                                  | Yes: done with words (written at a distance)                                      |
| 11  | `provocative.double_meaning:a`     | Provoque o seu par com uma frase de duplo sentido, sem perder a elegância.                     | Tease your partner with a double entendre, without losing your class.                  | Yes: done with words (written at a distance)                                      |
| 12  | `couples.how_we_met:b`             | Reencene com o seu par, em um minuto, a primeira conversa de vocês.                            | Act out your first conversation with your partner, in one minute.                      | Yes: done with words (written at a distance)                                      |
| 13  | `couples.thank_you:a`              | Agradeça ao seu par por algo pequeno que ele fez e que você nunca comentou.                    | Thank your partner for something small they did that you never mentioned.              | Yes: done with words (written at a distance)                                      |
| 14  | `couples.mirror_habit:a`           | Imite, com carinho, um hábito do seu par que você acha irresistível.                           | Lovingly imitate one of your partner’s habits that you find irresistible.              | No: done, not said. A confirmation ("Feito"); option B is a question (written)    |
| 15  | `couples.promises:a`               | Faça ao seu par uma promessa divertida para a próxima semana.                                  | Make your partner a playful promise for next week.                                     | Yes: done with words (written at a distance)                                      |
| 16  | `couples.promises:b`               | Combine com o seu par um pequeno ritual só de vocês, e marquem quando começa.                  | Agree on a little ritual of your own with your partner, and set when it starts.        | Yes: done with words (written at a distance)                                      |
| 17  | `couples.date_night:a`             | Planeje agora, com o seu par, o próximo encontro de vocês: lugar, roupa e música.              | Plan your next date with your partner right now: place, outfit and music.              | Yes: done with words (written at a distance)                                      |

So **106 of 110** options take a written answer. A test checks that the app and the database agree on every option (`tests/gameResponsesContent.test.ts`, `tests/gameResponses.test.ts`). The client can still change any of these in `REVISAO-CARTAS-DA-SEDUCAO.xlsx`.

## Decisions for the client

- **The 34 texts for a distance:** approve, change or replace them, in the spreadsheet.
- **The 116 prompts and 48 challenges:** the same, with the decision list.
- **The 12 for in person only:** keep them for when the two are together, or replace them with something that works at a distance.
- **The 4 card options still without a field** (final review): a wink and a dance move (each card offers an optional photo), holding a gaze, imitating a habit. Keep them as confirmations, or give them a field too? See [the table](#the-17-card-options-that-had-no-answer-field-13-now-have-one).
- **The new flirt texts:** see [flirt-fix.md](flirt-fix.md).

## Files

- **New:**
  - `supabase/migrations/20261230120000_add_game_responses.sql`.
  - `src/content/truthOrDare/responses.ts` and `src/content/seductionCards/responses.ts`.
  - `src/services/gameResponses.ts`, `src/hooks/useTruthOrDareMode.ts`.
  - `src/components/responses/` (`ResponseComposer.tsx`, `ResponseList.tsx`, `useMe.ts`, `index.ts`).
  - `src/components/truthOrDare/` (`TurnAnswers.tsx`, `PlaceChoice.tsx`).
  - `src/components/seductionCards/CardAnswers.tsx`.
  - `src/i18n/locales/*/responses.ts`.
  - `tests/gameResponses.test.ts`, `tests/gameResponsesContent.test.ts`.
  - For the flirt fix: `src/components/interactions/FlirtPanel.tsx`, `src/hooks/useFitToScreen.ts`.
  - This document, [flirt-fix.md](flirt-fix.md), and the screenshots in `screenshots/remote-answers/` and `screenshots/flirt/`.
- **Changed:**
  - `src/pages/TruthOrDareGamePage.tsx`, `src/pages/NewTruthOrDarePage.tsx`, `src/components/truthOrDare/TurnResult.tsx` and `TurnHistory.tsx`.
  - `src/components/seductionCards/SeductionTable.tsx` and `SeductionResults.tsx`.
  - `src/services/truthOrDare.ts`, `src/services/cardGame.ts`, `src/services/features.ts`, `src/services/safety.ts`, `src/types/database.ts`.
  - For the flirt fix: `src/pages/TalkPage.tsx`, `src/components/interactions/TalkHistory.tsx`, `src/lib/messageCatalog.ts` (the panel's order).
  - The texts, in each locale's `index.ts`, `interactions.ts`, `messages.ts` and `failures.ts`.
- **Outside the repository:**
  - The local backend: `backend.mjs` (UTF-8), `journeys/journey-r.mjs`, `journey-s.mjs`, `older-database-r.mjs`, `wheel-screenshot.mjs` and `journey-e.mjs`, `checks/responses-check.sql` and `checks/run-responses-check.mjs`.
  - The review package and its tools.
  - The kit `C:\Users\root\Documents\multifulgame-test-build-1.0-test.7\`.
