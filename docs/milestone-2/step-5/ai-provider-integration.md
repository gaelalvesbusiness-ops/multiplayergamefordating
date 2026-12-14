# AI provider integration

Milestone 2, Step 5. Written on 14 December 2026.

Which AI provider the companion should use, how the app talks to it, and how to deploy and, one day, switch it on.

**Where it stands.** The integration is built and tested with the **test provider** only. The adapter for the recommended provider, Anthropic, is written against its official SDK, type-checked, and tested with a stand-in for the SDK, but **it has never called Anthropic**: there's no account, no key and no approval to spend. Testing it for real is [pending your approval](#switching-it-on). Nothing has been deployed.

## The providers compared

Step 1 left the choice open ([D13](../step-1/decisions-required.md#d13-ai-provider-and-limits)), asking for a mainstream provider whose terms allow companion chat, behind an adapter. Prices and terms below are from the providers' own pages, checked on 14 December 2026. Quality and speed weren't measured here, since no provider was called: they're from the providers' documentation and the models' standing, and need checking on real conversations.

| Criterion                    | Anthropic, Claude Haiku 5.5                                                                                             | OpenAI, a small GPT model                     | Google, Gemini Flash-Lite                                            |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------------------- |
| Price per million tokens     | $0.10 in, $0.50 out                                                                                                     | About the same for its smallest current model | Gemini 2.5 Flash-Lite $0.10 / $0.40; 3.1 Flash-Lite $0.25 / $1.50    |
| Portuguese, English, Spanish | Supported                                                                                                               | Supported                                     | Supported                                                            |
| Companion chat in its terms  | Allowed, with a duty to tell users they're talking to an AI ([Step 1](../step-1/app-store-compliance.md#ai-companions)) | Not prohibited                                | Allowed, under its usage policy                                      |
| Content safety               | Safety training; a refusal is reported as such (`stop_reason: "refusal"`), which the app treats as a failure            | Safety training; a free moderation endpoint   | Safety training and configurable filters                             |
| Training on API data         | Not without the customer's permission                                                                                   | Not by default                                | Not on the paid tier; the free tier may use data to improve products |
| Retention                    | Limited; content flagged for safety up to two years; zero retention by agreement                                        | Limited, with zero retention by agreement     | Limited on the paid tier                                             |
| Fits this app                | Official TypeScript SDK that runs in Supabase's Edge Functions (Deno); one vendor for replies and classification        | The same                                      | The same                                                             |

**Any of the three would do.** The adapter makes the choice reversible: see [changing the provider](#changing-the-provider).

## The recommendation

**Anthropic's Claude Haiku 5.5** (`claude-haiku-5-5`), for these reasons:

- **Cost:** among the cheapest capable models, about $0.33 a day for 100 players ([the estimates](ai-cost-estimates.md)).
- **Its terms expressly allow companion chat**, with the AI disclosure the app makes anyway. Step 1 found most providers' terms forbid sexual content, which this companion never has.
- **Safety:** a refusal comes back as a distinct stop reason, so a refused request is never mistaken for a reply.
- **Speed:** a small model with thinking turned off answers quickly, which suits a chat.
- **Privacy:** API data isn't used for training without permission.
- **One vendor** for replies and the safety classifier, so one key and one contract.

Each call turns thinking off and asks for low effort: short replies, quickly and cheaply. It sends no temperature or other sampling settings, which this model refuses. Sonnet 5.5 or Opus 5.5 can be used by changing one setting, at 20 or 40 times the cost.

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

| Setting                                               | Default                                     | What it does                                                                                                                                    |
| ----------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `AI_PROVIDER`                                         | `none`                                      | `none`, `mock` or `anthropic`. With `none`, every message is answered "unavailable", and nothing is called.                                     |
| `AI_MODEL`                                            | `claude-haiku-5-5`                          | The model                                                                                                                                       |
| `AI_INPUT_PRICE_PER_MTOK`, `AI_OUTPUT_PRICE_PER_MTOK` | Known for Claude Haiku, Sonnet and Opus 5.5 | US dollars per million tokens, to count costs. Needed for any other model.                                                                      |
| `AI_MAX_REPLY_TOKENS`                                 | 350                                         | The longest reply, in tokens (16 to 2,000). The database's own limit, 350, applies too.                                                         |
| `AI_TIMEOUT_MS`                                       | 20,000                                      | How long one call may take (1 to 60 seconds)                                                                                                    |
| `AI_MAX_RETRIES`                                      | 0                                           | How many times the SDK may retry a failed call: 0 or 1                                                                                          |
| `AI_MODERATION`                                       | `classifier`                                | `classifier`, or `rules_only` for the test provider only: refused with a real one                                                               |
| `AI_ALLOWED_ORIGINS`                                  | empty, which allows any                     | The app's addresses, separated by commas: the website's, `https://localhost` for the Android app and `capacitor://localhost` for the iPhone app |
| `ANTHROPIC_API_KEY`                                   | none                                        | The provider's key. Only ever a Supabase secret.                                                                                                |

A setting that makes no sense, such as an unknown provider or a missing price, makes the function answer "unavailable" to everyone, and log which setting, never its value. Supabase gives the function its own address and secret key.

The players' limits, message lengths and spending caps aren't here: they're in the database, in `private.ai_settings`, where they're enforced ([the estimates](ai-cost-estimates.md#the-spending-caps)).

## What makes it safe to run

- **Credentials stay on the server.** The provider's key is a Supabase secret, read only by the Edge Function. The app has no key and no `VITE_` setting for it; the build was searched for one, and for the provider's name and the secret key: none. The key is never logged.
- **Every request is authenticated:** the player's session token is checked with Supabase's auth server, and the player comes from it, never from the request.
- **Eligibility, ownership, limits and costs** are checked by the database, in one transaction, before the provider is called ([AI safety and privacy](ai-safety-and-privacy.md#who-may-talk-to-it)).
- **Input and output lengths:** messages up to 500 characters, replies up to 350 tokens and 1,500 characters, requests up to 16 KB.
- **Both what players write and what the model writes are untrusted:** each goes through the rules and the classifier ([the checks](ai-safety-and-privacy.md#four-lines-of-defence)).
- **Timeouts:** each call has 20 seconds; a turn the database doesn't hear back about within 90 seconds is closed, and its reserved cost counted.
- **Cancellation:** if the player leaves, the call is aborted, and the reply, if it still comes, is thrown away.
- **No duplicate billing:** each message carries an id chosen by the app. Sending it again returns the stored reply; sent twice at once, one goes ahead and the other is told it's in progress. A failed message can be retried at most 3 times.
- **No uncontrolled retries:** the SDK retries at most once, and only if `AI_MAX_RETRIES` is 1. The app never retries by itself: the player presses **Try again**.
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

Not yet tried on a real project: [the test project procedure](test-project-validation.md#6-the-server-function-with-the-test-provider) does it first, with the test provider.

To remove it: `npx supabase@3 functions delete ai-companion --remote=<project-id>`.

## Switching it on

**Not to be done without your approval: it starts paid usage.** The companion also needs verified adults, so on the live project nobody can use it until age verification exists. When the time comes, in this order:

1. **Decide:** the provider and model, the daily and monthly caps, and the per-player limits ([D13](../step-1/decisions-required.md#d13-ai-provider-and-limits)).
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

| What                                | How                                                                                                                                                                                 | Result                                                                 |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| The handler, with the test provider | `tests/aiHandler.test.ts`: logins, eligibility, the rules, every failure, timeouts, cancellation, duplicates, limits, costs, origins, the three languages                           | 18 tests pass                                                          |
| The adapters and the rules          | `tests/aiProviders.test.ts`: the Anthropic adapter with a stand-in SDK (its request, refusals, errors, cancellation), the test provider, the rules in three languages, the settings | 15 tests pass                                                          |
| The database side                   | `tests/aiCompanion.test.ts`, and requests at the same moment on Postgres 17                                                                                                         | 21 tests, and 8 scenarios, pass                                        |
| The Edge Function's own file        | `deno check`, with the pinned SDK versions                                                                                                                                          | Passes                                                                 |
| In the browser                      | The app, with the real handler and the test provider behind a stand-in for Supabase                                                                                                 | Passes ([the testing report](testing-report.md#step-5-in-the-browser)) |
| **A real provider**                 | **Not done:** needs an account, a key and your approval to spend                                                                                                                    | Pending                                                                |
| **A real Supabase project**         | **Not done:** needs your approval for the test project                                                                                                                              | Pending                                                                |
