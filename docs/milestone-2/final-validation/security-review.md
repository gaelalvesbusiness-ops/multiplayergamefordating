# Security review

Milestone 2, final validation. Written on 15 December 2026, for developers, and for the client's or a reviewer's security questions.

This page reviews all seven steps together, as Section 11 of the brief asked. It covers who can reach what, how each rule is enforced, and where it was tested. "Locally" means on this computer, on Postgres 17.12 set up the way Supabase is. "Test project" means on `multifulgame-test`, through Supabase itself. Nothing was tested on the live project in this phase.

**No problem was left open.** The review found one real bug, the area's two lookups failing through the API, which wasn't a security hole but was a failure. It also found four possible deadlocks during deletions. All were fixed in Step 7 and tested again.

## How the app is protected

- **The database decides.** Every table has row level security.
  - Players read and change data only through functions that run as their owner. Each function works out who's asking from the login, never from an argument, and checks what they may do.
  - Players' direct rights are few, and limited by column and by row policies:
    - reading and changing a few columns of their own profile, such as the username, avatar and language;
    - reading a few columns of the rooms, invitations and cards of the games they're in, and the public parts of other profiles that the policies allow.
  - They can't insert or delete rows anywhere directly, and nobody has unrestricted read or update rights on profiles.
  - The app's code isn't trusted: everything it shows, the database would refuse to do for the wrong person.
- **Private helpers** live in the `private` schema, which the API can't reach.
- **Every function** has an empty, fixed search path, and names every table with its schema.
- **Switches** for discovery, Tic-tac-toe, the companion, its provider and the 18+ area are enforced in the database. With a switch off, the functions behind it refuse, whatever the app asks.
- **Secrets** stay on the server. The app has only the publishable key. The AI provider's key is a Supabase secret, read by the server function alone. No `VITE_` setting holds a secret.

## By area

| What the brief asked to test         | How it's enforced                                                                                                                                                                                                   | Where it was tested                                                                                                                                                                                                                        |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Anonymous access**                 | Logged-out visitors can run no player function and read no table, apart from what Milestone 1's login needs.                                                                                                        | Locally: every step's security review, and the access test, which checks every player function needs a login (68 functions). Test project: the guides' access tests, 46 checks for Step 6 and 21 for Step 7, each refused when logged out. |
| **Authenticated player permissions** | Functions only; no table rights beyond the player's own profile columns. The secret key reads only what moderators need (the themes), and changes nothing new.                                                      | Locally: the security reviews compare every right before and after each step. Step 7 gave players one function, `get_match_game_history`, and nothing else. Test project: both checklists' rights rows.                                    |
| **Cross-user access**                | Each function checks the player is part of the match, the room, the conversation or the experience. Someone outside is told only that it doesn't exist.                                                             | Locally: automated tests for each step; Step 7's history refuses a stranger and a player of another match. Test project: the history refuses a player outside the match.                                                                   |
| **Moderator permissions**            | Moderators use the dashboard's SQL editor, which sees everything, so only people trusted with the whole database should moderate (D16). Reports and moderation records can't be read through the API by anyone.     | Locally: players can't read reports, suspensions or the underage pauses; the secret key can't either, except the themes. Test project: "A can't read reports".                                                                             |
| **Age-verification restrictions**    | Only the trusted service, with the secret key, records checks. A date of birth or a CPF number alone never counts. Discovery needs a check; the area a strong one, no older than 24 hours.                          | Locally: players can't record a check, or make themselves verified. Test project: the same, through the API; Otto's basic check refused for the area.                                                                                      |
| **Lapsing age checks** (Step 7)      | Refused at once; closed at once when a check changes, within a minute when one runs out, and before any read.                                                                                                       | Locally: race R5 to R7, and the security review. Test project: revoked during an experience (closed at once), running out with nobody reading (closed by the job in 24 s), in the browser (23 s).                                          |
| **Consent restrictions**             | An experience can't start without both players' consent, to that theme, that time; either can withdraw, ending it for both.                                                                                         | Locally: Step 6's tests and races. Test project: Step 6's checklist row 13; the browser.                                                                                                                                                   |
| **AI access restrictions**           | Only a logged-in adult who can meet players, has agreed, and isn't suspended; limits and budgets in the database; the server checks the session itself. Test replies only for made-up accounts on the test project. | Locally: Step 5's suites, the handler's tests. Test project: the companion's deletion races, each refused once the account was gone. Test replies were never enabled on the live project.                                                  |
| **Room membership**                  | Only the two players in a room can act in it; moves check whose turn it is.                                                                                                                                         | Locally: the card game and Tic-tac-toe tests, Step 4 and 5 races.                                                                                                                                                                          |
| **Blocking and suspensions**         | A block or a suspension ends everything open between the two at once, and refuses anything new.                                                                                                                     | Locally: the restrictions tests, Step 3 to 6 races. Test project: earlier steps' validations.                                                                                                                                              |
| **Account deletion**                 | Deletes everything that names the player. Since Step 7, requests during or after a deletion stop with `account_deleted`, and the deletion always completes.                                                         | Locally: race R1 to R4b: 113 deleted accounts with nothing left in any table. Test project: 7 deletions raced over HTTP, 10 against the companion, 1 in the browser; nothing left.                                                         |
| **Rate limits**                      | Per minute, per day and per match, counted in the database, for every action a player can repeat. A count is written even for a refused request.                                                                    | Locally: each step's limits tests. Step 7 found that two of Step 6's lookups couldn't count through the API (below).                                                                                                                       |
| **Realtime privacy**                 | Private channels, one per player (`player:<id>`), that only that player can join. Every message is empty: it only says "something changed", and the app asks the database what.                                     | Locally: each step's Realtime checks, against a stand-in that refuses another player's channel, as the database's rule on `realtime.messages` does. Test project: Step 7's messages held nothing but Realtime's own id.                    |
| **Concurrent requests**              | Players are always locked in the same order. Deletion takes the gate. Unique indexes stop duplicates.                                                                                                               | Locally, on real Postgres with separate connections: Step 7's races (R1 to R7), and Steps 4, 5 and 6's again on the final migrations ([database validation](database-validation.md#concurrency)). Test project: deletions over HTTP.       |
| **Database functions**               | Fixed search paths; owner's rights only where needed, belonging to `postgres`, which isn't a superuser; schema-qualified names.                                                                                     | Locally: the security review checks all 153 functions. A new automated test fails if a function players can call is declared stable or immutable but writes anything.                                                                      |
| **Feature-switch enforcement**       | Every function behind a switch checks it.                                                                                                                                                                           | Locally and on the test project: with each switch off, the functions refuse; the final state has every switch off.                                                                                                                         |

## What isn't exposed

- **Other players' private details:** email, date of birth, age checks, preferences, consents, agreements, the companion's conversations. Each is read only by its owner, through functions, or by nobody.
- **Why something ended:** a player is never told that the other's check ran out, that they were reported, or that they were suspended. Only "it ended".
- **Moderation records:** reports, suspensions, underage pauses. No player API reads them.
- **Sensitive preferences in Realtime:** messages are empty.

## Step 7's own review

On this computer, `security-step7`: **76 checks, all passed**, on the final migrations.

- Applying Step 7 changes no row, switch or account, announces nothing, and adds one job.
- Players gain one function and lose nothing. Visitors and the secret key gain nothing.
- None of the 5 new private functions can be run by a visitor, a player or the secret key.
- All 153 functions in `public` and `private` have a fixed search path.
- The history, the closing of experiences, deletions from an old session, and everything players did before, all as expected.
- `rollback.sql` gives back exactly what was there before Step 7, and Step 7 applies again cleanly.

## The bug the test project found

Step 6 declared the area's two lookups, `get_experience_themes` and `get_experience_options`, as `stable`. Each counts the request, which writes. Supabase's API runs stable functions in a read-only transaction, so both failed there, and the area's pages couldn't load. It wasn't a security problem: the database refused rather than allowing anything. But tests that run functions read-write couldn't see it. The fourth Step 7 migration fixes it. The tests now:

- run stable functions read-only, as the API does;
- scan every player function, and every function it calls, for writes.

## Secrets and private data in the repository

Checked before the final commit ([complete testing report](complete-testing-report.md#before-the-commit)):

- no password, secret key, connection string or API key in any committed file;
- no live project ID in the docs;
- `.env.local` unchanged and not committed;
- the Android signing key and its password outside the project, and not committed;
- no backup, no real player data.

The made-up players' addresses end `@example.com`.

## Open items, for production

- **The Supabase settings** in [outstanding decisions](outstanding-client-decisions.md#3-accounts-and-settings): leaked-password protection, Realtime's public access, SSL, two-factor authentication on the accounts.
- **Moderators** with full database access through SQL, until there's a tool.
- **The login in the apps** is kept in the web view's storage, not the phone's secure storage.
- **A penetration test** by someone other than the developer, before launch.
