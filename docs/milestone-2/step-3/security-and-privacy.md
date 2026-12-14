# Security and privacy

Milestone 2, Step 3. Written on 14 December 2026.

What protects players in discovery and matching, how blocking, reporting and suspensions work, how moderators handle reports, and what has to happen before discovery is switched on.

Anyone can change what the app does in their own browser, so **the database decides everything here**. It works out who's asking from their session, never from an id the app sends, and checks every rule on every request.

## Who may use discovery

A player can see cards, like, skip or see their matches only if all of this is true, every time they ask:

1. **Discovery is switched on**, for the whole project. **It starts off**, and stays off until [the requirements below](#switching-discovery-on) are met.
2. **They're a verified adult.** A trusted age verification service has recorded that they passed a check, and it hasn't expired or been revoked. The date of birth typed at sign-up doesn't count. Nor does a CPF number: it proves who someone is, not that the person using the phone is that person, or an adult.
3. **They're in good standing:** their profile is finished, and no suspension or ban is in force.
4. To see cards and be seen, they've also **chosen to appear** and said which languages they talk in, and they're **Available**.

The other player must meet the same rules. If any stops being true, for example because a suspension starts or an age check expires, it takes effect on the next request: nothing is stored that could go stale.

**Players can't verify themselves.** They have no rights on `age_verifications`. The settings function refuses anything but its five settings, so sending `"verified": true` is refused. There's no button, form or setting in the app that claims an age. The tests check all of this.

## Age verification

Nothing in this step verifies anyone's age. The database is ready to receive results from a trusted service, and nothing else can write them.

### Recording a result

A result is a row in `public.age_verifications`, written with the **secret key** (`service_role`) by a server the app doesn't control, such as a Supabase Edge Function that receives the provider's signed webhook. Never by the app: the secret key must never be in the app's code, the `.env.local` file, or a phone. [Database migrations](database-migrations.md#publicage_verifications) lists the columns. In short:

- the provider's name and its own id for the check, so the same result can't be recorded twice;
- the method, the outcome (`passed`, `failed`, `expired`, `revoked`, and so on), and how long it's valid;
- **never** images, documents, CPF numbers, names or dates of birth.

A result is never changed. To expire or revoke one, the service adds a row saying so. The secret key can't change or delete rows.

### Never for real players without a real check

Don't add a `passed` row for a real player by hand, for any reason. The automated tests and the local stand-in add rows for synthetic players only, in throwaway databases. To try discovery end to end before a provider exists, use a separate Supabase project with only synthetic accounts, never the live one. Ask the developer for the script.

## What other players can see

| What                                 | Who can see it                                                                                 |
| ------------------------------------ | ---------------------------------------------------------------------------------------------- |
| Username and avatar                  | Players shown the card, and matches                                                            |
| Availability                         | Cards show only Available players. Matches see Available or Busy, never Hidden.                |
| Country                              | Only if the player has chosen to show it. A country filter only finds players who show theirs. |
| Online                               | Only if the player allows it, and only as "Online". The time itself is never shown.            |
| Languages they talk in               | Players shown the card                                                                         |
| Likes and skips                      | Nobody. Not even the player liked or skipped.                                                  |
| Who blocked whom                     | Only the player who blocked                                                                    |
| Reports                              | Only the reporter, and only their status. Moderators see everything.                           |
| Discovery settings and filters       | Only the player                                                                                |
| Age checks, suspensions and bans     | Nobody, through the app. The player only sees that discovery isn't available.                  |
| Email, date of birth, exact location | Nobody. The date of birth isn't kept, and the app never asks for the device's location.        |

The app can't ask for more: players can't read any of these tables, and the functions return only the columns above, already filtered.

### What can't be worked out indirectly

- **A private country** can't be found with the country filter: a player who hides their country matches no country, so filtering by every country in turn finds nothing.
- **Being blocked** can't be detected. A blocked player just stops appearing, as many do. Liking them gives the same `player_unavailable` as someone who's gone Busy. Their match ends without a reason.
- **Being reported** can't be detected. The reported player sees nothing.
- **Being liked** can't be detected until it's mutual.
- **Whether a match was opened** isn't sent to the other player: marking a match seen tells only the player's own devices. So the pop-up can't work as a read receipt.
- **Whose match id it is** can't be tested: someone else's match is "not found", just like one that doesn't exist.
- **Live updates** carry no data, only "your matches changed". The app reads them again through `get_my_matches()`, which applies every rule. Each channel is private to its player.

## Blocking

From a match, or with the report form's "Also block". `block_player()` does all of this at once:

- neither player is shown to the other in discovery again, and neither can like the other;
- their match, if any, ends, for both;
- rooms they share close, which ends any game in them, and both apps are told;
- neither can open the other's invitation links: they look like links that don't work.

It works whether or not discovery is switched on, and whether or not the player is verified. The blocked player isn't told.

A block and anything else between the same two players, such as a like or an invitation being accepted, take turns: the database handles one, then the other. So a block made at the same moment as a match or an invitation always wins. This was tested with real simultaneous requests: see [the testing report](testing-report.md#at-the-same-instant).

**Unblocking**, in Profile > Safety, lets the two find each other in discovery again. **It doesn't bring the match back**, and the app says so. Only the player who blocked can unblock. If both blocked each other, each has to unblock.

![Blocked players and reports, in Profile](screenshots/after-desktop-profile.png)

## Reporting

From a card in Discover, or from a match. The player chooses one of six reasons:

| Reason          | Shown as                |
| --------------- | ----------------------- |
| `underage`      | Seems to be under 18    |
| `harassment`    | Harassment              |
| `inappropriate` | Inappropriate behaviour |
| `fake_profile`  | Fake profile            |
| `spam`          | Spam                    |
| `other_safety`  | Another safety concern  |

They can add details, up to 1,000 characters, and block at the same time. The form tells them not to include passwords or bank details, and to call local emergency services if someone is in danger.

- **Private.** The reported player isn't told. Nobody can read reports through the API, except the reporter, who sees only who they reported, when, the reason and the status.
- **Status.** Profile > Safety lists the player's reports as Received, Being reviewed, Action taken or Closed. It changes when a moderator changes it.
- **No repeats.** A player can have only one open report about the same player. Reporting again while it's open adds nothing: the app thanks them as before, and "Also block" still blocks. Once a moderator has closed it, they can report again.
- **Limited.** 3 reports a minute and 10 a day for each player.
- **Kept** for 2 years after a moderator closes it, then deleted. If either account is deleted, the report stays without it.

A report doesn't suspend anyone by itself, even for `underage`. Whether to suspend automatically is [D16](../step-1/decisions-required.md#d16-moderation). Underage reports go to the top of the moderators' queue.

## Suspensions and bans

A suspension lasts a set time; a ban lasts until it's lifted. Both work the same way, and both are recorded only by a moderator ([below](#the-moderator-workflow)). While one is in force, the database keeps the player away from other players, whatever the app asks:

| What                                          | While suspended or banned                                                                                                                          |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Discovery and matches                         | Not shown to anyone, and out of everyone's matches, at once: their match partners' apps are told. They can't see cards, like or see their matches. |
| Rooms they're in                              | **Closed the moment it's recorded.** The game in each ends, and both players' apps are told, as when a room is closed.                             |
| Making invitations                            | Refused                                                                                                                                            |
| Opening, accepting or declining an invitation | Refused, including links they were sent before                                                                                                     |
| Links they made before                        | Stop working: to whoever opens or declines one, it looks like a link that doesn't work                                                             |
| Moves in a game                               | Refused, for them and for the other player in the room                                                                                             |
| In a room                                     | The other player no longer sees them                                                                                                               |

They can still log in, see their past games, change their profile, block and report players, see their reports, and delete their account. They aren't told why. Discover says discovery isn't available on their account, and anything else they try says "Your account can't do this right now."

It takes effect from the moment it's recorded. A request already waiting at that moment, such as an invitation being accepted, either finishes first, and its room is then closed, or waits and is refused. This was tested with real simultaneous requests: see [the testing report](testing-report.md#at-the-same-instant).

**It can't be set to start later,** by a moderator, the secret key or anyone else: the database refuses it, with "A suspension or ban can't start in the future." Nothing would close the player's rooms at a later start, so to suspend someone from a later date, record it on that date. A start in the past is accepted. Putting one back in force, by clearing `lifted_at` or moving `ends_at` on after it ended, closes the player's rooms again, as recording it does.

When it ends or is lifted, the player can invite and play again at once, and their matches come back. Rooms that were closed stay closed.

## The moderator workflow

There's no moderation dashboard yet. Until there is, moderators work in the Supabase dashboard's **SQL Editor**, which only the project's members can open. These queries were tested on a copy of the database set up as Supabase is.

Reports and suspensions are private. Moderators must not copy them out of Supabase, and should note in `moderator_note` only what's needed.

### Each day

**1. See the queue.** Open reports, possible under-age players first, then oldest first.

```sql
-- 1. The queue: open reports, possible under-age players first, oldest first.
select r.id as report_id, r.created_at, r.reason, r.context, r.status, r.details,
       reporter.username as reported_by, reported.id as player_id, reported.username as player,
       (select count(*) from public.player_reports o
        where o.reported_id = r.reported_id) as reports_about_this_player
from public.player_reports r
left join public.profiles reporter on reporter.id = r.reporter_id
left join public.profiles reported on reported.id = r.reported_id
where r.status in ('open', 'reviewing')
order by r.reason = 'underage' desc, r.created_at
limit 50;
```

An empty `player` means that account has been deleted. Nothing more can be done about it: close the report.

**2. Take a report,** so other moderators know. The reporter sees "Being reviewed". Replace `<report id>` with the `report_id`.

```sql
-- 2. Take a report.
update public.player_reports set status = 'reviewing'
where id = '<report id>' and status = 'open';
```

**3. Decide.** A suspension lasts a set time. A ban lasts until it's lifted. Either takes effect at once: the player leaves discovery and everyone's matches, every room they're in closes, and they can't invite, join or play with anyone. Leave `starts_at` out, so it starts now: one that starts later is refused. [Suspensions and bans](#suspensions-and-bans) has the details.

```sql
-- 3a. Suspend the player for 7 days, linked to the report...
insert into public.moderation_actions (user_id, action, reason, report_id, ends_at, created_by)
values ('<player id>', 'suspend', '<why, in a sentence>', '<report id>',
        now() + interval '7 days', '<your name>');

-- 3b. ...or ban them, until it's lifted.
insert into public.moderation_actions (user_id, action, reason, report_id, created_by)
values ('<player id>', 'ban', '<why, in a sentence>', '<report id>', '<your name>');
```

For an `underage` report, a ban is the safe first step while it's looked into. The player's age check should then be revoked by the verification service, which adds a `revoked` row.

**4. Close the report.** `actioned` if something was done, `dismissed` if not. The reporter sees "Action taken" or "Closed".

```sql
-- 4. Close the report: 'actioned' if something was done, 'dismissed' if not.
update public.player_reports
set status = 'actioned', reviewed_at = now(), moderator_note = '<what was done>'
where id = '<report id>';
```

### When needed

**Lift a suspension or ban early.** The player is back at once, with their matches. Rooms that were closed stay closed.

```sql
-- 5. Lift a suspension or ban early.
update public.moderation_actions set lifted_at = now()
where user_id = '<player id>' and lifted_at is null;
```

**See a player's history.**

```sql
-- 6. What's in force for a player.
select action, reason, starts_at, ends_at, lifted_at, created_by
from public.moderation_actions where user_id = '<player id>' order by created_at desc;
```

### What moderators can't do here

- **Read messages:** there are none yet.
- **Tell the reporter more** than the status.
- **Delete an account.** Only the player can, from Profile. If the law requires removing an account, ask the developer.
- **Undo a block.** Blocks belong to the players.

## Switching discovery on

**Not before all of this is done.** Each is outside this step.

| Requirement                                                                                                                                                                  | Decision or task                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| The lawyer has answered the questions in Step 1, especially on ECA Digital, LGPD and the store rules                                                                         | [D18](../step-1/decisions-required.md#d18-legal-set-up), [D6](../step-1/decisions-required.md#d6-when-verification-is-required) |
| An age verification provider is chosen and contracted                                                                                                                        | [D5](../step-1/decisions-required.md#d5-age-assurance-method-and-provider)                                                      |
| A server-side integration writes the provider's results to `age_verifications` with the secret key, and checks the provider's signature. The app has a way to start a check. | To build, in a later step                                                                                                       |
| How long a check lasts, and when to check again                                                                                                                              | [D7](../step-1/decisions-required.md#d7-how-long-a-verification-lasts)                                                          |
| At least two trained moderators, with response times, using the workflow above                                                                                               | [D16](../step-1/decisions-required.md#d16-moderation)                                                                           |
| How long reports, age checks and likes are kept                                                                                                                              | [D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)                                                                |
| A privacy policy and terms of use that cover discovery, matching, reports and age checks. Published child safety standards, which Google Play requires for dating.           | With the lawyer                                                                                                                 |
| The migrations applied, every check in [the apply guide](applying-migrations.md) passed, and the test with two accounts done                                                 | [Applying the migrations](applying-migrations.md)                                                                               |
| Moderators get narrower access than the SQL editor, which can read and change the whole database                                                                             | To build, in a later step, once [D16](../step-1/decisions-required.md#d16-moderation) names the moderators                      |
| A way for players to appeal a suspension or ban, and to report outside the app, if the lawyer says it's needed                                                               | [D18](../step-1/decisions-required.md#d18-legal-set-up), with the lawyer                                                        |
| An encarregado (data protection officer) named, and a data protection impact assessment (RIPD) for discovery                                                                 | [D18](../step-1/decisions-required.md#d18-legal-set-up)                                                                         |
| Discovery tested end to end on a separate Supabase project with only synthetic accounts, and on real phones                                                                  | To do, once a provider's test mode exists                                                                                       |

Then, in the SQL editor, as the project's owner:

```sql
-- Switch discovery on, for everyone, at once.
update private.feature_switches set enabled = true, updated_at = now() where name = 'discovery';
```

### Switching it off

At any time, for example if something goes wrong. It takes effect on the next request: every player sees "Discovery isn't open yet", and nobody can see cards, like or see matches. Nothing is deleted: settings, likes, matches, blocks and reports all stay, and come back when it's switched on again. Blocking and reporting keep working.

```sql
-- Switch discovery off, for everyone, at once.
update private.feature_switches set enabled = false, updated_at = now() where name = 'discovery';
```

Neither the app nor the secret key can change the switch. Both commands were tested on a copy of the database, and on the Supabase test project. Switching it on doesn't create any age check: until real checks are recorded, nobody can use discovery even when it's on.

## The review

The four migrations were read again after the last change, and applied the way Supabase does, on a throwaway Postgres 17 server: by `postgres`, which isn't a superuser, with Supabase's default rights. Every check ran as the role it's about: logged out (`anon`), a player (`authenticated`), the secret key (`service_role`), and the owner. The results are in [the testing report](testing-report.md#security-review).

**Then on a real Supabase project,** made only for testing, on 14 December 2026: the four migrations applied with the CLI, the guide's 38-check access test, and requests through Supabase's own API and Realtime as a logged-out visitor, a player, a player without an age check, a suspended player and a forged login. All refused what they should. Its Security Advisor raised nothing about the migrations. It warns that players can call functions that run as their owner, which is how the design works: each of those functions takes the player from `auth.uid()` and checks what they may do, and none can be called by someone logged out. See [the testing report](testing-report.md#on-a-real-supabase-test-project).

**On the live project,** on 14 December 2026, the same checklist and access test passed after the migrations were applied, and its Security Advisor showed the same findings: see [the testing report](testing-report.md#on-the-live-project).

| Area                              | What was checked                                                                                                                                                                                                                                                                                                                                                                                                                                                              | Result |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| Row level security                | On for all 13 public tables and every private one. The 7 new ones have no rules, because players have no rights on them.                                                                                                                                                                                                                                                                                                                                                      | Sound  |
| Rights                            | Players and logged-out visitors have none on the new tables. Players can read three new columns of their own `public_profiles` row, not `last_active_at`. Nothing existing was widened. No broad read on profiles.                                                                                                                                                                                                                                                            | Sound  |
| Functions that run as their owner | All 14 new ones take the player from `auth.uid()`, have a fixed, empty search path, refuse logged-out visitors, check every argument, and count towards a limit. All 63 functions in the database have a fixed, empty search path, and those that run as their owner belong to `postgres`, which isn't a superuser.                                                                                                                                                           | Sound  |
| Private helpers and triggers      | Can't be called through the API                                                                                                                                                                                                                                                                                                                                                                                                                                               | Sound  |
| The secret key                    | Can add age checks and moderation actions, and read and update reports. Can't change or delete age checks, add or delete reports, or change the switch.                                                                                                                                                                                                                                                                                                                       | Sound  |
| Pages                             | Every list is bounded: 20 cards, 100 ids left out, 200 matches, 500 blocks, 100 reports                                                                                                                                                                                                                                                                                                                                                                                       | Sound  |
| Exactly one match                 | A unique, ordered pair, and a lock on the pair while liking. Tested on a real Postgres 17 server with truly simultaneous requests: always exactly one match.                                                                                                                                                                                                                                                                                                                  | Sound  |
| Requests at the same moment       | **Found and fixed.** A block made while the two were matching could leave their match active. Liking, removing, blocking, unblocking and accepting an invitation between the same two players now take turns. A suspension recorded while an invitation was being accepted could leave a room open; it now always closes it, or the accept is refused. So does one put back in force. Tested again, with no inconsistency left.                                               | Fixed  |
| Suspensions and bans              | **Found and fixed.** A suspended or banned player could still play with anyone by invitation. Now they can't invite, join, decline or play, their rooms close, and their links stop working. One set to start later would have left their rooms open, so that's refused, and one put back in force closes them. Every function a player can call was checked for a suspended player; a test fails if a new one is added without that decision. 15 automated tests check this. | Fixed  |
| Undoing it                        | **Found and fixed.** One undo step left out a constraint, so it failed. With that corrected, the undo steps were carried out as written and left the database identical to one that never had Step 3.                                                                                                                                                                                                                                                                         | Fixed  |
| Live updates                      | Each message goes only to its player's private channel, and is empty                                                                                                                                                                                                                                                                                                                                                                                                          | Sound  |
| The seen marker                   | **Found and fixed.** Marking a match seen told both players' apps, so one could tell when the other opened it. Now only the player's own devices are told. A test checks this.                                                                                                                                                                                                                                                                                                | Fixed  |
| Existing players and games        | Nothing changed. Counts the same before and after. A game in progress carries on.                                                                                                                                                                                                                                                                                                                                                                                             | Sound  |
| Deleting an account               | Takes everything of the player's in the new tables, except reports, which stay without them                                                                                                                                                                                                                                                                                                                                                                                   | Sound  |

## Still open

- **Nothing verifies age yet,** so discovery can't be used by anyone. That's intended.
- **Underage reports** don't restrict anyone until a moderator acts ([D16](../step-1/decisions-required.md#d16-moderation)).
- **Retention periods** await the lawyer ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)). Age checks currently go with the account, not after 2 years as Step 1 proposed.
- **Moderators** work in the SQL editor, which gives them access to the whole database. A dashboard with narrower access would be better, in a later step.
- More in [known limitations](known-limitations.md).
