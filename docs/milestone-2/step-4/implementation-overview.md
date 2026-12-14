# Step 4: interactions and predefined conversations

Milestone 2, Step 4. Written on 14 December 2026, and updated the same day after the migrations were validated on the separate test project, and after they were applied to the live project.

Two players with a match can now do things together, but only once both have said yes. From the match's screen, either can ask the other to **chat with predefined messages**, to **swap friendly gestures**, or to **play the card game**. The other accepts or says "Not now". Either can end it at any time. Players never type: each message is chosen from a list of 53, stored as an id, and read by each player in their own language. Accepting a game opens a private room, with the existing game.

**The database part is on the live project since 14 December 2026, with discovery switched off.** The three migrations were validated on the separate test project, `multifulgame-test`, and then applied to the live project, with your approval, after a backup that was restored and checked. Every check passed there, and no existing row changed: see [the testing report](testing-report.md#on-the-live-project). The new build hasn't been deployed. Nobody on the live project can use interactions until discovery is switched on, which needs age verification first, as in Step 3. No real player's data was read or changed.

## Where things stand

| Status                                       | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Implemented**                              | Everything in [what was built](#what-was-built), in Portuguese, English and Spanish                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| **Tested locally**                           | 181 automated tests (34 new). On a throwaway Postgres 17 server with Supabase's roles: requests at the same instant, a 61-check security review, undoing the migrations, and every SQL query in the guides. 113 checks in Chrome with synthetic players: the whole of Step 4, keyboard only, accessibility, Step 3's screens, and the app without the new migrations. See [the testing report](testing-report.md).                                                                                                                                   |
| **Tested on the real Supabase test project** | The migrations applied as the apply guide says, after a verified backup; every check in it, undoing them (rehearsed), the types and the Security Advisor. The previous build on the migrated database. The new build with discovery off and on, in two browsers and three languages; the API on its own, all 53 messages, the limits; the races; one player on two browsers (simulated). No fault found in the app or the migrations; four corrections to the guides. See [the testing report](testing-report.md#on-the-real-supabase-test-project). |
| **Tested against the live project**          | The three migrations, applied on 14 December 2026 after a backup that was restored and checked. The history, the 17-row checklist, the 28-check access test, every existing row and the Security Advisor. The app hasn't been used against it yet. See [the testing report](testing-report.md#on-the-live-project).                                                                                                                                                                                                                                  |
| **Tested on physical devices**               | Nothing. Phone, tablet and desktop sizes were tested in desktop Chrome; two devices for one player were simulated with two browser sessions.                                                                                                                                                                                                                                                                                                                                                                                                         |
| **Waiting for you**                          | Reviewing this step and its results; [the test with two accounts](applying-migrations.md#test-it-with-two-accounts) on the live project, with your own accounts; deploying the build when you decide, and before discovery is ever switched on.                                                                                                                                                                                                                                                                                                      |
| **Blocked by an external dependency**        | Using interactions on the live project: discovery must be switched on first, which needs an age verification provider ([D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider)), moderators and the lawyer's answers, as [Step 3](../step-3/security-and-privacy.md#switching-discovery-on) lists.                                                                                                                                                                                                                                |

## What was built

| Part                     | What players get                                                                                                                                                                                                                         | Details                                                                   |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Asking and answering     | On a match's screen, "Do something together", with a card for each kind. Each needs a yes from both. Requests last 24 hours, or an hour for a game. After a "Not now", an hour before asking again.                                      | [Interactions](interaction-system.md)                                     |
| Predefined conversations | A chat screen with the history and its times, quick replies that suit the last message, and every message in seven categories. Each player reads it in their own language, and changing language rewrites the history. Never free text.  | [Predefined conversations](predefined-conversations.md)                   |
| The message catalog      | 53 ids: 45 messages from greetings to goodbyes, and 8 gestures, each in three languages                                                                                                                                                  | [The message catalog](message-catalog.md)                                 |
| Friendly gestures        | The brief's "social interaction": a wave, a fist bump, a thumbs up and five more, with the same screen                                                                                                                                   | [Predefined conversations](predefined-conversations.md#friendly-gestures) |
| The card game            | Asked for from the match or the conversation. Accepting opens a private room, with Milestone 1's game, cards and rules. Invitation links work as before.                                                                                 | [Interactions](interaction-system.md#the-card-game)                       |
| Notices and counts       | A notice anywhere in the app when the other player asks, answers, ends or sends something, but not during a game, and never twice. Counts of requests and new messages on the match, in Matches and in the navigation. No read receipts. | [Live updates](realtime-integration.md)                                   |
| Safety                   | End, Block and Report on the conversation screen. A block, a removed match, a suspension or a deleted account closes everything between the two at once. Reports from a conversation let moderators read its predefined messages.        | [Security and privacy](security-and-privacy.md)                           |
| Who may use it           | Exactly who may use discovery: verified adults in good standing, with an active match and no block, while discovery is on. Checked by the database on every request.                                                                     | [Security and privacy](security-and-privacy.md#who-may-use-interactions)  |

Not built, as the brief said: free text, AI, adult content, new games, voice or video, avatars, purchases and push notifications. Nothing unavailable is shown as if it worked. No native code changed.

## Before and after

The match screen, which in Step 3 had only Remove, Block and Report, gains "Do something together". The conversation and gestures screens are new.

| The match screen                                            | A conversation                                                       | Gestures                                       |
| ----------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------- |
| ![The match screen](screenshots/match-options-phone-pt.png) | ![A conversation, in English](screenshots/conversation-phone-en.png) | ![Gestures](screenshots/gestures-phone-en.png) |

Everywhere else the app is as it was. While discovery is switched off, as on the live project, nothing at all looks different. [The testing report](testing-report.md#screenshots) has every screenshot, at phone, tablet and desktop sizes, in three languages. All show synthetic players.

## The files

### Database

| File                                                                    | What it adds                                                                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `supabase/migrations/20261215120000_add_message_catalog.sql`            | The 53 message and gesture ids                                                                                                 |
| `supabase/migrations/20261215130000_add_interactions.sql`               | Interactions and their messages, 9 player functions, rooms from game interactions, limits and live updates                     |
| `supabase/migrations/20261215140000_connect_interactions_to_safety.sql` | Matches ending, blocks, suspensions and account deletion close interactions; reports from a conversation; the nightly clean-up |
| `docs/milestone-2/step-4/rollback.sql`                                  | Undoes all three, if ever needed                                                                                               |

None is applied. [Database migrations](database-migrations.md) describes them, and [applying the migrations](applying-migrations.md) says how.

### App

| File                                                              | What it does                                                                        |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| `src/services/interactions.ts`                                    | The calls to the database                                                           |
| `src/components/interactions/InteractionsProvider.tsx`            | Keeps the player's interactions up to date, and works out notices                   |
| `src/components/interactions/InteractionOptions.tsx`              | The cards on the match screen, and on the conversation screen for the game          |
| `src/components/interactions/InteractionNotice.tsx`               | The notice                                                                          |
| `src/components/interactions/TalkHistory.tsx`                     | A conversation's history                                                            |
| `src/components/interactions/MessagePicker.tsx`                   | Quick replies, categories, and gestures                                             |
| `src/components/interactions/interactionIcons.ts`                 | Icons for the kinds and gestures                                                    |
| `src/pages/TalkPage.tsx`                                          | The conversation and gestures screens                                               |
| `src/hooks/useInteractions.ts`, `useTalkMessages.ts`, `useNow.ts` | Reading the state, loading and sending messages, and the time for "expires in"      |
| `src/lib/messageCatalog.ts`                                       | The ids, by category, and the quick replies                                         |
| `src/lib/clientId.ts`                                             | An id for each message, so sending again stores it once                             |
| `src/components/discovery/MatchGone.tsx`                          | "This match isn't available any more", shared by the match and conversation screens |
| `src/i18n/locales/*/interactions.ts`, `messages.ts`               | The texts, in each language                                                         |

Changed: the match screen, the Matches list and the navigation's count; the routes; the layout, which adds the provider and the notice; the rooms service and the games provider, for rooms from a match; the live updates' event list; reports, which can now come from a conversation; the time shown on a message; the failure messages; and the database types, edited by hand and then generated from the live project.

### Tests

`tests/interactions.test.ts` and `tests/messageCatalog.test.ts` are new; `tests/oldRecords.test.ts`, `tests/restrictions.test.ts`, `tests/access.test.ts` and `tests/database.ts` are extended. See [the testing report](testing-report.md#automated-tests).

## Decisions taken in this step

| Decision                     | What                                                                                                                                              | Why                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| One table for every kind     | A request and its interaction are one row, from `pending` to its end                                                                              | The three kinds share every rule; later kinds get them for free                                   |
| Ids, not text                | Messages are stored and sent as ids; texts live in the app                                                                                        | No free text possible, each player's own language, stable meaning                                 |
| Both asking is a yes         | If both ask for the same thing, it starts                                                                                                         | Each said yes; it also settles requests at the same instant                                       |
| Lifetimes                    | 24 hours to answer, 1 hour for a game                                                                                                             | Like invitation links; a game is for now                                                          |
| Cooldown                     | An hour after a "Not now", for that kind                                                                                                          | Respectful without being final                                                                    |
| Limits                       | 10 requests a day per match; per minute and per day for asking, sending and reading                                                               | Stops pestering and flooding, whatever the app does                                               |
| One history per match        | Ending a conversation keeps its history; a new one continues it                                                                                   | Nothing is lost by ending, and a new request doesn't start from nothing                           |
| No read receipts             | Each player's unread count is their own                                                                                                           | The brief asked for none without an approved requirement                                          |
| The existing player channels | A new `interactions` event, always empty                                                                                                          | No new channel or rule; nothing private can travel                                                |
| The existing rooms           | A game interaction opens a room like an invitation does                                                                                           | Milestone 1's game, cards and tests are untouched                                                 |
| Notices held during a game   | Shown once the player leaves the room                                                                                                             | The brief: avoid interrupting a game                                                              |
| Retention                    | Unanswered requests 30 days; ended interactions and messages a year; a match that ended takes its own after 30 days; nothing under an open report | Step 1's year for messages; an ended match's conversation can't be read by either player any more |

### Changes from the Step 1 plan

| Step 1 planned                                                        | Step 4 does                                                                   | Why                                                                                         |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `conversations` and `conversation_members` tables                     | One `interactions` table for conversations, gestures and games                | The brief's request and acceptance states belong to every kind; a two-player row is simpler |
| A `messages` table with a text `body`, and moderation states          | `interaction_messages` with an id and no text                                 | No free text in this step; nothing to moderate but the choice of message                    |
| `conversation_presets`, with a text per language, readable by players | `predefined_messages`, ids only, readable by moderators; the texts in the app | Each player's own language; the same texts system as the rest of the app                    |
| `suggestive` presets for verified adults                              | `general` only, enforced by the table                                         | Adult features aren't part of this step                                                     |
| Free text once both allow it (D11)                                    | Not built                                                                     | The brief: no unrestricted text                                                             |
| A `conversation:<id>` Realtime channel                                | An event on the existing `player:<id>` channels                               | Already private, already cleaned up on logout, no new rule needed                           |
| `muted` per member                                                    | Not built                                                                     | Not asked for; ending or blocking covers it for now                                         |
| Messages kept until a year after the conversation closes              | The same, and an ended match's conversations 30 days after it ends            | Neither player can read them once the match has ended                                       |
