# Known limitations

Milestone 2, final validation. Written on 15 December 2026, for the client and developers.

This page covers what Milestone 2 doesn't do, or does only partly, and why, for Steps 2 to 7 in one place. Each step's own page has the details:

- [Step 3](../step-3/known-limitations.md);
- [Step 4](../step-4/known-limitations.md);
- [Step 5](../step-5/known-limitations.md);
- [Step 6](../step-6/known-limitations.md);
- [Step 7](../step-7/known-limitations.md).

## Nothing new is in front of players yet

| Limitation                                          | Why, and what unblocks it                                                                                                                                                                                                                                |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **The live project has Steps 2 to 5, switched off** | Steps 6 and 7 are on the test project only. Applying them needs your approval ([the guide](../step-7/applying-migrations.md)).                                                                                                                           |
| **Nothing is deployed**                             | No web build since Milestone 1 is online, and the companion's function isn't deployed on the live project. Deploying needs your approval, a host, a domain and email ([outstanding decisions](outstanding-client-decisions.md#3-accounts-and-settings)). |
| **No app is published**                             | The Android apps are built and signed; the iOS app needs a Mac and an Apple membership. Both stores need the items in [app store compliance](app-store-compliance.md#before-submitting-to-either-store).                                                 |
| **Every switch is off**                             | Discovery, Tic-tac-toe, the companion, its provider and the 18+ area. Players see Milestone 1's app, plus the game against the computer and the new languages.                                                                                           |

## Waiting for something outside the code

| Limitation                                 | What unblocks it                                                                                                                                                                                         |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **No real age verification**               | A provider (D5). Until then nobody can use discovery, matches, Tic-tac-toe with a match, or the 18+ area. Players can't start a check themselves, and nothing lets them mark themselves verified.        |
| **No real AI provider**                    | Your choice of provider (D13), an account and billing. Only the test provider has run, on the test project. No real reply has been read.                                                                 |
| **The legal questions**                    | A lawyer: Decree 12.880 Art. 15 §1 X, "each access", how long records are kept, the companion's data abroad, and the texts ([the questions](../step-6/platform-compliance.md#questions-for-the-lawyer)). |
| **Moderation**                             | Who moderates, how fast, with what tool (D16). Today it's SQL in the dashboard, which gives access to everything.                                                                                        |
| **The texts are drafts**                   | The guidelines, the consent notices, the themes, the companion's screens, the privacy notice: your approval, a lawyer's, and native speakers'.                                                           |
| **Retention periods are provisional**      | The lawyer (D17). Experiences 90 days, invitations that never started 30 days, rooms 30 days, agreements until the account is deleted.                                                                   |
| **Proof of consent goes with the account** | Deleting an account deletes its agreements and consents. Whether some must be kept, unlinked, is for the lawyer.                                                                                         |
| **Email**                                  | SMTP. Supabase's built-in email only reaches your team. Registration with a real email was never tried end to end.                                                                                       |

## By design, for now

| Area                | Limitation                                                                                                                                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Talking             | Players use only predefined messages and gestures: 53 in matches, 37 more in the area. Free text exists only with Rubi. No read receipts, typing indicator or "last seen".                                                                         |
| Discovery           | No age, gender, "interested in" or city on cards until D8–D10 are decided. No "who liked you", undo, super likes or boosts. A like can't be taken back. A removed match never comes back. Skipped players come back after 30 days.                 |
| One thing at a time | One open interaction of each kind in a match, and one experience. Limits per minute, per day and per match; an hour's wait after a "Not now" for interactions, a day's for experiences.                                                            |
| The companion       | One companion, with a short memory. Replies arrive whole, not word by word. Spending caps stop it for everyone when reached.                                                                                                                       |
| The 18+ area        | Nothing explicit, no free text, no AI, no uploads. A strong check counts for 24 hours. Players are never told why an experience ended; the one who can't be in the area is told only that the area isn't available on their account.               |
| Lapsing access      | Sending is refused at once. The experience itself closes within a minute when a check simply runs out, or at once when one is revoked. Switching discovery off closes every experience within a minute ([Step 7](../step-7/known-limitations.md)). |
| Game history        | The newest 20 games with a match, for 30 days. The game against the computer keeps nothing.                                                                                                                                                        |
| Deleted elsewhere   | Another device finds out with its next request, when it comes back to the front, or when the connection returns. An untouched screen doesn't change by itself until then.                                                                          |
| Notifications       | No push notifications, without your approval. Players learn of things while the app is open, or when they come back.                                                                                                                               |
| Moderation tools    | No dashboard. An underage report pauses the player from the area at once, but doesn't restrict them elsewhere automatically. Reports can't be withdrawn or followed up. Suspended players aren't told why.                                         |
| The apps            | The login is kept in the web view's storage, as on the website, not in the phone's secure storage. No App Links or Universal Links until there's a domain. The version stays 1.0 (1) until the first store upload.                                 |

## Tested, but not everywhere

| Gap                    | What was done instead                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **No physical device** | Chrome at phone, tablet and desktop sizes, with touch simulated where the scripts needed it. No emulator can run on this computer. [Mobile testing](mobile-testing.md). |
| **The live project**   | No app has been used against it since Step 5 was applied. The test project, set up the same way, was used instead.                                                      |
| **Chrome only**        | No Firefox or Safari.                                                                                                                                                   |
| **Screen readers**     | axe found no problem on the pages it checked, and the screens use proper headings, labels and live regions. Nobody has listened with NVDA, TalkBack or VoiceOver.       |
| **Google Translate**   | Guarded in the code since Milestone 1. Not tried on Steps 3 to 7's screens.                                                                                             |
| **Animations**         | This computer turns them off, so only the reduced-motion version was seen.                                                                                              |
| **Waiting**            | Day limits, expiries and 24-hour checks were tested by moving stored times, not by waiting.                                                                             |
| **Two devices**        | Two browser sessions, on this computer and on the test project, not two phones.                                                                                         |

[The manual checklist](final-manual-testing-checklist.md) lists each of these as a test for a person.

## Fixed in Step 7

These were limitations of Step 6, and aren't any more:

- **"An experience can be left open but stopped."** It closes now, for both players ([Step 7](../step-7/database-migrations.md#2-closing-experiences-when-access-lapses)).
- **"Accepting as one's own account is deleted"**, and every other request during a deletion, which could end in the database's foreign-key error 23503. Each now gets an answer the app knows, and the deletion always completes ([Step 7](../step-7/database-migrations.md#1-deleting-an-account-while-its-in-use)).
- **The area's pages through the API**, which Step 6's tests couldn't see. Fixed and checked on the test project.

## Technical notes

- **`npm audit`** reports a problem in `tar`, which Capacitor's command-line tool uses while developing. It's never in the apps.
- **The scheduled job** `close-lapsed-experiences` runs every minute. On the test project its 80 runs all succeeded.
- **The database types** are generated from the test project. Generate them again from the live project once Steps 6 and 7 are there.
