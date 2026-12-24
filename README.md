# Multiplayergame for dating

A mobile-first web app for two friends to play cards, wherever they are. It also comes as an Android app and an iOS app, made from the same code.

Players create an account, choose a username and avatar, and send a friend a private link. The link opens a room for the two of them, where they take turns drawing questions and challenges from a shared deck.

Verified adults will also be able to find new players to match with, once age verification exists: [Discovery and matching](#discovery-and-matching). Until then it's switched off.

The app is in Brazilian Portuguese, English and Spanish, cards included. It starts in the device's language, and players can choose another. These guides are in English, for developers. [docs/milestone-2/step-2](docs/milestone-2/step-2/internationalization-implementation.md) explains the languages.

**Where it's up to:** Milestone 2 is complete, Steps 1 to 7. Everything was tested on one computer, and Steps 6 and 7 were validated on a separate test project in Supabase. The live project has everything up to Step 5, with every new feature switched off. Nothing has been deployed, no app has been published, and nobody has registered with a real email yet. Start with [the final validation](docs/milestone-2/final-validation/final-implementation-overview.md), then [what's left to do](docs/milestone-2/final-validation/production-readiness.md).

Milestone 3's six steps are built and tested locally: 1, a more mature look, flirting and 48-hour requests; 2, Entre Nós, a quiz for two; 3, Verdade ou Desafio, a wheel game for two; 4, Modo Casal, a private mode for couples, with a couples challenges framework; 5, view-once photos, with the app's private camera; and 6, the final verification and the Android test package 1.0-test.3. None of it is committed. On 23 December 2026, with approval, its seven migrations were applied to the **test** project only, and its four ordinary switches turned on there (photos and the camera were turned on later that day, at the owner's request); the live project has none of it. Start with [the requirements and what remains](docs/milestone-3/remaining-requirements.md), then [the test report](docs/milestone-3/test-report.md), [what was done on the test project](docs/milestone-3/test-database-deployment-plan.md#what-was-done-on-23-december-2026) and [the tests there](docs/milestone-3/test-project-report.md). After that, on this computer only: fewer repeated database reads, the Android test package 1.0-test.4, and the folders for the client: [the client delivery preparation](docs/milestone-3/client-delivery-preparation.md). Then, with approval, on the test project: the test accounts' new passwords, and test.4 run against the real backend ([the verification](docs/milestone-3/test4-test-project-verification.md)). After the owner's first test on a phone, two fixes went into the Android test package 1.0-test.5: pasting an invitation link, and the language change under a page translator ([the findings](docs/milestone-3/first-device-test-findings.md)). Last, on this computer only: [Cartas da Sedução](docs/milestone-3/card-game.md), a second deck for the card game, with view-once photos on some of its cards, and the Android test package 1.0-test.6, whose standard TEST app has the camera built in. Its two migrations are on the test project since 24 December 2026, its switch is off, and it hasn't been tried on a phone. Then [answers in the game](docs/milestone-3/remote-answers.md) and the [flirting fix](docs/milestone-3/flirt-fix.md) (1.0-test.7). Finally, the final development phase of 24 December 2026, on this computer only: [Minha curiosidade](docs/milestone-3/personalized-quiz-questions.md), questions players write for Entre Nós; the final review of the answers; a switch of its own for card photos; review spreadsheets for the client; [the plan for the test project](docs/milestone-3/final-test-deployment-plan.md); the Android test package 1.0-test.8; and [the final audit](docs/milestone-3/final-milestone-audit.md). Three new migrations, on the test project since 24 December 2026 with the other three ([the record](docs/milestone-3/test-project-migration-2026-12-24.md)), all switches off at first. Later that day, with approval, `seduction_cards` and `game_responses` were turned on there and tested with the test.8 web files ([the activation record](docs/milestone-3/test-project-activation-2026-12-24.md)); Minha curiosidade and card photos stay off.

| Guide                                                                                  | What's in it                                                                                 |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| [Deployment](docs/deployment.md)                                                       | Going live: Supabase settings, email, hosting and rollback                                   |
| [Architecture](docs/architecture.md)                                                   | How the pieces fit together, and why                                                         |
| [Database](docs/database.md)                                                           | Tables, rules, and how long things are kept                                                  |
| [Security](docs/security.md)                                                           | What protects players, and what's left to switch on                                          |
| [Test report](docs/test-report.md)                                                     | What has been tested, and what hasn't                                                        |
| [Native apps](docs/native-apps.md)                                                     | The Android and iOS apps: building, installing and links                                     |
| [App stores](docs/app-stores.md)                                                       | What the App Store and Google Play would need                                                |
| [Final validation](docs/milestone-2/final-validation/final-implementation-overview.md) | Milestone 2 as a whole: what was built, tested and still needed                              |
| [Milestone 3](docs/milestone-3/implementation-status.md)                               | Each step of Milestone 3: what was built and tested, and what's left                         |
| [Verdade ou Desafio](docs/milestone-3/truth-or-dare.md)                                | The truth-or-dare game: its rules, levels, wheel, security and every prompt                  |
| [Modo Casal](docs/milestone-3/couples-mode.md)                                         | The private couples mode and its challenges: flows, security, stores and every activity      |
| [View-once photos](docs/milestone-3/view-once-photos.md)                               | Photos seen once, and the private camera: consent, deletion, security and the law            |
| [Cartas da Sedução](docs/milestone-3/card-game.md)                                     | The card game's second deck: rules, points, the 60 cards, sync, photos and switches          |
| [Answers in the game](docs/milestone-3/remote-answers.md)                              | Playing from different places: answers round by round, security, and switching it on         |
| [Flirting fix](docs/milestone-3/flirt-fix.md)                                          | Why the flirts couldn't be reached on a phone, and the new panel                             |
| [Minha curiosidade](docs/milestone-3/personalized-quiz-questions.md)                   | Questions players write for Entre Nós: rules, safety, compatibility and tests                |
| [Final test project plan](docs/milestone-3/final-test-deployment-plan.md)              | The six migrations on the test project, step by step: parts 5 to 8 and 13 done on 24 Dec     |
| [Test project, 24 December](docs/milestone-3/test-project-migration-2026-12-24.md)     | The record of migrations 43 to 48 on the test project: backups, checks, switches, age checks |
| [Test project, activation](docs/milestone-3/test-project-activation-2026-12-24.md)     | Two switches turned on, and journeys against the test project with the test.8 web files      |
| [Final milestone audit](docs/milestone-3/final-milestone-audit.md)                     | Every requirement, its status and evidence, and direct answers to the brief's questions      |
| [Milestone 3 requirements](docs/milestone-3/remaining-requirements.md)                 | The client's 13 requirements: the status of each, and what remains                           |
| [Milestone 3 test report](docs/milestone-3/test-report.md)                             | Step 6's verification: tests, journeys, screens, security, builds and APKs                   |
| [Milestone 3 database changes](docs/milestone-3/database-changes.md)                   | The seven migrations, their switches, and what they build on                                 |
| [Test project plan](docs/milestone-3/test-database-deployment-plan.md)                 | Applying Milestone 3 to the test project, step by step: carried out on 23 December 2026      |
| [Test project report](docs/milestone-3/test-project-report.md)                         | The tests on the real test project after that: two players at once, logins, live updates     |
| [Guia de testes (pt-BR)](docs/milestone-3/client-testing-guide-pt-BR.md)               | For the client: installing and testing the test.8 Android apps                               |
| [Client delivery preparation](docs/milestone-3/client-delivery-preparation.md)         | The source backup, the test accounts, 1.0-test.4 and the folders for the client              |
| [test.4 on the test project](docs/milestone-3/test4-test-project-verification.md)      | Passwords changed, age checks renewed, test.4 run against the real backend                   |
| [Fewer repeated reads](docs/milestone-3/request-optimization.md)                       | Why the lists were read again and again, the fix, and the measurements before and after      |
| [Test account passwords](docs/milestone-3/test-account-passwords.md)                   | Which accounts the client uses, and how to change their passwords                            |
| [First device test](docs/milestone-3/first-device-test-findings.md)                    | The owner's first test of test.4 on a phone, the two fixes, and test.5                       |
| [Avatar style preview](docs/avatars/avatar-preview.md)                                 | The development-only page where the client chooses the avatar style, and its screenshots     |
| [Future avatar system](docs/avatars/future-avatar-system.md)                           | The plan for the avatar creator, 3D, purchases and multiplayer: not built                    |

## What it's built with

- **The app:** React 19, TypeScript, React Router 8 and Tailwind CSS 4, built with Vite 8
- **Accounts, data and live updates:** Supabase, which runs Postgres 17
- **Tests:** Node's own test runner, with PGlite for a database in memory

## Requirements

- Node.js 22.22 or newer. The Android and iOS apps need Node.js 24 or newer.
- npm, which comes with Node.js
- For the apps: Java 21 and the Android SDK, or a Mac with Xcode. Without a Mac, the iOS app can be built in the cloud. See [the native apps guide](docs/native-apps.md).

## Run it locally

```sh
npm install
npm run dev
```

Then open http://localhost:5173.

To try it on a phone on the same Wi-Fi network, run `npm run dev -- --host` and open the Network address it prints.

## Connect Supabase

Accounts are kept in Supabase, so the app shows a setup message until it's connected to a project:

1. Copy `.env.example` to `.env.local`.
2. In the Supabase dashboard, open your project and click **Connect**.
3. Copy the project URL and the **publishable** key into `.env.local`.
4. If the project is new, [apply the migrations](#database-changes).
5. In the dashboard, under **Authentication > URL Configuration**, set the Site URL to `http://localhost:5173` and add the redirect URL `http://localhost:5173/**`. Without this, the links in emails lead to the wrong place.
6. Restart the dev server.

| Variable                        | What it is                                  |
| ------------------------------- | ------------------------------------------- |
| `VITE_SUPABASE_URL`             | The project's address                       |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | The key that the app identifies itself with |

Every variable that starts with `VITE_` is visible to anyone who opens the app, so never put a database password, secret key or `service_role` key in these files. The app won't build if it finds a Supabase secret key in one. Git ignores `.env.local`.

## Accounts

Supabase Auth stores the accounts and passwords. The app never keeps a password itself.

- **Email:** Supabase's built-in email only reaches members of your Supabase team, and only two messages an hour. After that, nobody can register. Before inviting players, [set up SMTP](docs/deployment.md#3-set-up-email).
- **Passwords:** the form asks for at least 8 characters with a lowercase letter, an uppercase letter and a number. Supabase accepts weaker ones unless you set the same rules under **Authentication > Sign In / Providers > Email**.
- **Age:** players declare their date of birth and confirm they're 18 or over. This is self-declared age screening, not identity verification. The database checks the date of birth and then discards it (see `screen_age_at_sign_up.sql`). The same check refuses accounts added by hand in the dashboard, because they have no date of birth.
- **Deleting:** players can delete their own account from the Profile screen, by entering their password. [Everything in it goes too](docs/database.md#deleting-an-account).

To make a screen private, put its route under `RequireLogin` in `src/routes/router.tsx`. To find out who is logged in, call `useAuth()`.

## Profiles

Every account has one row in the `profiles` table, created automatically at sign-up. Players can read and change only their own row, and only its username and avatar.

- **Usernames** follow the rules in `src/lib/validation.ts`. The database enforces the same rules, and it alone knows whether a name is taken, so the app finds out when the player saves.
- **Avatars** are the SVG files in `src/assets/avatars`. A player's choice is saved by its id, such as `amber`, so don't rename one that's in use.

To add an avatar, put a square SVG in `src/assets/avatars`, list it in `src/lib/avatars.ts`, and allow its id in a new migration that replaces the `profiles_avatar_id_known` check.

## Invitations and rooms

A player with a finished profile can invite a friend with a private link. When the friend accepts, a private room opens for the two of them, where they can see each other's username and avatar.

- **Links** look like `/invite#<secret>`. Each works once and lasts 24 hours. The database keeps only a SHA-256 hash of the secret, so a lost link can't be recovered. The secret comes after the `#` because browsers don't send that part to the server, which keeps it out of logs. `src/lib/invitationLink.ts` holds it in session storage until the tab closes.
- **Changes** to invitations and rooms only happen through database functions, such as `accept_invitation`. Players can read their own rows and nothing else. To add a new action, write another function in a new migration, as `create_invitations_and_rooms.sql` does.
- **Live updates** use two kinds of private Supabase Realtime channel: `player:<id>` says that something has changed, and `room:<id>` shows who is in a room and says when its game has changed. If Realtime can't connect, the app checks every 5 seconds instead.
- **Limit:** each player can make 20 invitations in 24 hours.

To read a player's invitations and rooms in a component, call `useGames()`. To make a screen need a finished profile, put its route under `RequireProfile`.

**Friends.** When someone accepts a player's invitation, the two become friends, for both of them. The Friends screen lists them, the one they played with last first, with "Open room" while they share an open room and "Invite again" otherwise, which makes a new private link. Each friend can be removed, blocked or reported from there. It comes from the migration `add_friends`, on the test project only so far: see [docs/friends.md](docs/friends.md). Against a database without it, the screen shows "Coming soon" as before. Call `useFriends()` to read the list.

## The card game

Two players in a room take turns drawing from a shared deck of questions and challenges. The game starts when both are ready, and ends when one of them finishes it or every card has been played. They can play as many times as they like.

Each game is a row in `game_sessions`, with one of these statuses:

| Status      | What it means                                            |
| ----------- | -------------------------------------------------------- |
| `waiting`   | The players are getting ready                            |
| `active`    | They're taking turns                                     |
| `completed` | One of them finished the game, or they played every card |
| `abandoned` | They restarted partway through, or the room closed       |

- **The rules** are in the database, in functions such as `draw_card`. Each one checks whose turn it is, and locks the room so that two requests at once can't both work. The app only shows the result.
- **Staying in step:** the database is the only copy of the game. When it changes, both players are told, and their apps read it again. `useCardGame()` does this.
- **Cards** are rows in `game_cards`. To add some, insert them in a new migration, as `add_cards.sql` does. To retire one, set `is_active` to false. Never change or reuse an id.
- **Limit:** each player can make 120 moves a minute and 2,000 a day. Getting ready, drawing, completing, finishing, restarting and editing a profile all count.
- **Cartas da Sedução**, a second deck, is chosen while getting ready, behind its own switch, `seduction_cards` (off by default; on on the test project since 24 December 2026). Every card has two options, A or B, worth +1, +2 or +3, and the database keeps the turns and the score. The room reads either deck through `get_card_game`. See [Cartas da Sedução](docs/milestone-3/card-game.md).

## Discovery and matching

Built in Milestone 2, Step 3, and **switched off**. Nobody can use it until a trusted service verifies players' ages. [docs/milestone-2/step-3](docs/milestone-2/step-3/implementation-overview.md) explains it, and what has to happen before it's switched on.

- **Discover** shows other players' cards, one at a time. Players like or skip each one by button, by dragging, or with the arrow keys. Only players who choose to appear, and say which languages they talk in, are shown.
- **Matches** happen when two players like each other. The database makes exactly one, and tells both apps.
- **Blocking and reporting** are on each card and match. Moderators handle reports in the SQL editor, as [the moderator workflow](docs/milestone-2/step-3/security-and-privacy.md#the-moderator-workflow) describes.
- **The rules** are all in the database, in functions such as `like_player`. Players can't read anyone else's profile, likes, matches or blocks: cards and matches come only from those functions.
- **Suspensions and bans** are recorded by a moderator. They close the player's rooms at once, and keep them out of discovery, invitations and games until they end.
- **The switch** is a row in `private.feature_switches`. Only the project's owner can change it.

To read a player's discovery status and matches in a component, call `useDiscovery()`.

## Tic-tac-toe and the AI companion

Built in Milestone 2, Step 5. Its migrations were applied to the live project on 15 December 2026, and everything that needs them is switched off. [docs/milestone-2/step-5](docs/milestone-2/step-5/implementation-overview.md) explains it.

- **Against the computer:** on the Play screen, for every player, easy, medium or hard. It runs on the device and needs no switch. The rules and the computer's moves are in `src/lib/ticTacToe.ts`.
- **With a match:** a fourth kind of interaction. The database is the referee, in functions such as `play_tic_tac_toe`, and `useTicTacToeGame()` keeps the app in step. Switch: `tic_tac_toe`.
- **Rubi, the AI companion:** offered when there's nobody to meet. Its replies come from the `ai-companion` server function in `supabase/functions`, which alone holds the AI provider's key; the app never does. Switches: `ai_companion` and `ai_provider`. `supabase/functions/.env.example` names its settings; with `AI_PROVIDER` unset or `none`, nothing is sent anywhere.

## The 18+ area and themed experiences

Built in Milestone 2, Step 6. **Its migrations, with Step 7's, are on the test project only**. There, on 23 December 2026, the area was found switched on, and was left as it was: turning it off is the owner's decision. On the live project they wait for your approval, and the area starts switched off. [docs/milestone-2/step-6](docs/milestone-2/step-6/implementation-overview.md) explains it, and what has to happen before it's switched on: real age verification at a high level of assurance, a lawyer's answers, the client's approval of the themes and wording, and each store's review.

- **Entering:** `/area`, linked from Matches once the area is on. It needs a recent, strong age check recorded by the trusted service, never by the player, and agreement to the area's guidelines. `useArea()` reads where a player stands.
- **Themes** are rows in `experience_themes`, none of them explicit. Each sets a look, its predefined messages and its games. [Themed experiences](docs/milestone-2/step-6/themed-experiences.md#adding-changing-or-retiring-a-theme) says how to add, change or retire one.
- **Experiences** are a kind of interaction, `experience`, between two matches. Each needs a yes from both players to that theme, and either can leave at any time, without a reason. `useExperiences()` lists a player's experiences, and `src/services/experiences.ts` calls the database.
- **Preferences** are off until a player chooses. A match sees only the themes the two have in common.
- **The area's page** starts with "How it works", three steps, and lists "Matches you can invite": the player's 10 newest matches that share a theme with them, each with those themes and **Invite**, which opens the match's page at its "Themed experience" card.
- **Safety:** reporting and blocking in every experience, with two more reasons, and a pause from the area for anyone a match reports as seeming under 18.
- **The switch:** `adult_area`, in `private.feature_switches`. Switching it off ends every experience at once.

## Step 7: the last fixes

Built in Milestone 2, Step 7, with four migrations, on the test project only. [docs/milestone-2/step-7](docs/milestone-2/step-7/implementation-overview.md) explains them.

- **An age check that runs out** closes the player's experiences for both players. The database refuses sending at once. It closes the experience at once when a check changes, within a minute when one runs out (the job `close-lapsed-experiences`), and before any read.
- **Deleting an account while it's in use** on another device always completes. The other device's requests stop with `account_deleted`, and it logs out and says why (`src/services/accountGone.ts`).
- **A match's game history**, `get_match_game_history`, shown on the match's page.

## Entre Nós, the quiz for two

Built in Milestone 3, Step 2, with one migration, `add_quiz`, on the test project since 23 December 2026 and not on live. **Switched off** by default (`quiz`, in `private.feature_switches`); on only on the test project. [Milestone 3's status](docs/milestone-3/implementation-status.md#step-2) explains it.

- **Who plays:** two players with a match, two friends, or two players in the same room from an invitation link. The database decides, and refuses anyone else.
- **How:** one invites the other, choosing a category or a mix and 5 or 10 questions. Once the invitation is accepted, each answers in their own time, one question per screen, and sees the other's answer next to theirs as soon as both have answered. Then comes the result, the history, and **Jogar de novo**. Pages: `/quiz`, `/quiz/new` and `/quiz/:sessionId`, also linked from Play, Friends, a match and a room.
- **Content:** 100 questions in ten categories and 36 insights, in all three languages, in `src/content/quiz`. The database has only their ids, so players in different languages can play together. [quiz-content.md](docs/milestone-3/quiz-content.md) lists them all and explains how to change them.
- **Answers arrive at once:** each one is saved, then both players' private channels hear about it (the `quiz` event). `QuizProvider` (`useQuiz()`) keeps the list of quizzes up to date, and `useQuizSession()` keeps one quiz's answers.
- **Offline:** an answer is kept on the device first (`src/lib/quizQueue.ts`) and sent when the connection returns. An answer sent twice is kept once.

## Verdade ou Desafio, the wheel game for two

Built in Milestone 3, Step 3, with one migration, `add_truth_or_dare`, on the test project since 23 December 2026 and not on live. **Switched off** by default (`truth_or_dare`, in `private.feature_switches`); on only on the test project. [truth-or-dare.md](docs/milestone-3/truth-or-dare.md) explains it all.

- **Who plays:** the same pairs as Entre Nós (a match, friends, or the same room from an invitation link). The database decides, and refuses anyone else.
- **How:** one invites the other, for 6, 10 or 20 turns. Once accepted, each chooses a level privately (Leve, Divertido, Provocante, Íntimo), and the game plays at the lower. They take turns spinning the wheel. The turn's player says when it's done; either can skip, decline or leave, with no penalty. Pages: `/truth-or-dare`, `/truth-or-dare/new` and `/truth-or-dare/:gameId`, also linked from Play, Friends, a match and a room.
- **The server decides:** `spin_truth_or_dare` picks the segment, where the wheel stops in it, and the prompt, and both players' wheels turn to that place (`src/components/truthOrDare/SpinningWheel.tsx`). A second spin of the same turn returns the same result.
- **Levels:** either player lowers the level at once; going up needs both. Levels 3 and 4 need both players to be able to enter the 18+ area.
- **Content:** 104 prompts (40 truths, 40 dares, 12 special questions, 12 surprises) across the four levels, in all three languages, in `src/content/truthOrDare`. The database has only their ids.
- **Live:** every change tells both players (the `truth_or_dare` event). `TruthOrDareProvider` (`useTruthOrDare()`) keeps the list of games, and `useTruthOrDareGame()` one game's turns.
- **From different places:** with the switch `game_responses` on (off by default; its migration, `add_game_responses`, is on the test project only, since 24 December 2026, where the switch is on), a prompt that asks something has an answer field for the player whose turn it is, or for both, delivered live. It's not a chat: one answer per player per round, at most 300 characters. Prompts for in person only come up only when both say they're together. Cartas da Sedução's cards that ask something get the same field, and the points don't change. See [Answers in the game](docs/milestone-3/remote-answers.md).

## Modo Casal, for couples

Built in Milestone 3, Step 4, with one migration, `add_couples_mode`, and opened to matches afterwards by `let_matches_join_couples_mode`; both are on the test project since 23 December 2026, and not on live. **Switched off** by default (`couples_mode`, and `couple_activities` for the challenges); on only on the test project. The restricted `intimate` pack is off everywhere. [couples-mode.md](docs/milestone-3/couples-mode.md) explains it all.

- **Who:** two people who already know each other. One invites the other with a private link (48 hours) or straight from Friends, a room or a match. The partner accepts, both confirm a notice, and their private dashboard opens. One partner at a time; nothing else about the account changes. A couple ends with what it was made through: the friendship, or the match; removing either warns first. Pages: `/couple`, `/couple/invite` and `/couple/challenges`, also linked from Play, Friends, matches and rooms.
- **The dashboard:** the partner and whether they're here now (a private presence channel, `couple:<id>`), games to continue, Entre Nós, the card game and Verdade ou Desafio with the partner, couples challenges, shared history, completed quizzes, insights, private experiences, and leaving, undoing the link, blocking and reporting.
- **Couples challenges:** a framework of activities for two people in the same place. Each partner agrees, chooses themes and a level privately, and says they're together; the server draws the same card for both. 48 original, non-graphic activities in `src/content/coupleActivities`: `essentials` (36, on) and `intimate` (12, restricted to verified adults, off in the database and left out of the Android and iOS builds). Not the full "Kama Sutra" content the client asked for.
- **On the wheel:** Verdade ou Desafio's **Desafio para casais** appears only for an eligible couple, once both say they're together.
- **Live:** every change tells both partners (the `couple` event). `CoupleProvider` (`useCouple()`) keeps the player's couple and invitations.

## View-once photos and the private camera

Built in Milestone 3, Step 5, and corrected the same day at the client's request, with two migrations, `add_view_once_photos` and `harden_view_once_photos`, on the test project since 23 December 2026 and not on live. **Switched off** by default (`view_once_photos`, and the camera's own `private_camera`); on on the test project from 23 December 2026, 16:21 UTC, at the owner's request, and **off again since 24 December 2026, 13:27 UTC**, with the owner's approval, until a supervised test on phones; left out of the store builds of the Android and iOS apps. [view-once-photos.md](docs/milestone-3/view-once-photos.md) explains it all, including the security review.

- **Where:** Verdade ou Desafio's **Foto de visualização única** segment. It's on a game's wheel only when both players are verified adults and have agreed, for that game, to a short notice. Either can withdraw at any time.
- **Taking it:** the player whose turn it is uses the app's private camera (`src/components/viewOncePhotos/PrivateCamera.tsx`), or chooses a photo. The camera shows that it's on, and turns off once the photo is taken, or when the player leaves the screen, the tab or the app. They see the photo before sending it, and can take another or cancel. Nothing is saved on the device.
- **Where the camera works:**
  - **the deployed site:** blocked, by `Permissions-Policy: camera=()`, unchanged;
  - **`npm run dev` and `npm run preview`:** allowed on the app's own pages, with the site's other headers kept (`src/lib/securityHeaders.ts`);
  - **the CAMERA TEST apps:** allowed. The store apps never ask for it.

  On a phone, browsers only allow the camera over HTTPS or on `localhost`, so `npm run dev -- --host` on Wi-Fi offers choosing a photo instead. Use a CAMERA TEST app there.

- **The camera check**, at `/camera-check`, tries the camera without sending anything. It's in the development server and the CAMERA TEST apps only.
- **No metadata:** the app sends a new JPEG of at most 1280 px, without location, date or camera details (`src/lib/photoImage.ts`, `src/lib/jpeg.ts`). The database checks it again (`private.inspect_photo`) and refuses anything else.
- **Once:** only the other player can open it, once; opening returns the picture in the same transaction that marks it opened. It's deleted when declined or taken back, 10 minutes after opening, or after 24 hours unopened, and kept only while a report about it is open. Screenshots can't be prevented, and the app says so.
- **Content:** 12 photo prompts at levels 1 and 2 only, for ordinary pictures, in `src/content/truthOrDare/prompts/photos.ts`.
- **Native builds:** `npm run build:native-web` leaves the photo screens out (`src/lib/nativeBuild.ts`), with Modo Casal's intimate pack. `npm run build:camera-test-web` builds the CAMERA TEST apps' web app, which keeps them, against the test project in `.env.native-test.local`: see [the camera test apps](docs/native-apps.md#the-camera-test-apps).

## Database changes

Every change to the database is a SQL file in `supabase/migrations`. Don't edit tables in the dashboard, or the files and the database will stop matching.

Sign in once, and connect this folder to the project:

```sh
npx supabase@3 login
npx supabase@3 link
```

Then, for each change:

1. Create a migration with `npx supabase@3 migration new <name>` and write the SQL in it.
2. Test it with `npm test`, which applies every migration to a database in memory.
3. Preview it with `npx supabase@3 db push --remote --dry-run`.
4. Apply it with `npx supabase@3 db push --remote`. In a new project, this applies all of them.
5. Update `src/types/database.ts` with the output of `npx supabase@3 gen types typescript --remote --schema public`, then run `npm run format`.

New tables and functions start closed: the API can't read or run them. A migration that adds a table must turn on row level security, grant access to only the columns players need, and add policies, as `create_profiles.sql` does. One that adds a function players can call must grant `execute` to `authenticated`.

Migrations can't be taken back. To undo one, [write another that reverses it](docs/deployment.md#undoing-a-change).

## Security

Anyone can change what the app does in their own browser, so the database makes every decision that matters. It works out who is asking from their session, never from an id the app sends.

- **Privacy:** players can read their own profile, invitations, rooms and games. Someone else's username and avatar are visible only to the friend in the same open room, and, once discovery is on, on a card or a match, with only what that player allows.
- **Content security policy:** `vite.config.ts` adds one to the production build, so the app can only load its own files and connect to Supabase. To use another service, such as a font or analytics provider, add it there.
- **Email links:** `src/lib/authLink.ts` takes the session out of the address bar, and refuses a link for a different account while someone is logged in.
- **Old records** are deleted every night. [The database guide](docs/database.md#how-long-things-are-kept) says what goes and when.

[The security guide](docs/security.md) has the rest, including settings that only you can change.

## Tests

```sh
npm test
```

This checks the access rules, accounts, invitations, friends, the card game, languages and settings, discovery, matching, blocking and reporting, interactions, Tic-tac-toe, the companion, the 18+ area, Entre Nós and its content, Verdade ou Desafio and its content, Modo Casal and its activities, view-once photos and the pictures they accept, the nightly clean-up and the forms. It takes about a minute, and needs no network or Supabase project: each file in `tests` applies the real migrations to its own empty database in memory.

They don't open a browser, send email or use live updates. [The production checklist](docs/deployment.md#5-test-it) covers those by hand.

```sh
npm run test:browser
```

This runs the browser tests, in `tests/browser`: the private camera and the photo screens, in the computer's own Chrome without a window, with Chrome's fake cameras. It builds the app too, so it takes a minute or two. Every database call is answered by the test itself, and nothing leaves the computer. It's skipped if Chrome isn't installed (`CHROME_PATH` points to another copy).

## Commands

| Command                         | What it does                                                           |
| ------------------------------- | ---------------------------------------------------------------------- |
| `npm run dev`                   | Starts the development server                                          |
| `npm run build`                 | Checks types and builds for production in `dist/`                      |
| `npm run preview`               | Serves the production build locally                                    |
| `npm run build:native`          | Builds, then copies the build into the Android and iOS projects        |
| `npm test`                      | Runs the tests                                                         |
| `npm run test:browser`          | Runs the browser tests, in Chrome                                      |
| `npm run build:camera-test-web` | Builds the CAMERA TEST apps' web app, for testing the camera on phones |
| `npm run check`                 | Runs the type, lint and formatting checks                              |
| `npm run lint:fix`              | Fixes lint errors where possible                                       |
| `npm run format`                | Formats every file                                                     |

Run `npm run check` and `npm test` before each commit.

## Project structure

```
src/
  assets/      Images and icons
  components/  Reusable components
    auth/        Login and registration
    cardGame/    The card game
    companion/   Rubi, the AI companion
    discovery/   Cards to like or skip, matches and discovery settings
    experiences/ The 18+ area's consent notice and invitations
    games/       Invitations and rooms
    interactions/ Requests, conversations and flirting between matches
    navigation/  Header, tab bar and brand
    profile/     Player card, avatar picker, profile form and settings
    safety/      Reporting and safety settings
    ticTacToe/   Tic-tac-toe with a match
    ui/          Buttons, inputs and cards
  hooks/       Reusable React hooks
  i18n/        Languages, and every text in each of them
  layouts/     Frames shared by several pages
  lib/         Setup and helpers, including the Supabase client
  native/      What only the Android and iOS apps do
  pages/       One component per screen
  routes/      URLs, router, login rules and navigation items
  services/    Code that talks to Supabase
  styles/      Tailwind setup and design tokens
  types/       Shared TypeScript types
android/       The Android project (Capacitor)
assets/        Icon and start-up screen artwork for the apps
docs/          Guides and screenshots
ios/           The iOS project (Capacitor)
public/        Files that are copied into the build as they are
supabase/
  migrations/  Database changes, in order
tests/         Tests, and the database in memory that they use
```

Import from `src` with the `@/` prefix, for example `@/components/ui/Button`.

### Add a screen

1. Create the page in `src/pages`.
2. Add its URL to `src/routes/paths.ts`.
3. Add it to `accountScreens.ts` or `playerScreens.ts` in `src/routes`, depending on who it's for, and to `screens.ts`. This keeps it out of the first download.
4. Add its route to `src/routes/router.tsx`, under `RequireLogin` if players must be logged in.
5. If it belongs in the main navigation, add it to `src/routes/navigation.ts`.
6. Put its texts in `src/i18n/locales`, in every language, and show them with `useTranslation()`. `npm run check` lists any that are missing.

## Design

The look is warm, sensual and quietly premium: ruby, burgundy and dark wine with restrained gold, on a still background (`src/components/Backdrop.tsx`), with ivory cards for anything to read and a ruby gradient for the main action on a screen. Headlines are in Fraunces, a serif, with a few words in its italic; everything else, buttons included, is in Figtree. Avatars are shown as profile cards inside a gold hairline, with the player's name across the picture. Dashed outlines mark features that are still to come. [docs/design.md](docs/design.md) lists the palette with its hex values, the fonts, the contrast of each colour pair, and how avatars and the logo are drawn.

Motion is short and serves the content: screens fade in as they open, cards flip, menus drop open, and a flirt arriving gets a thin gold ring that fades out once. There are no floating hearts, bursts or sparkles: the client found them too cute, and they were removed in Milestone 3, Step 1. On screens bigger than 1920 by 1080, the whole page is drawn larger. Players whose device asks for less motion get the same screens, standing still.

Colours, fonts, corner sizes, shadows and animations are defined once, at the top of `src/styles/index.css`. Inside a `Card`, use the `on-ivory:` variant for styles that would be unreadable on its white surface. To see every shared component, open http://localhost:5173/style-guide while the dev server is running. That page isn't included in production builds.

The screenshots in `docs/screenshots` show an earlier, English design. `docs/redesign` has before-and-after pictures of the earlier red redesign, its effects (since removed), and the app icons.

## Deploy

Set the two Supabase variables on your host, run `npm run build`, and publish `dist/` over HTTPS. The host has to serve `index.html` for unknown addresses and send some security headers. The settings for Netlify, Vercel and Cloudflare Pages are included.

**Before inviting players, follow [the deployment guide](docs/deployment.md)** from the start. Its first step, changing the database password that had been shared in a chat, was done on 15 December 2026.

## Known limitations

- **Two players, one game.** A room holds two people, and they play questions and challenges.
- **Nobody is told when it's their turn** unless they have the app open.
- **Invitation links** can only be copied from the browser tab that made them.
- **Friends** come only from invitation links: there's no friend request, and each new room still needs a new invitation. They're on the test project only, until `add_friends` is applied to the live project. The Profile screen has a section marked "Coming soon".
- **Email addresses** can't be changed in the app.
- **Photos** have no automatic image moderation, which needs a paid provider. That's why they're off, and not in the store apps. "Ordinary photos only" can't be enforced by software. The site's `Permissions-Policy` still blocks the app's camera (`camera=()`), so players would choose a photo until it allows `camera=(self)`. The CAMERA TEST apps haven't been on a real phone yet.
- **Age** is whatever the player says it is. That's why discovery is switched off: it needs a real age check. The 18+ area needs a stronger one still.
- **There's no privacy policy or terms of use yet.** Write them before inviting anyone you don't know.
- **It hasn't been tried on a real phone.** Testing used phone-sized windows, and the browser engines behind Chrome, Firefox and Safari. The Android app has debug and release builds and an app bundle for Google Play, but neither app has been installed on a phone: see [the native apps guide](docs/native-apps.md#where-its-up-to).

## Version notes

- **TypeScript stays on 6.0.** `typescript-eslint` doesn't support TypeScript 7 yet.
- **There is no accessibility lint plugin.** `eslint-plugin-jsx-a11y` doesn't support ESLint 10 yet.
