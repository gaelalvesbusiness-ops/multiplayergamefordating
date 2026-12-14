# Technical architecture

Milestone 2, Step 1. Written on 13 December 2026.

**Everything in this document is proposed** unless marked as existing. It extends the Milestone 1 app that [the audit](existing-system-audit.md) checked, and it follows [the distribution recommendation](distribution-strategy.md):

- **the store-safe app:** the website, Android and iOS, from one codebase and one Supabase project, as today;
- **the adult area:** if the client decides to build it after legal review (D2), a **separate web-only experience** with its own deployment.

The tables are described in [the database architecture](database-architecture.md), and the threats in [security and privacy](security-and-privacy.md).

## The whole system

```mermaid
flowchart TB
  subgraph Store["Store-safe app: one codebase"]
    WEB[Website]
    AND[Android app]
    IOS[iOS app]
  end
  subgraph Core["Supabase: core project"]
    AUTH[Auth<br/>+ CAPTCHA, MFA for staff]
    PG[(Postgres<br/>RLS, functions, pg_cron)]
    RT[Realtime<br/>private channels]
    EF[Edge Functions<br/>secrets live here]
  end
  subgraph Adult["Adult web experience: only if approved (D2)"]
    AWEB[Adult website<br/>separate domain and build]
    ADB[(Separate project<br/>and database, D19)]
  end
  subgraph Ext["Outside services"]
    AV[Age verification provider]
    AI[AI provider]
    MOD[Moderation API]
    PAY[App Store, Google Play,<br/>web payment provider]
    PUSH[FCM and APNs]
    SMTP[Email]
  end
  STAFF[Moderation console<br/>staff only, MFA]

  WEB & AND & IOS --> AUTH & PG & RT & EF
  AWEB --> ADB
  AWEB -.->|"age result only,<br/>by the player's choice"| EF
  EF --> AV & AI & MOD & PAY & PUSH
  AV & PAY -- signed webhooks --> EF
  AUTH --> SMTP
  STAFF --> EF
```

## Principles

1. **Keep what works.** The Milestone 1 rules stay:
   - RLS everywhere;
   - writes only through checked functions;
   - empty live signals;
   - new migrations only.
     Each new feature uses the same patterns, so the same tests cover it.
2. **Add a trusted server, not a new stack.** Supabase Edge Functions hold every secret and talk to every outside service. The app never sees a provider key.
3. **Build-time separation, not hidden switches.** The store app doesn't contain adult features that are turned off. They aren't in its code at all. Store rules forbid hidden or dormant features ([compliance](app-store-compliance.md)), and a remote switch that unlocked them after review would break that rule.
4. **One identity, several doors.** The same account and Auth system serves every feature in the store app. Access grows in steps, each checked by the database (below).
5. **International from the start.** Every text, card, preset, character and scenario has a language. The UI gets a translation layer before new screens are written.

## Access steps

Each step is a fact the database can check, not a flag the app sets.

```mermaid
flowchart LR
  V[Visitor] -->|registers, says 18+| R[Registered]
  R -->|confirms email| C[Confirmed]
  C -->|username and avatar| P[Profile ready]
  P -->|passes age verification| VA[Verified adult]
  VA -->|consents to adult area,<br/>on the adult website| AA[Adult area]
```

| Step           | Unlocks (proposed; D6 decides)                                                     | Checked by                                    |
| -------------- | ---------------------------------------------------------------------------------- | --------------------------------------------- |
| Profile ready  | Today's private invitations and card game; AI companion (standard)                 | `private.in_good_standing()` (exists in part) |
| Verified adult | Discovery, likes, matches, conversations, interaction requests, suggestive presets | `private.is_verified_adult()`                 |
| Adult area     | Adult rooms, themed environments, scenarios: on the adult website only             | Verified adult + `adult_area` consent         |

A suspension or ban removes every step at once.

If the lawyer concludes that Brazilian law requires verification for the whole 18+ app (D6, [age verification](age-verification-strategy.md#what-this-means-for-this-app)), "Verified adult" moves to sign-up. The steps stay the same; they just come earlier.

## A. Discovery and matching

- **Discovery:** `discover_players(count)` returns a few cards at a time. It skips:
  - the player themselves;
  - anyone they've swiped;
  - anyone blocked either way;
  - anyone hidden, paused, unverified or suspended.
    It filters by both players' language, country and age preferences, so neither side sees someone who wouldn't want to see them. Pages are rate-limited, so the player base can't be scraped.
- **Availability:** `available` / `busy` / `hidden`, with an optional "until". Discovery prefers available players. The time a player was last online is never shown.
- **Like and skip:** `swipe()`. A mutual like becomes a match in the same transaction.
- **Match status:** `active` until either unmatches or blocks, an account is deleted, or a moderator ends it.
- **Interaction requests:** from a match, one player asks to chat freely, play a game or open a private room. The other accepts or declines. Requests expire after 24 hours, as invitations do today.

```mermaid
sequenceDiagram
  participant A as Player A
  participant DB as Database
  participant B as Player B
  A->>DB: swipe(B, like)
  DB->>DB: checks: standing, verified, not blocked, limit
  DB->>DB: B already liked A? lock the pair, create match
  DB-->>A: signal on player:A
  DB-->>B: signal on player:B
  A->>DB: read my matches (RLS)
  B->>DB: read my matches (RLS)
```

## B. Communication

- **Consent ladder** (recommended, D11). A new match starts with **predefined conversations** only: openers and replies picked from `conversation_presets`. Free text opens when both players tap "allow messages". Either can close it again, or unmatch, at any time. This keeps first contact respectful, cuts spam and scams, and gives reviewers a clear consent story.
- **Real-time messaging:** `send_message()` checks:
  - membership and an open match or room;
  - no block;
  - the sender's standing;
  - the conversation's mode;
  - length;
  - the rate limit.
    A trigger signals `conversation:<id>`, and the other player's app reads the new message through RLS.
- **History:** kept as set out in [retention](database-architecture.md#retention-and-deletion). Players can delete their own messages; the other player sees "message removed".
- **Moderation:** a quick word filter in the database, then an automated check by an Edge Function after the message is saved. A message it flags is hidden from the other player until staff review it. Links are removed from early messages.
- **Interaction status:** each conversation shows the match state, whether free text is allowed, and any pending request.

## C. AI companion

```mermaid
sequenceDiagram
  participant App
  participant F as Edge Function ai-chat
  participant DB as Database
  participant M as Moderation
  participant P as AI provider
  App->>F: message + conversation id (with session)
  F->>DB: standing, consent, quota, load character, summary, recent messages
  F->>M: check the player's message
  F->>P: prompt built on the server
  P-->>F: reply (streamed)
  F->>M: check the reply
  F->>DB: save both messages, count usage
  F-->>App: reply (streamed)
```

- **Characters:** stored in `ai_characters`, with a public card (name, look, personality) and a private prompt the app never receives.
- **Personalities:** each character has written traits, a voice and limits. Its prompt always includes:
  - the player's language;
  - a rule never to claim to be human;
  - the safety rules.
- **History:** kept per player and character. Long chats are summarised on the server, so costs stay flat.
- **Language-aware:** the conversation's language comes from the player's setting, and the character replies in it.
- **Usage limits:** a daily allowance of messages and tokens per plan (D13), checked before every call.
- **Provider integration:** one small adapter per provider, behind the same interface, so the provider can change without touching the app. No provider is chosen yet (D13; see [compliance](app-store-compliance.md#ai-companions) for which ones allow what).
- **Companion-safety features**, which laws on AI companions increasingly require:
  - a visible "this is an AI" notice;
  - reminders to take a break in long sessions;
  - a self-harm protocol that stops the role-play and shows help (in Brazil, the CVV on 188);
  - a report button on every AI reply. Google Play requires that one.

**Standard and sexually explicit AI are separate products.**

|            | Standard companion                                 | Sexually explicit AI                                                                           |
| ---------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Where      | Store app and website                              | Adult website only, if approved (D14)                                                          |
| Characters | `content_rating = standard`                        | `content_rating = adult`, never listed in the store app                                        |
| Provider   | A mainstream provider whose terms allow companions | Only a provider whose terms expressly allow explicit adult content; most mainstream ones don't |
| Who        | Players in good standing                           | Verified adults with `explicit_ai` consent                                                     |
| Status     | Can be designed now                                | **Not permitted in the store apps**; needs legal review before any work                        |

## D. Multiplayer games

- **Rooms stay the container.** A room comes from an invitation link (as today) or from an accepted interaction request between matches.
- **One table and one set of functions per game type.** The existing card game stays as it is. Tic-tac-toe gets `tic_tac_toe_games` and `play_move()`, with the board checked by the database. Typed tables with constraints are safer than one shared "game state" blob.
- **Synchronisation:** exactly the card game's model:
  - every move names its move number;
  - the room is locked while a move is made;
  - a signal on `room:<id>`;
  - both apps read again.
    This already copes with two players acting at once, lost connections and repeated taps.
- **Invitations and requests** say which game.
- **Results:** a winner or a draw, recorded by the database, and a history view.
- **Rematches:** the "both must be ready" rule from restarting the card game; the other player starts.
- **In the app:** each game is a module (`src/features/games/<type>`) that plugs into the room screen, which already handles presence, the friend's card and closing.

## E. The adult-oriented experience

**Recommended: a separate, web-only experience**, built only if the client approves it after legal review (D2). It never appears in, or is promoted from, the store apps. See [distribution](distribution-strategy.md).

- **Entry:** verified adult (high assurance) plus a recorded `adult_area` consent, with a clear explanation of what's inside, every time the area is entered after a break.
- **Private rooms:** the same room model, with `kind = adult_room`. They open only between matched, verified adults, never through a link.
- **Themed environments:** backgrounds, sound and colour per theme (`room_themes`). The theme is presentation only; the rules don't change.
- **Scenario collections:** like the card deck. Fixed ids, a language and an intensity. A room's players see only the scenario in play.
- **Explicit consent before every interaction:** both players say yes to the room and to each scenario (`room_consents`). Either can stop at any moment with one button, which ends it for both. "Stop" is never hidden or delayed.
- **Hosting and payments** need providers that accept adult content. Many mainstream ones don't. See [compliance](app-store-compliance.md#hosting-backend-and-payments-for-adult-content).

## Cross-cutting parts

### Edge Functions to add

| Function               | Job                                                                                    |
| ---------------------- | -------------------------------------------------------------------------------------- |
| `verification-start`   | Starts an age check with the provider and returns its session link to the app          |
| `verification-webhook` | Receives the signed result and writes `age_verifications`                              |
| `ai-chat`              | The AI flow above                                                                      |
| `moderate`             | Called by a database webhook for new messages and reports                              |
| `purchases-*`          | App Store and Google Play server notifications, and the web provider's webhook         |
| `push`                 | Sends "new match", "your turn" and "new message" notifications                         |
| `export-my-data`       | A player's copy of their data (LGPD)                                                   |
| `admin-*`              | Moderation console actions, each checking staff role and MFA and writing the audit log |

### Moderation console

A small, separate web app for staff, using the `admin-*` functions:

- a reports queue, with urgent reasons first;
- the evidence captured with each report;
- actions (warn, restrict, suspend, ban, lift);
- verification reviews;
- the audit log.

It never uses the service role in the browser.

### Push notifications

The Capacitor push notifications plugin, with FCM on Android and APNs on iOS. They also give the iOS app something a website can't do, which matters for Apple's minimum-functionality rule. Notifications never include message text or names, only "you have a new message".

### Languages

- **Interface:** a translation layer for the interface (library choice left to the step that builds it; nothing installed now), with Brazilian Portuguese first.
- **Content:** cards, presets, characters, scenarios and themes get a `locale`.
- **Matching:** discovery matches on the languages both players speak.
- **AI:** replies in the conversation's language.

### Payments

- **Store apps:** premium digital features are sold through Apple's and Google's in-app purchase systems, where their rules require it ([compliance](app-store-compliance.md#12-premium-content-and-purchases)).
- **Website:** sells through a web payment provider.
- **Both:** write to the same `entitlements` table, and only from verified server notifications. A subscription service that unifies stores is optional (D15).

### Environments and delivery

- **Git first.** A Git repository with continuous integration running `npm run check`, `npm test` and the build on every change. This is a prerequisite for Step 2.
- **Three Supabase projects:** development, staging and production.
  - The free plan isn't meant for production: inactive projects are paused, and backups are limited. Check current Supabase plans and prices before choosing.
  - Consider creating production in São Paulo (D19).
- **Migrations:** applied with the Supabase CLI, from the repository, staging first.
- **The adult web experience**, if built, is its own repository, or at least its own build and deployment, with its own project.

### Monitoring

- **Errors:** reported to a monitoring service without personal data or message text.
- **Alerts:** on Supabase usage, Edge Function failures, verification failure rates, AI spend and report volume.

### App structure

New code goes in feature folders, so each area can be built and tested on its own:

```text
src/features/
  discovery/    cards, preferences, availability
  matches/      matches, interaction requests
  chat/         conversations, presets, messages
  safety/       block, report, my restrictions
  verification/ start, status, retry
  consent/      consent screens and settings
  ai/           characters, conversations
  games/        tic-tac-toe, and the card game moved in later
  settings/     replaces the "coming soon" panel
```

The existing components, services pattern, route guards (plus `RequireVerifiedAdult`) and design system are reused.

## Suggested order of work

The client sets the content of Steps 2 to 7. In order of dependency, the building blocks are:

1. **Foundations:**
   - Git and continuous integration;
   - a staging project;
   - Edge Functions;
   - the translation layer;
   - Confirm email back on;
   - a CAPTCHA;
   - the server's security settings.
2. **Safety before contact:**
   - consent records;
   - age verification;
   - blocking, reporting and moderation;
   - the audit log;
   - the moderation console.
3. Discovery, likes, matches and interaction requests.
4. Conversations: presets first, then free text.
5. Games: tic-tac-toe, results and rematches.
6. The standard AI companion.
7. Payments, then store submission.
8. The adult web experience, only after a lawyer's review and the client's approval.

**Discovery and messaging shouldn't go live before step 2 is in place:** both stores require blocking and reporting for user-to-user features, and the age rules require more than a date of birth.
