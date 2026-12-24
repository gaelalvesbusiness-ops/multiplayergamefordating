# Modo Casal

Modo Casal is a private mode for two people who already know each other, so they can play together without going through Discover. It was added in Milestone 3 Step 4, for the couples the client first imagined the app for. It reuses what the app already has: invitation links, Friends, private rooms, Entre Nós, Verdade ou Desafio, the card game, and the database's consent records.

It also holds **couples challenges**: a text-based framework of activities for two partners who are physically together, drawn one at a time, with a couples challenge segment on Verdade ou Desafio's wheel.

**What this is not.** The client asked for a "Kama Sutra" activity. Step 4 builds the **framework** for it, not that content:

- eligibility, mutual agreement, verified-adult checks and private preferences;
- the session itself, with levels, random drawing and history;
- packs of reviewed content that can be added later;
- 48 original, non-graphic activities to start with.

There are no positions, illustrations, animations or 3D characters, and nothing explicit. The 12 most intimate activities are off and kept out of the Android and iOS builds until the distribution and legal reviews described below.

Everything is **off** and **on no database yet**: the migration has only run on the local test database. See [What it needs before it can be used](#what-it-needs-before-it-can-be-used).

**Step 6 (23 December 2026).** Played end to end on a local copy of the database with all 42 migrations (journey D of [test-report.md](test-report.md), 33 of 33), and six races on a real PostgreSQL 17.12 confirmed one couple at a time per player even when invitations are accepted at the same moment. **The full Kama Sutra content is still not built**: only the framework and the 48 activities below, the intimate pack off and left out of the store apps. See [remaining-requirements.md](remaining-requirements.md).

## Contents

- [How it goes](#how-it-goes)
- [Matches in Modo Casal](#matches-in-modo-casal)
- [The couple's dashboard](#the-couples-dashboard)
- [Leaving, removing, blocking](#leaving-removing-blocking)
- [Couples challenges](#couples-challenges)
- [On Verdade ou Desafio's wheel](#on-verdade-ou-desafios-wheel)
- [How it connects to the rest of the app](#how-it-connects-to-the-rest-of-the-app)
- [The content](#the-content)
- [App stores and the law](#app-stores-and-the-law)
- [Database and security](#database-and-security)
- [The app](#the-app)
- [Tests](#tests)
- [Limitations](#limitations)
- [What it needs before it can be used](#what-it-needs-before-it-can-be-used)
- [Adding a pack of activities](#adding-a-pack-of-activities)
- [Every activity](#every-activity)

## How it goes

The brief's five steps, in order:

1. **A player opens Modo Casal.** It's under **Jogar**, at `/couple`. Its badge counts what's waiting for the player: an invitation to answer, or Modo Casal to confirm.
2. **They invite their partner.** There are two ways:
   - **A private link.** It works like a room's invitation link. Only whoever has the link can accept it, and the database keeps only its fingerprint (SHA-256), never the secret. It lasts 48 hours, and a new link replaces the one waiting.
   - **Directly.** The player can invite a friend, the other player of an open room from an invitation link, or a match. Matches were added after Step 4, with the project owner's approval: see [Matches in Modo Casal](#matches-in-modo-casal).

   A player has one invitation waiting at a time, and one partner at a time.

3. **The partner accepts.** Their invitation is in Modo Casal, and a link opens on its own page (`/couple/invite`), even for someone with no account yet: they register or log in, then answer. Accepting links the two. Declining always works.
4. **Both confirm.** Each reads what Modo Casal is, then confirms that they want to take part:
   - it's private;
   - the rest of their account doesn't change;
   - either can leave or undo the link at any time;
   - blocking and reporting are always there.

   The confirmation is kept against a version of that notice (`2026-12-22-draft`), like the 18+ area's consents. A new version asks both to confirm again.

5. **The private dashboard opens**, for both at once.

Other rules:

- **Explicit, mutual acceptance.** Nothing links two players except an invitation one sends and the other accepts. If each invites the other, the two are linked, since both have said yes.
- **Friends and matches are never made a couple.** Accepting a link, or an invitation to a friend or a room's other player, makes the two friends if they weren't, as accepting any invitation link does. Accepting an invitation from a match doesn't. Being friends or a match never makes anyone a couple.
- **No exclusivity across the account.** Discover, matches, friends and every game stay exactly as they were. Modo Casal never turns discovery off.
- **Nothing public.** Nothing about Modo Casal is shown to anyone but the two partners: not on profiles, in Discover, to friends, or in any list.
- **Against pestering.**
  - After a decline, the player who invited must wait 24 hours before inviting the same person again.
  - A player can send 10 invitations a day that come to nothing.
  - An invitation to someone who already has a partner just waits, and expires; nobody is told why.

## The couple's dashboard

Once both have confirmed, the dashboard shows:

- **The partner:** their avatar, their username, since when they've been in Modo Casal, and whether they're in Modo Casal right now. That last part is shared only on the couple's own private channel, which only the two can join, and only while they're linked.
- **Continue:** what's half-finished between them: an Entre Nós quiz, a Verdade ou Desafio game, their card-game room, or a couples challenges session.
- **Play together:**
  - **Entre Nós:** start a quiz with the partner, or open the one in progress.
  - **Card game:** opens a private room for the two of them: their open one, or a new one.
  - **Verdade ou Desafio:** start a game with the partner, or open the one in progress.
  - **Couples challenges:** start or continue a session.
- **Couples challenges:** agreeing to them, the player's private themes, starting a session, and withdrawing. See [Couples challenges](#couples-challenges).
- **What you've played together:** their finished card games and Tic-tac-toe in a room, completed quizzes (with how many answers were the same), Verdade ou Desafio games (with how many turns were done) and couples challenges sessions, the latest first.
- **Completed quizzes:** each Entre Nós the two completed, with a link to its answers.
- **What you've discovered:** for each quiz theme, how many of their answers were the same, across every quiz they completed.
- **Private experiences:** what's open to the two, depending on each one's checks:
  - the Intimate level of couples challenges, which needs both partners in the 18+ area, and only in a build that has those activities;
  - the 18+ area's themed experiences, which stay for matches only. A couple who are also a match can reach them there; Modo Casal doesn't need a match.
- **Privacy and safety:** leave Modo Casal, undo the link, block the partner, report the partner.

Before both have confirmed, the page shows the notice and the confirmation instead, with undoing the link, blocking and reporting already available.

**Unauthorized access.** The dashboard is only ever filled by functions that check who's asking:

- a player sees only their own couple;
- nothing about the couple, its history or its sessions is returned to anyone else;
- a couple that hasn't been confirmed by both returns nothing beyond its own state.

## Leaving, removing, blocking

Either partner can, at any time, with no reason asked:

- **Leave Modo Casal.** Their confirmation, and their agreement to couples challenges, are withdrawn at once.
  - The dashboard closes for both until they confirm again.
  - An open session ends.
  - The couples challenge leaves any Verdade ou Desafio wheel the two share, and a couples challenge on screen is skipped.
  - The link stays, so coming back only needs a new confirmation.
- **Undo the link.** It ends for both. Their confirmations are withdrawn, their themes and their sessions are deleted, and the couples challenge leaves their wheel. Each can invite again.
- **Block or report.** Blocking ends the couple for both, as above, and the two no longer see each other anywhere in the app. Reporting uses the app's usual report form, and can block too.

A couple also ends, the same way, when:

- either is suspended or banned;
- the connection it was made through ends: the friendship, for a couple made by a link, a friend or a room; the match, for a couple made from a match;
- either deletes their account (the couple is then deleted).

**Warned first.** Removing a friend, removing a match or blocking someone asks for confirmation, as before. When that would also end Modo Casal with them, the question now says so, in a highlighted line: "Vocês estão no Modo Casal: desfazer a amizade também encerra o Modo Casal com Lia, para os dois." It appears only when it's true: removing a friend doesn't end a couple made from a match, and removing a match doesn't end one made through the friendship.

The other partner only learns that it has ended, never why. Every one of these actions works whatever the switches say, and even for a suspended account.

## Matches in Modo Casal

Added after Step 4, on 22 December 2026, with the project owner's approval: the app is for couples who already know each other and for people who meet through matchmaking. Two players with an active match can invite each other directly, without becoming friends first. The migration is [`20261226120000_let_matches_join_couples_mode.sql`](../../supabase/migrations/20261226120000_let_matches_join_couples_mode.sql).

- **Where.** A match's page has a Modo Casal card, and Modo Casal's own page lists the player's matches next to their friends (a match who is also a friend is listed once, with the friends).
- **Who.** Only while both can meet players: discovery on, both verified adults in good standing, and no block between them, as for anything else between matches. The database checks again when the invitation is answered.
- **The same consent.** The partner accepts or declines; both then confirm the notice before the dashboard opens; either can leave, undo the link, block or report at any time. The invitation tells the partner that accepting doesn't make them friends, and that Modo Casal ends if the match is removed.
- **Never automatic.** A match never becomes a couple by itself, and a couple from a match never becomes a friendship. The dashboard's card-game room no longer makes its two players friends either (for a couple made through a friendship, they already are).
- **What a couple depends on.** A couple made from a match ends, for both, when the match ends: removed by either, ended by a block or by moderation. An invitation from a match that's still waiting is cancelled, and the card-game room opened from Modo Casal between the two closes, unless they're friends, so nothing of the couple outlives the match. A couple made by a link, a friend or a room depends on the friendship instead, as before. If two players are both friends and a match, an invitation is made through the friendship.
- **One couple at a time.** Unchanged, and checked under real concurrency: see [Database and security](#database-and-security).
- **Age.** The Intimate level and the restricted pack keep their own checks (both partners able to enter the 18+ area). The intimate pack stays off, and out of the Android and iOS builds.

## Couples challenges

Activities for two partners in the same place, about connection, affection, communication, trust, comfort and romance. They're under their own switch, `couple_activities`, as well as `couples_mode`.

1. **Agreeing.** Each partner agrees to couples challenges once, after reading how they work:
   - they're for being together, in the same place;
   - each chooses privately how far to go, and the lower choice applies;
   - either can skip or stop without explaining;
   - the Intimate level is for verified adults only, and never explicit.

   The agreement is kept against its own notice version, like the participation. Sessions need both.

2. **Themes.** Each partner chooses, privately, which of the six themes they're open to (all six to begin with). Only activities on a theme both chose come up. Neither ever sees the other's themes.
3. **A session.** Either partner starts one (one open at a time). Each then joins it, choosing privately:
   - **a level:** 1 Suave, 2 Próximo or 3 Íntimo;
   - **that the two are together**, in the same place (required).

   The session plays at the lower of the two levels, and neither ever sees the other's choice. Level 3 can only be chosen by a player who can enter the 18+ area.

4. **Drawing.** Either presses **Sortear atividade**. The server draws one at random and keeps it, so both see the same card:
   - from the packs both apps can show;
   - up to the session's level;
   - on a theme both chose;
   - never one already drawn in this session, or one either declined on the wheel;
   - first those the two have never had, then those they had longest ago.

   Drawing the same card again (a second tap, a retry, both pressing at once) gives the same card.

5. **The card.** Its theme, title and what to do, each partner in their own language. Either can press **Fizemos** (done) or **Pular** (skip), with no penalty, then **Próxima atividade**.
6. **Changing the level.** Either can change their own choice during the session. The session's level follows.
7. **Ending.** Either can end the session for both, at any time.
8. **History.** Ended sessions are listed, with their date, level and how many activities were done. That's all that's kept: which activity was drawn, when, and whether it was done or skipped. Nothing either partner says or does is recorded.

**Withdrawn cards.** A card on screen is taken away (shown as withdrawn, with a way to draw the next) as soon as it's no longer allowed for the two, for example:

- an age check lapses, or a partner leaves the 18+ area;
- the 18+ area's guidelines are withdrawn;
- a partner removes the card's theme;
- the pack is switched off.

If nothing is left for the two at their level and themes, the session says so.

A session nobody has used for 6 hours ends by itself, the next time either partner opens Modo Casal, or at the nightly clean-up.

## On Verdade ou Desafio's wheel

Step 3 left the wheel's **Desafio para casais** segment listed but off. Step 4 turns it on, under the `couple_activities` switch:

- **Who sees it.** It's on a game's wheel only when the two players are a couple in Modo Casal, both have confirmed, and both have agreed to couples challenges. A game between anyone else never shows it, and the database refuses the request that would add it.
- **Together.** In such a game, each player sees a **Desafio para casais** card, both while choosing levels and during play. Each says **Estamos juntos agora** when the two are in the same place. The segment joins the wheel only once both have said so, for that game. Either can say **Não estamos juntos**, which takes it off at once.
- **What it draws.** An activity from the same catalogue as the sessions, on a theme both chose, at a level that follows the game's:
  - game levels 1 and 2 give activity level 1;
  - game level 3 gives level 2;
  - game level 4 gives level 3, which also needs both players in the 18+ area, as the game's level 4 already does.
- **Playing it.** It's for both players together. As for every turn, the player whose turn it is says it's done, and either can skip it or say **Esse não**. An activity declined this way never comes back for the two, on the wheel or in a session.
- **When it goes.** It leaves the wheel at once when either leaves Modo Casal, withdraws their agreement, removes the partner, blocks, or says they're not together. A couples challenge on screen is then skipped.

## How it connects to the rest of the app

- **Navigation.** A Modo Casal section on **Jogar**, and its waiting count on the **Jogar** badge in both navigations. Partner links open the app on Android and iOS, like room links.
- **Friends.** Each friend's card has **Convidar para o Modo Casal**, or, if they're the partner or one has invited the other, a way into Modo Casal. Nothing is offered while the player has another partner. Removing the friend warns first if it ends Modo Casal.
- **Matches.** A match's page has the same Modo Casal card, and removing the match or blocking warns first if it ends Modo Casal.
- **Private rooms.** A room from an invitation link offers Modo Casal with the other player. The dashboard's card game opens a room for the two through the same invitation system. It's recorded as an invitation one sent and the other accepted, marked as from Modo Casal, so it isn't listed among the invitations the player sent.
- **Quiz.** The dashboard starts or opens Entre Nós with the partner, lists their completed quizzes, and sums up their answers by theme.
- **Verdade ou Desafio.** The dashboard starts or opens a game with the partner, and the couples challenge segment is on the wheel as described above.
- **Card game.** As above.
- **Consent.** Participation and agreement to couples challenges are kept in `couple_consents`, against a notice version and a language, with the time given and the time withdrawn, as the 18+ area's consents are. The Intimate level relies on the 18+ area's own consents and age check.
- **Game history.** The dashboard's history reads the existing games' records. Nothing is copied.

## The content

48 activities were written for the app, in Brazilian Portuguese, English and Spanish, in two packs:

| Pack                            | Level 1 Suave | Level 2 Próximo | Level 3 Íntimo | Total | State                                                    |
| ------------------------------- | ------------- | --------------- | -------------- | ----- | -------------------------------------------------------- |
| `essentials` (Essenciais)       | 18            | 18              | 0              | 36    | On, in every build                                       |
| `intimate` (Íntimo), restricted | 0             | 0               | 12             | 12    | **Off** in the database, **left out** of Android and iOS |

Each pack has activities on all six themes: three per theme at each of its levels for `essentials`, two per theme for `intimate`.

- **Tone.** Warm, adult and never explicit or graphic. The essentials are about talking, laughing, listening, hugs, dancing, massages of the hands and feet, notes and small rituals. The intimate pack adds closeness (lying face to face in low light, a slow dance held close, kisses only where the other invites them, a shoulder massage), with consent built into the activity itself (for example, "if your partner agrees", "take it off the moment they ask", or a word that pauses anything). Nothing describes nudity or sexual acts, nothing asks anyone to take or send a photo, nothing involves alcohol, and nothing needs more than the two of them and what's at home.
- **For any couple.** No activity assumes either partner's gender.
- **Checked by tests.** A test checks every language for explicit or graphic words, gendered words, texts that are too long or missing, and duplicates.
- **Ids, not text.** The database keeps only ids (`essentials.kitchen_slow_dance`) and each partner reads the activity in their own language.
- **For review.** Every activity is listed at the end of this document. The client should review them before anything is switched on.

## App stores and the law

The Apple compatibility assessment ([apple-app-store-investigation.md](../milestone-2/apple-app-store-investigation.md)) was reviewed for this step. It rates:

- intimate, non-graphic content between **partners linked by invitation** YELLOW (row 26);
- the same content between **strangers matched through Discovery** RED (row 27);
- "Kama Sutra" apps low-value, under guideline 4.3(b).

Its recommended path, Architecture A+, is a couples mode for partners linked by invitation, kept out of Discovery, and worth asking Apple about before shipping. Step 4 followed that, and one part has since changed:

- **Matches can now be invited.** The project owner approved it on 22 December 2026 (see [Matches in Modo Casal](#matches-in-modo-casal)). This moves Modo Casal closer to the assessment's row 27, which rates intimate content between players matched through Discovery RED, and away from A+'s "kept out of Discovery and matches". What still separates them: an explicit invitation and acceptance, both confirming a notice, verified adults only, and the intimate pack off and absent from the native builds. While the intimate pack is off, couples challenges use only the essentials pack, for matches as for everyone, and it describes nothing intimate. Switching the intimate pack on would make it available to couples from a match too, if both can enter the 18+ area: that decision should wait for Apple's and the lawyer's answers. Question 7 for Apple, in the assessment, should now say that partners may also have met through matchmaking.
- **Restricted content left out of the native builds.** The intimate pack's text isn't in the Android and iOS builds at all, not just switched off.
  - `npm run build:native-web` (`vite build --mode native`) replaces `src/content/coupleActivities/packs/intimate.ts` with an empty pack. Codemagic's iOS build already uses it.
  - Each app tells the database which packs it can show, and the server only draws from packs both partners' apps have.
  - Checked: after a native build, none of the intimate pack's ids or texts are in the output; the normal web build has them.
  - Section 8 of the assessment recommended exactly this: exclusion when the build is made.
- **Off pending review.** The intimate pack is also off in the database (`couple_activity_packs.is_active = false`), on every platform, until the distribution and legal reviews.
- **Nothing hidden from reviewers.** What a native build contains (Modo Casal, the essentials pack, the wheel's couples challenge) works the same for everyone once its switches are on, and can be shown to a reviewer. The left-out pack isn't hidden: it's not in the build. Guideline 2.5.19 is about features hidden in a build, which this avoids.
- **The name.** Nothing in the app is called "Kama Sutra", and the activities aren't a positions guide, which is what 4.3(b) dismisses.
- **Privacy (LGPD).** Answers about sex life are sensitive data. Modo Casal keeps no answers or descriptions of what partners do: only which activity was drawn and whether it was done or skipped, each partner's private level and themes, and their consents. Ending the link deletes the themes and sessions.

Still needed: the lawyer's view, Apple's reaction (the assessment suggests asking before submitting, and the question now has to include matches), and the client's review of the content. See [What it needs before it can be used](#what-it-needs-before-it-can-be-used).

## Database and security

Two new migrations: [`20261225120000_add_couples_mode.sql`](../../supabase/migrations/20261225120000_add_couples_mode.sql), and, for matches, [`20261226120000_let_matches_join_couples_mode.sql`](../../supabase/migrations/20261226120000_let_matches_join_couples_mode.sql). No existing migration was changed: the second replaces four functions (`couple_connection`, `link_couple`, `end_couple_with_friendship`, Friends' `befriend_room_players`), widens the check on how a couple was made, and adds the trigger that ends a couple from a match when the match ends.

- **Tables.**
  - `couple_activity_packs` and `couple_activities`: the catalogue, ids only.
  - `couples`: an invitation or a link between two players, its state and how it ended.
  - `couple_members`: one row per partner while linked, with their private themes. A player can be in one.
  - `couple_consents`: each partner's participation and agreement to couples challenges, with its version, language, and when it was given and withdrawn.
  - `couple_sessions` and `couple_session_cards`: sessions, each partner's private level and "together", and the cards drawn.
  - `private.couple_settings`: the 48-hour invitation, the 24-hour wait after a decline, the daily limit, the notices' versions, the 6-hour idle limit and the clean-up periods.
  - Verdade ou Desafio's games gain each player's "together" and packs; its turns gain the activity drawn.
  - Room invitations gain a mark for those opened from Modo Casal.
- **Rules kept by the tables themselves.**
  - One partner and one waiting invitation per player, and one open session per couple.
  - A session never plays above either partner's level.
  - A link always has its fingerprint; a linked couple always has two players.
  - A turn has an activity exactly when it's a couples challenge.
  - Statuses and times always agree.
- **Access.** Row-level security is on, and players have no rights on any of the tables, apart from reading their own membership row, which the couple's live channel needs. Everything goes through 24 new functions that check who's asking:
  - invitations: `create_couple_link`, `check_couple_link`, `answer_couple_link`, `invite_couple_partner`, `answer_couple_invitation`, `cancel_couple_invitation`;
  - taking part: `join_couples_mode`, `leave_couples_mode`, `remove_couple_partner`;
  - the dashboard: `get_my_couples`, `get_couple_history`, `get_couple_insights`, `open_couple_room`;
  - challenges: `join_couple_activities`, `leave_couple_activities`, `set_couple_focuses`, `get_couple_sessions`, `start_couple_session`, `join_couple_session`, `draw_couple_activity`, `resolve_couple_activity`, `end_couple_session`;
  - the wheel: `get_truth_or_dare_couple`, `set_truth_or_dare_together`.

  `spin_truth_or_dare` and `get_truth_or_dare_turns` were made again with the activity drawn.

- **Races.** Every change locks the two players, then the couple, then a session or a game, in the same order as the rest of the app. Two devices acting at once are handled one after the other: drawing the same card twice gives one card, and answering one invitation twice changes nothing.
- **One couple at a time, under real concurrency.** Two acceptances involving the same player but different partners don't share a lock, so both can pass the "already linked?" checks at the same moment. What stops the second is the unique key on `couple_members.player_id`: its insert waits for the first request, then fails, and is reported as `couple_already_linked`, undoing everything the second request did. This was checked on a real PostgreSQL 17.12 server, outside the project, with all 40 migrations applied and two connections racing each other in six cases. In every case the second request waited for the lock, then was refused or saw the first:
  - one player accepting two invitations, from a match and a friend, at once;
  - two players accepting invitations that both involve a third, in either order;
  - two matches inviting each other at once (one couple);
  - one partner link accepted by two players at once;
  - a match removed while its invitation is being accepted (no couple left).

  The automated tests can't run two connections, since PGlite has only one, so they check each order one after the other, and that the unique key refuses a second couple.

- **Limits.** The existing ones apply. Invitations, answers, confirmations and leaving use the interaction allowance; themes the settings allowance; drawing and resolving cards count as game moves; reading uses the browse and conversation allowances.
- **Switches.** `couples_mode` and `couple_activities`, both **off**. While they're off, the functions refuse and the app shows nothing. Leaving, undoing the link, withdrawing agreement and ending a session always work.
- **Live updates.** Every change tells both partners on their private channels (`player:<id>`, event `couple`), with an empty message, and each app reads again. Being in Modo Casal now is shared only on `couple:<id>`, a private channel only the two linked partners can join.
- **Clean-up**, each night at 03:55 UTC (`delete-old-couples`):
  - invitations nobody answered expire;
  - sessions idle for 6 hours end;
  - ended sessions are deleted after 180 days, and ended couples and invitations after 30;
  - nothing between two players is deleted by the clean-up while one has an open report about the other.
- **What it needs first.** The migration builds on the Friends migration, the 18+ area (Milestone 2 Steps 6 and 7), Step 2's quiz migration and Step 3's Verdade ou Desafio migration.

## The app

- **Screens.**
  - `/couple`: inviting a partner and invitations, then the confirmation, then the dashboard.
  - `/couple/invite`: where partner links lead.
  - `/couple/challenges`: a couples challenges session.

  They download in the background with the other screens, in their own bundle, with the activities.

- **Keeping up.** Modo Casal listens for live updates, and also checks regularly, on coming back to the app and on coming back online, so a partner who reconnects finds everything where it was. A player who's offline is told.
- **Files.**
  - `src/services/couples.ts` holds the calls; `src/services/truthOrDare.ts` gains the "together" calls.
  - `src/hooks/useCouple.ts` and `useCoupleDetails.ts`, and `src/components/couples/` (the provider, the onboarding, the confirmation, the dashboard and its parts, the options on friends and rooms).
  - `src/components/truthOrDare/CoupleTogether.tsx`, and the turn result and history, which show the activity.
  - `src/pages/CouplePage.tsx`, `CoupleInvitePage.tsx` and `CoupleSessionPage.tsx`.
  - `src/content/coupleActivities/` holds the activities, levels, themes and packs.
  - `src/i18n/locales/*/couples.ts` holds the texts.

## Tests

38 new tests in Step 4, all passing (450 in all), and 5 more for matches afterwards (see [Milestone 3's status](implementation-status.md)).

- **`tests/couples.test.ts` (35), on a real PostgreSQL database (PGlite) with every migration applied.**
  - **Invitations.** The switches; link invitations, with the fingerprint, expiry and replacement; declining, cancelling; direct invitations to a friend, a room partner or a match, and never to a stranger; inviting each other; the wait after a decline and the daily limit.
  - **Matches.** Inviting a match only while both can meet players, checked again on answering; accepting without becoming friends; removing the match ending the couple, its sessions and its card-game room, and cancelling a waiting invitation; a couple depending on what it was made through; one couple at a time in every order.
  - **Acceptance.** Accepting makes friends; friends are never made a couple; both must confirm, against the current notice version, before anything opens.
  - **Unauthorized access.** Strangers, and partners before both confirm, get nothing from any function; private levels and themes are never shown to the other.
  - **Termination.** Leaving, removing the partner, blocking, suspension, removing the friend, and deleting the account, each ending what it should, for both.
  - **Consent withdrawal.** Withdrawing agreement ends a session and takes the couples challenge off the wheel.
  - **Activity selection.** Levels, the lower choice, level 3 needing the 18+ area and the pack switched on, packs both apps have, themes, random drawing without repeats, the same card for a repeated or simultaneous draw, done and skip, and cards withdrawn when an age check lapses or a theme is removed.
  - **Game integration.** The wheel's couples challenge only for an eligible couple who both said they're together; declined activities never coming back; the wheel refitted when either leaves or removes the other; the card-game room not listed as an invitation sent.
  - **Quiz integration and history.** The history and insights from quizzes, Verdade ou Desafio, sessions and the card game.
  - **Reconnection and live updates.** The presence channel only for the two partners, announcements on every change, and finding everything where it was.
  - **Clean-up** and its nightly job.
- **`tests/coupleActivitiesContent.test.ts` (8).** Packs and ids; every text in every language and its length; nothing explicit and no gendered words; no duplicates; the native build's list of left-out files equal to the restricted packs; the database's catalogue equal to the content, and its constraints.
- **`tests/appLink.test.ts`** now checks that partner links open the app, and that Modo Casal's other pages can't be opened by a link.

Five existing tests were changed only to include Modo Casal, and none was weakened:

- **`access.test.ts`** lists the seven new tables, which players can't read or change, and counts the 24 new functions, which anonymous visitors can't call.
- **`restrictions.test.ts`** refuses Modo Casal to suspended players, and still lets them leave, undo the link, withdraw and end a session.
- **`experiences.test.ts`** includes both switches in the list of features older builds see.
- **`truthOrDareContent.test.ts`** expects the couples challenge segment to be ready.
- **`i18n.test.ts`** (unchanged) checks every new text exists in all three languages, with the same placeholders.

**Screens.** They were checked in Chrome on the local dev server, with the database calls answered in the browser, so nothing reached the test or live project. They were checked at 320, 390, 662 and 1280 px, in all three languages, with no page errors:

- inviting, with an invitation received and a link sent;
- the confirmation;
- the dashboard, with and without agreement to couples challenges;
- a partner link;
- joining a session, a card, and a withdrawn card;
- the wheel with the couples challenge, and its card.

**Builds.** `npm run build` and the native build both pass. After the native build, the intimate pack's ids and texts are absent from the output; after the web build, they're present.

## Limitations

- **The framework, not the full content the client asked for.** There are 48 activities, of which 12 are off. A "Kama Sutra" catalogue in the client's sense (positions, illustrations, animations) isn't built, and the assessment advises against it in the App Store.
- **No two-account check yet.** The flows are tested on a database and in the browser, but not on two phones against the test project.
- **No notifications outside the app.** An invitation or a confirmation reaches the partner when they open the app, and waits on the **Jogar** badge.
- **Being together is taken on trust.** The app asks both partners to say they're together; it doesn't check where they are, and it shouldn't.
- **A partner's link shows its share options only on the device that made it.** The database keeps only the link's fingerprint, so another device can make a new link instead.
- **One partner at a time.** By design, approved on 22 December 2026: inviting someone else means undoing the current link first.

## What it needs before it can be used

1. **The migrations it builds on.** These are on the test project only, or on none. Live needs them, in this order, before this one:
   - the Friends migration (`20261219120000_add_friends.sql`);
   - Steps 6 and 7 of Milestone 2 (the 18+ area);
   - Step 2's quiz migration (`20261223120000_add_quiz.sql`);
   - Step 3's Verdade ou Desafio migration (`20261224120000_add_truth_or_dare.sql`).
2. **Applying it**, first to the test project, with approval, a verified backup and the usual checks.
3. **A two-account check on the test project**: inviting by link and from Friends, both confirming, the dashboard on two phones, a session, the wheel's couples challenge, leaving and coming back, removing, blocking, and one phone going offline.
4. **The client's review of the activities** listed below, and of the notices' wording (both versions are drafts, `2026-12-22-draft`).
5. **The lawyer's view** on keeping couples' consents and session records under the LGPD, and on the intimate pack.
6. **Apple**, as the assessment recommends: describe Modo Casal, including that partners may have met through matchmaking, and ask before submitting an iOS build with it on. Answer the age-rating questions honestly.
7. **Turning on the switches**, `couples_mode` then `couple_activities`. This is the project owner's decision. The Intimate level also needs the 18+ area's switch, and the intimate pack switched on in the database (`couple_activity_packs.is_active`), which should wait for steps 4 to 6.

## Adding a pack of activities

1. Write the pack in a new file in `src/content/coupleActivities/packs/`, with a new id, and add it to `PACKS` in `index.ts`. Every activity needs all three languages and a lasting id of the form `<pack>.<words>`.
2. If it's restricted, set `restricted: true` and add its file to `src/content/coupleActivities/nativeBuild.ts`, so the Android and iOS builds leave it out.
3. Add its rows in a **new** migration, with the pack switched off (`is_active = false`) until it's been reviewed. Never edit a migration that has been applied; retire activities with `is_active = false` instead of deleting them, so past sessions still read.
4. Run `npm test`. `tests/coupleActivitiesContent.test.ts` checks ids, translations, tone and the native build's list.
5. Update the list below.

While `20261225120000_add_couples_mode.sql` is on no database, its catalogue is generated from the content files, so changing a text needs nothing in the database.

## Every activity

Generated from the content files on 22 December 2026, by pack, level and theme. Each activity shows its id, then its title and text in pt-BR, en and es.

### Essenciais (`essentials`)

Connection, affection, conversation and romance, to do together now.

#### Level 1: Suave (Gentle, Suave)

##### Connection, level 1 (3)

**`essentials.three_good_things`**

- pt-BR: **Três coisas boas.** Cada um conta três coisas boas da sua semana, quanto menores melhor. Depois, escolham uma para comemorar juntos.
- en: **Three good things.** Each of you shares three good things from your week, the smaller the better. Then choose one to celebrate together.
- es: **Tres cosas buenas.** Cada uno cuenta tres cosas buenas de su semana, cuanto más pequeñas mejor. Después, elijan una para celebrar juntos.

**`essentials.eye_contact_minute`**

- pt-BR: **Um minuto de olhar.** Sentem-se de frente e olhem nos olhos um do outro por um minuto, sem falar. Rir vale; se acontecer, comecem de novo.
- en: **One minute of eye contact.** Sit facing each other and look into each other’s eyes for one minute, without talking. Laughing is allowed; if it happens, start again.
- es: **Un minuto de mirada.** Siéntense frente a frente y mírense a los ojos durante un minuto, sin hablar. Reírse está permitido; si pasa, empiecen de nuevo.

**`essentials.first_impressions`**

- pt-BR: **Primeira impressão.** Contem o que cada um pensou do outro na primeira vez que se viram, e uma coisa que acabou sendo bem diferente.
- en: **First impressions.** Tell each other what you thought the first time you met, and one thing that turned out completely different.
- es: **Primera impresión.** Cuéntense qué pensó cada uno del otro la primera vez que se vieron, y una cosa que resultó ser muy distinta.

##### Affection, level 1 (3)

**`essentials.long_hug`**

- pt-BR: **Abraço demorado.** Abracem-se por vinte segundos, mais do que o normal. Reparem como é ficar um pouquinho mais.
- en: **A long hug.** Hug for twenty seconds, longer than usual. Notice what it’s like to stay a little longer.
- es: **Un abrazo largo.** Abrácense durante veinte segundos, más de lo habitual. Noten cómo se siente quedarse un poquito más.

**`essentials.compliment_exchange`**

- pt-BR: **Troca de elogios.** Revezem-se fazendo três elogios bem específicos, um de cada vez. Quem recebe só pode responder “obrigado”.
- en: **Trading compliments.** Take turns giving three very specific compliments, one at a time. Whoever receives one may only say “thank you”.
- es: **Intercambio de halagos.** Túrnense para hacer tres halagos muy concretos, uno a la vez. Quien lo recibe solo puede responder “gracias”.

**`essentials.hand_lines`**

- pt-BR: **As linhas da mão.** Segure a mão do outro e percorra devagar as linhas dela com a ponta do dedo, sem pressa. Depois, troquem.
- en: **The lines of a hand.** Hold your partner’s hand and slowly trace its lines with a fingertip, unhurried. Then switch.
- es: **Las líneas de la mano.** Toma la mano del otro y recorre despacio sus líneas con la punta del dedo, sin prisa. Después, cambien.

##### Communication, level 1 (3)

**`essentials.best_and_hardest`**

- pt-BR: **O melhor e o mais difícil.** Cada um conta a melhor e a parte mais difícil do seu dia. Quem ouve não dá conselho: só pergunta como foi se sentir assim.
- en: **The best and the hardest.** Each tell the best and the hardest part of your day. Whoever listens gives no advice, only asks how it felt.
- es: **Lo mejor y lo más difícil.** Cada uno cuenta la mejor y la parte más difícil de su día. Quien escucha no da consejos: solo pregunta cómo se sintió.

**`essentials.mirror_listening`**

- pt-BR: **Escuta espelho.** Um fala por um minuto sobre algo que está na cabeça; o outro repete com as próprias palavras o que entendeu. Depois, troquem.
- en: **Mirror listening.** One talks for a minute about something on their mind; the other repeats it back in their own words. Then switch.
- es: **Escucha espejo.** Uno habla durante un minuto de algo que tiene en mente; el otro repite con sus propias palabras lo que entendió. Después, cambien.

**`essentials.one_wish_this_week`**

- pt-BR: **Um pedido da semana.** Cada um pede uma coisa pequena para esta semana: uma ligação, um passeio, uma ajuda com algo. Combinem quando.
- en: **One wish for this week.** Each ask for one small thing this week: a call, a walk, a hand with something. Agree on when.
- es: **Un deseo para esta semana.** Cada uno pide algo pequeño para esta semana: una llamada, un paseo, una ayuda con algo. Acuerden cuándo.

##### Trust, level 1 (3)

**`essentials.guided_walk`**

- pt-BR: **Passeio guiado.** Um fecha os olhos e o outro o guia pela mão pelo cômodo, devagar e com cuidado. Depois, troquem.
- en: **A guided walk.** One closes their eyes and the other guides them by the hand around the room, slowly and carefully. Then switch.
- es: **Paseo guiado.** Uno cierra los ojos y el otro lo guía de la mano por la habitación, despacio y con cuidado. Después, cambien.

**`essentials.few_people_know`**

- pt-BR: **Pouca gente sabe.** Cada um conta uma coisa sobre si que pouca gente sabe. Pode ser algo leve.
- en: **Few people know.** Each tell one thing about yourself that few people know. Something light is fine.
- es: **Poca gente lo sabe.** Cada uno cuenta algo de sí mismo que poca gente sabe. Puede ser algo ligero.

**`essentials.small_promise`**

- pt-BR: **Uma pequena promessa.** Cada um faz uma promessa pequena que dá para cumprir nesta semana, e diz como o outro vai saber que foi cumprida.
- en: **A small promise.** Each make a small promise you can keep this week, and say how the other will know you kept it.
- es: **Una pequeña promesa.** Cada uno hace una pequeña promesa que pueda cumplir esta semana, y dice cómo sabrá el otro que la cumplió.

##### Comfort, level 1 (3)

**`essentials.cosy_corner`**

- pt-BR: **Cantinho aconchegante.** Juntos, montem o cantinho mais aconchegante que conseguirem, com mantas e almofadas, e fiquem ali por cinco minutos.
- en: **The cosiest corner.** Together, build the cosiest corner you can with blankets and pillows, and stay there for five minutes.
- es: **El rincón más acogedor.** Juntos, armen el rincón más acogedor que puedan, con mantas y cojines, y quédense ahí cinco minutos.

**`essentials.drink_just_right`**

- pt-BR: **Do jeitinho que gosta.** Um prepara uma bebida quentinha do jeito que o outro gosta, sem perguntar nada. Descubram o quanto acertou.
- en: **Just how you like it.** One makes a warm drink exactly the way the other likes it, without asking. Find out how close you got.
- es: **Justo como te gusta.** Uno prepara una bebida caliente justo como le gusta al otro, sin preguntar. Descubran qué tanto acertó.

**`essentials.comfort_signal`**

- pt-BR: **O sinal de vocês.** Combinem uma palavra ou um gesto que queira dizer “preciso de um abraço” ou “preciso de um tempo”, para usar em qualquer dia.
- en: **Your signal.** Agree on a word or gesture that means “I need a hug” or “I need a moment”, to use any day.
- es: **Su señal.** Acuerden una palabra o un gesto que signifique “necesito un abrazo” o “necesito un momento”, para usar cualquier día.

##### Romance, level 1 (3)

**`essentials.first_date_again`**

- pt-BR: **Primeiro encontro, de novo.** Planejem juntos uma versão pequena do primeiro encontro para repetir este mês: a mesma comida, a mesma música ou o mesmo lugar.
- en: **First date, again.** Plan together a small version of your first date to recreate this month: the same food, the same song or the same place.
- es: **Primera cita, otra vez.** Planeen juntos una versión pequeña de su primera cita para repetir este mes: la misma comida, la misma canción o el mismo lugar.

**`essentials.toast_to_us`**

- pt-BR: **Um brinde a nós.** Levantem qualquer copo e cada um faz um brinde curtinho aos dois.
- en: **A toast to us.** Raise any glass and each make a short toast to the two of you.
- es: **Un brindis por nosotros.** Levanten cualquier vaso y cada uno hace un brindis cortito por los dos.

**`essentials.photo_with_a_story`**

- pt-BR: **Foto com história.** Procurem uma foto dos dois e contem o que cada um lembra daquele dia que a foto não mostra.
- en: **A photo with a story.** Find a photo of the two of you and tell each other what you remember of that day that the photo doesn’t show.
- es: **Foto con historia.** Busquen una foto de los dos y cuéntense lo que cada uno recuerda de ese día que la foto no muestra.

#### Level 2: Próximo (Close, Cercano)

##### Connection, level 2 (3)

**`essentials.breathing_together`**

- pt-BR: **Respirar juntos.** Sentem-se encostados de costas e respirem devagar até a respiração dos dois entrar no mesmo ritmo. Fiquem assim por dois minutos.
- en: **Breathing together.** Sit back to back and breathe slowly until your breathing falls into the same rhythm. Stay like that for two minutes.
- es: **Respirar juntos.** Siéntense espalda con espalda y respiren despacio hasta que su respiración tome el mismo ritmo. Quédense así dos minutos.

**`essentials.soundtrack_for_two`**

- pt-BR: **Trilha a dois.** Cada um escolhe uma música que lembra o outro. Ouçam as duas juntos, lado a lado, sem celular na mão, e contem o porquê de cada escolha.
- en: **A soundtrack for two.** Each choose a song that reminds you of the other. Listen to both together, side by side, phones down, and explain each choice.
- es: **Banda sonora para dos.** Cada uno elige una canción que le recuerde al otro. Escúchenlas juntos, uno al lado del otro, sin el celular en la mano, y expliquen cada elección.

**`essentials.map_of_us`**

- pt-BR: **O mapa de vocês.** Juntos, listem os lugares que marcam a história de vocês: onde se conheceram, uma viagem, um cantinho preferido. Escolham o próximo lugar para entrar no mapa.
- en: **The map of us.** Together, list the places that mark your story: where you met, a trip, a favourite spot. Choose the next place to add to the map.
- es: **El mapa de ustedes.** Juntos, hagan una lista de los lugares que marcan su historia: donde se conocieron, un viaje, un rincón favorito. Elijan el próximo lugar del mapa.

##### Affection, level 2 (3)

**`essentials.forehead_to_forehead`**

- pt-BR: **Testa com testa.** Encostem as testas, fechem os olhos e fiquem paradinhos assim por um minuto.
- en: **Forehead to forehead.** Rest your foreheads together, close your eyes and stay perfectly still for a minute.
- es: **Frente con frente.** Junten las frentes, cierren los ojos y quédense quietos así durante un minuto.

**`essentials.head_in_your_lap`**

- pt-BR: **Cafuné.** Um deita a cabeça no colo do outro e ganha alguns minutos de cafuné. Depois, troquem, se os dois quiserem.
- en: **Head in your lap.** One of you lays their head in the other’s lap for a few minutes of gentle hair stroking. Then switch, if you both want to.
- es: **Caricias en el pelo.** Uno apoya la cabeza en el regazo del otro y recibe unos minutos de caricias en el pelo. Después, cambien, si los dos quieren.

**`essentials.kitchen_slow_dance`**

- pt-BR: **Dança na cozinha.** Coloquem uma música lenta e dancem onde estiverem, cozinha incluída. Técnica não é necessária.
- en: **A kitchen slow dance.** Put on a slow song and dance wherever you are, kitchen included. No technique required.
- es: **Baile en la cocina.** Pongan una canción lenta y bailen donde estén, cocina incluida. No hace falta técnica.

##### Communication, level 2 (3)

**`essentials.feeling_loved`**

- pt-BR: **Como você se sente amado.** Contem o que mais faz cada um se sentir amado: palavras, tempo juntos, toque, ajuda ou presentes. Deem um exemplo de algo que o outro já fez.
- en: **How you feel loved.** Tell each other what makes you feel most loved: words, time together, touch, help or gifts. Give an example of something the other has done.
- es: **Cómo te sientes querido.** Cuéntense qué los hace sentir más queridos: palabras, tiempo juntos, contacto, ayuda o regalos. Den un ejemplo de algo que el otro ya hizo.

**`essentials.note_read_aloud`**

- pt-BR: **Bilhete em voz alta.** Cada um escreve três linhas sobre o que admira no outro e lê em voz alta, olhando nos olhos.
- en: **A note read aloud.** Each write three lines about what you admire in the other, then read them aloud, looking at each other.
- es: **Una nota en voz alta.** Cada uno escribe tres líneas sobre lo que admira del otro y las lee en voz alta, mirándose a los ojos.

**`essentials.zero_to_ten`**

- pt-BR: **De zero a dez.** Cada um diz, de 0 a 10, o quanto se sente próximo hoje e o que faria a nota subir um ponto. Não precisam resolver nada agora.
- en: **From zero to ten.** Each say, from 0 to 10, how close you feel today and what would add one point. There’s no need to fix anything now.
- es: **De cero a diez.** Cada uno dice, del 0 al 10, qué tan cerca se siente hoy y qué haría subir un punto. No hace falta resolver nada ahora.

##### Trust, level 2 (3)

**`essentials.lean_back`**

- pt-BR: **Pode se apoiar.** Fique bem perto, atrás do outro, que se inclina devagar para trás até os seus braços. Bem baixinho e com calma. Troquem quando quiserem.
- en: **Lean on me.** Stand close behind your partner as they lean back slowly into your arms. Keep it low and gentle. Switch when you’re ready.
- es: **Apóyate en mí.** Ponte muy cerca, detrás del otro, que se inclina despacio hacia atrás hasta tus brazos. Bien bajito y con calma. Cambien cuando quieran.

**`essentials.share_a_worry`**

- pt-BR: **Uma preocupação.** Cada um divide uma preocupação que vem carregando. O outro só escuta e diz uma coisa que pode ajudar.
- en: **One worry.** Each share a worry you’ve been carrying. The other just listens, then says one thing that might help.
- es: **Una preocupación.** Cada uno comparte una preocupación que viene cargando. El otro solo escucha y dice una cosa que podría ayudar.

**`essentials.felt_safe`**

- pt-BR: **Quando me senti seguro.** Contem um momento em que cada um se sentiu completamente seguro com o outro, e por quê.
- en: **When I felt safe.** Tell each other about a moment when you felt completely safe with the other, and why.
- es: **Cuando me sentí seguro.** Cuéntense un momento en que cada uno se sintió completamente seguro con el otro, y por qué.

##### Comfort, level 2 (3)

**`essentials.hand_massage`**

- pt-BR: **Massagem nas mãos.** Faça uma massagem lenta nas mãos do outro, palma e dedos, perguntando se a pressão está boa. Depois, troquem.
- en: **A hand massage.** Give your partner a slow hand massage, palm and fingers, asking how the pressure feels. Then switch.
- es: **Masaje de manos.** Hazle al otro un masaje lento en las manos, palma y dedos, preguntando si la presión está bien. Después, cambien.

**`essentials.feet_in_your_lap`**

- pt-BR: **Pés no colo.** Um apoia os pés no colo do outro para uma massagem suave, com creme se quiserem. Depois, troquem, se os dois quiserem.
- en: **Feet in your lap.** One rests their feet in the other’s lap for a gentle rub, with lotion if you like. Then switch, if you both want to.
- es: **Pies en el regazo.** Uno apoya los pies en el regazo del otro para un masaje suave, con crema si quieren. Después, cambien, si los dos quieren.

**`essentials.quiet_together`**

- pt-BR: **Silêncio a dois.** Deitem lado a lado, de mãos dadas, por três minutos de silêncio. Sem celular e sem conversa.
- en: **Quiet, together.** Lie side by side, holding hands, for three minutes of quiet. No phones and no talking.
- es: **Silencio para dos.** Acuéstense uno al lado del otro, tomados de la mano, durante tres minutos de silencio. Sin celular y sin hablar.

##### Romance, level 2 (3)

**`essentials.by_candlelight`**

- pt-BR: **À luz de velas.** Diminuam a luz, acendam uma vela se puderem e perguntem um ao outro: “quando você soube que gostava de mim?”
- en: **By candlelight.** Dim the lights, light a candle if you can, and ask each other: “When did you know you liked me?”
- es: **A la luz de las velas.** Bajen la luz, enciendan una vela si pueden y pregúntense: “¿cuándo supiste que te gustaba?”

**`essentials.hidden_love_note`**

- pt-BR: **Bilhete escondido.** Cada um escreve um bilhete de amor curto e esconde num lugar onde o outro vai encontrar nesta semana.
- en: **A hidden love note.** Each write a short love note and hide it somewhere the other will find it this week.
- es: **Una nota escondida.** Cada uno escribe una nota de amor corta y la esconde en un lugar donde el otro la encuentre esta semana.

**`essentials.kiss_on_the_hand`**

- pt-BR: **Beijo na mão.** Beije a mão do outro e depois a testa, devagar e com intenção. Depois, é a vez do outro.
- en: **A kiss on the hand.** Kiss your partner’s hand, then their forehead, slowly and with intention. Then it’s their turn.
- es: **Un beso en la mano.** Besa la mano del otro y después la frente, despacio y con intención. Luego es su turno.

### Íntimo (`intimate`)

Sensual closeness, nothing explicit, for verified adults. Restricted: off in the database, and left out of the Android and iOS builds.

#### Level 3: Íntimo (Intimate, Íntimo)

##### Connection, level 3 (2)

**`intimate.just_the_two_of_us`**

- pt-BR: **Só nós dois.** Desliguem todas as telas e deitem de frente um para o outro, com pouca luz. Revezem-se dizendo, devagar, o que mais acham atraente no outro.
- en: **Just the two of us.** Switch off every screen and lie facing each other in low light. Take turns saying, slowly, what you find most attractive in the other.
- es: **Solo nosotros dos.** Apaguen todas las pantallas y acuéstense frente a frente, con poca luz. Túrnense para decir, despacio, lo que más les atrae del otro.

**`intimate.breath_close`**

- pt-BR: **Respiração de perto.** Sentem-se de frente, perto o bastante para sentir a respiração um do outro, de olhos fechados, por dois minutos.
- en: **Close enough to breathe.** Sit facing each other, close enough to feel each other’s breath, eyes closed, for two minutes.
- es: **Respiración de cerca.** Siéntense frente a frente, lo bastante cerca para sentir la respiración del otro, con los ojos cerrados, durante dos minutos.

##### Affection, level 3 (2)

**`intimate.kisses_by_invitation`**

- pt-BR: **Beijos a convite.** Um escolhe três lugares, como a bochecha, o pescoço, o ombro ou a mão, e o outro beija ali, devagar, um de cada vez. Depois, troquem.
- en: **Kisses by invitation.** One names three places, such as a cheek, the neck, a shoulder or a hand, and the other kisses them there, slowly, one at a time. Then switch.
- es: **Besos por invitación.** Uno elige tres lugares, como la mejilla, el cuello, el hombro o la mano, y el otro lo besa ahí, despacio, uno a la vez. Después, cambien.

**`intimate.written_on_your_back`**

- pt-BR: **Escrito nas costas.** Com a ponta do dedo, escreva uma palavra de carinho nas costas do outro, que tenta adivinhar. Três palavras para cada um.
- en: **Written on your back.** With a fingertip, write a word of affection on your partner’s back for them to guess. Three words each.
- es: **Escrito en la espalda.** Con la punta del dedo, escribe una palabra cariñosa en la espalda del otro, que intenta adivinarla. Tres palabras cada uno.

##### Communication, level 3 (2)

**`intimate.yes_no_maybe`**

- pt-BR: **Sim, não, talvez.** Cada um conta um carinho que adora, um que prefere evitar e um que talvez queira experimentar um dia. Só escutem: ninguém precisa fazer nada agora.
- en: **Yes, no, maybe.** Each name one touch you love, one you’d rather avoid and one you might like to try one day. Just listen: nobody has to do anything now.
- es: **Sí, no, tal vez.** Cada uno cuenta una caricia que le encanta, una que prefiere evitar y una que tal vez quiera probar algún día. Solo escuchen: nadie tiene que hacer nada ahora.

**`intimate.desire_in_three_words`**

- pt-BR: **Em três palavras.** Descreva em três palavras como o outro faz você se sentir quando estão bem perto. Depois, explique uma delas.
- en: **In three words.** Describe in three words how your partner makes you feel when you’re very close. Then explain one of them.
- es: **En tres palabras.** Describe en tres palabras cómo te hace sentir el otro cuando están muy cerca. Después, explica una de ellas.

##### Trust, level 3 (2)

**`intimate.eyes_closed_guide`**

- pt-BR: **De olhos vendados.** Se o outro concordar, cubra os olhos do outro com um lenço macio e guie as mãos do outro até o seu rosto. Tirem o lenço assim que o outro pedir.
- en: **Blindfolded.** If your partner agrees, cover their eyes with a soft scarf and guide their hands to your face. Take it off the moment they ask.
- es: **Con los ojos vendados.** Si el otro está de acuerdo, cúbrele los ojos con un pañuelo suave y guía sus manos hasta tu cara. Quítenlo en cuanto lo pida.

**`intimate.pause_word`**

- pt-BR: **A palavra de pausa.** Combinem uma palavra que pausa qualquer coisa, a qualquer momento, sem perguntas. Depois, cada um conta por que isso importa.
- en: **The pause word.** Agree on a word that pauses anything, at any moment, no questions asked. Then each say why that matters to you.
- es: **La palabra de pausa.** Acuerden una palabra que pause cualquier cosa, en cualquier momento, sin preguntas. Después, cada uno cuenta por qué le importa.

##### Comfort, level 3 (2)

**`intimate.shoulder_massage`**

- pt-BR: **Massagem nos ombros.** Faça uma massagem lenta nos ombros e no pescoço do outro, perguntando a cada minuto se a pressão e o ritmo estão bons. Depois, troquem.
- en: **A shoulder massage.** Give your partner a slow shoulder and neck massage, asking every minute whether the pressure and pace feel right. Then switch.
- es: **Masaje en los hombros.** Hazle al otro un masaje lento en los hombros y el cuello, preguntando cada minuto si la presión y el ritmo están bien. Después, cambien.

**`intimate.warm_bath_ritual`**

- pt-BR: **Ritual do banho.** Prepare um banho quentinho para o outro: toalha, perfume, música. Deixe o outro escolher se você fica ou se prefere um tempo só para si.
- en: **A warm bath ritual.** Prepare a warm bath for your partner: towel, scent, music. Let them choose whether you stay or they’d like some time alone.
- es: **Ritual del baño.** Prepárale al otro un baño calentito: toalla, perfume, música. Deja que elija si te quedas o si prefiere un rato a solas.

##### Romance, level 3 (2)

**`intimate.close_slow_dance`**

- pt-BR: **Dança colada.** Coloquem uma música lenta, abracem-se bem juntinhos e dancem sem falar até a música acabar.
- en: **Dancing close.** Put on a slow song, hold each other close and dance without talking until the song ends.
- es: **Baile pegados.** Pongan una canción lenta, abrácense bien juntitos y bailen sin hablar hasta que termine la canción.

**`intimate.first_kiss_again`**

- pt-BR: **O primeiro beijo.** Contem o que cada um lembra do primeiro beijo de vocês. Depois, recriem esse beijo, ou melhorem.
- en: **The first kiss.** Tell each other what you remember of your first kiss. Then recreate it, or improve on it.
- es: **El primer beso.** Cuéntense lo que cada uno recuerda de su primer beso. Después, recréenlo, o mejórenlo.
