# Testing report

Milestone 2, Step 4. 14 December 2026.

Everything below was run on the developer's computer, against local databases and a local stand-in for Supabase, with synthetic players only. **Nothing was run against the live project or the test project**, as the brief said, and nothing on a phone or tablet.

## Where things stand

| Status                                | What                                                                                                                                                                                                                                                                                                              |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Implemented**                       | Interactions with mutual acceptance, predefined conversations (53 messages and gestures, in 3 languages), the card game from a match, notices, safety, the three migrations and their guides. See [the overview](implementation-overview.md).                                                                     |
| **Tested locally**                    | All of the below: 181 automated tests (34 new); concurrency on a real Postgres 17 server (15 checks, hundreds of races each); a 61-check security review; every SQL block in the guides (24 checks); 113 checks in Chrome, including keyboard-only use, accessibility, and the app without the Step 4 migrations. |
| **Tested against a real Supabase**    | **Nothing.** The migrations haven't been applied to the test project or the live project. [The test project procedure](test-project-validation.md) does this once you approve it.                                                                                                                                 |
| **Tested on physical devices**        | **Nothing.** Phone, tablet and desktop sizes were tested in desktop Chrome.                                                                                                                                                                                                                                       |
| **Waiting for you**                   | Approving the test project run, then the live migration; regenerating the types; deploying the build when you decide. See [known limitations](known-limitations.md).                                                                                                                                              |
| **Blocked by an external dependency** | Using interactions on the live project: they need discovery switched on, which needs an age verification provider, moderators and the lawyer's answers, as in Step 3.                                                                                                                                             |

## Results

| What                                                        | Checks | Passed | Where                                                           |
| ----------------------------------------------------------- | -----: | -----: | --------------------------------------------------------------- |
| `npm run format`, `npm run check` (types, lint, formatting) |      – |      ✓ |                                                                 |
| `npm test`                                                  |    181 |    181 | [Automated tests](#automated-tests)                             |
| `npm run build`                                             |      – |      ✓ |                                                                 |
| Requests at the same instant, on Postgres 17                |     15 |     15 | [At the same instant](#at-the-same-instant)                     |
| Security review, on Postgres 17                             |     61 |     61 | [Security review](#security-review)                             |
| The guides' SQL, on Postgres 17                             |     24 |     24 | [The guides' SQL](#the-guides-sql)                              |
| Step 4 in Chrome, two players                               |     57 |     57 | [Step 4 in the browser](#step-4-in-the-browser)                 |
| Keyboard only, in Chrome                                    |     26 |     26 | [Keyboard only](#keyboard-only)                                 |
| The build without the Step 4 migrations, in Chrome          |     17 |     17 | [Without the Step 4 migrations](#without-the-step-4-migrations) |
| Step 3's screens on the new build, in Chrome                |     13 |     13 | [Step 3, again](#step-3-again)                                  |

Every run was repeated after the last change to the code or the migrations, and passed.

## Automated tests

`npm test` runs 181 tests, in about 20 seconds, against the real migrations in an in-memory Postgres (PGlite). 147 were there before Step 4 and all still pass. No assertion was weakened or removed.

### New

`tests/interactions.test.ts`, 22 tests:

- a matched player can ask for each kind, and nothing starts until it's accepted;
- only the other player can accept; nobody outside the match can see or answer;
- players who aren't matched can't ask anything of each other, nor can anyone ask themselves;
- asking again gives the same request, and both asking at once starts it, once;
- a request can be declined, withdrawn or left to expire, and each is final;
- either player can end an interaction, for both, and ending again is fine;
- predefined messages arrive in order, as ids, for both players;
- a message sent again after a lost reply is stored once;
- only messages from the list are accepted, and only for their kind; no player can write the tables directly;
- only the two players can read their messages and interactions;
- history comes in bounded pages, backwards and to catch up;
- unread counts are each player's own, and reading isn't shown to the other;
- both players are told about every change, with empty messages, and nobody else is;
- a game interaction opens one private room for the two, where the card game is played; players can't read which interaction it came from;
- a declined or expired game request opens nothing, and invitation links work as before;
- blocking ends everything between the two, and nothing more can be asked, sent or read;
- removing a match ends its interactions and closes its game room;
- a suspension closes the player's interactions, and they can't start, send or read any;
- unverified players, and everyone while discovery is off, can't use interactions;
- deleting an account deletes its interactions and messages, and tells the other player;
- a report from a conversation keeps which one, for moderators only;
- asking and sending too often is refused.

`tests/messageCatalog.test.ts`, 8 tests:

- the database offers exactly the app's messages and gestures, in the same order, all switched on and rated `general`;
- every category of the brief has messages;
- every message and gesture has a text in every language, and every category a name;
- nothing suggestive in any language;
- quick replies are conversation messages, at most three, and leave out what the player has just sent;
- only known ids are messages: anything else is shown as unknown, not as its text;
- a history reads in each player's language, and changing language changes the words, not the history.

`tests/oldRecords.test.ts`, 4 new tests on the nightly clean-up: requests nobody took up, 30 days after; conversations a year after they end, and messages after a year; everything in a match 30 days after it ends, its game room included; nothing between two players while either has an open report.

### Changed

- `tests/restrictions.test.ts`, which sorts every function players can call by how it treats a suspended player, has the 9 new ones: 5 refused (asking, accepting, sending and the two reading functions), 2 that touch only the player's own things (withdrawing, marking read), and 2 safety ones that always work (declining, ending). A suspended player's requests and interactions are checked to be closed.
- `tests/access.test.ts` counts 37 player functions instead of 28, lists the 3 new tables among those players can't read, and checks the new private functions are out of reach.
- `tests/database.ts` gained a helper that makes a match.

## At the same instant

The PGlite tests run one request at a time. Requests that really arrive together were tested on a throwaway **Postgres 17.12 server** on this computer, set up with Supabase's roles, the migrations applied by `postgres`, which isn't a superuser, and discovery switched on in that copy only. Each player had their own connection, as separate phones would, and each request held its transaction open a moment, so the others had to run while it was uncommitted.

|   # | What                                                                                     | Rounds | Result                                                                     |
| --: | ---------------------------------------------------------------------------------------- | -----: | -------------------------------------------------------------------------- |
|   1 | Both players asking for the same thing at once, each kind                                |     45 | One interaction each time, started; one room for games                     |
|   2 | The same request 10 times at once, then the same acceptance 10 times                     |     15 | One interaction, accepted once, one room for games                         |
|   3 | Accepting while the request is withdrawn                                                 |     45 | Exactly one of the two happens; a room only if accepted                    |
|  3b | Accepting and declining (twice) at once                                                  |     30 | One answer wins; the others are told it's taken                            |
|   4 | Blocking while an interaction is asked for or accepted                                   |     45 | The block always wins; nothing stays open                                  |
|   5 | A suspension while an interaction is asked for, accepted or used                         |     45 | Nothing of theirs stays open                                               |
|   6 | 10 messages sent as the conversation ends                                                |     30 | Each is stored and acknowledged, or refused; none after the end            |
|   7 | Deleting an account during an interaction                                                |     30 | The account and everything of the interaction go; nothing is left half-way |
|   8 | Both players asking for a game 5 times each, then accepting 5 times, at once             |     15 | One interaction and one room                                               |
|   9 | The same message 8 times at once, and again later; then ending 3 times and reading twice |     15 | Stored once, the same id each time                                         |
|  10 | Leaving the room as the game is ended, the match removed or a suspension recorded        |     45 | The game and its room both end                                             |

Then:

- **A stranger** can read, send, accept and end nothing, and no player can write the tables directly.
- **No contradictory state** was left in the database, across 303 interactions and their messages: no two open of a kind in a match, nothing open in an ended match, between blocked players or with a suspended one, no game without its room, no room open after its game ended, no room with other players, no room for a conversation, no message out of place or of the wrong kind, nothing between players who aren't the match's.
- **No deadlocks.**

**What it found.** The first version of the migrations had **19 deadlocks** in one run: between accepting and declining, between ending and a suspension, between a suspension and a new request, and, after those were fixed, between ending and deleting an account. Two requests each waited for something the other held. All were fixed by taking locks in one order everywhere, described in [interactions](interaction-system.md#taking-turns), and by `delete_account` locking the profile first. Afterwards the whole script ran three times in a row with no failures and no deadlocks, and again after the last change to the migrations.

**Network interruption and recovery**, the brief's last case, is in the browser: [Step 4 in the browser](#step-4-in-the-browser).

## Security review

A script applied the three migrations to a throwaway Postgres 17.12 server set up as Supabase is, as `postgres`, which isn't a superuser, on top of a copy with players, a game in progress, an invitation waiting, matches and reports. It then acted as each of Supabase's roles. All 61 checks passed:

**Data kept (9).** Every row of all 16 existing tables unchanged, column for column. No account added or removed. Nothing announced. Discovery still off. No age check added. The game in progress carries on. An invitation link sent before Step 4 still opens a room, from its invitation. Players still see their own rooms, but not the new column.

**Who may do what (16).** Players gain exactly the 9 functions; the secret key gains only reading the 3 new tables, and can run none of the new functions; logged-out visitors gain nothing; nothing is taken from anyone. Row level security on every table, the new ones included, with no policies on them. All 87 functions have an empty, fixed search path. The 9 new ones run as `postgres`, which isn't a superuser. All 24 new functions name every table with its schema. No private function can be run by a player or a visitor. Players and visitors can't read any of the 3 tables directly. The secret key can read them, and write none. Logged out, no interaction function can run. A player can't change where a room came from.

**Discovery off, as it is live (3).** Asking, listing and reading are refused, even for a verified player with a match.

**Discovery on, in that copy only (10).** Asking makes a request; the asker can't accept it; nobody else can, or find out it exists; accepting and sending from the list work; free text, a gesture in a conversation and ids not in the list are refused; another match can't be asked in or read; a page can't be over 50; unverified players have no interactions at all, and can't verify themselves.

**Live updates (3).** Every update is `{}`. A player can read only their own channel. Only the two players are told.

**Safety (8).** A report from the conversation keeps which one. A block ends the conversation, and the blocked player can no longer read it or see it was there. A game interaction opens a room; a suspension ends the game and closes the room; the suspended player can't ask, or be asked. Deleting an account takes its interactions, messages and rooms.

**Undoing (12).** [`rollback.sql`](rollback.sql) runs as `postgres`, in one transaction. The invitation's room stays; the game interaction's room goes; the report stays, as a match report. Afterwards the tables (57), columns (118), column rights (880), functions (63), rules (10), triggers (12), constraints (100) and indexes (41) are exactly as before Step 4. Step 4 applies again cleanly.

**Found and fixed:** the secret key could run the 9 new functions, through Supabase's default rights, as in Step 3. The migration now takes that away.

## The guides' SQL

Every SQL block in [applying the migrations](applying-migrations.md), [validating on a test project](test-project-validation.md) and [security and privacy](security-and-privacy.md#for-moderators) was taken from the files as written and run, in the guides' order, on a throwaway Postgres 17 server set up as Supabase is, as `postgres`, with three made-up `@example.com` players, a game in progress and an invitation waiting, as on the live project. All 24 checks passed:

- **Step 1**'s counts, with discovery off. **Step 9**: all 17 rows `true`. **Step 10**: the same counts.
- **Step 11**: "Finished: 28 passed, 0 failed. Nothing was saved."; afterwards the counts are the same, and the game carries on.
- **The test project's part 1** lists the made-up players. **Part 6** refuses to run, and changes nothing, on a database with an account that isn't `@example.com`; on the right one, it records the three made-up age checks and switches discovery on; run twice, it records nothing more. The request made to look 25 hours old has expired. "What's stored" shows ids, and every live update `{}`. **Part 7** switches discovery off.
- **Query 7** lists a reported conversation's messages, oldest first, as ids, with who sent each; nothing for another report.
- **Rolling back**: after `rollback.sql`, Step 3's own checklist passes again, apart from row 11, because that copy has made-up age checks, as the test project will. The invitation's room and the report stay. Step 4 then applies again, and its checklist passes.

The PowerShell commands weren't run: they talk to a real Supabase project.

## Step 4 in the browser

Chrome 159, through Playwright, with two synthetic players on two phone-sized screens (390 × 844): **Ana**, reading the app in Brazilian Portuguese, and **Ben**, in English. The app was the production build, served on a local address. Supabase was a local stand-in running the project's real migrations in an in-memory Postgres, which simulates logins and Realtime, sends each update with its real event name and an empty message, and refuses to let a player join another's channel. Discovery was on there. All 57 checks passed:

- **The match screen:** "Façam algo juntos", with the three kinds, and nothing unavailable offered.
- **Asking and being asked:** Ana asks Ben to chat, and sees she's waiting, and until when; focus moves to "Retirar pedido". Ben, elsewhere in the app, is told, and the Matches link counts it, for screen readers too. **View** leads to the match, where Ben accepts and the conversation opens, empty, inviting a first message. Ana is told he accepted.
- **Each in their own language:** Ben sends "Hello!" from the quick replies; Ana is told, opens it, and reads "Olá!". The database holds only `greetings.hello`. Ana's quick replies answer Ben. The categories are tabs, and the arrow keys move between them. Ana sends "Como você está?" by keyboard; Ben, with the conversation open, reads "How are you?" without a notice. His reading is noted for his own devices; Ana sees no read receipt.
- **Changing language:** Ana switches to Español: "¡Hola!", "¿Cómo estás?", the same messages, and nothing stored or changed.
- **Refreshing and reconnecting:** after a reload, Ana's history and choices come back. With the live updates down, Ana sends a message; once they're back, Ben has it. Offline, Ben's message says "Not sent." with **Try again**; back online, it's sent once and stored once.
- **Gestures:** Ana asks to swap gestures; Ben accepts from the notice; Ben waves, and Ana sees "Aceno".
- **The card game:** Ben invites Ana; Ana accepts and goes straight to a private room; Ben is told "Ana accepted. Your room is open.", and **View** takes him there. One room, from the interaction, and no invitation-link notice as well. In the room, a message from Ana doesn't interrupt Ben's game. Ana ends the game from the match: the room closes for Ben. Out of the room, Ben finds the message that came during the game.
- **Ending and blocking:** Ana ends the conversation; Ben's screen says they're no longer chatting; the history stays readable, and nothing more can be sent. Ben blocks Ana from the conversation and goes back to Matches, which says so; after a refresh, Ana's conversation is gone, as if the match had been removed. Nothing is left open.
- **Live updates' privacy:** every update was empty; only Ana's and Ben's own channels were used; joining someone else's was refused.
- **Sizes:** screenshots at tablet (820 × 1180) and desktop (1440 × 900) sizes.
- **Accessibility:** see [below](#accessibility).
- **Logging out:** Ana's channel is left, nothing of hers is shown, and her app asks for nothing more. No errors in either page.

### Accessibility

axe-core 4, run in each page for WCAG 2.1 A and AA and its best practices, colour contrast included, found **nothing** on the match screen, the conversation, the gestures and the Matches list, each at 390 and 1440 pixels wide.

Not done: a screen reader, such as NVDA, TalkBack or VoiceOver, wasn't used. The roles, names and live regions it relies on were checked by axe and by the keyboard tests.

## Keyboard only

Two more players, **Cara** in English and **Dan** in Spanish. After logging in, only Tab, Shift+Tab, the arrow keys, Home, End and Enter. All 26 checks passed:

- Cara tabs to "Ask to chat" and presses Enter; focus lands on "Withdraw request". Dan tabs to "Aceptar" in the conversation card: the conversation opens.
- The history can be reached with Tab. Dan sends "¡Hola!" from the quick replies. Tab reaches the selected category; the arrow keys, Home and End move between categories and wrap; Tab goes on into the messages, and Enter sends "¡Buenos días!". Cara reads both in English.
- From the conversation screen, Dan invites Cara to play; focus lands on "Retirar solicitud". Cara accepts from her conversation screen and is in the room; Dan is told, and **Ver** takes him there. Both say they want to play: the game starts.
- Dan ends the conversation: it asks first, with focus on the safe answer, "Seguir"; Enter keeps it, and focus goes back to the End button. Ending it for real moves focus to "Pedir para conversar", which takes the messages' place.
- The report form opens with Enter; Tab reaches the reasons and "Cancelar"; cancelling puts focus back on "Denunciar".
- Cara ends the game from the match screen: the room closes, and focus moves to "Invite to play".

## Without the Step 4 migrations

The new build, against a database with only the 21 migrations applied today, discovery off and no age checks, as on the live project. All 17 checks passed: none of Step 4 is there; Ana and Ben log in and land on Play; Matches says it comes with discovery; a match's address, and its conversation's and gestures', say the match isn't available; Ben accepts Ana's invitation link and a room opens from it; Ana is told and goes to the room; both say they want to play and the game starts; Ana's invitations list the room; Profile opens. The app called none of the new functions, no request to the database failed, and there were no errors.

This check found a real problem, now fixed: the new build asked for the rooms' new column, which a database without Step 4 doesn't have. On the live project, that would have broken the list of rooms until the migrations were applied. The app no longer asks for it, and players aren't given it.

## Step 3, again

Step 3's own screens, on the new build, with discovery on in the stand-in. All 13 checks passed: Ana logs in and lands on Discover; she likes Ben with the button; Ben logs in and likes her back; the pop-up appears for both at once; "See match" opens the match, with Remove, Block, Report and the new section; Ana's Matches list has Ben; Ben removes the match, and it disappears from Ana's list without reloading; Profile's discovery settings save; the Safety section lists nothing; no errors.

Milestone 1's invitations and game, and Step 2's settings, were checked in [the run without the Step 4 migrations](#without-the-step-4-migrations) and by the 147 earlier automated tests.

## The brief's test list

|   # | The brief asks                                | Where it's tested                                                                                      |
| --: | --------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
|   1 | An eligible match can request an interaction  | Automated tests, browser                                                                               |
|   2 | Unmatched players can't                       | Automated tests, security review                                                                       |
|   3 | An interaction requires acceptance            | Automated tests, browser, keyboard                                                                     |
|   4 | Duplicate requests are handled                | Automated tests; concurrency 1, 2, 8                                                                   |
|   5 | Declined, cancelled and expired               | Automated tests; concurrency 3, 3b; the guides' SQL (expiry)                                           |
|   6 | Only participants can access conversations    | Automated tests, security review, concurrency ("a stranger")                                           |
|   7 | Predefined messages are delivered             | Automated tests, browser, keyboard                                                                     |
|   8 | Arbitrary text is refused                     | Automated tests, security review                                                                       |
|   9 | Each player sees their own language           | Catalog tests; browser (Portuguese and English); keyboard (English and Spanish)                        |
|  10 | Changing language keeps the history           | Catalog tests, browser                                                                                 |
|  11 | Realtime notifications synchronise            | Automated tests (who's told), browser                                                                  |
|  12 | Refreshing restores the conversation          | Browser                                                                                                |
|  13 | Reconnecting restores missed messages         | Browser                                                                                                |
|  14 | Blocking prevents further interaction         | Automated tests, concurrency 4, security review, browser                                               |
|  15 | Suspension prevents further interaction       | Automated tests, restrictions test, concurrency 5 and 10, security review                              |
|  16 | Unverified players can't bypass eligibility   | Automated tests, security review, the guide's step 11                                                  |
|  17 | Removing a match prevents further interaction | Automated tests, concurrency 10, Step 3 again (browser)                                                |
|  18 | Account deletion handles related records      | Automated tests, concurrency 7, security review                                                        |
|  19 | Card games can be requested and played        | Automated tests, browser, keyboard                                                                     |
|  20 | Simultaneous game requests make one room      | Concurrency 1, 2 and 8                                                                                 |
|  21 | Anonymous requests are refused                | Access test, security review, the guide's step 11                                                      |
|  22 | Rate limits work                              | Automated tests                                                                                        |
|  23 | Keyboard accessibility                        | Keyboard only, 26 checks                                                                               |
|  24 | Responsive layouts                            | Screenshots at 390, 820 and 1440 pixels; axe at 390 and 1440                                           |
|  25 | Earlier features still work                   | 147 earlier tests; without the Step 4 migrations; Step 3 again                                         |
|  26 | Production discovery stays off                | Nothing was run against the live project; the security review and checklist check the switch stays off |

## Bugs found and fixed

In this step's own work, before it was handed over:

1. **Deadlocks** between requests at the same instant, 19 in one run: fixed by one lock order. See [at the same instant](#at-the-same-instant).
2. **The secret key could run the new player functions**, through Supabase's default rights: taken away.
3. **The rooms list would have broken** if the new build was deployed before the migrations: fixed. See [without the Step 4 migrations](#without-the-step-4-migrations).
4. **Focus was lost after ending** a conversation or a game: it now moves to the Ask button that takes the End button's place.
5. **The card game couldn't be asked for from the conversation screen**, which the brief mentions: added.
6. **Quick replies offered what the player had just sent:** they don't now.
7. **A short conversation sat at the top of a tall, empty box:** messages now start from the bottom, like a chat, and the history is shorter on phones so the choices are in view.

## Screenshots

All show synthetic players on the local stand-in. Taken in Chrome with animations off.

| Screen                                               | File                                                                               |
| ---------------------------------------------------- | ---------------------------------------------------------------------------------- |
| The match screen, phone, Portuguese                  | [match-options-phone-pt.png](screenshots/match-options-phone-pt.png)               |
| The match screen, tablet, Portuguese                 | [match-options-tablet-pt.png](screenshots/match-options-tablet-pt.png)             |
| The match screen, desktop, Portuguese                | [match-options-desktop-pt.png](screenshots/match-options-desktop-pt.png)           |
| A request, as a notice elsewhere in the app, English | [notice-request-phone-en.png](screenshots/notice-request-phone-en.png)             |
| A conversation, phone, Portuguese                    | [conversation-phone-pt.png](screenshots/conversation-phone-pt.png)                 |
| The same conversation, phone, English                | [conversation-phone-en.png](screenshots/conversation-phone-en.png)                 |
| The same, after switching to Spanish                 | [conversation-phone-es.png](screenshots/conversation-phone-es.png)                 |
| A conversation, tablet, Portuguese                   | [conversation-tablet-pt.png](screenshots/conversation-tablet-pt.png)               |
| A conversation, desktop, Portuguese                  | [conversation-desktop-pt.png](screenshots/conversation-desktop-pt.png)             |
| After the other player ended it, English             | [conversation-ended-phone-en.png](screenshots/conversation-ended-phone-en.png)     |
| Friendly gestures, English                           | [gestures-phone-en.png](screenshots/gestures-phone-en.png)                         |
| The room opened from a match, English                | [game-room-from-match-phone-en.png](screenshots/game-room-from-match-phone-en.png) |
| The Matches list, with a new message, English        | [matches-unread-phone-en.png](screenshots/matches-unread-phone-en.png)             |

| Phone                                                                  | Tablet                                                                   | Desktop                                                                    |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| ![The match screen on a phone](screenshots/match-options-phone-pt.png) | ![The match screen on a tablet](screenshots/match-options-tablet-pt.png) | ![The match screen on a desktop](screenshots/match-options-desktop-pt.png) |

## Not tested

- **A real Supabase project**: its roles and settings, the CLI's push, the SQL editor, the Security Advisor, Supabase Realtime and generated types. The [test project procedure](test-project-validation.md) does all of these, once you approve it.
- **The live project:** nothing was applied, read or changed there.
- **Physical devices** and the Android and iOS apps.
- **A screen reader.**
- **Two devices logged in as the same player**, beyond the database telling both: the app's own handling of that was not run in a browser.
- **Rate limits and expiry in the browser:** tested in the database only.
- **Push notifications:** none exist, as the brief said.
