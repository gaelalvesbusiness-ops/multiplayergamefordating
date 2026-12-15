# Testing report

Milestone 2, Step 6. Written on 15 December 2026, for the client and developers.

> **Update, Step 7 (15 December 2026).** The test project later showed a problem these tests couldn't: the area's two lookups failed through the API, which runs stable functions read-only. It was fixed in Step 7, and the tests now run functions as the API does ([Step 7's testing report](../step-7/testing-report.md#the-area-failed-through-the-api)).

What was tested for the 18+ area and themed experiences, how, and what wasn't. **Everything here ran on this computer.** Nothing was tested on the test project or the live project, because the brief said not to apply the migrations anywhere, and not to touch the test project without approval. Every player in every test is made up, with an `@example.com` address. Every age check is a made-up one, recorded in a throwaway copy, as the trusted service would.

## Where things stand

| What                                        | Result                                                                                                                                            |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm test`                                  | 299 tests, all pass. 23 are new for Step 6                                                                                                        |
| `npm run check` (types, lint, format)       | Passes                                                                                                                                            |
| `npm run build`                             | Passes                                                                                                                                            |
| The server function's `deno check`          | Passes; the function is unchanged                                                                                                                 |
| The security review                         | 123 checks, all pass                                                                                                                              |
| The concurrency tests                       | Step 6's 13 races and the invariants pass, with no deadlock, in three runs with the final migrations; Steps 4 and 5's pass on the Step 6 database |
| The guides' SQL                             | 33 checks, all pass                                                                                                                               |
| Step 6 in Chrome                            | 63 checks, all pass; no accessibility findings                                                                                                    |
| The Step 5 build on the Step 6 database     | 15 checks, all pass                                                                                                                               |
| The new build without the Step 6 migrations | 11 checks, all pass                                                                                                                               |
| Steps 4 and 5 in Chrome, again              | 254 checks with the new build and 254 with the Step 5 build, all pass                                                                             |
| The test project                            | **Not done.** Needs your approval ([the procedure](test-project-validation.md))                                                                   |
| The live project                            | **Not done.** Not to be done without your approval                                                                                                |
| Physical phones, iOS and Android builds     | **Not done.** For Step 7                                                                                                                          |

Every result here is from the final version of the two migrations, after the last of the [bugs found and fixed](#bugs-found-and-fixed).

## Automated tests

`npm test` runs every test in `tests/` with Node's test runner, on PGlite: Postgres in memory, with the project's 29 migrations applied in order. 299 tests, all pass, in about a minute.

### New

`tests/experiences.test.ts`, 20 tests:

| Test                                                                                                                      | Checks                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| the area starts switched off, asks for a recent high-assurance check, and has six non-explicit themes                     | The switch, the settings, the themes' rules, the ratings                                                                             |
| only a recent high-assurance check from the trusted service lets a player in, never a typed date of birth                 | No check, a basic one, an old one, an expired or revoked one, and a date of birth at sign-up, all refused; a fresh strong one counts |
| players agree to the current guidelines to enter, and can leave whenever they like                                        | Old versions refused, agreeing twice records one, leaving works whatever the switch                                                  |
| preferences are private: a match sees only the themes both chose, and nothing of anyone who hasn't opted in               | Only shared themes; nothing about a player not open to invitations; the same answer whatever the reason                              |
| an experience starts only once both have agreed to it, and accepting any other way is refused                             | Asking records only the asker's consent; `accept_interaction` refused; old notices refused                                           |
| asking for the same theme at once is a yes from each; another theme waits for an answer                                   | One experience per match                                                                                                             |
| messages come only from the theme's categories, never typed text, and stop the moment either leaves                       | Other categories and kinds refused; repeats stored once; nothing after leaving                                                       |
| declining, cancelling or ending by any route withdraws consent; a decline makes the asker wait; asking is limited         | Each route marks the right consent; the cool-down; 3 a day per match                                                                 |
| a block, removing the match, a suspension or deleting an account ends an experience for both                              | Each closes it, with the right reason                                                                                                |
| switching the area off closes every experience at once, and leaving still works                                           |                                                                                                                                      |
| leaving the area ends its experiences and forgets the player's preferences                                                |                                                                                                                                      |
| losing the age check part-way stops messages, never leaving                                                               |                                                                                                                                      |
| a match's report that a player seems under 18 pauses them from the area until a newer check                               | And a report from someone who isn't a match doesn't                                                                                  |
| the area's report reasons are accepted, and nothing else is                                                               | Unknown reasons and contexts refused                                                                                                 |
| live updates are empty, on each player's own channel; preferences and agreements send none                                |                                                                                                                                      |
| experiences that took place are deleted 90 days after they end, with their consents and messages, unless a report is open |                                                                                                                                      |
| invitations that never started go after 30 days, as every request does                                                    | Declined, expired and cancelled                                                                                                      |
| players and the secret key can't reach the area's records directly                                                        |                                                                                                                                      |
| older app builds see an experience as a kind they skip, and one more feature                                              |                                                                                                                                      |
| on record, both consents come before the start, messages after it, and the end after them                                 |                                                                                                                                      |

And 3 more:

- `tests/messageCatalog.test.ts`: themed experiences have their own categories, each with messages, and the app knows every category; every theme offers only categories and activities the app knows, named in every language; the area's own texts are as non-explicit as its messages, in every language.

### Changed

Only to add Step 6 to them. No assertion was removed or loosened.

- `tests/access.test.ts`: the count of player functions goes from 54 to 67, for the 13 new ones. Added: players can't read or write the area's tables, or call its private functions, or hold its switch.
- `tests/restrictions.test.ts`: the area's functions added to the lists of what a suspended player is refused, and of what always works for them (leaving the area, withdrawing consent).
- `tests/database.ts`: the helper that records a made-up age check can record a strong one.

## At the same instant

`race-step6.mjs` runs the migrations on a real Postgres 17.12 server on this computer, as a role that isn't a superuser, and fires requests at the same moment from separate connections, each a different player or device. After each round it checks what's stored. It runs 281 rounds in 13 ways:

| Race                                                                                                       | Rounds | Result                                                                                   |
| ---------------------------------------------------------------------------------------------------------- | -----: | ---------------------------------------------------------------------------------------- |
| E1. Both asking for the same theme at once, 3 devices each                                                 |     20 | Exactly one experience, started, with both consents                                      |
| E2. Different themes asked for at once                                                                     |     20 | One request, waiting, with only the asker's consent                                      |
| E3. Accepting from 6 devices at once                                                                       |     20 | Started once, two consents, every answer "accepted"                                      |
| E4. Accepting while the asker withdraws, or the recipient declines elsewhere                               |     30 | Either it started with both consents standing, or it closed with the withdrawal recorded |
| E5. Accepting at the moment of a block, a removal, a suspension or a deletion                              |     40 | Nothing left open, whichever finished first                                              |
| E6. Asking at the moment of a block, a removal, a suspension or a deletion                                 |     30 | No request left open                                                                     |
| E7. Both leaving at once while both send                                                                   |     20 | It ends once, and no message is stored after it ended                                    |
| E8. One message from 4 devices at once while the other sends 3                                             |     15 | Stored once, and each of the other's once                                                |
| E9. Switching the area off while others ask, accept and send                                               |     15 | Once it's off, nothing is open anywhere                                                  |
| E10. Leaving the area at the moment of asking, being asked or accepting                                    |     24 | The player who left is in nothing open, with no agreement or preferences left            |
| E11. A match reporting a player as seeming under 18 at the moment that player asks or accepts              |     20 | Nothing left open for them                                                               |
| E12. Five requests at once in a match; leaving and agreeing twice at once                                  |  15, 8 | One request; at most one agreement standing each                                         |
| E13. Deleting an account while one of the player's own requests is half-way, step by step, both ways round |   6, 6 | The request finishes first, or fails once the account has gone; never a deadlock         |

Then, across everything stored: no match with two open experiences, none started without both consents, none open with a withdrawn consent, no request without the asker's consent, none open in an ended match or with a player who can't enter, no message outside its experience's time, no consent withdrawn before it was given, no agreement standing twice. Across the three runs with the final migrations, 696 experiences were made and 6,304 live updates sent, and none had any content. **No deadlocks** in any of them.

Step 4's and Step 5's own concurrency tests ran again on a database with Step 6 applied, with the final migrations: 15 checks and 25 checks, all pass, with no deadlocks. So the changed `start_interaction` didn't change how Step 4's interactions or Step 5's games behave at the same instant.

One outcome to know about: in E5, when a player accepts at the very moment their own account is deleted on another device, the acceptance fails with a database error (a missing player, `23503`) instead of one of the app's codes. Nothing is left behind. It's the same in every function since Step 3 that counts a player's requests, and is recorded in [known limitations](known-limitations.md).

## Security review

`security-step6.mjs` builds a throwaway Postgres 17.12 database as the live project is after Step 5: Supabase's roles, players, a card game, interactions, a Tic-tac-toe game, a report and a conversation with the companion. It applies Step 6 as `postgres`, which isn't a superuser, and checks 123 things, each as the role it's about. All pass:

| Part                                    | Checks | What                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------------------- | -----: | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Applying                                |      1 | Both migrations apply as `postgres`                                                                                                                                                                                                                                                                                                                                           |
| Data kept                               |     12 | Every row of the 29 existing tables unchanged, column for column, apart from the new switch and messages; the switch off and the four others too; the settings; nothing made up for existing players; no account or age check changed; nothing announced; six themes; 37 messages, all `general`                                                                              |
| Who may do what                         |     10 | Players gain the 13 functions and nothing else; the secret key, reading the themes; visitors, nothing; nothing taken away; no direct writes; row level security everywhere; no rules on the new tables; fixed search paths on all 147 functions; the 13 run as `postgres`; every table named with its schema; no private function reachable; the player always from the login |
| Reaching the tables directly            |     39 | Each new table refused to players and visitors; the secret key can't read agreements or preferences, make up consent, lower the requirements or add a theme; each of the 13 functions refused to visitors and to the secret key; the private functions refused to players                                                                                                     |
| Nobody can make themselves verified     |      2 | Players and visitors can't write an age check; the date of birth from sign-up isn't kept                                                                                                                                                                                                                                                                                      |
| Switched off, as live                   |      3 | Nothing new offered; the area unavailable; no agreement or request possible                                                                                                                                                                                                                                                                                                   |
| Who may enter (switched on in the copy) |      6 | A basic check, or none, isn't enough; agreeing refused without a strong one; then the guidelines; only the current version and an app language; in; a suspended player restricted                                                                                                                                                                                             |
| Preferences stay private                |      4 | Only the theme in common; nothing from a player not open; nothing for an outsider; only real themes, a bounded list                                                                                                                                                                                                                                                           |
| Consent                                 |     17 | Each refusal and record in [security and privacy](security-and-privacy.md#the-review); every live update `{}`; only the player reads their channel                                                                                                                                                                                                                            |
| Ending, at once, for both               |     15 | Leaving, a "not now", a suspension, a report that someone seems under 18, a block, leaving the area, switching off, deleting an account                                                                                                                                                                                                                                       |
| Undoing with `rollback.sql`             |     14 | One transaction; reports kept and relabelled; the experiences gone, the conversation kept; tables, columns, column rights, functions, rules, triggers, constraints, indexes, switches and messages exactly as before Step 6; Step 6 applies again                                                                                                                             |

## The guides' SQL

`guides-sql-step6.mjs` runs every SQL block in [applying the migrations](applying-migrations.md), [validating on the test project](test-project-validation.md), [security and privacy](security-and-privacy.md) and [themed experiences](themed-experiences.md), and `rollback.sql`, in the order a person would, on a throwaway Postgres 17.12 server set up as Supabase is, as `postgres`. 33 checks, all pass:

- **Applying:** the counts, before and after, the same; the checklist, all 15 rows true; the access test, "Finished: 46 passed, 0 failed. Nothing was saved.", and nothing saved; a card game in progress carries on.
- **The test project:** part 1 lists the made-up players and the switches; part 7 refuses to run where any account isn't made up, and changes nothing there; on a made-up project it records strong checks for Players 1 and 2 only, and only once, and switches on discovery, Tic-tac-toe and the area, and nothing else; "What's stored" shows the experience, its consents and messages, the agreements and preferences, and every live update empty; part 8 switches everything off.
- **Moderators:** query 8 lists a report from an experience, without who made it; query 9 shows its theme, both consents and both messages, marked reporter or reported player, and no typed text.
- **The switch:** off ends an open experience at once, with the reason `unavailable`; on lets players in again.
- **Themes:** the example theme is added, and players inside see it at once; switched off, it's still listed, marked off, and can't be chosen.
- **Rolling back:** Step 5's checklist passes again; the card game carries on; the report is kept as "other safety" from a match, with a note saying what it was; Step 6 applies again, and its checklist passes.

The first run found the guide's expected count for the access test wrong, 45 instead of 46. It's corrected.

## Step 6 in the browser

`s6-flow.mjs` runs the new build in Chrome (through Playwright), against a stand-in for Supabase on this computer: the project's own migrations on PGlite, with a stand-in for Realtime. Two made-up players, Bea in English and Caio in Spanish, then Duda in Portuguese. 63 checks, all pass, with no errors in the pages or their consoles:

- **Switched off:** no way into the area from Matches or the match; `/area` says it isn't open, with who can enter and the privacy notes, and no themes.
- **Without a strong check:** the area asks for one and says the app can't do it yet. Nothing on the page lets a player mark themselves verified: its main part has no button at all. No agreement recorded.
- **The guidelines:** entering without ticking the box says why and records nothing; ticking it opens the area, with preferences off until the player chooses; one agreement, this version, in English; six themes, each with its name, description and what it offers; choosing "open" with no theme says to choose one.
- **Inviting, with consent:** only the theme in common, with the consent notice; inviting without agreeing is refused and sends nothing; one invitation, with only the asker's consent; Caio's Matches says an invitation is waiting, live; Caio sees the same notice in Spanish; accepting without agreeing is refused; Caio agrees and goes straight to the experience; it started with both consents; Bea's card says it's on, live.
- **In the experience:** the theme's own categories, never game invitations, with Boundaries among them; arrow keys move between categories, as tabs do; a message reaches the other player live, in their language; a refresh keeps it as it was; a message sent while the other was offline arrives when they're back; every live update was empty; reporting offers the area's reasons, and Escape leaves it with focus back on Report; a consent report is private and tied to the experience; leaving, after confirming, ends it for both at once, with the leaver's consent withdrawn.
- **A "not now":** the asker is told only that, with no reason; asking again straight away is refused, saying to wait.
- **Layouts:** the area and the experience at 390, 662, 820 and 1440 pixels wide: nothing wider than the screen.
- **Leaving the area:** told so, and asked to agree again to come back; preferences deleted and the agreement withdrawn; the match no longer offers that player any theme.
- **Switching off part-way:** the open experience ends at once, live, and the area says it isn't open; nothing is left open.
- **Portuguese:** the guidelines and the area in Portuguese; no text missing in any of the three languages.

### Accessibility

axe-core, with every WCAG 2.1 A and AA rule and its best practices, on seven pages: the area switched off, verification needed, the guidelines, inside, the match with the themed experience, the experience, and the area in Portuguese. **No findings on any.** Keyboard use was checked for the category tabs and the report dialog. Every screen was run with reduced motion, as the client's machine has it.

## Older builds

`s6-compat.mjs` runs the **Step 5 build** against a database with Step 6 and an open experience in it. 15 checks, all pass:

- Matches lists both of a player's matches, with no unread count or notice from the experience;
- the match page offers what it always did, and nothing of the experience;
- an ordinary conversation in the same match works while the experience is on, and shows only its own messages; the experience is untouched;
- a report from the match with an old reason is accepted;
- blocking with the old build ends the experience;
- deleting the account from the old build takes its experiences, consents, agreement and preferences.

After the account was deleted, its page asked for its interactions once more and was refused, as for any deleted account. Nothing else was refused.

[Compatibility screenshots](compatibility-screenshots/) shows the old build's Matches and match page with experiences in the database. The Milestone 1 Android builds use none of Step 4's interactions at all, so experiences can't reach them.

## Without the Step 6 migrations

`s6-without.mjs` runs the **new build** against a database with Step 5 and without Step 6, as the live project is now, with every switch off. 11 checks, all pass:

- players log in and land on Play; Matches has no way into the area; typing `/area` says the area isn't available, with nothing to agree to;
- an invitation link opens a card room, and the game starts;
- with discovery and Tic-tac-toe on, in that copy only: a match offers what Step 5 does, Tic-tac-toe included, and no themed experience; a conversation works;
- **the app asked for nothing of Step 6,** except once when `/area` was typed. The database refused that request, as it doesn't have the function yet, and the page said the area isn't available. No other request was refused, and no page had an error.

So the new build can go out before or after the migrations.

## Steps 4 and 5, again

Step 4's and Step 5's browser suites ran again on a database with Step 6, first with the new build, then with the Step 5 build:

| Suite                                                     | Checks | New build | Step 5 build |
| --------------------------------------------------------- | -----: | --------- | ------------ |
| Step 5's flow: Tic-tac-toe, the companion, two players    |     64 | Pass      | Pass         |
| Step 5's keyboard                                         |     26 | Pass      | Pass         |
| Step 5's consent                                          |     31 | Pass      | Pass         |
| Step 5's reloading and reconnecting                       |     10 | Pass      | Pass         |
| Step 5's build without Step 5's migrations                |     10 | Pass      | Pass         |
| Step 4's flow: requests, conversations, gestures          |     57 | Pass      | Pass         |
| Step 4's keyboard                                         |     26 | Pass      | Pass         |
| Step 4's regression: Milestone 1, invitations, card games |     13 | Pass      | Pass         |
| Step 4's build without Step 4's migrations                |     17 | Pass      | Pass         |

Milestone 1's own browser test wasn't run: it runs against the test project, which the brief said not to touch.

## The build

- `npm run format` and `npm run check`: the types, ESLint and Prettier pass.
- `npm run build`: passes.
- `deno check` on `supabase/functions/ai-companion/index.ts`: passes. The function, the classifier and the companion's instructions are unchanged in Step 6.

## The brief's test list

| The brief asked to test                                                         | Where                                                                                  |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Entry only with a strong, recent check from the trusted backend                 | `experiences.test.ts`, the security review, the browser flow                           |
| No self-declared age, CPF or self-verification                                  | The same; and the access test in the guide                                             |
| Made-up checks only for made-up players, only in throwaway copies               | Every test; part 7 of the test-project procedure refuses otherwise                     |
| The themes: configurable, non-explicit, in three languages                      | `experiences.test.ts`, `messageCatalog.test.ts`, the guides' SQL (adding and retiring) |
| Rooms only within an active match, after both accept; one per request           | `experiences.test.ts`, E1 to E3, E12, the browser flow                                 |
| Leaving, blocking and reporting from a room                                     | `experiences.test.ts`, the security review, the browser flow                           |
| Recovering after a refresh or a lost connection                                 | The browser flow                                                                       |
| Never moving a player without their choice                                      | The browser flow: only the one who accepts goes to the room                            |
| Consent per experience, withdrawable, never forced, no reason shown             | `experiences.test.ts`, E4, E7, the security review, the browser flow                   |
| Limits and cool-downs                                                           | `experiences.test.ts`, E12, the browser flow                                           |
| Minimal records, and how long they're kept                                      | `experiences.test.ts` (retention), the security review                                 |
| Preferences: opt-in, private, nothing inferred                                  | `experiences.test.ts`, the security review, the browser flow                           |
| The AI companion's safeguards unchanged                                         | Its tests pass unchanged; its files are unchanged; `deno check`                        |
| Reports: the reasons, private, limited, the reporter never revealed, blocking   | `experiences.test.ts`, the security review, the browser flow                           |
| No moderation records through player functions                                  | The security review, the access test                                                   |
| Additive migrations; foreign keys, indexes; account deletion; rollback          | The security review, the guides' SQL, `experiences.test.ts`                            |
| Row level security, least privilege, fixed search paths, nothing for visitors   | The security review, the checklist, the access test, `access.test.ts`                  |
| Real races; no duplicate rooms; nothing sensitive broadcast                     | E1 to E13 and the invariants                                                           |
| Three languages                                                                 | `messageCatalog.test.ts`, `i18n.test.ts`, the browser flow                             |
| The look, keyboard, focus, reduced motion, screen readers                       | The browser flow, axe-core                                                             |
| The switch off; the four others off; no test replies or made-up records on live | The security review, the checklist                                                     |
| Older builds, and regression                                                    | The Step 5 build on the Step 6 database; Steps 4 and 5's suites                        |

## Bugs found and fixed

All found by the concurrency tests, before anything was applied anywhere. Each fix was then run again through every test in this report.

- **E9:** a request or an acceptance under way when the area was switched off could finish after the switch-off had closed everything, and leave an experience open. Fixed with the area's switch lock: asking and accepting hold it shared, switching off holds it exclusively.
- **E10:** a request could slip in as the player left the area, leaving them in an open experience. Fixed: leaving locks the player's profile for update, as a suspension does.
- **E11:** a request could slip past a report that the player seems under 18. Fixed the same way, in the trigger that pauses them.
- **E7, and the order on record:** an experience's start, its messages and its end were stamped with Postgres's `now()`, the time each transaction _began_. Under load, a message sent just before an experience closed could carry a later time than its end, and a start could carry an earlier time than the consent it needed. Fixed by stamping each with the clock when it happens.

- **E5, and E13: deleting an account at the same moment as one of the player's own requests.** The final run of the concurrency tests found a deadlock, once in 40 rounds of E5: a player accepted an experience on one device while deleting their account on another. Postgres stopped the deletion, so nothing was lost or left inconsistent: the account stayed, and the player would have seen an error and could try again. The two earlier runs hadn't met it, so E13 was written to make it happen step by step, without relying on timing. It runs the two steps a request such as `accept_experience` begins with, counting itself and then locking the two players, one at a time in one transaction, and deletes the account in between. Without the fix, all 6 such rounds deadlocked, whether the player's count for that kind of request was new or not.
  - **The cause:** a request counts itself first, then locks the two players. Deleting an account locked the profile first, then, through the cascade, the player's counts (and, for a count that's new, the account's row, which the new count points to). Each waited for what the other held.
  - **Not new in Step 6:** `delete_account` has locked the profile first since Step 4, and Step 4's requests count themselves first too, so the live project has the same gap. There, with discovery off, interactions can't be asked for or accepted, so the case the tests found can't happen. Whether a block or a report made at the very moment the same player deletes their account could meet it wasn't tested. The fix covers every counted request once Step 6 is applied.
  - **The fix,** in the second migration: every request now holds a gate for its player, shared, from the moment it counts itself, and deleting an account takes that gate exclusively before anything else. So a request that has counted itself finishes first, and one that comes later waits until the account has gone, then fails. Two functions change for it, `private.take_allowance` and `delete_account`, each by one statement, and `give_area_agreement` now counts itself before locking the player, as every other request does. `rollback.sql` puts both functions back as they were.

And one wrong expectation in the test itself: **E4** expected a consent from a recipient who declined, who never gave one. The test was corrected; the code was right.

## Screenshots

From the browser flow, in [screenshots](screenshots/), all with made-up players:

| File                                       | What                                                 |
| ------------------------------------------ | ---------------------------------------------------- |
| `area-switched-off-phone.png`              | The area while it's switched off                     |
| `area-verification-needed-phone.png`       | Asking for a strong check                            |
| `area-guidelines-phone.png`                | The guidelines, in English                           |
| `area-guidelines-pt-BR-phone.png`          | The guidelines, in Portuguese                        |
| `area-inside-phone.png`                    | Inside: preferences and themes                       |
| `area-inside-es-phone.png`                 | Inside, in Spanish                                   |
| `area-inside-pt-BR-phone.png`              | Inside, in Portuguese                                |
| `area-inside-662.png`                      | Inside, 662 pixels wide                              |
| `area-inside-tablet.png`                   | Inside, on a tablet                                  |
| `area-inside-desktop.png`                  | Inside, on a computer                                |
| `match-experience-option-phone.png`        | The match, offering a theme, with the consent notice |
| `match-experience-invitation-es-phone.png` | An invitation, in Spanish                            |
| `match-experience-declined-phone.png`      | After a "not now"                                    |
| `experience-phone.png`                     | In the experience                                    |
| `experience-es-phone.png`                  | In the experience, in Spanish                        |
| `experience-ended-phone.png`               | After it ended                                       |
| `experience-ended-662.png`                 | Ended, 662 pixels wide                               |
| `experience-ended-tablet.png`              | Ended, on a tablet                                   |
| `experience-ended-desktop.png`             | Ended, on a computer                                 |

## Not tested

- **On Supabase:** the test project and the live project. Supabase's own Realtime, roles, Security Advisor, and generated types. [The procedure](test-project-validation.md) covers them, once you approve it.
- **On phones:** real devices, the iOS and Android builds, two physical devices for one player. For Step 7.
- **With screen readers:** the pages have the roles, names and live regions axe-core checks, but no one has used them with VoiceOver, TalkBack or NVDA.
- **With a real age-verification provider:** there isn't one yet. Every strong check in the tests is made up.
- **Milestone 1's browser test,** which runs against the test project.
- **The texts, by native speakers:** the Portuguese and Spanish are the developer's, and the consent wording is provisional.
