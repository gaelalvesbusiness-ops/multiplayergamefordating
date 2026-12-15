# Security and privacy

Milestone 2, Step 6. Written on 15 December 2026.

How the 18+ area keeps out who shouldn't be there, keeps what's private private, and lets moderators act. Everything here is enforced by the database. The app only shows what the database allows.

## The switch

`adult_area`, a fifth row in `private.feature_switches`, **off**. It's separate from the other four (`discovery`, `tic_tac_toe`, `ai_companion`, `ai_provider`), which stay off too.

- **While it's off,** every function in the area refuses (`area_unavailable`), apart from leaving and withdrawing, which always work. `get_feature_availability()` says `adult_area: false`, so the app shows no link and no card. The area's page, if someone types its address, says it isn't open.
- **Switching it off** closes every invitation and experience at once, for everyone. A request or acceptance under way when it's switched off finishes first, then is closed with the rest: none slips through ([database migrations](database-migrations.md#locks-and-timing)).
- **Switching it on** is for the project's owner, in the SQL editor, and only after [the conditions below](#switching-it-on). Being on isn't enough to let anyone in: each player still needs the strong age check and the guidelines.

## What the database enforces

- **Who's asking comes from the login.** Each of the 13 functions players call works out the player from their session (`auth.uid()`), never from an argument. Each checks everything again: the switch, the match, both players' eligibility, the consents, the limits.
- **Players can't reach the tables.** The four new tables in `private` aren't reachable from the API at all. The themes table, in `public`, has row level security on, no rule, and no rights for players or visitors: players get the themes through a function, only once they're inside. Moderators, with the secret key, can read the themes, and nothing else new.
- **The functions** run as their owner, `postgres`, which isn't a superuser. Each has an empty, fixed search path and names every table with its schema. Each checks its arguments: known themes, the current versions, a known language, a page size up to 50. Logged-out visitors and the secret key can't call any of them. Players and visitors can't call the private functions.
- **No self-verification.** Nothing a player can call writes an age check. See [age eligibility](age-eligibility.md).
- **One experience per match at a time, one room per accepted invitation.** The experience is the room: it's the interaction itself, with Step 4's rule that only one can be open per match. Asking at the same instant from several devices gives one.
- **Locks and timing,** so that a block, a suspension, leaving the area or switching it off at the same instant as an invitation can't leave anything open. Tested with hundreds of requests at the same instant ([testing report](testing-report.md#at-the-same-instant)).

## What's kept, and what isn't

| Kept                                                                                                  | Never kept                                                   |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| The result of each age check: who did it, how, at what assurance, until when (Steps 2 and 3)          | Documents, photos, CPF numbers, dates of birth               |
| Each agreement to the guidelines: version, language, when, withdrawn when                             | Reasons for leaving or declining: there's nowhere to put one |
| Each consent to an experience: the theme, the notice's version, the language, when, withdrawn when    | Free text: every message is an id from the list              |
| Preferences: open or not, which themes                                                                | Anything else about what a player likes or wants             |
| The experience: its theme, the two players, its times, how it ended (`closed_reason`, for moderators) | Where a player is, or anything from their device             |
| Its messages, as ids, with who sent them and when                                                     |                                                              |

How long each is kept is in [consent and boundaries](consent-and-boundaries.md#retention). Deleting an account deletes all of it at once. Reports stay, without the player in them, as before.

**Nothing is inferred.** Preferences are used only to decide which themes two players who both opted in have in common. They aren't used for discovery, matching or ordering, and nothing is worked out from them, or from a player's absence from the area, about anyone.

## Live updates

The area adds no channel and sends nothing new. As in Step 4, each change to an experience sends an empty message, `{}`, on the two players' own private channels, `player:<id>`. Only that player can read their channel. The app then asks the database what changed, through the functions above.

So **no theme, consent, preference, guideline or message is ever broadcast.** Saving preferences and agreeing send nothing at all. The tests check every update the database sends ([realtime integration](realtime-integration.md)).

## Reports and moderation

From an experience, **Report** offers six reasons:

- harassment;
- seems to be under 18;
- unwanted interaction (new): asked again and again, or kept on after being told no;
- consent violation (new): went on after the other withdrew, or pressed for consent;
- inappropriate behaviour;
- something else about safety.

As everywhere:

- **The reported player is never told** who reported them, or that anyone did.
- **Optional details,** up to 1,000 characters, for moderators only.
- **Blocking at the same time,** if the reporter ticks it: the experience closes at once.
- **Limits:** 3 reports a minute and 10 a day. One open report per player about the same player.

The report records `context = 'experience'` and the latest experience between the two (`interaction_id`), so a moderator can read its predefined messages and both consent records. There's no typed text to read, because there is none.

**Seems to be under 18** also pauses the reported player from the area at once, if the reporter matched with them ([age eligibility](age-eligibility.md#a-report-that-someone-seems-under-18)).

**Players can't read reports**, their own included: they see only the status of reports they made, through Step 3's `get_my_reports()`. No player function returns anything about moderation.

### For moderators

Step 3's [moderator workflow](../step-3/security-and-privacy.md#the-moderator-workflow) is unchanged: the queue, taking a report, suspending or banning, closing it. A suspension or ban also closes the player's experiences at once, and keeps them out of the area. Two queries are added, after Step 4's query 7, in the SQL editor:

```sql
-- 8. The 18+ area's reports waiting for a moderator: seeming under 18 first, then consent,
-- then the rest made in the area, oldest first. Reads only.
select r.id, r.created_at, r.reason, r.context, r.status,
       r.reported_id, r.interaction_id is not null as has_experience,
       (select count(*) from public.player_reports o
        where o.reported_id = r.reported_id and o.status in ('open', 'reviewing')) as open_reports_about_them
from public.player_reports r
where r.status in ('open', 'reviewing')
  and (r.context = 'experience' or r.reason in ('underage', 'unwanted_interaction', 'consent_violation'))
order by case r.reason when 'underage' then 0 when 'consent_violation' then 1 else 2 end, r.created_at
limit 100;
```

```sql
-- 9. The experience a report was made from: its theme and times, both consents, and its
-- messages, oldest first. Only for a report you're handling. Each message is an id: what it says
-- is in src/i18n/locales/en/messages.ts. Reads only.
select 'experience' as part, i.theme_id as what, i.status as detail, i.created_at as at,
       null::text as by
from public.player_reports r join public.interactions i on i.id = r.interaction_id
where r.id = '<report id>'
union all
select 'consent', c.notice_version, case when c.withdrawn_at is null then 'standing' else 'withdrawn ' || c.withdrawn_at end,
       c.given_at, case when c.player_id = r.reporter_id then 'reporter' else 'reported player' end
from public.player_reports r join private.experience_consents c on c.interaction_id = r.interaction_id
where r.id = '<report id>'
union all
select 'message', m.message_id, null, m.created_at,
       case when m.sender_id = r.reporter_id then 'reporter' else 'reported player' end
from public.player_reports r join public.interaction_messages m on m.interaction_id = r.interaction_id
where r.id = '<report id>'
order by at
limit 500;
```

They return nothing for a report made elsewhere, or once an account has been deleted. Moderators should read an experience only to handle a report, and copy nothing out of Supabase.

**Closing a report** is as in Step 3: `status` to `actioned` or `dismissed`, with `reviewed_at` and a note. Closing a report that someone seems under 18 also ends their pause from the area: their existing check counts again, if it's still recent enough.

### Escalation

**Not decided, and needed before the area is switched on.** The client and the lawyer need to settle:

- **Who reviews the area's reports, and how fast.** Apple asks for "timely responses to concerns". Reports that someone seems under 18 should come first, as query 8 sorts them.
- **What happens to a player reported as under 18** after the automatic pause: asking for a new strong check, suspending, banning.
- **When to involve the authorities,** and who does it. Google Play's Child Safety Standards ask for a published policy, action on child sexual abuse material, compliance with the law, and a named point of contact.
- **A tool for moderators** better than the SQL editor ([D16](../step-1/decisions-required.md#d16-moderation)).

## The review

A script built a throwaway Postgres 17.12 database as the live project is after Step 5, with Supabase's roles, players, a card game, interactions, a Tic-tac-toe game, a report and a conversation with the companion. It applied Step 6 as `postgres`, which isn't a superuser, and checked 123 things, each as the role it's about. All passed. In short:

- **Nothing existing changed.** Every row of all 29 existing tables is identical, column for column, apart from the new switch and the new themed messages. The new switch is off, and the four others still are. Nothing is made up for existing players: no agreement, consent, preference or experience, and no age check. No account was added or removed, and nothing was announced.
- **Rights.** Players gain exactly the 13 new functions. The secret key gains reading the themes. Logged-out visitors gain nothing. Nothing was taken away from anyone.
- **Tables and functions.** Row level security is on for every table, the 5 new ones included, and none of them has a rule. All 147 functions have an empty, fixed search path. The 13 new ones run as `postgres` and take the player from the login. All 31 new and changed functions name every table with its schema. No private function can be called by a player or a visitor.
- **Refusals.** Direct reads of each new table, by players and visitors. The secret key reading agreements or preferences, making up consent, lowering the area's requirements, adding a theme, or calling any player function. Players writing an age check or raising its assurance. Everything while the area is off. A basic check, or none. Old guidelines, or an unknown language.
- **Consent.** Only themes both chose. A player who isn't open shows nothing. An old notice is refused. Nobody can ask in someone else's match, accept their own invitation, accept through the ordinary function, or send before both agree. Another player can't read, write to or end an experience, or learn it exists.
- **Realtime.** Every update is `{}`, on each player's own channel, readable only by them.
- **Safety.** Leaving marks only the leaver's consent. A "not now" starts the cool-down, and gives no reason. A suspension, a report that someone seems under 18, a block, leaving the area, switching it off and deleting an account each close what they should.
- **Undoing.** [`rollback.sql`](rollback.sql) undoes both migrations in one transaction. Reports are kept: the two new reasons become `other_safety`, the context `match`, and the moderator's note records what they were. Afterwards the tables, columns, rights, functions, rules, triggers, constraints, indexes, switches and messages are exactly as before Step 6, and Step 6 applies again cleanly.

The full list is in [the testing report](testing-report.md#security-review). `npm test` repeats many of these checks in a lighter database every time.

## Switching it on

Not for now. Each of these has to be done first, roughly in this order:

1. **Discovery switched on**, with everything Step 3 lists for it: a real age-verification provider, moderators, and the lawyer's answers.
2. **A strong age check from that provider**, at high assurance, connected and tested end to end ([age eligibility](age-eligibility.md#what-the-provider-integration-will-need)).
3. **The lawyer's answers** to [the questions in platform compliance](platform-compliance.md#questions-for-the-lawyer), above all whether the decree's list of services barred to minors covers the app.
4. **The client's approval** of the themes, their texts and looks, and the 37 messages, read by native speakers, and the guidelines and consent notice, approved by the lawyer, as new versions.
5. **Each store's review** of a build with the area in it, described in full in the review notes, and the age ratings answered as [platform compliance](platform-compliance.md) sets out. The area must not be switched on in a build the store hasn't reviewed with it.
6. **Moderation** in place: who, how fast, and escalation ([above](#escalation)).
7. **The privacy notice** updated for the area.
8. **The test project:** Step 6 applied and tried there with made-up accounts ([validating on the test project](test-project-validation.md)), then the live project ([applying the migrations](applying-migrations.md)).

Then, in the SQL editor:

```sql
update private.feature_switches set enabled = true where name = 'adult_area';
```

And to switch it off again, which closes every experience at once:

```sql
update private.feature_switches set enabled = false where name = 'adult_area';
```
