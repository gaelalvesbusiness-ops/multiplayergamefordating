# AI cost estimates

Milestone 2, Step 5. Written on 14 December 2026.

What the AI companion could cost to run, at 100, 1,000 and 10,000 players a day who talk to it. **These are estimates, not quotes or guarantees.** They rest on the assumptions below, none of which has been measured with a real provider: nothing has been sent to one, and nothing has been spent. Real costs depend on how players actually use it, on the provider's prices on the day, and on exchange rates and taxes.

## What's assumed

| Assumption                      | Value                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Model                           | Claude Haiku 5.5 (`claude-haiku-5-5`), the [recommended one](ai-provider-integration.md#the-recommendation), at **$0.10 per million input tokens and $0.50 per million output tokens**, for prompts up to 100,000 tokens (ours are under 4,000). **Checked** on Anthropic's pricing page on 14 December 2026 ([sources](ai-provider-integration.md#what-was-checked-on-the-official-pages)); every other row here is an assumption. |
| Messages per player per day     | **10** on a typical day. The most allowed is 50 (the default daily limit).                                                                                                                                                                                                                                                                                                                                                          |
| Calls per message               | **3**: the safety classifier on the message, the reply, and the classifier on the reply ([why](ai-safety-and-privacy.md#four-lines-of-defence)). Messages stopped by the rules call nothing.                                                                                                                                                                                                                                        |
| Tokens per message, typical     | About **2,600 in and 150 out**: classifying the message about 400 in; the reply about 1,650 in (the instructions, about 700, and a few earlier messages) and 140 out (the instructions ask for at most about 80 words); classifying the reply about 540 in. 5 out for each classification.                                                                                                                                          |
| Tokens per message, at the most | About **3,850 in and 360 out**: the most context allowed (6,000 characters), the longest reply allowed (350 tokens), and its check.                                                                                                                                                                                                                                                                                                 |
| Characters per token            | About 3.5, a cautious average for Portuguese, English and Spanish. Anthropic says Haiku 5.5's tokenizer counts about 30% more tokens than older Claude models; 3.5 allows for that, but the real count hasn't been measured.                                                                                                                                                                                                        |
| Moderation                      | Included above: the two classifier calls are about 30% of each message's cost. The rules cost nothing.                                                                                                                                                                                                                                                                                                                              |
| Not counted                     | Supabase's own charges (Edge Function calls and database use, by plan); taxes on international payments, such as IOF in Brazil; exchange rates; failed calls the provider charges for, which are rare and bounded (below).                                                                                                                                                                                                          |

So a typical message costs about **$0.00033** (a third of a tenth of a cent), and the most expensive one allowed about **$0.00056**.

## The estimates

### Typical: 10 messages a player a day

| Players a day | Per day | Per 30 days |
| ------------: | ------: | ----------: |
|           100 |   $0.33 |         $10 |
|         1,000 |   $3.34 |        $100 |
|        10,000 |  $33.40 |      $1,002 |

### At the most: every player uses all 50 messages, each as long as allowed

| Players a day | Per day | Per 30 days |
| ------------: | ------: | ----------: |
|           100 |   $2.82 |         $85 |
|         1,000 |  $28.21 |        $846 |
|        10,000 | $282.10 |      $8,463 |

This is the ceiling the per-player limits allow, not a likely bill: very few players would use all 50 every day, each with the longest messages.

### Other models, the same assumptions, typical use

| Model                          | Price per million tokens, in / out | 100 players: per day / 30 days | 1,000 players    | 10,000 players   |
| ------------------------------ | ---------------------------------- | ------------------------------ | ---------------- | ---------------- |
| Claude Haiku 5.5 (recommended) | $0.10 / $0.50                      | $0.33 / $10                    | $3.34 / $100     | $33.40 / $1,002  |
| Claude Sonnet 5.5              | $2 / $10                           | $6.68 / $200                   | $66.80 / $2,004  | $668 / $20,040   |
| Claude Opus 5.5                | $4 / $20                           | $13.36 / $401                  | $133.60 / $4,008 | $1,336 / $40,080 |

Sonnet costs 20 times as much and Opus 40 times. For short, light conversation, Haiku should be enough: the brief asks for safe, friendly small talk, not reasoning. Measure the quality on real conversations before paying more.

Other providers' small models cost about the same as Haiku ([compared here](ai-provider-integration.md#the-providers-compared)). A free moderation service from another provider could replace the classifier calls and save about 30%, at the price of a second provider receiving every message.

## The spending caps

Whatever players do, the database won't let spending pass two caps, in `private.ai_settings`. A message is refused, with "Rubi is resting for today. Try again tomorrow.", unless its reserved cost fits under both, counting everything spent and reserved so far:

| Setting                      | Default           | What it means                                                                                                                                  |
| ---------------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `daily_budget_microusd`      | 2,000,000 ($2.00) | At most $2 a day, for the whole app                                                                                                            |
| `monthly_budget_microusd`    | 30,000,000 ($30)  | At most $30 a calendar month                                                                                                                   |
| `max_cost_per_turn_microusd` | 100,000 ($0.10)   | No single message may reserve more                                                                                                             |
| `min_reservation_microusd`   | 1,000 ($0.001)    | Each message reserves at least this before calling the provider; for Haiku, the estimate is lower (about $0.0007), so this is what it reserves |

**The defaults are for a small pilot.** $2 a day covers about 600 typical players a day, and $30 a month about 300 a day on average. For 1,000 typical players a day, set the caps to about $5 a day and $120 a month; for 10,000, about $50 and $1,200. Change them in the SQL editor, for example:

```sql
-- Spending caps for the AI companion, in millionths of a US dollar: here $5 a day and $120 a month.
update private.ai_settings
set daily_budget_microusd = 5000000, monthly_budget_microusd = 120000000, updated_at = now();
```

**Set a limit at the provider too.** Providers let you cap monthly spending on the account. It's a second, independent safeguard if anything here went wrong.

### How a message's cost is counted

1. **Before calling the provider,** the database reserves the most the message could cost (the estimate above, at least $0.001), in the same transaction that checks the limits and the caps. Messages sent at the same moment can't get past a cap together: they're checked one at a time. Tested with 25 at once against a cap that fits 10: exactly 10 went ahead ([the testing report](testing-report.md#at-the-same-instant)).
2. **Afterwards,** the real cost, from the tokens the provider reports, replaces the reservation.
3. **If the reply never comes** (a timeout, the player leaving, the server function stopping), the whole reservation counts as spent after 90 seconds, since the provider may have charged for it.
4. **Sending the same message again** after a lost reply returns the stored reply, or retries the same request, at most 3 times: the provider isn't paid twice for one reply.

At most 25 messages are in progress at once across the app, and one per player, so at most $0.025 is reserved at any moment with Haiku.

## What would make it cost more

- **More messages a day than assumed.** The daily limit (`per_day`, 50) and the caps bound it.
- **Longer conversations.** The context sent is capped at 12 messages and 6,000 characters, so a long conversation costs no more per message than a short one.
- **A bigger model,** as above.
- **Retries.** The server function never retries a call to the provider itself (the SDK's own retries are turned off). A player can try a message again at most 3 times, and each try is reserved and counted.

Prompt caching isn't used: the instructions are short, about 700 tokens, so the saving would be small (Haiku 5.5 caches prompts of 512 tokens or more). It can be measured once real traffic exists.

**Checked on the test project, with the test provider:** the caps and the reservations work as described on real Supabase. Eight messages sent at once against a budget that fits three and a half reservations: exactly three went ahead, and the spending never passed the budget ([the testing report](testing-report.md#on-the-test-project)). This checks the arithmetic, not a provider's bill: the test provider charges nothing.

## What isn't charged

- **Tic-tac-toe against the computer** runs on the player's device, with no provider and no request at all.
- **Multiplayer Tic-tac-toe** uses only the database, like the card game.
- **The test provider** runs inside the server function, and costs nothing.
