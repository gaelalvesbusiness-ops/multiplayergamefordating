# Predefined conversations

Milestone 2, Step 4. Written on 14 December 2026.

Once a conversation request is accepted, the two players chat by choosing messages from a list. Nobody types. A message is stored and sent as its **id**, such as `greetings.hello`, and each player reads it in their own app's language. So a player using Portuguese who sends "Olá!" is read as "Hello!" by a player using English, and as "¡Hola!" by one using Spanish.

Predefined messages are free: nothing here is paid, and nothing counts against a plan.

[The message catalog](message-catalog.md) lists all 53 messages and gestures, in the three languages.

## Each in their own language

The database never sees a word of any message. It stores who sent which id, and when. The words are in the app, in `src/i18n/locales/<language>/messages.ts`, under the same keys as the ids: `greetings.hello` is `messages.greetings.hello`.

- **Each player reads their own language.** It's the language chosen in Profile, or the device's, as everywhere else in the app since Step 2. The other player's choice doesn't matter.
- **Changing language changes the words, not the history.** Switching from Português to Español rewrites every bubble at once, in both directions, and nothing is stored or sent. Switching back gives the same history.
- **Ids never change.** A message keeps its id forever, so what was said keeps its meaning however the texts are reworded. [Changing the catalog](message-catalog.md#changing-the-catalog) says how.
- **Missing translations** fall back as everywhere else in the app (Step 2): to English. Today there are none missing: a test checks that every id has a text in all three languages, and that no language has texts for ids that don't exist.
- **An id the app doesn't know**, such as one added by a newer version, shows "This message needs a newer version of the app." rather than the id.
- **No translation service** is involved: the translations were written once, by hand, for each message.

## The conversation screen

Reached from the match screen ("Open the conversation"), from a notice, or from the Matches list. The address is `/matches/<match id>/conversation`. Gestures have the same screen at `/matches/<match id>/gestures`.

| Phone, Portuguese                                                   | Phone, English                                                   | Phone, Spanish                                                                  |
| ------------------------------------------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| ![Ana's view, in Portuguese](screenshots/conversation-phone-pt.png) | ![Ben's view, in English](screenshots/conversation-phone-en.png) | ![Ana's view after switching to Spanish](screenshots/conversation-phone-es.png) |

From top to bottom:

- **Back** to the match, the partner's **avatar and username**, and a line saying whether they're chatting now.
- **The history**, oldest at the top, newest at the bottom, where it opens. The player's own messages are on the right in the app's ruby gradient; the partner's on the left in ivory. Each has its time: the time alone for today, the date and time before that, in the player's language and format. A screen reader hears who sent each one ("You" or the username) before it. A line marks where a new conversation started, after an earlier one ended.
- **Quick replies**: up to three messages that suit the partner's last message. After "How are you?", for example, "I'm doing great!" and "How's your day going?". Before anything's been said, openers such as "Hello!". A message the player has already sent since the partner's last one isn't offered again.
- **Every message, by category**, as tabs: Greetings, Introductions, Small talk, Game invitations, Reactions, Friendly replies and Goodbyes. Tapping a message sends it.
- **The card game**, which either player can ask for from here too: see [interactions](interaction-system.md#the-card-game).
- **Safety**: End the conversation, Block, and Report. See [below](#ending-blocking-and-reporting).

On a tablet the layout is the same, wider. On a desktop the history is on the left and the choices on the right, side by side.

| Tablet                                                 | Desktop                                                  |
| ------------------------------------------------------ | -------------------------------------------------------- |
| ![On a tablet](screenshots/conversation-tablet-pt.png) | ![On a desktop](screenshots/conversation-desktop-pt.png) |

### Sending

A message appears at once, marked "Sending…", and takes its place when the database confirms it. If it can't be sent, such as without a connection, it stays, marked "Not sent." with the reason and **Try again**. Trying again sends the same message with the same `client_id`, so even if the first attempt did arrive, it's stored once.

### Loading, empty and failed

- **Loading:** the history says "Loading…" and the request cards wait, marked busy, until they're ready.
- **Empty:** "No messages yet. Choose one below to say hello."
- **Failed:** "We couldn't load the messages.", with the reason and **Try again**. The rest of the screen still works.
- **Not chatting now:** the history stays readable, and the choices are replaced by the request card, which says how it ended and offers to ask again.
- **Not there:** a match that has ended, been removed or blocked, or doesn't exist shows "This match isn't available any more", the same as the match screen. So does any match address while discovery is switched off.

![After the other player ended it](screenshots/conversation-ended-phone-en.png)

## One history per match

A match has one conversation history, and one history of gestures, kept across every time the two players have chatted. Ending a conversation and starting another later continues the same history, with a line where the new one starts. So nobody loses what was said by ending a conversation, and a new request doesn't start from nothing.

The history loads in pages of 30, newest first; **Show earlier messages** loads the 30 before, without moving what's on screen. The database never returns more than 50 at a time.

## Unread messages

Each player's app counts the messages the partner sent after that player last had the conversation open.

- The count appears on the match's card on the match screen, next to the match in the Matches list, and in the Matches link in the navigation, for screen readers too.
- Opening the conversation, with the page visible, marks it read, on every device the player uses.
- **No read receipts.** The partner is never told that a message was read, or when. Nothing in the app or the database shows one player's reading to the other.

![The Matches list, with a new message](screenshots/matches-unread-phone-en.png)

## Friendly gestures

The same, with eight gestures instead of messages: wave, fist bump, thumbs up, smile, laugh, celebration, good luck and cheer. Each has its own icon and name, in each language. There are no categories or quick replies: the eight fit on one screen.

![Gestures, in English](screenshots/gestures-phone-en.png)

## Ending, blocking and reporting

All three are on the conversation screen, under **Safety**:

- **End the conversation** asks first, then ends it for both players. The history stays readable; nothing more can be sent until one of them asks again and the other accepts. Ending needs no eligibility: it always works.
- **Block** asks first, then blocks, as in Step 3: the match ends for both, everything between them closes, and the player goes back to Matches, which says so. The other player is never told they were blocked: the conversation simply isn't there any more, as if the match had been removed.
- **Report** opens the same form as in Step 3, with the six reasons, optional details and the option to block too. The report records that it came from this conversation, so a moderator can read its predefined messages. [Security and privacy](security-and-privacy.md#reports-from-a-conversation) explains.

## Accessibility

- The history is a live log: a screen reader announces new messages as they arrive. It can be reached with Tab and scrolled with the arrow keys.
- Each bubble says who sent it and when, in text, not only by its side and colour.
- The categories are a tab list: the arrow keys move between them, Home and End go to the first and last, and they wrap round. Tab moves on into the messages.
- Buttons that replace each other move focus with them, and nothing takes focus away from what the player is doing when the partner acts.
- Every control is at least 44 pixels high. The text and its background meet WCAG 2.1 AA contrast; an automated check found nothing to fix on these screens. See [the testing report](testing-report.md#accessibility).

## In the code

| File                                            | What it does                                                   |
| ----------------------------------------------- | -------------------------------------------------------------- |
| `src/pages/TalkPage.tsx`                        | The conversation and gestures screens                          |
| `src/components/interactions/TalkHistory.tsx`   | The history                                                    |
| `src/components/interactions/MessagePicker.tsx` | Quick replies, the categories, and the gestures                |
| `src/hooks/useTalkMessages.ts`                  | Loads the history, catches up after being offline, and sends   |
| `src/lib/messageCatalog.ts`                     | The ids, their categories, and which reply suits which message |
| `src/i18n/locales/*/messages.ts`                | The texts, in each language                                    |
| `src/services/interactions.ts`                  | The calls to the database                                      |
