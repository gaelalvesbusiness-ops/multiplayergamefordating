# Step 5: the AI companion and Tic-tac-toe

Milestone 2, Step 5. Written on 14 December 2026.

Two new things to do in the app:

- **Rubi, an AI companion.** It's offered in Discover when there's nobody new to meet, for a friendly chat. It's always clearly an AI, never a player. It talks only about safe topics, in the player's language. Every message and reply is checked before anyone sees it, and players can read, end and delete their conversations at any time.
- **Tic-tac-toe.**
  - **Against the computer**, on the device: easy, medium or hard. Nothing is stored.
  - **With a match**, as a new kind of interaction: one player asks, the other accepts, and both play in a private room. They take turns, and a game ends in a win or a draw; a rematch swaps the symbols.

**Nothing of Step 5 is on the live project.** On 14 December 2026, with your approval, it was validated on the separate test project only:

- **The migrations:** three new ones. Applied to the test project, checked, undone and applied again there. Not applied to the live project.
- **The AI server function:** deployed to the test project, with the test provider, for testing; now left there with no provider, refusing every request. Not deployed to the live project.
- **The AI provider:** no account was created and no request was made, so nothing was paid.
- **The new build:** not deployed.

**When the migrations are applied, everything new starts switched off:** the companion, its provider and multiplayer Tic-tac-toe each have their own switch, and test replies are refused by the database unless a setting allows them. The computer game is the exception. It needs nothing from the server, so **deploying the new build shows it to every player straight away.**

## Where things stand

| Status                                 | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Implemented**                        | Everything in [what was built](#what-was-built), in Portuguese, English and Spanish                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Tested locally**                     | 276 automated tests (95 new). On a throwaway Postgres 17 server with Supabase's roles: requests at the same instant, a 107-check security review, undoing the migrations, and every SQL block in the guides. In Chrome with synthetic players: the whole of Step 5, consent and break reminders, reloading and losing the connection, the keyboard, accessibility, Step 4's own checks again, and the app without the Step 5 migrations. See [the testing report](testing-report.md).                                                            |
| **Tested with a test AI provider**     | Everything the companion does, through the server function's real code, with the **test provider**: a stand-in that writes labelled, predictable replies and makes no outside call. Each kind of provider failure was simulated: errors, time limits, refusals and cut-off replies. The code that talks to Anthropic was tested against a simulated client: what it asks for, and how it reads every kind of answer and error.                                                                                                                   |
| **Tested with an actual AI provider**  | **Nothing.** No account, no key, no call, nothing paid, as the brief said.                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Tested against real Supabase**       | The test project only: the migrations applied by the guide, with a backup restored and compared, the Security Advisor, rolling back and applying again; the server function deployed, with the test provider; 82 checks through its API, 37 for Tic-tac-toe between players over Supabase's Realtime, the main races again, 44 checks in Chrome, and the Step 4 build against the Step 5 database. See [on the test project](testing-report.md#on-the-test-project). The live project was not touched.                                           |
| **Tested in simulated mobile layouts** | Desktop Chrome at phone (390 × 844), 662-pixel, tablet (820 × 1180) and desktop (1440 × 900) sizes, with screenshots.                                                                                                                                                                                                                                                                                                                                                                                                                            |
| **Tested on physical devices**         | **Nothing.** No phone, tablet or native app.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Pending configuration** (yours)      | Your review, then [applying the migrations](applying-migrations.md) to the live project; choosing and setting up the provider (an account, a key kept in Supabase's secrets, spending caps); approving the consent wording; deploying the server function and the build; switching things on, in the order [security and privacy](security-and-privacy.md#switching-things-on) gives.                                                                                                                                                            |
| **Blocked by external dependencies**   | Multiplayer Tic-tac-toe, like every interaction, needs discovery, and so age verification ([D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider)), moderators and the lawyer's answers. The companion needs those too, because it's for verified adults. It also needs a provider account with billing, the consent wording approved by the client and a lawyer (the screen is built), and a privacy notice that covers it ([what's still to do](ai-safety-and-privacy.md#still-to-do-before-the-provider-is-switched-on)). |

## What was built

| Part                      | What players get                                                                                                                                                                                                                                                                                                                                            | Details                                                      |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| The companion's offer     | In Discover, when there's nobody new: "Chat with Rubi while you wait?", with Rubi's AI avatar and the words "AI companion". **No thanks** hides it for the visit. Never among the players.                                                                                                                                                                  | [The AI companion](ai-companion.md#where-its-offered)        |
| Talking with Rubi         | A conversation at `/companion`: ideas to start, a 500-character box, "Rubi is writing…", replies in the player's language, Report under each reply, and the messages left today.                                                                                                                                                                            | [The AI companion](ai-companion.md#the-conversation)         |
| History and deletion      | Up to 20 conversations, each readable again. End one, delete one, or delete them all at any time, even while suspended. Deleting an account deletes them.                                                                                                                                                                                                   | [AI safety and privacy](ai-safety-and-privacy.md)            |
| Consent                   | Before anything is sent: what Rubi is, which company receives the messages, what is sent and kept, and the rules. Nothing can be written until the player agrees. They can withdraw at any time, and are asked again when the notice or the provider changes. Consent to the test provider never counts for a real one. The wording is a draft, to approve. | [Consent](ai-consent.md)                                     |
| Break reminders           | After about 20 minutes of talking, a quiet note by the message box suggests a break. Dismissed with **OK**; no sound, no notification, nothing recorded.                                                                                                                                                                                                    | [Consent](ai-consent.md#break-reminders)                     |
| Safety                    | Rules on the server stop personal details, attempts to change Rubi's instructions, and explicit content before anything reaches the provider. A classifier checks every message and every reply, and a reply that fails any check is never shown. Rubi's instructions keep it on safe topics. Players can report replies.                                   | [AI safety and privacy](ai-safety-and-privacy.md)            |
| Limits                    | 6 messages a minute and 50 a day per player, one at a time; a limit on replies being written at once across the app; a daily and a monthly spending cap.                                                                                                                                                                                                    | [The AI companion](ai-companion.md#limits)                   |
| The server function       | `ai-companion`, on Supabase: it checks the player, reserves their allowance, asks the provider, checks the reply and stores it. The provider's key never leaves it. It can use no provider, the test provider, or Anthropic's Claude.                                                                                                                       | [AI provider integration](ai-provider-integration.md)        |
| Tic-tac-toe, computer     | On Play, for every logged-in player: easy, medium or hard. The player can go first or let the computer start. Nothing leaves the device.                                                                                                                                                                                                                    | [Tic-tac-toe](tic-tac-toe.md#against-the-computer)           |
| Tic-tac-toe, with a match | "Play Tic-tac-toe" among the match's options. Accepting opens a private room. The database checks every move. The other player sees each move at once, the game survives a reload or a lost connection, a rematch needs both players, and either can leave.                                                                                                 | [Tic-tac-toe](tic-tac-toe.md#with-a-match)                   |
| Safety in games           | A block, a removed match, a suspension or a deleted account ends the game and closes the room at once.                                                                                                                                                                                                                                                      | [Security and privacy](security-and-privacy.md)              |
| Switches                  | `ai_companion`, `ai_provider` and `tic_tac_toe`, all off, and `allow_mock_replies`, off. The app asks the database what's available, and shows nothing that isn't.                                                                                                                                                                                          | [Security and privacy](security-and-privacy.md#the-switches) |

Not built, as the brief said: anything sexual or romantic with the companion, adult rooms, free text between players, voice or video, avatar customisation, payments, push notifications, store publication, and Step 6. No native Android or iOS code changed.

## What it looks like

The Play page gains a Tic-tac-toe card. A match's options gain Tic-tac-toe. Discover, when there's nobody new, gains the companion's offer, but only if the companion is on. Everything else is as it was.

| Play                                              | Against the computer                                                               | With a match                                                             | Rubi                                                                      |
| ------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| ![The Play page](screenshots/play-page-phone.png) | ![A game against the computer](screenshots/tic-tac-toe-computer-playing-phone.png) | ![A game with a match](screenshots/tic-tac-toe-room-your-turn-phone.png) | ![A conversation with Rubi](screenshots/companion-conversation-phone.png) |

[The testing report](testing-report.md#screenshots) lists every screenshot, at phone, tablet and desktop sizes, in three languages. All show synthetic players, and the companion's replies are the test provider's.

## The files

### Database

| File                                                                     | What it adds                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `supabase/migrations/20261216120000_add_tic_tac_toe.sql`                 | Feature switches and what's available to each player; the `tic_tac_toe` kind of interaction; the rooms' `game` column; the games and their moves; joining, playing and rematches; the triggers that end a game with its room; live updates |
| `supabase/migrations/20261216130000_add_ai_companion.sql`                | Conversations, messages and reports; the companion's settings, requests, usage and spending, all private; the functions players call to read, end, delete and report; the four that only the server function can call                      |
| `supabase/migrations/20261216140000_keep_step_5_records_for_a_while.sql` | The nightly clean-up for the new tables, and account deletion                                                                                                                                                                              |
| `docs/milestone-2/step-5/rollback.sql`                                   | Undoes all three, if ever needed                                                                                                                                                                                                           |

Applied to the test project only. [Database migrations](database-migrations.md) describes them, and [applying the migrations](applying-migrations.md) says how.

### The server function

| File                                                   | What it does                                                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `supabase/functions/ai-companion/index.ts`             | The entry point, on Deno: reads the settings and hands each request to the handler                                 |
| `supabase/functions/_shared/ai/handler.ts`             | One turn: who's asking, the database's allowance, the checks, the provider, the reply                              |
| `supabase/functions/_shared/ai/moderation.ts`          | The rules, and the classifier's questions and how its answers are read                                             |
| `supabase/functions/_shared/ai/prompt.ts`              | Rubi's instructions, in three languages, and the conversation sent to the provider                                 |
| `supabase/functions/_shared/ai/providers/anthropic.ts` | Claude, through Anthropic's official SDK                                                                           |
| `supabase/functions/_shared/ai/providers/mock.ts`      | The test provider                                                                                                  |
| `supabase/functions/_shared/ai/config.ts`, `types.ts`  | The settings, checked and limited to safe values, and the shared types                                             |
| `supabase/functions/.env.example`                      | The settings' names, with no values. The real ones go in Supabase's secrets, never in the app or a `VITE_` setting |

### App

| File                                                                                      | What it does                                                                   |
| ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `src/pages/CompanionPage.tsx`                                                             | The conversation with Rubi, the consent notice and the break reminder          |
| `src/hooks/useBreakReminder.ts`                                                           | When to suggest a break                                                        |
| `src/components/companion/CompanionOffer.tsx`, `CompanionAvatar.tsx`                      | The offer in Discover, and Rubi's avatar                                       |
| `src/services/companion.ts`                                                               | The calls to the server function and the database                              |
| `src/pages/TicTacToePage.tsx`                                                             | The game against the computer                                                  |
| `src/components/ticTacToe/TicTacToeRoom.tsx`, `TicTacToeBoard.tsx`, `TicTacToeResult.tsx` | The game with a match, the board, and the result with the rematch              |
| `src/lib/ticTacToe.ts`                                                                    | The rules, and the computer's three levels                                     |
| `src/services/ticTacToe.ts`, `src/hooks/useTicTacToeGame.ts`                              | The calls to the database, and keeping a game up to date                       |
| `src/services/features.ts`, `src/hooks/useFeatures.ts`                                    | What's available to the player                                                 |
| `src/i18n/locales/*/companion.ts`, `aiConsent.ts`, `ticTacToe.ts`                         | The texts, in each language; the consent notice's wording is in `aiConsent.ts` |

Changed:

- the Play page, Discover's empty state, a match's options, the notices and the conversation screen, for the new kind;
- the room page, which opens a Tic-tac-toe room or a card room;
- the rooms service: it asks for the rooms' new column, and works without it;
- the routes and the failure messages;
- the database types, generated from the test project;
- the lint and TypeScript settings, which now check the server function's shared code.

### Tests

New:

- `tests/aiCompanion.test.ts`
- `tests/aiHandler.test.ts`
- `tests/aiProviders.test.ts`
- `tests/aiStore.ts`, a helper for the AI tests
- `tests/ticTacToe.test.ts`
- `tests/ticTacToeRules.test.ts`

Extended: `tests/access.test.ts`, `tests/restrictions.test.ts` and `tests/database.ts`. See [the testing report](testing-report.md#automated-tests).

## Decisions taken in this step

| Decision                                   | What                                                                                                                                                                                                                                  | Why                                                                                                                      |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Tic-tac-toe as an interaction              | A fourth kind, `tic_tac_toe`, beside conversations, gestures and the card game                                                                                                                                                        | Mutual acceptance, expiry, limits, blocks and notices come from Step 4 unchanged                                         |
| The existing rooms                         | A room gains a `game` column, `cards` or `tic_tac_toe`; a trigger refuses a card game in a Tic-tac-toe room, and the other way round                                                                                                  | Presence, leaving, live updates and closing rooms are reused; Milestone 1's game is untouched                            |
| The database decides every move            | A move names its square and its number; the database checks turn, square and number, and works out wins and draws itself                                                                                                              | A modified app can't cheat, and a move sent twice is made once                                                           |
| Rematches                                  | Both must ask; the next round is in the same room, with the symbols swapped                                                                                                                                                           | Fair, and the room keeps its rounds in order                                                                             |
| The computer game on the device            | No server, no data, for every logged-in player, suspended players included                                                                                                                                                            | Nobody else is involved, so there's nothing to protect                                                                   |
| One companion, Rubi                        | Its name, avatar and instructions in the app and the server function, not the database                                                                                                                                                | The brief asked for one; instructions can't be read or changed by players                                                |
| A server function between app and provider | The app never talks to the provider; the function checks the player, the database reserves their allowance, and the provider's key stays in Supabase's secrets                                                                        | The brief: credentials server-side, limits that can't be bypassed                                                        |
| The database counts, the function asks     | Four functions only the secret key can run: begin, finish and fail a turn, and record a stopped message                                                                                                                               | Limits, budgets and duplicates are settled in one transaction, whatever happens at the same instant                      |
| Recommended provider                       | Anthropic's Claude Haiku 5.5, with the other providers' prices compared                                                                                                                                                               | Companion chat allowed by its terms, low price, official SDK; see [AI provider integration](ai-provider-integration.md)  |
| Moderation                                 | Rules on the server first, then a classifier through the same provider, on every message and every reply; if a check can't be made, nothing is shown                                                                                  | Fails safe; no second provider to contract                                                                               |
| Stopped messages aren't stored             | Only their category is counted                                                                                                                                                                                                        | Keeping what players wrote that was unsafe would be sensitive, and isn't needed                                          |
| Test replies                               | The test provider's replies are labelled "Test reply", and the database refuses them unless `allow_mock_replies` is on, which it isn't by default                                                                                     | Test replies can never appear as real ones on the live project                                                           |
| Retention                                  | Conversations with Rubi a year after their last message; each request's usage record 90 days; reports about replies two years after they're closed; earlier games in an open room 30 days after they finish, the rest with their room | Provisional, like Step 4's, until the lawyer confirms ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)) |

### Changes from the Step 1 plan

| Step 1 planned                                                  | Step 5 does                                                                       | Why                                                                                      |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| The companion for players in good standing                      | For verified adults in good standing                                              | The brief asked for age requirements on the server; [why](ai-safety-and-privacy.md)      |
| Explicit consent before messages go to the provider             | A consent screen naming the provider, recorded with its version; built and tested | The wording is a draft for the client and a lawyer to approve ([consent](ai-consent.md)) |
| Break reminders in long sessions                                | A quiet reminder after about 20 minutes of talking; built and tested              | The interval is for the client to confirm ([consent](ai-consent.md#break-reminders))     |
| Several AI characters, with summaries of long conversations     | One companion; a bounded context instead of summaries                             | [Database migrations](database-migrations.md#changes-from-the-step-1-plan)               |
| A safety-events table, and per-plan limits                      | Stopped messages counted, not stored; one set of limits                           | The same                                                                                 |
| Tic-tac-toe in rooms of its own kind, from invitation links too | Through interactions between matches only, in the existing rooms                  | [Game state architecture](game-state-architecture.md#changes-from-the-step-1-plan)       |
