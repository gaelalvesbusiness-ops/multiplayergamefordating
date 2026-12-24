# Milestone 3 on the test project: preparation and integration tests

Carried out on 23 December 2026, with the project owner's written approval, on the **test** Supabase project only: `multifulgame-test` (`ciagvzclbkjyucjjtzco`, us-east-2). The live project (us-west-2) wasn't changed or used. Nothing was committed, pushed, deployed or published, no service was bought, and no paid AI was turned on.

**Version 1.0-test.4** was run against the same project later on 23 December, after the test accounts' passwords were changed: see [test4-test-project-verification.md](test4-test-project-verification.md). This report covers test.3.

How the migrations were applied, the backups and the switches are in [the deployment plan](test-database-deployment-plan.md#what-was-done-on-23-december-2026). This report covers what was then tested against the real project. **Later:** migrations 43 to 48 were applied on 24 December 2026, with their switches off: see [test-project-migration-2026-12-24.md](test-project-migration-2026-12-24.md). Then `seduction_cards` and `game_responses` were turned on and tested there, journeys 9 to 13: see [test-project-activation-2026-12-24.md](test-project-activation-2026-12-24.md); then, at 13:27 UTC, the photo switches were turned off and checked with journeys 14 and 11. Every result here was run and observed. Times are UTC.

## Contents

- [Summary](#summary)
- [What was real](#what-was-real)
- [Supabase Auth and Realtime on the test project](#supabase-auth-and-realtime-on-the-test-project)
- [The accounts](#the-accounts)
- [The journeys](#the-journeys)
- [Live updates or polling](#live-updates-or-polling)
- [Rate limits and request volume](#rate-limits-and-request-volume)
- [Problems found](#problems-found)
- [The Android apps](#the-android-apps)
- [What remains off, and what wasn't tested](#what-remains-off-and-what-wasnt-tested)
- [The tools](#the-tools)

## Summary

| Question                                     | Answer                                                                                                                                                                                                       |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Were the seven migrations applied?           | **Yes**, all seven, with no error, at 04:32 UTC, after a backup whose restore was checked                                                                                                                    |
| Are all 42 recorded?                         | **Yes**: 42 of 42, each one's recorded SQL identical to its file in the repository; nothing pending                                                                                                          |
| Did the 16 checks pass?                      | **Yes**, 16 of 16, right after the migrations and again at the end (with the four switches on). The security checks: all 0                                                                                   |
| Are the four switches on?                    | **Yes**: `quiz`, `truth_or_dare`, `couples_mode`, `couple_activities`                                                                                                                                        |
| Did Supabase Auth work?                      | **Yes**: a new account registered through the app and was logged in at once; four accounts logged in with email and password, in up to four browsers at once                                                 |
| Did Realtime work?                           | **Yes**: 37 live deliveries in the five journeys, **all by Realtime**, none by polling, none missed; presence too. **134 of 134** checks passed                                                              |
| Can two accounts talk to each other?         | **Yes**: matches, flirts, preset messages, invitations, quiz answers, the wheel, the couple's dashboard, cards and Tic-tac-toe moves all reached the other player without reloading, usually within a second |
| Can the client use the existing release APK? | **Yes**, as it is: it talks to the test project, and holds the same app files as the ones tested. Not tried on a phone                                                                                       |
| What is testable now?                        | Everything from before, flirting, 48-hour requests, Entre Nós, Verdade ou Desafio, Modo Casal and its challenges                                                                                             |
| What stays off?                              | View-once photos, the private camera, the restricted intimate pack, paid AI                                                                                                                                  |
| Were defects found?                          | **None in the app.** Several in the test scripts, corrected; see [Problems found](#problems-found)                                                                                                           |
| Was the live project left alone?             | **Yes**: no command was aimed at it; the guard would have refused any that named it                                                                                                                          |

## What was real

| Part                             | In these tests                                                                                                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| The database                     | **Real**: the test project's PostgreSQL 17.12, with all 42 migrations and the four ordinary switches on                                                                                          |
| The API                          | **Real**: the test project's own                                                                                                                                                                 |
| Logins (Supabase Auth)           | **Real**: the test project's Auth. A new account registered through the app; the prepared accounts logged in with email and password                                                             |
| Live updates (Supabase Realtime) | **Real**: the test project's Realtime, private channels authorised by the database's own policies. No stand-in, and polling wasn't counted as a live delivery                                    |
| Scheduled clean-ups (pg_cron)    | **Real** jobs on the project. Not waited for: an expiry was tested by moving one test request's times back (below)                                                                               |
| The app                          | **Real**: the test.3 kit's web build, the same 32 script files as in the release and debug APKs, served on this computer and opened in Chrome for 2 to 4 players at a time, driven by Playwright |
| Devices                          | **Desktop Chrome only**, at a phone's size (390 × 844). **No phone, emulator or iPhone was used**                                                                                                |
| Photos and the camera            | **Not used**: their switches stay off, and nothing was sent                                                                                                                                      |

Each browser had its own profile, and logged in like a player. Between actions the scripts waited 0.9 to 1.8 seconds, as a person would.

## Supabase Auth and Realtime on the test project

Read on 23 December 2026, and changed in no way.

| Setting                                | Value                                                                                                                                              |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth service                           | Healthy, GoTrue v2.200.0                                                                                                                           |
| Ways to log in                         | Email and password only                                                                                                                            |
| New accounts                           | Allowed                                                                                                                                            |
| Email confirmation                     | **Off**: a new account is logged in at once, and no email is sent                                                                                  |
| Leaked password protection             | **Off**. Supabase's security advisor warns about it; it's a setting in the dashboard                                                               |
| Realtime channels                      | Private: `player:<id>`, `room:<id>`, `couple:<id>`, allowed by the 5 policies on `realtime.messages` (3 from before, 2 for presence in Modo Casal) |
| What the database sends                | Broadcasts from the database itself (`realtime.send`), and presence in rooms and in Modo Casal                                                     |
| Realtime protocol seen in the browsers | Version 2.0.0 (binary broadcast frames)                                                                                                            |

## The accounts

All made up, all `@example.com`. The password of the prepared accounts is in `TEST-ACCOUNTS.md` in the test kit's folder, outside the repository; the scripts read it in memory and never printed it.

| Account      | Before 23 December                                                                                             | Used for                                                         |
| ------------ | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Ana_Teste    | Verified adult (high), saved language English; friends with Ben and Carla; matched with Carla                  | Quiz (English), Modo Casal, Friends                              |
| Ben_Test     | Verified adult (high), no saved language; friends with Ana and Carla; matched with Carla, Davi                 | Verdade ou Desafio (Spanish), Modo Casal, card game, Tic-tac-toe |
| Carla_Prueba | Verified adult (high), saved language Brazilian Portuguese; friends with Ana and Ben; matched with Ana and Ben | The other player, in Portuguese                                  |
| Davi_Basico  | Basic age check only; matched with Ben                                                                         | Registration's match, flirting, Tic-tac-toe                      |
| Eva_…        | **New**: three accounts registered through the app by journey 1 (one run stopped early)                        | Registration, Discover, matching                                 |

- **Age checks.** None was created for a real person. The prepared accounts already had theirs. Two of the new Eva accounts got a **basic** check, written by the tools as the project owner would, so they could use Discover; the third stopped before it.
- **Still on the project.** The Eva accounts weren't deleted (deleting remote data wasn't part of the approval). They are hidden from Discover, so testers don't see them. Two of them are matched with Davi_Basico, with nothing open.
- **Left as they were.** Ana and Carla still have a conversation, a card game and a Tic-tac-toe game open from 18 December, and Ben and Davi a conversation from 15 December. The journeys didn't end them: they used Ben and Carla's match for the card game instead.

## The journeys

Each journey had two independent players, each in their own browser profile, logged in to the real test project, and acting in turn as people would. Every check below was observed in the browsers or read back from the database.

| Journey | What                                                                                                         | Where                       | Result   |
| ------- | ------------------------------------------------------------------------------------------------------------ | --------------------------- | -------- |
| **A**   | Registration or login, and the profile loading                                                               | Journey 1                   | **PASS** |
| **B**   | Discover and matching                                                                                        | Journey 1                   | **PASS** |
| **C**   | Flirting, both ways                                                                                          | Journey 1                   | **PASS** |
| **D**   | 48-hour requests, and the database's own expiry                                                              | Journey 1                   | **PASS** |
| **E**   | Entre Nós: invitation, acceptance, live delivery, each at their own pace, reconnecting, the end, the history | Journey 2                   | **PASS** |
| **F**   | Verdade ou Desafio: invitation, levels, the shared wheel, turns, the end, skipping, playing again            | Journey 3                   | **PASS** |
| **G**   | Modo Casal: invitation, both accepting, the dashboard, shared activities, ending                             | Journey 4                   | **PASS** |
| **H**   | From before: Friends, the card game, Tic-tac-toe, preset messages                                            | Journeys 5 and 1            | **PASS** |
| **I**   | Languages: Portuguese with English, Portuguese with Spanish                                                  | Journeys 2 and 5; journey 3 | **PASS** |

| Script    | Players                                          | Last run | Checks       | Live deliveries     |
| --------- | ------------------------------------------------ | -------- | ------------ | ------------------- |
| Journey 1 | Eva (new) and Davi_Basico, English               | 05:00    | **30 of 30** | 9, all by Realtime  |
| Journey 2 | Ben_Test (English) and Carla_Prueba (Portuguese) | 05:39    | **23 of 23** | 5, all by Realtime  |
| Journey 3 | Ben_Test (Spanish) and Carla_Prueba (Portuguese) | 06:13    | **34 of 34** | 10, all by Realtime |
| Journey 4 | Ana_Teste and Ben_Test, English                  | 05:45    | **26 of 26** | 5, all by Realtime  |
| Journey 5 | Ana_Teste; Ben_Test, Carla_Prueba, Davi_Basico   | 05:32    | **21 of 21** | 8, all by Realtime  |

Times on screen below are from the action to the change on the other player's screen; "Realtime, 0.2 s" is when the broadcast arrived.

### Journey 1: registration, Discover, flirting, 48-hour requests, a conversation (A, B, C, D, H)

A new player (Eva, made up) and Davi_Basico, both in English. **30 of 30**; 9 live deliveries, all by Realtime.

| #   | Check                                                                           | Result                                 |
| --- | ------------------------------------------------------------------------------- | -------------------------------------- |
| A1  | A new player registers through the app and is logged in at once (Supabase Auth) | PASS                                   |
| A2  | The account and its profile exist in the database                               | PASS: confirmed, with a profile        |
| A3  | The profile is saved and loads again after a reload                             | PASS                                   |
| A4  | Davi_Basico logs in with email and password                                     | PASS                                   |
| A5  | Davi's profile loads                                                            | PASS                                   |
| A6  | Davi's app joins his private Realtime channel                                   | PASS: `player:<his id>`                |
| B1  | Eva finds Davi in Discover and likes him                                        | PASS                                   |
| B2  | Davi finds Eva in Discover                                                      | PASS                                   |
| B3  | Davi gets "It's mutual!"                                                        | PASS                                   |
| B4  | The match reaches Eva without reloading                                         | PASS: Realtime, 0.2 s; on screen 0.9 s |
| B5  | The match is in the database                                                    | PASS                                   |
| C1  | Eva's flirt request is waiting                                                  | PASS                                   |
| C2  | Davi sees the flirt request without reloading                                   | PASS: Realtime, 0.2 s; 0.8 s           |
| D1  | A flirt request waits 48 hours (database)                                       | PASS: 48 hours, pending                |
| C3  | Eva is told Davi accepted, without reloading                                    | PASS: Realtime, 0.2 s; 0.4 s           |
| C4  | Davi receives Eva's wink live                                                   | PASS: Realtime, 0.2 s; 0.8 s           |
| C5  | Eva receives Davi's compliment live (the other direction)                       | PASS: Realtime, 0.4 s; 0.8 s           |
| C6  | Nothing reaches Davi while he is offline                                        | PASS                                   |
| C7  | Davi sees the kiss after reconnecting, without reloading                        | PASS: 1.5 s after reconnecting         |
| C8  | After reloading, the wink, compliment and kiss are all still there              | PASS                                   |
| D2  | Eva sees Davi's chat request without reloading                                  | PASS: Realtime, 0.3 s; 0.9 s           |
| D3  | A chat request waits 48 hours (database)                                        | PASS: 48 hours, pending                |
| D4  | Eva is shown how long she has to answer                                         | PASS                                   |
| D5  | After 48 hours Davi sees the request expired                                    | PASS                                   |
| D6  | Eva no longer has it to accept                                                  | PASS                                   |
| H1  | Davi sees Eva's chat request without reloading                                  | PASS: Realtime, 0.5 s; 1.3 s           |
| H2  | Davi receives Eva's preset message live                                         | PASS: Realtime, 0.3 s; 0.9 s           |
| H3  | Eva receives Davi's preset reply live                                           | PASS: Realtime, 0.2 s; 0.8 s           |
| D7  | The database records the old request as expired                                 | PASS: `expired`                        |
| –   | The conversation and the flirt are ended afterwards                             | PASS: nothing left open                |

**How the 48 hours were tested.** Nobody waited two days. One test chat request's times were moved back 49 hours in the database (one logged change, on that test row only). The rest was the database's own code: the request was refused as expired, the app showed it expired to both, and the database marked it `expired` with the match's next request. Flirt and chat requests are both created with a 48-hour deadline (D1, D3).

### Journey 2: Entre Nós, the quiz (E, and I in English and Portuguese)

Ben_Test in English and Carla_Prueba in Portuguese, an existing match. **23 of 23**; 5 live deliveries, all by Realtime.

| Check                                                         | Result                                                                                   |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Carla's app is in Portuguese                                  | PASS                                                                                     |
| Ben sends the quiz invitation, from Carla's match page        | PASS                                                                                     |
| The invitation reaches Carla without reloading, in Portuguese | PASS: Realtime, 0.5 s; on screen 1.0 s                                                   |
| The quiz is in the database as an invitation                  | PASS: `invited`                                                                          |
| Carla accepts and the questions open                          | PASS                                                                                     |
| Ben's page moves on to the questions by itself                | PASS: Realtime, 0.2 s; 1.0 s                                                             |
| Carla is told live that Ben answered, in Portuguese           | PASS: Realtime; on screen 2.3 s after Ben's turn began (with his pause before answering) |
| Carla sees Ben's answer once she has answered                 | PASS                                                                                     |
| Ben receives Carla's answer live                              | PASS: Realtime; 2.6 s, the same way                                                      |
| Ben is told in English whether they agreed                    | PASS                                                                                     |
| Offline, Ben's answer is kept on the device                   | PASS                                                                                     |
| Back online, the answer is sent by itself                     | PASS: 4 of Ben's answers in the database                                                 |
| In a new browser, Carla finds the quiz in progress            | PASS                                                                                     |
| Carla resumes at question 2                                   | PASS                                                                                     |
| Carla is told Ben already answered it                         | PASS                                                                                     |
| Ben sees the result                                           | PASS                                                                                     |
| Carla sees the result, in Portuguese                          | PASS                                                                                     |
| The result counts the same answers for both                   | PASS                                                                                     |
| The database has the quiz finished, with all 10 answers       | PASS: `completed`, 10                                                                    |
| The finished quiz is in Carla's history                       | PASS                                                                                     |
| Ben invites Carla to another quiz ("Play again")              | PASS                                                                                     |
| Carla sees the new invitation without reloading               | PASS: Realtime, 0.2 s; 1.1 s                                                             |
| Ben cancels it, and no quiz is left open                      | PASS                                                                                     |

The answers' times count from just before the player's pause before answering (0.9 to 1.8 seconds), so the delivery itself took about the same as the others.

An earlier run, at 05:01 with Ana_Teste in English, passed 22 of 23: the one failure was the script's own language check, since corrected. In it, the second invitation seemed to take 11 seconds to show: the script had started its clock at the previous step, not at "Play again". Corrected and timed again here: 1.1 seconds.

### Journey 3: Verdade ou Desafio (F, and I in Spanish and Portuguese)

Ben_Test in Spanish and Carla_Prueba in Portuguese, an existing match. **34 of 34** in the last run, at 06:13; 10 live deliveries, all by Realtime.

| Check                                                                | Result                                                               |
| -------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Ben sends the invitation, in Spanish, for 6 turns                    | PASS                                                                 |
| The invitation reaches Carla without reloading, in Portuguese        | PASS: Realtime, 0.4 s; on screen 1.2 s                               |
| Carla is asked how far she wants to go                               | PASS                                                                 |
| Ben's page moves on to choosing levels by itself                     | PASS: Realtime, 0.3 s; 0.6 s                                         |
| Carla is told Ben has chosen, but not what, in Portuguese            | PASS: Realtime, 0.2 s; 0.8 s                                         |
| The lower level is played: Ben sees "Nivel: Ligero"                  | PASS                                                                 |
| Carla sees "Nível: Leve"                                             | PASS                                                                 |
| The database plays the lower level, 6 turns                          | PASS: level 1, 6 turns, `active`                                     |
| Turns 1 to 6: the other player can't spin on someone else's turn     | PASS, 6 of 6                                                         |
| Turns 1 to 6: the other player sees the wheel stop without reloading | PASS, 6 of 6: Realtime, 0.2 s; on screen 0.6 to 1.1 s                |
| Turns 1 to 6: the wheel stops on the same segment on both screens    | PASS, 6 of 6: truth, special, special, dare, special, partner's pick |
| Ben sees the end of the game                                         | PASS                                                                 |
| Carla sees the end of the game, in Portuguese                        | PASS                                                                 |
| The database has 6 turns, one each, with a skip and a "not this one" | PASS: done, skipped, declined, done, done, done                      |
| The game is finished in the database                                 | PASS: `completed`                                                    |
| Ben invites Carla to play again                                      | PASS                                                                 |
| Carla's Play tab counts the new invitation, without reloading        | PASS: from 0 to 1; Realtime, 0.2 s; 1.3 s                            |
| Carla finds the new invitation in Verdade ou Desafio, in Portuguese  | PASS                                                                 |
| Ben cancels it, and no game is left open                             | PASS                                                                 |

(Turns 1 to 6 are 18 checks; with them, 34.) Ben could choose levels 1 and 2; levels 3 and 4 were shown locked, as they are unless both players are in the 18+ area.

**Earlier runs.** The first, at 05:04, played the whole game, but its checks of where the wheel stopped failed on the script's own mistake (below). The second stopped with `request_cooldown`: Carla had declined the first run's "play again", and a declined game makes the same pair wait an hour, as designed. The third used Ana as the Spanish player, but Ana's account has English saved. The fourth, at 06:10, passed 32 of 33: after "play again", the script looked for the invitation on the finished game's page, which doesn't list invitations; the app tells the player with a count on the Play tab instead, and the invitation is in Verdade ou Desafio. The check was corrected to look where the app shows it, and passed in the fifth.

### Journey 4: Modo Casal (G)

Ana_Teste and Ben_Test, friends, both in English. **26 of 26** in the last run, at 05:45; 5 live deliveries, all by Realtime.

| Check                                                                 | Result                                     |
| --------------------------------------------------------------------- | ------------------------------------------ |
| Neither Ana nor Ben is in a couple before the journey                 | PASS                                       |
| Ana invites her friend Ben                                            | PASS                                       |
| Ben sees the invitation without reloading                             | PASS: Realtime, 0.3 s; on screen 0.8 s     |
| The invitation is in the database, from a friendship                  | PASS: `invited`, via `friend`              |
| Ben is asked to confirm before the dashboard opens                    | PASS                                       |
| Ana is told Ben accepted, without reloading                           | PASS: Realtime, 0.3 s; 1.4 s               |
| Ben waits for Ana to confirm                                          | PASS: no dashboard for him yet             |
| The dashboard opens for Ben by itself when Ana confirms               | PASS: Realtime, 0.2 s; 0.9 s after her tap |
| The dashboard opens for Ana                                           | PASS: 0.9 s after her tap                  |
| Ana sees Ben is here (Realtime presence)                              | PASS                                       |
| The couple is linked in the database                                  | PASS: `linked`, started                    |
| Both agree to the couples' challenges                                 | PASS                                       |
| Ben sees the activity Ana drew without reloading                      | PASS: Realtime, 0.2 s; 1.4 s               |
| Both see the same activity                                            | PASS: "The cosiest corner"                 |
| The session ends, with what they did                                  | PASS                                       |
| The shared history shows the challenges session                       | PASS                                       |
| "New quiz" on Ben's dashboard leads to a quiz with Ana                | PASS                                       |
| The quiz invitation is sent                                           | PASS                                       |
| Ana sees it in Entre Nós                                              | PASS (then Ben takes it back)              |
| Ben leaves Modo Casal                                                 | PASS                                       |
| Ana's dashboard closes too                                            | PASS                                       |
| Confirming again opens the dashboard                                  | PASS                                       |
| Ana undoes the link                                                   | PASS                                       |
| Ben is told it ended, without reloading                               | PASS: Realtime, 0.2 s; 1.2 s               |
| The couple is ended in the database, and neither is a member any more | PASS: `ended`, 0 memberships               |
| Nothing is left open between them                                     | PASS                                       |

**Earlier runs.** Five runs in all, between 05:16 and 05:47. The fourth and the fifth passed 26 of 26. The others stopped or failed on the scripts' own mistakes, each corrected:

- the first stopped when a second script renewed the database login the first was using;
- the second read the activity from the wrong part of the page (25 of 26);
- the third stopped at the quiz invitation with `request_cooldown`, as designed: in the second, Ben had declined that quiz, and a declined quiz makes the same pair wait an hour. The scripts now have the inviter take the invitation back instead;
- in the fourth (26 of 26), Ben's dashboard took **11.4 seconds** to open. The broadcast left 2 to 3 seconds after Ana's tap, instead of 0.2, and the script only looked at Ben's screen after Ana's own had opened. Request times weren't recorded then, so the cause of that one delay isn't known. In the fifth, with the times recorded and Ben's screen watched first: 0.2 seconds and 0.9 seconds, with requests taking 170 ms in the middle and 640 ms at most. Looked at again afterwards, on this computer: [request-optimization.md](request-optimization.md#modo-casal-and-the-114-seconds).

When a run stopped with Ana and Ben still linked, the couple was ended **through the app**, by Ana undoing the link.

### Journey 5: Friends, the card game, Tic-tac-toe (H, and I in Portuguese and English)

Ana_Teste; Ben_Test (English) and Carla_Prueba (Portuguese) for the card game; Ben and Davi_Basico for Tic-tac-toe. **21 of 21**; 8 live deliveries, all by Realtime.

| Check                                                                      | Result                                         |
| -------------------------------------------------------------------------- | ---------------------------------------------- |
| Carla's app is in Portuguese, Ben's in English                             | PASS                                           |
| Ana's friends list shows Ben_Test and Carla_Prueba                         | PASS                                           |
| Carla sees "Ben_Test quer jogar cartas com você." without reloading        | PASS: Realtime, 0.2 s; on screen 0.8 s         |
| Accepting takes Carla straight into the room                               | PASS                                           |
| Both are in the same private card room                                     | PASS, with presence: "You're both in the room" |
| The card game starts for both, each in their own language                  | PASS                                           |
| Card 1: Carla sees the card Ben drew, without reloading                    | PASS: Realtime, 0.2 s; 0.8 s                   |
| Card 2: Ben sees the card Carla drew, without reloading                    | PASS: Realtime, 0.2 s; 0.8 s                   |
| The database counts the 2 cards played                                     | PASS                                           |
| Ending the card game closes the room                                       | PASS: `closed`                                 |
| Davi sees "Ben_Test wants to play Tic-tac-toe with you." without reloading | PASS: Realtime, 0.2 s; 0.8 s                   |
| Accepting takes Davi straight into the room                                | PASS                                           |
| Both are in the same Tic-tac-toe room                                      | PASS                                           |
| Moves 1 to 4: each sees the other's move without reloading                 | PASS, 4 of 4: Realtime, 0.2 s; 0.8 s each      |
| Ben wins with three in a row                                               | PASS                                           |
| Davi is told Ben won                                                       | PASS                                           |
| The database has the finished game and its winner                          | PASS: `completed`, Ben, 5 moves                |
| Both games are ended afterwards                                            | PASS: nothing left open                        |

(The four moves are four checks; with them, 21.)

## Live updates or polling

The app has two ways to learn of a change: a **live update** (a Realtime broadcast on its private channel) and **polling** (asking again every 60 seconds while connected, or every 5 to 15 seconds while not). The scripts told them apart for every delivery:

- each browser recorded every WebSocket frame and every request to the API, with its time;
- a delivery counted as **Realtime** only if a broadcast on that player's channel, with the right event, reached the receiving browser after the action and before the screen changed;
- it would have counted as **polling** if the screen changed with no such broadcast, and as **missed** if the screen didn't change within 20 seconds.

**Result: every live delivery came by Realtime.** None came by polling, and none was missed.

| Journey (last run) | Deliveries | By Realtime | By polling | Missed |
| ------------------ | ---------- | ----------- | ---------- | ------ |
| 1                  | 9          | 9           | 0          | 0      |
| 2                  | 5          | 5           | 0          | 0      |
| 3                  | 10         | 10          | 0          | 0      |
| 4                  | 5          | 5           | 0          | 0      |
| 5                  | 8          | 8           | 0          | 0      |

How long they took, over the 37: the broadcast reached the other browser **0.18 to 1.7 seconds** after the action (0.22 in the middle), and the other screen showed it **0.4 to 2.6 seconds** after (0.85 in the middle; 35 of the 37 within 1.5 seconds). The slowest were the quiz's answers, whose times include the player's pause before answering. Presence (who is in the room, or in Modo Casal now) worked in both the rooms and the couple's dashboard.

Two delays were seen in earlier runs, and are described with their journeys: an 11-second one that was the script's own clock (journey 2), and one in Modo Casal where the broadcast left 2 to 3 seconds after the tap, once in five runs (journey 4). Polling, as the app's fallback, wasn't needed in any run; it was tested in Step 6 on the local copy ([test-report.md](test-report.md#without-live-updates)).

## Rate limits and request volume

**No request was refused for going too fast**: no `too_many_requests`, no `too_many_actions`, no HTTP 429, in any run. Every refused request was looked at; the only ones were:

- `request_cooldown`, twice: a script invited the same person again within the hour after that person had declined, which the database refuses by design (an hour for the quiz and Verdade ou Desafio, a day for Modo Casal). The scripts now have the inviter take an invitation back instead of the other declining.

The database's allowances per player, and the most the four accounts had used of them on 23 December, after every run:

| Allowance                                 | Limit per minute | Limit per day | Most used that day |
| ----------------------------------------- | ---------------- | ------------- | ------------------ |
| Browsing (lists such as the quizzes)      | 60               | 2,000         | 514 (Ben)          |
| Conversation (answers, read marks, rooms) | 120              | 5,000         | 431 (Ben)          |
| Interactions (invitations and answers)    | 20               | 300           | 49 (Ben)           |
| Messages                                  | 30               | 1,000         | 10 (Carla)         |

**The busiest minutes.** In the quiz, at the scripts' pace (a 0.9 to 1.8-second pause between actions, faster than people read and answer), Ben's app read the list of quizzes 30 times in a minute: each answer and each read mark makes both apps read the list again. That is about half the browsing allowance of 60 a minute. In Verdade ou Desafio it was **35 to 40 times** in a minute, two-thirds of it: after a player's own move, the game's page reads the list of games again itself, and again when that move's broadcast comes back to the same app. No request was refused, and people play much more slowly than six turns in about a minute and a half. But if testers ever see "too many requests" during a game, this is the first place to look; reading the list once per move would halve it. Nothing was changed: changing the app wasn't part of this phase. In Modo Casal, each app read the couple 23 to 24 times in its busiest minute.

**Afterwards (23 December, on this computer only):** the causes were found and the app changed: [request-optimization.md](request-optimization.md). Not yet measured on the test project.

## Problems found

**In the app: no defect found.** Every journey passed in full against the real project.

**In the scripts**, written for this phase: each mistake made a check fail or a run stop, was found from the screenshots and the recorded requests, and was corrected before the runs reported above.

| Script mistake                                                                                  | Where            |
| ----------------------------------------------------------------------------------------------- | ---------------- |
| Checked Portuguese by a word on the page instead of the page's language                         | Journey 2        |
| Started the clock one step early, before "Play again", so a delivery seemed to take 11 seconds  | Journeys 2 and 3 |
| Escaped the wheel's text wrongly, so the segment it landed on wasn't read                       | Journey 3        |
| Used Ana as the Spanish player, but Ana's account has English saved, which the app rightly uses | Journey 3        |
| Read the drawn activity from the wrong part of the page                                         | Journey 4        |
| A second script renewed the database login the first was using                                  | Journey 4        |
| Expected a link into the room for the player who accepts; the app takes them straight in        | Journey 5        |
| Tried to invite Ana and Carla to a card game they already have open since 18 December           | Journey 5        |
| Combined two players' pages in one wait, which Playwright doesn't allow                         | Journey 5        |

**On the project, for the owner to decide** (nothing here was changed):

- **The 18+ area (`adult_area`) is on** on the test project. It was already on before this phase: the notes from 15 December say the test project's switches were left on then, for the owner's own testing. The deployment plan counts it as sensitive, "only for a supervised session": anyone who installs a TEST app can register on the test project. Turning it off is the owner's decision.
- **Email confirmation is off**, so anyone can register with any address and is in at once. Convenient for testers; it also means the test project is open to anyone with a TEST app.
- **Leaked password protection is off** (a warning in Supabase's security advisor).
- The advisor's other notes are as designed: the players' functions run as their owner and can be called by logged-in players (each checks who is calling), and 44 tables have row-level security with no policy (nobody reads them through the API).

## The Android apps

The test.3 APKs weren't rebuilt or changed. Checked again on 23 December 2026:

| APK                                                | SHA-256 (start) | Points at                                              | The same app as the one tested                                 |
| -------------------------------------------------- | --------------- | ------------------------------------------------------ | -------------------------------------------------------------- |
| `TEST-multiplayergame-1.0-test.3-release.apk`      | `c55487ca…`     | The test project only; no keys but the publishable one | **Yes**: its 32 script files are byte for byte the ones tested |
| `TEST-multiplayergame-1.0-test.3-debug.apk`        | `a5a7d1ac…`     | The test project only                                  | **Yes**, the same 32 files                                     |
| `CAMERA-TEST-multiplayergame-1.0-test.3-debug.apk` | `006841b4…`     | The test project only                                  | No: a separate build with the photos, whose switches are off   |

So **the client can use the release APK as it is**: it talks to the test project, which now has the migrations and the switches. What wasn't tested is the APK on a phone: the Android shell, the phone's own WebView, the keyboard, going to the background and coming back.

## What remains off, and what wasn't tested

**Off on the test project, and not tested in this phase:**

- View-once photos (`view_once_photos`) and the private camera (`private_camera`): off. No photo was agreed to, sent or opened; their tables are empty.
- The couples challenges' restricted `intimate` pack: off.
- Paid AI (`ai_provider`): off. No paid service was used or bought.

**Not tested here:**

- **Any phone, emulator or iPhone.** Everything ran in desktop Chrome at a phone's size. The release APK holds the same app, but the Android shell, the phone's WebView, the keyboard, notifications and going to the background weren't tried. There is still no iOS build.
- **The 18+ area and the wheel's levels 3 and 4**, though `adult_area` is on: sensitive, and not part of this phase. Verdade ou Desafio was played at level 1.
- **Password reset and other emails**: no email service is set up, and email confirmation is off.
- **The clean-up jobs on their timer.** They exist on the project (6 of them); the expiry was tested through the database's own check when the next request came, not by waiting for a job.
- **More than two players on the same thing at once**, and long periods offline. Races between two players at the same moment were tested in Step 6 on the local copy.
- **The live project**: not used, not changed.

## The tools

Outside the repository, in `C:\Users\root\Documents\multifulgame-test-ops\`: the guard (`guard.mjs`), the backup and restore-check scripts, the read-only SQL checks (`sql\`), the journeys (`journeys\`), their screenshots and results (`results\`), and the log of every change made to the test project (`log\ops.log`). They hold no password; the database login was the Supabase tool's short-lived one, kept in memory.
