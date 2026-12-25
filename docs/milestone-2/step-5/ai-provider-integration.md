# AI provider integration

Milestone 2, Step 5. Written on 14 December 2026.

Which AI provider the companion should use, how the app talks to it, and how to deploy and, one day, switch it on.

**Where it stands.** The integration is built and tested with the **test provider** only. The adapter for the recommended provider, Anthropic, is written against its official SDK, type-checked, and tested with a stand-in for the SDK, but **it has never called Anthropic**: there's no account, no key and no approval to spend. Testing it for real is [pending your approval](#switching-it-on). The server function was deployed to the separate test project only, tried there with the test provider, and left there with no provider, refusing every request. Nothing is deployed to the live project.

## The providers compared

Step 1 left the choice open ([D13](../step-1/decisions-required.md#d13-ai-provider-and-limits)), asking for a mainstream provider whose terms allow companion chat, behind an adapter. Prices and terms below were checked on the providers' own pages on 14 December 2026, by reading the pages only: no provider was called, and nothing was spent. Cells marked _not re-checked_ come from Step 1's research and weren't confirmed again. Quality and speed weren't measured, since no provider was called: see [what's still assumed](#whats-still-assumed).

| Criterion                    | Anthropic, Claude Haiku 5.5                                                                                                                                                                             | OpenAI, its cheapest small model                               | Google, Gemini Flash-Lite                                                                       |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Price per million tokens     | $0.10 in, $0.50 out, for prompts up to 100,000 tokens (this app's stay under about 4,000); $0.50 / $2.50 above that                                                                                     | `gpt-6-luna` $0.10 / $0.50; `gpt-4o-mini` $0.15 / $0.60        | Gemini 2.5 Flash-Lite $0.10 / $0.40; 3.1 Flash-Lite $0.25 / $1.50; 3.5 Flash-Lite $0.30 / $2.50 |
| Portuguese, English, Spanish | Supported                                                                                                                                                                                               | Supported (_not re-checked_)                                   | Supported (_not re-checked_)                                                                    |
| Companion chat in its terms  | Allowed for consumer chatbots, which must tell users they're talking to an AI; sexual content, including erotic chat, is forbidden                                                                      | Not prohibited (_not re-checked_)                              | Allowed, under its usage policy (_not re-checked_)                                              |
| Content safety               | Safety classifiers that can decline a request (`stop_reason: "refusal"`), with no automatic fallback; the app treats it as a failure                                                                    | Safety training; a free moderation endpoint (_not re-checked_) | Safety training and configurable filters (_not re-checked_)                                     |
| Training on API data         | Never without the customer's express permission                                                                                                                                                         | Not by default (_not re-checked_)                              | Paid tier: "Content not used to improve our products"; the free tier's content is               |
| Retention                    | Deleted within 30 days (its two pages differ: [below](#what-was-checked-on-the-official-pages)); content flagged for safety kept up to 2 years; zero retention by agreement with Anthropic's sales team | The pricing page says nothing about it (_not re-checked_)      | _Not re-checked_                                                                                |
| Fits this app                | Official TypeScript SDK; on the test project it loads in Supabase's Edge Functions (Deno); one vendor for replies and classification                                                                    | Official SDK (_not tried_)                                     | Official SDK (_not tried_)                                                                      |

**Any of the three would do.** The adapter makes the choice reversible: see [changing the provider](#changing-the-provider).

### What was checked on the official pages

Read on 14 December 2026. Each is a fact from the page named, not a measurement:

- **Prices.** Claude Haiku 5.5 costs $0.10 per million input tokens and $0.50 per million output tokens when the prompt is up to 100,000 tokens, and $0.50 / $2.50 above it. Sonnet 5.5 is $2 / $10 and Opus 5.5 $4 / $20, so 20 and 40 times Haiku's price. The prices built into the server function (`KNOWN_PRICES` in `config.ts`) are the same. This app's prompts are capped at about 4,000 tokens ([the estimates](ai-cost-estimates.md#whats-assumed)), so the higher price never applies. _Sources: Anthropic's pricing page and the Claude Haiku 5.5 page._
- **The model's name** is `claude-haiku-5-5`, which is what the app uses. It's to stay available until at least 7 October 2027. _Source: the Claude Haiku 5.5 page._
- **The request the app sends is one this model accepts.**
  - Haiku 5.5 thinks by default. It accepts `thinking: {type: "disabled"}` at effort `high` or below, and the app sends it with effort `low`.
  - It refuses any `temperature`, `top_p` or `top_k` that isn't the default, with an error. The app sends none.
  - It refuses a request whose last turn is the model's own (a "prefill"). The app's last turn is always the player's (`conversationFor` in `prompt.ts`).
  - _Sources: Anthropic's thinking page and the Haiku 5.5 migration guide._
- **Refusals.** Haiku 5.5 runs safety classifiers that can decline a request, reported as `stop_reason: "refusal"`, and it has no automatic fallback. The app treats a refusal as a failure, and shows no reply. _Source: the Haiku 5.5 migration guide._
- **Tokens.** Haiku 5.5's tokenizer counts about 30% more tokens than older Claude models for the same text. The estimates assume 3.5 characters a token, which allows for this, but the real count still needs measuring ([below](#whats-still-assumed)). _Source: the Haiku 5.5 migration guide._
- **What Anthropic keeps.**
  - Its privacy centre says it deletes API inputs and outputs within 30 days. Its API documentation says conversation content isn't kept by default, except for the Fable and Mythos models, which need 30 days. The two disagree, so the consent notice says the longer: up to 30 days.
  - If its automated safety systems flag a conversation, it may keep the inputs and outputs for up to 2 years, and its safety classification scores for up to 7. This happens even under a zero-retention agreement.
  - Zero retention is available by agreement with Anthropic's sales team. The Fable and Mythos models need 30 days' retention, but Haiku 5.5 isn't one of them.
  - Retained data is never used for training without the customer's express permission.
  - _Sources: Anthropic's privacy centre article on organisations' data (updated 1 July 2026) and the "API and data retention" page._
- **The usage policy** (in effect from 8 December 2026):
  - Consumer-facing chatbots must tell users they're talking to an AI, at least at the start of each chat or in the product's interface. The companion's screen says "Rubi is an AI, not a person" and marks it AI, and its consent notice says so too.
  - Sexually explicit content, including erotic chat, is forbidden. The companion's instructions forbid it, and so do the rules and the classifier.
  - Products used by minors (under 18) have extra requirements. The companion is for verified adults only.
  - _Source: Anthropic's Usage Policy._
- **No free trial.** The API has no free tier. Credits are bought in the Console, $5 at the least, so switching on Anthropic means spending money and needs your approval. _Source: Anthropic's pricing page._
- **The other providers' prices.**
  - OpenAI's cheapest listed text model is `gpt-6-luna`, at $0.10 / $0.50, the same as Haiku.
  - Google's Gemini 2.5 Flash-Lite is $0.10 / $0.40.
  - Google's paid tier doesn't use content to improve its products; its free tier does.
  - _Sources: OpenAI's pricing page and Google AI Studio's pricing page._
- **On Supabase:** the server function imports the official SDK (`npm:@anthropic-ai/sdk@1.20.0`) when it starts. On the test project it started and answered, so the SDK loads in Supabase's Edge Functions. It was never asked to call Anthropic. _Source: the test-project run ([testing report](testing-report.md#the-server-function-on-supabase))._

### What's still assumed

None of these can be known without calling a provider, which needs an account, a key and your approval to spend:

- **The quality of the replies** in Brazilian Portuguese, English and Spanish: their tone, their length, and whether they follow the companion's instructions.
- **Speed:** how long a reply takes. The 20-second limit (`AI_TIMEOUT_MS`) is a guess at a safe ceiling.
- **The classifier:** how often it flags harmless small talk, and how often it misses something harmful. The mock's results say nothing about either.
- **How often Haiku refuses** ordinary messages.
- **The token counts** behind the estimates: 2,600 in and 150 out for a typical message, and 3.5 characters a token. Anthropic's token-counting endpoint could measure them, but it needs an account.
- **The other providers' terms, retention and language support,** marked _not re-checked_ above.
- **Exchange rates and taxes,** such as IOF on payments abroad from Brazil.

Sources (read on 14 December 2026; no API calls were made):

- Anthropic, Pricing: https://platform.claude.com/docs/en/about-claude/pricing
- Anthropic, Models overview: https://platform.claude.com/docs/en/about-claude/models/overview
- Anthropic, Claude Haiku 5.5: https://platform.claude.com/docs/en/models/haiku-5-5/overview
- Anthropic, Claude Haiku 5.5 migration guide: https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide
- Anthropic, Thinking: https://platform.claude.com/docs/en/build-with-claude/thinking
- Anthropic, API and data retention: https://platform.claude.com/docs/en/manage-claude/api-and-data-retention
- Anthropic Privacy Center, How long do you store my organization's data: https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data
- Anthropic, Usage Policy: https://www.anthropic.com/legal/aup
- OpenAI, API pricing: https://developers.openai.com/api/docs/pricing
- Google AI Studio, Gemini API pricing: https://aistudio.google.com/docs/pricing

## The recommendation

**Anthropic's Claude Haiku 5.5** (`claude-haiku-5-5`), for these reasons:

- **Cost:** among the cheapest capable models, about $0.33 a day for 100 players ([the estimates](ai-cost-estimates.md)). The price is checked; the usage it's multiplied by is assumed.
- **Its usage policy covers consumer chatbots expressly:** they must say they're an AI, which the app does anyway. It forbids sexual content, which this companion never has.
- **Safety:** a refusal comes back as a distinct stop reason, so a refused request is never mistaken for a reply.
- **Speed:** Anthropic describes it as its fastest model, which suits a chat. Its real speed here hasn't been measured.
- **Privacy:** API data isn't used for training without express permission, and is deleted within 30 days unless flagged.
- **One vendor** for replies and the safety classifier, so one key and one contract.

Each call turns thinking off and asks for low effort: short replies, quickly and cheaply. It sends no temperature or other sampling settings, which this model refuses. Sonnet 5.5 or Opus 5.5 can be used by changing one setting, at 20 or 40 times the cost. **The recommendation still stands after the check:** the checked prices, policy and retention terms are as assumed when it was made. What would change it is the quality of real replies, which only a paid trial can show.

### Sexual content: a limit to weigh when choosing the provider

Anthropic's [Usage Policy](https://www.anthropic.com/legal/aup), in effect from 8 December 2026, lists "Do Not Generate Sexually Explicit Content" among its **universal standards**, which apply to every use of its models. That section forbids using them to:

- "Depict or request sexual intercourse or sex acts";
- "Generate content related to sexual fetishes or fantasies";
- "Engage in erotic chats".

Separately, the policy forbids anything that sexualises minors, including in fiction or role-play.

**What it means for this project:**

- **The companion as built fits:** it's for verified adults, and never sexual, erotic or romantic ([its instructions](ai-companion.md)). Its rules and classifier stop sexual content before it reaches the provider, and withhold any reply that has it ([AI safety and privacy](ai-safety-and-privacy.md)).
- **Anthropic can't be used for any sexual or erotic AI feature, whoever the users are.** That includes verified adults only, a version outside the app stores, and any setting or other Claude model. The rule is in the provider's terms, not in this app, so the app can't relax it. Using a provider against its terms risks the account being closed: risk R18 in [the risk register](../step-1/risk-register.md).
- **So the provider choice depends on where the product is going.**
  - If the AI features stay non-sexual, as in Step 1's store-safe plan, the recommendation above stands.
  - If the client ever wants adult or erotic AI interactions, they need a different provider whose terms allow them **in writing**, or a self-hosted open-weight model whose licence doesn't forbid it. Either way, legal review comes first, and the business carries all the moderation itself. Step 1 found that mainstream AI providers mostly don't allow it ([sexually explicit AI interactions](../step-1/app-store-compliance.md#7-sexually-explicit-ai-interactions)).
  - OpenAI's and Google's current terms on this weren't checked again for this note.
- **Decide this before paying for a provider and building on it,** together with the provider and limits decision ([D13](../step-1/decisions-required.md#d13-ai-provider-and-limits)). Changing provider later means only a new adapter ([changing the provider](#changing-the-provider)). Moving sexual content onto a separate provider would also mean separate moderation, consent and age checks.

## How it's built

```
App ──► Edge Function ai-companion ──► database: ai_begin_turn (checks, counts, reserves, stores)
          │                        ──► rules (moderation.ts)
          │                        ──► provider: classify the message, write the reply, classify it
          │                        ──► database: ai_finish_turn or ai_fail_turn (stores, settles the cost)
          ◄── reply, or a short error code
```

| File                                                   | What it does                                                                                                                         |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ |
| `supabase/functions/ai-companion/index.ts`             | The Edge Function: reads its settings, makes the clients, and hands each request to the handler. The only file that's Deno-specific. |
| `supabase/functions/_shared/ai/handler.ts`             | One request, start to end: login, rules, database, provider, checks, answer                                                          |
| `supabase/functions/_shared/ai/types.ts`               | The provider interface, and the failures every provider is reduced to                                                                |
| `supabase/functions/_shared/ai/providers/anthropic.ts` | Claude, through the official SDK                                                                                                     |
| `supabase/functions/_shared/ai/providers/mock.ts`      | The test provider                                                                                                                    |
| `supabase/functions/_shared/ai/moderation.ts`          | The rules, and the classifier                                                                                                        |
| `supabase/functions/_shared/ai/prompt.ts`              | The companion's instructions, and the context sent                                                                                   |
| `supabase/functions/_shared/ai/config.ts`              | The settings, with checks, and known models' prices                                                                                  |
| `supabase/functions/.env.example`                      | The settings' names, with no values                                                                                                  |
| `src/services/companion.ts`                            | The app's side: the companion's database functions, and sending a message to the Edge Function                                       |

Everything in `_shared/ai` is plain TypeScript that doesn't touch Deno, the network or the environment, so the Node tests run the same code the Edge Function does.

### The provider interface

A provider is one object with a name, a model and one method:

```ts
interface ChatProvider {
  readonly name: string
  readonly model: string
  generate(request: ProviderRequest): Promise<ProviderResult>
}
```

`ProviderRequest` holds the instructions, the messages, the token limit, the language and an abort signal. `ProviderResult` holds the text, the tokens used and whether it was cut short. Every failure is one of seven kinds, whatever the provider:

| Kind               | Meaning                                     | The player sees                               |
| ------------------ | ------------------------------------------- | --------------------------------------------- |
| `timeout`          | No answer in time; it may have been charged | "Rubi took too long to answer. Try again."    |
| `rate_limited`     | The provider asked us to slow down          | "The AI companion isn't available right now…" |
| `unavailable`      | The provider is down, or failed             | The same                                      |
| `rejected`         | The provider refused, for safety            | The same, and nothing of the reply            |
| `invalid_response` | An answer that can't be used                | The same                                      |
| `cancelled`        | The player left before the answer           | Nothing: they've gone                         |
| `configuration`    | A wrong key, model or setting               | The same as unavailable; the log says which   |

Each records whether the provider may have charged, so the cost is settled correctly.

### Changing the provider

A new provider is one adapter file like `providers/anthropic.ts`, about 100 lines, its name in `config.ts`, and its prices. The database, the app, the rules, the limits and the costs don't change. The classifier uses the same provider; it can be pointed elsewhere the same way.

## Settings

The server function's settings are Supabase secrets, never in the app. `supabase/functions/.env.example` lists them, with no values.

| Setting                                               | Default                                     | What it does                                                                                                                                                                                                                   |
| ----------------------------------------------------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `AI_PROVIDER`                                         | `none`                                      | `none`, `mock` or `anthropic`. With `none`, every message is answered "unavailable", and nothing is called.                                                                                                                    |
| `AI_MODEL`                                            | `claude-haiku-5-5`                          | The model                                                                                                                                                                                                                      |
| `AI_INPUT_PRICE_PER_MTOK`, `AI_OUTPUT_PRICE_PER_MTOK` | Known for Claude Haiku, Sonnet and Opus 5.5 | US dollars per million tokens, to count costs. Needed for any other model.                                                                                                                                                     |
| `AI_MAX_REPLY_TOKENS`                                 | 350                                         | The longest reply, in tokens (16 to 2,000). The database's own limit, 350, applies too.                                                                                                                                        |
| `AI_TIMEOUT_MS`                                       | 20,000                                      | How long one call may take (1 to 60 seconds)                                                                                                                                                                                   |
| `AI_MAX_RETRIES`                                      | not set                                     | No longer used: the SDK never retries by itself. Anything but 0 is refused as a wrong setting.                                                                                                                                 |
| `AI_MODERATION`                                       | `classifier`                                | `classifier`, or `rules_only` for the test provider only: refused with a real one                                                                                                                                              |
| `AI_ALLOWED_ORIGINS`                                  | empty, which allows no browser              | The app's addresses, separated by commas: the website's, `https://localhost` for the Android app and `capacitor://localhost` for the iPhone app. Needed with any provider: without it, the function answers no one. Never `*`. |
| `AI_MOCK_ACCOUNT_SUFFIX`                              | empty                                       | The test provider only: the address ending of the accounts it may answer, such as `.test@example.com`. Needed with it; nobody else gets test replies.                                                                          |
| `ANTHROPIC_API_KEY`                                   | none                                        | The provider's key. Only ever a Supabase secret.                                                                                                                                                                               |

A setting that makes no sense or is missing, such as an unknown provider, a missing price, or no list of the app's addresses, makes the function answer "unavailable" to everyone, and log which setting, never its value. It never falls back to something more open. Supabase gives the function its own address and secret key.

The players' limits, message lengths and spending caps aren't here: they're in the database, in `private.ai_settings`, where they're enforced ([the estimates](ai-cost-estimates.md#the-spending-caps)).

## What makes it safe to run

- **Credentials stay on the server.** The provider's key is a Supabase secret, read only by the Edge Function. The app has no key and no `VITE_` setting for it; the build was searched for one, and for the provider's name and the secret key: none. The key is never logged.
- **Every request is authenticated:** the player's session token is checked with Supabase's auth server, and the player comes from it, never from the request. The list of the app's addresses is checked as well, not instead: a browser on another site is refused, and a request with no `Origin` header (a script, not a browser) still needs a valid session and goes through every other check.
- **Eligibility, ownership, limits and costs** are checked by the database, in one transaction, before the provider is called ([AI safety and privacy](ai-safety-and-privacy.md#who-may-talk-to-it)).
- **Input and output lengths:** messages up to 500 characters, replies up to 350 tokens and 1,500 characters, requests up to 16 KB.
- **Both what players write and what the model writes are untrusted:** each goes through the rules and the classifier ([the checks](ai-safety-and-privacy.md#four-lines-of-defence)).
- **Timeouts:** each call has 20 seconds; a turn the database doesn't hear back about within 90 seconds is closed, and its reserved cost counted.
- **Cancellation:** if the player leaves, the call is aborted, and the reply, if it still comes, is thrown away.
- **No duplicate billing:** each message carries an id chosen by the app. Sending it again returns the stored reply; sent twice at once, one goes ahead and the other is told it's in progress. A failed message can be retried at most 3 times.
- **No hidden retries:** the SDK never tries a call again by itself, since a call that timed out may have been charged and a second one couldn't be counted. The app never retries by itself either: the player presses **Try again**, which the database counts and reserves as a new attempt, at most 3 in all.
- **Outages:** a provider that's down or slow gives "unavailable" or "took too long", never a made-up or test reply.
- **The model can do nothing but write:** no tools, no database, no network, no keys.

## Deploying the server function

**With your approval only.** Deploying changes nothing for players while the `ai_companion` switch is off, but it puts code on the project. Do it after [the migrations](applying-migrations.md), from the project folder:

1. **Settings, with no provider:**

   ```powershell
   npx supabase@3 secrets set --remote=<project-id> AI_PROVIDER=none AI_ALLOWED_ORIGINS=https://<the app's address>,https://localhost,capacitor://localhost
   ```

2. **Deploy:**

   ```powershell
   npx supabase@3 functions deploy ai-companion --remote=<project-id> --no-verify-jwt --use-api
   ```

   - `--use-api` bundles it on Supabase's side, so Docker isn't needed.
   - `--no-verify-jwt` leaves the login check to the function, as Supabase's guide to its newer API keys recommends for functions that check the caller themselves (checked on 14 December 2026). The function checks every request's session with Supabase's auth server, and refuses one without a valid session before anything else happens. Supabase's own gateway check, left on, should also accept players' sessions, but its behaviour with the newer keys has changed during 2026: check Supabase's current documentation when deploying.

3. **Check:** in the dashboard, **Edge Functions > ai-companion > Logs**. With `AI_PROVIDER=none`, a message from the app is answered "unavailable", and nothing is called.

Tried on the test project on 14 December 2026, with the test provider: deployed this way, it checked logins with Supabase's auth server, refused other sites and requests without a session, and answered "unavailable" once `AI_PROVIDER` was `none` ([the testing report](testing-report.md#the-server-function-on-supabase)). Not yet on the live project.

To remove it: `npx supabase@3 functions delete ai-companion --remote=<project-id>`.

## Switching it on

**Not to be done without your approval: it starts paid usage.** The companion also needs verified adults, so on the live project nobody can use it until age verification exists. When the time comes, in this order:

1. **Decide:** the provider and model, the daily and monthly caps, and the per-player limits ([D13](../step-1/decisions-required.md#d13-ai-provider-and-limits)). Weigh whether any AI feature will ever be sexual: Anthropic forbids it ([above](#sexual-content-a-limit-to-weigh-when-choosing-the-provider)).
2. **Before anyone can use it:** the consent and the privacy notice that name the provider, and the lawyer's answers ([still to do](ai-safety-and-privacy.md#still-to-do-before-the-provider-is-switched-on)).
3. **The provider's account:** create it, create an API key for this project only, and **set a monthly spending limit there**.
4. **On the test project first:** set the key and `AI_PROVIDER=anthropic`, and run [part 7 of the test project procedure](test-project-validation.md#7-try-the-whole-of-step-5-on-the-test-project-only) with the `ai_provider` switch on instead of test replies. Check replies in the three languages, the safety cases, the costs recorded in `private.ai_requests` against the provider's console, and how long replies take.
5. **On the live project:** the key and the provider as secrets (`supabase secrets set` asks for nothing to be typed into files; never put the key in a command you keep), the caps in `private.ai_settings`, then the switches, `ai_provider` and then `ai_companion`, in the SQL editor:

   ```sql
   update private.feature_switches set enabled = true, updated_at = now() where name in ('ai_provider', 'ai_companion');
   ```

6. **Watch** the spending each day, `select * from private.ai_spend order by day desc limit 7;`, and the reports' queue.

Turning `ai_companion` off stops it at once, for everyone. Turning `ai_provider` off stops paid calls.

## Testing

| What                                   | How                                                                                                                                                                                                                                                                                                                                                                                              | Result                                                                                     |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| The handler, with the test provider    | `tests/aiHandler.test.ts`: logins, eligibility, consent, the rules, every failure, timeouts, cancellation, duplicates, limits, costs, origins, the three languages                                                                                                                                                                                                                               | 21 tests pass                                                                              |
| The adapters and the rules             | `tests/aiProviders.test.ts`: the Anthropic adapter with a stand-in SDK (its request, refusals, errors, cancellation), the test provider, the rules in three languages, the settings                                                                                                                                                                                                              | 16 tests pass                                                                              |
| The database side                      | `tests/aiCompanion.test.ts`, and requests at the same moment on Postgres 17                                                                                                                                                                                                                                                                                                                      | 26 tests, and 9 scenarios, pass                                                            |
| The Edge Function's own file           | `deno check`, with the pinned SDK versions                                                                                                                                                                                                                                                                                                                                                       | Passes                                                                                     |
| In the browser                         | The app, with the real handler and the test provider behind a stand-in for Supabase                                                                                                                                                                                                                                                                                                              | Passes ([the testing report](testing-report.md#step-5-in-the-browser))                     |
| **A real provider**                    | **Not done:** needs an account, a key and your approval to spend                                                                                                                                                                                                                                                                                                                                 | Pending                                                                                    |
| A real Supabase project                | The test project, with the function deployed and the test provider: 82 checks through its API, 44 in Chrome, and the main races again                                                                                                                                                                                                                                                            | Passes ([the testing report](testing-report.md#on-the-test-project))                       |
| Locally, end to end (25 December 2026) | The local backend started with `MULTIFULGAME_LOCAL_AI=mock` serves the shared handler with the test provider only; `journeys/journey-companion.mjs` in Chrome with synthetic accounts: consent, labelled replies in pt-BR, en and es, personal details and instruction changes stopped, timeout, outage, a withheld reply, the daily limit, no message text in the logs or `private.ai_requests` | 16 of 16 ([pt-BR guide](../../milestone-3/local-completion/AI-COMPANION-CONFIGURATION.md)) |
