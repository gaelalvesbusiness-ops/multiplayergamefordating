# Existing system audit

Milestone 2, Step 1. Checked on 13 December 2026.

This is what the Milestone 1 app actually is today, checked in the code, the database migrations and the live Supabase project, not taken from earlier reports. It ends with what Milestone 2 can reuse and the weaknesses to fix.

**How to read the labels**

| Label        | Meaning                                                                                                        |
| ------------ | -------------------------------------------------------------------------------------------------------------- |
| **Verified** | Read in the code, run, or probed on the live project during this audit.                                        |
| **Recorded** | Comes from earlier work or the project's own notes, and couldn't be checked again from here. Treat it as open. |
| **Gap**      | Missing or weak. Numbered W1, W2… and carried into [the risk register](risk-register.md).                      |

## How it was checked

| Check                                       | Result                                                                                                                                                                                                                                |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Read every migration (15 files)             | **Verified.** Tables, grants, row level security (RLS), functions, triggers, Realtime rules and the nightly job, described below.                                                                                                     |
| Read the routes, services, hooks and config | **Verified.** React app, Supabase client, sessions, email links, live updates, Capacitor, Android manifest, iOS `Info.plist`, headers.                                                                                                |
| `npm run check`                             | **Verified.** Passed: types, lint (no warnings allowed) and formatting.                                                                                                                                                               |
| `npm test`                                  | **Verified.** 60 of 60 pass. They run the real migrations on an in-memory Postgres (PGlite) with stand-ins for Supabase Auth and Realtime.                                                                                            |
| Live project, logged out, read-only         | **Verified.** Asking for each of the five tables without logging in is refused (HTTP 401, "permission denied"). Sign-up is open, email/password is the only login method, and **Confirm email is off**.                               |
| Git status                                  | The folder **isn't a Git repository**, and Git isn't installed on this computer, so there's no history and no uncommitted changes to preserve. Instead, every project file was fingerprinted before this step and checked afterwards. |
| Physical phones                             | **Recorded.** Neither native app has run on a real phone. The client's Android phone blocked the test build (unregistered developer). The iOS app has never been built.                                                               |

## The shape of it

```mermaid
flowchart LR
  subgraph Clients
    W[Website<br/>React 19 + Vite]
    A[Android app<br/>Capacitor 9]
    I[iOS app<br/>Capacitor 9, never built]
  end
  subgraph Supabase["Supabase project (one, us-west-2)"]
    AU[Auth<br/>email + password]
    DB[(Postgres<br/>RLS on every table)]
    RT[Realtime<br/>private channels]
    CR[pg_cron<br/>nightly clean-up]
  end
  W & A & I -->|publishable key + user session| AU
  W & A & I -->|reads: RLS<br/>writes: functions only| DB
  W & A & I <-->|player:id, room:id| RT
  DB -->|empty 'changed' signals| RT
  CR --> DB
```

- **One codebase, three outlets.** The same built web app runs on the website and inside both native apps.
- **No server code of its own.** There's no Node server and no Supabase Edge Function. Everything that must be trusted is in SQL: RLS policies and `security definer` functions that check `auth.uid()` themselves.
- **One Supabase project** for everything. No separate test or staging project.

## Front end

**Verified.** React 19.3, TypeScript 6, Vite 8, Tailwind 4, React Router 8, supabase-js 2.120, lucide icons. UI text is Brazilian Portuguese only. There is no translation layer, so a second language means adding one (see W15).

### Routes and screens

| Path                                  | Screen                                                  | Who                                |
| ------------------------------------- | ------------------------------------------------------- | ---------------------------------- |
| `/`                                   | Home                                                    | Everyone                           |
| `/login`, `/register`                 | Login, registration (date of birth + "I'm 18" checkbox) | Logged out only                    |
| `/forgot-password`, `/reset-password` | Password reset                                          | Everyone                           |
| `/invite#<secret>`                    | An invitation link                                      | Everyone (answering needs login)   |
| `/play`                               | Jogar: open rooms and invitations                       | Logged in                          |
| `/friends`                            | Amigos: link to invitations, plus a "coming soon" panel | Logged in                          |
| `/profile`                            | Perfil: username, avatar, account, delete account       | Logged in                          |
| `/invitations`, `/rooms/:roomId`      | Invitations; a private room with its card game          | Logged in, with a finished profile |
| `/style-guide`                        | Component gallery                                       | Development builds only            |

Route guards (`RequireLogin`, `RequireLoggedOut`, `RequireProfile`) are convenience only: the database refuses the same things on its own.

### Components and design system

- **UI kit** (`src/components/ui`): Button, Card, LinkCard, Badge, Alert, TextField, PasswordField, Checkbox, ConfirmButton, SuccessNotice, TextLink.
- **Profile:** PlayerCard, AvatarPicture, AvatarPicker, ProfileForm; 12 cartoon avatars (SVG), friendly rather than sensual.
- **Games:** invitation, room, seat and card-table components; `useCardGame`, `useGameAction`, `useGames`, `useFriend`.
- **Look:** the bright ruby theme in `src/styles/index.css` (`docs/design.md`), effects in `src/lib/effects.ts`. All motion stops when the device asks for less.
- **Services layer** (`src/services`): one module per domain, with database error codes turned into Portuguese messages in `failures.ts`.
- **Translation guard** (`src/lib/translators.ts`): stops browser page translation from crashing screens.

## Database

**Verified** in the migrations. All tables have RLS. Every table and function starts with no rights at all and gets back only what the app needs, down to single columns.

| Table                        | Holds                                                       | Players can                                                        |
| ---------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------ |
| `profiles`                   | id, username, avatar_id, created_at                         | Read and edit **only their own** row, and only username and avatar |
| `game_invitations`           | Inviter, a SHA-256 hash of the link's secret, status, times | Read the ones they sent, without the hash. Never write.            |
| `game_rooms`                 | Two players, the invitation, open or closed                 | Read their own. Never write.                                       |
| `game_cards`                 | 24 question and challenge cards, Portuguese, never explicit | Read only the card currently in play in one of their own games     |
| `game_sessions`              | One game: readiness, whose turn, cards drawn, status        | Read their own. Never write.                                       |
| `private.game_action_counts` | Per-player counters for rate limits                         | Nothing. The `private` schema isn't exposed through the API.       |

**Functions players can call:** `create_invitation`, `check_invitation`, `accept_invitation`, `decline_invitation`, `cancel_invitation`, `close_room`, `get_friend`, `set_ready`, `draw_card`, `complete_turn`, `finish_game`, `restart_game`, `delete_account`. Each one:

- needs a login;
- works out who's asking from the session, never from an id the app sends;
- locks the row it changes, so two requests at once can't both succeed;
- raises a short code such as `not_your_turn` that the app turns into a message.

**Triggers:**

- `screen_age` refuses a sign-up without a date of birth showing 18 or over and the age box ticked, then **discards the date of birth**;
- `handle_new_user` makes the empty profile;
- `announce_*` send the empty live signals;
- `abandon_game` ends a game when its room closes;
- `count_profile_edit` applies the rate limit to profile edits.

**Rate limits:**

- 20 invitations a day;
- 120 game actions or profile edits a minute;
- 2,000 a day.

**Safe defaults:** a migration of 10 December makes any table or function added later private until a migration grants access, so a forgotten `revoke` can't leave a hole.

### Authentication and sessions

**Verified.**

- **Login:** Supabase Auth with email and password only, and no social logins.
- **Email links:** sign-up and reset links use the implicit flow, with tokens in the address. `src/lib/authLink.ts` removes them from the address bar at once, and refuses a link for a different account while someone is logged in.
- **Sessions:** kept in the browser's (or web view's) local storage under Supabase's usual key, refreshed automatically. Logging out ends only this device's session.
- **Age at sign-up:** self-declared and checked in the database, so it can't be skipped, then discarded. Nothing is stored that proves an adult signed up beyond the fact that the account exists. See W1.
- **Live setting:** Confirm email is **off** (verified live today; turned off on purpose for testing on 13 December). See W2.

### Realtime

**Verified.**

- **Private channels only:** `player:<id>` (just that player) and `room:<id>` (its two players, only while the room is open).
- **Policies on `realtime.messages`** decide who may join. In rooms, players may only send presence, so there's no messaging between players.
- **Messages carry no data.** The database sends an empty `changed` signal and the app reads again through RLS, so nothing private can leak through Realtime.

### Invitations, rooms and the card game

**Verified.**

- **Invitations:** an invitation link holds a 256-bit secret. Only its hash is stored. It works once and lasts 24 hours. Accepting it opens a two-player room in the same transaction.
- **The card game:** both players mark themselves ready, and the inviter goes first. They take turns to draw a card no one has seen in that game and complete it. Either player can finish, and a restart waits for both to agree. Each request names the turn it's for, so a late or repeated request does nothing.
- **Visibility:** players see each other's username and avatar only in an open room they share (`get_friend`).

### Account deletion and data retention

**Verified.**

- **Deletion:** `delete_account()` deletes only the caller's own account, and only within five minutes of entering their password (checked from the session token's `amr` claim). It closes their open rooms first, so friends' screens update. Profile, invitations sent, rooms and games go with it. Invitations they accepted stay with the inviter, without their id.
- **Clean-up:** a nightly job (03:30 UTC, `pg_cron`) deletes records 30 days after they end: answered or expired invitations, closed rooms with their games, and earlier games in open rooms. Rate-limit counters go the next day.
- **Not yet:** the live run of the nightly job hasn't been confirmed (recorded).
- **Not present:** no way for players to download their data (see W13), and no backups beyond Supabase's own.

## Native apps

**Verified** in the configuration.

| Item             | State                                                                                                                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Capacitor        | 9.1, app ID `com.multiplayergamefordating.app`, loads the built web app from inside the app. Mixed content off.                                                                           |
| Android          | minSdk 26, target 37. Only the INTERNET permission. Backups off, cleartext traffic off. A custom link scheme (`com.multiplayergamefordating.app://app/…`) for email and invitation links. |
| Android builds   | **Recorded:** signed release APK and app bundle (version 1.0, build 1) exist, not uploaded anywhere.                                                                                      |
| iOS              | iOS 16+. Same custom scheme. `ITSAppUsesNonExemptEncryption` false. Shared Xcode scheme and a Codemagic cloud build file exist; **never run**.                                            |
| Native-only code | `src/native/setup.ts`: app links, Android back button, keyboard, resume, splash screen. No push notifications, purchases, camera or secure storage plugins.                               |

## Security protections

**Verified** unless marked.

- RLS on every table, column-level grants, functions that check the caller, a private schema, and private-by-default for new objects.
- Invitation secrets stored only as hashes. Account deletion needs a recent password.
- Rate limits on invitations, game actions and profile edits.
- **Content security policy:** the built page carries a strict one as a meta tag (scripts, styles and fonts only from the app itself; connections only to the Supabase project). Hosts add `frame-ancestors 'none'`, `X-Frame-Options`, HSTS, `nosniff`, `no-referrer`, and a Permissions-Policy that turns off camera, microphone and location.
- The build refuses a secret Supabase key in the app's settings.
- **Recorded, from `docs/security.md` (10 December), not changeable from here:**
  - the database password shared in a chat still needs rotating;
  - Supabase accepts weak passwords from someone who bypasses the app;
  - SSL isn't enforced;
  - Realtime public access is on;
  - the Site URL is still `localhost`.

## Automated tests

**Verified.** 60 tests in 8 files: five on the database, three on error messages, form rules and links.

| File                                               | Covers                                                                                                                                                                                                                                 |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `access.test.ts`                                   | RLS on every table, nothing open to logged-out users, only the needed grants, every function needs a login and has a fixed search path, new objects start private. **It checks every table, so new tables are covered automatically.** |
| `accounts.test.ts`                                 | Age screening, date of birth discarded, deletion and its five-minute rule                                                                                                                                                              |
| `invitations.test.ts`                              | Invitations, rooms, limits                                                                                                                                                                                                             |
| `game.test.ts`                                     | The whole card game, including concurrency and rate limits                                                                                                                                                                             |
| `oldRecords.test.ts`                               | The nightly clean-up                                                                                                                                                                                                                   |
| `auth.test.ts`, `forms.test.ts`, `appLink.test.ts` | Error messages, form rules, link handling                                                                                                                                                                                              |

There are **no automated screen tests** in the project. Journeys were checked with scripts kept outside it. Tests run on a stand-in for Supabase, so the real Auth and Realtime servers are only covered by manual checks.

## Documentation

**Verified.** `README.md` and `docs/`: architecture, database, security, deployment, design, native apps, app stores, test report, redesign notes. They match the code as far as this audit found, with one wording point: `security.md` says the content security policy "only lets the app's own code run". True, but it's set in the page itself, not as a header.

## What Milestone 2 can reuse

| Existing part                                                                                    | Reuse for                                                                                                   |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- |
| Supabase project, Auth, sessions, email-link handling                                            | Every feature. Add age verification and consent on top, not a new login system.                             |
| The access pattern: revoke everything, grant columns, write through checked functions, lock rows | Likes, matches, messages, reports, verification records: the same pattern, so the same tests apply          |
| `access.test.ts` and the PGlite test harness                                                     | Every new table is checked for RLS and grants automatically                                                 |
| Private channels with empty `changed` signals                                                    | New matches, messages and interaction requests: the signal says "read again", RLS decides what's read       |
| Rooms, readiness, turns, "both must agree to restart"                                            | Tic-tac-toe, rematches, private interaction rooms                                                           |
| Invitations with hashed one-time secrets                                                         | Invitations from outside the app; interaction requests between matches use the same expiry and status rules |
| Cards with categories, ids that never change, Portuguese text                                    | Predefined conversations and scenario collections (with a language column)                                  |
| Rate-limit counter                                                                               | Likes, messages, reports, AI usage                                                                          |
| `delete_account()` and the nightly clean-up                                                      | Extended to every new table, with a written retention period for each                                       |
| UI kit, PlayerCard, effects, AppLayout, TabBar, route guards                                     | Discovery cards, match moments, chat, new games. A new `RequireVerifiedAdult` guard.                        |
| Capacitor setup, app links, release key, cloud iOS build                                         | The store-safe native app                                                                                   |

## Weaknesses and gaps

Severity is for Milestone 2: **High** blocks a feature or a store submission, **Medium** must be fixed before launch, **Low** should be planned.

| #   | Gap                                                                                                                                                                                                                              | Severity |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| W1  | **Age is self-declared and nothing is kept.** No record of how or when someone was found to be an adult. Not enough for adult areas or for Brazil's new law (see [the age verification strategy](age-verification-strategy.md)). | High     |
| W2  | **Confirm email is off** (live, for testing). Anyone can register with an address they don't own. Must go back on.                                                                                                               | High     |
| W3  | **No blocking, reporting, moderation, suspension or audit log.** Both stores require blocking and reporting for user-to-user features.                                                                                           | High     |
| W4  | **No trusted server code.** AI calls, verification results, payments and moderation need secrets and webhooks, which SQL can't hold. Supabase Edge Functions are the natural fit.                                                | High     |
| W5  | **The database password shared in a chat** hasn't been rotated, and SSL isn't enforced (recorded).                                                                                                                               | High     |
| W6  | **No version control.** No Git, no history, no CI. One folder on one virtual machine is the only full copy.                                                                                                                      | High     |
| W7  | **No staff role or admin tools.** Moderation would mean using the Supabase dashboard with full rights.                                                                                                                           | Medium   |
| W8  | **Sign-up abuse:** no CAPTCHA, no limit per device or network beyond Supabase's own, and with W2, unlimited throwaway accounts.                                                                                                  | Medium   |
| W9  | **Email links in the apps use a custom scheme and the implicit flow.** Another Android app could register the same scheme and receive a login link. App Links and Universal Links (needs a domain) or PKCE would close this.     | Medium   |
| W10 | **Sessions in the apps are in web view storage**, not the phone's secure storage.                                                                                                                                                | Medium   |
| W11 | **One Supabase project** for development, testing and production. No staging.                                                                                                                                                    | Medium   |
| W12 | **Weak password rules on the server**, Realtime public access on, Site URL `localhost` (recorded).                                                                                                                               | Medium   |
| W13 | **No data export.** Brazil's LGPD gives people the right to a copy of their data. There's correction (profile) and deletion, but no export.                                                                                      | Medium   |
| W14 | **No privacy policy or terms**, which every store and LGPD need.                                                                                                                                                                 | Medium   |
| W15 | **Portuguese only**, hard-coded in components. "International" needs a translation layer and translated cards.                                                                                                                   | Medium   |
| W16 | **No screen tests in the project and no tests against real Supabase.** Realtime rules are only proven on the stand-in.                                                                                                           | Medium   |
| W17 | **No error monitoring.** Failures are shown to the player, but nobody is told.                                                                                                                                                   | Low      |
| W18 | **Native apps never run on a real phone**; iOS never built (recorded).                                                                                                                                                           | Low now  |
| W19 | **"Coming soon" panels** on Friends and Profile. Reviewers can treat them as unfinished.                                                                                                                                         | Low      |
| W20 | **The live database may still have the English cards.** As of 11 December the Portuguese migration hadn't been applied there (recorded). Cards can't be read logged out, so this couldn't be checked.                            | Low      |
| W21 | **The camera is switched off** by the Permissions-Policy header, and the page's security policy allows connections only to Supabase. Selfie or document checks will need both opened, narrowly, on purpose.                      | Note     |

Nothing in this list was changed during this step.
