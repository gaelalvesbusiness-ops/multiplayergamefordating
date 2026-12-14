# Security and privacy

Milestone 2, Step 4. Written on 14 December 2026.

Interactions are built on Step 3's rules: the same eligibility, the same blocks, reports, suspensions and bans, and the same private live updates. This page says what each player can see and do, what happens when something ends, and how the database was reviewed.

## Who may use interactions

Exactly who may use discovery and matches, checked by the database on every request:

- **Both players** must be able to meet players: verified adults, in good standing (not suspended or banned), with a finished profile, while discovery is switched on (`private.can_meet_players`, from Step 3).
- **Their match** must be active, and neither may have blocked the other.

**Discovery is switched off on the live project, and stays off.** So today nobody there can ask for, accept, send, or even read an interaction, whatever they send to the API: every such function answers `discovery_unavailable`. The new screens can't be reached either: a match's address says the match isn't available.

**Age.** No age verification provider exists yet ([D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider)). Players can't mark themselves verified, through the settings or any other way: the tests try. An unverified player can't use interactions, even with a match. Made-up age checks were recorded only for made-up players: in throwaway test databases, and on the separate test project, where they're marked `made-up-for-testing`. None was recorded for any real player, or on the live project.

## No free text

Players never type anything that's stored or sent to someone else.

- `interaction_messages` has no text column. It stores an id, which must be a row of `predefined_messages`, switched on, for that kind of interaction. Free text, an unknown id, a gesture in a conversation and a message in gestures are all refused (`invalid_message`): the security review sends each.
- Every text a player reads comes from their own app, in their language.
- The only free text in Step 4 is the optional details of a report, which only moderators read, as in Step 3.

## What each player can see

Players can't read the new tables directly: row level security is on and they have no rights on them. Everything goes through the nine functions, which take the player from their session and return only their own.

| A player can                                                                         | A player can't                                                                  |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| See their own requests and interactions, in their active matches                     | See anyone else's, or find out whether an id exists: another's is "not found"   |
| Read the messages of their own matches                                               | Read another match's messages, or more than 50 at a time                        |
| See how many messages they haven't read                                              | See whether, or when, the other player read theirs. There are no read receipts. |
| See that a request was declined, withdrawn, expired or ended, and by whom of the two | See why the database closed one: a block looks exactly like a removed match     |
| Know which of their rooms came from a match: it has no invitation                    | See which interaction a room came from                                          |

Nothing records when a player last looked at a conversation for anyone but themselves, and nothing says whether the other player is typing or online: Step 3's "Show when I'm online" setting is the only presence, and it's unchanged.

**Logged-out visitors** can't call any of the new functions. **The secret key** (service role) can read the three new tables, for moderators, and write none of them. It can't call the nine functions either: each acts as the player asking, so it has no use for them. The review found Supabase's default rights had given it that, as in Step 3, and the migration now takes it away.

## Live updates

Changes reach the app over each player's existing private channel, `player:<id>`, which only that player can join. The message is always empty, `{}`, apart from the random `id` Supabase Realtime gives every message, which names nothing. Its event, `interactions`, tells the app to ask the database again, through the functions above. No message id, name, status or interaction id ever travels on a channel. Only the two players in an interaction are told; when a player reads, only they are, for their other devices. [Live updates](realtime-integration.md) has more.

## When something ends

As the brief asked: what happens to requests, interactions, games and messages in each case.

| What happens                        | Waiting requests                         | Started conversation or gestures      | Started game                         | The history                                                | What each player sees                                                                                                                   |
| ----------------------------------- | ---------------------------------------- | ------------------------------------- | ------------------------------------ | ---------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **A player ends an interaction**    | Others are unaffected                    | That one ends, for both               | Its room closes, which ends the game | Still readable by both, and kept                           | The other is told "Ana ended the conversation". Either can ask again.                                                                   |
| **A player leaves a game's room**   | Unaffected                               | Unaffected                            | The game interaction ends            | –                                                          | As when a room closes in Milestone 1                                                                                                    |
| **A match is removed**              | Withdrawn (or expired, if out of time)   | Ended                                 | Ended, and its room closes           | No longer readable by either. Deleted 30 days later.       | The match is gone, for both, as in Step 3                                                                                               |
| **A player blocks the other**       | The same as a removed match              | The same                              | The same                             | The same                                                   | The match is gone. The blocked player is never told why: it looks exactly like a removed match.                                         |
| **A player is suspended or banned** | All of theirs, in every match, withdrawn | All of theirs ended                   | All of theirs ended, rooms closed    | Kept, but unreadable while it's in force                   | Their matches are hidden from their partners. When it's lifted, matches come back, interactions don't: they have to be asked for again. |
| **A player deletes their account**  | Deleted                                  | Deleted, with their messages          | Deleted, with the room and its games | Deleted at once, for both                                  | The other player's app is told, and the match is gone                                                                                   |
| **A player reports the other**      | Unchanged, unless they also block        | Unchanged                             | Unchanged                            | Kept until a moderator closes the report, whatever its age | The reported player isn't told. The reporter sees the report's status in Profile, as in Step 3.                                         |
| **Discovery is switched off again** | Kept, but nobody can use or answer them  | Kept, but nothing can be sent or read | Rooms stay as they are               | Kept                                                       | Matches and conversations say they aren't available                                                                                     |

All of these are enforced by the database, at the moment they happen, by triggers and the same locks as everything else: a request made at the same instant as a block, a suspension or a deletion can't slip through. [The testing report](testing-report.md#at-the-same-instant) tried each at the same instant, hundreds of times.

The database records why it closed an interaction (`closed_reason`: `removed`, `blocked`, `moderation`, `restricted` or `room_closed`), for moderators. It's never returned to players.

## Reports from a conversation

The Report button on the conversation and gestures screens opens Step 3's form, with its six reasons. The report records `context = 'conversation'` and the latest conversation or gestures between the two players (`player_reports.interaction_id`), so a moderator can read what was sent. "Latest" is the most recently asked for, of either kind, however it ended: if one of them had just asked for gestures and withdrawn it, the report points at that request, which has no messages. Query 7 below therefore reads the match's whole conversation and gesture history from it, not only that one request. (The test project found this: the first version of the query read only the same kind, and returned nothing.) Reports are still limited to 3 a minute and 10 a day, and a player can't report the same player twice while a report is open.

**What a moderator can read** is predefined messages: ids such as `greetings.hello`, never free text, because there is none. So a report from a conversation reveals what the two chose from the list, and when.

**Kept while it's open.** While either player has a report about the other that a moderator hasn't closed, the nightly clean-up keeps everything between them, however old. Once the report is closed, the usual rules apply again.

### For moderators

Step 3's [moderator workflow](../step-3/security-and-privacy.md#the-moderator-workflow) is unchanged: the queue, taking a report, suspending or banning, closing it. A suspension or ban now also closes the player's requests and interactions, at once. One query is added, for reports made from a conversation:

```sql
-- 7. The conversation and the gestures between the two players of the match a report
-- was made from, oldest first.
-- Only for a report you're handling. Each message is an id: what it says is in
-- docs/milestone-2/step-4/message-catalog.md. Reads only.
select msg.created_at,
       case when msg.sender_id = r.reporter_id then 'reporter' else 'reported player' end as sent_by,
       i.kind,
       msg.message_id
from public.player_reports r
join public.interactions reported_on on reported_on.id = r.interaction_id
join public.interactions i on i.match_id = reported_on.match_id and i.kind in ('conversation', 'social')
join public.interaction_messages msg on msg.interaction_id = i.id
where r.id = '<report id>'
order by msg.created_at, msg.id
limit 500;
```

It returns nothing for a report made elsewhere, or if an account has been deleted since. Moderators should read conversations only to handle a report, and copy nothing out of Supabase.

## How long things are kept

| What                                              | Deleted                                      |
| ------------------------------------------------- | -------------------------------------------- |
| Requests that were declined, withdrawn or expired | 30 days after they closed                    |
| Conversations, gestures and games that ended      | A year after they ended, with their messages |
| Messages and gestures                             | A year after they were sent                  |
| Everything in a match that ended                  | 30 days after it ended                       |
| Everything of a deleted account                   | At once                                      |
| Anything between two players under an open report | Not until a moderator closes it              |

These follow Step 1's plan for messages ("at most 1 year after it closes"), with one difference: a match that has ended, by removal or a block, takes its conversations with it after 30 days, because neither player can read them any more. Matches themselves are kept, as in Step 3, so two players who ended a match don't meet again.

## Limits

Each player has limits per minute and per day for asking and answering (20 and 300), sending (30 and 1,000) and reading (120 and 5,000), plus at most 10 requests a day in one match and an hour's wait after a "Not now". Ending counts with blocking and removing a match. [Interactions](interaction-system.md#the-rules) has the details. They stop one player flooding another, and the database, whatever the app does.

## The review

The three migrations were applied to a throwaway Postgres 17.12 database set up as Supabase is, by a role that isn't a superuser, as on Supabase. A script then checked, as each of Supabase's roles, 61 things, and all passed. In short:

- **Nothing existing changed.** Every row of all 16 existing tables is identical, column by column. No account was added or removed, nothing was announced, discovery is still off, no age check was added, a game in progress carried on, and an invitation link sent before still opens a room.
- **Rights.** Players gain exactly the 9 functions, and nothing else; the secret key gains reading the 3 new tables, and nothing else; logged-out visitors gain nothing; nothing was taken away from anyone. Row level security is on for every table, including the new ones, which have no rules, so no role reaches a row except through the functions.
- **Functions.** All 87 functions in `public` and `private` have an empty, fixed search path. The 9 new ones run as their owner, `postgres`, which isn't a superuser. All 24 new functions name every table with its schema. No private function can be called by a player or a visitor.
- **Refusals.** Direct reads and writes of the new tables, by players, visitors and the secret key; changing where a room came from; free text, unknown ids and the wrong kind of message; another match; pages over 50; unverified players, who also can't verify themselves; everything while discovery is off.
- **Realtime.** Every update is `{}` (apart from Realtime's own random message `id`), on the players' own channels, to the two players only.
- **Safety.** A report keeps its conversation. A block ends the conversation and hides it. A suspension ends the game and closes its room, and stops asking and being asked. Deleting an account leaves nothing of its interactions, messages or rooms.
- **Undoing.** [`rollback.sql`](rollback.sql) undoes all three, keeping invitation rooms and reports. Afterwards the database's tables, columns, rights, functions, rules, triggers, constraints and indexes are exactly as before Step 4, and Step 4 applies again cleanly.

The full list is in [the testing report](testing-report.md#security-review). The test suite adds the same checks in a lighter database on every `npm test`, including `tests/restrictions.test.ts`, which sorts every function players can call by how it treats a suspended player.

**Found and fixed in the review:** the secret key could call the nine new functions, through Supabase's default rights. It's now taken away. And four deadlocks, found by the concurrency tests: [interactions](interaction-system.md#taking-turns) explains the lock order that fixed them.

**On the real Supabase test project**, on 14 December 2026: the apply guide's access test (28 checks), the Security Advisor (51 findings, all of the three expected kinds, each looked at), 172 checks through the API as players could call it, the races, and every live update Realtime stored, which were all `{}` apart from Realtime's own id. See [the testing report](testing-report.md#on-the-real-supabase-test-project). **On the live project**, the same day, after applying the migrations: the same access test, 28 of 28, with nothing saved, and the Security Advisor, with the same 51 findings as the test project. See [the testing report](testing-report.md#on-the-live-project).

## Still open

- **Age verification**, moderators and the lawyer's answers, before discovery is switched on: [Step 3's list](../step-3/security-and-privacy.md#switching-discovery-on) is unchanged.
- **Push notifications**: none, as the brief said. A player hears about requests and messages only while the app is open.
- **Moderation tools**: moderators still work in the SQL editor.
- **Free text**, if ever allowed, needs its own decision and moderation: see [D11](../step-1/decisions-required.md#d11-how-conversations-start).
