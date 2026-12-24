# Consent and boundaries

Milestone 2, Step 6. Written on 15 December 2026.

How the 18+ area asks for consent, records it, and lets players take it back. Three things need a player's yes, each separately:

- **The guidelines**, once, to enter the area.
- **Their preferences:** whether they can be invited at all, and to which themes.
- **Each experience**, every time, to that theme, with that match.

None of them can be given for someone else, assumed from anything else, or skipped through the API. Each can be taken back at any time, and taking it back works at once, even while the area is switched off or the player's check has lapsed.

**The wording is a draft.** The guidelines and the consent notice are marked version `2026-12-15-draft`. They're for the client and a lawyer to approve in the three languages before the area is switched on ([what's to decide](#still-to-decide)).

## The guidelines

Shown before a player first enters, and on the area's page afterwards:

1. Everyone here is an adult and chose to be here. If someone seems to be under 18, report them straight away.
2. Each experience needs a yes from both of you, every time. A match, or an earlier yes, isn't a yes now.
3. Either of you can stop at any time, without giving a reason. Stopping ends it for both of you straight away.
4. Keep it kind and non-explicit. Messages come from a set list, and nothing explicit is allowed.
5. Never pressure anyone, and don't ask again after a no.
6. Report anything that worries you. Reports are private.

The player ticks "I've read the guidelines and agree to follow them." and presses **Enter the 18+ area**. Pressing it without the tick says "Agree to the guidelines to enter." and records nothing.

**Recorded** (`private.area_agreements`): who, which version of the guidelines, the language they were shown in, when, and, once they leave, when they withdrew. Nothing else. A new row each time someone agrees.

**When the guidelines change,** the project's owner changes `guidelines_version` in `private.experience_settings`, and the app's texts carry the same version. Everyone is then asked to read them again ("The guidelines have changed since you agreed."). Until they agree again, they can't send anything in an experience, start one or be invited, but they can still leave.

## Preferences

Inside the area, under **Your preferences** ("Only you see these."):

- **Open to invitations to experiences**, off until the player turns it on;
- **Themes you'd enjoy**, a card for each theme, with its description and activities, ticked or not.

Saving "open" with no theme says "Choose at least one theme, or turn off invitations.".

**Who sees what:**

- Nobody can invite a player until that player is open to invitations.
- A match sees only the themes both of them chose, and only when both are open and both can enter the area. They never see the rest of the other's list. If the two have none in common, the card says "There's no theme you can invite Bea to right now." That gives no hint of which side is missing: either of them may have chosen no theme, chosen different ones, or not be in the area.
- **Matches you can invite,** on the area's page, gathers what those cards would show: each match the two have a theme in common with, with those themes. It reads the player's 10 newest matches, each through the same function as the card, `get_experience_options`. A match with nothing in common is simply left out, and when nobody is listed the page says only that a match appears there once they're in the area too, open to invitations and have chosen one of your themes. It gives no hint of which side is missing either.
- Nothing about preferences is sent in live updates, shown on profiles, or used for anything else: not discovery, not matching, not ordering. Nothing is worked out from them about a player who hasn't chosen to share them.

**Recorded** (`private.experience_preferences`): one row per player, whether they're open, the themes (20 at most), and when they last changed it. **Deleted** when the player leaves the area or deletes their account.

### Preference categories that would need approval

The architecture takes more kinds of preference without changing how they're kept private: a player opts in, the database decides who may see what, and only what two players share is ever shown, to those two. Today the only categories are "open to invitations" and themes. **Any other category needs the client's approval and a lawyer's opinion first**, because information about a person's sex life or sexual orientation is sensitive personal data under the LGPD (Art. 5, II), with stricter rules. For example:

- whom a player wants to meet (gender, orientation): [D9](../step-1/decisions-required.md#d9-gender-and-interested-in);
- the kind of relationship sought;
- comfort levels, or limits on what a player is happy to receive;
- anything about intimacy, which in the store apps isn't possible anyway ([what can't be built](themed-experiences.md#what-the-client-asked-for-that-cant-be-built)).

None of these is collected now.

## Each experience

On a match's page, the **Themed experience** card offers the themes the two share. Choosing one shows the notice, "Before you agree":

- You're agreeing to this experience only, with Caio.
- Caio has to agree too. Nothing starts until you both have.
- Either of you can leave at any time, without giving a reason. Leaving ends it for both of you straight away.
- Messages come from a set list. Report anything that makes you uncomfortable.

The player ticks "I agree to this experience with Caio." and presses **Invite Caio**. Without the tick: "Tick the box to agree first.", and nothing is sent. The other player sees the invitation ("Bea invited you to "Elegant lounge".") with the same notice and tick box, and **Agree and start** or **Not now**.

**Recorded** (`private.experience_consents`), when each player asks or accepts: the experience, the player, the theme, the notice's version, the language it was shown in, when, and, if they withdraw, when. Nothing else: no reason, no preference, no message.

**What the database insists on:**

- **A consent is for one experience, one theme, one match.** A match, an earlier experience, or the guidelines never count.
- **Only the current notice counts.** The app sends the version it showed. Anything older is refused (`consent_outdated`), and the app reads the area again.
- **Nothing starts without both.** The experience starts only when the second player accepts with their own consent. Accepting through Step 4's ordinary function (`accept_interaction()`) is refused (`consent_required`), so consent can't be skipped. Neither can a player accept their own invitation, or someone else's.
- **Nothing is sent without both standing.** Each message is checked against both consents, at the moment it's stored.
- **In order, on record:** both consents are given before the experience starts, its messages are sent after it starts, and it closes after them, whatever happens at the same moment. The concurrency tests check this on every experience they make.

**Asking for the same theme at once** (both pressing Invite together) counts as a yes from each: it starts, with both consents. **Asking for different themes** at once gives one invitation, waiting for the other.

## Withdrawing

- **Before it starts:** the one who asked can **Withdraw invitation**. The one invited can say **Not now**.
- **Once it's on:** either can **Leave the experience**, after one confirmation ("Leave this experience? It ends for both of you straight away. You don't need to give a reason.").
- **Leaving the 18+ area** withdraws everything at once: every experience and invitation ends, the player's preferences are deleted, and the agreement is marked withdrawn.

Each of these marks the player's consent withdrawn and closes the experience for both, in the same moment, by whichever route it happens. Nothing more can be sent in it. The other player is told only that it ended: "It has ended.", or "Bea said not now." for an invitation. **No reason is asked for, stored or shown,** because there's nowhere to keep one.

The database also closes experiences itself, without anyone withdrawing: a block, a removed match, a suspension, a deleted account, a report that one of them seems under 18, or the area being switched off. The other player sees only that it ended.

## Expiry and renewal

| What                        | How long it lasts                                                                                                                                                                             |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An invitation               | An hour (`request_minutes`), then it expires, and the asker's consent no longer counts for anything. An experience is for now.                                                                |
| A consent to an experience  | That experience only. It ends when the experience does. The next one needs a new yes from both.                                                                                               |
| The consent notice          | Until its version changes. Then new invitations need consent to the new one. Experiences already on aren't affected.                                                                          |
| The guidelines              | Until their version changes, or the player leaves the area. Then they agree again.                                                                                                            |
| Preferences                 | Until the player changes them, leaves the area or deletes their account.                                                                                                                      |
| The age check, for the area | 24 hours after the check (`check_valid_hours`, provisional), or less if the check itself expires sooner. Then a new check: see [age eligibility](age-eligibility.md#how-long-a-check-counts). |

## Limits and cool-downs

| Limit                             | Value                                                                                                                                                   | Where                                        |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Invitations per match, per player | 3 a day (`requests_per_match_per_day`), within Step 4's limit of 10 requests of any kind per match a day                                                | `private.experience_settings`                |
| After a "not now"                 | The player who asked waits 24 hours (`decline_cooldown_hours`) before asking again in that match: "They said not now. You can invite them again later." | `private.experience_settings`                |
| One open experience per match     | At most one invitation or experience at a time between two players                                                                                      | Step 4's rule for every kind of interaction  |
| Asking and accepting              | 20 a minute, 300 a day, shared with Step 4's requests                                                                                                   | `private.take_allowance`, kind `interaction` |
| Messages                          | 30 a minute, 1,000 a day, shared with Step 4's conversations                                                                                            | Kind `message`                               |
| Reading experiences and messages  | 120 a minute, 5,000 a day                                                                                                                               | Kind `conversation`                          |
| Agreeing, saving preferences      | 30 a minute, 500 a day                                                                                                                                  | Kind `settings`                              |
| Leaving, withdrawing              | 20 a minute, 200 a day, as for blocking                                                                                                                 | Kind `safety`                                |

The settings are changed by the project's owner in the SQL editor, within bounds the database checks: an invitation lasts 5 minutes to a day, the cool-down is up to 30 days, and there are 1 to 10 invitations a day.

## Retention

| Record                                                                                      | Kept until                                                                                                                                                       |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| An experience that took place, with its messages and both consents                          | 90 days after it ends                                                                                                                                            |
| An invitation that never started (declined, withdrawn or expired), with the asker's consent | 30 days after it closed, as every request (Step 4)                                                                                                               |
| Anything in a match that ended (a block, a removal)                                         | 30 days after the match ended, as every interaction (Step 4), or the times above if sooner                                                                       |
| Any of these, while a report between the two players is open or being reviewed              | Kept until the report is closed, then as above                                                                                                                   |
| Agreements to the guidelines                                                                | Until the account is deleted, as with the companion's consent (Step 5): it shows what the player agreed to and when                                              |
| Preferences                                                                                 | Until the player leaves the area or deletes the account                                                                                                          |
| A report made from an experience                                                            | As every report (Step 3). It keeps which experience it came from, so a moderator can read the predefined messages and both consent records, never anything typed |

The nightly clean-up (`private.delete_old_records()`) does the deleting. These periods are provisional, until the lawyer answers [D17](../step-1/decisions-required.md#d17-how-long-data-is-kept). Deleting an account deletes all of the player's records at once ([database migrations](database-migrations.md#deleting-an-account)).

## The AI companion

Rubi, the companion from Step 5, **isn't part of the 18+ area, and nothing about it changed.** It doesn't appear in any theme or room, and isn't offered experiences. Its safeguards stay exactly as they were:

- the rules that stop personal details, instruction changes and explicit requests before anything reaches a provider;
- the classifier on every message and reply;
- its instructions, which keep it on safe topics;
- reporting, consent and the limits.

The tests for all of these still pass unchanged ([testing report](testing-report.md#automated-tests)).

It still needs what Step 5 listed before it can be switched on: a provider, chosen, with an account, billing and spending caps; the consent wording approved; the server function deployed; and discovery, which it depends on. No provider was set up and nothing was paid for in this step. A romantic or sexual companion isn't possible with the providers considered: their usage policies forbid it, with no exception for adults, and Brazil's decree treats erotic dialogue with an automated system as pornography ([platform compliance](platform-compliance.md#ai-providers)).

## Still to decide

- **The wording**, in the three languages, of the guidelines, the consent notice, and the area's privacy notes: by the client, then a lawyer. Each new version is a new `*_version`, and asks everyone again.
- **The settings:** how long a check counts (24 hours now), how long an invitation lasts (an hour), the cool-down (a day), and the daily limit (3).
- **Retention:** 90 days for experiences that took place, 30 for invitations that never started, and keeping agreements until the account goes ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)).
- **Any further preference category** ([above](#preference-categories-that-would-need-approval)).
