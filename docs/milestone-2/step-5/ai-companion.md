# The AI companion

Milestone 2, Step 5. Written on 14 December 2026.

Something to do when there's nobody new to meet: a friendly chat with **Rubi**, an AI companion, clearly an AI and never a player. This page is what players see and can do. [AI safety and privacy](ai-safety-and-privacy.md) covers the checks and what's stored, [AI provider integration](ai-provider-integration.md) the server side, and [AI cost estimates](ai-cost-estimates.md) the costs.

**Switched off,** with the `ai_companion` switch, and with no AI provider connected. Every screen below was tested in Chrome with synthetic players and the **test provider**, whose replies are labelled "Test reply". Nobody can use it on the live project: it needs the switch, a provider and verified adults, and there's no age verification yet.

## Where it's offered

**In Discover, when there's nobody new to meet,** below "No one new right now": a separate card, "Chat with Rubi while you wait?", with Rubi's AI avatar, the label "Rubi · AI companion", and "Rubi is an AI companion, not a real person." Two buttons: **Talk with Rubi** and **No thanks**.

- It's offered only to players who could talk to it: the database says so (`get_feature_availability`). With the switch off, the card doesn't exist.
- **No thanks** hides it for the rest of the visit, while the browser tab stays open. Nothing starts by itself: opening the conversation sends nothing.
- It's never among the players: no profile, no card in the deck, no like, no match, no availability, nothing in Matches. Human discovery and matching work exactly as before, beside it.
- **Back to discovery**, at the bottom of the conversation, goes back to Discover.

| The offer in Discover                                         | The conversation                                                |
| ------------------------------------------------------------- | --------------------------------------------------------------- |
| ![The offer](screenshots/discovery-companion-offer-phone.png) | ![A conversation](screenshots/companion-conversation-phone.png) |

## The conversation

At `/companion`. From the top:

- **Who Rubi is:** the avatar, an icon in the app's frame with an "AI" tag, never a face; "Rubi · AI companion"; and the notice, "Rubi is an AI, not a person. Replies are written by artificial intelligence and can be wrong…", and that what the player writes is sent to an AI service, with a reminder not to share personal details.
- **The history,** oldest first, the player's messages on the right in ruby, Rubi's on the left with its avatar, each with its time. The newest 30 messages load first; **Show earlier messages** loads 30 more.
- **Ideas to start,** before the first message: a fun fact, a conversation starter, getting better at Tic-tac-toe, a feel-good film, a new hobby. Pressing one sends it.
- **The message box,** up to 500 characters with a counter. Enter sends; Shift and Enter start a new line.
- **"Rubi is writing…"** while a reply is on its way.
- **Under each reply, Report.**
- **New conversation**, **End this conversation**, **Delete this conversation** and **Delete all my conversations with Rubi**, each that ends or deletes asking first.
- **Your conversations:** up to 20, newest first, each with its first words, how many messages, and when. Open any to read it again; an ended one says so, and the next message starts a new one.
- **How many messages are left today,** under the box.

| Starting                                           | Writing                                             | Tablet                                                   | Desktop                                                    |
| -------------------------------------------------- | --------------------------------------------------- | -------------------------------------------------------- | ---------------------------------------------------------- |
| ![Starting](screenshots/companion-start-phone.png) | ![Writing](screenshots/companion-writing-phone.png) | ![Tablet](screenshots/companion-conversation-tablet.png) | ![Desktop](screenshots/companion-conversation-desktop.png) |

### When something goes wrong

Every case has its own message, in the player's language, and none shows anything unchecked:

| Case                                         | What the player sees                                                                                       | Screenshot                                                |
| -------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Personal details in the message              | "That message wasn't sent: it looks like it has personal details…"                                         | [phone](screenshots/companion-personal-details-phone.png) |
| Something about self-harm                    | A support notice: "You don't have to face this alone", CVV on 188, emergency numbers. Rubi doesn't answer. | [phone](screenshots/companion-support-phone.png)          |
| No reply: the provider failed or was slow    | "No reply came", with the reason and **Try again**, which sends the same message once more                 | [phone](screenshots/companion-no-reply-phone.png)         |
| Sending too quickly                          | "You're sending messages too quickly. Wait a moment."                                                      | [phone](screenshots/companion-too-quick-phone.png)        |
| Today's messages used                        | "You've used today's messages with Rubi. Come back tomorrow." The box can't send.                          | [phone](screenshots/companion-limit-phone.png)            |
| A reply held back by the safety checks       | "This reply was held back by our safety checks."                                                           |                                                           |
| The companion is off, or not for this player | "Rubi isn't available": "The AI companion isn't available on your account right now."                      | [phone](screenshots/companion-unavailable-phone.png)      |
| Reporting a reply                            | What's wrong with it, and optional details; then "Thanks. Our moderators will look at it."                 | [phone](screenshots/companion-report-phone.png)           |

## What Rubi talks about

Light, friendly conversation: greetings, hobbies and interests, films, series, music, books, sports, travel, food, general knowledge, light humour, conversation starters players could use with people they meet, and the app's games, which it can explain and suggest.

Never: anything sexual, erotic or romantic, whatever the player asks; pretending to be human or a player; feelings, a body or a life of its own; encouraging dependence or exclusivity; asking for or repeating personal details; anything about other players, accounts or the app's data, which it can't see; medical, legal, financial or mental-health advice. [The checks](ai-safety-and-privacy.md#four-lines-of-defence) stop what the instructions don't.

Conversations between players are unchanged: predefined messages only, as in Step 4. Only the companion's conversation takes free text, and only on its own screen.

## Three languages

- **Rubi replies in the app's language,** Portuguese, English or Spanish, unless the player asks for another of the three.
- **Changing the app's language changes the next reply,** not the earlier ones: each message keeps the language it was written in, and the history is shown as it was.
- Everything around the conversation is translated: the offer, the notice, the ideas, the states, the limits, the safety and support messages, and the failures. The ideas and the support notice are written for each language, not translated by the AI.

| Portuguese                                           | Spanish                                        |
| ---------------------------------------------------- | ---------------------------------------------- |
| ![Portuguese](screenshots/companion-pt-BR-phone.png) | ![Spanish](screenshots/companion-es-phone.png) |

**Another language later** needs its texts in `src/i18n/locales`, its name in the companion's instructions (`prompt.ts`), its code in the server function's list (`types.ts`) and in the database's check on `ai_messages.language`, and rules for it in `moderation.ts`.

## Limits

Set in `private.ai_settings`, enforced by the database on every message, and changeable without a new release:

| Limit                                         | Default                      |
| --------------------------------------------- | ---------------------------- |
| Messages a minute, per player                 | 6                            |
| Messages a day, per player                    | 50                           |
| Messages being answered at once, per player   | 1                            |
| Messages being answered at once, for everyone | 25                           |
| Characters in a message                       | 500                          |
| A reply                                       | 350 tokens, 1,500 characters |
| Earlier messages sent with each new one       | 12, at most 6,000 characters |
| Messages in one conversation                  | 200                          |
| Conversations kept per player                 | 20                           |
| Tries for one message                         | 3                            |
| Spending, for the whole app                   | $2 a day, $30 a month        |

## Accessibility

The conversation is a list with a heading; each message says who wrote it, for screen readers too. It's a live log, so screen readers announce new replies politely. Buttons and the box have visible focus, and everything works with the keyboard alone. The writing indicator respects reduced motion. Axe found nothing on the offer, an empty conversation or a conversation in progress, at phone size: see [the testing report](testing-report.md#accessibility).

## Who may use it

Verified adults in good standing with a finished profile, while the `ai_companion` switch is on and a provider is allowed. Discovery doesn't have to be on, but the offer appears in Discover's empty state, so in practice it's found there. Reading and deleting conversations always work. [Security and privacy](security-and-privacy.md#who-may-use-what) has every feature side by side.
