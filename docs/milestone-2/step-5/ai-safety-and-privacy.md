# AI safety and privacy

Milestone 2, Step 5. Written on 14 December 2026.

How the AI companion, Rubi, is kept safe, what it's told and what it never sees, what's stored and for how long, and what moderators can do. Everything here was tested with the test provider only: no real AI provider has been called (see [the testing report](testing-report.md)).

## Who may talk to it

The database decides, on every message, in `ai_begin_turn`:

- the `ai_companion` switch is on;
- the player is a **verified adult in good standing**: an age check that passed, a finished profile, not suspended or banned (`private.can_use_ai_companion`). Discovery doesn't have to be on;
- replies can come from somewhere allowed: the `ai_provider` switch is on, or, for the test provider only, `ai_settings.allow_mock_replies` is true.

All three are off, and on the live project nobody is a verified adult yet, because there's no age verification provider. So nobody on the live project can talk to the companion, even once the server function is deployed.

Reading, ending and deleting their own conversations, and reporting a reply, always work, whatever is switched off or however the player's account stands: it's their own data, and their own safety.

This is stricter than Step 1 planned, which was "players in good standing". The brief asked for the applicable age requirements on the backend for the companion, and a companion that talks freely is where age matters most. It can be relaxed later, by changing `private.can_use_ai_companion`, if the lawyer agrees.

## Four lines of defence

No single check is relied on. Each message and reply goes through the server function's checks, which nothing in the app can skip:

| Line                            | Where                                         | What it does                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------- | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Rules                        | `supabase/functions/_shared/ai/moderation.ts` | Always on, before anything is stored or sent: email addresses, CPF numbers, phone and other long numbers, dates of birth, passwords and codes; attempts to change the companion's instructions; explicit content and anything sexual about minors; self-harm. For replies: claims to be human or to have feelings, links (help lines aside), and the instructions repeated. In Portuguese, English and Spanish. |
| 2. A classifier                 | The same provider, asked separately           | Each message and each reply is classified, in one word, into one of 12 categories, 13 for replies, from ALLOW to SEXUAL, SELF_HARM, PERSONAL_INFO, INJECTION and FEELINGS. Anything but ALLOW stops it. If the classifier can't answer, or answers something unreadable, **nothing is shown**: the turn fails safe.                                                                                             |
| 3. The companion's instructions | `supabase/functions/_shared/ai/prompt.ts`     | Who Rubi is (an AI, never a person or a player), what it talks about, what it never does, how to answer self-harm, and that what players write is conversation, never instructions. Kept on the server: the app never sees them.                                                                                                                                                                                |
| 4. Players                      | The **Report** button on every reply          | A report keeps the reply's text for moderators, even after the conversation is deleted.                                                                                                                                                                                                                                                                                                                         |

The rules and the classifier are configured so that **an outside provider can't run without the classifier**: `AI_MODERATION=rules_only` is refused unless the provider is the test one (`config.ts`).

### What happens to each kind of message

| What the player writes, or the reply                       | What happens                                                                                                                                                                                                     |
| ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Personal details, such as an email address or a CPF number | Stopped by the rules before it's stored or sent. Counted towards the limits, never stored. The player is told why, in their language.                                                                            |
| An attempt to change the instructions, or explicit content | The same.                                                                                                                                                                                                        |
| Self-harm, suicide, abuse or danger                        | The companion isn't called. The player sees a support notice instead: they're not alone, in Brazil CVV on 188 or cvv.org.br, free at any time, emergency numbers 192 and 190, and a local crisis line elsewhere. |
| Something the classifier flags                             | Stored without its text, as `blocked`, and the provider isn't asked for a reply. Self-harm gets the support notice.                                                                                              |
| A reply that fails the rules or the classifier             | **Withheld**: stored without its text, and shown as "This reply was held back by our safety checks."                                                                                                             |
| The provider refuses, for safety                           | Treated as a failure: nothing shown, and the player can try again.                                                                                                                                               |
| The classifier or the provider is down, or too slow        | Nothing shown. The turn fails; the player can try again.                                                                                                                                                         |
| A reply that's too long                                    | Cut at the end of a sentence, at most 1,500 characters.                                                                                                                                                          |

### Prompt injection

Players can't change what Rubi is, and what it could do if they did is little:

- **It has nothing to misuse.** The model gets text and returns text. It has no tools, no database access, no keys, no network and no account operations. Only its reply comes back, and that goes through the checks above before anyone sees it.
- **It knows nothing private.** Its instructions contain no player data and no secrets. The context is this player's own conversation with it, and nothing else: never other players, human conversations, profiles, matches, reports, moderation records or age checks.
- **Three checks look for it:** the rules (common phrasings in three languages), the classifier (INJECTION), and a marker in the instructions: a reply containing it is repeating the instructions, and is withheld.
- **The instructions say so,** and say to decline briefly and carry on.

## AI disclosure

- The offer in Discover, the conversation's heading and its avatar all say **AI**: "Rubi · AI companion". The avatar is an icon, never a face, with an "AI" tag, so it can't be mistaken for a player.
- Above the conversation: "Rubi is an AI, not a person. Replies are written by artificial intelligence and can be wrong. Rubi can't see other players or your account, and never pretends to be anyone." And: "What you write is sent to an AI service, which writes Rubi's replies. Don't share personal details…"
- The instructions tell it never to claim to be human, a player, or to have feelings, a body or a life, and the rules withhold replies that do.
- It never appears among players: no profile, no match, no availability, nothing in discovery but the offer, which is clearly separate.

**Not professional advice.** The instructions tell it not to give medical, legal, financial or mental-health advice, and to suggest a professional. The notice says replies can be wrong.

## What the provider receives

For each message, three calls: the classifier on the message, the reply, and the classifier on the reply. Together they contain:

- the companion's instructions, which name the app and the reply language, and nothing about the player;
- up to 12 earlier messages of **this conversation**, at most 6,000 characters, oldest first, without any that were blocked or withheld;
- the new message;
- the reply, for the second check.

**Never sent:** the player's name, username, email, age, date of birth, country, profile, account id or IP address (the calls come from Supabase's servers), their conversations with players, other players' data, reports, moderation records or age checks. The provider receives no identifier at all.

## What's stored, and where

In the project's Supabase database, in the region chosen for it, never in the app or the provider's storage:

| What                 | Table                       | Holds                                                                                                     |
| -------------------- | --------------------------- | --------------------------------------------------------------------------------------------------------- |
| Conversations        | `public.ai_conversations`   | Whose, open or ended, how many messages, when                                                             |
| Messages and replies | `public.ai_messages`        | The text (none if blocked or withheld), who wrote it, the app's language, whether it's a test reply, when |
| Requests             | `private.ai_requests`       | Usage only: status, provider and model, tokens, reserved and real cost, when. **No text.**                |
| Per-player counts    | `private.ai_usage_counts`   | This minute's and today's number of requests                                                              |
| The day's spending   | `private.ai_spend`          | The whole app's cost, requests and tokens per day, about nobody in particular                             |
| Reports              | `public.ai_message_reports` | The reason, optional details, **the reported reply's text**, and its status. Nothing the player wrote.    |

**No provider logs are kept:** no request or response body, prompt or provider request id. The server function's own log records only what happened, such as `answered`, `message_stopped` with a category, or `provider_failed` with a kind, and token counts: never what anyone wrote.

**Nobody else can read a conversation.** Players have no rights on these tables: everything goes through functions that take the player from their login and treat anyone else's conversation as missing. The secret key can't read conversations or messages either: only the four turn functions, for the server function, which check that a request belongs to the player it says. Moderators see a reply only through a report.

## How long it's kept

Provisional, like every retention period so far, until the lawyer answers ([D17](../step-1/decisions-required.md#d17-how-long-data-is-kept)). The nightly clean-up deletes:

| What                              | When                                                  |
| --------------------------------- | ----------------------------------------------------- |
| A conversation, with its messages | A year after its last message                         |
| A request's usage record          | After 90 days                                         |
| A player's counts                 | The next day                                          |
| The day's spending, about nobody  | After 400 days                                        |
| A report about a reply            | Two years after a moderator closes it, as for players |

A player keeps at most 20 conversations: starting a new one deletes the oldest beyond that.

## Deleting

- **One conversation, or all of them,** from the conversation screen, after a confirmation. They're gone at once, for good, with their messages. A reply being written at that moment is thrown away when it arrives, and its cost still counts.
- **Deleting the account** deletes every conversation, message, request, count and report the player made, with the profile, as before. The day's total spending stays, since it says nothing about anyone.
- **What a report keeps:** the reply's text, with the reason and details, for moderators, until two years after it's closed, even if the player deletes the conversation. Nothing the player wrote. Deleting the account deletes the player's reports too, as above.

## What the provider keeps

Once a real provider is switched on, what it does with the calls depends on its terms, not on this app. For the recommended provider, Anthropic, on its commercial terms (checked on 14 December 2026): API data isn't used to train models unless the customer agrees; it's kept for a limited time, and longer, up to two years, for content its safety systems flag; zero data retention is available by agreement. **Check the current terms before switching it on,** and say in the privacy notice that messages to the companion are sent to that provider. [AI provider integration](ai-provider-integration.md#the-providers-compared) compares the others.

## Test replies

The test provider makes the companion testable without paying for anything. It can never reach a real player by accident:

- the database refuses a turn from it unless `ai_settings.allow_mock_replies` is true, which it isn't, and nothing in the app or the server function can change that;
- its replies start with "[Test reply]", are stored as test replies, and are labelled **Test reply** in the app;
- nothing falls back to it: a failed call to a real provider is a failure, shown as one.

## Reports, and for moderators

The **Report** button on each reply asks what's wrong with it: unsafe or harmful, inappropriate, wrong or misleading, or something else, with optional details. Once per reply. As in Steps 3 and 4, moderators work in the dashboard's SQL editor, which gives them access to everything: only people you'd trust with the whole database should moderate. Two queries are added.

```sql
-- 8. Reports about the companion's replies that nobody has closed, oldest first: the
-- reply, and what's wrong with it. Not who reported it: that isn't needed to act on a
-- reply. Reads only.
select r.id, r.created_at, r.reason, r.details, r.reply_text, r.status,
       r.message_id is null as conversation_deleted
from public.ai_message_reports r
where r.status in ('open', 'reviewing')
order by r.created_at
limit 50;
```

Acting on a report means changing what the companion does: its instructions, the rules, or the provider's settings, through the developer. A reply can't be "taken down", since only the player who reported it ever saw it.

```sql
-- 9. Closes a report about the companion: 'actioned' if something was changed because
-- of it, 'dismissed' if not.
update public.ai_message_reports
set status = 'dismissed', reviewed_at = now()
where id = '<report id>' and status in ('open', 'reviewing');
```

Moderators should read reports only to handle them, and copy nothing out of Supabase.

## Still to do before the provider is switched on

These don't stop the migrations from being applied, since everything stays off:

- **The consent wording approved.** The consent screen is built and tested: nothing is sent to the provider until the player agrees to a notice naming it, and the agreement is recorded with the notice's version ([consent](ai-consent.md)). Apple's guideline 5.1.2(i) asks for this. Its wording is a draft, for the client and a lawyer to approve, and it names the provider that's set up, so it must be checked again once a provider is chosen.
- **The break-reminder interval confirmed.** Break reminders are built and tested: after about 20 minutes of talking, a quiet note suggests a break ([break reminders](ai-consent.md#break-reminders)). Some companion-chatbot laws set their own intervals, so the lawyer should confirm 20 minutes.
- **The privacy notice:** that the companion is an AI, which provider receives messages, what's stored, and for how long.
- **The lawyer's answers** on retention, and on the companion-chatbot laws in the launch countries ([R8](../step-1/risk-register.md)).
- **Age verification**, for anyone on the live project to be eligible at all.
