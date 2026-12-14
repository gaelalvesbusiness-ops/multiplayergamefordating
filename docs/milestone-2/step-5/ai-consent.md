# Consent to the AI companion, and break reminders

Milestone 2, Step 5. Written on 14 December 2026.

Before anything a player writes reaches an AI provider, they read what happens to it and agree, explicitly. They can withdraw at any time. And after a long talk, Rubi's page suggests a short break. This page is how both work, and what still has to be decided. [The AI companion](ai-companion.md) covers the rest of the page, and [AI safety and privacy](ai-safety-and-privacy.md) the checks and what's stored.

**The notice's wording is a draft.** It has to be approved by the project's lawyer before a real AI provider is switched on: see [still to decide](#still-to-decide). It's in the app's texts, one file a language, so it can be changed without touching the code.

## The consent notice

Shown in place of the message box, on the companion's page, until the player agrees. Its title is "Before you talk with Rubi", then "Please read how talking with Rubi works. Nothing you write is sent until you agree." Then seven short parts:

| Part                    | What it says                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Rubi is an AI           | Artificial intelligence, not a person or a player. Its replies are written by a computer, and can be wrong.                                                                                                                                                                                                                                                                                                |
| Who writes the replies  | **With the real provider:** messages are sent to Anthropic, PBC, in the United States, whose AI, Claude, writes the replies; Anthropic doesn't use them to train its models, and keeps them for up to 30 days, or up to 2 years if flagged for breaking its rules. **With the test provider:** the replies are fixed test replies, nothing is sent to an AI service, and agreeing counts for testing only. |
| What is sent            | Each message, with up to the last 12 messages of the same conversation, and Rubi's instructions. Never the player's name, username, email, age, country, profile or account. Messages with personal details are stopped before they're sent.                                                                                                                                                               |
| What is kept            | Conversations are stored in the app so the player can read them again: up to 20, each deleted a year after its last message. A reported reply is kept for the moderators.                                                                                                                                                                                                                                  |
| Deleting                | One conversation, or all, at any time on the page. Deleting the account deletes them too.                                                                                                                                                                                                                                                                                                                  |
| Rules                   | Adults only. The limits, from the database: messages a minute, a day, and their length. Nothing sexual, no personal details, no attempts to change Rubi's instructions. Rubi can't help in an emergency, and doesn't give medical, legal, financial or mental-health advice.                                                                                                                               |
| If you change your mind | Consent can be withdrawn at any time on the page. Then nothing more is sent, and the conversations can still be read and deleted.                                                                                                                                                                                                                                                                          |

Then the statement, naming the provider: "By pressing “I agree”, you agree that your messages are sent to Anthropic (or: to the test provider) to write Rubi's replies, as described above." Two buttons: **I agree** and **Not now**, which goes back to Discover.

Above them, when it applies: "Something has changed since you last agreed. Please read this again." or "You withdrew your consent. To talk with Rubi again, read this and agree."

The provider's facts in the notice were checked against Anthropic's own pages on 14 December 2026: see [AI provider integration](ai-provider-integration.md#what-was-checked-on-the-official-pages). Anthropic's two pages on how long it keeps API messages disagree (one says not kept by default, the other deleted within 30 days), so the notice says the longer one.

| English                                                | Portuguese                                                | Spanish                                                 |
| ------------------------------------------------------ | --------------------------------------------------------- | ------------------------------------------------------- |
| ![The notice](screenshots/companion-consent-phone.png) | ![O aviso](screenshots/companion-consent-pt-BR-phone.png) | ![El aviso](screenshots/companion-consent-es-phone.png) |

### Where the wording is

`src/i18n/locales/en/aiConsent.ts`, and the same file under `pt-BR` and `es`. Each starts with a comment saying it's a draft to be approved. The failure messages are in `failures.ts`: `ai_consent_required` ("Before talking with Rubi, read and accept how your messages are handled.") and `ai_consent_outdated`.

## What agreeing records

A row in `private.ai_consents`, a table players can't read or write directly, nor can the server function's secret key. Rows are never changed, except to note a withdrawal, and never deleted while the account exists: each time a player agrees is its own row, so every period their messages were sent with their consent stays on record, from `agreed_at` to `withdrawn_at`.

| Column           | What it holds                                                             |
| ---------------- | ------------------------------------------------------------------------- |
| `player_id`      | Who agreed. Deleted with their account.                                   |
| `notice_version` | Which notice they saw: `2026-12-14-draft` now.                            |
| `provider`       | Who it named: `anthropic`, or `mock` for the test provider. Never `none`. |
| `language`       | The language it was shown in.                                             |
| `id`             | The record's own identifier.                                              |
| `agreed_at`      | When they agreed.                                                         |
| `withdrawn_at`   | When this consent ended, if it has: the moment the withdrawal took hold.  |

Nothing else: no address, device or message. It's recorded only through `give_ai_consent(notice_version, provider, language)`, which a player calls for themselves, and only if:

- the companion is switched on and has a provider (`ai_unavailable` otherwise);
- they may use it: a verified adult in good standing (`ai_not_eligible`);
- the notice version and the provider they agreed to are the ones set up now, in `private.ai_settings` (`ai_consent_outdated` otherwise: the app showed something else).

Agreeing again while it stands changes nothing: at most one consent stands at a time for a notice and a provider (a unique index, so two taps at once record it once). After withdrawing, agreeing again adds a new row, and the withdrawn one stays as it was.

`withdrawn_at` is the moment the withdrawal took hold, after any message already being sent with that consent had been counted: so every message on record was sent between a consent's `agreed_at` and its `withdrawn_at`. Validated on the test project: a player who withdrew and agreed again has two rows, each with the messages sent during it, and none outside them.

## Nothing is sent without it

The server checks, not the app. Each message goes through `ai_begin_turn`, which refuses with **`ai_consent_required`** unless the player has agreed, without withdrawing, to the notice and the provider set up now. So does `ai_record_blocked`, which counts a message stopped by the safety checks. The server function answers 403, and the app shows the notice again.

- **A modified app** sending straight to the server function, without agreeing, is refused: tested in the browser, against the server function's own code and the database's functions.
- **Withdrawing at the moment a message is sent:** the check holds the consent until the message is counted, so withdrawing waits for it. Each message either got in before the withdrawal, or is refused: never sent after it. Tested 24 times with separate connections on a real Postgres server, with no deadlocks.
- **A message being answered when the player withdraws** is finished: it was sent with consent. Nothing more is sent.

## Asked again when something changes

`private.ai_settings` holds `provider` (`none`, `mock` or `anthropic`) and `consent_version`. A player's consent counts only for both as they are now. So:

- **A new provider:** consent to the test provider never counts for the real one. Every player is asked again, with the notice naming the new one.
- **A new notice:** change the wording in all three languages, give it a new version in `AI_CONSENT_VERSION` (`src/services/companion.ts`), deploy the app, then set `consent_version` to the same version. Every player is asked again.
- **An app older than the notice** shows "This version of the app can't show the current terms for talking with Rubi. Update the app to carry on.", and no **I agree**: it can't agree to a notice it can't show. The database would refuse it anyway.

```sql
-- After a new version of the app with the new wording is out: ask everyone again.
update private.ai_settings set consent_version = '<the new version>', updated_at = now();
```

## Withdrawing

On the companion's page, beside the conversation, **Withdraw my consent** asks first: "Stop sending your messages to Anthropic? You can still read and delete your conversations." **Withdraw** marks every consent of theirs withdrawn, and says "Consent withdrawn. Nothing more is sent."

The notice comes back in place of the message box. The conversation stays on screen, and so do **Delete this conversation** and **Delete all my conversations with Rubi**. Withdrawing works whatever the switches and the player's standing, as deleting does.

| After withdrawing                                               | A new provider                                                         |
| --------------------------------------------------------------- | ---------------------------------------------------------------------- |
| ![Withdrawn](screenshots/companion-consent-withdrawn-phone.png) | ![Asked again](screenshots/companion-consent-renew-provider-phone.png) |

## Break reminders

After about 20 minutes of talking with Rubi, a quiet line appears just above the message box:

> You've been talking with Rubi for about 21 minutes. How about a short break? Stretch, have some water, or catch up with people you know.

with one button, **OK**.

- **Unobtrusive:** not a pop-up. Nothing is covered, the player can keep writing while it's there, and it's read out once by screen readers. **OK** hides it, and puts the cursor back in the message box.
- **When:** after 20 minutes of continuous use, then again after another 20 minutes, counted from when it was dismissed. Use is continuous while messages are less than 10 minutes apart; coming to the page counts too. After a pause of 10 minutes or more, it counts from the start again.
- **Nothing kept or sent:** three times (when this spell of use began, when it was last dismissed, and the last use), in the browser tab's own storage, which is forgotten when the tab or app closes. Nothing on the server, no notification, nothing tracked.
- **Not an engagement tool:** no streaks, no "come back", no notifications, nothing that rewards staying. Rubi's instructions already encourage breaks and friendships with real people, and the daily limit bounds a day's use.
- The intervals are `BREAK_AFTER` and `SESSION_GAP` in `src/hooks/useBreakReminder.ts`, and the texts are under `companion.breakReminder` in each language.

| Phone                                                               | 662 pixels wide                                                   |
| ------------------------------------------------------------------- | ----------------------------------------------------------------- |
| ![A break reminder](screenshots/companion-break-reminder-phone.png) | ![A break reminder](screenshots/companion-break-reminder-662.png) |

## Tested

In Chrome with synthetic players, against the project's migrations in memory and the server function's own code with the test provider ([the testing report](testing-report.md#consent-and-break-reminders)): the notice in three languages, with nothing to write in until agreeing; agreeing; withdrawing, with **Keep** changing nothing; a message sent straight to the server after withdrawing, refused and not counted; agreeing again; a newer notice than the app; the real provider named instead of the test one; and the reminder, with the clock moved forward, at 16 and 21 minutes, dismissed, not back early, and counted again after a pause, in three languages. Axe found nothing on any of these screens. By keyboard: **I agree** is reached with Tab, and Enter puts the cursor in the message box.

The database's side has its own tests, and the race between withdrawing and sending ran on a real Postgres server.

On the test project, through Supabase and the deployed server function, with the test provider ([the testing report](testing-report.md#on-the-test-project)): a message without consent, or with consent to an older notice, was refused before anything else happened; agreeing in Chrome, in three languages, recorded the notice version, the test provider and the language; withdrawing through the app's button left no consent standing and nothing could be sent; a player who withdrew and agreed again had two rows, and every message on record fell inside one of the two periods; agreeing to another notice or provider than the one set up was refused; and once the provider setting changed, at the end, a player who had agreed was asked to agree again. The break reminder appeared at 21 minutes, with the page's clock moved forward, and was dismissed. These were tested with the test provider only: no real provider has been asked anything.

## Still to decide

For the client and the project's lawyer, before a real provider is switched on:

- **The wording,** in three languages, and the legal basis it relies on under the LGPD (consent, here). The notice says what the app does, and what Anthropic's pages say: the lawyer should check both.
- **Anthropic's retention,** which its two pages state differently. Zero data retention is available from Anthropic's sales team, and would let the notice say "not kept".
- **Keeping consent records** after withdrawal, as a record of what was agreed and when: every agreement and withdrawal is kept now until the account is deleted, which also deletes the conversations and requests they cover.
- **Transfer to the United States,** which the notice names. Whether the LGPD's rules on international transfers need more than this notice.
- **The break interval,** 20 minutes, and whether any law in the markets served asks for something else, such as a reminder at the start that Rubi is an AI (the page says so all the time).
